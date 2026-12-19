import { t, type Lang } from "../lib/i18n";
import type { LunarDate, SolarDate } from "../lib/lunar";

export type AppTab =
  | "hom-nay"
  | "lich"
  | "hinh-nen"
  | "ngay-tot"
  | "tu-vi-phong-thuy"
  | "gia-le";

export interface NavDef {
  id: AppTab;
  labelKey: "navHome" | "navCalendar" | "navStudio" | "navAuspicious" | "navAstro" | "navGiaLe";
  titleVi: string;
  titleEn: string;
  icon: React.ReactNode;
}

export const NAV_ITEMS: readonly NavDef[] = [
  {
    id: "hom-nay",
    labelKey: "navHome",
    titleVi: "Hôm Nay | Lịch Việt Nam",
    titleEn: "Today | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "lich",
    labelKey: "navCalendar",
    titleVi: "Lịch Vạn Niên | Lịch Việt Nam",
    titleEn: "Calendar | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "hinh-nen",
    labelKey: "navStudio",
    titleVi: "Xưởng Hình Nền | Lịch Việt Nam",
    titleEn: "Wallpaper Studio | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="6" y="2.5" width="12" height="19" rx="2.8" />
        <path d="M10 18.5h4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "ngay-tot",
    labelKey: "navAuspicious",
    titleVi: "Xem Ngày Tốt | Lịch Việt Nam",
    titleEn: "Auspicious Days | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M12 3l2.4 5 5.6.8-4 4 .9 5.5L12 15.6 7.1 18.3l.9-5.5-4-4 5.6-.8L12 3Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "tu-vi-phong-thuy",
    labelKey: "navAstro",
    titleVi: "Tử Vi & Phong Thủy | Lịch Việt Nam",
    titleEn: "Horoscope & Feng Shui | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M15.5 8.5l-2 5-5 2 2-5 5-2Z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "gia-le",
    labelKey: "navGiaLe",
    titleVi: "Gia Lễ & Sự Kiện | Lịch Việt Nam",
    titleEn: "Events & Prayers | Lịch Việt Nam",
    icon: (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M12 4c2.5 2.5 2.5 5.5 0 8-2.5-2.5-2.5-5.5 0-8ZM7 20h10M10 12h4v8h-4v-8Z" strokeLinejoin="round" />
      </svg>
    ),
  },
];

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  todaySolar: SolarDate;
  todayLunar: LunarDate;
  onJumpToday: () => void;
  lang: Lang;
  onToggleLang: () => void;
  onOpenThemeDialog: () => void;
}

export function HeaderNav({
  activeTab,
  onSelectTab,
  todaySolar,
  todayLunar,
  onJumpToday,
  lang,
  onToggleLang,
  onOpenThemeDialog,
}: HeaderNavProps) {
  return (
    <>
      <header className="site-header">
        <a href="#main-content" className="skip-link visually-hidden">
          {t(lang, "skipToContent")}
        </a>
        <div className="container header-inner">
          <div className="brand-group">
            <div className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="24" height="24" fill="none">
                <circle cx="18" cy="18" r="13" stroke="#E5C378" strokeWidth="1.8" />
                <path d="M18 3v4M18 29v4M3 18h4M29 18h4" stroke="#F9EED2" strokeWidth="1.6" strokeLinecap="round" />
                <text x="18" y="22" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="Georgia, serif">
                  LV
                </text>
              </svg>
            </div>
            <div>
              <div className="brand-title">{t(lang, "brandName")}</div>
              <div className="brand-subtitle">{t(lang, "brandSub")}</div>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="header-pill-btn"
              onClick={onJumpToday}
              aria-label={lang === "en" ? "Jump to today" : "Về ngày hôm nay"}
            >
              <span>
                {todaySolar.day}/{todaySolar.month}
              </span>
              <span>·</span>
              <span>
                {t(lang, "lunarLabel")} {todayLunar.day}/{todayLunar.month}
                {todayLunar.leap ? "N" : ""}
              </span>
            </button>

            <button
              type="button"
              className="header-pill-btn"
              onClick={onToggleLang}
              aria-label={lang === "en" ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"}
            >
              {lang === "vi" ? "VI / EN" : "EN / VI"}
            </button>

            <button
              type="button"
              className="header-pill-btn"
              onClick={onOpenThemeDialog}
              aria-label={t(lang, "themeSettings")}
            >
              {t(lang, "themeSettings")}
            </button>
          </div>
        </div>

        <nav className="primary-nav" aria-label={lang === "en" ? "Primary" : "Điều hướng chính"}>
          <div className="container">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="nav-tab"
                    aria-current={activeTab === item.id ? "page" : undefined}
                    onClick={() => onSelectTab(item.id)}
                  >
                    {item.icon}
                    <span>{t(lang, item.labelKey)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </header>

      {/* Mobile Native-like Bottom Tab Bar */}
      <nav className="mobile-bottom-nav" aria-label={lang === "en" ? "Mobile" : "Điều hướng di động"}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="mobile-tab-btn"
            aria-current={activeTab === item.id ? "page" : undefined}
            onClick={() => onSelectTab(item.id)}
          >
            {item.icon}
            <span>{t(lang, item.labelKey)}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
