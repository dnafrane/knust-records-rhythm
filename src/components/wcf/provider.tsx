import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { readRecords, saveRecord, saveAttendance } from "@/lib/wcf/data.functions";
import { offlineDb, type Pending } from "@/lib/wcf/offline";
import { toast } from "sonner";
export type Row = Record<string, unknown>;
const tables = [
  "members",
  "attendance_services",
  "attendance_records",
  "events",
  "visitors",
  "followups",
  "profiles",
  "notifications",
  "user_roles",
  "system_settings",
] as const;
type Store = Record<string, Row[]>;
const Context = createContext<{
  data: Store;
  userId: string | null;
  role: string | null;
  name: string;
  loading: boolean;
  online: boolean;
  pending: number;
  refresh: () => Promise<void>;
  save: (operation: Omit<Pending, "userId" | "createdAt" | "attempts">) => Promise<void>;
  sync: () => Promise<void>;
}>({
  data: {},
  userId: null,
  role: null,
  name: "Executive",
  loading: false,
  online: true,
  pending: 0,
  refresh: async () => {},
  save: async () => {},
  sync: async () => {},
});
export const useWcf = () => useContext(Context);
export function WcfProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null),
    [data, setData] = useState<Store>({}),
    [online, setOnline] = useState(true),
    [pending, setPending] = useState(0),
    [loading, setLoading] = useState(false);
  const read = useServerFn(readRecords),
    write = useServerFn(saveRecord),
    attendanceWrite = useServerFn(saveAttendance);
  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const entries = await Promise.all(
        tables.map(async (table) => {
          const rows = await read({ data: { table, archived: false } });
          await offlineDb().cache.put({ key: `${userId}:${table}`, rows });
          return [table, rows] as const;
        }),
      );
      const store: Store = Object.fromEntries(entries);
      if (
        (store["user_roles"] ?? []).some(
          (r) =>
            r["user_id"] === userId &&
            ["president", "vice_coordinator"].includes(String(r["role"])),
        )
      ) {
        store["audit_logs"] = await read({ data: { table: "audit_logs", archived: false } });
      }
      setData(store);
    } catch (error) {
      if(navigator.onLine){setData({});toast.error(error instanceof Error?error.message:'Unable to load records.');return;}
      const rows = await Promise.all(
        tables.map(
          async (table) =>
            [table, (await offlineDb().cache.get(`${userId}:${table}`))?.rows ?? []] as const,
        ),
      );
      setData(Object.fromEntries(rows));
    } finally {
      setLoading(false);
    }
  }, [userId, read]);
  const sync = useCallback(async () => {
    if (!userId) return;
    if(!navigator.onLine){setPending(await offlineDb().pending.where('userId').equals(userId).count()+await offlineDb().attendance.where('userId').equals(userId).count());await refresh();return;}
    const queue = await offlineDb().pending.where("userId").equals(userId).toArray();
    for (const op of queue) {
      try {
        await write({
          data: {
            table: op.table,
            id: op.recordId,
            values: op.values,
            create: op.create,
            ...(op.expectedVersion ? { expectedVersion: op.expectedVersion } : {}),
          },
        });
        await offlineDb().pending.delete(op.id);
      } catch (e) {
        await offlineDb().pending.update(op.id, {
          attempts: op.attempts + 1,
          error: e instanceof Error ? e.message : "Sync failed",
        });
        toast.error("A saved change needs review. No records were overwritten.");
        break;
      }
    }
    const attendanceQueue = await offlineDb().attendance.where("userId").equals(userId).toArray();
    for (const op of attendanceQueue) {
      try {
        await attendanceWrite({
          data: {
            name: op.name,
            service_date: op.service_date,
            memberIds: op.memberIds,
            presentIds: op.presentIds,
            expectedVersion: op.expectedVersion,
            operationId: op.id,
          },
        });
        await offlineDb().attendance.delete(op.id);
      } catch (e) {
        await offlineDb().attendance.update(op.id, {
          error: e instanceof Error ? e.message : "Sync failed",
        });
        toast.error("Attendance needs review. Existing records were not overwritten.");
        break;
      }
    }
    setPending(
      (await offlineDb().pending.where("userId").equals(userId).count()) +
        (await offlineDb().attendance.where("userId").equals(userId).count()),
    );
    await refresh();
  }, [userId, write, refresh, attendanceWrite]);
  const save = async (op: Omit<Pending, "userId" | "createdAt" | "attempts">) => {
    if (!userId) throw new Error("Sign in to save records.");
    if (navigator.onLine) {
      await write({
        data: {
          table: op.table,
          id: op.recordId,
          values: op.values,
          create: op.create,
          ...(op.expectedVersion ? { expectedVersion: op.expectedVersion } : {}),
        },
      });
      await refresh();
      toast.success("Record saved.");
    } else {
      await offlineDb().pending.put({
        ...op,
        userId,
        createdAt: new Date().toISOString(),
        attempts: 0,
      });
      setPending(await offlineDb().pending.where("userId").equals(userId).count());
      setData((prev) => ({
        ...prev,
        [op.table]: [
          ...(prev[op.table] ?? []).filter((r) => r["id"] !== op.recordId),
          { ...op.values, id: op.recordId, status: "Active" },
        ],
      }));
      toast.success("Saved on this device.");
    }
  };
  useEffect(() => {
    let mounted = true;
    void supabase.auth.getUser().then(({ data: auth }) => {
      if(auth.user){if(mounted)setUserId(auth.user.id);void offlineDb().cache.put({key:'verified-device-user',rows:[{id:auth.user.id,verified_at:Date.now()}]});}
      else if(!navigator.onLine)void offlineDb().cache.get('verified-device-user').then(cached=>{const row=cached?.rows[0];if(mounted&&row&&Date.now()-Number(row['verified_at'])<86400000)setUserId(String(row['id']));});
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) {
        setUserId(session?.user.id ?? null);
        if(event==='SIGNED_IN'&&session?.user)void offlineDb().cache.put({key:'verified-device-user',rows:[{id:session.user.id,verified_at:Date.now()}]});
        if (event === "SIGNED_OUT") {
          setData({});
          void offlineDb().cache.clear();
          void offlineDb().pending.clear();
          void offlineDb().attendance.clear();
          setPending(0);
        }
      }
    });
    const on = () => {
        setOnline(true);
      },
      off = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  useEffect(() => {
    if (userId) void sync();
  }, [userId, online, sync]);
  const roleRow = (data["user_roles"] ?? []).find((r) => r["user_id"] === userId),
    profile = (data["profiles"] ?? []).find((r) => r["id"] === userId);
  return (
    <Context.Provider
      value={{
        data,
        userId,
        role: roleRow ? String(roleRow["role"]) : null,
        name: String(profile?.["full_name"] || "Executive"),
        loading,
        online,
        pending,
        refresh,
        save,
        sync,
      }}
    >
      {children}
    </Context.Provider>
  );
}
