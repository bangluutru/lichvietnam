import { describe, expect, it } from "vitest";
import {
  findNearestGoodDimensions,
  getCompassReading,
  measureLoBanAll,
  measureLoBanSingle,
} from "../loban";

describe("La Bàn 24 Sơn Hướng & Thước Lỗ Ban 3 Loại", () => {
  it("resolves 24 Sơn Hướng cleanly across 0°/360° boundary", () => {
    expect(getCompassReading(0).sonInfo.son).toBe("Tý");
    expect(getCompassReading(359).sonInfo.son).toBe("Tý");
    expect(getCompassReading(352.5).sonInfo.son).toBe("Tý");
    expect(getCompassReading(180).sonInfo.son).toBe("Ngọ");
    expect(getCompassReading(180).toa).toContain("Tý");
  });

  it("evaluates all 3 Lỗ Ban rulers and wraps across cycle boundaries", () => {
    // 81 cm is famously Đại Cát on 52.2 (Tài/Thiên Tài/Tể Tướng?) and 42.9 (Tài)
    const r52 = measureLoBanSingle(81, "52.2");
    expect(r52.isGood).toBe(true);

    const all = measureLoBanAll(52.2);
    expect(all["52.2"].cungLon).toBe("Quý Nhân");
    expect(all["52.2"].isGood).toBe(true);

    const nearest = findNearestGoodDimensions(70, ["52.2", "42.9"]);
    expect(nearest.smaller).not.toBeNull();
    expect(nearest.larger).not.toBeNull();
    if (nearest.larger !== null) {
      expect(measureLoBanSingle(nearest.larger, "52.2").isGood).toBe(true);
      expect(measureLoBanSingle(nearest.larger, "42.9").isGood).toBe(true);
    }
  });
});
