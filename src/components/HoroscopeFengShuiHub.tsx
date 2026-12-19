import { useEffect, useState } from "react";
import type { Lang } from "../lib/i18n";
import type { SolarDate } from "../lib/lunar";
import { FengShuiModule } from "./FengShuiModule";
import { HoroscopeModule } from "./HoroscopeModule";
import { NumerologyModule } from "./NumerologyModule";

export type HoroscopeHubSub = "tu-vi" | "than-so-hoc" | "phong-thuy";

interface HoroscopeFengShuiHubProps {
  todaySolar: SolarDate;
  lang: Lang;
  initialSub?: HoroscopeHubSub;
}

export function HoroscopeFengShuiHub({
  todaySolar,
  lang,
  initialSub = "tu-vi",
}: HoroscopeFengShuiHubProps) {
  const [sub, setSub] = useState<HoroscopeHubSub>(initialSub);

  useEffect(() => {
    setSub(initialSub);
  }, [initialSub]);

  return (
    <div>
      <div
        className="subtabs"
        role="tablist"
        aria-label={
          lang === "en"
            ? "Horoscope, Numerology and Feng Shui"
            : "Tử vi, Thần số học và Phong thủy"
        }
      >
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
          aria-selected={sub === "than-so-hoc"}
          className="subtab-btn"
          onClick={() => setSub("than-so-hoc")}
        >
          {lang === "en" ? "Numerology" : "Thần Số Học"}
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

      {sub === "tu-vi" && <HoroscopeModule todaySolar={todaySolar} />}
      {sub === "than-so-hoc" && <NumerologyModule todaySolar={todaySolar} lang={lang} />}
      {sub === "phong-thuy" && <FengShuiModule />}
    </div>
  );
}
