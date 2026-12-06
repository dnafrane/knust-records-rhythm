import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
export const updateAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ fullName: z.string().trim().min(2).max(120) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ full_name: data.fullName })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const updateSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ days: z.number().int().min(1).max(365) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("system_settings")
      .update({ inactivity_days: data.days })
      .eq("id", "global");
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const manageExecutive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), active: z.boolean() }))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("is_leader");
    if (!allowed) throw new Error("Leadership access required.");
    if (data.userId === context.userId) throw new Error("You cannot disable your own account.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ active: data.active })
      .eq("id", data.userId);
    if (error) throw new Error(error.message);
    const result = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: data.active ? "none" : "876000h",
    });
    if (result.error) throw new Error(result.error.message);
    await supabaseAdmin.from("audit_logs").insert({
      user_id: context.userId,
      action: data.active ? "ACCOUNT_REACTIVATED" : "ACCOUNT_DISABLED",
      entity: "profiles",
      record_id: data.userId,
    });
    return { ok: true };
  });
export const markRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("recipient_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
