import { useMemo, useState } from "react";
import { getDayDetails } from "../lib/almanac";
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDaysInLunarMonth,
  getLeapMonthInLunarYear,
  isValidSolarDate,
  jdFromDate,
  jdToDate,
  type SolarDate,
} from "../lib/lunar";
import type { MemorialEntry } from "../lib/sogio";

interface CalendarModuleProps {
  selectedDate: SolarDate;
  todaySolar: SolarDate;
  onSelectDate: (date: SolarDate) => void;
  memorials: MemorialEntry[];
}

const MONTH_NAMES = Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`);

export function CalendarModule({
  selectedDate,
  todaySolar,
  onSelectDate,
  memorials,
}: CalendarModuleProps) {
  const [viewMonth, setViewMonth] = useState(selectedDate.month);
  const [viewYear, setViewYear] = useState(selectedDate.year);
  const [showAllHours, setShowAllHours] = useState(false);

  // Bidirectional converter state
  const [convSolar, setConvSolar] = useState<SolarDate>(selectedDate);
  const [convLunar, setConvLunar] = useState(() => {
    const l = convertSolar2Lunar(selectedDate.day, selectedDate.month, selectedDate.year, 7);
    return { day: l.day, month: l.month, year: l.year, leap: l.leap };
  });
  const [convError, setConvError] = useState<string | null>(null);

  const details = useMemo(
    () => getDayDetails(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );

  // Keep month grid in sync if user jumps via header or converter
  const syncAndSelect = (next: SolarDate) => {
    onSelectDate(next);
    setViewMonth(next.month);
    setViewYear(next.year);
  };

  const stepDay = (delta: number) => {
    const next = jdToDate(details.jd + delta);
    syncAndSelect(next);
  };

  const stepMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    if (y >= 1900 && y <= 2100) {
      setViewMonth(m);
      setViewYear(y);
    }
  };

  // Build 42-cell Monday-first calendar grid
  const calendarCells = useMemo(() => {
    const firstJd = jdFromDate(1, viewMonth, viewYear);
    // weekdayIndex: 0=Sun..6=Sat -> Monday-first offset: (weekday + 6) % 7
    const firstWeekday = ((firstJd + 1) % 7 + 7) % 7;
    const leadDays = (firstWeekday + 6) % 7;
    const startJd = firstJd - leadDays;

    const memorialMap = new Map<string, MemorialEntry[]>();
    for (const m of memorials) {
      const k = `${m.lunarDay}-${m.lunarMonth}`;
      const list = memorialMap.get(k) ?? [];
      list.push(m);
      memorialMap.set(k, list);
    }

    return Array.from({ length: 42 }, (_, idx) => {
      const jd = startJd + idx;
      const solar = jdToDate(jd);
      const dayInfo = getDayDetails(solar.day, solar.month, solar.year);
      const isCurrentMonth = solar.month === viewMonth && solar.year === viewYear;
      const isSelected =
        solar.day === selectedDate.day &&
        solar.month === selectedDate.month &&
        solar.year === selectedDate.year;
      const isToday =
        solar.day === todaySolar.day &&
        solar.month === todaySolar.month &&
        solar.year === todaySolar.year;
      const memorialHits =
        memorialMap.get(`${dayInfo.lunar.day}-${dayInfo.lunar.month}`) ?? [];

      return {
        jd,
        solar,
        lunar: dayInfo.lunar,
        isHoangDao: dayInfo.hoangDao.type === "hoang_dao",
        isSunday: dayInfo.weekdayIndex === 0,
        hasHoliday: dayInfo.holidays.some((h) => h.isMajor),
        memorialCount: memorialHits.length,
        isCurrentMonth,
        isSelected,
        isToday,
      };
    });
  }, [viewMonth, viewYear, selectedDate, todaySolar, memorials]);

  const selectedMemorials = useMemo(
    () =>
      memorials.filter(
        (m) =>
          m.lunarDay === details.lunar.day &&
          m.lunarMonth === details.lunar.month &&
          Boolean(m.lunarLeap) === details.lunar.leap
      ),
    [memorials, details]
  );

  const handleSolarConvert = () => {
    setConvError(null);
    if (!isValidSolarDate(convSolar.day, convSolar.month, convSolar.year)) {
      setConvError("Ngày Dương lịch không hợp lệ (hỗ trợ năm 1900–2100).");
      return;
    }
    const l = convertSolar2Lunar(convSolar.day, convSolar.month, convSolar.year, 7);
    setConvLunar({ day: l.day, month: l.month, year: l.year, leap: l.leap });
  };

  const handleLunarConvert = () => {
    setConvError(null);
    if (convLunar.year < 1900 || convLunar.year > 2100) {
      setConvError("Năm Âm lịch hỗ trợ từ 1900 đến 2100.");
      return;
    }
    if (convLunar.month < 1 || convLunar.month > 12) {
      setConvError("Tháng Âm lịch phải từ 1 đến 12.");
      return;
    }
    const leapInYear = getLeapMonthInLunarYear(convLunar.year, 7);
    if (convLunar.leap && leapInYear !== convLunar.month) {
      setConvError(
        leapInYear
          ? `Năm ${convLunar.year} không có tháng ${convLunar.month} nhuận (chỉ có tháng ${leapInYear} nhuận).`
          : `Năm ${convLunar.year} không phải năm nhuận Âm lịch.`
      );
      return;
    }
    const maxDays = getDaysInLunarMonth(
      convLunar.month,
      convLunar.year,
      convLunar.leap,
      7
    );
    if (convLunar.day < 1 || convLunar.day > maxDays) {
      setConvError(
        `Tháng ${convLunar.month}${convLunar.leap ? " nhuận" : ""} năm ${
          convLunar.year
        } chỉ có ${maxDays} ngày.`
      );
      return;
    }
    const s = convertLunar2Solar(
      convLunar.day,
      convLunar.month,
      convLunar.year,
      convLunar.leap,
      7
    );
    setConvSolar(s);
  };

  const displayedHours = showAllHours ? details.hours : details.goodHours;
  const leapMonthForConverter = getLeapMonthInLunarYear(convLunar.year, 7);

  return (
    <section aria-labelledby="lich-heading">
      <div className="page-intro">
        <div>
          <h1 id="lich-heading" className="page-heading">
            Lịch Âm Dương &amp; Vạn Niên
          </h1>
          <p className="section-lead">
            Tra cứu lịch ngày, lịch tháng chuẩn múi giờ Việt Nam (UTC+7), Can Chi, Hoàng Đạo và đổi ngày Âm – Dương chính xác.
          </p>
        </div>
      </div>

      <div className="calendar-workspace">
        {/* Left: Traditional Tear-off Daily Card */}
        <article className="card tearoff-card" aria-label="Tờ lịch ngày chi tiết">
          <div className="tearoff-banner">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => stepDay(-1)}
              aria-label="Ngày hôm trước"
            >
              ‹ Trước
            </button>
            <div className="tearoff-month-year">
              Tháng {details.solar.month} năm {details.solar.year}
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => stepDay(1)}
              aria-label="Ngày hôm sau"
            >
              Sau ›
            </button>
          </div>

          <div className="tearoff-body">
            <div className="tearoff-weekday">{details.weekdayName}</div>
            <div
              className={`tearoff-solar-day ${
                details.weekdayIndex === 0 ? "is-sunday" : ""
              }`}
            >
              {details.solar.day}
            </div>

            <div className="tag-row" style={{ justifyContent: "center" }}>
              <span
                className={`badge ${
                  details.hoangDao.type === "hoang_dao" ? "badge-cat" : "badge-hung"
                }`}
              >
                {details.hoangDao.label} · {details.hoangDao.starName}
              </span>
              <span className="badge badge-gold">Tiết {details.tietKhi}</span>
            </div>

            <div className="tearoff-lunar-box">
              <div className="tearoff-lunar-main">
                Âm lịch: Ngày {details.lunar.day} tháng {details.lunar.month}
                {details.lunar.leap ? " (Nhuận)" : ""} năm {details.canChiYear}
              </div>
              <div className="canchi-pills">
                <span className="canchi-pill">Ngày {details.canChiDay}</span>
                <span className="canchi-pill">Tháng {details.canChiMonth}</span>
                <span className="canchi-pill">
                  Mệnh {details.napAm.name} ({details.napAm.element})
                </span>
              </div>
            </div>

            {details.holidays.length > 0 && (
              <div style={{ marginTop: 12, display: "grid", gap: 6, textAlign: "left" }}>
                {details.holidays.map((h) => (
                  <div
                    key={`${h.type}-${h.name}`}
                    className="badge badge-danger"
                    style={{ borderRadius: "var(--radius-sm)", padding: "6px 10px" }}
                  >
                    <strong>{h.name}:</strong> {h.description}
                  </div>
                ))}
              </div>
            )}

            {selectedMemorials.length > 0 && (
              <div style={{ marginTop: 10, display: "grid", gap: 6, textAlign: "left" }}>
                {selectedMemorials.map((m) => (
                  <div
                    key={m.id}
                    className="badge badge-gold"
                    style={{ borderRadius: "var(--radius-sm)", padding: "6px 10px" }}
                  >
                    <strong>Sổ Giỗ:</strong> Ngày giỗ {m.name} ({m.relation})
                  </div>
                ))}
              </div>
            )}

            <p className="proverb-quote">“{details.proverb}”</p>
          </div>
        </article>

        {/* Right: Interactive Monthly Grid */}
        <article className="card" aria-label="Lịch tháng vạn niên">
          <div className="card-header">
            <h2 className="section-title">
              Lịch Tháng {viewMonth}/{viewYear}
            </h2>
            <div className="month-controls">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => stepMonth(-1)}
                aria-label="Tháng trước"
              >
                ‹
              </button>
              <label className="visually-hidden" htmlFor="cal-month-select">
                Chọn tháng
              </label>
              <select
                id="cal-month-select"
                className="select"
                style={{ width: "auto", minBlockSize: 34, paddingBlock: 4 }}
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
              >
                {MONTH_NAMES.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>

              <label className="visually-hidden" htmlFor="cal-year-select">
                Chọn năm
              </label>
              <select
                id="cal-year-select"
                className="select"
                style={{ width: "auto", minBlockSize: 34, paddingBlock: 4 }}
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
              >
                {Array.from({ length: 121 }, (_, i) => 1950 + i).map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="btn btn-sm"
                onClick={() => stepMonth(1)}
                aria-label="Tháng sau"
              >
                ›
              </button>
              <button
                type="button"
                className="btn btn-sm btn-gold"
                onClick={() => syncAndSelect(todaySolar)}
              >
                Hôm nay
              </button>
            </div>
          </div>

          <div className="month-weekdays" aria-hidden="true">
            <div>Thứ 2</div>
            <div>Thứ 3</div>
            <div>Thứ 4</div>
            <div>Thứ 5</div>
            <div>Thứ 6</div>
            <div>Thứ 7</div>
            <div>Chủ Nhật</div>
          </div>

          <div className="month-grid" role="grid" aria-label={`Lưới lịch tháng ${viewMonth} năm ${viewYear}`}>
            {calendarCells.map((cell) => {
              const lunarText =
                cell.lunar.day === 1
                  ? `${cell.lunar.day}/${cell.lunar.month}${cell.lunar.leap ? "N" : ""}`
                  : `${cell.lunar.day}`;
              const isSpecialLunar = cell.lunar.day === 1 || cell.lunar.day === 15;
              return (
                <button
                  key={cell.jd}
                  type="button"
                  className={[
                    "day-cell",
                    !cell.isCurrentMonth ? "is-outside" : "",
                    cell.isSelected ? "is-selected" : "",
                    cell.isToday ? "is-today" : "",
                    cell.isSunday ? "is-sunday" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => syncAndSelect(cell.solar)}
                  aria-pressed={cell.isSelected}
                  aria-label={`Ngày ${cell.solar.day} tháng ${cell.solar.month} năm ${cell.solar.year}, Âm lịch ${cell.lunar.day} tháng ${cell.lunar.month}${cell.lunar.leap ? " nhuận" : ""}`}
                >
                  <span className="day-cell-solar">{cell.solar.day}</span>
                  <span className={`day-cell-lunar ${isSpecialLunar ? "is-special" : ""}`}>
                    {lunarText}
                  </span>
                  <span className="day-dots" aria-hidden="true">
                    {cell.isHoangDao && <span className="dot dot-hd" />}
                    {cell.hasHoliday && <span className="dot dot-holiday" />}
                    {cell.memorialCount > 0 && <span className="dot dot-memorial" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="calendar-legend">
            <span className="legend-item">
              <span className="dot dot-hd" /> Ngày Hoàng Đạo
            </span>
            <span className="legend-item">
              <span className="dot dot-holiday" /> Ngày Lễ / Tết lớn
            </span>
            <span className="legend-item">
              <span className="dot dot-memorial" /> Ngày trong Sổ Giỗ
            </span>
          </div>
        </article>
      </div>

      {/* Detailed Daily Almanac Sections */}
      <div className="almanac-grid">
        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Giờ Hoàng Đạo &amp; Hắc Đạo</h2>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowAllHours((v) => !v)}
            >
              {showAllHours ? "Chỉ hiện 6 giờ tốt" : "Xem đủ 12 giờ"}
            </button>
          </div>
          <div className="hours-grid">
            {displayedHours.map((h) => (
              <div
                key={h.chi}
                className={`hour-chip ${h.isHoangDao ? "is-good" : ""}`}
              >
                <div className="hour-chip-title">
                  <span>
                    {h.chi} ({h.canChi})
                  </span>
                  <span className={`badge ${h.isHoangDao ? "badge-cat" : "badge-hung"}`}>
                    {h.isHoangDao ? "Tốt" : "Xấu"}
                  </span>
                </div>
                <div style={{ color: "var(--ink-secondary)", marginTop: 2 }}>
                  {h.timeRange} · {h.starName}
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Thông Tin Ngọc Hạp &amp; Xuất Hành</h2>
          </div>
          <div className="info-kv-list">
            <div className="info-kv-row">
              <span className="info-kv-key">Trực ngày</span>
              <span className="info-kv-val">
                Trực {details.truc.name} ({details.truc.rating === "cat" ? "Cát" : details.truc.rating === "hung" ? "Hung" : "Bình"})
              </span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Nhị thập bát tú</span>
              <span className="info-kv-val">
                Sao {details.sao.name} ({details.sao.element} — {details.sao.rating === "cat" ? "Sao tốt" : details.sao.rating === "hung" ? "Sao xấu" : "Trung bình"})
              </span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Hướng Hỷ Thần (Cưới hỏi, cầu may)</span>
              <span className="info-kv-val">{details.directions.hyThan}</span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Hướng Tài Thần (Cầu tài, giao dịch)</span>
              <span className="info-kv-val">{details.directions.taiThan}</span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Hướng Hắc Thần (Nên tránh)</span>
              <span className="info-kv-val">{details.directions.hacThan}</span>
            </div>
            <div className="info-kv-row">
              <span className="info-kv-key">Tuổi xung khắc</span>
              <span className="info-kv-val">{details.tuoiXung.join(", ")}</span>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Việc Nên Làm &amp; Kiêng Kỵ</h2>
          </div>
          <div style={{ display: "grid", gap: 12 }}>
            <div>
              <strong style={{ color: "var(--jade-700)" }}>Nên làm:</strong>
              <p style={{ marginTop: 4 }}>{details.goodFor.join(" · ")}.</p>
            </div>
            <div>
              <strong style={{ color: "var(--crimson-700)" }}>Kiêng kỵ:</strong>
              <p style={{ marginTop: 4 }}>{details.avoidFor.join(" · ")}.</p>
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
              <strong>Luận giải Trực {details.truc.name}:</strong> {details.truc.summary}{" "}
              <strong>Sao {details.sao.name}:</strong> {details.sao.note}
            </p>
            {details.specialBadNotes.length > 0 && (
              <div className="badge badge-danger" style={{ borderRadius: "var(--radius-sm)", padding: "8px 10px" }}>
                {details.specialBadNotes.join(" ")}
              </div>
            )}
          </div>
        </article>

        {/* Bidirectional Date Converter */}
        <article className="card" aria-labelledby="converter-title">
          <div className="card-header">
            <h2 id="converter-title" className="section-title">
              Đổi Ngày Dương ↔ Âm Lịch
            </h2>
          </div>

          <div className="converter-grid">
            <div style={{ display: "grid", gap: 10 }}>
              <strong style={{ color: "var(--crimson-700)" }}>Dương lịch</strong>
              <div className="form-row-3">
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-solar-day">Ngày</label>
                  <input
                    id="conv-solar-day"
                    className="input"
                    type="number"
                    min={1}
                    max={31}
                    value={convSolar.day}
                    onChange={(e) =>
                      setConvSolar((p) => ({ ...p, day: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-solar-month">Tháng</label>
                  <input
                    id="conv-solar-month"
                    className="input"
                    type="number"
                    min={1}
                    max={12}
                    value={convSolar.month}
                    onChange={(e) =>
                      setConvSolar((p) => ({ ...p, month: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-solar-year">Năm</label>
                  <input
                    id="conv-solar-year"
                    className="input"
                    type="number"
                    min={1900}
                    max={2100}
                    value={convSolar.year}
                    onChange={(e) =>
                      setConvSolar((p) => ({ ...p, year: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={handleSolarConvert}>
                Đổi Dương → Âm
              </button>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              <strong style={{ color: "var(--gold-600)" }}>Âm lịch</strong>
              <div className="form-row-3">
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-lunar-day">Ngày</label>
                  <input
                    id="conv-lunar-day"
                    className="input"
                    type="number"
                    min={1}
                    max={30}
                    value={convLunar.day}
                    onChange={(e) =>
                      setConvLunar((p) => ({ ...p, day: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-lunar-month">Tháng</label>
                  <input
                    id="conv-lunar-month"
                    className="input"
                    type="number"
                    min={1}
                    max={12}
                    value={convLunar.month}
                    onChange={(e) =>
                      setConvLunar((p) => ({ ...p, month: Number(e.target.value) }))
                    }
                  />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="conv-lunar-year">Năm</label>
                  <input
                    id="conv-lunar-year"
                    className="input"
                    type="number"
                    min={1900}
                    max={2100}
                    value={convLunar.year}
                    onChange={(e) =>
                      setConvLunar((p) => ({ ...p, year: Number(e.target.value) }))
                    }
                  />
                </div>
              </div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.86rem" }}>
                <input
                  type="checkbox"
                  checked={convLunar.leap}
                  onChange={(e) =>
                    setConvLunar((p) => ({ ...p, leap: e.target.checked }))
                  }
                />
                <span>
                  Tháng nhuận
                  {leapMonthForConverter
                    ? ` (năm ${convLunar.year} nhuận tháng ${leapMonthForConverter})`
                    : ""}
                </span>
              </label>
              <button type="button" className="btn btn-gold" onClick={handleLunarConvert}>
                Đổi Âm → Dương
              </button>
            </div>
          </div>

          {convError && (
            <p role="alert" style={{ color: "var(--crimson-700)", marginTop: 10, fontWeight: 600 }}>
              {convError}
            </p>
          )}

          <div
            style={{
              marginTop: 14,
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-subtle)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span>
              Kết quả: <strong>{convSolar.day}/{convSolar.month}/{convSolar.year} (DL)</strong> ↔{" "}
              <strong>
                {convLunar.day}/{convLunar.month}
                {convLunar.leap ? " nhuận" : ""}/{convLunar.year} (ÂL)
              </strong>
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                if (isValidSolarDate(convSolar.day, convSolar.month, convSolar.year)) {
                  syncAndSelect(convSolar);
                }
              }}
            >
              Xem chi tiết ngày này
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
