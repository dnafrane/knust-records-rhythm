import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useWcf, type Row } from "./provider";
import { ghanaPhone, validBirthday } from "@/lib/wcf/rules";
import { toast } from "sonner";
export type FormKind = "members" | "events" | "visitors" | "followups";
export function RecordForm({
  kind,
  open,
  onClose,
  record,
}: {
  kind: FormKind;
  open: boolean;
  onClose: () => void;
  record?: Row;
}) {
  const { data, userId, save } = useWcf(),
    [busy, setBusy] = useState(false);
  const title = { members: "member", events: "event", visitors: "visitor", followups: "follow-up" }[
    kind
  ];
  const input = (name: string, label: string, type = "text", required = true) => (
    <label className="form-label" key={name}>
      {label}
      <Input
        name={name}
        type={type}
        required={required}
        defaultValue={String(
          record?.[name] ?? (type === "date" ? new Date().toISOString().slice(0, 10) : ""),
        )}
      />
    </label>
  );
  const select = (name: string, label: string, options: { value: string; label: string }[]) => (
    <label className="form-label" key={name}>
      {label}
      <select name={name} required defaultValue={String(record?.[name] ?? "")}>
        <option value="" disabled>
          Select {label.toLowerCase()}
        </option>
        {options.map((o) => (
          <option value={o.value} key={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) {
      toast.error("Sign in before saving.");
      return;
    }
    setBusy(true);
    try {
      const f = new FormData(e.currentTarget);
      const values: Record<string, unknown> = Object.fromEntries(f.entries());
      if (kind === "members") {
        values["birthday_day"] = Number(values["birthday_day"]);
        values["birthday_month"] = Number(values["birthday_month"]);
        if (!validBirthday(Number(values["birthday_day"]), Number(values["birthday_month"])))
          throw new Error("Select a valid birthday day and month.");
        values["phone"] = ghanaPhone(String(values["phone"]));
      }
      if (kind === "visitors")
        values["phone"] = values["phone"] ? ghanaPhone(String(values["phone"])) : null;
      if (kind === "followups") {
        values["executive_id"] = userId;
        values["next_followup"] = values["next_followup"] || null;
      }
      const id = String(record?.["id"] ?? crypto.randomUUID());
      await save({
        id: crypto.randomUUID(),
        recordId: id,
        table: kind,
        values,
        create: !record,
        ...(record ? { expectedVersion: String(record["updated_at"]) } : {}),
      });
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Record could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogTitle>
          {record ? "Edit" : "Add"} {title}
        </DialogTitle>
        <DialogDescription>
          {kind === "members"
            ? "A new connection in our fellowship."
            : "Keep your fellowship records up to date."}
        </DialogDescription>
        <form onSubmit={submit} className="form-grid mt-3">
          {kind === "members" && (
            <>
              {input("full_name", "Full name")}
              <div className="grid grid-cols-2 gap-3">
                {select(
                  "birthday_day",
                  "Birthday day",
                  Array.from({ length: 31 }, (_, i) => ({
                    value: String(i + 1),
                    label: String(i + 1),
                  })),
                )}
                {select(
                  "birthday_month",
                  "Birthday month",
                  Array.from({ length: 12 }, (_, i) => ({
                    value: String(i + 1),
                    label: new Date(2000, i, 1).toLocaleString("en", { month: "long" }),
                  })),
                )}
              </div>
              {input("course", "Course offering")}
              {input("hostel", "Hostel of residence")}
              {select(
                "academic_level",
                "Academic level",
                ["100", "200", "300", "400", "500", "600", "Postgraduate", "Alumnus"].map(
                  (value) => ({ value, label: value }),
                ),
              )}
              {input("phone", "Contact number", "tel")}
              {select(
                "assigned_executive_id",
                "Assigned executive",
                (data["profiles"] ?? [])
                  .filter((r) => r["active"])
                  .map((r) => ({ value: String(r["id"]), label: String(r["full_name"]) })),
              )}
            </>
          )}
          {kind === "events" && (
            <>
              {input("name", "Event name")}
              {input("event_date", "Date", "date")}
              <div className="grid grid-cols-2 gap-3">
                {input("start_time", "Start time", "time")}
                {input("end_time", "End time", "time", false)}
              </div>
              {input("location", "Location")}
              {select(
                "category",
                "Category",
                ["Fellowship", "Prayer", "Outreach", "Special programme"].map((value) => ({
                  value,
                  label: value,
                })),
              )}
              <label className="form-label">
                Description
                <Textarea name="description" defaultValue={String(record?.["description"] ?? "")} />
              </label>
            </>
          )}
          {kind === "visitors" && (
            <>
              {input("full_name", "Full name")}
              {input("phone", "Contact number", "tel", false)}
              {input("visited_on", "Date visited", "date")}
              {input("service", "Service attended")}
              {input("course", "Course or institution", "text", false)}
              {input("hostel", "Hostel / residence", "text", false)}
            </>
          )}
          {kind === "followups" && (
            <>
              {select(
                "member_id",
                "Member",
                (data["members"] ?? []).map((r) => ({
                  value: String(r["id"]),
                  label: String(r["full_name"]),
                })),
              )}
              {input("contacted_on", "Contact date", "date")}
              {select(
                "method",
                "Contact method",
                ["WhatsApp", "In person", "Other"].map((value) => ({ value, label: value })),
              )}
              {select(
                "outcome",
                "Outcome",
                [
                  "Reached member",
                  "No answer",
                  "Number unavailable",
                  "Will visit",
                  "Needs pastoral support",
                  "Follow-up scheduled",
                  "Other",
                ].map((value) => ({ value, label: value })),
              )}
              {input("next_followup", "Next follow-up", "date", false)}
            </>
          )}
          {kind !== "events" && (
            <label className="form-label">
              Notes
              <Textarea name="notes" defaultValue={String(record?.["notes"] ?? "")} />
            </label>
          )}
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={busy}>{busy ? "Saving…" : `Save ${title}`}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
