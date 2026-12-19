import { useMemo, useState } from "react";
import { getDayDetails } from "../lib/almanac";
import {
  getBiorhythm,
  getCityById,
  getFastingDayInfo,
  getLyThuanPhongHours,
  getMoonPhase,
  getSunTimes,
} from "../lib/astronomy";
import type { EventItem } from "../lib/events";
import type { Lang } from "../lib/i18n";
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDaysInLunarMonth,
  getDaysInSolarMonth,
  getLeapMonthInLunarYear,
  isValidSolarDate,
  jdFromDate,
  jdToDate,
  type SolarDate,
} from "../lib/lunar";
import { TearOffCalendarCard } from "./TearOffCalendarCard";

interface CalendarModuleProps {
  selectedDate: SolarDate;
  todaySolar: SolarDate;
  onSelectDate: (date: SolarDate) => void;
  events: EventItem[];
  cityId: string;
  lang: Lang;
  selectedArtId: string;
  onChangeArt: (artId: string) => void;
  onOpenStudio: () => void;
}

const MONTH_NAMES = Array.from({ length: 12 }, (_, i) => `Tháng ${i + 1}`);

export function CalendarModule({
  selectedDate,
  todaySolar,
  onSelectDate,
  events,
  cityId,
  lang,
  selectedArtId,
  onChangeArt,
  onOpenStudio,
}: CalendarModuleProps) {
  const [subTab, setSubTab] = useState<"month" | "year" | "convert" | "bio">("month");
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

  // Biorhythm birth date state
  const [bioBirthStr, setBioBirthStr] = useState("1992-08-15");

  const details = useMemo(
    () => getDayDetails(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );
  const city = useMemo(() => getCityById(cityId), [cityId]);
  const moon = useMemo(
    () => getMoonPhase(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );
  const sunTimes = useMemo(
    () => getSunTimes(selectedDate.day, selectedDate.month, selectedDate.year, city.lat, city.lon, 7),
    [selectedDate, city]
  );
  const lunarMonthLen = useMemo(
    () => getDaysInLunarMonth(details.lunar.month, details.lunar.year, details.lunar.leap, 7),
    [details.lunar]
  );
  const fasting = useMemo(
    () => getFastingDayInfo(details.lunar.day, lunarMonthLen),
    [details.lunar.day, lunarMonthLen]
  );
  const ltpHours = useMemo(
    () => getLyThuanPhongHours(details.lunar.month, details.lunar.day),
    [details.lunar.month, details.lunar.day]
  );

  const bioData = useMemo(() => {
    const parts = bioBirthStr.split("-").map((x) => Number(x));
    const y = parts[0] && parts[0] >= 1900 && parts[0] <= 2026 ? parts[0] : 1992;
    const m = parts[1] && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 8;
    const d = parts[2] && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 15;
    return getBiorhythm({ day: d, month: m, year: y }, selectedDate);
  }, [bioBirthStr, selectedDate]);

  const syncAndSelect = (next: SolarDate) => {
    onSelectDate(next);
    setViewMonth(next.month);
    setViewYear(next.year);
  };

  const stepDay = (delta: number) => syncAndSelect(jdToDate(details.jd + delta));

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

  const calendarCells = useMemo(() => {
    const firstJd = jdFromDate(1, viewMonth, viewYear);
    const firstWeekday = ((firstJd + 1) % 7 + 7) % 7;
    const leadDays = (firstWeekday + 6) % 7;
    const startJd = firstJd - leadDays;

    const lunarEventKeys = new Set<string>();
    const solarEventKeys = new Set<string>();
    for (const ev of events) {
      if (ev.calendarType === "lunar") lunarEventKeys.add(`${ev.day}-${ev.month}`);
      else solarEventKeys.add(`${ev.day}-${ev.month}`);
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
      const hasEvent =
        lunarEventKeys.has(`${dayInfo.lunar.day}-${dayInfo.lunar.month}`) ||
        solarEventKeys.has(`${solar.day}-${solar.month}`);

      return {
        jd,
        solar,
        lunar: dayInfo.lunar,
        isHoangDao: dayInfo.hoangDao.type === "hoang_dao",
        isSunday: dayInfo.weekdayIndex === 0,
        hasHoliday: dayInfo.holidays.some((h) => h.isMajor),
        hasEvent,
        isCurrentMonth,
        isSelected,
        isToday,
      };
    });
  }, [viewMonth, viewYear, selectedDate, todaySolar, events]);

  const handleSolarConvert = () => {
    setConvError(null);
    if (!isValidSolarDate(convSolar.day, convSolar.month, convSolar.year)) {
      setConvError("Ngày Dương lịch không hợp lệ (1900–2100).");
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
    const leapInYear = getLeapMonthInLunarYear(convLunar.year, 7);
    if (convLunar.leap && leapInYear !== convLunar.month) {
      setConvError(
        leapInYear
          ? `Năm ${convLunar.year} không có tháng ${convLunar.month} nhuận (chỉ nhuận tháng ${leapInYear}).`
          : `Năm ${convLunar.year} không có tháng nhuận.`
      );
      return;
    }
    const maxDays = getDaysInLunarMonth(convLunar.month, convLunar.year, convLunar.leap, 7);
    if (convLunar.day < 1 || convLunar.day > maxDays) {
      setConvError(`Tháng ${convLunar.month} năm ${convLunar.year} chỉ có ${maxDays} ngày.`);
      return;
    }
    setConvSolar(convertLunar2Solar(convLunar.day, convLunar.month, convLunar.year, convLunar.leap, 7));
  };

  const displayedHours = showAllHours ? details.hours : details.goodHours;
  const leapMonthForConverter = getLeapMonthInLunarYear(convLunar.year, 7);

  // Build SVG polyline path for biorhythm chart
  const bioChartW = 600;
  const bioChartH = 190;
  const makePath = (key: "physical" | "emotional" | "intellectual") =>
    bioData.series
      .map((pt, idx) => {
        const x = (idx / (bioData.series.length - 1)) * (bioChartW - 40) + 20;
        const y = bioChartH / 2 - (pt[key] / 100) * 72;
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <section aria-labelledby="lich-heading">
      <div className="page-intro">
        <div>
          <h1 id="lich-heading" className="page-heading">
            {lang === "en" ? "Vietnamese Perpetual Calendar" : "Lịch Vạn Niên & Đổi Ngày"}
          </h1>
          <p className="section-lead">
            {lang === "en"
              ? "Monthly & yearly calendars, Ngọc Hạp stars, Bành Tổ, Lý Thuần Phong, moon phase, sunrise/sunset and biorhythm."
              : "Lịch tháng, lịch cả năm 12 tháng, Ngọc Hạp, Bành Tổ Bách Kỵ, Xuất hành Lý Thuần Phong, Pha Mặt Trăng, Ngày chay & Nhịp sinh học."}
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label={lang === "en" ? "Calendar views" : "Chế độ xem lịch"}>
        <button type="button" role="tab" aria-selected={subTab === "month"} className="subtab-btn" onClick={() => setSubTab("month")}>
          {lang === "en" ? "Month & Details" : "Lịch Tháng & Chi Tiết"}
        </button>
        <button type="button" role="tab" aria-selected={subTab === "year"} className="subtab-btn" onClick={() => setSubTab("year")}>
          {lang === "en" ? "Full Year (12 Months)" : "Lịch Cả Năm (12 Tháng)"}
        </button>
        <button type="button" role="tab" aria-selected={subTab === "convert"} className="subtab-btn" onClick={() => setSubTab("convert")}>
          {lang === "en" ? "Date Converter" : "Đổi Ngày Âm ↔ Dương"}
        </button>
        <button type="button" role="tab" aria-selected={subTab === "bio"} className="subtab-btn" onClick={() => setSubTab("bio")}>
          {lang === "en" ? "Biorhythm" : "Nhịp Sinh Học"}
        </button>
      </div>

      {subTab === "month" && (
        <>
          <div className="calendar-workspace">
            <TearOffCalendarCard
              details={details}
              lang={lang}
              selectedArtId={selectedArtId}
              onChangeArt={onChangeArt}
              onPrevDay={() => stepDay(-1)}
              onNextDay={() => stepDay(1)}
              onGoToday={() => syncAndSelect(todaySolar)}
              onCreateWallpaper={onOpenStudio}
            />

            <article className="card">
              <div className="card-header">
                <h2 className="section-title">
                  {lang === "en" ? `Month ${viewMonth}/${viewYear}` : `Lịch Tháng ${viewMonth}/${viewYear}`}
                </h2>
                <div className="month-controls">
                  <button type="button" className="btn btn-sm" onClick={() => stepMonth(-1)} aria-label="Tháng trước">‹</button>
                  <label className="visually-hidden" htmlFor="cal-month-select">Chọn tháng</label>
                  <select id="cal-month-select" className="select" style={{ width: "auto", minBlockSize: 34, paddingBlock: 2 }} value={viewMonth} onChange={(e) => setViewMonth(Number(e.target.value))}>
                    {MONTH_NAMES.map((lbl, idx) => (
                      <option key={lbl} value={idx + 1}>{lbl}</option>
                    ))}
                  </select>
                  <label className="visually-hidden" htmlFor="cal-year-select">Chọn năm</label>
                  <select id="cal-year-select" className="select" style={{ width: "auto", minBlockSize: 34, paddingBlock: 2 }} value={viewYear} onChange={(e) => setViewYear(Number(e.target.value))}>
                    {Array.from({ length: 121 }, (_, i) => 1950 + i).map((yr) => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-sm" onClick={() => stepMonth(1)} aria-label="Tháng sau">›</button>
                </div>
              </div>

              <div className="month-weekdays" aria-hidden="true">
                <div>T2</div><div>T3</div><div>T4</div><div>T5</div><div>T6</div><div>T7</div><div>CN</div>
              </div>

              <div className="month-grid" role="grid">
                {calendarCells.map((cell) => {
                  const lunarText = cell.lunar.day === 1 ? `${cell.lunar.day}/${cell.lunar.month}${cell.lunar.leap ? "N" : ""}` : `${cell.lunar.day}`;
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
                      ].filter(Boolean).join(" ")}
                      onClick={() => syncAndSelect(cell.solar)}
                      aria-pressed={cell.isSelected}
                    >
                      <span className="day-cell-solar">{cell.solar.day}</span>
                      <span className={`day-cell-lunar ${isSpecialLunar ? "is-special" : ""}`}>{lunarText}</span>
                      <span className="day-dots" aria-hidden="true">
                        {cell.isHoangDao && <span className="dot dot-hd" />}
                        {cell.hasHoliday && <span className="dot dot-holiday" />}
                        {cell.hasEvent && <span className="dot dot-memorial" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="tag-row" style={{ marginTop: 12, fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
                <span><span className="dot dot-hd" style={{ display: "inline-block", marginRight: 4 }} /> Hoàng đạo</span>
                <span><span className="dot dot-holiday" style={{ display: "inline-block", marginRight: 4 }} /> Lễ/Tết lớn</span>
                <span><span className="dot dot-memorial" style={{ display: "inline-block", marginRight: 4 }} /> Sự kiện / Sổ Giỗ</span>
              </div>
            </article>
          </div>

          <div className="almanac-grid">
            <article className="card">
              <div className="card-header">
                <h2 className="section-title">Giờ Hoàng Đạo &amp; Hắc Đạo</h2>
                <button type="button" className="btn btn-sm" onClick={() => setShowAllHours((v) => !v)}>
                  {showAllHours ? "Chỉ 6 giờ tốt" : "Đủ 12 giờ"}
                </button>
              </div>
              <div className="hours-grid">
                {displayedHours.map((h) => (
                  <div key={h.chi} className={`hour-chip ${h.isHoangDao ? "is-good" : ""}`}>
                    <div className="hour-chip-title">
                      <span>{h.chi} ({h.canChi})</span>
                      <span className={`badge ${h.isHoangDao ? "badge-cat" : "badge-hung"}`}>
                        {h.isHoangDao ? "Tốt" : "Xấu"}
                      </span>
                    </div>
                    <div style={{ color: "var(--ink-secondary)", marginTop: 2 }}>{h.timeRange} · {h.starName}</div>
                  </div>
                ))}
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <h2 className="section-title">Ngọc Hạp, Thiên Văn &amp; Ngày Chay</h2>
              </div>
              <div className="info-kv-list">
                <div className="info-kv-row"><span className="info-kv-key">Cát thần</span><span className="info-kv-val" style={{ color: "var(--jade-700)" }}>{details.ngocHap.catThan.join(", ")}</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Hung sát</span><span className="info-kv-val" style={{ color: "var(--crimson-700)" }}>{details.ngocHap.hungSat.join(", ")}</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Trực / 28 Sao</span><span className="info-kv-val">Trực {details.truc.name} · Sao {details.sao.name} ({details.sao.element})</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Hướng Hỷ / Tài / Hắc</span><span className="info-kv-val">{details.directions.hyThan} / {details.directions.taiThan} / {details.directions.hacThan}</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Tuổi xung khắc</span><span className="info-kv-val">{details.tuoiXung.join(", ")}</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Mặt Trăng / Mặt Trời</span><span className="info-kv-val">{moon.nameVi} ({moon.illumination}%) · {sunTimes.sunrise}–{sunTimes.sunset}</span></div>
                <div className="info-kv-row"><span className="info-kv-key">Ăn chay</span><span className="info-kv-val">{fasting.labelVi}</span></div>
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <h2 className="section-title">Giờ Xuất Hành Lý Thuần Phong</h2>
              </div>
              <div className="hours-grid">
                {ltpHours.map((slot) => (
                  <div key={slot.pairLabel} className={`hour-chip ${slot.rating === "cat" ? "is-good" : ""}`}>
                    <div className="hour-chip-title">
                      <span>{slot.pairLabel}</span>
                      <span className={`badge ${slot.rating === "cat" ? "badge-cat" : slot.rating === "hung" ? "badge-danger" : "badge-gold"}`}>
                        {slot.palace}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-secondary)", marginTop: 2 }}>{slot.timeRange} — {slot.summaryVi}</div>
                  </div>
                ))}
              </div>
            </article>

            <article className="card">
              <div className="card-header">
                <h2 className="section-title">Bành Tổ Bách Kỵ &amp; Nên/Kiêng</h2>
              </div>
              <div style={{ display: "grid", gap: 10, fontSize: "0.9rem" }}>
                <p><strong style={{ color: "var(--jade-700)" }}>Nên làm:</strong> {details.goodFor.join(" · ")}.</p>
                <p><strong style={{ color: "var(--crimson-700)" }}>Kiêng kỵ:</strong> {details.avoidFor.join(" · ")}.</p>
                <div style={{ padding: 10, borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)" }}>
                  <strong>Bành Tổ Bách Kỵ:</strong>
                  <ul style={{ margin: "4px 0 0 18px" }}>
                    {details.banhTo.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                </div>
                {details.specialBadNotes.length > 0 && (
                  <div className="badge badge-danger" style={{ borderRadius: "var(--radius-sm)", padding: "8px 10px" }}>
                    {details.specialBadNotes.join(" ")}
                  </div>
                )}
              </div>
            </article>
          </div>
        </>
      )}

      {subTab === "year" && (
        <div style={{ display: "grid", gap: 14 }}>
          <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <h2 className="section-title">Lịch Cả Năm {viewYear}</h2>
            <div className="tag-row">
              <button type="button" className="btn btn-sm" onClick={() => setViewYear((y) => Math.max(1950, y - 1))}>‹ {viewYear - 1}</button>
              <button type="button" className="btn btn-sm btn-gold" onClick={() => setViewYear(todaySolar.year)}>Năm nay</button>
              <button type="button" className="btn btn-sm" onClick={() => setViewYear((y) => Math.min(2060, y + 1))}>{viewYear + 1} ›</button>
            </div>
          </div>

          <div className="year-grid-12">
            {Array.from({ length: 12 }, (_, mIdx) => {
              const m = mIdx + 1;
              const daysCount = getDaysInSolarMonth(m, viewYear);
              const firstJd = jdFromDate(1, m, viewYear);
              const lead = (((firstJd + 1) % 7 + 7) % 7 + 6) % 7;
              return (
                <article key={m} className="card" style={{ padding: 12 }}>
                  <h3 style={{ fontSize: "0.96rem", color: "var(--crimson-700)", marginBottom: 6, textAlign: "center" }}>
                    Tháng {m}
                  </h3>
                  <div className="mini-month-grid" style={{ fontWeight: 700, color: "var(--ink-muted)", marginBottom: 3 }}>
                    <span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>CN</span>
                  </div>
                  <div className="mini-month-grid">
                    {Array.from({ length: lead }, (_, k) => <span key={`e-${k}`} />)}
                    {Array.from({ length: daysCount }, (_, dIdx) => {
                      const d = dIdx + 1;
                      const isSel = selectedDate.day === d && selectedDate.month === m && selectedDate.year === viewYear;
                      const col = (lead + dIdx) % 7;
                      return (
                        <button
                          key={d}
                          type="button"
                          className={`mini-day-btn ${col === 6 ? "is-sun" : ""} ${isSel ? "is-selected" : ""}`}
                          onClick={() => {
                            syncAndSelect({ day: d, month: m, year: viewYear });
                            setSubTab("month");
                          }}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "convert" && (
        <article className="card">
          <div className="card-header">
            <h2 className="section-title">Đổi Ngày Dương ↔ Âm Lịch (1900–2100)</h2>
          </div>
          <div className="converter-grid">
            <div style={{ display: "grid", gap: 10 }}>
              <strong style={{ color: "var(--crimson-700)" }}>Dương lịch</strong>
              <div className="form-row-3">
                <div className="field-group"><label className="field-label" htmlFor="conv-s-d">Ngày</label><input id="conv-s-d" className="input" type="number" min={1} max={31} value={convSolar.day} onChange={(e) => setConvSolar((p) => ({ ...p, day: Number(e.target.value) }))} /></div>
                <div className="field-group"><label className="field-label" htmlFor="conv-s-m">Tháng</label><input id="conv-s-m" className="input" type="number" min={1} max={12} value={convSolar.month} onChange={(e) => setConvSolar((p) => ({ ...p, month: Number(e.target.value) }))} /></div>
                <div className="field-group"><label className="field-label" htmlFor="conv-s-y">Năm</label><input id="conv-s-y" className="input" type="number" min={1900} max={2100} value={convSolar.year} onChange={(e) => setConvSolar((p) => ({ ...p, year: Number(e.target.value) }))} /></div>
              </div>
              <button type="button" className="btn btn-primary" onClick={handleSolarConvert}>Đổi Dương → Âm</button>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <strong style={{ color: "var(--gold-600)" }}>Âm lịch</strong>
              <div className="form-row-3">
                <div className="field-group"><label className="field-label" htmlFor="conv-l-d">Ngày</label><input id="conv-l-d" className="input" type="number" min={1} max={30} value={convLunar.day} onChange={(e) => setConvLunar((p) => ({ ...p, day: Number(e.target.value) }))} /></div>
                <div className="field-group"><label className="field-label" htmlFor="conv-l-m">Tháng</label><input id="conv-l-m" className="input" type="number" min={1} max={12} value={convLunar.month} onChange={(e) => setConvLunar((p) => ({ ...p, month: Number(e.target.value) }))} /></div>
                <div className="field-group"><label className="field-label" htmlFor="conv-l-y">Năm</label><input id="conv-l-y" className="input" type="number" min={1900} max={2100} value={convLunar.year} onChange={(e) => setConvLunar((p) => ({ ...p, year: Number(e.target.value) }))} /></div>
              </div>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.86rem" }}>
                <input type="checkbox" checked={convLunar.leap} onChange={(e) => setConvLunar((p) => ({ ...p, leap: e.target.checked }))} />
                <span>Tháng nhuận{leapMonthForConverter ? ` (năm ${convLunar.year} nhuận tháng ${leapMonthForConverter})` : ""}</span>
              </label>
              <button type="button" className="btn btn-gold" onClick={handleLunarConvert}>Đổi Âm → Dương</button>
            </div>
          </div>
          {convError && <p role="alert" style={{ color: "var(--crimson-700)", marginTop: 10, fontWeight: 600 }}>{convError}</p>}
          <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: "var(--radius-sm)", background: "var(--surface-subtle)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <span>
              Kết quả: <strong>{convSolar.day}/{convSolar.month}/{convSolar.year} (DL)</strong> ↔ <strong>{convLunar.day}/{convLunar.month}{convLunar.leap ? " nhuận" : ""}/{convLunar.year} (ÂL)</strong>
            </span>
            <button type="button" className="btn btn-sm" onClick={() => { if (isValidSolarDate(convSolar.day, convSolar.month, convSolar.year)) { syncAndSelect(convSolar); setSubTab("month"); } }}>
              Xem chi tiết ngày này
            </button>
          </div>
        </article>
      )}

      {subTab === "bio" && (
        <article className="card" style={{ display: "grid", gap: 14 }}>
          <div className="card-header">
            <h2 className="section-title">Biểu Đồ Nhịp Sinh Học (Tham khảo)</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <label className="field-label" htmlFor="bio-birth">Ngày sinh:</label>
              <input id="bio-birth" className="input" style={{ width: "auto" }} type="date" value={bioBirthStr} onChange={(e) => setBioBirthStr(e.target.value)} />
            </div>
          </div>
          <div className="horoscope-3col" style={{ marginTop: 0 }}>
            <div className="upnext-row"><span>Sức khỏe (23 ngày)</span><strong style={{ color: "#9c1d1b" }}>{bioData.current.physical}%</strong></div>
            <div className="upnext-row"><span>Tình cảm (28 ngày)</span><strong style={{ color: "#1a624b" }}>{bioData.current.emotional}%</strong></div>
            <div className="upnext-row"><span>Trí tuệ (33 ngày)</span><strong style={{ color: "#b88424" }}>{bioData.current.intellectual}%</strong></div>
          </div>
          <svg viewBox={`0 0 ${bioChartW} ${bioChartH}`} width="100%" style={{ maxHeight: 220, background: "var(--surface-subtle)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-warm)" }} role="img" aria-label="Biểu đồ nhịp sinh học 15 ngày quanh ngày đã chọn">
            <line x1="20" y1={bioChartH / 2} x2={bioChartW - 20} y2={bioChartH / 2} stroke="var(--border-strong)" strokeDasharray="4 4" />
            <line x1={bioChartW / 2} y1="12" x2={bioChartW / 2} y2={bioChartH - 12} stroke="var(--crimson-600)" strokeDasharray="3 3" opacity="0.6" />
            <path d={makePath("physical")} fill="none" stroke="#9c1d1b" strokeWidth="2.8" />
            <path d={makePath("emotional")} fill="none" stroke="#1a624b" strokeWidth="2.8" />
            <path d={makePath("intellectual")} fill="none" stroke="#b88424" strokeWidth="2.8" />
          </svg>
        </article>
      )}
    </section>
  );
}
