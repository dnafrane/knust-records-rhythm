export function ghanaPhone(value: string) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `233${digits.slice(1)}`;
  if (digits.length === 9) digits = `233${digits}`;
  if (!/^233\d{9}$/.test(digits)) throw new Error("Enter a valid Ghanaian contact number.");
  return digits;
}
export function daysSince(date: string, today = new Date()) {
  return Math.max(
    0,
    Math.floor(
      (Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) -
        new Date(`${date.slice(0, 10)}T00:00:00Z`).getTime()) /
        86400000,
    ),
  );
}
export function isInactive(
  lastAttendance: string | null,
  registeredOn: string,
  threshold = 60,
  today = new Date(),
) {
  return daysSince(lastAttendance ?? registeredOn, today) >= threshold;
}
export function canDelete(role: string | null) {
  return role === "president";
}
export function isLeader(role: string | null) {
  return role === "president" || role === "vice_coordinator";
}
export function validBirthday(day: number, month: number) {
  return (
    month >= 1 && month <= 12 && day >= 1 && day <= new Date(Date.UTC(2000, month, 0)).getUTCDate()
  );
}
