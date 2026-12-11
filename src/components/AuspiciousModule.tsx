import { useMemo, useState } from "react";
import {
  findAuspiciousDays,
  PURPOSE_LABELS,
  type AuspiciousEvaluation,
  type AuspiciousPurpose,
} from "../lib/almanac";
import { getDaysInSolarMonth, type SolarDate } from "../lib/lunar";
import { ModalDialog } from "./ModalDialog";

interface AuspiciousModuleProps {
  todaySolar: SolarDate;
  onSelectDateInCalendar: (date: SolarDate) => void;
}

export function AuspiciousModule({
  todaySolar,
  onSelectDateInCalendar,
}: AuspiciousModuleProps) {
  const [purpose, setPurpose] = useState<AuspiciousPurpose>("khai_truong");
  const [month, setMonth] = useState(todaySolar.month);
  const [year, setYear] = useState(todaySolar.year);
  const [birthYearInput, setBirthYearInput] = useState("");
  const [filterMode, setFilterMode] = useState<"good_only" | "all">("good_only");
  const [activeDetail, setActiveDetail] = useState<AuspiciousEvaluation | null>(null);

  const parsedBirthYear = useMemo(() => {
    const n = Number(birthYearInput.trim());
    return Number.isInteger(n) && n >= 1900 && n <= 2100 ? n : undefined;
  }, [birthYearInput]);

  const results = useMemo(() => {
    const daysCount = getDaysInSolarMonth(month, year);
    const list = findAuspiciousDays(
      { day: 1, month, year },
      { day: daysCount, month, year },
      purpose,
      parsedBirthYear
    );
    return filterMode === "good_only"
      ? list.filter((item) => item.score >= 66)
      : list;
  }, [month, year, purpose, parsedBirthYear, filterMode]);

  return (
    <section aria-labelledby="ngay-tot-heading">
      <div className="page-intro">
        <div>
          <h1 id="ngay-tot-heading" className="page-heading">
            Xem Ngày Tốt Xấu Theo Công Việc
          </h1>
          <p className="section-lead">
            Chấm điểm Hoàng Đạo, Kiến Trừ 12 Trực, Nhị Thập Bát Tú, Tam Nương / Nguyệt Kỵ và đối chiếu xung khắc tuổi gia chủ.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="filters-bar">
          <div className="field-group">
            <label className="field-label" htmlFor="ausp-purpose">
              Mục đích công việc
            </label>
            <select
              id="ausp-purpose"
              className="select"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as AuspiciousPurpose)}
            >
              {(Object.keys(PURPOSE_LABELS) as AuspiciousPurpose[]).map((key) => (
                <option key={key} value={key}>
                  {PURPOSE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="ausp-month">
              Tháng Dương lịch
            </label>
            <select
              id="ausp-month"
              className="select"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="ausp-year">
              Năm Dương lịch
            </label>
            <input
              id="ausp-year"
              className="input"
              type="number"
              min={1950}
              max={2050}
              value={year}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 1900 && v <= 2100) setYear(v);
              }}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="ausp-birth">
              Năm sinh gia chủ (tùy chọn)
            </label>
            <input
              id="ausp-birth"
              className="input"
              type="number"
              min={1920}
              max={2026}
              placeholder="VD: 1990"
              value={birthYearInput}
              onChange={(e) => setBirthYearInput(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="ausp-mode">
              Hiển thị
            </label>
            <select
              id="ausp-mode"
              className="select"
              value={filterMode}
              onChange={(e) =>
                setFilterMode(e.target.value as "good_only" | "all")
              }
            >
              <option value="good_only">Chỉ ngày Tốt &amp; Đại Cát</option>
              <option value="all">Tất cả ngày trong tháng</option>
            </select>
          </div>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ marginTop: 18, textAlign: "center" }}>
          <p>
            Không có ngày đạt điểm Cát cao trong tháng {month}/{year} theo bộ lọc hiện tại. Bạn có thể chuyển sang{" "}
            <strong>“Tất cả ngày trong tháng”</strong> để xem bảng điểm đầy đủ.
          </p>
        </div>
      ) : (
        <div className="auspicious-list">
          {results.map((item) => {
            const { details } = item;
            const ringClass =
              item.score >= 66 ? "" : item.score >= 45 ? "is-medium" : "is-bad";
            return (
              <article key={details.jd} className="card" style={{ display: "grid", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "1.06rem", color: "var(--crimson-700)" }}>
                      {details.weekdayName}, {details.solar.day}/{details.solar.month}/{details.solar.year}
                    </div>
                    <div style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                      Âm lịch: {details.lunar.day}/{details.lunar.month}
                      {details.lunar.leap ? "N" : ""} · Ngày {details.canChiDay}
                    </div>
                  </div>
                  <div className={`score-ring ${ringClass}`} aria-label={`Điểm ${item.score} trên 100`}>
                    {item.score}
                  </div>
                </div>

                <div className="tag-row">
                  <span
                    className={`badge ${
                      item.rating === "Đại Cát" || item.rating === "Tốt"
                        ? "badge-cat"
                        : item.rating === "Xấu"
                          ? "badge-danger"
                          : "badge-gold"
                    }`}
                  >
                    {item.rating}
                  </span>
                  <span className="badge badge-gold">Trực {details.truc.name}</span>
                  <span className="badge badge-hung">Sao {details.sao.name}</span>
                </div>

                <div style={{ fontSize: "0.85rem", color: "var(--ink-secondary)" }}>
                  <strong>Giờ tốt:</strong>{" "}
                  {details.goodHours
                    .slice(0, 3)
                    .map((h) => `${h.chi} (${h.timeRange})`)
                    .join(", ")}
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: "auto" }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => setActiveDetail(item)}
                  >
                    Xem luận giải
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onSelectDateInCalendar(details.solar)}
                  >
                    Mở trên Lịch
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={activeDetail !== null}
        onClose={() => setActiveDetail(null)}
        title={
          activeDetail
            ? `Chi tiết ngày ${activeDetail.details.solar.day}/${activeDetail.details.solar.month}/${activeDetail.details.solar.year}`
            : "Chi tiết ngày"
        }
        footer={
          activeDetail ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onSelectDateInCalendar(activeDetail.details.solar);
                setActiveDetail(null);
              }}
            >
              Chuyển sang Lịch Âm Dương
            </button>
          ) : null
        }
      >
        {activeDetail && (
          <>
            <p>
              <strong>Mục đích:</strong> {PURPOSE_LABELS[purpose]} — Đánh giá:{" "}
              <strong>{activeDetail.rating}</strong> ({activeDetail.score}/100 điểm)
            </p>
            <div>
              <strong style={{ color: "var(--jade-700)" }}>Điểm thuận lợi:</strong>
              <ul style={{ margin: "6px 0 0 18px" }}>
                {activeDetail.reasons.length > 0 ? (
                  activeDetail.reasons.map((r) => <li key={r}>{r}</li>)
                ) : (
                  <li>Ngày bình hòa không có cát tinh nổi bật.</li>
                )}
              </ul>
            </div>
            {activeDetail.warnings.length > 0 && (
              <div>
                <strong style={{ color: "var(--crimson-700)" }}>Lưu ý / Kiêng kỵ:</strong>
                <ul style={{ margin: "6px 0 0 18px" }}>
                  {activeDetail.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <strong>6 Giờ Hoàng Đạo trong ngày:</strong>
              <p style={{ marginTop: 4, fontSize: "0.9rem" }}>
                {activeDetail.details.goodHours
                  .map((h) => `${h.canChi} (${h.timeRange})`)
                  .join(" · ")}
              </p>
            </div>
          </>
        )}
      </ModalDialog>
    </section>
  );
}
