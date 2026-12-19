import { useEffect, useMemo, useState } from "react";
import { AuspiciousModule } from "./components/AuspiciousModule";
import { CalendarModule } from "./components/CalendarModule";
import { HeaderNav, NAV_ITEMS, type AppTab } from "./components/HeaderNav";
import { HoroscopeFengShuiHub } from "./components/HoroscopeFengShuiHub";
import { ModalDialog } from "./components/ModalDialog";
import { TodayDashboard } from "./components/TodayDashboard";
import { WallpaperStudioModule } from "./components/WallpaperStudioModule";
import { GiaLeModule } from "./components/GiaLeModule";
import { loadCityId, saveCityId } from "./lib/astronomy";
import { loadEvents, saveEvents, type EventItem } from "./lib/events";
import { loadLang, saveLang, t, type Lang } from "./lib/i18n";
import { convertSolar2Lunar, getTodayVietnam, type SolarDate } from "./lib/lunar";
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

function getTabFromHash(): AppTab {
  if (typeof window === "undefined") return "hom-nay";
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (raw === "tu-vi" || raw === "phong-thuy") return "tu-vi-phong-thuy";
  return VALID_TABS.has(raw as AppTab) ? (raw as AppTab) : "hom-nay";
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
    const onHash = () => setActiveTab(getTabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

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
    <div className="app-shell">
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
          <HoroscopeFengShuiHub todaySolar={todaySolar} lang={lang} />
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
        </div>
      </ModalDialog>
    </div>
  );
}

export default App;
