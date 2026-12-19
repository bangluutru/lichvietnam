import { describe, expect, it } from "vitest";
import {
  getBiorhythm,
  getFastingDayInfo,
  getLyThuanPhongHours,
  getMoonPhase,
  getSunTimes,
} from "../astronomy";

describe("Astronomy, Fasting, Biorhythm & Lý Thuần Phong", () => {
  it("calculates moon phase illumination cleanly between 0 and 100", () => {
    const full = getMoonPhase(25, 9, 2026); // Trung Thu 2026 (Rằm tháng 8)
    expect(full.illumination).toBeGreaterThan(90);

    const newMoon = getMoonPhase(17, 2, 2026); // Mùng 1 Tết 2026
    expect(newMoon.illumination).toBeLessThan(10);
  });

  it("computes realistic sunrise/sunset times for Hanoi & Ho Chi Minh City", () => {
    const hanoiWinter = getSunTimes(19, 12, 2026, 21.0285, 105.8542, 7);
    expect(hanoiWinter.sunrise).toMatch(/^06:\d{2}$/);
    expect(hanoiWinter.sunset).toMatch(/^17:\d{2}$/);
    expect(hanoiWinter.daylightMinutes).toBeGreaterThan(600);
    expect(hanoiWinter.daylightMinutes).toBeLessThan(720);

    const hcm = getSunTimes(19, 12, 2026, 10.8231, 106.6297, 7);
    expect(hcm.daylightMinutes).toBeGreaterThan(hanoiWinter.daylightMinutes);
  });

  it("identifies lunar fasting days accurately", () => {
    expect(getFastingDayInfo(1, 30).isFasting).toBe(true);
    expect(getFastingDayInfo(15, 30).regimes).toContain("Nhị trai");
    expect(getFastingDayInfo(10, 30).isFasting).toBe(false);
  });

  it("produces 15-point biorhythm series and 6 Lý Thuần Phong slots", () => {
    const bio = getBiorhythm({ day: 15, month: 8, year: 1992 }, { day: 19, month: 12, year: 2026 });
    expect(bio.series).toHaveLength(15);
    expect(bio.current.physical).toBeGreaterThanOrEqual(-100);
    expect(bio.current.physical).toBeLessThanOrEqual(100);

    const ltp = getLyThuanPhongHours(11, 10);
    expect(ltp).toHaveLength(6);
    expect(ltp[0]?.pairLabel).toBe("Tý / Ngọ");
  });
});
