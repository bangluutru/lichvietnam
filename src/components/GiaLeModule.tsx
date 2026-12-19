import { useMemo, useRef, useState } from "react";
import {
  PRAYERS,
  PRAYER_CATEGORIES,
  renderPrayerBody,
  type PrayerCategory,
  type PrayerTemplate,
} from "../data/prayers";
import { getCanChiYear } from "../lib/almanac";
import {
  EVENT_CATEGORY_LABELS,
  eventToMemorial,
  resolveEventOccurrence,
  SAMPLE_EVENTS,
  sanitizeEventItem,
  type EventCategory,
  type EventItem,
} from "../lib/events";
import type { Lang } from "../lib/i18n";
import type { LunarDate, SolarDate } from "../lib/lunar";
import { exportMemorialsToIcs } from "../lib/sogio";
import { ModalDialog } from "./ModalDialog";

interface GiaLeModuleProps {
  todaySolar: SolarDate;
  todayLunar: LunarDate;
  events: EventItem[];
  onChangeEvents: (next: EventItem[]) => void;
  lang: Lang;
  initialSubTab?: "vankhan" | "sukien";
}

interface EventFormState {
  id: string | null;
  title: string;
  category: EventCategory;
  calendarType: "lunar" | "solar";
  day: number;
  month: number;
  year: string;
  leap: boolean;
  repeatYearly: boolean;
  mode: "countdown" | "countup";
  relation: string;
  location: string;
  notes: string;
}

const EMPTY_EVENT_FORM: EventFormState = {
  id: null,
  title: "",
  category: "gio",
  calendarType: "lunar",
  day: 15,
  month: 7,
  year: "",
  leap: false,
  repeatYearly: true,
  mode: "countdown",
  relation: "Ông Nội",
  location: "",
  notes: "",
};

export function GiaLeModule({
  todaySolar,
  todayLunar,
  events,
  onChangeEvents,
  lang,
  initialSubTab = "vankhan",
}: GiaLeModuleProps) {
  const [subTab, setSubTab] = useState<"vankhan" | "sukien">(initialSubTab);

  // Văn Khấn state
  const [category, setCategory] = useState<PrayerCategory>("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPrayerId, setSelectedPrayerId] = useState<string>(PRAYERS[0]!.id);
  const [giaChu, setGiaChu] = useState("");
  const [diaChi, setDiaChi] = useState("");
  const [tenNguoiMat, setTenNguoiMat] = useState("");
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);

  // Events & Sổ Giỗ state
  const [eventFilter, setEventFilter] = useState<"all" | EventCategory>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(EMPTY_EVENT_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPrayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRAYERS.filter((p) => {
      const matchCat = category === "Tất cả" || p.category === category;
      const matchQ =
        !q || p.title.toLowerCase().includes(q) || p.occasion.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [category, searchQuery]);

  const activePrayer: PrayerTemplate = useMemo(
    () =>
      filteredPrayers.find((p) => p.id === selectedPrayerId) ??
      filteredPrayers[0] ??
      PRAYERS[0]!,
    [filteredPrayers, selectedPrayerId]
  );

  const todayLunarFormatted = `${todayLunar.day} tháng ${todayLunar.month}${
    todayLunar.leap ? " nhuận" : ""
  } năm ${getCanChiYear(todayLunar.year)}`;

  const renderedPrayerText = useMemo(
    () =>
      renderPrayerBody(activePrayer.body, {
        giaChu,
        diaChi,
        ngayAm: todayLunarFormatted,
        tenNguoiMat,
      }),
    [activePrayer, giaChu, diaChi, todayLunarFormatted, tenNguoiMat]
  );

  const handleCopyPrayer = async () => {
    try {
      await navigator.clipboard.writeText(renderedPrayerText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const occurrences = useMemo(() => {
    return events
      .filter((e) => eventFilter === "all" || e.category === eventFilter)
      .map((e) => resolveEventOccurrence(e, todaySolar))
      .sort((a, b) => a.daysDiff - b.daysDiff);
  }, [events, eventFilter, todaySolar]);

  const openAddModal = () => {
    setForm(EMPTY_EVENT_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (ev: EventItem) => {
    setForm({
      id: ev.id,
      title: ev.title,
      category: ev.category,
      calendarType: ev.calendarType,
      day: ev.day,
      month: ev.month,
      year: ev.year ? String(ev.year) : "",
      leap: Boolean(ev.leap),
      repeatYearly: ev.repeatYearly,
      mode: ev.mode,
      relation: ev.relation ?? "",
      location: ev.location ?? "",
      notes: ev.notes ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const title = form.title.trim();
    if (!title) {
      setFormError("Vui lòng nhập tên sự kiện / người quá cố.");
      return;
    }
    const maxDay = form.calendarType === "lunar" ? 30 : 31;
    if (!Number.isInteger(form.day) || form.day < 1 || form.day > maxDay) {
      setFormError(`Ngày phải từ 1 đến ${maxDay}.`);
      return;
    }
    if (!Number.isInteger(form.month) || form.month < 1 || form.month > 12) {
      setFormError("Tháng phải từ 1 đến 12.");
      return;
    }
    let yearNum: number | undefined;
    if (form.year.trim()) {
      const y = Number(form.year.trim());
      if (!Number.isInteger(y) || y < 1800 || y > 2100) {
        setFormError("Năm không hợp lệ (1800–2100).");
        return;
      }
      yearNum = y;
    }
    const item: EventItem = {
      id: form.id ?? `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      category: form.category,
      calendarType: form.calendarType,
      day: form.day,
      month: form.month,
      year: yearNum,
      leap: form.calendarType === "lunar" ? form.leap : false,
      repeatYearly: form.mode === "countup" ? false : form.repeatYearly,
      mode: form.mode,
      relation: form.relation.trim() || undefined,
      location: form.location.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };
    if (form.id) {
      onChangeEvents(events.map((ev) => (ev.id === form.id ? item : ev)));
      setStatusMessage(`Đã cập nhật "${item.title}".`);
    } else {
      onChangeEvents([...events, item]);
      setStatusMessage(`Đã thêm "${item.title}".`);
    }
    setFormOpen(false);
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) {
        setStatusMessage("Tệp JSON phải là danh sách mảng hợp lệ.");
      } else {
        const clean = parsed
          .map((x) => sanitizeEventItem(x))
          .filter((x): x is EventItem => x !== null);
        const existingIds = new Set(events.map((x) => x.id));
        onChangeEvents([...events, ...clean.filter((x) => !existingIds.has(x.id))]);
        setStatusMessage(`Đã nhập ${clean.length} sự kiện.`);
      }
    } catch {
      setStatusMessage("Không thể đọc tệp JSON.");
    }
    e.target.value = "";
  };

  const lunarMemorials = events.filter((e) => e.category === "gio" && e.calendarType === "lunar");

  return (
    <section aria-labelledby="gia-le-heading">
      <div className="page-intro">
        <div>
          <h1 id="gia-le-heading" className="page-heading">
            {lang === "en" ? "Traditional Prayers & Events" : "Gia Lễ, Sự Kiện & Sổ Giỗ"}
          </h1>
          <p className="section-lead">
            {lang === "en"
              ? "12 authentic Vietnamese prayer texts plus Up Next countdowns (lunar/solar, count-up) & .ics export."
              : "12 bài Văn khấn cổ truyền tự động điền thông tin cùng Trung tâm Sự kiện, Đếm ngược Âm/Dương & Sổ Giỗ Gia Tộc."}
          </p>
        </div>
      </div>

      <div className="subtabs no-print" role="tablist" aria-label="Phân hệ gia lễ và sự kiện">
        <button type="button" role="tab" aria-selected={subTab === "vankhan"} className="subtab-btn" onClick={() => setSubTab("vankhan")}>
          {lang === "en" ? `Prayers (${PRAYERS.length})` : `Văn Khấn Cổ Truyền (${PRAYERS.length})`}
        </button>
        <button type="button" role="tab" aria-selected={subTab === "sukien"} className="subtab-btn" onClick={() => setSubTab("sukien")}>
          {lang === "en" ? `Events & Memorials (${events.length})` : `Sự Kiện & Sổ Giỗ (${events.length})`}
        </button>
      </div>

      {subTab === "vankhan" ? (
        <div className="prayers-layout">
          <aside className="card no-print">
            <div style={{ display: "grid", gap: 10 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="prayer-cat">Chủ đề lễ nghi</label>
                <select id="prayer-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value as PrayerCategory)}>
                  {PRAYER_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="prayer-search">Tìm bài khấn</label>
                <input id="prayer-search" className="input" type="search" placeholder="Giao thừa, Giỗ, Khai trương..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
              </div>
              <div style={{ display: "grid", gap: 7, maxHeight: 440, overflowY: "auto" }}>
                {filteredPrayers.map((p) => (
                  <button key={p.id} type="button" className="prayer-list-btn" aria-pressed={activePrayer.id === p.id} onClick={() => setSelectedPrayerId(p.id)}>
                    <strong style={{ fontSize: "0.9rem", color: "var(--crimson-700)" }}>{p.title}</strong>
                    <span style={{ fontSize: "0.76rem", color: "var(--ink-secondary)" }}>{p.category}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <article className="card" style={{ display: "grid", gap: 14 }}>
            <div className="card-header">
              <div>
                <h2 className="section-title">{activePrayer.title}</h2>
                <p className="section-lead">{activePrayer.occasion}</p>
              </div>
              <div className="tag-row no-print">
                <button type="button" className="btn btn-sm" onClick={() => setFontScale((s) => Math.max(0.85, s - 0.1))}>A-</button>
                <button type="button" className="btn btn-sm" onClick={() => setFontScale((s) => Math.min(1.4, s + 0.1))}>A+</button>
                <button type="button" className="btn btn-sm btn-gold" onClick={handleCopyPrayer}>{copied ? "Đã chép!" : "Sao chép"}</button>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>In</button>
              </div>
            </div>

            <div className="filters-bar no-print">
              <div className="field-group"><label className="field-label" htmlFor="vk-giachu">Tên gia chủ</label><input id="vk-giachu" className="input" type="text" value={giaChu} onChange={(e) => setGiaChu(e.target.value)} placeholder="VD: Nguyễn Văn An" /></div>
              <div className="field-group"><label className="field-label" htmlFor="vk-diachi">Địa chỉ</label><input id="vk-diachi" className="input" type="text" value={diaChi} onChange={(e) => setDiaChi(e.target.value)} /></div>
              <div className="field-group"><label className="field-label" htmlFor="vk-nguoimat">Tên hương linh</label><input id="vk-nguoimat" className="input" type="text" value={tenNguoiMat} onChange={(e) => setTenNguoiMat(e.target.value)} /></div>
            </div>

            <div className="prayer-paper" style={{ fontSize: `${fontScale}rem` }}>{renderedPrayerText}</div>
          </article>
        </div>
      ) : (
        <article className="card" style={{ display: "grid", gap: 12 }}>
          <div className="card-header" style={{ marginBottom: 4 }}>
            <div className="tag-row">
              <select className="select" style={{ width: "auto", minBlockSize: 34, paddingBlock: 2 }} aria-label="Lọc loại sự kiện" value={eventFilter} onChange={(e) => setEventFilter(e.target.value as "all" | EventCategory)}>
                <option value="all">Tất cả loại ({events.length})</option>
                {(Object.keys(EVENT_CATEGORY_LABELS) as EventCategory[]).map((cat) => (
                  <option key={cat} value={cat}>{EVENT_CATEGORY_LABELS[cat].vi}</option>
                ))}
              </select>
            </div>
            <div className="tag-row">
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddModal}>+ Thêm sự kiện / giỗ</button>
              <button type="button" className="btn btn-sm" onClick={() => { onChangeEvents([...SAMPLE_EVENTS]); setStatusMessage("Đã nạp 3 sự kiện mẫu."); }}>Nạp dữ liệu mẫu</button>
              {lunarMemorials.length > 0 && (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() =>
                    triggerDownload(
                      "so-gio-lichvietnam.ics",
                      exportMemorialsToIcs(lunarMemorials.map(eventToMemorial), todaySolar),
                      "text/calendar;charset=utf-8"
                    )
                  }
                >
                  Xuất Sổ Giỗ (.ics)
                </button>
              )}
              <button type="button" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>Nhập JSON</button>
              <input ref={fileInputRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={handleImportJson} />
            </div>
          </div>

          {statusMessage && <p role="status" style={{ fontSize: "0.88rem", color: "var(--jade-700)", fontWeight: 600 }}>{statusMessage}</p>}

          {occurrences.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--ink-secondary)", paddingBlock: 24 }}>
              Chưa có sự kiện nào. Nhấn <strong>“+ Thêm sự kiện / giỗ”</strong> hoặc <strong>“Nạp dữ liệu mẫu”</strong> để bắt đầu (đồng thời gắn lên Hình nền Màn hình khóa!).
            </p>
          ) : (
            <div className="memorial-list">
              {occurrences.map((occ) => (
                <div key={occ.event.id} className="memorial-item">
                  <div style={{ display: "grid", gap: 4 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                      <strong style={{ fontSize: "1.02rem", color: "var(--crimson-700)" }}>{occ.event.title}</strong>
                      <span className="badge badge-gold">{EVENT_CATEGORY_LABELS[occ.event.category].vi}</span>
                      <span className="badge badge-hung">
                        {occ.event.calendarType === "lunar" ? "Âm lịch" : "Dương lịch"} {occ.event.day}/{occ.event.month}{occ.event.leap ? "N" : ""}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>
                      {occ.event.mode === "countup" ? "Mốc bắt đầu:" : "Kỳ tới:"}{" "}
                      <strong>{occ.targetSolar.day}/{occ.targetSolar.month}/{occ.targetSolar.year}</strong>
                      {occ.event.location ? ` · ${occ.event.location}` : ""}
                      {occ.event.notes ? ` — ${occ.event.notes}` : ""}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className={`badge ${occ.event.mode === "countdown" && occ.daysDiff <= 7 ? "badge-danger" : "badge-cat"}`}>
                      {lang === "en" ? occ.labelEn : occ.labelVi}
                    </span>
                    <button type="button" className="btn btn-sm" onClick={() => openEditModal(occ.event)}>Sửa</button>
                    <button type="button" className="btn btn-sm" onClick={() => setDeleteTarget(occ.event)}>Xóa</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      )}

      <ModalDialog open={formOpen} onClose={() => setFormOpen(false)} title={form.id ? "Cập Nhật Sự Kiện" : "Thêm Sự Kiện / Ngày Giỗ"}>
        <form onSubmit={handleSaveEvent} style={{ display: "grid", gap: 12 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="ev-title">Tên sự kiện / Người quá cố *</label>
            <input id="ev-title" className="input" type="text" required autoFocus value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="converter-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="ev-cat">Loại sự kiện</label>
              <select id="ev-cat" className="select" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as EventCategory }))}>
                {(Object.keys(EVENT_CATEGORY_LABELS) as EventCategory[]).map((cat) => (
                  <option key={cat} value={cat}>{EVENT_CATEGORY_LABELS[cat].vi}</option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="ev-mode">Chế độ đếm</label>
              <select id="ev-mode" className="select" value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value as "countdown" | "countup" }))}>
                <option value="countdown">Đếm ngược (Countdown)</option>
                <option value="countup">Đếm ngày đã qua (Count-up)</option>
              </select>
            </div>
          </div>
          <div className="form-row-3">
            <div className="field-group">
              <label className="field-label" htmlFor="ev-cal">Lịch</label>
              <select id="ev-cal" className="select" value={form.calendarType} onChange={(e) => setForm((p) => ({ ...p, calendarType: e.target.value as "lunar" | "solar" }))}>
                <option value="lunar">Âm lịch</option>
                <option value="solar">Dương lịch</option>
              </select>
            </div>
            <div className="field-group"><label className="field-label" htmlFor="ev-day">Ngày</label><input id="ev-day" className="input" type="number" min={1} max={31} value={form.day} onChange={(e) => setForm((p) => ({ ...p, day: Number(e.target.value) }))} /></div>
            <div className="field-group"><label className="field-label" htmlFor="ev-month">Tháng</label><input id="ev-month" className="input" type="number" min={1} max={12} value={form.month} onChange={(e) => setForm((p) => ({ ...p, month: Number(e.target.value) }))} /></div>
          </div>
          <div className="converter-grid">
            <div className="field-group"><label className="field-label" htmlFor="ev-year">Năm (tùy chọn / năm mất)</label><input id="ev-year" className="input" type="number" min={1800} max={2100} value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} /></div>
            <div className="field-group"><label className="field-label" htmlFor="ev-loc">Địa điểm</label><input id="ev-loc" className="input" type="text" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} /></div>
          </div>
          <div className="tag-row">
            {form.calendarType === "lunar" && (
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem" }}>
                <input type="checkbox" checked={form.leap} onChange={(e) => setForm((p) => ({ ...p, leap: e.target.checked }))} />
                <span>Tháng nhuận</span>
              </label>
            )}
            {form.mode === "countdown" && (
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.86rem" }}>
                <input type="checkbox" checked={form.repeatYearly} onChange={(e) => setForm((p) => ({ ...p, repeatYearly: e.target.checked }))} />
                <span>Lặp lại hằng năm</span>
              </label>
            )}
          </div>
          <div className="field-group"><label className="field-label" htmlFor="ev-notes">Ghi chú</label><textarea id="ev-notes" className="textarea" value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} /></div>
          {formError && <p role="alert" style={{ color: "var(--crimson-700)", fontWeight: 600 }}>{formError}</p>}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="btn" onClick={() => setFormOpen(false)}>Hủy</button>
            <button type="submit" className="btn btn-primary">Lưu</button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa sự kiện"
        footer={
          deleteTarget ? (
            <>
              <button type="button" className="btn" autoFocus onClick={() => setDeleteTarget(null)}>Giữ lại</button>
              <button type="button" className="btn btn-primary" onClick={() => { onChangeEvents(events.filter((x) => x.id !== deleteTarget.id)); setDeleteTarget(null); }}>Xóa</button>
            </>
          ) : null
        }
      >
        <p>Bạn có chắc muốn xóa <strong>{deleteTarget?.title}</strong>?</p>
      </ModalDialog>
    </section>
  );
}
