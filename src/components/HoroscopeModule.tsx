import { useMemo, useState } from "react";
import { calculateHoroscope, type Gender } from "../lib/horoscope";
import type { SolarDate } from "../lib/lunar";

interface HoroscopeModuleProps {
  todaySolar: SolarDate;
}

export function HoroscopeModule({ todaySolar }: HoroscopeModuleProps) {
  const [birthYear, setBirthYear] = useState(1992);
  const [gender, setGender] = useState<Gender>("nam");
  const [targetYear, setTargetYear] = useState(todaySolar.year);

  const safeBirth = Math.min(2026, Math.max(1920, birthYear || 1992));
  const safeTarget = Math.min(2050, Math.max(safeBirth, targetYear || todaySolar.year));

  const result = useMemo(
    () => calculateHoroscope(safeBirth, gender, safeTarget),
    [safeBirth, gender, safeTarget]
  );

  const badgeClass = (rating: string) => {
    if (rating === "Cát") return "badge-cat";
    if (rating === "Hung") return "badge-danger";
    return "badge-gold";
  };

  return (
    <section aria-labelledby="tu-vi-heading">
      <div className="page-intro">
        <div>
          <h1 id="tu-vi-heading" className="page-heading">
            Tử Vi Sao Hạn &amp; Bát Trạch
          </h1>
          <p className="section-lead">
            Tra cứu Sao Chiếu Mệnh (Cửu Diệu), Niên Hạn, Cung Phi Bát Trạch và 3 hạn lớn Tam Tai – Kim Lâu – Hoang Ốc.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="field-group">
            <label className="field-label" htmlFor="tv-birth-year">
              Năm sinh Âm lịch
            </label>
            <input
              id="tv-birth-year"
              className="input"
              type="number"
              min={1920}
              max={2026}
              value={birthYear}
              onChange={(e) => setBirthYear(Number(e.target.value))}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="tv-gender">
              Giới tính
            </label>
            <select
              id="tv-gender"
              className="select"
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
            >
              <option value="nam">Nam mạng</option>
              <option value="nu">Nữ mạng</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="tv-target-year">
              Năm xem vận hạn
            </label>
            <input
              id="tv-target-year"
              className="input"
              type="number"
              min={1950}
              max={2050}
              value={targetYear}
              onChange={(e) => setTargetYear(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="almanac-grid">
        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Thông Tin Bản Mệnh</h2>
            <span className="badge badge-gold">Tuổi mụ: {result.lunarAge}</span>
          </div>
          <div className="info-kv-list">
            <div className="info-kv-row">
              <span className="info-kv-key">Tuổi Can Chi</span>
              <span className="info-kv-val">{result.birthCanChi}</span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Bản mệnh Ngũ hành (Nạp Âm)</span>
              <span className="info-kv-val">
                {result.napAm.name} ({result.napAm.element})
              </span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Cung Phi Bát Trạch</span>
              <span className="info-kv-val">
                Cung {result.cungPhi.cung} ({result.cungPhi.element}) · {result.cungPhi.nhom}
              </span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">4 Hướng Hợp (Cát)</span>
              <span className="info-kv-val" style={{ color: "var(--jade-700)" }}>
                {result.cungPhi.goodDirections.map((d) => `${d.direction} (${d.type})`).join(", ")}
              </span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">4 Hướng Tránh (Hung)</span>
              <span className="info-kv-val" style={{ color: "var(--crimson-700)" }}>
                {result.cungPhi.badDirections.map((d) => `${d.direction} (${d.type})`).join(", ")}
              </span>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <h2 className="section-title">
              Sao Chiếu Mệnh &amp; Niên Hạn ({result.targetYear} — {result.targetCanChi})
            </h2>
          </div>
          <div style={{ display: "grid", gap: 14 }}>
            <div style={{ padding: 12, borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong>Sao {result.saoChieuMenh.name} ({result.saoChieuMenh.element})</strong>
                <span className={`badge ${badgeClass(result.saoChieuMenh.rating)}`}>
                  {result.saoChieuMenh.rating}
                </span>
              </div>
              <p style={{ marginTop: 6, fontSize: "0.9rem" }}>{result.saoChieuMenh.summary}</p>
              <p style={{ marginTop: 4, fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                <strong>Tháng lưu ý:</strong> {result.saoChieuMenh.cautionMonths}.{" "}
                <strong>Cách ứng xử:</strong> {result.saoChieuMenh.remedy}
              </p>
            </div>

            <div style={{ padding: 12, borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong>Hạn {result.nienHan.name}</strong>
                <span className={`badge ${badgeClass(result.nienHan.rating)}`}>
                  {result.nienHan.rating}
                </span>
              </div>
              <p style={{ marginTop: 6, fontSize: "0.9rem" }}>{result.nienHan.summary}</p>
              <p style={{ marginTop: 4, fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                <strong>Lời khuyên:</strong> {result.nienHan.advice}
              </p>
            </div>
          </div>
        </article>
      </div>

      <div className="horoscope-3col">
        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Hạn Tam Tai</h2>
            <span className={`badge ${result.tamTai.hasTamTai ? "badge-danger" : "badge-cat"}`}>
              {result.tamTai.hasTamTai ? "Phạm Tam Tai" : "Không phạm"}
            </span>
          </div>
          <p style={{ fontSize: "0.92rem" }}>{result.tamTai.explanation}</p>
        </article>

        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Hạn Kim Lâu</h2>
            <span className={`badge ${result.kimLau.hasKimLau ? "badge-danger" : "badge-cat"}`}>
              {result.kimLau.hasKimLau ? "Phạm Kim Lâu" : "Không phạm"}
            </span>
          </div>
          <p style={{ fontSize: "0.92rem" }}>{result.kimLau.explanation}</p>
        </article>

        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Hạn Hoang Ốc</h2>
            <span className={`badge ${result.hoangOc.isBad ? "badge-danger" : "badge-cat"}`}>
              {result.hoangOc.palace}
            </span>
          </div>
          <p style={{ fontSize: "0.92rem" }}>{result.hoangOc.explanation}</p>
        </article>
      </div>
    </section>
  );
}
