import type { LunarDate, SolarDate } from "../lib/lunar";

export type AppTab = "lich" | "ngay-tot" | "tu-vi" | "phong-thuy" | "gia-le";

export interface NavItem {
  id: AppTab;
  label: string;
  pageTitle: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "lich", label: "Lịch Âm Dương", pageTitle: "Lịch Âm Dương | Lịch Việt Nam" },
  { id: "ngay-tot", label: "Xem Ngày Tốt", pageTitle: "Xem Ngày Tốt Xấu | Lịch Việt Nam" },
  { id: "tu-vi", label: "Tử Vi Sao Hạn", pageTitle: "Tử Vi Sao Hạn | Lịch Việt Nam" },
  { id: "phong-thuy", label: "Phong Thủy", pageTitle: "La Bàn & Thước Lỗ Ban | Lịch Việt Nam" },
  { id: "gia-le", label: "Gia Lễ & Sổ Giỗ", pageTitle: "Văn Khấn & Sổ Giỗ | Lịch Việt Nam" },
];

interface HeaderNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  todaySolar: SolarDate;
  todayLunar: LunarDate;
  onJumpToday: () => void;
}

export function HeaderNav({
  activeTab,
  onSelectTab,
  todaySolar,
  todayLunar,
  onJumpToday,
}: HeaderNavProps) {
  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link visually-hidden">
        Bỏ qua điều hướng
      </a>
      <div className="container header-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
              <circle cx="18" cy="18" r="13" stroke="#E5C378" strokeWidth="1.8" />
              <path
                d="M18 3v4M18 29v4M3 18h4M29 18h4"
                stroke="#F9EED2"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <text
                x="18"
                y="22"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="700"
                fontFamily="Georgia, serif"
              >
                LV
              </text>
            </svg>
          </div>
          <div>
            <div className="brand-title">Lịch Việt Nam</div>
            <div className="brand-subtitle">Lịch Vạn Niên · Phong Thủy · Gia Lễ Cổ Truyền</div>
          </div>
        </div>

        <button
          type="button"
          className="header-today-pill"
          onClick={onJumpToday}
          aria-label="Quay về ngày hôm nay theo giờ Việt Nam"
        >
          <span>Hôm nay:</span>
          <strong>
            {todaySolar.day}/{todaySolar.month}/{todaySolar.year}
          </strong>
          <span>·</span>
          <span>
            Âm lịch {todayLunar.day}/{todayLunar.month}
            {todayLunar.leap ? " nhuận" : ""}
          </span>
        </button>
      </div>

      <nav className="primary-nav" aria-label="Điều hướng chính">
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
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
