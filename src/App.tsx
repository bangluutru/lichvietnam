import { useEffect, useMemo, useState } from "react";
import { AuspiciousModule } from "./components/AuspiciousModule";
import { CalendarModule } from "./components/CalendarModule";
import { HeaderNav, NAV_ITEMS, type AppTab } from "./components/HeaderNav";
import { HoroscopeFengShuiHub, type HoroscopeHubSub } from "./components/HoroscopeFengShuiHub";
import { ModalDialog } from "./components/ModalDialog";
import { TodayDashboard } from "./components/TodayDashboard";
import { WallpaperStudioModule } from "./components/WallpaperStudioModule";
import { GiaLeModule } from "./components/GiaLeModule";
import { loadCityId, saveCityId } from "./lib/astronomy";
import { loadEvents, saveEvents, type EventItem } from "./lib/events";
import { loadLang, saveLang, t, type Lang } from "./lib/i18n";
import { convertSolar2Lunar, getTodayVietnam, type SolarDate } from "./lib/lunar";
import {
  addCustomBackground,
  deleteCustomBackground,
  listCustomBackgrounds,
  resizeImageFileToDataUrl,
  type StoredPhoto,
} from "./lib/photoDb";
import { loadWidgetState, saveWidgetState, type WidgetState } from "./lib/widgets";

type UiTheme = "giay-do" | "son-son" | "thuy-mac" | "pastel" | "dark-academia";
type ColorSchemePref = "system" | "light" | "dark";

const VALID_TABS = new Set<AppTab>(NAV_ITEMS.map((i) => i.id));

const UI_THEMES: readonly { id: UiTheme; labelVi: string; labelEn: string }[] = [
  { id: "giay-do", labelVi: "Giấy Dó Cổ Điển", labelEn: "Classic Do Paper" },
  { id: "son-son", labelVi: "Sơn Son Thếp Vàng", labelEn: "Vermilion & Gold" },
  { id: "thuy-mac", labelVi: "Thủy Mặc Tối Giản", labelEn: "Ink Wash Minimal" },
  { id: "pastel", labelVi: "Soft Pastel Cozy", labelEn: "Soft Pastel Cozy" },
  { id: "dark-academia", labelVi: "Đêm Trăng / Dark Academia", labelEn: "Dark Academia" },
];

const APP_BG_STORAGE_KEY = "lichvietnam_app_bg_v1";
const APP_BG_DIM_STORAGE_KEY = "lichvietnam_app_bg_dim_v1";

function getTabFromHash(): AppTab {
  if (typeof window === "undefined") return "hom-nay";
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (raw === "tu-vi" || raw === "phong-thuy" || raw === "than-so-hoc") return "tu-vi-phong-thuy";
  return VALID_TABS.has(raw as AppTab) ? (raw as AppTab) : "hom-nay";
}

function getAstroSubFromHash(): HoroscopeHubSub {
  if (typeof window === "undefined") return "tu-vi";
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (raw === "than-so-hoc") return "than-so-hoc";
  if (raw === "phong-thuy") return "phong-thuy";
  return "tu-vi";
}

function loadAppBgId(): string | null {
  try {
    return window.localStorage.getItem(APP_BG_STORAGE_KEY);
  } catch {
    return null;
  }
}

function loadAppBgDim(): number {
  try {
    const raw = Number(window.localStorage.getItem(APP_BG_DIM_STORAGE_KEY));
    if (Number.isFinite(raw) && raw >= 40 && raw <= 92) return raw;
  } catch {
    // ignore
  }
  return 78;
}

function loadTheme(): UiTheme {
  try {
    const raw = window.localStorage.getItem("lichvietnam_theme_v1") as UiTheme | null;
    if (raw && UI_THEMES.some((x) => x.id === raw)) return raw;
  } catch {
    // ignore
  }
  return "giay-do";
}

function loadScheme(): ColorSchemePref {
  try {
    const raw = window.localStorage.getItem("lichvietnam_scheme_v1");
    if (raw === "light" || raw === "dark") return raw;
  } catch {
    // ignore
  }
  return "system";
}

export function App() {
  const todaySolar = useMemo(() => getTodayVietnam(), []);
  const todayLunar = useMemo(
    () => convertSolar2Lunar(todaySolar.day, todaySolar.month, todaySolar.year, 7),
    [todaySolar]
  );

  const [activeTab, setActiveTab] = useState<AppTab>(() => getTabFromHash());
  const [selectedDate, setSelectedDate] = useState<SolarDate>(todaySolar);
  const [events, setEvents] = useState<EventItem[]>(() => loadEvents());
  const [widgets, setWidgets] = useState<WidgetState>(() => loadWidgetState());
  const [cityId, setCityId] = useState<string>(() => loadCityId());
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => loadTheme());
  const [colorScheme, setColorScheme] = useState<ColorSchemePref>(() => loadScheme());
  const [selectedArtId, setSelectedArtId] = useState<string>("auto");
  const [themeDialogOpen, setThemeDialogOpen] = useState(false);
  const [giaLeInitialSub, setGiaLeInitialSub] = useState<"vankhan" | "sukien">("vankhan");
  const [astroInitialSub, setAstroInitialSub] = useState<HoroscopeHubSub>(() => getAstroSubFromHash());
  const [customBackgrounds, setCustomBackgrounds] = useState<StoredPhoto[]>([]);
  const [activeAppBgId, setActiveAppBgId] = useState<string | null>(() => loadAppBgId());
  const [appBgDim, setAppBgDim] = useState<number>(() => loadAppBgDim());
  const [appBgError, setAppBgError] = useState<string | null>(null);
  const [appBgBusy, setAppBgBusy] = useState(false);

  useEffect(() => {
    let active = true;
    listCustomBackgrounds().then((list) => {
      if (active) setCustomBackgrounds(list);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (activeAppBgId) {
        window.localStorage.setItem(APP_BG_STORAGE_KEY, activeAppBgId);
      } else {
        window.localStorage.removeItem(APP_BG_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [activeAppBgId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(APP_BG_DIM_STORAGE_KEY, String(appBgDim));
    } catch {
      // ignore
    }
  }, [appBgDim]);

  useEffect(() => {
    const item = NAV_ITEMS.find((i) => i.id === activeTab);
    if (item) {
      document.title = lang === "en" ? item.titleEn : item.titleVi;
    }
    if (typeof window !== "undefined") {
      const targetHash = `#${activeTab}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    }
  }, [activeTab, lang]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", uiTheme);
    try {
      window.localStorage.setItem("lichvietnam_theme_v1", uiTheme);
    } catch {
      // ignore
    }
  }, [uiTheme]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", colorScheme === "system" ? "light dark" : colorScheme);
    }
    try {
      if (colorScheme === "system") {
        window.localStorage.removeItem("lichvietnam_scheme_v1");
      } else {
        window.localStorage.setItem("lichvietnam_scheme_v1", colorScheme);
      }
    } catch {
      // ignore
    }
  }, [colorScheme]);

  useEffect(() => {
    const onHash = () => {
      setActiveTab(getTabFromHash());
      const raw = window.location.hash.replace(/^#\/?/, "");
      if (raw === "than-so-hoc" || raw === "phong-thuy" || raw === "tu-vi") {
        setAstroInitialSub(raw);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const handleUploadBackground = async (file: File): Promise<StoredPhoto | null> => {
    const dataUrl = await resizeImageFileToDataUrl(file, 1440, 0.84);
    const item: StoredPhoto = {
      id: `bg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      caption: file.name.slice(0, 32) || "Ảnh nền cá nhân",
      createdAt: Date.now(),
    };
    await addCustomBackground(item);
    const refreshed = await listCustomBackgrounds();
    setCustomBackgrounds(refreshed);
    return item;
  };

  const handleDeleteBackground = async (id: string): Promise<void> => {
    await deleteCustomBackground(id);
    const refreshed = await listCustomBackgrounds();
    setCustomBackgrounds(refreshed);
    if (activeAppBgId === id) {
      setActiveAppBgId(null);
    }
  };

  const handleThemeBgInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAppBgError(null);
    setAppBgBusy(true);
    try {
      const saved = await handleUploadBackground(file);
      if (saved) setActiveAppBgId(saved.id);
    } catch (err) {
      setAppBgError(err instanceof Error ? err.message : "Không thể xử lý ảnh nền.");
    } finally {
      setAppBgBusy(false);
      e.target.value = "";
    }
  };

  const activeAppBg = useMemo(
    () => (activeAppBgId ? customBackgrounds.find((b) => b.id === activeAppBgId) ?? null : null),
    [customBackgrounds, activeAppBgId]
  );

  const shellStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!activeAppBg) return undefined;
    const isDarkTheme =
      colorScheme === "dark" ||
      (colorScheme === "system" &&
        (uiTheme === "dark-academia" || uiTheme === "son-son"));
    const alpha = (appBgDim / 100).toFixed(2);
    const veil = isDarkTheme ? `rgb(18 16 14 / ${alpha})` : `rgb(250 245 234 / ${alpha})`;
    return {
      backgroundImage: `linear-gradient(${veil}, ${veil}), url("${activeAppBg.dataUrl}")`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
    };
  }, [activeAppBg, appBgDim, colorScheme, uiTheme]);

  const handleEventsChange = (next: EventItem[]) => {
    setEvents(next);
    saveEvents(next);
  };

  const handleWidgetsChange = (next: WidgetState) => {
    setWidgets(next);
    saveWidgetState(next);
  };

  const handleCityChange = (id: string) => {
    setCityId(id);
    saveCityId(id);
  };

  const handleToggleLang = () => {
    const next: Lang = lang === "vi" ? "en" : "vi";
    setLang(next);
    saveLang(next);
  };

  return (
    <div className={`app-shell${activeAppBg ? " has-custom-bg" : ""}`} style={shellStyle}>
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        todaySolar={todaySolar}
        todayLunar={todayLunar}
        onJumpToday={() => {
          setSelectedDate(todaySolar);
          setActiveTab("hom-nay");
        }}
        lang={lang}
        onToggleLang={handleToggleLang}
        onOpenThemeDialog={() => setThemeDialogOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="container main-content">
        {activeTab === "hom-nay" && (
          <TodayDashboard
            selectedDate={selectedDate}
            todaySolar={todaySolar}
            onSelectDate={setSelectedDate}
            events={events}
            onReplaceEvents={handleEventsChange}
            widgets={widgets}
            onChangeWidgets={handleWidgetsChange}
            cityId={cityId}
            onChangeCity={handleCityChange}
            lang={lang}
            theme={uiTheme}
            selectedArtId={selectedArtId}
            onChangeArt={setSelectedArtId}
            onOpenStudio={() => setActiveTab("hinh-nen")}
            onOpenEvents={() => {
              setGiaLeInitialSub("sukien");
              setActiveTab("gia-le");
            }}
            bgPhotoUrl={activeAppBg?.dataUrl}
          />
        )}

        {activeTab === "lich" && (
          <CalendarModule
            selectedDate={selectedDate}
            todaySolar={todaySolar}
            onSelectDate={setSelectedDate}
            events={events}
            cityId={cityId}
            lang={lang}
            selectedArtId={selectedArtId}
            onChangeArt={setSelectedArtId}
            onOpenStudio={() => setActiveTab("hinh-nen")}
          />
        )}

        {activeTab === "hinh-nen" && (
          <WallpaperStudioModule
            selectedDate={selectedDate}
            todaySolar={todaySolar}
            events={events}
            lang={lang}
            initialArtId={selectedArtId}
            customBackgrounds={customBackgrounds}
            onUploadBackground={handleUploadBackground}
            onDeleteBackground={handleDeleteBackground}
            activeAppBgId={activeAppBgId}
            onApplyAppBackground={setActiveAppBgId}
          />
        )}

        {activeTab === "ngay-tot" && (
          <AuspiciousModule
            todaySolar={todaySolar}
            onSelectDateInCalendar={(date) => {
              setSelectedDate(date);
              setActiveTab("lich");
            }}
          />
        )}

        {activeTab === "tu-vi-phong-thuy" && (
          <HoroscopeFengShuiHub
            todaySolar={todaySolar}
            lang={lang}
            initialSub={astroInitialSub}
          />
        )}

        {activeTab === "gia-le" && (
          <GiaLeModule
            todaySolar={todaySolar}
            todayLunar={todayLunar}
            events={events}
            onChangeEvents={handleEventsChange}
            lang={lang}
            initialSubTab={giaLeInitialSub}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{t(lang, "brandName")}</strong> — {t(lang, "footerLine1")}
          </div>
          <div>{t(lang, "footerLine2")}</div>
        </div>
      </footer>

      <ModalDialog
        open={themeDialogOpen}
        onClose={() => setThemeDialogOpen(false)}
        title={t(lang, "themeTitle")}
      >
        <div style={{ display: "grid", gap: 14 }}>
          <div className="field-group">
            <span className="field-label">{t(lang, "colorSchemeLabel")}</span>
            <div className="tag-row">
              {(
                [
                  ["system", t(lang, "schemeSystem")],
                  ["light", t(lang, "schemeLight")],
                  ["dark", t(lang, "schemeDark")],
                ] as [ColorSchemePref, string][]
              ).map(([pref, label]) => (
                <button
                  key={pref}
                  type="button"
                  className={`btn btn-sm ${colorScheme === pref ? "btn-primary" : ""}`}
                  aria-pressed={colorScheme === pref}
                  onClick={() => setColorScheme(pref)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">{t(lang, "paletteLabel")}</span>
            <div className="picker-grid">
              {UI_THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  className="picker-tile"
                  aria-pressed={uiTheme === th.id}
                  onClick={() => setUiTheme(th.id)}
                >
                  {lang === "en" ? th.labelEn : th.labelVi}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">{t(lang, "languageLabel")}</span>
            <div className="tag-row">
              <button
                type="button"
                className={`btn btn-sm ${lang === "vi" ? "btn-primary" : ""}`}
                onClick={() => { setLang("vi"); saveLang("vi"); }}
              >
                Tiếng Việt
              </button>
              <button
                type="button"
                className={`btn btn-sm ${lang === "en" ? "btn-primary" : ""}`}
                onClick={() => { setLang("en"); saveLang("en"); }}
              >
                English
              </button>
            </div>
          </div>

          <div className="field-group" style={{ paddingTop: 10, borderTop: "1px solid var(--border-warm)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span className="field-label">{t(lang, "appBgTitle")}</span>
              {activeAppBgId && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setActiveAppBgId(null)}
                >
                  {t(lang, "appBgReset")}
                </button>
              )}
            </div>
            <div className="tag-row">
              <label className="btn btn-sm btn-primary" style={{ cursor: "pointer" }}>
                <span>{appBgBusy ? "..." : t(lang, "appBgTakePhoto")}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="visually-hidden"
                  onChange={handleThemeBgInput}
                  disabled={appBgBusy}
                />
              </label>
              <label className="btn btn-sm btn-gold" style={{ cursor: "pointer" }}>
                <span>{t(lang, "appBgUploadPhoto")}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={handleThemeBgInput}
                  disabled={appBgBusy}
                />
              </label>
            </div>
            {appBgError && (
              <p role="alert" className="badge badge-danger" style={{ width: "fit-content" }}>
                {appBgError}
              </p>
            )}
            {customBackgrounds.length > 0 && (
              <div className="bg-gallery-grid">
                {customBackgrounds.map((bg) => (
                  <div
                    key={bg.id}
                    className={`bg-thumb-card ${activeAppBgId === bg.id ? "is-selected" : ""}`}
                  >
                    <button
                      type="button"
                      className="bg-thumb-select"
                      aria-pressed={activeAppBgId === bg.id}
                      aria-label={bg.caption || "Chọn ảnh nền ứng dụng"}
                      onClick={() => setActiveAppBgId(bg.id)}
                    >
                      <img src={bg.dataUrl} alt={bg.caption || "Ảnh nền"} className="bg-thumb-img" />
                    </button>
                    <button
                      type="button"
                      className="photo-remove-btn"
                      aria-label={lang === "en" ? "Delete background" : "Xóa ảnh nền"}
                      onClick={() => void handleDeleteBackground(bg.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {activeAppBg && (
              <div className="field-group" style={{ marginTop: 4 }}>
                <label className="field-label" htmlFor="app-bg-dim-range">
                  {t(lang, "appBgOverlayLabel")}: {appBgDim}%
                </label>
                <input
                  id="app-bg-dim-range"
                  type="range"
                  min={40}
                  max={92}
                  step={1}
                  value={appBgDim}
                  onChange={(e) => setAppBgDim(Number(e.target.value))}
                />
              </div>
            )}
            <p style={{ fontSize: "0.76rem", color: "var(--ink-muted)" }}>
              {t(lang, "appBgPrivacyNote")}
            </p>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}

export default App;
