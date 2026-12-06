import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
const tableSchema = z.enum([
  "members",
  "attendance_services",
  "attendance_records",
  "visitors",
  "followups",
  "events",
  "notifications",
  "profiles",
  "user_roles",
  "audit_logs",
  "system_settings",
]);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const text = z.string().trim().min(1).max(250);
const schemas = {
  members: z.object({
    full_name: text,
    birthday_day: z.number().int().min(1).max(31),
    birthday_month: z.number().int().min(1).max(12),
    course: text,
    hostel: text,
    academic_level: text,
    phone: z.string().regex(/^233\d{9}$/),
    assigned_executive_id: z.string().uuid(),
    notes: z.string().max(5000).default(""),
  }),
  events: z.object({
    name: text,
    description: z.string().max(5000).default(""),
    event_date: date,
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    end_time: z.string().nullable().optional(),
    location: text,
    category: text,
    status: z.enum(["Upcoming", "Cancelled", "Completed"]).default("Upcoming"),
  }),
  visitors: z.object({
    full_name: text,
    phone: z
      .string()
      .regex(/^233\d{9}$/)
      .nullable(),
    visited_on: date,
    service: text,
    course: z.string().max(250).default(""),
    hostel: z.string().max(250).default(""),
    notes: z.string().max(5000).default(""),
  }),
  followups: z.object({
    member_id: z.string().uuid(),
    executive_id: z.string().uuid(),
    contacted_on: date,
    method: z.enum(["WhatsApp", "In person", "Other"]),
    outcome: text,
    notes: z.string().max(5000).default(""),
    next_followup: date.nullable(),
  }),
};
export const readRecords = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ table: tableSchema, archived: z.boolean().default(false) }))
  .handler(async ({ data, context }) => {
    const client: SupabaseClient = context.supabase;
    let q = client
      .from(data.table)
      .select("*")
      .order(data.table === "system_settings" ? "id" : "created_at", { ascending: false })
      .limit(500);
    if (
      [
        "members",
        "events",
        "visitors",
        "followups",
        "attendance_services",
        "attendance_records",
      ].includes(data.table)
    )
      q = data.archived ? q.not("deleted_at", "is", null) : q.is("deleted_at", null);
    const result = await q;
    if (result.error) throw new Error(result.error.message);
    return (result.data ?? []).map(
      (row: Record<string, unknown>) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [
            key,
            typeof value === "string" || typeof value === "number" || typeof value === "boolean"
              ? value
              : value == null
                ? null
                : JSON.stringify(value),
          ]),
        ) as Record<string, string | number | boolean | null>,
    );
  });
export const saveRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      table: z.enum(["members", "events", "visitors", "followups"]),
      id: z.string().uuid(),
      values: z.record(z.string(), z.unknown()),
      expectedVersion: z.string().optional(),
      create: z.boolean(),
    }),
  )
  .handler(async ({ data, context }) => {
    const values = schemas[data.table].parse(data.values);
    const client: SupabaseClient = context.supabase;
    const { data: existing } = await client
      .from(data.table)
      .select("updated_at")
      .eq("id", data.id)
      .maybeSingle();
    if (data.create && existing) return { id: data.id };
    if (!data.create && existing?.["updated_at"] !== data.expectedVersion)
      throw new Error("This record changed on another device. Reload it before saving.");
    const result = data.create
      ? await client
          .from(data.table)
          .insert({ ...values, id: data.id, created_by: context.userId })
          .select("id")
          .single()
      : await client
          .from(data.table)
          .update(values)
          .eq("id", data.id)
          .eq("updated_at", data.expectedVersion ?? "")
          .select("id")
          .single();
    if (result.error) throw new Error(result.error.message);
    return { id: data.id };
  });
export const saveAttendance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      name: text,
      service_date: date,
      presentIds: z.array(z.string().uuid()).max(500),
      memberIds: z.array(z.string().uuid()).max(500),
      operationId: z.string().uuid(),
      expectedVersion: z.string().nullable(),
    }),
  )
  .handler(async ({ data, context }) => {
    const result = await context.supabase.rpc("record_service_attendance", {
      operation_id: data.operationId,
      service_name: data.name,
      service_day: data.service_date,
      member_ids: data.memberIds,
      present_ids: data.presentIds,
      ...(data.expectedVersion ? { expected_version: data.expectedVersion } : {}),
    });
    if (result.error) throw new Error(result.error.message);
    return { count: data.presentIds.length };
  });
export const archiveRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      table: z.enum(["members", "events", "visitors", "followups", "attendance_services"]),
      id: z.string().uuid(),
      restore: z.boolean().default(false),
    }),
  )
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "president",
    });
    if (!allowed) throw new Error("Only the President can delete or restore records.");
    const result = await context.supabase
      .from(data.table)
      .update({ deleted_at: data.restore ? null : new Date().toISOString() })
      .eq("id", data.id);
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });
