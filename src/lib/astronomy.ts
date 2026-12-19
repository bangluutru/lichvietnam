import { jdFromDate, type SolarDate } from "./lunar";

export interface VnCity {
  id: string;
  nameVi: string;
  nameEn: string;
  lat: number;
  lon: number;
}

export const VN_CITIES: readonly VnCity[] = [
  { id: "hanoi", nameVi: "Hà Nội", nameEn: "Hanoi", lat: 21.0285, lon: 105.8542 },
  { id: "hcm", nameVi: "TP. Hồ Chí Minh", nameEn: "Ho Chi Minh City", lat: 10.8231, lon: 106.6297 },
  { id: "danang", nameVi: "Đà Nẵng", nameEn: "Da Nang", lat: 16.0544, lon: 108.2022 },
  { id: "hue", nameVi: "Huế", nameEn: "Hue", lat: 16.4637, lon: 107.5909 },
  { id: "haiphong", nameVi: "Hải Phòng", nameEn: "Hai Phong", lat: 20.8449, lon: 106.6881 },
  { id: "cantho", nameVi: "Cần Thơ", nameEn: "Can Tho", lat: 10.0452, lon: 105.7469 },
];

export const CITY_STORAGE_KEY = "lichvietnam_city_v1";

export function getCityById(id: string): VnCity {
  return VN_CITIES.find((c) => c.id === id) ?? VN_CITIES[0]!;
}

export function loadCityId(): string {
  try {
    const raw = window.localStorage.getItem(CITY_STORAGE_KEY);
    if (raw && VN_CITIES.some((c) => c.id === raw)) return raw;
  } catch {
    // ignore
  }
  return "hanoi";
}

export function saveCityId(id: string): void {
  try {
    window.localStorage.setItem(CITY_STORAGE_KEY, id);
  } catch {
    // ignore
  }
}

export interface MoonPhaseInfo {
  ageDays: number;
  phase: number; // 0..1
  illumination: number; // 0..100
  nameVi: string;
  nameEn: string;
  isFullOrNew: boolean;
}

const SYNODIC_MONTH = 29.530588853;
const KNOWN_NEW_MOON_JD = 2451550.1; // 2000-01-06 18:14 UT

export function getMoonPhase(dd: number, mm: number, yy: number): MoonPhaseInfo {
  const jd = jdFromDate(dd, mm, yy) + 0.2083; // approximate noon UTC+7
  const rawPhase = ((jd - KNOWN_NEW_MOON_JD) / SYNODIC_MONTH) % 1;
  const phase = rawPhase < 0 ? rawPhase + 1 : rawPhase;
  const ageDays = Math.round(phase * SYNODIC_MONTH * 10) / 10;
  const illumination = Math.round(((1 - Math.cos(phase * 2 * Math.PI)) / 2) * 100);

  let nameVi: string;
  let nameEn: string;
  if (phase < 0.03 || phase >= 0.97) {
    nameVi = "Trăng mới (Sóc)";
    nameEn = "New Moon";
  } else if (phase < 0.22) {
    nameVi = "Trăng lưỡi liềm đầu tháng";
    nameEn = "Waxing Crescent";
  } else if (phase < 0.28) {
    nameVi = "Thượng huyền";
    nameEn = "First Quarter";
  } else if (phase < 0.47) {
    nameVi = "Trăng khuyết tròn dần";
    nameEn = "Waxing Gibbous";
  } else if (phase < 0.53) {
    nameVi = "Trăng tròn (Vọng)";
    nameEn = "Full Moon";
  } else if (phase < 0.72) {
    nameVi = "Trăng khuyết cuối tháng";
    nameEn = "Waning Gibbous";
  } else if (phase < 0.78) {
    nameVi = "Hạ huyền";
    nameEn = "Last Quarter";
  } else {
    nameVi = "Trăng lưỡi liềm tàn";
    nameEn = "Waning Crescent";
  }

  return {
    ageDays,
    phase,
    illumination,
    nameVi,
    nameEn,
    isFullOrNew: phase < 0.04 || phase >= 0.96 || (phase > 0.46 && phase < 0.54),
  };
}

export interface SunTimesInfo {
  sunrise: string;
  sunset: string;
  solarNoon: string;
  daylightMinutes: number;
  daylightVi: string;
  daylightEn: string;
}

function formatMinutesAsHHMM(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * NOAA approximate sunrise/sunset algorithm adapted to local timezone (default UTC+7).
 */
export function getSunTimes(
  dd: number,
  mm: number,
  yy: number,
  lat: number,
  lon: number,
  tz = 7
): SunTimesInfo {
  const dayStart = Date.UTC(yy, mm - 1, dd);
  const yearStart = Date.UTC(yy, 0, 0);
  const doy = Math.floor((dayStart - yearStart) / 86400000);
  const gamma = ((2 * Math.PI) / 365) * (doy - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = (lat * Math.PI) / 180;
  const zenithRad = (90.833 * Math.PI) / 180;
  const cosHa = Math.max(
    -1,
    Math.min(
      1,
      Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) -
        Math.tan(latRad) * Math.tan(decl)
    )
  );
  const haDeg = (Math.acos(cosHa) * 180) / Math.PI;
  const solarNoonMin = 720 - 4 * lon - eqTime + tz * 60;
  const sunriseMin = solarNoonMin - 4 * haDeg;
  const sunsetMin = solarNoonMin + 4 * haDeg;
  const daylightMinutes = Math.max(0, Math.round(sunsetMin - sunriseMin));
  const dlH = Math.floor(daylightMinutes / 60);
  const dlM = daylightMinutes % 60;

  return {
    sunrise: formatMinutesAsHHMM(sunriseMin),
    sunset: formatMinutesAsHHMM(sunsetMin),
    solarNoon: formatMinutesAsHHMM(solarNoonMin),
    daylightMinutes,
    daylightVi: `${dlH}g ${String(dlM).padStart(2, "0")}p`,
    daylightEn: `${dlH}h ${String(dlM).padStart(2, "0")}m`,
  };
}

export interface FastingDayInfo {
  isFasting: boolean;
  regimes: string[];
  labelVi: string;
  labelEn: string;
}

export function getFastingDayInfo(
  lunarDay: number,
  daysInLunarMonth: number
): FastingDayInfo {
  const isLastDay = lunarDay === daysInLunarMonth;
  const regimes: string[] = [];

  if (lunarDay === 1 || lunarDay === 15) {
    regimes.push("Nhị trai");
  }
  if (lunarDay === 1 || lunarDay === 14 || lunarDay === 15 || isLastDay) {
    regimes.push("Tứ trai");
  }
  const lucTraiDays = [8, 14, 15, 23, daysInLunarMonth - 1, daysInLunarMonth];
  if (lucTraiDays.includes(lunarDay)) {
    regimes.push("Lục trai");
  }
  const thapTraiDays = [1, 8, 14, 15, 18, 23, 24, 28, 29, 30];
  if (thapTraiDays.includes(lunarDay)) {
    regimes.push("Thập trai");
  }

  return {
    isFasting: regimes.length > 0,
    regimes,
    labelVi:
      lunarDay === 1 || lunarDay === 15
        ? "Ngày chay (Nhị/Tứ/Thập trai)"
        : regimes.length > 0
          ? `Ngày chay (${regimes.join(", ")})`
          : "Không phải ngày chay định kỳ",
    labelEn:
      lunarDay === 1 || lunarDay === 15
        ? "Fasting Day (New/Full Moon)"
        : regimes.length > 0
          ? `Fasting Day (${regimes.join(", ")})`
          : "Regular Day",
  };
}

export interface BiorhythmPoint {
  dayOffset: number;
  solar: SolarDate;
  physical: number;
  emotional: number;
  intellectual: number;
  average: number;
}

export function getBiorhythm(
  birthSolar: SolarDate,
  targetSolar: SolarDate
): { current: BiorhythmPoint; series: BiorhythmPoint[] } {
  const birthJd = jdFromDate(birthSolar.day, birthSolar.month, birthSolar.year);
  const targetJd = jdFromDate(targetSolar.day, targetSolar.month, targetSolar.year);

  const calcAt = (offset: number): BiorhythmPoint => {
    const days = Math.max(0, targetJd - birthJd + offset);
    const physical = Math.round(Math.sin((2 * Math.PI * days) / 23) * 100);
    const emotional = Math.round(Math.sin((2 * Math.PI * days) / 28) * 100);
    const intellectual = Math.round(Math.sin((2 * Math.PI * days) / 33) * 100);
    const average = Math.round((physical + emotional + intellectual) / 3);
    const d = new Date(
      Date.UTC(targetSolar.year, targetSolar.month - 1, targetSolar.day + offset)
    );
    return {
      dayOffset: offset,
      solar: {
        day: d.getUTCDate(),
        month: d.getUTCMonth() + 1,
        year: d.getUTCFullYear(),
      },
      physical,
      emotional,
      intellectual,
      average,
    };
  };

  const series: BiorhythmPoint[] = [];
  for (let i = -7; i <= 7; i++) {
    series.push(calcAt(i));
  }
  return { current: calcAt(0), series };
}

export interface LyThuanPhongItem {
  pairLabel: string;
  timeRange: string;
  palace: string;
  rating: "cat" | "binh" | "hung";
  summaryVi: string;
  summaryEn: string;
}

const LTP_PALACES = [
  {
    palace: "Đại An",
    rating: "cat" as const,
    summaryVi: "Tốt lành, mọi việc an ổn, xuất hành gặp quý nhân hướng Tây Nam.",
    summaryEn: "Great peace; calm progress and safe travel.",
  },
  {
    palace: "Lưu Niên",
    rating: "binh" as const,
    summaryVi: "Sự việc dễ chậm lại, không nên vội vàng tranh chấp.",
    summaryEn: "Slow momentum; avoid rushing big commitments.",
  },
  {
    palace: "Tốc Hỷ",
    rating: "cat" as const,
    summaryVi: "Tin vui đến nhanh, tốt vào buổi sáng, cầu tài hướng Nam.",
    summaryEn: "Swift good news; especially favorable in the morning.",
  },
  {
    palace: "Xích Khẩu",
    rating: "hung" as const,
    summaryVi: "Phòng khẩu thiệt tranh cãi, thận trọng lời nói và giao tiếp.",
    summaryEn: "Beware arguments and misunderstandings.",
  },
  {
    palace: "Tiểu Cát",
    rating: "cat" as const,
    summaryVi: "May mắn nhỏ mà bền, buôn bán hanh thông, gia đạo hòa thuận.",
    summaryEn: "Steady small blessings; good for commerce and family.",
  },
  {
    palace: "Không Vong",
    rating: "hung" as const,
    summaryVi: "Cầu tài khó thành, tránh xuất hành xa hoặc ký kết trọng đại.",
    summaryEn: "Unfavorable for major travel or big deals.",
  },
];

const LTP_SLOTS = [
  { pairLabel: "Tý / Ngọ", timeRange: "23-01h & 11-13h" },
  { pairLabel: "Sửu / Mùi", timeRange: "01-03h & 13-15h" },
  { pairLabel: "Dần / Thân", timeRange: "03-05h & 15-17h" },
  { pairLabel: "Mão / Dậu", timeRange: "05-07h & 17-19h" },
  { pairLabel: "Thìn / Tuất", timeRange: "07-09h & 19-21h" },
  { pairLabel: "Tỵ / Hợi", timeRange: "09-11h & 21-23h" },
];

export function getLyThuanPhongHours(
  lunarMonth: number,
  lunarDay: number
): LyThuanPhongItem[] {
  return LTP_SLOTS.map((slot, idx) => {
    const pIdx = ((lunarMonth - 1) + (lunarDay - 1) + idx) % 6;
    const info = LTP_PALACES[pIdx] ?? LTP_PALACES[0]!;
    return {
      pairLabel: slot.pairLabel,
      timeRange: slot.timeRange,
      palace: info.palace,
      rating: info.rating,
      summaryVi: info.summaryVi,
      summaryEn: info.summaryEn,
    };
  });
}
