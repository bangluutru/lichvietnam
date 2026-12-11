import { describe, expect, it } from "vitest";
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getLeapMonthInLunarYear,
  jdFromDate,
  jdToDate,
} from "../lunar";

describe("Vietnamese Lunar Calendar (UTC+7)", () => {
  it("matches official Tết Nguyên Đán dates 2024–2027", () => {
    const tet2024 = convertSolar2Lunar(10, 2, 2024, 7);
    expect([tet2024.day, tet2024.month, tet2024.year, tet2024.leap]).toEqual([
      1, 1, 2024, false,
    ]);

    const tet2025 = convertSolar2Lunar(29, 1, 2025, 7);
    expect([tet2025.day, tet2025.month, tet2025.year, tet2025.leap]).toEqual([
      1, 1, 2025, false,
    ]);

    const tet2026 = convertSolar2Lunar(17, 2, 2026, 7);
    expect([tet2026.day, tet2026.month, tet2026.year, tet2026.leap]).toEqual([
      1, 1, 2026, false,
    ]);

    const tet2027 = convertSolar2Lunar(6, 2, 2027, 7);
    expect([tet2027.day, tet2027.month, tet2027.year, tet2027.leap]).toEqual([
      1, 1, 2027, false,
    ]);
  });

  it("matches Giỗ Tổ 2026, Trung Thu 2026, and 2025 leap month 6", () => {
    const gioTo2026 = convertSolar2Lunar(26, 4, 2026, 7);
    expect([gioTo2026.day, gioTo2026.month, gioTo2026.year]).toEqual([10, 3, 2026]);

    const trungThu2026 = convertSolar2Lunar(25, 9, 2026, 7);
    expect([trungThu2026.day, trungThu2026.month, trungThu2026.year]).toEqual([
      15, 8, 2026,
    ]);

    expect(getLeapMonthInLunarYear(2025, 7)).toBe(6);
    const leap6 = convertSolar2Lunar(25, 7, 2025, 7);
    expect([leap6.day, leap6.month, leap6.year, leap6.leap]).toEqual([
      1, 6, 2025, true,
    ]);
  });

  it("maintains exact round-trip invariance across 1000 consecutive days", () => {
    const startJd = jdFromDate(1, 1, 2024);
    for (let i = 0; i < 1000; i++) {
      const solar = jdToDate(startJd + i);
      const lunar = convertSolar2Lunar(solar.day, solar.month, solar.year, 7);
      const back = convertLunar2Solar(
        lunar.day,
        lunar.month,
        lunar.year,
        lunar.leap,
        7
      );
      expect(back).toEqual(solar);
    }
  });
});
