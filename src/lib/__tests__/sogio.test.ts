import { describe, expect, it } from "vitest";
import {
  exportMemorialsToIcs,
  getNextMemorialOccurrence,
  parseMemorialsJson,
  SAMPLE_MEMORIALS,
} from "../sogio";

describe("Sổ Giỗ Gia Tộc Engine", () => {
  it("calculates next solar occurrence and rolls over when date has passed", () => {
    const entry = SAMPLE_MEMORIALS[0]!; // 14/3 Âm lịch, deathYear 2014
    const before = getNextMemorialOccurrence(entry, { day: 1, month: 3, year: 2026 });
    expect(before.targetLunarYear).toBe(2026);
    expect(before.daysRemaining).toBeGreaterThan(0);

    const after = getNextMemorialOccurrence(entry, { day: 1, month: 12, year: 2026 });
    expect(after.targetLunarYear).toBe(2027);
  });

  it("validates JSON imports safely and exports valid RFC 5545 .ics", () => {
    const bad = parseMemorialsJson('{"not": "an array"}');
    expect(bad.error).not.toBeNull();

    const mixed = parseMemorialsJson(
      JSON.stringify([
        SAMPLE_MEMORIALS[0],
        { id: "bad", name: "", lunarDay: 99, lunarMonth: 13 },
      ])
    );
    expect(mixed.error).toBeNull();
    expect(mixed.entries).toHaveLength(1);

    const ics = exportMemorialsToIcs([...SAMPLE_MEMORIALS], {
      day: 11,
      month: 12,
      year: 2026,
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("BEGIN:VALARM");
    expect(ics).toContain("END:VCALENDAR");
  });
});
