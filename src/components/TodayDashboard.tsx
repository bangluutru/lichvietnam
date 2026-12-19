import { useEffect, useMemo, useRef, useState } from "react";
import { getDailyBuddhaQuote } from "../data/buddhaQuotes";
import { getDayDetails } from "../lib/almanac";
import { getCityById, getMoonPhase, getSunTimes, VN_CITIES } from "../lib/astronomy";
import { buildBackupJson, parseBackupJson } from "../lib/backup";
import {
  EVENT_CATEGORY_LABELS,
  getBuiltInHolidayCountdowns,
  resolveEventOccurrence,
  type EventItem,
} from "../lib/events";
import { t, type Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import {
  addStoredPhoto,
  deleteStoredPhoto,
  listStoredPhotos,
  resizeImageFileToDataUrl,
  type StoredPhoto,
} from "../lib/photoDb";
import { fetchCityWeather, type WeatherSnapshot } from "../lib/weather";
import type { EnabledWidgets, MoodValue, WidgetState } from "../lib/widgets";
import { ModalDialog } from "./ModalDialog";
import { TearOffCalendarCard } from "./TearOffCalendarCard";

interface TodayDashboardProps {
  selectedDate: SolarDate;
  todaySolar: SolarDate;
  onSelectDate: (d: SolarDate) => void;
  events: EventItem[];
  onReplaceEvents: (next: EventItem[]) => void;
  widgets: WidgetState;
  onChangeWidgets: (next: WidgetState) => void;
  cityId: string;
  onChangeCity: (id: string) => void;
  lang: Lang;
  theme: string;
  selectedArtId: string;
  onChangeArt: (id: string) => void;
  onOpenStudio: () => void;
  onOpenEvents: () => void;
  bgPhotoUrl?: string;
}

function toIsoDate(d: SolarDate): string {
  return `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
}

export function TodayDashboard({
  selectedDate,
  todaySolar,
  onSelectDate,
  events,
  onReplaceEvents,
  widgets,
  onChangeWidgets,
  cityId,
  onChangeCity,
  lang,
  theme,
  selectedArtId,
  onChangeArt,
  onOpenStudio,
  onOpenEvents,
  bgPhotoUrl,
}: TodayDashboardProps) {
  const details = useMemo(
    () => getDayDetails(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );
  const quote = useMemo(() => getDailyBuddhaQuote(details.jd), [details.jd]);
  const city = useMemo(() => getCityById(cityId), [cityId]);
  const moon = useMemo(
    () => getMoonPhase(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );
  const sunTimes = useMemo(
    () => getSunTimes(selectedDate.day, selectedDate.month, selectedDate.year, city.lat, city.lon, 7),
    [selectedDate, city]
  );

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [todoInput, setTodoInput] = useState("");
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  // Focus Pomodoro timer
  const [timerSec, setTimerSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Photo collage (IndexedDB)
  const [photos, setPhotos] = useState<StoredPhoto[]>([]);
  const [heartLayout, setHeartLayout] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCityWeather(cityId).then((res) => {
      if (active) setWeather(res);
    });
    return () => {
      active = false;
    };
  }, [cityId]);

  useEffect(() => {
    listStoredPhotos().then(setPhotos);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const upNextList = useMemo(() => {
    const userOcc = events
      .filter((e) => e.mode === "countdown")
      .map((e) => resolveEventOccurrence(e, todaySolar));
    const builtIn = getBuiltInHolidayCountdowns(todaySolar);
    return [...userOcc, ...builtIn]
      .sort((a, b) => a.daysDiff - b.daysDiff)
      .slice(0, 4);
  }, [events, todaySolar]);

  const todayKey = toIsoDate(todaySolar);
  const todayLog = widgets.habitLogs[todayKey] ?? { completedIds: [], mood: null };

  const stepSelectedDay = (delta: number) => {
    const d = new Date(Date.UTC(selectedDate.year, selectedDate.month - 1, selectedDate.day + delta));
    onSelectDate({ day: d.getUTCDate(), month: d.getUTCMonth() + 1, year: d.getUTCFullYear() });
  };

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const text = todoInput.trim();
    if (!text) return;
    onChangeWidgets({
      ...widgets,
      todos: [
        { id: `t-${Date.now()}`, text, done: false, priority: "normal" as const },
        ...widgets.todos,
      ].slice(0, 60),
    });
    setTodoInput("");
  };

  const toggleTodo = (id: string) => {
    onChangeWidgets({
      ...widgets,
      todos: widgets.todos.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      ),
    });
  };

  const removeTodo = (id: string) => {
    onChangeWidgets({
      ...widgets,
      todos: widgets.todos.filter((item) => item.id !== id),
    });
  };

  const toggleHabit = (habitId: string) => {
    const set = new Set(todayLog.completedIds);
    if (set.has(habitId)) set.delete(habitId);
    else set.add(habitId);
    onChangeWidgets({
      ...widgets,
      habitLogs: {
        ...widgets.habitLogs,
        [todayKey]: { ...todayLog, completedIds: Array.from(set) },
      },
    });
  };

  const setMood = (mood: MoodValue) => {
    onChangeWidgets({
      ...widgets,
      habitLogs: {
        ...widgets.habitLogs,
        [todayKey]: { ...todayLog, mood: todayLog.mood === mood ? null : mood },
      },
    });
  };

  const handleUploadCollagePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 520);
      const item: StoredPhoto = {
        id: `ph-${Date.now()}`,
        dataUrl,
        caption: file.name.slice(0, 40),
        createdAt: Date.now(),
      };
      await addStoredPhoto(item);
      const updated = await listStoredPhotos();
      setPhotos(updated);
    } catch {
      // ignore invalid images
    }
    e.target.value = "";
  };

  const handleExportBackup = () => {
    const json = buildBackupJson({ events, widgets, cityId, lang, theme });
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lichvietnam-backup-${todayKey}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupMsg(lang === "en" ? "Backup downloaded." : "Đã tải tệp sao lưu toàn bộ dữ liệu.");
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { data, error } = parseBackupJson(text);
    if (error || !data) {
      setBackupMsg(error || "Invalid backup file.");
    } else {
      if (data.events) onReplaceEvents(data.events);
      if (data.widgets) onChangeWidgets(data.widgets);
      if (data.cityId) onChangeCity(data.cityId);
      setBackupMsg(
        lang === "en"
          ? "Backup restored cleanly."
          : "Đã khôi phục dữ liệu thành công."
      );
    }
    e.target.value = "";
  };

  const toggleWidgetKey = (k: keyof EnabledWidgets) => {
    onChangeWidgets({
      ...widgets,
      enabled: { ...widgets.enabled, [k]: !widgets.enabled[k] },
    });
  };

  const fmtMin = String(Math.floor(timerSec / 60)).padStart(2, "0");
  const fmtSec = String(timerSec % 60).padStart(2, "0");

  const MOODS: { value: MoodValue; vi: string; en: string }[] = [
    { value: "vui", vi: "An vui", en: "Joyful" },
    { value: "binh", vi: "Bình hòa", en: "Calm" },
    { value: "biet_on", vi: "Biết ơn", en: "Grateful" },
    { value: "met", vi: "Cần nghỉ", en: "Tired" },
  ];

  return (
    <section aria-labelledby="today-heading">
      <div className="page-intro">
        <div>
          <h1 id="today-heading" className="page-heading">
            {lang === "en" ? "Your Day in Harmony" : "Hôm Nay Của Bạn"}
          </h1>
          <p className="section-lead">
            {lang === "en"
              ? "Vietnamese lunar calendar, countdowns, sky & weather, daily teaching and personal Bento widgets."
              : "Tờ lịch xé giấy dó, đếm ngược sự kiện, bầu trời & thời tiết, lời Phật dạy và bảng widget cá nhân."}
          </p>
        </div>
        <div className="tag-row">
          <button type="button" className="btn btn-sm" onClick={() => setCustomizeOpen(true)}>
            {t(lang, "customizeWidgets")}
          </button>
          <button type="button" className="btn btn-sm btn-gold" onClick={handleExportBackup}>
            {t(lang, "backupExport")}
          </button>
          <button type="button" className="btn btn-sm" onClick={() => backupInputRef.current?.click()}>
            {t(lang, "backupImport")}
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            onChange={handleImportBackup}
          />
        </div>
      </div>

      {backupMsg && (
        <p role="status" style={{ marginBottom: 12, fontSize: "0.88rem", color: "var(--jade-700)", fontWeight: 600 }}>
          {backupMsg}
        </p>
      )}

      <div className="today-layout">
        <TearOffCalendarCard
          details={details}
          lang={lang}
          selectedArtId={selectedArtId}
          onChangeArt={onChangeArt}
          onPrevDay={() => stepSelectedDay(-1)}
          onNextDay={() => stepSelectedDay(1)}
          bgPhotoUrl={bgPhotoUrl}
          onGoToday={() => onSelectDate(todaySolar)}
          onCreateWallpaper={onOpenStudio}
        />

        <div className="bento-grid">
          {widgets.enabled.upNext && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <div className="card-header" style={{ marginBottom: 2 }}>
                <h2 className="section-title">{t(lang, "upNextTitle")}</h2>
                <button type="button" className="btn btn-sm" onClick={onOpenEvents}>
                  {lang === "en" ? "Manage" : "Quản lý"}
                </button>
              </div>
              {upNextList.map((occ) => (
                <div key={occ.event.id} className="upnext-row">
                  <div style={{ display: "grid", gap: 2 }}>
                    <strong style={{ fontSize: "0.92rem" }}>{occ.event.title}</strong>
                    <span style={{ fontSize: "0.76rem", color: "var(--ink-secondary)" }}>
                      {lang === "en"
                        ? EVENT_CATEGORY_LABELS[occ.event.category].en
                        : EVENT_CATEGORY_LABELS[occ.event.category].vi}{" "}
                      · {occ.targetSolar.day}/{occ.targetSolar.month}/{occ.targetSolar.year}
                    </span>
                  </div>
                  <span className={`badge ${occ.daysDiff <= 7 ? "badge-danger" : "badge-gold"}`}>
                    {occ.daysDiff === 0
                      ? t(lang, "todayBadge")
                      : `${occ.daysDiff} ${t(lang, "daysLeft")}`}
                  </span>
                </div>
              ))}
            </article>
          )}

          {widgets.enabled.weatherAstro && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <div className="card-header" style={{ marginBottom: 2 }}>
                <h2 className="section-title">{t(lang, "weatherTitle")}</h2>
                <label className="visually-hidden" htmlFor="today-city-select">
                  {lang === "en" ? "City" : "Chọn tỉnh/thành"}
                </label>
                <select
                  id="today-city-select"
                  className="select"
                  style={{ width: "auto", minBlockSize: 32, paddingBlock: 2, fontSize: "0.8rem" }}
                  value={cityId}
                  onChange={(e) => onChangeCity(e.target.value)}
                >
                  {VN_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "en" ? c.nameEn : c.nameVi}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                <div>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: "2.1rem", fontWeight: 700, color: "var(--crimson-700)" }}>
                    {weather ? `${weather.temperature}°C` : "—"}
                  </span>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>
                    {weather
                      ? `${lang === "en" ? weather.conditionEn : weather.conditionVi} (${weather.tempMin}°–${weather.tempMax}°)`
                      : lang === "en"
                        ? "Offline / Loading weather..."
                        : "Đang tải hoặc chưa có mạng"}
                  </div>
                </div>
                {weather && weather.aqi !== null && (
                  <span className={`badge ${weather.aqi <= 40 ? "badge-cat" : weather.aqi <= 60 ? "badge-gold" : "badge-danger"}`}>
                    AQI {weather.aqi}
                  </span>
                )}
              </div>
              <div className="info-kv-list" style={{ fontSize: "0.84rem" }}>
                <div className="info-kv-row">
                  <span className="info-kv-key">{lang === "en" ? "Sunrise / Sunset" : "Bình minh / Hoàng hôn"}</span>
                  <span className="info-kv-val">{sunTimes.sunrise} – {sunTimes.sunset}</span>
                </div>
                <div className="info-kv-row">
                  <span className="info-kv-key">{lang === "en" ? "Daylight" : "Thời gian ban ngày"}</span>
                  <span className="info-kv-val">{lang === "en" ? sunTimes.daylightEn : sunTimes.daylightVi}</span>
                </div>
                <div className="info-kv-row">
                  <span className="info-kv-key">{lang === "en" ? "Moon Phase" : "Pha Mặt Trăng"}</span>
                  <span className="info-kv-val">
                    {lang === "en" ? moon.nameEn : moon.nameVi} ({moon.illumination}%)
                  </span>
                </div>
              </div>
            </article>
          )}

          {widgets.enabled.buddhaQuote && (
            <article className="card bento-span-2" style={{ background: "var(--surface-tint-gold)", borderColor: "var(--gold-300)" }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--gold-600)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {t(lang, "buddhaTitle")} · {quote.source}
              </div>
              <p style={{ marginTop: 6, fontFamily: "var(--font-serif)", fontSize: "1.12rem", fontStyle: "italic", color: "var(--ink-primary)" }}>
                “{lang === "en" ? quote.en : quote.vi}”
              </p>
            </article>
          )}

          {widgets.enabled.todoHabits && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <h2 className="section-title">{t(lang, "todoHabitsTitle")}</h2>
              <form onSubmit={handleAddTodo} style={{ display: "flex", gap: 6 }}>
                <label className="visually-hidden" htmlFor="new-todo-input">
                  {lang === "en" ? "New task" : "Thêm việc cần làm"}
                </label>
                <input
                  id="new-todo-input"
                  className="input"
                  type="text"
                  placeholder={lang === "en" ? "Add a quick task..." : "Thêm việc hôm nay..."}
                  value={todoInput}
                  onChange={(e) => setTodoInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">+</button>
              </form>
              <div>
                {widgets.todos.slice(0, 6).map((item) => (
                  <div key={item.id} className="todo-item">
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.88rem" }}>
                      <input type="checkbox" checked={item.done} onChange={() => toggleTodo(item.id)} />
                      <span className={item.done ? "todo-done" : ""}>{item.text}</span>
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-label={lang === "en" ? "Remove task" : "Xóa việc"}
                      onClick={() => removeTodo(item.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ paddingTop: 6, borderTop: "1px dashed var(--border-warm)", display: "grid", gap: 6 }}>
                <span className="field-label">{lang === "en" ? "Daily Habits" : "Thói quen hôm nay"}</span>
                <div className="tag-row">
                  {widgets.habits.map((h) => {
                    const done = todayLog.completedIds.includes(h.id);
                    return (
                      <button
                        key={h.id}
                        type="button"
                        className={`mood-btn`}
                        aria-pressed={done}
                        onClick={() => toggleHabit(h.id)}
                      >
                        {done ? "✓ " : ""}{lang === "en" ? h.titleEn : h.titleVi}
                      </button>
                    );
                  })}
                </div>
                <span className="field-label" style={{ marginTop: 4 }}>{lang === "en" ? "Mood" : "Tâm trạng"}</span>
                <div className="mood-bar">
                  {MOODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      className="mood-btn"
                      aria-pressed={todayLog.mood === m.value}
                      onClick={() => setMood(m.value)}
                    >
                      {lang === "en" ? m.en : m.vi}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          )}

          {widgets.enabled.focusTimer && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <h2 className="section-title">{t(lang, "focusTitle")}</h2>
              <div className="timer-display">
                {fmtMin}:{fmtSec}
              </div>
              <div className="tag-row" style={{ justifyContent: "center" }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (timerSec === 0) setTimerSec(25 * 60);
                    setTimerRunning((r) => !r);
                  }}
                >
                  {timerRunning ? (lang === "en" ? "Pause" : "Tạm dừng") : (lang === "en" ? "Start" : "Bắt đầu")}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(25 * 60);
                  }}
                >
                  25m
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(15 * 60);
                  }}
                >
                  15m
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(5 * 60);
                  }}
                >
                  5m
                </button>
              </div>
            </article>
          )}

          {widgets.enabled.notesCounter && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <h2 className="section-title">{t(lang, "notesCounterTitle")}</h2>
              <label className="visually-hidden" htmlFor="quick-note-area">
                {lang === "en" ? "Quick note" : "Ghi chú nhanh"}
              </label>
              <textarea
                id="quick-note-area"
                className="textarea"
                placeholder={lang === "en" ? "Write a short thought or reminder..." : "Ghi chú ngắn trong ngày..."}
                value={widgets.quickNote}
                onChange={(e) => onChangeWidgets({ ...widgets, quickNote: e.target.value })}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, paddingTop: 6, borderTop: "1px dashed var(--border-warm)" }}>
                <span style={{ fontSize: "0.82rem", color: "var(--ink-secondary)" }}>{widgets.counterLabel}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onChangeWidgets({ ...widgets, counterValue: Math.max(0, widgets.counterValue - 1) })}
                  >
                    −
                  </button>
                  <strong style={{ minWidth: 32, textAlign: "center" }}>{widgets.counterValue}</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => onChangeWidgets({ ...widgets, counterValue: widgets.counterValue + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          )}

          {widgets.enabled.photoCollage && (
            <article className="card" style={{ display: "grid", gap: 10 }}>
              <div className="card-header" style={{ marginBottom: 2 }}>
                <h2 className="section-title">{t(lang, "photoTitle")}</h2>
                <div className="tag-row">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setHeartLayout((v) => !v)}
                  >
                    {heartLayout ? (lang === "en" ? "Grid" : "Lưới") : (lang === "en" ? "Soft" : "Bo mềm")}
                  </button>
                  <label className="btn btn-sm btn-gold" style={{ cursor: "pointer" }}>
                    <span>+ {lang === "en" ? "Photo" : "Ảnh"}</span>
                    <input type="file" accept="image/*" className="visually-hidden" onChange={handleUploadCollagePhoto} />
                  </label>
                </div>
              </div>
              {photos.length === 0 ? (
                <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                  {lang === "en"
                    ? "Store up to 6 favorite memories locally on this device (IndexedDB)."
                    : "Lưu tối đa 6 ảnh kỷ niệm gia đình ngay trên thiết bị này (không tải lên máy chủ)."}
                </p>
              ) : (
                <div className={`photo-collage-grid ${heartLayout ? "is-heart" : ""}`}>
                  {photos.map((ph) => (
                    <div key={ph.id} className="photo-thumb-wrap">
                      <img src={ph.dataUrl} alt={ph.caption} className="photo-thumb-img" />
                      <button
                        type="button"
                        className="photo-remove-btn"
                        aria-label={lang === "en" ? "Remove photo" : "Xóa ảnh"}
                        onClick={async () => {
                          await deleteStoredPhoto(ph.id);
                          setPhotos(await listStoredPhotos());
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </article>
          )}
        </div>
      </div>

      <ModalDialog
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title={t(lang, "customizeWidgets")}
      >
        <div style={{ display: "grid", gap: 10 }}>
          {(
            [
              ["upNext", t(lang, "upNextTitle")],
              ["weatherAstro", t(lang, "weatherTitle")],
              ["buddhaQuote", t(lang, "buddhaTitle")],
              ["todoHabits", t(lang, "todoHabitsTitle")],
              ["focusTimer", t(lang, "focusTitle")],
              ["notesCounter", t(lang, "notesCounterTitle")],
              ["photoCollage", t(lang, "photoTitle")],
            ] as [keyof EnabledWidgets, string][]
          ).map(([key, label]) => (
            <label key={key} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.94rem" }}>
              <input
                type="checkbox"
                checked={widgets.enabled[key]}
                onChange={() => toggleWidgetKey(key)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </ModalDialog>
    </section>
  );
}
