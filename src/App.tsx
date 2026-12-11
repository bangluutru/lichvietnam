import { useEffect, useMemo, useState } from "react";
import { AuspiciousModule } from "./components/AuspiciousModule";
import { CalendarModule } from "./components/CalendarModule";
import { FengShuiModule } from "./components/FengShuiModule";
import { GiaLeModule } from "./components/GiaLeModule";
import { HeaderNav, NAV_ITEMS, type AppTab } from "./components/HeaderNav";
import { HoroscopeModule } from "./components/HoroscopeModule";
import { convertSolar2Lunar, getTodayVietnam, type SolarDate } from "./lib/lunar";
import { loadMemorials, saveMemorials, type MemorialEntry } from "./lib/sogio";

const VALID_TABS = new Set<AppTab>(NAV_ITEMS.map((i) => i.id));

function getTabFromHash(): AppTab {
  if (typeof window === "undefined") return "lich";
  const raw = window.location.hash.replace(/^#\/?/, "") as AppTab;
  return VALID_TABS.has(raw) ? raw : "lich";
}

export function App() {
  const todaySolar = useMemo(() => getTodayVietnam(), []);
  const todayLunar = useMemo(
    () => convertSolar2Lunar(todaySolar.day, todaySolar.month, todaySolar.year, 7),
    [todaySolar]
  );

  const [activeTab, setActiveTab] = useState<AppTab>(() => getTabFromHash());
  const [selectedDate, setSelectedDate] = useState<SolarDate>(todaySolar);
  const [memorials, setMemorials] = useState<MemorialEntry[]>(() => loadMemorials());

  useEffect(() => {
    const item = NAV_ITEMS.find((i) => i.id === activeTab);
    if (item) {
      document.title = item.pageTitle;
    }
    if (typeof window !== "undefined") {
      const targetHash = `#${activeTab}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    }
  }, [activeTab]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleUpdateMemorials = (next: MemorialEntry[]) => {
    setMemorials(next);
    saveMemorials(next);
  };

  const handleSelectDateFromAuspicious = (date: SolarDate) => {
    setSelectedDate(date);
    setActiveTab("lich");
  };

  const handleJumpToday = () => {
    setSelectedDate(todaySolar);
    setActiveTab("lich");
  };

  return (
    <div className="app-shell">
      <HeaderNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        todaySolar={todaySolar}
        todayLunar={todayLunar}
        onJumpToday={handleJumpToday}
      />

      <main id="main-content" tabIndex={-1} className="container main-content">
        {activeTab === "lich" && (
          <CalendarModule
            selectedDate={selectedDate}
            todaySolar={todaySolar}
            onSelectDate={setSelectedDate}
            memorials={memorials}
          />
        )}
        {activeTab === "ngay-tot" && (
          <AuspiciousModule
            todaySolar={todaySolar}
            onSelectDateInCalendar={handleSelectDateFromAuspicious}
          />
        )}
        {activeTab === "tu-vi" && <HoroscopeModule todaySolar={todaySolar} />}
        {activeTab === "phong-thuy" && <FengShuiModule />}
        {activeTab === "gia-le" && (
          <GiaLeModule
            todaySolar={todaySolar}
            todayLunar={todayLunar}
            memorials={memorials}
            onChangeMemorials={handleUpdateMemorials}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>Lịch Việt Nam</strong> — Tính toán thiên văn Âm Lịch chuẩn múi giờ Việt Nam (UTC+7).
          </div>
          <div>
            Thông tin tử vi, phong thủy &amp; chọn ngày mang tính chất tham khảo văn hóa truyền thống.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
