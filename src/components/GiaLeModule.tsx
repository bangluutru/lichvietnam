import { useMemo, useRef, useState } from "react";
import {
  PRAYERS,
  PRAYER_CATEGORIES,
  renderPrayerBody,
  type PrayerCategory,
  type PrayerTemplate,
} from "../data/prayers";
import { getCanChiYear } from "../lib/almanac";
import type { LunarDate, SolarDate } from "../lib/lunar";
import {
  exportMemorialsToIcs,
  exportMemorialsToJson,
  getNextMemorialOccurrence,
  parseMemorialsJson,
  SAMPLE_MEMORIALS,
  type MemorialEntry,
} from "../lib/sogio";
import { ModalDialog } from "./ModalDialog";

interface GiaLeModuleProps {
  todaySolar: SolarDate;
  todayLunar: LunarDate;
  memorials: MemorialEntry[];
  onChangeMemorials: (next: MemorialEntry[]) => void;
}

interface MemorialFormState {
  id: string | null;
  name: string;
  relation: string;
  lunarDay: number;
  lunarMonth: number;
  lunarLeap: boolean;
  deathYear: string;
  location: string;
  notes: string;
}

const EMPTY_FORM: MemorialFormState = {
  id: null,
  name: "",
  relation: "Ông Nội",
  lunarDay: 15,
  lunarMonth: 7,
  lunarLeap: false,
  deathYear: "",
  location: "",
  notes: "",
};

export function GiaLeModule({
  todaySolar,
  todayLunar,
  memorials,
  onChangeMemorials,
}: GiaLeModuleProps) {
  const [subTab, setSubTab] = useState<"vankhan" | "sogio">("vankhan");

  // --- Văn Khấn state ---
  const [category, setCategory] = useState<PrayerCategory>("Tất cả");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPrayerId, setSelectedPrayerId] = useState<string>(PRAYERS[0]!.id);
  const [giaChu, setGiaChu] = useState("");
  const [diaChi, setDiaChi] = useState("");
  const [tenNguoiMat, setTenNguoiMat] = useState("");
  const [fontScale, setFontScale] = useState(1);
  const [copied, setCopied] = useState(false);

  // --- Sổ Giỗ state ---
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<MemorialFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MemorialEntry | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPrayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRAYERS.filter((p) => {
      const matchCat = category === "Tất cả" || p.category === category;
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.occasion.toLowerCase().includes(q);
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

  // --- Sổ Giỗ computations ---
  const sortedOccurrences = useMemo(() => {
    return memorials
      .map((entry) => getNextMemorialOccurrence(entry, todaySolar))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [memorials, todaySolar]);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (entry: MemorialEntry) => {
    setForm({
      id: entry.id,
      name: entry.name,
      relation: entry.relation,
      lunarDay: entry.lunarDay,
      lunarMonth: entry.lunarMonth,
      lunarLeap: entry.lunarLeap,
      deathYear: entry.deathYear ? String(entry.deathYear) : "",
      location: entry.location ?? "",
      notes: entry.notes ?? "",
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveMemorial = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanName = form.name.trim();
    if (!cleanName) {
      setFormError("Vui lòng nhập họ tên hoặc danh xưng người quá cố.");
      return;
    }
    if (!Number.isInteger(form.lunarDay) || form.lunarDay < 1 || form.lunarDay > 30) {
      setFormError("Ngày Âm lịch phải từ 1 đến 30.");
      return;
    }
    if (!Number.isInteger(form.lunarMonth) || form.lunarMonth < 1 || form.lunarMonth > 12) {
      setFormError("Tháng Âm lịch phải từ 1 đến 12.");
      return;
    }

    let deathYearNum: number | undefined;
    if (form.deathYear.trim()) {
      const parsed = Number(form.deathYear.trim());
      if (!Number.isInteger(parsed) || parsed < 1800 || parsed > 2100) {
        setFormError("Năm mất không hợp lệ (1800–2100).");
        return;
      }
      deathYearNum = parsed;
    }

    const entry: MemorialEntry = {
      id: form.id ?? `gio-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      relation: form.relation.trim() || "Gia tiên",
      lunarDay: form.lunarDay,
      lunarMonth: form.lunarMonth,
      lunarLeap: form.lunarLeap,
      deathYear: deathYearNum,
      location: form.location.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };

    if (form.id) {
      onChangeMemorials(memorials.map((m) => (m.id === form.id ? entry : m)));
      setStatusMessage(`Đã cập nhật ngày giỗ của ${entry.name}.`);
    } else {
      onChangeMemorials([...memorials, entry]);
      setStatusMessage(`Đã thêm ${entry.name} vào Sổ Giỗ Gia Tộc.`);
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
    const text = await file.text();
    const { entries, error } = parseMemorialsJson(text);
    if (error) {
      setStatusMessage(error);
    } else {
      const existingIds = new Set(memorials.map((m) => m.id));
      const merged = [
        ...memorials,
        ...entries.filter((item) => !existingIds.has(item.id)),
      ];
      onChangeMemorials(merged);
      setStatusMessage(`Đã nhập thành công ${entries.length} bản ghi vào Sổ Giỗ.`);
    }
    e.target.value = "";
  };

  return (
    <section aria-labelledby="gia-le-heading">
      <div className="page-intro">
        <div>
          <h1 id="gia-le-heading" className="page-heading">
            Gia Lễ &amp; Sổ Giỗ Gia Tộc
          </h1>
          <p className="section-lead">
            Kho bài Văn khấn cổ truyền chuẩn mực và Sổ Giỗ tự động quy đổi Âm → Dương lịch kèm nhắc nhở &amp; xuất lịch `.ics`.
          </p>
        </div>
      </div>

      <div className="subtabs no-print" role="tablist" aria-label="Phân hệ gia lễ">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "vankhan"}
          className="subtab-btn"
          onClick={() => setSubTab("vankhan")}
        >
          Văn Khấn Cổ Truyền ({PRAYERS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "sogio"}
          className="subtab-btn"
          onClick={() => setSubTab("sogio")}
        >
          Sổ Giỗ Gia Tộc ({memorials.length})
        </button>
      </div>

      {subTab === "vankhan" ? (
        <div className="prayers-layout">
          <aside className="card no-print" aria-label="Danh sách bài văn khấn">
            <div style={{ display: "grid", gap: 10 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="prayer-cat">
                  Chủ đề lễ nghi
                </label>
                <select
                  id="prayer-cat"
                  className="select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PrayerCategory)}
                >
                  {PRAYER_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="prayer-search">
                  Tìm bài khấn
                </label>
                <input
                  id="prayer-search"
                  className="input"
                  type="search"
                  placeholder="VD: Giao thừa, Giỗ, Khai trương..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div style={{ display: "grid", gap: 7, maxHeight: 440, overflowY: "auto" }}>
                {filteredPrayers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="prayer-list-btn"
                    aria-pressed={activePrayer.id === p.id}
                    onClick={() => setSelectedPrayerId(p.id)}
                  >
                    <strong style={{ fontSize: "0.92rem", color: "var(--crimson-700)" }}>
                      {p.title}
                    </strong>
                    <span style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
                      {p.category}
                    </span>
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
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setFontScale((s) => Math.max(0.85, s - 0.1))}
                  aria-label="Thu nhỏ chữ"
                >
                  A-
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setFontScale((s) => Math.min(1.4, s + 0.1))}
                  aria-label="Phóng to chữ"
                >
                  A+
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={handleCopyPrayer}
                >
                  {copied ? "Đã chép!" : "Sao chép"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => window.print()}
                >
                  In bài khấn
                </button>
              </div>
            </div>

            <div className="filters-bar no-print">
              <div className="field-group">
                <label className="field-label" htmlFor="vk-giachu">
                  Tên gia chủ / Tín chủ
                </label>
                <input
                  id="vk-giachu"
                  className="input"
                  type="text"
                  placeholder="VD: Nguyễn Văn An"
                  value={giaChu}
                  onChange={(e) => setGiaChu(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="vk-diachi">
                  Địa chỉ cư ngụ
                </label>
                <input
                  id="vk-diachi"
                  className="input"
                  type="text"
                  placeholder="VD: Số 12 phố Hàng Bông, Hà Nội"
                  value={diaChi}
                  onChange={(e) => setDiaChi(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="vk-nguoimat">
                  Tên hương linh (nếu cúng giỗ / tảo mộ)
                </label>
                <input
                  id="vk-nguoimat"
                  className="input"
                  type="text"
                  placeholder="VD: Cụ Trần Văn Minh"
                  value={tenNguoiMat}
                  onChange={(e) => setTenNguoiMat(e.target.value)}
                />
              </div>
            </div>

            <div>
              <strong style={{ fontSize: "0.88rem", color: "var(--gold-600)" }}>
                Sắm lễ tham khảo:
              </strong>{" "}
              <span style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
                {activePrayer.offerings.join(" · ")}
              </span>
            </div>

            <div
              className="prayer-paper"
              style={{ fontSize: `${fontScale}rem` }}
            >
              {renderedPrayerText}
            </div>
          </article>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          <article className="card">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="section-title">Quản Lý Sổ Giỗ Gia Tộc</h2>
                <p className="section-lead">
                  Dữ liệu được lưu an toàn trên trình duyệt của bạn (không gửi lên máy chủ).
                </p>
              </div>
              <div className="tag-row">
                <button type="button" className="btn btn-primary" onClick={openAddModal}>
                  + Thêm ngày giỗ
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    onChangeMemorials([...SAMPLE_MEMORIALS]);
                    setStatusMessage("Đã nạp 3 ngày giỗ mẫu để trải nghiệm.");
                  }}
                >
                  Nạp dữ liệu mẫu
                </button>
                {memorials.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-gold"
                      onClick={() =>
                        triggerDownload(
                          "so-gio-lichvietnam.ics",
                          exportMemorialsToIcs(memorials, todaySolar),
                          "text/calendar;charset=utf-8"
                        )
                      }
                    >
                      Xuất lịch (.ics)
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() =>
                        triggerDownload(
                          "so-gio-lichvietnam.json",
                          exportMemorialsToJson(memorials),
                          "application/json;charset=utf-8"
                        )
                      }
                    >
                      Sao lưu JSON
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Nhập JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="visually-hidden"
                  aria-label="Chọn tệp JSON sổ giỗ để nhập"
                  onChange={handleImportJson}
                />
              </div>
            </div>

            {statusMessage && (
              <p role="status" style={{ fontSize: "0.9rem", color: "var(--jade-700)", fontWeight: 600 }}>
                {statusMessage}
              </p>
            )}

            {sortedOccurrences.length === 0 ? (
              <div style={{ padding: "24px 10px", textAlign: "center", color: "var(--ink-secondary)" }}>
                <p>Chưa có ngày giỗ nào trong Sổ Giỗ Gia Tộc.</p>
                <p style={{ marginTop: 6 }}>
                  Nhấn <strong>“+ Thêm ngày giỗ”</strong> hoặc <strong>“Nạp dữ liệu mẫu”</strong> để bắt đầu theo dõi.
                </p>
              </div>
            ) : (
              <div className="memorial-list">
                {sortedOccurrences.map((occ) => (
                  <div key={occ.entry.id} className="memorial-item">
                    <div style={{ display: "grid", gap: 4 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                        <strong style={{ fontSize: "1.05rem", color: "var(--crimson-700)" }}>
                          {occ.entry.name}
                        </strong>
                        <span className="badge badge-gold">{occ.entry.relation}</span>
                        <span className="badge badge-hung">{occ.anniversaryLabel}</span>
                      </div>
                      <div style={{ fontSize: "0.9rem" }}>
                        <strong>Âm lịch:</strong> {occ.entry.lunarDay}/{occ.entry.lunarMonth}
                        {occ.entry.lunarLeap ? " nhuận" : ""} ·{" "}
                        <strong>Kỳ tới (Dương lịch):</strong>{" "}
                        {occ.nextSolar.day}/{occ.nextSolar.month}/{occ.nextSolar.year}
                      </div>
                      {(occ.entry.location || occ.entry.notes) && (
                        <div style={{ fontSize: "0.84rem", color: "var(--ink-secondary)" }}>
                          {occ.entry.location ? `Địa điểm: ${occ.entry.location}. ` : ""}
                          {occ.entry.notes ?? ""}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        className={`badge ${
                          occ.daysRemaining <= 7 ? "badge-danger" : "badge-cat"
                        }`}
                      >
                        {occ.daysRemaining === 0
                          ? "Hôm nay"
                          : `Còn ${occ.daysRemaining} ngày`}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => openEditModal(occ.entry)}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setDeleteTarget(occ.entry)}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </div>
      )}

      {/* Add / Edit Memorial Modal */}
      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? "Cập Nhật Ngày Giỗ" : "Thêm Ngày Giỗ Mới"}
      >
        <form onSubmit={handleSaveMemorial} style={{ display: "grid", gap: 12 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="gio-name">
              Họ tên / Danh xưng người quá cố *
            </label>
            <input
              id="gio-name"
              className="input"
              type="text"
              required
              autoFocus
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </div>

          <div className="converter-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="gio-relation">
                Vai vế / Quan hệ
              </label>
              <input
                id="gio-relation"
                className="input"
                type="text"
                value={form.relation}
                onChange={(e) => setForm((p) => ({ ...p, relation: e.target.value }))}
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="gio-death-year">
                Năm mất (tùy chọn)
              </label>
              <input
                id="gio-death-year"
                className="input"
                type="number"
                min={1800}
                max={2100}
                placeholder="VD: 2018"
                value={form.deathYear}
                onChange={(e) => setForm((p) => ({ ...p, deathYear: e.target.value }))}
              />
            </div>
          </div>

          <div className="converter-grid">
            <div className="field-group">
              <label className="field-label" htmlFor="gio-day">
                Ngày Âm lịch (1–30) *
              </label>
              <input
                id="gio-day"
                className="input"
                type="number"
                min={1}
                max={30}
                required
                value={form.lunarDay}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lunarDay: Number(e.target.value) }))
                }
              />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="gio-month">
                Tháng Âm lịch (1–12) *
              </label>
              <input
                id="gio-month"
                className="input"
                type="number"
                min={1}
                max={12}
                required
                value={form.lunarMonth}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lunarMonth: Number(e.target.value) }))
                }
              />
            </div>
          </div>

          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
            <input
              type="checkbox"
              checked={form.lunarLeap}
              onChange={(e) => setForm((p) => ({ ...p, lunarLeap: e.target.checked }))}
            />
            <span>Thuộc tháng nhuận Âm lịch</span>
          </label>

          <div className="field-group">
            <label className="field-label" htmlFor="gio-location">
              Địa điểm tổ chức
            </label>
            <input
              id="gio-location"
              className="input"
              type="text"
              placeholder="VD: Nhà thờ họ / Tư gia"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="gio-notes">
              Ghi chú chuẩn bị lễ
            </label>
            <textarea
              id="gio-notes"
              className="textarea"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </div>

          {formError && (
            <p role="alert" style={{ color: "var(--crimson-700)", fontWeight: 600 }}>
              {formError}
            </p>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn" onClick={() => setFormOpen(false)}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary">
              Lưu vào Sổ Giỗ
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation Modal */}
      <ModalDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Xác Nhận Xóa Ngày Giỗ"
        footer={
          deleteTarget ? (
            <>
              <button
                type="button"
                className="btn"
                autoFocus
                onClick={() => setDeleteTarget(null)}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onChangeMemorials(
                    memorials.filter((m) => m.id !== deleteTarget.id)
                  );
                  setStatusMessage(`Đã xóa ${deleteTarget.name} khỏi Sổ Giỗ.`);
                  setDeleteTarget(null);
                }}
              >
                Xóa bản ghi
              </button>
            </>
          ) : null
        }
      >
        <p>
          Bạn có chắc muốn xóa ngày giỗ của{" "}
          <strong>{deleteTarget?.name}</strong> khỏi Sổ Giỗ Gia Tộc không?
        </p>
      </ModalDialog>
    </section>
  );
}
