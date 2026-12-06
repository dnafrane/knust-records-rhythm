import { describe, it, expect } from "vitest";
import { ghanaPhone, isInactive, canDelete, isLeader, validBirthday } from "./rules";
describe("WCF business rules", () => {
  it("uses 60 days for inactivity", () => {
    expect(isInactive("2026-10-07", "2026-01-01", 60, new Date("2026-12-06"))).toBe(true);
    expect(isInactive("2026-10-08", "2026-01-01", 60, new Date("2026-12-06"))).toBe(false);
  });
  it("evaluates new members from registration", () => {
    expect(isInactive(null, "2026-10-07", 60, new Date("2026-12-06"))).toBe(true);
  });
  it("reactivates a returning attendee", () => {
    expect(isInactive("2026-12-06", "2026-01-01", 60, new Date("2026-12-06"))).toBe(false);
  });
  it("reserves deletion for President", () => {
    expect(canDelete("president")).toBe(true);
    expect(canDelete("vice_coordinator")).toBe(false);
    expect(canDelete("executive")).toBe(false);
  });
  it("gives both leaders administrative authority", () => {
    expect(isLeader("president")).toBe(true);
    expect(isLeader("vice_coordinator")).toBe(true);
    expect(isLeader("executive")).toBe(false);
  });
  it("normalizes Ghana WhatsApp numbers", () => {
    expect(ghanaPhone("024 123 4567")).toBe("233241234567");
    expect(ghanaPhone("+233 24 123 4567")).toBe("233241234567");
    expect(() => ghanaPhone("123")).toThrow();
  });
  it("validates birthdays without birth year", () => {
    expect(validBirthday(29, 2)).toBe(true);
    expect(validBirthday(31, 4)).toBe(false);
  });
});
