import { useState } from "react";
import type { Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import { FengShuiModule } from "./FengShuiModule";
import { HoroscopeModule } from "./HoroscopeModule";

interface HoroscopeFengShuiHubProps {
  todaySolar: SolarDate;
  lang: Lang;
}

export function HoroscopeFengShuiHub({ todaySolar, lang }: HoroscopeFengShuiHubProps) {
  const [sub, setSub] = useState<"tu-vi" | "phong-thuy">("tu-vi");

  return (
    <div>
      <div className="subtabs" role="tablist" aria-label={lang === "en" ? "Horoscope and Feng Shui" : "Tử vi và Phong thủy"}>
        <button
          type="button"
          role="tab"
          aria-selected={sub === "tu-vi"}
          className="subtab-btn"
          onClick={() => setSub("tu-vi")}
        >
          {lang === "en" ? "Horoscope & Bát Trạch" : "Tử Vi Sao Hạn & Bát Trạch"}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sub === "phong-thuy"}
          className="subtab-btn"
          onClick={() => setSub("phong-thuy")}
        >
          {lang === "en" ? "24-Mountain Compass & Lo Ban" : "La Bàn 24 Sơn & Thước Lỗ Ban"}
        </button>
      </div>

      {sub === "tu-vi" ? (
        <HoroscopeModule todaySolar={todaySolar} />
      ) : (
        <FengShuiModule />
      )}
    </div>
  );
}
