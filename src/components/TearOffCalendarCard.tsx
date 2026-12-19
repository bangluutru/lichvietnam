import {
  DONG_HO_ARTWORKS,
  getArtworkMeta,
  getAutoArtworkId,
  getDailyDongHoArtworkId,
  getDailyProvinceArtworkId,
  MUA_VIET_ARTWORKS,
  PROVINCE_ARTWORKS,
} from "../data/artworks";
import type { DayDetails } from "../lib/almanac";
import { getFastingDayInfo, getMoonPhase } from "../lib/astronomy";
import { t, type Lang } from "../lib/i18n";
import { getDaysInLunarMonth } from "../lib/lunar";

interface TearOffCalendarCardProps {
  details: DayDetails;
  lang: Lang;
  selectedArtId: string;
  onChangeArt: (artId: string) => void;
  onPrevDay: () => void;
  onNextDay: () => void;
  onGoToday: () => void;
  onCreateWallpaper?: () => void;
  bgPhotoUrl?: string;
}

const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function TearOffCalendarCard({
  details,
  lang,
  selectedArtId,
  onChangeArt,
  onPrevDay,
  onNextDay,
  onGoToday,
  onCreateWallpaper,
  bgPhotoUrl,
}: TearOffCalendarCardProps) {
  const autoArt = getAutoArtworkId(details.lunar.month, details.lunar.day);
  const resolvedArtId =
    selectedArtId === "auto"
      ? autoArt
      : selectedArtId === "dong-ho"
        ? getDailyDongHoArtworkId(details.jd)
        : selectedArtId === "tinh-thanh"
          ? getDailyProvinceArtworkId(details.jd)
          : selectedArtId;
  const artMeta = getArtworkMeta(resolvedArtId);
  const moon = getMoonPhase(details.solar.day, details.solar.month, details.solar.year);
  const lunarDaysCount = getDaysInLunarMonth(
    details.lunar.month,
    details.lunar.year,
    details.lunar.leap,
    7
  );
  const fasting = getFastingDayInfo(details.lunar.day, lunarDaysCount);

  const weekdayLabel =
    lang === "en"
      ? WEEKDAYS_EN[details.weekdayIndex] ?? details.weekdayName
      : details.weekdayName;

  const cardStyle = bgPhotoUrl
    ? {
        backgroundImage: `linear-gradient(rgba(248, 237, 212, 0.84), rgba(243, 224, 183, 0.88)), url("${bgPhotoUrl}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  return (
    <article
      className="card giaydo-card"
      style={cardStyle}
      aria-label={lang === "en" ? "Tear-off daily calendar" : "Tờ lịch xé giấy dó"}
    >
      <div className="giaydo-topbar">
        <button type="button" className="btn btn-sm" onClick={onPrevDay} aria-label={t(lang, "prevDay")}>
          ‹
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          <button type="button" className="btn btn-sm btn-gold" onClick={onGoToday}>
            {t(lang, "goToday")}
          </button>
          <label className="visually-hidden" htmlFor="tearoff-art-select">
            {lang === "en" ? "Choose artwork" : "Chọn tranh minh họa"}
          </label>
          <select
            id="tearoff-art-select"
            className="select"
            style={{ width: "auto", minBlockSize: 32, paddingBlock: 2, fontSize: "0.78rem" }}
            value={selectedArtId}
            onChange={(e) => onChangeArt(e.target.value)}
          >
            <option value="auto">{lang === "en" ? "Auto artwork" : "Tranh theo mùa"}</option>
            <option value="dong-ho">
              {lang === "en" ? "Daily Đông Hồ rotation (40)" : "40 Tranh Đông Hồ (đổi mỗi ngày)"}
            </option>
            <option value="tinh-thanh">
              {lang === "en" ? "Daily 64 Provinces rotation" : "64 Tỉnh thành cũ (đổi mỗi ngày)"}
            </option>
            <optgroup label={lang === "en" ? "Đông Hồ Folk Paintings (40)" : "Tranh Đông Hồ Việt Nam (40)"}>
              {DONG_HO_ARTWORKS.map((a) => (
                <option key={a.id} value={a.id}>
                  {lang === "en" ? a.titleEn : a.titleVi}
                </option>
              ))}
            </optgroup>
            <optgroup label={lang === "en" ? "64 Historical Provinces (64)" : "64 Tỉnh Thành Việt Nam Cũ (64)"}>
              {PROVINCE_ARTWORKS.map((a) => (
                <option key={a.id} value={a.id}>
                  {lang === "en" ? a.titleEn : a.titleVi}
                </option>
              ))}
            </optgroup>
            <optgroup label={lang === "en" ? "Vietnamese Heritage (8)" : "Cảnh Sắc & Lễ Hội Việt (8)"}>
              {MUA_VIET_ARTWORKS.map((a) => (
                <option key={a.id} value={a.id}>
                  {lang === "en" ? a.titleEn : a.titleVi}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <button type="button" className="btn btn-sm" onClick={onNextDay} aria-label={t(lang, "nextDay")}>
          ›
        </button>
      </div>

      <div className="giaydo-body">
        <div className="giaydo-art-wrap">
          <img
            src={artMeta.src}
            alt={lang === "en" ? artMeta.titleEn : artMeta.titleVi}
            className="giaydo-art-img"
          />
        </div>

        <div className="giaydo-double-rule" aria-hidden="true" />

        <div className="giaydo-grid">
          <div className="giaydo-left">
            <div className="giaydo-left-month">
              {t(lang, "solarMonthLabel")} {details.solar.month}
            </div>
            <div className="giaydo-left-year">{details.solar.year}</div>
            <div>{lang === "en" ? `Yr ${details.canChiYear}` : `Năm ${details.canChiYear}`}</div>
            <div>{lang === "en" ? `Mo ${details.canChiMonth}` : `Tháng ${details.canChiMonth}`}</div>
            <div>{lang === "en" ? `Day ${details.canChiDay}` : `Ngày ${details.canChiDay}`}</div>
          </div>

          <div className="giaydo-center-day">{details.solar.day}</div>

          <div className="giaydo-right">
            <div className="giaydo-right-title">{t(lang, "lunarDateLabel")}</div>
            <div className="giaydo-right-lunar">{details.lunar.day}</div>
            <div className="giaydo-right-sub">
              {t(lang, "monthPrefix")} {details.lunar.month}
              {details.lunar.leap ? ` (${t(lang, "leapShort")})` : ""}
            </div>
            <div className="giaydo-right-hd">
              {details.hoangDao.type === "hoang_dao"
                ? t(lang, "goodDay")
                : t(lang, "badDay")}
            </div>
          </div>
        </div>

        <div className="giaydo-ribbon">{weekdayLabel}</div>

        <div className="giaydo-hours">
          {t(lang, "goodHours")}: {details.goodHours.map((h) => h.chi).join(", ")}
        </div>

        {(details.holidays.length > 0 || fasting.isFasting) && (
          <div className="tag-row" style={{ justifyContent: "center", marginTop: 10 }}>
            {details.holidays.slice(0, 2).map((h) => (
              <span key={h.name} className="badge badge-danger">
                {h.name}
              </span>
            ))}
            {fasting.isFasting && (
              <span className="badge badge-cat">
                {lang === "en" ? fasting.labelEn : fasting.labelVi}
              </span>
            )}
          </div>
        )}

        <div className="giaydo-footer-actions">
          <span style={{ fontSize: "0.78rem", color: "#5c493a" }}>
            {lang === "en" ? moon.nameEn : moon.nameVi} · {moon.illumination}% · Tiết {details.tietKhi}
          </span>
          {onCreateWallpaper && (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={onCreateWallpaper}
            >
              {t(lang, "createWallpaper")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
