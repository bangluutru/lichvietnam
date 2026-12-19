import { getDayDetails, type DayDetails } from "./almanac";
import { getDailyBuddhaQuote } from "../data/buddhaQuotes";
import { STICKER_MAP } from "../data/stickers";
import { getDaysInSolarMonth, jdFromDate, jdToDate } from "./lunar";

export type WallpaperDeviceId = "16pm" | "16p" | "16" | "15plus" | "se";

export interface WallpaperDevice {
  id: WallpaperDeviceId;
  label: string;
  width: number;
  height: number;
  renderWidth: number;
  renderHeight: number;
}

export const WALLPAPER_DEVICES: readonly WallpaperDevice[] = [
  { id: "16pm", label: "iPhone 16 Pro Max", width: 1320, height: 2868, renderWidth: 1179, renderHeight: 2562 },
  { id: "16p", label: "iPhone 16 Pro", width: 1206, height: 2622, renderWidth: 1179, renderHeight: 2562 },
  { id: "16", label: "iPhone 16 / 15 / 14 Pro", width: 1179, height: 2556, renderWidth: 1179, renderHeight: 2556 },
  { id: "15plus", label: "iPhone 15 Plus / 14 PM", width: 1290, height: 2796, renderWidth: 1179, renderHeight: 2556 },
  { id: "se", label: "iPhone SE", width: 750, height: 1334, renderWidth: 750, renderHeight: 1334 },
];

export type WallpaperTemplateId =
  | "lich-xe"
  | "lich-thang"
  | "dem-nguoc"
  | "thuy-mac"
  | "uu-tien"
  | "lien-he";

export interface WallpaperTemplateMeta {
  id: WallpaperTemplateId;
  nameVi: string;
  nameEn: string;
}

export const WALLPAPER_TEMPLATES: readonly WallpaperTemplateMeta[] = [
  { id: "lich-xe", nameVi: "Lịch xé Giấy Dó", nameEn: "Classic Tear-off" },
  { id: "lich-thang", nameVi: "Lịch tháng khổ lớn", nameEn: "Month Calendar" },
  { id: "dem-nguoc", nameVi: "Đếm ngược + Âm lịch", nameEn: "Countdown Hero" },
  { id: "thuy-mac", nameVi: "Thủy mặc & Lời Phật", nameEn: "Ink Art & Quote" },
  { id: "uu-tien", nameVi: "Ma trận ưu tiên / Ghi chú", nameEn: "Priorities & Notes" },
  { id: "lien-he", nameVi: "Liên hệ khi thất lạc", nameEn: "Lost Phone (ICE)" },
];

export type WallpaperThemeId =
  | "giay-do"
  | "dong-ho"
  | "son-son"
  | "thuy-mac"
  | "pastel"
  | "dem-trang";

export interface WallpaperThemePalette {
  id: WallpaperThemeId;
  nameVi: string;
  nameEn: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  accent: string;
  accentSoft: string;
  ribbonBg: string;
  ribbonText: string;
  ink: string;
  muted: string;
  rule: string;
  stickerColor: string;
  cardBg: string;
  isDark: boolean;
}

export const WALLPAPER_THEMES: readonly WallpaperThemePalette[] = [
  {
    id: "giay-do",
    nameVi: "Giấy Dó Cổ Điển",
    nameEn: "Classic Do Paper",
    bgTop: "#F1DDB2",
    bgMid: "#F7EAD0",
    bgBottom: "#EED6A8",
    accent: "#9C1D1B",
    accentSoft: "#C5932C",
    ribbonBg: "#9C1D1B",
    ribbonText: "#FDF6E7",
    ink: "#231914",
    muted: "#5A4738",
    rule: "#B73A2C",
    stickerColor: "#FFFFFF",
    cardBg: "rgba(255,250,240,0.68)",
    isDark: false,
  },
  {
    id: "dong-ho",
    nameVi: "Giấy Điệp Đông Hồ",
    nameEn: "Đông Hồ Scallop Paper",
    bgTop: "#ECD9A6",
    bgMid: "#F5E7BF",
    bgBottom: "#E3CA8E",
    accent: "#A81D1A",
    accentSoft: "#C48A20",
    ribbonBg: "#A81D1A",
    ribbonText: "#FFF7E2",
    ink: "#1E1814",
    muted: "#534132",
    rule: "#A81D1A",
    stickerColor: "#9E221D",
    cardBg: "rgba(255,248,232,0.72)",
    isDark: false,
  },
  {
    id: "son-son",
    nameVi: "Sơn Son Thếp Vàng",
    nameEn: "Vermilion & Gold",
    bgTop: "#6F1111",
    bgMid: "#941A1A",
    bgBottom: "#4D0B0B",
    accent: "#F3CE7A",
    accentSoft: "#E0AE4C",
    ribbonBg: "#E0AE4C",
    ribbonText: "#3D0909",
    ink: "#FFF8EC",
    muted: "#F0DAC1",
    rule: "#E0AE4C",
    stickerColor: "#FFE6A8",
    cardBg: "rgba(46,7,7,0.42)",
    isDark: true,
  },
  {
    id: "thuy-mac",
    nameVi: "Thủy Mặc Tối Giản",
    nameEn: "Ink Wash Minimal",
    bgTop: "#EFECE4",
    bgMid: "#F6F4EE",
    bgBottom: "#E2DDD0",
    accent: "#2C2926",
    accentSoft: "#8D3B32",
    ribbonBg: "#2C2926",
    ribbonText: "#F6F4EE",
    ink: "#1E1C1A",
    muted: "#5D5750",
    rule: "#6E675E",
    stickerColor: "#5D5750",
    cardBg: "rgba(255,255,255,0.66)",
    isDark: false,
  },
  {
    id: "pastel",
    nameVi: "Soft Pastel Cozy",
    nameEn: "Soft Pastel Cozy",
    bgTop: "#F8E5E3",
    bgMid: "#FCF2EE",
    bgBottom: "#EADFF2",
    accent: "#B04C5E",
    accentSoft: "#C4916E",
    ribbonBg: "#B04C5E",
    ribbonText: "#FFFFFF",
    ink: "#3B2B30",
    muted: "#6F5861",
    rule: "#CE8A95",
    stickerColor: "#FFFFFF",
    cardBg: "rgba(255,255,255,0.64)",
    isDark: false,
  },
  {
    id: "dem-trang",
    nameVi: "Đêm Trăng / Dark",
    nameEn: "Moonlit Night",
    bgTop: "#131C2B",
    bgMid: "#1C293D",
    bgBottom: "#0E1521",
    accent: "#E8C374",
    accentSoft: "#9EB2CC",
    ribbonBg: "#E8C374",
    ribbonText: "#131C2B",
    ink: "#F4F6FA",
    muted: "#B8C4D6",
    rule: "#E8C374",
    stickerColor: "#F5DEB0",
    cardBg: "rgba(15,23,36,0.58)",
    isDark: true,
  },
];

export interface WallpaperConfig {
  template: WallpaperTemplateId;
  device: WallpaperDeviceId;
  theme: WallpaperThemeId;
  artId: string;
  greeting: string;
  stickers: string[];
  countdownText: string;
  notes: string;
  contactName: string;
  contactPhone: string;
  lang: "vi" | "en";
}

export function getDeviceMeta(id: string): WallpaperDevice {
  return WALLPAPER_DEVICES.find((d) => d.id === id) ?? WALLPAPER_DEVICES[2]!;
}

export function getThemePalette(id: string): WallpaperThemePalette {
  return WALLPAPER_THEMES.find((t) => t.id === id) ?? WALLPAPER_THEMES[0]!;
}

export function getTemplateMeta(id: string): WallpaperTemplateMeta {
  return WALLPAPER_TEMPLATES.find((t) => t.id === id) ?? WALLPAPER_TEMPLATES[0]!;
}

export function escapeXml(raw: string): string {
  return String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

const WEEKDAY_EN = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

export interface BuildWallpaperOptions {
  artDataUri?: string;
  quoteOverride?: string;
  bgPhotoDataUri?: string;
  bgDimOpacity?: number;
  hideArtOnBgPhoto?: boolean;
  photoCardStyle?: "light-glass" | "dark-glass";
}

export function buildWallpaperSvg(
  config: WallpaperConfig,
  details: DayDetails,
  options: BuildWallpaperOptions = {}
): string {
  const basePalette = getThemePalette(config.theme);
  const bgUri =
    options.bgPhotoDataUri && options.bgPhotoDataUri.startsWith("data:image/")
      ? options.bgPhotoDataUri
      : undefined;
  const hasBgPhoto = Boolean(bgUri);
  const photoCardStyle = options.photoCardStyle ?? "light-glass";
  const hideArtOnBgPhoto = options.hideArtOnBgPhoto ?? true;
  const bgDimOpacity = Math.max(0, Math.min(0.78, options.bgDimOpacity ?? 0.34));

  // When a full-bleed user photo is active, derive a high-contrast glass palette for cards & text
  const palette: WallpaperThemePalette = hasBgPhoto
    ? photoCardStyle === "dark-glass"
      ? {
          ...basePalette,
          ink: "#F8FAFC",
          muted: "#DCE5F0",
          accent: "#F5D07A",
          ribbonBg: "#E0AE4C",
          ribbonText: "#1E1607",
          rule: "#F5D07A",
          stickerColor: "#FFFFFF",
          cardBg: "rgba(15,23,36,0.72)",
          isDark: true,
        }
      : {
          ...basePalette,
          ink: "#1E1712",
          muted: "#4A3A2E",
          accent: "#9C1D1B",
          ribbonBg: "#9C1D1B",
          ribbonText: "#FDF6E7",
          rule: "#B73A2C",
          stickerColor: "#FFFFFF",
          cardBg: "rgba(255,252,245,0.82)",
          isDark: false,
        }
    : basePalette;

  const W = 1179;
  const H = 2556;
  const isEn = config.lang === "en";
  const topDateText = isEn
    ? `${details.weekdayName}, ${details.solar.day}/${details.solar.month}`
    : `${details.weekdayName}, ${details.solar.day} thg ${details.solar.month}`;
  const countdownLine = config.countdownText.trim()
    ? `${topDateText}  ·  ${config.countdownText.trim().slice(0, 42)}`
    : `${topDateText}  ·  ${details.lunar.day}/${details.lunar.month}${details.lunar.leap ? "N" : ""} ${details.canChiYear}`;

  const goodHoursText = details.goodHours.map((h) => h.chi).join(", ");
  const weekdayUpper = isEn
    ? WEEKDAY_EN[details.weekdayIndex] ?? "DAY"
    : details.weekdayName.toUpperCase();

  const rawGreeting = config.greeting.trim().slice(0, 42);
  const safeGreeting = escapeXml(rawGreeting);
  const stickerIds = config.stickers.filter((id) => STICKER_MAP.has(id)).slice(0, 3);
  const fontSize = rawGreeting.length > 18 ? 48 : 58;
  const estGreetingW =
    rawGreeting.length > 0 ? Math.min(640, rawGreeting.length * (fontSize * 0.62)) : 0;
  const stickerSlot = 98;
  const stickersW = stickerIds.length * stickerSlot;
  const gap = estGreetingW > 0 && stickersW > 0 ? 36 : 0;
  const totalRowW = estGreetingW + gap + stickersW;
  const rowStartX = Math.max(96, Math.round((W - totalRowW) / 2));

  const stickersMarkup = stickerIds
    .map((id, idx) => {
      const st = STICKER_MAP.get(id);
      if (!st) return "";
      const sx = Math.round(rowStartX + estGreetingW + gap + idx * stickerSlot);
      const sy = 788;
      const body = st.body.replaceAll("currentColor", palette.stickerColor);
      return `<g transform="translate(${sx},${sy}) scale(3.4)">${body}</g>`;
    })
    .join("");

  const greetingMarkup = safeGreeting
    ? `<text x="${rowStartX}" y="848" text-anchor="start" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="${fontSize}" fill="${palette.stickerColor}" opacity="0.96">${safeGreeting}</text>`
    : "";

  const shouldHideCenterArt = hasBgPhoto && hideArtOnBgPhoto;
  const artUri = shouldHideCenterArt ? undefined : options.artDataUri;
  const artSection = shouldHideCenterArt
    ? ""
    : artUri
      ? `<image href="${escapeXml(artUri)}" x="130" y="965" width="919" height="655" preserveAspectRatio="xMidYMid meet" />`
      : `<rect x="170" y="1020" width="839" height="520" rx="28" fill="${palette.cardBg}" stroke="${palette.rule}" stroke-width="2" opacity="0.55" />`;

  const glassStroke =
    photoCardStyle === "dark-glass" ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.75)";
  const lichXeGlassBg = hasBgPhoto
    ? `<rect x="64" y="1624" width="1051" height="568" rx="38" fill="${palette.cardBg}" stroke="${glassStroke}" stroke-width="2.5" />`
    : "";
  const thuyMacGlassBg = hasBgPhoto
    ? `<rect x="76" y="1648" width="1027" height="548" rx="38" fill="${palette.cardBg}" stroke="${glassStroke}" stroke-width="2.5" />`
    : "";

  let bodyMarkup = "";

  if (config.template === "lich-xe") {
    bodyMarkup = `
      ${artSection}
      ${lichXeGlassBg}
      <line x1="92" y1="1680" x2="1087" y2="1680" stroke="${palette.rule}" stroke-width="3.5" />
      <line x1="92" y1="1692" x2="1087" y2="1692" stroke="${palette.rule}" stroke-width="1.2" opacity="0.7" />

      <!-- Left column: Solar month & Can Chi -->
      <text x="108" y="1768" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="38" fill="${palette.accent}" letter-spacing="1">${isEn ? "MONTH" : "THÁNG"} ${details.solar.month}</text>
      <text x="108" y="1818" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="34" fill="${palette.ink}">${details.solar.year}</text>
      <text x="108" y="1878" font-family="Noto Serif, Georgia, serif" font-size="28" fill="${palette.muted}">${escapeXml(isEn ? `Year ${details.canChiYear}` : `Năm ${details.canChiYear}`)}</text>
      <text x="108" y="1918" font-family="Noto Serif, Georgia, serif" font-size="28" fill="${palette.muted}">${escapeXml(isEn ? `Month ${details.canChiMonth}` : `Tháng ${details.canChiMonth}`)}</text>
      <text x="108" y="1958" font-family="Noto Serif, Georgia, serif" font-size="28" fill="${palette.muted}">${escapeXml(isEn ? `Day ${details.canChiDay}` : `Ngày ${details.canChiDay}`)}</text>

      <!-- Center giant Solar Day -->
      <text x="590" y="1938" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="262" fill="${palette.accent}">${details.solar.day}</text>

      <!-- Right column: Lunar date -->
      <text x="1071" y="1768" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="34" fill="${palette.accent}" letter-spacing="1">${isEn ? "LUNAR DATE" : "NGÀY ÂM LỊCH"}</text>
      <text x="1071" y="1876" text-anchor="end" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="112" fill="${palette.ink}">${details.lunar.day}</text>
      <text x="1071" y="1926" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="31" fill="${palette.ink}">${isEn ? `Month ${details.lunar.month}` : `Tháng ${details.lunar.month}`}${details.lunar.leap ? (isEn ? " Leap" : " Nhuận") : ""}</text>
      <text x="1071" y="1966" text-anchor="end" font-family="Noto Serif, Georgia, serif" font-size="28" fill="${palette.muted}">${escapeXml(details.hoangDao.type === "hoang_dao" ? (isEn ? "Auspicious Day" : "Ngày Hoàng đạo") : (isEn ? "Inauspicious Day" : "Ngày Hắc đạo"))}</text>

      <!-- Weekday ribbon -->
      <rect x="92" y="2010" width="995" height="68" rx="6" fill="${palette.ribbonBg}" />
      <text x="590" y="2058" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="38" fill="${palette.ribbonText}" letter-spacing="6">${escapeXml(weekdayUpper)}</text>

      <!-- Good hours footer -->
      <text x="590" y="2136" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="30" fill="${palette.muted}">${escapeXml(`${isEn ? "Auspicious hours" : "Giờ hoàng đạo"}: ${goodHoursText}`)}</text>
    `;
  } else if (config.template === "lich-thang") {
    const firstJd = jdFromDate(1, details.solar.month, details.solar.year);
    const firstWd = ((firstJd + 1) % 7 + 7) % 7;
    const lead = (firstWd + 6) % 7;
    const totalDays = getDaysInSolarMonth(details.solar.month, details.solar.year);
    const dayLabels = isEn
      ? ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
      : ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    let gridSvg = "";
    const gx0 = 104;
    const gy0 = 1140;
    const colW = 138;
    const rowH = 148;
    dayLabels.forEach((lbl, c) => {
      gridSvg += `<text x="${gx0 + c * colW + colW / 2}" y="${gy0 - 30}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="30" fill="${c === 6 ? palette.accent : palette.muted}">${lbl}</text>`;
    });

    for (let i = 0; i < 42; i++) {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const dayNum = i - lead + 1;
      if (dayNum < 1 || dayNum > totalDays) continue;
      const cx = gx0 + col * colW + colW / 2;
      const cy = gy0 + row * rowH;
      const dInfo = getDayDetails(dayNum, details.solar.month, details.solar.year);
      const isToday = dayNum === details.solar.day;
      const lunarLabel = dInfo.lunar.day === 1 ? `${dInfo.lunar.day}/${dInfo.lunar.month}` : `${dInfo.lunar.day}`;
      if (isToday) {
        gridSvg += `<rect x="${gx0 + col * colW + 14}" y="${cy - 44}" width="${colW - 28}" height="114" rx="18" fill="${palette.accent}" />`;
      }
      gridSvg += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="48" fill="${isToday ? palette.ribbonText : col === 6 ? palette.accent : palette.ink}">${dayNum}</text>`;
      gridSvg += `<text x="${cx}" y="${cy + 48}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="24" fill="${isToday ? palette.ribbonText : dInfo.lunar.day === 1 || dInfo.lunar.day === 15 ? palette.accent : palette.muted}">${lunarLabel}</text>`;
    }

    const prevEnd = jdToDate(firstJd - 1);
    void prevEnd;
    bodyMarkup = `
      <rect x="82" y="965" width="1015" height="1140" rx="34" fill="${palette.cardBg}" stroke="${palette.rule}" stroke-width="2.5" />
      <text x="590" y="1058" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="56" fill="${palette.accent}">${isEn ? `MONTH ${details.solar.month} · ${details.solar.year}` : `THÁNG ${details.solar.month} · NĂM ${details.solar.year}`}</text>
      ${gridSvg}
      <text x="590" y="2165" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="30" fill="${palette.muted}">${escapeXml(`${isEn ? "Lunar" : "Âm lịch"}: ${details.lunar.day}/${details.lunar.month} ${details.canChiYear}  ·  ${isEn ? "Good hrs" : "Giờ tốt"}: ${goodHoursText}`)}</text>
    `;
  } else if (config.template === "dem-nguoc") {
    const heroText = escapeXml(config.countdownText.trim() || `${details.lunar.day}/${details.lunar.month} ${details.canChiYear}`);
    const heroLines = wrapText(heroText, 22, 2);
    bodyMarkup = `
      ${artSection}
      <rect x="108" y="1660" width="963" height="440" rx="34" fill="${palette.cardBg}" stroke="${palette.rule}" stroke-width="2.5" />
      <text x="590" y="1738" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="32" fill="${palette.muted}" letter-spacing="4">${isEn ? "COUNTDOWN · UP NEXT" : "ĐẾM NGƯỢC SỰ KIỆN"}</text>
      ${heroLines
        .map(
          (ln, i) =>
            `<text x="590" y="${1840 + i * 82}" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="72" fill="${palette.accent}">${ln}</text>`
        )
        .join("")}
      <line x1="250" y1="1965" x2="930" y2="1965" stroke="${palette.rule}" stroke-width="2" opacity="0.6" />
      <text x="590" y="2035" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="34" fill="${palette.ink}">${escapeXml(`${details.solar.day}/${details.solar.month}/${details.solar.year}  ·  Âm lịch ${details.lunar.day}/${details.lunar.month}`)}</text>
    `;
  } else if (config.template === "thuy-mac") {
    const q = getDailyBuddhaQuote(details.jd);
    const quoteText = options.quoteOverride || (isEn ? q.en : q.vi);
    const quoteLines = wrapText(quoteText, 30, 4);
    bodyMarkup = `
      ${artSection}
      ${thuyMacGlassBg}
      <line x1="240" y1="1685" x2="940" y2="1685" stroke="${palette.rule}" stroke-width="2" opacity="0.7" />
      ${quoteLines
        .map(
          (ln, i) =>
            `<text x="590" y="${1790 + i * 68}" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="48" fill="${palette.ink}">${escapeXml(ln)}</text>`
        )
        .join("")}
      <text x="590" y="${1825 + quoteLines.length * 68}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="30" fill="${palette.accent}">${escapeXml(`— ${q.source}`)}</text>
      <text x="590" y="2140" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="30" fill="${palette.muted}">${escapeXml(`${details.solar.day}/${details.solar.month}/${details.solar.year} · Âm lịch ${details.lunar.day}/${details.lunar.month} ${details.canChiYear}`)}</text>
    `;
  } else if (config.template === "uu-tien") {
    const rawLines = config.notes
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 5);
    const items =
      rawLines.length > 0
        ? rawLines
        : isEn
          ? ["Focus on one meaningful task", "Check in with family", "Drink water & rest well"]
          : ["Hoàn thành việc quan trọng nhất", "Gọi điện thăm gia đình", "Uống đủ nước & ngủ sớm"];
    bodyMarkup = `
      <rect x="92" y="990" width="995" height="980" rx="34" fill="${palette.cardBg}" stroke="${palette.rule}" stroke-width="2.5" />
      <text x="590" y="1090" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="54" fill="${palette.accent}">${isEn ? "TODAY'S PRIORITIES" : "VIỆC ƯU TIÊN HÔM NAY"}</text>
      <line x1="170" y1="1135" x2="1010" y2="1135" stroke="${palette.rule}" stroke-width="2" opacity="0.6" />
      ${items
        .map((ln, idx) => {
          const y = 1245 + idx * 125;
          const safe = escapeXml(ln.slice(0, 38));
          return `
            <rect x="155" y="${y - 38}" width="44" height="44" rx="10" fill="none" stroke="${palette.accent}" stroke-width="4" />
            <text x="230" y="${y}" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="40" fill="${palette.ink}">${safe}</text>
          `;
        })
        .join("")}
      <text x="590" y="2060" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="32" fill="${palette.muted}">${escapeXml(`${details.weekdayName} ${details.solar.day}/${details.solar.month} · ÂL ${details.lunar.day}/${details.lunar.month}`)}</text>
      <text x="590" y="2116" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="28" fill="${palette.muted}">${escapeXml(`${isEn ? "Good hours" : "Giờ tốt"}: ${goodHoursText}`)}</text>
    `;
  } else {
    // Lost phone / ICE contact card
    const owner = escapeXml(config.contactName.trim().slice(0, 38) || (isEn ? "Phone Owner" : "Chủ nhân thiết bị"));
    const phone = escapeXml(config.contactPhone.trim().slice(0, 28) || "0900 000 000");
    const extra = escapeXml(config.notes.trim().slice(0, 60) || (isEn ? "If found, please call this number. Thank you!" : "Nếu nhặt được máy, xin vui lòng liên hệ số trên. Xin cảm ơn!"));
    const extraLines = wrapText(extra, 34, 2);
    bodyMarkup = `
      <rect x="102" y="1080" width="975" height="860" rx="38" fill="${palette.cardBg}" stroke="${palette.accent}" stroke-width="4" />
      <rect x="102" y="1080" width="975" height="120" rx="34" fill="${palette.ribbonBg}" />
      <text x="590" y="1156" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="42" fill="${palette.ribbonText}" letter-spacing="4">${isEn ? "IN CASE OF LOST PHONE" : "THÔNG TIN LIÊN HỆ KHẨN"}</text>
      <text x="590" y="1380" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="68" fill="${palette.ink}">${owner}</text>
      <text x="590" y="1520" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="78" fill="${palette.accent}">${phone}</text>
      ${extraLines
        .map(
          (ln, i) =>
            `<text x="590" y="${1680 + i * 56}" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="38" fill="${palette.muted}">${ln}</text>`
        )
        .join("")}
      <text x="590" y="2060" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-size="30" fill="${palette.muted}">${escapeXml(`${details.solar.day}/${details.solar.month}/${details.solar.year} · ÂL ${details.lunar.day}/${details.lunar.month}`)}</text>
    `;
  }

  const isDongHoTheme = config.theme === "dong-ho" && !hasBgPhoto;
  const dongHoBorderMarkup = isDongHoTheme
    ? `<g opacity="0.72" fill="none">
    <rect x="36" y="36" width="${W - 72}" height="${H - 72}" rx="18" stroke="#A81D1A" stroke-width="2.6" />
    <rect x="52" y="52" width="${W - 104}" height="${H - 104}" rx="12" stroke="#C48A20" stroke-width="1.3" />
    <path d="M36 102 H102 V36 M${W - 36} 102 H${W - 102} V36 M36 ${H - 102} H102 V${H - 36} M${W - 36} ${H - 102} H${W - 102} V${H - 36}" stroke="#A81D1A" stroke-width="2.2" />
    <rect x="64" y="64" width="20" height="20" stroke="#A81D1A" stroke-width="1.8" />
    <rect x="${W - 84}" y="64" width="20" height="20" stroke="#A81D1A" stroke-width="1.8" />
    <rect x="64" y="${H - 84}" width="20" height="20" stroke="#A81D1A" stroke-width="1.8" />
    <rect x="${W - 84}" y="${H - 84}" width="20" height="20" stroke="#A81D1A" stroke-width="1.8" />
  </g>`
    : "";

  const bgLayerMarkup = bgUri
    ? `<image href="${escapeXml(bgUri)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" />
  <rect width="${W}" height="${H}" fill="#000000" opacity="${bgDimOpacity.toFixed(2)}" />
  <rect width="${W}" height="${H}" fill="url(#photoScrim)" />`
    : `<rect width="${W}" height="${H}" fill="url(#paperBg)" />
  ${isDongHoTheme ? `<rect width="${W}" height="${H}" fill="url(#diepShimmer)" />` : ""}
  <rect width="${W}" height="${H}" fill="url(#vignette)" />
  ${dongHoBorderMarkup}`;

  const topLineColor = hasBgPhoto ? "#FFFFFF" : palette.isDark ? "#F9EED2" : "#5A4738";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="paperBg" x1="0" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="${palette.bgTop}" />
      <stop offset="48%" stop-color="${palette.bgMid}" />
      <stop offset="100%" stop-color="${palette.bgBottom}" />
    </linearGradient>
    <linearGradient id="diepShimmer" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFDF2" stop-opacity="0.22" />
      <stop offset="32%" stop-color="#C48A20" stop-opacity="0.06" />
      <stop offset="56%" stop-color="#FFFDF2" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#A81D1A" stop-opacity="0.05" />
    </linearGradient>
    <linearGradient id="photoScrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.46" />
      <stop offset="38%" stop-color="#000000" stop-opacity="0.14" />
      <stop offset="66%" stop-color="#000000" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.44" />
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="48%" r="72%">
      <stop offset="65%" stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#2D1B0B" stop-opacity="${palette.isDark ? "0.42" : "0.14"}" />
    </radialGradient>
  </defs>
  ${bgLayerMarkup}
  <!-- Subtle header strip beneath Dynamic Island (above iOS clock) -->
  <text x="590" y="268" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="34" fill="${topLineColor}" opacity="0.94">${escapeXml(countdownLine)}</text>
  ${greetingMarkup}
  ${stickersMarkup}
  ${bodyMarkup}
</svg>`;
}
