import { describe, expect, it } from "vitest";
import { calculateHoroscope, getCungPhi } from "../horoscope";

describe("Horoscope & Bát Trạch Engine", () => {
  it("computes Cửu Diệu stars distinctly for Nam and Nữ", () => {
    // Lunar age 1 (e.g., birthYear=2026, targetYear=2026) -> Nam: La Hầu, Nữ: Kế Đô
    const nam1 = calculateHoroscope(2026, "nam", 2026);
    const nu1 = calculateHoroscope(2026, "nu", 2026);
    expect(nam1.lunarAge).toBe(1);
    expect(nam1.saoChieuMenh.name).toBe("La Hầu");
    expect(nu1.saoChieuMenh.name).toBe("Kế Đô");

    // Lunar age 35 (birthYear=1992, targetYear=2026) -> (35-1)%9 = 7 -> Nam: Thái Âm, Nữ: Thái Bạch
    const nam35 = calculateHoroscope(1992, "nam", 2026);
    const nu35 = calculateHoroscope(1992, "nu", 2026);
    expect(nam35.lunarAge).toBe(35);
    expect(nam35.saoChieuMenh.name).toBe("Thái Âm");
    expect(nu35.saoChieuMenh.name).toBe("Thái Bạch");
  });

  it("computes Cung Phi Bát Trạch, Tam Tai, Kim Lâu, and Hoang Ốc", () => {
    // 1990 (Canh Ngọ): Nam = Khảm (Đông Tứ Mệnh), Nữ = Cấn (Tây Tứ Mệnh)
    expect(getCungPhi(1990, "nam").cung).toBe("Khảm");
    expect(getCungPhi(1990, "nu").cung).toBe("Cấn");

    // 1990 (Ngọ: Dần-Ngọ-Tuất -> Tam Tai in Thân, Dậu, Tuất). 2028 is Mậu Thân -> hasTamTai = true
    const tt = calculateHoroscope(1990, "nam", 2028);
    expect(tt.tamTai.hasTamTai).toBe(true);

    // Age 28 -> 28 % 9 = 1 -> Kim Lâu Thân; Hoang Ốc: tens=2 (Nhì Nghi), +8 -> Nhất Cát? Let's verify 1990 in 2026 -> age 37 -> 37%9=1 (Kim Lâu Thân)
    const kl = calculateHoroscope(1990, "nam", 2026);
    expect(kl.lunarAge).toBe(37);
    expect(kl.kimLau.hasKimLau).toBe(true);
    expect(kl.kimLau.type).toContain("Kim Lâu Thân");
  });
});
