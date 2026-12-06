import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  Search,
  Users,
  CalendarDays,
  Download,
  MessageCircle,
  Pencil,
  Trash2,
  ClipboardCheck,
  Check,
  ArrowRight,
  HeartHandshake,
  RefreshCw,
  ShieldCheck,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { WcfShell } from "./shell";
import { useWcf, type Row } from "./provider";
import { RecordForm, type FormKind } from "./forms";
import { saveAttendance, archiveRecord, readRecords } from "@/lib/wcf/data.functions";
import { canDelete, daysSince, isLeader } from "@/lib/wcf/rules";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  updateAccount,
  updateSettings,
  manageExecutive,
  markRead,
} from "@/lib/wcf/accounts.functions";
import { offlineDb } from "@/lib/wcf/offline";
const titles: Record<string, string> = {
  members: "Members",
  attendance: "Attendance",
  inactive: "Inactive members",
  followups: "Follow-ups",
  birthdays: "Birthdays",
  visitors: "Visitors",
  events: "Events",
  reports: "Reports",
  notifications: "Notifications",
  executives: "Executives",
  audit: "Activity log",
  settings: "Settings",
  recovery: "Deleted records",
};
const subtitles: Record<string, string> = {
  members: "Every member, a meaningful connection.",
  attendance: "Gathered in faith. Counted with care.",
  inactive: "Reconnect with the members who need a little care.",
  followups: "Keep the conversation going.",
  birthdays: "Celebrate the people in our fellowship.",
  visitors: "A warm welcome is only the beginning.",
  events: "Gather, grow and celebrate together.",
  reports: "A clearer picture of our fellowship.",
  notifications: "Stay in the loop.",
  executives: "The people caring for our fellowship.",
  audit: "A transparent history of workspace changes.",
  settings: "Your workspace and account preferences.",
  recovery: "Recover archived fellowship records.",
};
export function ModulePage({ module }: { module: string }) {
  const { data, userId, role, refresh, name, pending, sync, online } = useWcf();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All"),
    [form, setForm] = useState<FormKind | null>(null),
    [edit, setEdit] = useState<Row | undefined>(),
    [detail, setDetail] = useState<Row | null>(null),
    [deleting, setDeleting] = useState<Row | null>(null),
    [busy, setBusy] = useState(false);
  const archive = useServerFn(archiveRecord);
  const executive = useServerFn(manageExecutive),
    readNotification = useServerFn(markRead);
  const kind = ["members", "events", "visitors", "followups"].includes(module)
    ? (module as FormKind)
    : module === "inactive"
      ? "followups"
      : null;
  let rows =
    data[
      module === "inactive" || module === "birthdays"
        ? "members"
        : module === "executives"
          ? "profiles"
          : module === "audit"
            ? "audit_logs"
            : module
    ] ?? [];
  if (module === "inactive") rows = rows.filter((r) => r["status"] === "Inactive");
  if (module === "birthdays") {
    const now = new Date();
    rows = rows
      .filter(
        (r) =>
          filter === "All" ||
          (filter === "Today"
            ? Number(r["birthday_day"]) === now.getDate() &&
              Number(r["birthday_month"]) === now.getMonth() + 1
            : Number(r["birthday_month"]) === now.getMonth() + 1),
      )
      .sort(
        (a, b) =>
          Number(a["birthday_month"]) - Number(b["birthday_month"]) ||
          Number(a["birthday_day"]) - Number(b["birthday_day"]),
      );
  }
  if (module === "members" && filter !== "All") rows = rows.filter((r) => r["status"] === filter);
  rows = rows.filter((r) =>
    Object.values(r).some((v) =>
      String(v ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()),
    ),
  );
  const restricted = ["executives", "audit", "recovery"].includes(module) && !isLeader(role);
  function openForm(record?: Row) {
    if (!userId) {
      toast.error("Sign in to add fellowship records.");
      return;
    }
    if (kind) {
      setEdit(record);
      setForm(kind);
    }
  }
  function exportCsv() {
    const exportRows = module === "reports" ? (data["members"] ?? []) : rows;
    if (!exportRows.length) {
      toast.info("No records to export yet.");
      return;
    }
    const keys = Object.keys(exportRows[0] ?? {}).filter(
      (k) => !["deleted_at", "created_by"].includes(k),
    );
    const cell = (v: unknown) => {
      let value = String(v ?? "");
      if (/^[=+\-@]/.test(value)) value = `'${value}`;
      return `"${value.replaceAll('"', '""')}"`;
    };
    const csv = [
      keys.join(","),
      ...exportRows.map((r) => keys.map((k) => cell(r[k])).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `wcf-knust-${module}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report exported.");
  }
  async function deleteRow() {
    if (!deleting || !["members", "events", "visitors", "followups"].includes(module)) return;
    setBusy(true);
    try {
      await archive({
        data: {
          table: module as "members" | "events" | "visitors" | "followups",
          id: String(deleting["id"]),
          restore: false,
        },
      });
      setDeleting(null);
      await refresh();
      toast.success("Record moved to the archive.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to archive record.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <WcfShell title={titles[module] ?? module}>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WCF KNUST WORKSPACE</div>
          <h1>{titles[module]}</h1>
          <p>{subtitles[module]}</p>
        </div>
        {kind && (
          <Button onClick={() => openForm()}>
            <Plus />
            Add{" "}
            {module === "inactive"
              ? "follow-up"
              : module === "members"
                ? "member"
                : module === "visitors"
                  ? "visitor"
                  : module === "events"
                    ? "event"
                    : "follow-up"}
          </Button>
        )}
      </div>
      {restricted ? (
        <div className="module-empty">
          <ShieldCheck />
          <h2>Leadership access only</h2>
          <p>Sign in with an authorized Super Admin account to continue.</p>
        </div>
      ) : module === "attendance" ? (
        <Attendance />
      ) : module === "reports" ? (
        <>
          <div className="module-toolbar">
            <h2>Membership summary</h2>
            <Button variant="outline" onClick={exportCsv}>
              <Download />
              Export CSV
            </Button>
          </div>
          <div className="metric-report">
            {[
              ["Total members", (data["members"] ?? []).length],
              [
                "Active members",
                (data["members"] ?? []).filter((r) => r["status"] === "Active").length,
              ],
              [
                "Inactive members",
                (data["members"] ?? []).filter((r) => r["status"] === "Inactive").length,
              ],
              ["Recorded services", (data["attendance_services"] ?? []).length],
              ["Visitors", (data["visitors"] ?? []).length],
              ["Follow-ups", (data["followups"] ?? []).length],
            ].map(([label, count]) => (
              <div key={label}>
                <strong>{count}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
          <div className="notice">
            Attendance rates use all registered, non-archived members as the denominator. Monthly
            attendance totals count service visits, not unique people.
          </div>
        </>
      ) : module === "settings" ? (
        <Settings name={name} />
      ) : module === "recovery" ? (
        <Recovery />
      ) : (
        <>
          <div className="module-toolbar">
            <div className="search-box">
              <Search />
              <Input
                placeholder={`Search ${titles[module]?.toLowerCase()}…`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2 items-center">
              {["members", "birthdays"].includes(module) && (
                <select
                  className="max-w-40"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {(module === "members"
                    ? ["All", "Active", "Inactive"]
                    : ["All", "Today", "This month"]
                  ).map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              )}
              <Button variant="outline" size="icon" title="Export CSV" onClick={exportCsv}>
                <Download />
              </Button>
            </div>
          </div>
          {rows.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>
                      {module === "events"
                        ? "Event"
                        : module === "followups"
                          ? "Member"
                          : module === "notifications"
                            ? "Notification"
                            : "Name"}
                    </th>
                    <th>
                      {module === "members"
                        ? "Course & residence"
                        : module === "birthdays"
                          ? "Birthday"
                          : module === "inactive"
                            ? "Last seen"
                            : module === "events"
                              ? "Date & time"
                              : "Details"}
                    </th>
                    <th>
                      {module === "members" || module === "inactive"
                        ? "Status"
                        : "Additional information"}
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={String(r["id"])}>
                      <td>
                        <Button
                          variant="link"
                          className="p-0 h-auto text-xs"
                          onClick={() => setDetail(r)}
                        >
                          {String(
                            r["full_name"] ??
                              r["name"] ??
                              r["title"] ??
                              (module === "followups"
                                ? (data["members"] ?? []).find((m) => m["id"] === r["member_id"])?.[
                                    "full_name"
                                  ]
                                : "") ??
                              r["action"] ??
                              "Record",
                          )}
                        </Button>
                        <small>{String(r["phone"] ?? r["category"] ?? "")}</small>
                      </td>
                      <td>
                        {module === "members" ? (
                          <>
                            {String(r["course"])}
                            <small>
                              {String(r["hostel"])} · Level {String(r["academic_level"])}
                            </small>
                          </>
                        ) : module === "birthdays" ? (
                          `${r["birthday_day"]} ${new Date(2000, Number(r["birthday_month"]) - 1, 1).toLocaleDateString("en", { month: "long" })}`
                        ) : module === "inactive" ? (
                          `${daysSince(String(r["last_attendance"] ?? r["registered_on"]))} days ago`
                        ) : module === "events" ? (
                          <>
                            {String(r["event_date"])}
                            <small>{String(r["start_time"]).slice(0, 5)}</small>
                          </>
                        ) : (
                          String(
                            r["outcome"] ??
                              r["service"] ??
                              r["description"] ??
                              r["created_at"] ??
                              "",
                          )
                        )}
                      </td>
                      <td>
                        {r["status"] ? (
                          <span
                            className={`status-badge ${r["status"] === "Inactive" ? "status-inactive" : ""}`}
                          >
                            {String(r["status"])}
                          </span>
                        ) : (
                          String(
                            r["location"] ??
                              r["next_followup"] ??
                              r["course"] ??
                              (r["active"] === true ? "Active account" : ""),
                          )
                        )}
                        <small>
                          {module === "members" || module === "inactive"
                            ? String(
                                (data["profiles"] ?? []).find(
                                  (p) => p["id"] === r["assigned_executive_id"],
                                )?.["full_name"] ?? "Unassigned",
                              )
                            : ""}
                        </small>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          {module === "notifications" && !r["read_at"] && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Mark read"
                              onClick={async () => {
                                try {
                                  await readNotification({ data: { id: String(r["id"]) } });
                                  await refresh();
                                  toast.success("Marked as read.");
                                } catch (e) {
                                  toast.error(e instanceof Error ? e.message : "Unable to update.");
                                }
                              }}
                            >
                              <Check />
                            </Button>
                          )}
                          {module === "executives" && isLeader(role) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await executive({
                                    data: { userId: String(r["id"]), active: !r["active"] },
                                  });
                                  await refresh();
                                  toast.success("Account updated.");
                                } catch (e) {
                                  toast.error(e instanceof Error ? e.message : "Unable to update.");
                                }
                              }}
                            >
                              {r["active"] ? "Disable" : "Reactivate"}
                            </Button>
                          )}
                          {Boolean(r["phone"]) && (
                            <Button asChild variant="ghost" size="icon" title="WhatsApp">
                              <a
                                href={`https://wa.me/${r["phone"]}`}
                                rel="noreferrer"
                                target="_blank"
                              >
                                <MessageCircle />
                              </a>
                            </Button>
                          )}
                          {kind && module !== "inactive" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit record"
                              onClick={() => openForm(r)}
                            >
                              <Pencil />
                            </Button>
                          )}
                          {canDelete(role) && kind && module !== "inactive" && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Archive record"
                              onClick={() => setDeleting(r)}
                            >
                              <Trash2 />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="module-empty">
              {module === "events" ? (
                <CalendarDays />
              ) : module === "followups" || module === "inactive" ? (
                <HeartHandshake />
              ) : (
                <Users />
              )}
              <h2>{search ? "No matching records" : `No ${titles[module]?.toLowerCase()} yet`}</h2>
              <p>
                {userId
                  ? "Your fellowship records will appear here."
                  : "Sign in with your executive account to view fellowship records."}
              </p>
              {kind && userId && (
                <Button onClick={() => openForm()}>
                  <Plus />
                  Add your first{" "}
                  {module === "members"
                    ? "member"
                    : module === "events"
                      ? "event"
                      : module === "visitors"
                        ? "visitor"
                        : "follow-up"}
                </Button>
              )}
            </div>
          )}
          <div className="flex justify-between mt-4 text-xs text-muted-foreground">
            <span>{rows.length} records</span>
            <span>
              {online ? "Shared fellowship records" : `${pending} changes saved on this device`}
            </span>
          </div>
        </>
      )}
      {form && (
        <RecordForm
          kind={form}
          open
          onClose={() => {
            setForm(null);
            setEdit(undefined);
          }}
          {...(edit ? { record: edit } : {})}
        />
      )}
      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent>
          <DialogTitle>
            {String(
              detail?.["full_name"] ?? detail?.["name"] ?? detail?.["title"] ?? "Record details",
            )}
          </DialogTitle>
          <DialogDescription>WCF KNUST fellowship record</DialogDescription>
          <div className="detail-grid mt-4">
            {Object.entries(detail ?? {})
              .filter(
                ([k]) =>
                  !["id", "created_by", "deleted_at", "birthday_day", "birthday_month"].includes(
                    k,
                  ) && !k.endsWith("_id"),
              )
              .map(([k, v]) => (
                <div key={k}>
                  <label>{k.replaceAll("_", " ")}</label>
                  <strong>{String(v ?? "—")}</strong>
                </div>
              ))}
            {detail && Boolean(detail["birthday_day"]) && (
              <div>
                <label>Birthday</label>
                <strong>
                  {String(detail["birthday_day"])}{" "}
                  {new Date(2000, Number(detail["birthday_month"]) - 1).toLocaleDateString("en", {
                    month: "long",
                  })}
                </strong>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!deleting} onOpenChange={() => setDeleting(null)}>
        <DialogContent>
          <DialogTitle>Archive this record?</DialogTitle>
          <DialogDescription>
            The record will be removed from active lists. As President, you can restore it from
            Deleted records.
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void deleteRow()} disabled={busy}>
              Archive record
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </WcfShell>
  );
}
function Attendance() {
  const { data, userId, refresh, online } = useWcf();
  const save = useServerFn(saveAttendance);
  const [search, setSearch] = useState(""),
    [date, setDate] = useState(new Date().toISOString().slice(0, 10)),
    [service, setService] = useState("Sunday Service"),
    [present, setPresent] = useState<Set<string>>(new Set()),
    [busy, setBusy] = useState(false);
  const members = data["members"] ?? [],
    filtered = members.filter((r) =>
      String(r["full_name"]).toLowerCase().includes(search.toLowerCase()),
    );
  const existing = (data["attendance_services"] ?? []).find(
    (r) => r["name"] === service && r["service_date"] === date,
  );
  useEffect(() => {
    setPresent(
      new Set(
        (data["attendance_records"] ?? [])
          .filter((r) => r["service_id"] === existing?.["id"] && r["present"])
          .map((r) => String(r["member_id"])),
      ),
    );
  }, [existing?.["id"], data["attendance_records"]]);
  async function submit() {
    if (!userId) {
      toast.error("Sign in to record attendance.");
      return;
    }
    if (!members.length) {
      toast.error("Register members before recording attendance.");
      return;
    }
    setBusy(true);
    try {
      if (!online) {
        await offlineDb().attendance.put({
          id: crypto.randomUUID(),
          userId,
          name: service,
          service_date: date,
          memberIds: members.map((r) => String(r["id"])),
          presentIds: [...present],
          expectedVersion: existing ? String(existing["updated_at"]) : null,
        });
        toast.success("Attendance saved on this device. It will synchronize when connected.");
        return;
      }
      await save({
        data: {
          name: service,
          service_date: date,
          presentIds: [...present],
          memberIds: members.map((r) => String(r["id"])),
          operationId: crypto.randomUUID(),
          expectedVersion: existing ? String(existing["updated_at"]) : null,
        },
      });
      await refresh();
      toast.success(`Attendance saved: ${present.size} members present.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to save attendance.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="flex flex-wrap gap-4 mb-6">
        <label className="form-label">
          Service
          <Input value={service} onChange={(e) => setService(e.target.value)} />
        </label>
        <label className="form-label">
          Service date
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div className="module-toolbar">
        <div className="search-box">
          <Search />
          <Input
            placeholder="Search members…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => setPresent(new Set(filtered.map((r) => String(r["id"]))))}
          >
            <Check />
            Mark all present
          </Button>
          <Button onClick={() => void submit()} disabled={busy}>
            <ClipboardCheck />
            {busy ? "Saving…" : "Save attendance"}
          </Button>
        </div>
      </div>
      {members.length ? (
        <>
          <p className="text-xs text-muted-foreground mb-3">
            {present.size} present · {members.length - present.size} absent
          </p>
          {filtered.map((m) => (
            <label className="check-row" key={String(m["id"])}>
              <input
                type="checkbox"
                checked={present.has(String(m["id"]))}
                onChange={(e) =>
                  setPresent((prev) => {
                    const next = new Set(prev);
                    if (e.target.checked) next.add(String(m["id"]));
                    else next.delete(String(m["id"]));
                    return next;
                  })
                }
              />
              <span>
                <strong>{String(m["full_name"])}</strong>
                <small>
                  {String(m["course"])} · {String(m["hostel"])}
                </small>
              </span>
              <span className="ml-auto text-xs text-muted-foreground">
                {present.has(String(m["id"])) ? "Present" : "Absent"}
              </span>
            </label>
          ))}
        </>
      ) : (
        <div className="module-empty">
          <ClipboardCheck />
          <h2>Ready for your first gathering</h2>
          <p>Register your fellowship members, then mark attendance here.</p>
        </div>
      )}
    </>
  );
}
function Settings({ name }: { name: string }) {
  const { userId, pending, sync } = useWcf();
  return (
    <>
      <div className="section-list">
        <section>
          <h2 className="text-base font-semibold">Account</h2>
          <p className="text-muted-foreground text-xs mt-2">
            {userId ? name : "Sign in to manage your account."}
          </p>
          {userId && <AccountSettings />}
        </section>
        <section className="border-t pt-6">
          <h2 className="text-base font-semibold">Device synchronization</h2>
          <p className="text-xs text-muted-foreground my-3">{pending} pending changes</p>
          <Button variant="outline" onClick={() => void sync()}>
            <RefreshCw />
            Synchronize now
          </Button>
        </section>
      </div>
      <div className="notice">
        Offline changes stay on this device until synchronization completes. WhatsApp and live
        notifications require an internet connection.
      </div>
    </>
  );
}
function AccountSettings() {
  const { name, role, data, refresh } = useWcf();
  const update = useServerFn(updateAccount),
    settings = useServerFn(updateSettings);
  const [fullName, setFullName] = useState(name),
    [currentPassword, setCurrentPassword] = useState(""),
    [password, setPassword] = useState(""),
    [days, setDays] = useState(Number(data["system_settings"]?.[0]?.["inactivity_days"] ?? 60));
  return (
    <div className="space-y-5 mt-5 max-w-md">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await update({ data: { fullName } });
            await refresh();
            toast.success("Display name updated.");
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Unable to update.");
          }
        }}
      >
        <label className="form-label">
          Display name
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </label>
        <Button>Save name</Button>
      </form>
      <form
        className="space-y-3 border-t pt-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.auth.updateUser({
            password,
            current_password: currentPassword,
          });
          if (error) toast.error(error.message);
          else {
            toast.success("Password changed.");
            setPassword("");
            setCurrentPassword("");
          }
        }}
      >
        <label className="form-label">
          Current password
          <Input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <label className="form-label">
          New password
          <Input
            type="password"
            minLength={12}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </label>
        <Button variant="outline">Change password</Button>
      </form>
      {isLeader(role) && (
        <form
          className="space-y-3 border-t pt-5"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await settings({ data: { days } });
              await refresh();
              toast.success("Inactivity threshold updated.");
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Unable to update.");
            }
          }}
        >
          <label className="form-label">
            Inactivity threshold (days)
            <Input
              type="number"
              min={1}
              max={365}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
            />
          </label>
          <Button variant="outline">Save threshold</Button>
        </form>
      )}
      <div className="notice">
        Temporary executive IDs cannot receive email. Replace your temporary name and connect a real
        email address before using email-based recovery.
      </div>
    </div>
  );
}
function Recovery() {
  const read = useServerFn(readRecords),
    archive = useServerFn(archiveRecord);
  const [rows, setRows] = useState<Row[]>([]),
    [table, setTable] = useState<"members" | "events" | "visitors" | "followups">("members"),
    [loaded, setLoaded] = useState(false);
  async function load() {
    try {
      setRows(await read({ data: { table, archived: true } }));
      setLoaded(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unable to load archive.");
    }
  }
  return (
    <>
      <div className="module-toolbar">
        <select
          className="max-w-48"
          value={table}
          onChange={(e) => {
            setTable(e.target.value as typeof table);
            setLoaded(false);
            setRows([]);
          }}
        >
          {["members", "events", "visitors", "followups"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <Button variant="outline" onClick={() => void load()}>
          <Archive />
          Load archived records
        </Button>
      </div>
      {rows.map((r) => (
        <div className="preview-row" key={String(r["id"])}>
          <strong>{String(r["full_name"] ?? r["name"] ?? r["id"])}</strong>
          <Button
            className="ml-auto"
            variant="outline"
            onClick={async () => {
              try {
                await archive({ data: { table, id: String(r["id"]), restore: true } });
                await load();
                toast.success("Record restored.");
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Could not restore.");
              }
            }}
          >
            Restore <ArrowRight />
          </Button>
        </div>
      ))}
      {loaded && !rows.length && (
        <div className="module-empty">
          <Archive />
          <h2>No archived records</h2>
          <p>Deleted records will appear here when available.</p>
        </div>
      )}
    </>
  );
}
