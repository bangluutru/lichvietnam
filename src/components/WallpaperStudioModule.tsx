import { useEffect, useMemo, useState } from "react";
import { ARTWORKS, getAutoArtworkId } from "../data/artworks";
import { STICKERS } from "../data/stickers";
import { getDayDetails } from "../lib/almanac";
import { resolveEventOccurrence, type EventItem } from "../lib/events";
import { t, type Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import { resizeImageFileToDataUrl } from "../lib/photoDb";
import {
  buildWallpaperSvg,
  getDeviceMeta,
  WALLPAPER_DEVICES,
  WALLPAPER_TEMPLATES,
  WALLPAPER_THEMES,
  type WallpaperDeviceId,
  type WallpaperTemplateId,
  type WallpaperThemeId,
} from "../lib/wallpaperSvg";
import { StickerSvg } from "./StickerSvg";

interface WallpaperStudioModuleProps {
  selectedDate: SolarDate;
  todaySolar: SolarDate;
  events: EventItem[];
  lang: Lang;
  initialArtId?: string;
}

function parseSvgToPreviewDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function fetchArtAsDataUrl(src: string): Promise<string | undefined> {
  try {
    const res = await fetch(src);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

export function WallpaperStudioModule({
  selectedDate,
  todaySolar,
  events,
  lang,
  initialArtId = "auto",
}: WallpaperStudioModuleProps) {
  const details = useMemo(
    () => getDayDetails(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );

  const [template, setTemplate] = useState<WallpaperTemplateId>("lich-xe");
  const [device, setDevice] = useState<WallpaperDeviceId>("16");
  const [theme, setTheme] = useState<WallpaperThemeId>("giay-do");
  const [artChoice, setArtChoice] = useState<string>(initialArtId);
  const [customPhotoUri, setCustomPhotoUri] = useState<string | null>(null);
  const [greeting, setGreeting] = useState("Bình an mỗi ngày");
  const [selectedStickers, setSelectedStickers] = useState<string[]>(["heart", "shuttlecock"]);
  const [linkedEventId, setLinkedEventId] = useState<string>("");
  const [customEventText, setCustomEventText] = useState("");
  const [notes, setNotes] = useState("Hoàn thành việc trọng tâm\nGọi điện thăm gia đình\nUống đủ nước & ngủ sớm");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [showOverlay, setShowOverlay] = useState(true);
  const [artDataUri, setArtDataUri] = useState<string | undefined>(undefined);
  const [downloading, setDownloading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const effectiveArtId =
    artChoice === "auto"
      ? getAutoArtworkId(details.lunar.month, details.lunar.day)
      : artChoice;

  useEffect(() => {
    if (customPhotoUri) {
      setArtDataUri(customPhotoUri);
      return;
    }
    let active = true;
    fetchArtAsDataUrl(`/art/${effectiveArtId}.png`).then((uri) => {
      if (active) setArtDataUri(uri);
    });
    return () => {
      active = false;
    };
  }, [effectiveArtId, customPhotoUri]);

  const linkedEvent = useMemo(
    () => events.find((e) => e.id === linkedEventId) ?? null,
    [events, linkedEventId]
  );

  const countdownText = useMemo(() => {
    if (customEventText.trim()) return customEventText.trim();
    if (linkedEvent) {
      const occ = resolveEventOccurrence(linkedEvent, todaySolar);
      return occ.daysDiff === 0
        ? `${lang === "en" ? "Today" : "Hôm nay"} · ${linkedEvent.title}`
        : `${occ.daysDiff} ${lang === "en" ? "days" : "ngày"} · ${linkedEvent.title}`;
    }
    return "";
  }, [customEventText, linkedEvent, todaySolar, lang]);

  const svgMarkup = useMemo(
    () =>
      buildWallpaperSvg(
        {
          template,
          device,
          theme,
          artId: effectiveArtId,
          greeting,
          stickers: selectedStickers,
          countdownText,
          notes,
          contactName,
          contactPhone,
          lang,
        },
        details,
        { artDataUri }
      ),
    [
      template,
      device,
      theme,
      effectiveArtId,
      greeting,
      selectedStickers,
      countdownText,
      notes,
      contactName,
      contactPhone,
      lang,
      details,
      artDataUri,
    ]
  );

  const previewImgUrl = useMemo(() => parseSvgToPreviewDataUrl(svgMarkup), [svgMarkup]);

  const toggleSticker = (id: string) => {
    setSelectedStickers((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 840);
      setCustomPhotoUri(dataUrl);
    } catch {
      // ignore invalid files
    }
    e.target.value = "";
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const devMeta = getDeviceMeta(device);
      const canvas = document.createElement("canvas");
      canvas.width = devMeta.width;
      canvas.height = devMeta.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const img = new Image();
      img.decoding = "sync";
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("SVG render failed"));
        img.src = previewImgUrl;
      });
      ctx.drawImage(img, 0, 0, devMeta.width, devMeta.height);
      const pngUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `lichvietnam-${template}-${details.solar.year}-${details.solar.month}-${details.solar.day}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  const shortcutsUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://lichvietnam.bangluutru.workers.dev";
    const params = new URLSearchParams();
    params.set("template", template);
    params.set("device", device);
    params.set("theme", theme);
    params.set("art", artChoice);
    if (greeting.trim()) params.set("greeting", greeting.trim());
    if (selectedStickers.length > 0) params.set("stickers", selectedStickers.join(","));
    if (linkedEvent) {
      params.set("event", linkedEvent.title.slice(0, 32));
      params.set("eventDate", `${linkedEvent.day}-${linkedEvent.month}`);
      params.set("eventCal", linkedEvent.calendarType);
    }
    if (template === "uu-tien" && notes.trim()) params.set("notes", notes.trim().slice(0, 220));
    if (template === "lien-he") {
      if (contactName.trim()) params.set("contactName", contactName.trim());
      if (contactPhone.trim()) params.set("contact", contactPhone.trim());
    }
    if (lang === "en") params.set("lang", "en");
    return `${origin}/api/wallpaper?${params.toString()}`;
  }, [template, device, theme, artChoice, greeting, selectedStickers, linkedEvent, notes, contactName, contactPhone, lang]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shortcutsUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <section aria-labelledby="studio-heading">
      <div className="page-intro">
        <div>
          <h1 id="studio-heading" className="page-heading">
            {lang === "en" ? "Lock Screen Wallpaper Studio" : "Xưởng Hình Nền Màn Hình Khóa"}
          </h1>
          <p className="section-lead">
            {lang === "en"
              ? "Design exact-size iPhone wallpapers with daily lunar calendar, folk artwork, stickers & countdowns."
              : "Thiết kế hình nền chuẩn kích thước iPhone kết hợp lịch xé giấy dó, tranh dân gian, sticker viết tay & tự động cập nhật mỗi đêm."}
          </p>
        </div>
      </div>

      <div className="studio-layout">
        {/* Live iPhone Lock Screen Preview */}
        <div className="iphone-frame-outer">
          <div className="iphone-shell" aria-label={lang === "en" ? "iPhone Lock Screen preview" : "Xem trước Màn hình khóa iPhone"}>
            <div className="iphone-dynamic-island" aria-hidden="true" />
            <div className="iphone-screen">
              <img
                src={previewImgUrl}
                alt={lang === "en" ? "Generated wallpaper preview" : "Bản xem trước hình nền Màn hình khóa"}
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              {showOverlay && (
                <>
                  <div className="iphone-clock-overlay" aria-hidden="true">
                    14:38
                  </div>
                  <div className="iphone-bottom-icons" aria-hidden="true">
                    <div className="iphone-circle-btn">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M9 2h6v3l-1.5 2v13a1.5 1.5 0 0 1-3 0V7L9 5V2Z" />
                      </svg>
                    </div>
                    <div className="iphone-circle-btn">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 8h3l2-2h6l2 2h3v10H4V8Z" />
                        <circle cx="12" cy="13" r="3" />
                      </svg>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="tag-row" style={{ marginTop: 12, justifyContent: "center" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.82rem" }}>
              <input
                type="checkbox"
                checked={showOverlay}
                onChange={(e) => setShowOverlay(e.target.checked)}
              />
              <span>{t(lang, "previewOverlay")}</span>
            </label>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ marginTop: 10, width: "min(100%, 310px)" }}
            onClick={handleDownloadPng}
            disabled={downloading}
          >
            {downloading ? "..." : t(lang, "downloadPng")}
          </button>
        </div>

        {/* Studio Controls */}
        <div style={{ display: "grid", gap: 16 }}>
          <article className="card" style={{ display: "grid", gap: 14 }}>
            <h2 className="section-title">1. {lang === "en" ? "Template & Theme" : "Mẫu bố cục & Chủ đề màu"}</h2>
            <div className="picker-grid">
              {WALLPAPER_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className="picker-tile"
                  aria-pressed={template === tpl.id}
                  onClick={() => setTemplate(tpl.id)}
                >
                  <span>{lang === "en" ? tpl.nameEn : tpl.nameVi}</span>
                </button>
              ))}
            </div>

            <div className="filters-bar">
              <div className="field-group">
                <label className="field-label" htmlFor="studio-theme">
                  {t(lang, "paletteLabel")}
                </label>
                <select
                  id="studio-theme"
                  className="select"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as WallpaperThemeId)}
                >
                  {WALLPAPER_THEMES.map((th) => (
                    <option key={th.id} value={th.id}>
                      {lang === "en" ? th.nameEn : th.nameVi}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="studio-device">
                  {lang === "en" ? "iPhone Size" : "Kích thước iPhone"}
                </label>
                <select
                  id="studio-device"
                  className="select"
                  value={device}
                  onChange={(e) => setDevice(e.target.value as WallpaperDeviceId)}
                >
                  {WALLPAPER_DEVICES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label} ({d.width}×{d.height})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </article>

          <article className="card" style={{ display: "grid", gap: 12 }}>
            <div className="card-header" style={{ marginBottom: 4 }}>
              <h2 className="section-title">2. {lang === "en" ? "Artwork & Stickers" : "Tranh minh họa & Sticker Màn hình khóa"}</h2>
              <div className="tag-row">
                <label className="btn btn-sm btn-gold" style={{ cursor: "pointer" }}>
                  <span>{lang === "en" ? "Upload photo" : "Tải ảnh riêng"}</span>
                  <input type="file" accept="image/*" className="visually-hidden" onChange={handleUploadPhoto} />
                </label>
                {customPhotoUri && (
                  <button type="button" className="btn btn-sm" onClick={() => setCustomPhotoUri(null)}>
                    {lang === "en" ? "Use folk art" : "Dùng tranh mẫu"}
                  </button>
                )}
              </div>
            </div>

            <div className="picker-grid">
              <button
                type="button"
                className="picker-tile"
                aria-pressed={!customPhotoUri && artChoice === "auto"}
                onClick={() => {
                  setCustomPhotoUri(null);
                  setArtChoice("auto");
                }}
              >
                <span>{lang === "en" ? "Auto by Season" : "Tự động theo mùa"}</span>
              </button>
              {ARTWORKS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  className="picker-tile"
                  aria-pressed={!customPhotoUri && artChoice === art.id}
                  onClick={() => {
                    setCustomPhotoUri(null);
                    setArtChoice(art.id);
                  }}
                >
                  <img src={art.src} alt="" width="46" height="36" style={{ objectFit: "contain" }} />
                  <span style={{ fontSize: "0.72rem" }}>{lang === "en" ? art.titleEn : art.titleVi}</span>
                </button>
              ))}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="studio-greeting">
                {lang === "en" ? "Custom Handwritten Greeting" : "Lời chào / tên riêng dưới đồng hồ"}
              </label>
              <input
                id="studio-greeting"
                className="input"
                type="text"
                maxLength={42}
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                placeholder="VD: An nhiên · Builtbyme"
              />
            </div>

            <div>
              <span className="field-label" style={{ display: "block", marginBottom: 6 }}>
                {lang === "en" ? "Pick up to 3 Lock Screen stickers" : "Chọn tối đa 3 Sticker hiển thị cùng lời chào"} ({selectedStickers.length}/3)
              </span>
              <div className="sticker-grid">
                {STICKERS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className="sticker-btn"
                    aria-pressed={selectedStickers.includes(st.id)}
                    onClick={() => toggleSticker(st.id)}
                  >
                    <StickerSvg id={st.id} size={22} />
                    <span>{lang === "en" ? st.nameEn : st.nameVi}</span>
                  </button>
                ))}
              </div>
            </div>
          </article>

          <article className="card" style={{ display: "grid", gap: 12 }}>
            <h2 className="section-title">3. {lang === "en" ? "Countdown & Custom Content" : "Nội dung động & Đếm ngược"}</h2>
            <div className="filters-bar">
              <div className="field-group">
                <label className="field-label" htmlFor="studio-event">
                  {lang === "en" ? "Link Up Next Event" : "Gắn sự kiện từ Sắp tới / Sổ Giỗ"}
                </label>
                <select
                  id="studio-event"
                  className="select"
                  value={linkedEventId}
                  onChange={(e) => setLinkedEventId(e.target.value)}
                >
                  <option value="">{lang === "en" ? "— Show Lunar Date —" : "— Mặc định hiện ngày Âm lịch —"}</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title} ({ev.day}/{ev.month} {ev.calendarType === "lunar" ? "ÂL" : "DL"})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="studio-custom-cd">
                  {lang === "en" ? "Or custom line" : "Hoặc tự nhập dòng đếm ngược"}
                </label>
                <input
                  id="studio-custom-cd"
                  className="input"
                  type="text"
                  maxLength={42}
                  value={customEventText}
                  onChange={(e) => setCustomEventText(e.target.value)}
                  placeholder="VD: 6 ngày · Sinh nhật ba"
                />
              </div>
            </div>

            {template === "uu-tien" && (
              <div className="field-group">
                <label className="field-label" htmlFor="studio-notes">
                  {lang === "en" ? "Daily priority tasks (1 per line, max 5)" : "Danh sách việc ưu tiên (mỗi dòng 1 việc, tối đa 5)"}
                </label>
                <textarea
                  id="studio-notes"
                  className="textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            )}

            {template === "lien-he" && (
              <div className="filters-bar">
                <div className="field-group">
                  <label className="field-label" htmlFor="studio-ice-name">
                    {lang === "en" ? "Owner name" : "Tên chủ máy"}
                  </label>
                  <input id="studio-ice-name" className="input" type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} />
                </div>
                <div className="field-group">
                  <label className="field-label" htmlFor="studio-ice-phone">
                    {lang === "en" ? "Emergency phone" : "Số điện thoại liên hệ"}
                  </label>
                  <input id="studio-ice-phone" className="input" type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="090x xxx xxx" />
                </div>
              </div>
            )}
          </article>

          {/* Apple Shortcuts Automation Box */}
          <article className="card" style={{ display: "grid", gap: 10 }}>
            <div className="card-header" style={{ marginBottom: 2 }}>
              <h2 className="section-title">{t(lang, "shortcutsHeading")}</h2>
              <button type="button" className="btn btn-sm btn-gold" onClick={handleCopyUrl}>
                {copiedUrl ? t(lang, "copied") : t(lang, "copyShortcutUrl")}
              </button>
            </div>
            <div className="shortcut-url-box">{shortcutsUrl}</div>
            <ol style={{ margin: "4px 0 0 18px", fontSize: "0.86rem", color: "var(--ink-secondary)", display: "grid", gap: 4 }}>
              <li>
                {lang === "en"
                  ? "Open Apple Shortcuts → Automation → + → Time of Day: 00:05 Daily (Run Immediately)."
                  : "Mở ứng dụng Phím tắt (Shortcuts) → Tự động hóa → dấu + → Thời gian trong ngày: 00:05 hằng ngày (Chạy ngay lập tức)."}
              </li>
              <li>
                {lang === "en"
                  ? "Add action 'Get Contents of URL' and paste the link above (returns live PNG in Vietnam UTC+7)."
                  : "Thêm tác vụ “Lấy nội dung của URL” và dán đường dẫn ở trên (tự sinh ảnh PNG mới theo ngày Việt Nam UTC+7)."}
              </li>
              <li>
                {lang === "en"
                  ? "Add action 'Set Wallpaper Photo' → Lock Screen (turn off Show Preview)."
                  : "Thêm tác vụ “Đặt hình nền” → chọn Màn hình khóa (tắt Xem trước)."}
              </li>
            </ol>
            {customPhotoUri && (
              <p className="badge badge-gold">
                {lang === "en"
                  ? "Note: Personal uploaded photos stay on your device; Shortcuts uses the selected folk art."
                  : "Lưu ý: Ảnh riêng tải lên chỉ lưu trên máy bạn để tải PNG thủ công; link Shortcuts sẽ dùng tranh mẫu."}
              </p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
