import { useEffect, useMemo, useState } from "react";
import {
  ARTWORKS,
  DONG_HO_ARTWORKS,
  getArtworkMeta,
  getAutoArtworkId,
  getDailyDongHoArtworkId,
  getDailyProvinceArtworkId,
  MUA_VIET_ARTWORKS,
  PROVINCE_ARTWORKS,
  type VietnamRegion,
} from "../data/artworks";
import { normalizeVietnameseName } from "../lib/numerology";
import { STICKERS } from "../data/stickers";
import { getDayDetails } from "../lib/almanac";
import { resolveEventOccurrence, type EventItem } from "../lib/events";
import { t, type Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import { resizeImageFileToDataUrl, type StoredPhoto } from "../lib/photoDb";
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
  customBackgrounds?: StoredPhoto[];
  onUploadBackground?: (file: File) => Promise<StoredPhoto | null>;
  onDeleteBackground?: (id: string) => Promise<void>;
  activeAppBgId?: string | null;
  onApplyAppBackground?: (id: string | null) => void;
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
  customBackgrounds = [],
  onUploadBackground,
  onDeleteBackground,
  activeAppBgId = null,
  onApplyAppBackground,
}: WallpaperStudioModuleProps) {
  const details = useMemo(
    () => getDayDetails(selectedDate.day, selectedDate.month, selectedDate.year),
    [selectedDate]
  );

  const [template, setTemplate] = useState<WallpaperTemplateId>("lich-xe");
  const [device, setDevice] = useState<WallpaperDeviceId>("16");
  const [theme, setTheme] = useState<WallpaperThemeId>("giay-do");
  const [artChoice, setArtChoice] = useState<string>(initialArtId);
  const [artFilter, setArtFilter] = useState<"all" | "dong-ho" | "tinh-thanh" | "mua-viet">("dong-ho");
  const [regionFilter, setRegionFilter] = useState<"all" | VietnamRegion>("all");
  const [artSearch, setArtSearch] = useState<string>("");
  const [customPhotoUri, setCustomPhotoUri] = useState<string | null>(null);
  const [selectedBgId, setSelectedBgId] = useState<string | null>(null);
  const [bgDimPercent, setBgDimPercent] = useState<number>(34);
  const [photoCardStyle, setPhotoCardStyle] = useState<"light-glass" | "dark-glass">("light-glass");
  const [hideArtOnBgPhoto, setHideArtOnBgPhoto] = useState<boolean>(true);
  const [bgError, setBgError] = useState<string | null>(null);
  const [bgUploading, setBgUploading] = useState<boolean>(false);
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
      : artChoice === "dong-ho"
        ? getDailyDongHoArtworkId(details.jd)
        : artChoice === "tinh-thanh"
          ? getDailyProvinceArtworkId(details.jd)
          : artChoice;

  const activeArtMeta = useMemo(() => getArtworkMeta(effectiveArtId), [effectiveArtId]);
  const visibleArtworks = useMemo(() => {
    const base =
      artFilter === "dong-ho"
        ? DONG_HO_ARTWORKS
        : artFilter === "tinh-thanh"
          ? PROVINCE_ARTWORKS.filter((p) => regionFilter === "all" || p.region === regionFilter)
          : artFilter === "mua-viet"
            ? MUA_VIET_ARTWORKS
            : ARTWORKS;
    const q = normalizeVietnameseName(artSearch);
    if (!q) return base;
    return base.filter((a) => {
      const hay = normalizeVietnameseName(`${a.titleVi} ${a.titleEn} ${a.meaningVi} ${a.seasonNoteVi}`);
      return hay.includes(q);
    });
  }, [artFilter, regionFilter, artSearch]);

  const applyDongHoPack = () => {
    setTheme("dong-ho");
    setArtFilter("dong-ho");
    setArtSearch("");
    setCustomPhotoUri(null);
    setSelectedBgId(null);
    if (!artChoice.startsWith("dh-") && artChoice !== "dong-ho") {
      setArtChoice("dh-dam-cuoi-chuot");
    }
    if (greeting === "Bình an mỗi ngày") {
      setGreeting("Phúc Lộc An Khang");
    }
  };

  const applyProvincePack = () => {
    setTheme("giay-do");
    setArtFilter("tinh-thanh");
    setRegionFilter("all");
    setArtSearch("");
    setCustomPhotoUri(null);
    setSelectedBgId(null);
    if (!artChoice.startsWith("vn-") && artChoice !== "tinh-thanh") {
      setArtChoice("vn-ha-noi");
    }
    if (greeting === "Phúc Lộc An Khang" || greeting === "Bình an mỗi ngày") {
      setGreeting("Non Sông Gấm Vóc");
    }
  };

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

  const activeBgPhoto = useMemo(
    () => (selectedBgId ? customBackgrounds.find((b) => b.id === selectedBgId) ?? null : null),
    [customBackgrounds, selectedBgId]
  );

  const isDarkPreview =
    Boolean(activeBgPhoto) || theme === "son-son" || theme === "dem-trang";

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
        {
          artDataUri,
          bgPhotoDataUri: activeBgPhoto?.dataUrl,
          bgDimOpacity: bgDimPercent / 100,
          hideArtOnBgPhoto,
          photoCardStyle,
        }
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
      activeBgPhoto,
      bgDimPercent,
      hideArtOnBgPhoto,
      photoCardStyle,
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
      setBgError(null);
    } catch (err) {
      setBgError(err instanceof Error ? err.message : "Không thể tải ảnh lên.");
    }
    e.target.value = "";
  };

  const handleUploadBgPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadBackground) return;
    setBgError(null);
    setBgUploading(true);
    try {
      const saved = await onUploadBackground(file);
      if (saved) {
        setSelectedBgId(saved.id);
      }
    } catch (err) {
      setBgError(err instanceof Error ? err.message : "Không thể xử lý ảnh nền.");
    } finally {
      setBgUploading(false);
      e.target.value = "";
    }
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
          <div className={`iphone-shell ${isDarkPreview ? "is-dark-preview" : "is-warm-preview"}`} aria-label={lang === "en" ? "iPhone Lock Screen preview" : "Xem trước Màn hình khóa iPhone"}>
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
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8.5 3.5h7" />
                        <path d="M8.5 5.6h7l-1.45 3.4h-4.1L8.5 5.6Z" />
                        <rect x="10.05" y="9" width="3.9" height="11.2" rx="1.6" />
                        <circle cx="12" cy="13.2" r="0.85" fill="currentColor" stroke="none" />
                      </svg>
                    </div>
                    <div className="iphone-circle-btn">
                      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4.2 9A2.1 2.1 0 0 1 6.3 6.9h2.05l1.15-1.6a1.2 1.2 0 0 1 1-.5h3a1.2 1.2 0 0 1 1 .5l1.15 1.6h2.05A2.1 2.1 0 0 1 19.8 9v8a2.1 2.1 0 0 1-2.1 2.1H6.3A2.1 2.1 0 0 1 4.2 17V9Z" />
                        <circle cx="12" cy="12.8" r="3" />
                        <circle cx="16.8" cy="9.4" r="0.7" fill="currentColor" stroke="none" />
                      </svg>
                    </div>
                  </div>
                  <div className="iphone-home-bar" aria-hidden="true" />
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
            <div className="card-header" style={{ marginBottom: 2 }}>
              <h2 className="section-title">
                {lang === "en"
                  ? "Full-screen Photo / Camera Background"
                  : "Ảnh nền bằng ảnh chụp / thư viện của bạn (Toàn màn hình)"}
              </h2>
              {selectedBgId && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setSelectedBgId(null)}
                >
                  {lang === "en" ? "Use theme color" : "Dùng nền màu chủ đề"}
                </button>
              )}
            </div>

            <div className="tag-row">
              <label className="btn btn-sm btn-primary" style={{ cursor: "pointer" }}>
                <span>
                  {bgUploading
                    ? "..."
                    : lang === "en"
                      ? "Take photo (Camera)"
                      : "Chụp ảnh làm nền"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="visually-hidden"
                  onChange={handleUploadBgPhoto}
                  disabled={bgUploading}
                />
              </label>
              <label className="btn btn-sm btn-gold" style={{ cursor: "pointer" }}>
                <span>{lang === "en" ? "Choose from gallery" : "Chọn ảnh từ thư viện"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={handleUploadBgPhoto}
                  disabled={bgUploading}
                />
              </label>
              {activeBgPhoto && onApplyAppBackground && (
                <button
                  type="button"
                  className={`btn btn-sm ${activeAppBgId === activeBgPhoto.id ? "btn-gold" : ""}`}
                  onClick={() => onApplyAppBackground(activeBgPhoto.id)}
                >
                  {activeAppBgId === activeBgPhoto.id
                    ? lang === "en"
                      ? "Active on App"
                      : "Đang làm nền Ứng dụng"
                    : lang === "en"
                      ? "Set as App background"
                      : "Gắn ảnh vào nền Ứng dụng"}
                </button>
              )}
            </div>

            {bgError && (
              <p role="alert" className="badge badge-danger" style={{ width: "fit-content" }}>
                {bgError}
              </p>
            )}

            {customBackgrounds.length > 0 && (
              <div className="bg-gallery-grid" aria-label={lang === "en" ? "Saved backgrounds" : "Ảnh nền đã lưu trên máy"}>
                {customBackgrounds.map((bg) => {
                  const isSelected = selectedBgId === bg.id;
                  return (
                    <div key={bg.id} className={`bg-thumb-card ${isSelected ? "is-selected" : ""}`}>
                      <button
                        type="button"
                        className="bg-thumb-select"
                        aria-pressed={isSelected}
                        aria-label={bg.caption || (lang === "en" ? "Select background photo" : "Chọn ảnh nền")}
                        onClick={() => setSelectedBgId(bg.id)}
                      >
                        <img src={bg.dataUrl} alt={bg.caption || "Ảnh nền cá nhân"} className="bg-thumb-img" />
                      </button>
                      {onDeleteBackground && (
                        <button
                          type="button"
                          className="photo-remove-btn"
                          aria-label={lang === "en" ? "Delete saved photo" : "Xóa ảnh nền này"}
                          onClick={() => {
                            if (selectedBgId === bg.id) setSelectedBgId(null);
                            void onDeleteBackground(bg.id);
                          }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeBgPhoto && (
              <div className="filters-bar" style={{ paddingTop: 4 }}>
                <div className="field-group">
                  <label className="field-label" htmlFor="studio-bg-dim">
                    {lang === "en" ? "Background dim" : "Độ dịu nền tối"}: {bgDimPercent}%
                  </label>
                  <input
                    id="studio-bg-dim"
                    type="range"
                    min={10}
                    max={75}
                    step={1}
                    value={bgDimPercent}
                    onChange={(e) => setBgDimPercent(Number(e.target.value))}
                  />
                </div>
                <div className="field-group">
                  <span className="field-label">
                    {lang === "en" ? "Calendar card style" : "Kiểu thẻ lịch kính mờ"}
                  </span>
                  <div className="tag-row">
                    <button
                      type="button"
                      className={`btn btn-sm ${photoCardStyle === "light-glass" ? "btn-primary" : ""}`}
                      aria-pressed={photoCardStyle === "light-glass"}
                      onClick={() => setPhotoCardStyle("light-glass")}
                    >
                      {lang === "en" ? "Light Glass" : "Kính sáng"}
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${photoCardStyle === "dark-glass" ? "btn-primary" : ""}`}
                      aria-pressed={photoCardStyle === "dark-glass"}
                      onClick={() => setPhotoCardStyle("dark-glass")}
                    >
                      {lang === "en" ? "Dark Glass" : "Kính tối"}
                    </button>
                  </div>
                </div>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.84rem" }}>
                  <input
                    type="checkbox"
                    checked={hideArtOnBgPhoto}
                    onChange={(e) => setHideArtOnBgPhoto(e.target.checked)}
                  />
                  <span>{lang === "en" ? "Hide center folk art" : "Ẩn tranh minh họa ở giữa"}</span>
                </label>
              </div>
            )}

            <p style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
              {t(lang, "appBgPrivacyNote")}
            </p>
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

            <div className="dongho-banner">
              <div>
                <strong style={{ color: "var(--crimson-700)", fontSize: "0.9rem" }}>
                  {lang === "en"
                    ? "40 Đông Hồ Prints & 64 Heritage Provinces"
                    : "Bộ 40 Tranh Đông Hồ & 64 Tỉnh Thành Việt Nam Cũ"}
                </strong>
                <div style={{ fontSize: "0.78rem", color: "var(--ink-secondary)" }}>
                  {lang === "en"
                    ? "Includes historical Hà Tây (2004–2008), cinnabar-gold Giấy Điệp border, and daily auto-rotation."
                    : "Bao gồm Hà Tây cũ (giai đoạn 2004–2008), khung Giấy Điệp son vàng & tự động đổi tranh mỗi ngày."}
                </div>
              </div>
              <div className="tag-row">
                <button type="button" className="btn btn-sm btn-primary" onClick={applyDongHoPack}>
                  {lang === "en" ? "40 Đông Hồ Pack" : "Bộ 40 Tranh Đông Hồ"}
                </button>
                <button type="button" className="btn btn-sm btn-gold" onClick={applyProvincePack}>
                  {lang === "en" ? "64 Provinces Pack" : "Bộ 64 Tỉnh Thành Cũ"}
                </button>
              </div>
            </div>

            <div className="subtabs" role="tablist" aria-label={lang === "en" ? "Artwork collections" : "Bộ sưu tập tranh"} style={{ marginBottom: 6 }}>
              <button
                type="button"
                role="tab"
                aria-selected={artFilter === "dong-ho"}
                className="subtab-btn"
                onClick={() => setArtFilter("dong-ho")}
              >
                {lang === "en" ? `Đông Hồ (${DONG_HO_ARTWORKS.length})` : `Tranh Đông Hồ (${DONG_HO_ARTWORKS.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={artFilter === "tinh-thanh"}
                className="subtab-btn"
                onClick={() => setArtFilter("tinh-thanh")}
              >
                {lang === "en" ? `64 Provinces (${PROVINCE_ARTWORKS.length})` : `64 Tỉnh Thành Cũ (${PROVINCE_ARTWORKS.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={artFilter === "mua-viet"}
                className="subtab-btn"
                onClick={() => setArtFilter("mua-viet")}
              >
                {lang === "en" ? `Heritage (${MUA_VIET_ARTWORKS.length})` : `Cảnh Sắc Việt (${MUA_VIET_ARTWORKS.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={artFilter === "all"}
                className="subtab-btn"
                onClick={() => setArtFilter("all")}
              >
                {lang === "en" ? `All (${ARTWORKS.length})` : `Tất cả (${ARTWORKS.length})`}
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ flex: "1 1 200px" }}>
                <label className="visually-hidden" htmlFor="studio-art-search">
                  {lang === "en" ? "Search paintings or provinces" : "Tìm tranh Đông Hồ hoặc tỉnh thành"}
                </label>
                <input
                  id="studio-art-search"
                  className="input"
                  type="search"
                  style={{ minBlockSize: 36, fontSize: "0.84rem" }}
                  value={artSearch}
                  onChange={(e) => setArtSearch(e.target.value)}
                  placeholder={
                    lang === "en"
                      ? "Search e.g. Ha Tay, Hue, Carp..."
                      : "Tìm nhanh: Hà Tây, Huế, Cá chép, Đám cưới..."
                  }
                />
              </div>
              <span aria-live="polite" style={{ fontSize: "0.78rem", color: "var(--ink-muted)", fontWeight: 600 }}>
                {lang === "en" ? `${visibleArtworks.length} items` : `${visibleArtworks.length} tranh`}
              </span>
            </div>

            {artFilter === "tinh-thanh" && (
              <div className="region-pill-row" role="group" aria-label={lang === "en" ? "Region filter" : "Lọc theo miền"}>
                {(
                  [
                    ["all", lang === "en" ? "All (64)" : "Tất cả (64)"],
                    ["bac", lang === "en" ? "North (26)" : "Miền Bắc (26)"],
                    ["trung", lang === "en" ? "Central (19)" : "Miền Trung & TN (19)"],
                    ["nam", lang === "en" ? "South (19)" : "Miền Nam (19)"],
                  ] as const
                ).map(([reg, label]) => (
                  <button
                    key={reg}
                    type="button"
                    className={`btn btn-sm ${regionFilter === reg ? "btn-primary" : ""}`}
                    aria-pressed={regionFilter === reg}
                    onClick={() => setRegionFilter(reg)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <div className="tag-row">
              <button
                type="button"
                className={`btn btn-sm ${!customPhotoUri && artChoice === "auto" ? "btn-primary" : ""}`}
                aria-pressed={!customPhotoUri && artChoice === "auto"}
                onClick={() => {
                  setCustomPhotoUri(null);
                  setArtChoice("auto");
                }}
              >
                {lang === "en" ? "Auto by Season" : "Tự động theo mùa"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${!customPhotoUri && artChoice === "dong-ho" ? "btn-primary" : ""}`}
                aria-pressed={!customPhotoUri && artChoice === "dong-ho"}
                onClick={() => {
                  setCustomPhotoUri(null);
                  setArtChoice("dong-ho");
                }}
              >
                {lang === "en" ? "40 Đông Hồ daily" : "40 Đông Hồ đổi mỗi ngày"}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${!customPhotoUri && artChoice === "tinh-thanh" ? "btn-primary" : ""}`}
                aria-pressed={!customPhotoUri && artChoice === "tinh-thanh"}
                onClick={() => {
                  setCustomPhotoUri(null);
                  setArtChoice("tinh-thanh");
                }}
              >
                {lang === "en" ? "64 Provinces daily" : "64 Tỉnh thành đổi mỗi ngày"}
              </button>
            </div>

            <div className="artwork-picker-scroll">
              <div className="picker-grid">
                {visibleArtworks.map((art) => (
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
                    <img
                      src={art.src}
                      alt=""
                      width="62"
                      height="44"
                      loading="lazy"
                      decoding="async"
                      style={{ objectFit: "contain" }}
                    />
                    <span style={{ fontSize: "0.71rem" }}>{lang === "en" ? art.titleEn : art.titleVi}</span>
                  </button>
                ))}
              </div>
              {visibleArtworks.length === 0 && (
                <p style={{ textAlign: "center", padding: 16, fontSize: "0.84rem", color: "var(--ink-muted)" }}>
                  {lang === "en" ? "No matching paintings found." : "Không tìm thấy bức tranh phù hợp."}
                </p>
              )}
            </div>

            {!customPhotoUri && (
              <p className="artwork-meaning-note">
                <strong>{lang === "en" ? activeArtMeta.titleEn : activeArtMeta.titleVi}:</strong>{" "}
                {lang === "en" ? activeArtMeta.meaningEn : activeArtMeta.meaningVi}
              </p>
            )}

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
            {(customPhotoUri || activeBgPhoto) && (
              <p className="badge badge-gold">
                {lang === "en"
                  ? "Note: Personal photos stay on your device for manual PNG download; Shortcuts uses the selected theme & folk art."
                  : "Lưu ý: Ảnh chụp / ảnh riêng chỉ lưu trên máy bạn để tải PNG thủ công; link Shortcuts sẽ dùng màu chủ đề & tranh mẫu."}
              </p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
