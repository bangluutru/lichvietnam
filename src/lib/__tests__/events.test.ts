import { describe, expect, it } from "vitest";
import { buildBackupJson, parseBackupJson } from "../backup";
import {
  getBuiltInHolidayCountdowns,
  memorialToEvent,
  resolveEventOccurrence,
  SAMPLE_EVENTS,
} from "../events";
import { SAMPLE_MEMORIALS } from "../sogio";
import { DEFAULT_WIDGET_STATE } from "../widgets";

describe("Unified Events, Up Next & Backup Engine", () => {
  it("converts legacy memorial entries and resolves countdown/countup cleanly", () => {
    const ev = memorialToEvent(SAMPLE_MEMORIALS[0]!);
    expect(ev.category).toBe("gio");
    expect(ev.calendarType).toBe("lunar");

    const occ = resolveEventOccurrence(SAMPLE_EVENTS[2]!, { day: 19, month: 12, year: 2026 });
    expect(occ.event.mode).toBe("countup");
    expect(occ.daysDiff).toBeGreaterThan(10000);
    expect(occ.labelVi).toContain("Đã qua");
  });

  it("generates built-in Vietnamese holiday countdowns sorted ascending", () => {
    const list = getBuiltInHolidayCountdowns({ day: 19, month: 12, year: 2026 });
    expect(list.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < list.length; i++) {
      expect(list[i]!.daysDiff).toBeGreaterThanOrEqual(list[i - 1]!.daysDiff);
    }
  });

  it("exports and safely restores JSON backup while rejecting bad input", () => {
    const raw = buildBackupJson({
      events: [...SAMPLE_EVENTS],
      widgets: DEFAULT_WIDGET_STATE,
      cityId: "hanoi",
      lang: "vi",
      theme: "giay-do",
    });
    const parsed = parseBackupJson(raw);
    expect(parsed.error).toBeNull();
    expect(parsed.data?.events).toHaveLength(3);

    const bad = parseBackupJson("{not json");
    expect(bad.error).not.toBeNull();
  });
});
