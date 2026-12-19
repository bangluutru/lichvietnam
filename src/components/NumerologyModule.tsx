import { useMemo, useState } from "react";
import type { Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import {
  calculateNumerology,
  NUMEROLOGY_MEANINGS,
  PERSONAL_YEAR_MEANINGS,
  type BirthChartDigit,
} from "../lib/numerology";

interface NumerologyModuleProps {
  todaySolar: SolarDate;
  lang: Lang;
}

const CHART_ROWS: readonly (readonly BirthChartDigit[])[] = [
  [3, 6, 9],
  [2, 5, 8],
  [1, 4, 7],
];

function parseIsoDate(raw: string): { day: number; month: number; year: number } {
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return { day: 15, month: 8, year: 1992 };
  const year = Math.min(2100, Math.max(1900, Number(match[1])));
  const month = Math.min(12, Math.max(1, Number(match[2])));
  const day = Math.min(31, Math.max(1, Number(match[3])));
  return { day, month, year };
}

export function NumerologyModule({ todaySolar, lang }: NumerologyModuleProps) {
  const isEn = lang === "en";
  const [fullName, setFullName] = useState("Nguyễn Minh An");
  const [birthIso, setBirthIso] = useState("1992-08-15");
  const [targetYear, setTargetYear] = useState(todaySolar.year);

  const parsedBirth = useMemo(() => parseIsoDate(birthIso), [birthIso]);
  const result = useMemo(
    () => calculateNumerology(fullName, parsedBirth, targetYear, todaySolar.month),
    [fullName, parsedBirth, targetYear, todaySolar.month]
  );

  const lifeMeaning = NUMEROLOGY_MEANINGS[result.lifePath] ?? NUMEROLOGY_MEANINGS[1]!;
  const pyMeaning = PERSONAL_YEAR_MEANINGS[result.personalYear] ?? PERSONAL_YEAR_MEANINGS[1]!;

  const coreCards = [
    {
      key: "expression",
      num: result.expression,
      label: isEn ? "Expression / Destiny" : "Chỉ số Sứ Mệnh",
      hint: isEn ? "From full name letters" : "Từ toàn bộ họ tên",
    },
    {
      key: "soul",
      num: result.soulUrge,
      label: isEn ? "Soul Urge" : "Chỉ số Linh Hồn",
      hint: isEn ? "From vowels in name" : "Từ các nguyên âm",
    },
    {
      key: "personality",
      num: result.personality,
      label: isEn ? "Personality" : "Chỉ số Nhân Cách",
      hint: isEn ? "From consonants in name" : "Từ các phụ âm",
    },
    {
      key: "birthday",
      num: result.birthday,
      label: isEn ? "Birthday" : "Chỉ số Ngày Sinh",
      hint: isEn ? `Day ${parsedBirth.day}` : `Từ ngày sinh ${parsedBirth.day}`,
    },
    {
      key: "attitude",
      num: result.attitude,
      label: isEn ? "Attitude" : "Chỉ số Thái Độ",
      hint: isEn ? "Day + Month" : "Ngày + Tháng sinh",
    },
    {
      key: "maturity",
      num: result.maturity,
      label: isEn ? "Maturity" : "Chỉ số Trưởng Thành",
      hint: isEn ? "Life Path + Expression" : "Đường Đời + Sứ Mệnh",
    },
  ];

  return (
    <section aria-labelledby="numerology-heading">
      <div className="page-intro">
        <div>
          <h1 id="numerology-heading" className="page-heading">
            {isEn ? "Pythagorean Numerology" : "Thần Số Học Pythagoras"}
          </h1>
          <p className="section-lead">
            {isEn
              ? "Calculate Life Path, Expression, Soul Urge, 3×3 Birth Chart, Arrows, 4 Pinnacles and Personal Year — 100% on your device."
              : "Khám phá Chỉ số Đường Đời, Sứ Mệnh, Linh Hồn, Biểu đồ ngày sinh 3×3, Mũi tên, 4 Đỉnh cao và Năm cá nhân — tính toán trực tiếp trên máy bạn."}
          </p>
        </div>
      </div>

      {/* Input form */}
      <article className="card" style={{ marginBottom: 18 }}>
        <div className="filters-bar">
          <div className="field-group" style={{ gridColumn: "span 2" }}>
            <label className="field-label" htmlFor="num-fullname">
              {isEn ? "Full name (Vietnamese accents supported)" : "Họ và tên khai sinh (tự động chuyển Đ/đ & dấu)"}
            </label>
            <input
              id="num-fullname"
              className="input"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={isEn ? "e.g. Nguyen Minh An" : "VD: Nguyễn Minh An"}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="num-birthdate">
              {isEn ? "Solar birth date" : "Ngày sinh Dương lịch"}
            </label>
            <input
              id="num-birthdate"
              className="input"
              type="date"
              min="1900-01-01"
              max="2100-12-31"
              value={birthIso}
              onChange={(e) => setBirthIso(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="num-year">
              {isEn ? "Forecast year" : "Năm xem vận trình"}
            </label>
            <input
              id="num-year"
              className="input"
              type="number"
              min={1950}
              max={2100}
              value={targetYear}
              onChange={(e) => setTargetYear(Math.min(2100, Math.max(1950, Number(e.target.value) || todaySolar.year)))}
            />
          </div>
        </div>
        {result.normalizedName && (
          <p style={{ marginTop: 10, fontSize: "0.82rem", color: "var(--ink-muted)" }}>
            {isEn ? "Normalized name for calculation:" : "Tên quy đổi chuẩn Pythagoras:"}{" "}
            <strong style={{ color: "var(--ink-primary)" }}>{result.normalizedName}</strong>
          </p>
        )}
      </article>

      {/* Hero Life Path card */}
      <article className="card numerology-hero" style={{ marginBottom: 18 }}>
        <div className="numerology-hero-badge" aria-label={isEn ? `Life Path ${result.lifePath}` : `Số chủ đạo ${result.lifePath}`}>
          <span className="numerology-hero-caption">{isEn ? "LIFE PATH" : "ĐƯỜNG ĐỜI"}</span>
          <strong className="numerology-hero-num">{result.lifePath}</strong>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <div>
            <span className="badge badge-gold">{isEn ? lifeMeaning.archetypeEn : lifeMeaning.archetypeVi}</span>
          </div>
          <h2 className="section-title" style={{ fontSize: "1.45rem" }}>
            {isEn ? `Number ${result.lifePath}: ${lifeMeaning.titleEn}` : `Số ${result.lifePath}: ${lifeMeaning.titleVi}`}
          </h2>
          <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)" }}>
            <strong>{isEn ? "Strengths:" : "Điểm mạnh:"}</strong>{" "}
            {(isEn ? lifeMeaning.strengthsEn : lifeMeaning.strengthsVi).join(" · ")}
          </p>
          <p style={{ fontSize: "0.94rem", color: "var(--ink-secondary)" }}>
            <strong>{isEn ? "Watch-outs:" : "Thử thách:"}</strong>{" "}
            {(isEn ? lifeMeaning.challengesEn : lifeMeaning.challengesVi).join(" · ")}
          </p>
          <p style={{ fontSize: "0.92rem" }}>
            <strong>{isEn ? "Suggested paths:" : "Định hướng nghề nghiệp:"}</strong>{" "}
            {isEn ? lifeMeaning.careersEn : lifeMeaning.careersVi}
          </p>
          <p style={{ fontSize: "0.92rem", color: "var(--jade-700)", fontWeight: 600 }}>
            {isEn ? "Guidance:" : "Lời khuyên:"} {isEn ? lifeMeaning.adviceEn : lifeMeaning.adviceVi}
          </p>
        </div>
      </article>

      {/* 6 Core Indicators */}
      <div className="horoscope-3col" style={{ marginBottom: 18 }}>
        {coreCards.map((c) => {
          const m = NUMEROLOGY_MEANINGS[c.num] ?? NUMEROLOGY_MEANINGS[1]!;
          return (
            <article key={c.key} className="card" style={{ display: "grid", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", fontWeight: 600 }}>{c.label}</div>
                  <h3 style={{ fontSize: "1.05rem", color: "var(--crimson-700)" }}>
                    {isEn ? m.titleEn : m.titleVi}
                  </h3>
                </div>
                <div className="score-ring" style={{ fontSize: "1.2rem" }}>
                  {c.num}
                </div>
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
                {isEn ? m.archetypeEn : m.archetypeVi}
              </p>
              <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>{c.hint}</span>
            </article>
          );
        })}
      </div>

      {/* 3x3 Birth Chart & Arrows */}
      <div className="almanac-grid" style={{ marginBottom: 18, marginTop: 0 }}>
        <article className="card" style={{ display: "grid", gap: 12 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <h2 className="section-title">
              {isEn ? "3×3 Pythagoras Birth Chart" : "Biểu Đồ Ngày Sinh 3×3"}
            </h2>
            <span className="badge badge-cat">
              {String(parsedBirth.day).padStart(2, "0")}/{String(parsedBirth.month).padStart(2, "0")}/{parsedBirth.year}
            </span>
          </div>
          <div className="numerology-grid" role="grid" aria-label={isEn ? "Birth chart grid" : "Lưới biểu đồ ngày sinh"}>
            {CHART_ROWS.flat().map((digit) => {
              const count = result.birthChart[digit];
              const isPresent = count > 0;
              return (
                <div
                  key={digit}
                  role="gridcell"
                  className={`numerology-cell ${isPresent ? "is-present" : "is-empty"}`}
                >
                  <span className="numerology-cell-index">{digit}</span>
                  <strong className="numerology-cell-val">
                    {isPresent ? String(digit).repeat(Math.min(count, 4)) + (count > 4 ? "+" : "") : "—"}
                  </strong>
                  {count > 1 && (
                    <span className="numerology-cell-count">×{count}</span>
                  )}
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
            {isEn
              ? "Rows: Mind (3-6-9), Soul (2-5-8), Physical (1-4-7)."
              : "Hàng ngang: Trí não (3-6-9) · Tinh thần (2-5-8) · Thể chất (1-4-7)."}
          </p>
        </article>

        <article className="card" style={{ display: "grid", gap: 12 }}>
          <h2 className="section-title">
            {isEn ? "Strength & Missing Arrows" : "Mũi Tên Sức Mạnh & Cần Rèn"}
          </h2>

          <div>
            <h3 style={{ fontSize: "0.9rem", color: "var(--jade-700)", marginBottom: 6 }}>
              {isEn ? "Strength Arrows" : "Mũi tên năng lực"} ({result.strengthArrows.length})
            </h3>
            {result.strengthArrows.length === 0 ? (
              <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                {isEn
                  ? "No full strength arrow in birth date — you build balance flexibly through experience."
                  : "Ngày sinh không tạo đủ 3 số thẳng hàng — bạn linh hoạt rèn nhiều kỹ năng qua trải nghiệm."}
              </p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {result.strengthArrows.map((a) => (
                  <div key={a.id} className="upnext-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
                    <strong style={{ color: "var(--jade-700)", fontSize: "0.88rem" }}>
                      {isEn ? a.nameEn : a.nameVi}
                    </strong>
                    <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
                      {isEn ? a.descEn : a.descVi}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 style={{ fontSize: "0.9rem", color: "var(--crimson-700)", marginBottom: 6 }}>
              {isEn ? "Missing Arrows (Growth Areas)" : "Mũi tên trống (Điểm cần rèn)"} ({result.missingArrows.length})
            </h3>
            {result.missingArrows.length === 0 ? (
              <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                {isEn ? "No empty arrow line detected." : "Không có trục trống hoàn toàn — biểu đồ phân bố hài hòa."}
              </p>
            ) : (
              <div style={{ display: "grid", gap: 8 }}>
                {result.missingArrows.map((a) => (
                  <div key={a.id} className="upnext-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
                    <strong style={{ color: "var(--crimson-700)", fontSize: "0.88rem" }}>
                      {isEn ? a.nameEn : a.nameVi}
                    </strong>
                    <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
                      {isEn ? a.descEn : a.descVi}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>

      {/* 4 Life Pinnacles & Personal Year */}
      <div className="almanac-grid" style={{ marginTop: 0 }}>
        <article className="card" style={{ display: "grid", gap: 12 }}>
          <h2 className="section-title">
            {isEn ? "4 Life Pinnacles Timeline" : "Kim Tự Tháp 4 Đỉnh Cao Cuộc Đời"}
          </h2>
          <div className="pinnacle-list">
            {result.pinnacles.map((p) => {
              const isCurrent =
                result.currentAge >= p.startAge &&
                (p.endAge === null || result.currentAge <= p.endAge);
              const pm = NUMEROLOGY_MEANINGS[p.number] ?? NUMEROLOGY_MEANINGS[1]!;
              return (
                <div key={p.index} className={`pinnacle-card ${isCurrent ? "is-current" : ""}`}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ink-secondary)" }}>
                      {isEn ? p.labelEn : p.labelVi} · {p.endAge === null ? `${p.startAge}+` : `${p.startAge}–${p.endAge}`}{" "}
                      {isEn ? "yrs" : "tuổi"}
                    </span>
                    {isCurrent && (
                      <span className="badge badge-danger">{isEn ? "Current" : "Hiện tại"}</span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                    <div className="score-ring is-medium" style={{ minWidth: 42, height: 42 }}>
                      {p.number}
                    </div>
                    <div>
                      <strong style={{ fontSize: "0.94rem", color: "var(--crimson-700)" }}>
                        {isEn ? pm.titleEn : pm.titleVi}
                      </strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--ink-secondary)" }}>
                        {isEn ? pm.archetypeEn : pm.archetypeVi}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="card" style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <h2 className="section-title">
              {isEn ? `Personal Year ${targetYear}` : `Năm Cá Nhân ${targetYear}`}
            </h2>
            <span className="badge badge-gold">
              {isEn ? `Age ~${result.currentAge}` : `Khoảng ${result.currentAge} tuổi`}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="numerology-py-ring">{result.personalYear}</div>
            <div>
              <h3 style={{ fontSize: "1.15rem", color: "var(--crimson-700)" }}>
                {isEn ? pyMeaning.titleEn : pyMeaning.titleVi}
              </h3>
              <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                {isEn ? `Personal Month ${todaySolar.month}: ` : `Tháng cá nhân ${todaySolar.month}: `}
                <strong>{result.personalMonth}</strong>
              </p>
            </div>
          </div>
          <p style={{ fontSize: "0.92rem", color: "var(--ink-secondary)" }}>
            <strong>{isEn ? "Theme:" : "Trọng tâm:"}</strong> {isEn ? pyMeaning.focusEn : pyMeaning.focusVi}
          </p>
          <p style={{ fontSize: "0.92rem", color: "var(--jade-700)", fontWeight: 600 }}>
            <strong>{isEn ? "Action:" : "Gợi ý hành động:"}</strong> {isEn ? pyMeaning.actionEn : pyMeaning.actionVi}
          </p>
          <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)", marginTop: 4 }}>
            {isEn
              ? "Numerology is for self-reflection and inspiration; it does not replace professional advice."
              : "Thần số học mang tính chiêm nghiệm, hiểu mình để định hướng tích cực; không thay thế tư vấn chuyên môn."}
          </p>
        </article>
      </div>
    </section>
  );
}
