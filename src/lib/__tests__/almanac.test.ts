import { describe, expect, it } from "vitest";
import {
  evaluateAuspiciousDay,
  findAuspiciousDays,
  getCanChiYear,
  getDayDetails,
  getNapAm,
  getYearCanChiIndices,
} from "../almanac";

describe("Vietnamese Almanac Engine", () => {
  it("computes Can Chi and Nạp Âm accurately for years 2024–2026", () => {
    expect(getCanChiYear(2024)).toBe("Giáp Thìn");
    expect(getCanChiYear(2025)).toBe("Ất Tỵ");
    expect(getCanChiYear(2026)).toBe("Bính Ngọ");

    const y2024 = getYearCanChiIndices(2024);
    expect(getNapAm(y2024.canIndex, y2024.chiIndex)).toEqual({
      name: "Phú Đăng Hỏa",
      element: "Hỏa",
    });

    const y2026 = getYearCanChiIndices(2026);
    expect(getNapAm(y2026.canIndex, y2026.chiIndex)).toEqual({
      name: "Thiên Hà Thủy",
      element: "Thủy",
    });
  });

  it("provides exactly 6 Hoàng Đạo hours and 6 Hắc Đạo hours each day", () => {
    const details = getDayDetails(11, 12, 2026);
    expect(details.hours).toHaveLength(12);
    expect(details.goodHours).toHaveLength(6);
    expect(details.hours.filter((h) => !h.isHoangDao)).toHaveLength(6);
    expect(details.tuoiXung).toHaveLength(3);
  });

  it("evaluates and sorts auspicious days cleanly", () => {
    const single = evaluateAuspiciousDay(17, 2, 2026, "khai_truong", 1990);
    expect(single.score).toBeGreaterThanOrEqual(5);
    expect(single.score).toBeLessThanOrEqual(99);

    const list = findAuspiciousDays(
      { day: 1, month: 3, year: 2026 },
      { day: 31, month: 3, year: 2026 },
      "cuoi_hoi"
    );
    expect(list).toHaveLength(31);
    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1]!.score).toBeGreaterThanOrEqual(list[i]!.score);
    }
  });
});
