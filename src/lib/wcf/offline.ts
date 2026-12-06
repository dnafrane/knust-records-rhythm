import Dexie, { type Table } from "dexie";
import { encrypt, decrypt, type Ciphertext } from "./cipher";
export interface Pending {
  id: string;
  userId: string;
  table: "members" | "events" | "visitors" | "followups";
  recordId: string;
  values: Record<string, unknown>;
  create: boolean;
  expectedVersion?: string;
  createdAt: string;
  attempts: number;
  error?: string;
}
export interface AttendancePending {
  id: string;
  userId: string;
  name: string;
  service_date: string;
  memberIds: string[];
  presentIds: string[];
  expectedVersion: string | null;
  error?: string;
}
interface Envelope {
  id: string;
  userId: string;
  payload: Ciphertext;
}
class SecureTable<T extends { id: string; userId: string }> {
  constructor(private table: Table<Envelope, string>) {}
  async put(record: T) {
    return this.table.put({ id: record.id, userId: record.userId, payload: await encrypt(record) });
  }
  async delete(id: string) {
    return this.table.delete(id);
  }
  async clear() {
    return this.table.clear();
  }
  async update(id: string, changes: Partial<T>) {
    const row = await this.table.get(id);
    if (!row) return;
    const plain = await decrypt<T>(row.payload);
    await this.put({ ...plain, ...changes });
  }
  where(_field: "userId") {
    return {
      equals: (userId: string) => ({
        toArray: async () =>
          Promise.all(
            (await this.table.where("userId").equals(userId).toArray()).map((r) =>
              decrypt<T>(r.payload),
            ),
          ),
        count: () => this.table.where("userId").equals(userId).count(),
      }),
    };
  }
}
class OfflineDatabase extends Dexie {
  declare sealedCache: Table<{ key: string; payload: Ciphertext }, string>;
  declare sealedPending: Table<Envelope, string>;
  declare sealedAttendance: Table<Envelope, string>;
  constructor() {
    super("wcf-secure-v1");
    this.version(1).stores({
      sealedCache: "key",
      sealedPending: "id,userId",
      sealedAttendance: "id,userId",
    });
  }
  get pending() {
    return new SecureTable<Pending>(this.sealedPending);
  }
  get attendance() {
    return new SecureTable<AttendancePending>(this.sealedAttendance);
  }
  get cache() {
    return {
      put: async (record: { key: string; rows: Record<string, unknown>[] }) =>
        this.sealedCache.put({ key: record.key, payload: await encrypt(record.rows) }),
      get: async (key: string) => {
        const record = await this.sealedCache.get(key);
        return record
          ? { key, rows: await decrypt<Record<string, unknown>[]>(record.payload) }
          : undefined;
      },
      clear: () => this.sealedCache.clear(),
    };
  }
}
let db: OfflineDatabase | undefined;
export function offlineDb() {
  if (!db) {
    db = new OfflineDatabase();
    void Dexie.delete("wcf-knust");
  }
  return db;
}
