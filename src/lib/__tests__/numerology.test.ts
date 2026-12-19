import { describe, expect, it } from "vitest";
import {
  calculateNumerology,
  normalizeVietnameseName,
  NUMEROLOGY_MEANINGS,
  PERSONAL_YEAR_MEANINGS,
  reduceNumber,
} from "../numerology";

describe("Pythagorean Numerology Engine", () => {
  it("normalizes Vietnamese diacritics including Đ/đ explicitly", () => {
    expect(normalizeVietnameseName("Đặng Thị Ngọc Ánh")).toBe("DANG THI NGOC ANH");
    expect(normalizeVietnameseName("đỗ minh đức")).toBe("DO MINH DUC");
    expect(normalizeVietnameseName("  Nguyễn   Văn  Bình! ")).toBe("NGUYEN VAN BINH");
  });

  it("preserves Master Numbers 11, 22, 33 when requested", () => {
    expect(reduceNumber(11, true)).toBe(11);
    expect(reduceNumber(22, true)).toBe(22);
    expect(reduceNumber(33, true)).toBe(33);
    expect(reduceNumber(11, false)).toBe(2);
    expect(reduceNumber(22, false)).toBe(4);
    expect(reduceNumber(33, false)).toBe(6);
    expect(reduceNumber(29, true)).toBe(11);
    expect(reduceNumber(38, true)).toBe(11);
    expect(reduceNumber(49, true)).toBe(4);
  });

  it("computes core numbers accurately including Y vowel/consonant rule", () => {
    // 1992-08-15: rDay=6, rMonth=8, rYear=1+9+9+2=21->3 => lifePath = 6+8+3=17->8
    const res = calculateNumerology("Nguyễn Minh An", { day: 15, month: 8, year: 1992 }, 2026, 12);
    expect(res.lifePath).toBe(8);
    expect(res.lifePathBase).toBe(8);
    expect(res.birthday).toBe(6);
    expect(res.attitude).toBe(5); // 15+8=23->5
    expect(res.personalYear).toBe(6); // 15+8+2026=2049->15->6
    expect(res.personalMonth).toBe(reduceNumber(res.personalYear + 12, false));

    // In "MY", Y is a vowel (7); in "NGUYEN", Y is adjacent to U & E so consonant (7)
    const myRes = calculateNumerology("MY", { day: 1, month: 1, year: 2000 }, 2026);
    expect(myRes.soulUrge).toBe(7); // Y=7
    expect(myRes.personality).toBe(4); // M=4
    expect(myRes.expression).toBe(reduceNumber(4 + 7, true)); // 11 Master!
  });

  it("builds 3x3 birth chart, detects strength & missing arrows, and computes 4 pinnacles", () => {
    // 1992-08-15 -> digits: 1, 5, 0, 8, 1, 9, 9, 2 -> has 1(x2),2,5,8,9(x2); missing 3,4,6,7
    const res = calculateNumerology("Trần An", { day: 15, month: 8, year: 1992 }, 2026);
    expect(res.birthChart[1]).toBe(2);
    expect(res.birthChart[9]).toBe(2);
    expect(res.birthChart[2]).toBe(1);
    expect(res.birthChart[5]).toBe(1);
    expect(res.birthChart[8]).toBe(1);
    expect(res.birthChart[3]).toBe(0);
    expect(res.birthChart[4]).toBe(0);
    expect(res.birthChart[6]).toBe(0);
    expect(res.birthChart[7]).toBe(0);

    const strengthIds = res.strengthArrows.map((a) => a.id);
    expect(strengthIds).toContain("str-159");
    expect(strengthIds).toContain("str-258");

    // 4 Pinnacles: end1 = 36 - 8 = 28
    expect(res.pinnacles).toHaveLength(4);
    expect(res.pinnacles[0]!.endAge).toBe(28);
    expect(res.pinnacles[1]!.startAge).toBe(29);
    expect(res.pinnacles[1]!.endAge).toBe(37);
    expect(res.pinnacles[2]!.startAge).toBe(38);
    expect(res.pinnacles[2]!.endAge).toBe(46);
    expect(res.pinnacles[3]!.startAge).toBe(47);
    expect(res.pinnacles[3]!.endAge).toBeNull();

    // Missing arrows check for a sparse date (2000-02-02 -> only digit 2)
    const sparse = calculateNumerology("Le Binh", { day: 2, month: 2, year: 2000 }, 2026);
    const missingIds = sparse.missingArrows.map((a) => a.id);
    expect(missingIds).toContain("mis-159");
    expect(missingIds).toContain("mis-369");
    expect(missingIds).toContain("mis-456");
    expect(missingIds).toContain("mis-789");
  });

  it("provides bilingual meanings for all supported numbers", () => {
    for (const num of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]) {
      expect(NUMEROLOGY_MEANINGS[num]?.titleVi).toBeTruthy();
      expect(NUMEROLOGY_MEANINGS[num]?.titleEn).toBeTruthy();
    }
    for (const py of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      expect(PERSONAL_YEAR_MEANINGS[py]?.titleVi).toBeTruthy();
      expect(PERSONAL_YEAR_MEANINGS[py]?.titleEn).toBeTruthy();
    }
  });
});
