/**
 * Canonical Vietnamese Astronomical Lunar Calendar (UTC+7 / Vietnam ICT)
 * Based on Jean Meeus astronomical algorithms as adapted by Ho Ngoc Duc.
 */

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  jd: number;
}

export interface SolarDate {
  day: number;
  month: number;
  year: number;
}

const PI = Math.PI;
const DEFAULT_TIMEZONE = 7;

function INT(d: number): number {
  return Math.floor(d);
}

/**
 * Compute Julian Day Number from Gregorian/Julian calendar date.
 */
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    INT((153 * m + 2) / 5) +
    365 * y +
    INT(y / 4) -
    INT(y / 100) +
    INT(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

/**
 * Convert Julian Day Number back to Solar (dd/mm/yy).
 */
export function jdToDate(jd: number): SolarDate {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = INT((4 * c + 3) / 1461);
  const e = c - INT((1461 * d) / 4);
  const m = INT((5 * e + 2) / 153);
  const day = e - INT((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * INT(m / 10);
  const year = b * 100 + d - 4800 + INT(m / 10);
  return { day, month, year };
}

/**
 * Compute the Julian day number of the k-th new moon after 1900-01-01 13:51 GMT,
 * adjusted to the given local timezone (default UTC+7 for Vietnam).
 */
export function getNewMoonDay(k: number, timeZone = DEFAULT_TIMEZONE): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 =
    2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) +
    0.0021 * Math.sin(2 * dr * M);
  C1 =
    C1 -
    0.4068 * Math.sin(Mpr * dr) +
    0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 =
    C1 +
    0.0104 * Math.sin(dr * 2 * F) -
    0.0051 * Math.sin(dr * (M + Mpr));
  C1 =
    C1 -
    0.0074 * Math.sin(dr * (M - Mpr)) +
    0.0004 * Math.sin(dr * (2 * F + M));
  C1 =
    C1 -
    0.0004 * Math.sin(dr * (2 * F - M)) -
    0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 =
    C1 +
    0.001 * Math.sin(dr * (2 * F - Mpr)) +
    0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat: number;
  if (T < -11) {
    deltat =
      0.001 +
      0.000839 * T +
      0.0002261 * T2 -
      0.00000845 * T3 -
      0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  const JdNew = Jd1 + C1 - deltat;
  return INT(JdNew + 0.5 + timeZone / 24);
}

/**
 * Compute Sun ecliptic longitude in degrees [0, 360) at 00:00 local time on Julian day jdn.
 */
export function getSunLongitudeDeg(
  jdn: number,
  timeZone = DEFAULT_TIMEZONE
): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M =
    357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL =
    DL +
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let L = L0 + DL;
  L = L - 360 * INT(L / 360);
  if (L < 0) L += 360;
  return L;
}

/**
 * Compute Sun longitude sector (0..11, each 30 degrees) at 00:00 local time on Julian day jdn.
 */
export function getSunLongitude(
  jdn: number,
  timeZone = DEFAULT_TIMEZONE
): number {
  const deg = getSunLongitudeDeg(jdn, timeZone);
  return INT(deg / 30);
}

/**
 * Find the start (Julian Day) of Lunar Month 11 containing Winter Solstice in solar year yy.
 */
export function getLunarMonth11(
  yy: number,
  timeZone = DEFAULT_TIMEZONE
): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

/**
 * Find the offset of the leap month starting after lunar month 11 (a11).
 */
export function getLeapMonthOffset(
  a11: number,
  timeZone = DEFAULT_TIMEZONE
): number {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

/**
 * Convert Solar date (dd/mm/yy) to Vietnamese Lunar date (UTC+7 by default).
 */
export function convertSolar2Lunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = DEFAULT_TIMEZONE
): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap,
    jd: dayNumber,
  };
}

/**
 * Convert Vietnamese Lunar date to Solar date (UTC+7 by default).
 */
export function convertLunar2Solar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  timeZone = DEFAULT_TIMEZONE
): SolarDate {
  let a11: number;
  let b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (lunarLeap && lunarMonth !== leapMonth) {
      return { day: 0, month: 0, year: 0 };
    } else if (lunarLeap || off >= leapOff) {
      off += 1;
    }
  }
  const monthStart = getNewMoonDay(k + off, timeZone);
  return jdToDate(monthStart + lunarDay - 1);
}

/**
 * Get the number of days in a Gregorian month (1-12).
 */
export function getDaysInSolarMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Check if a Solar date is a valid Gregorian calendar date.
 */
export function isValidSolarDate(dd: number, mm: number, yy: number): boolean {
  if (!Number.isInteger(dd) || !Number.isInteger(mm) || !Number.isInteger(yy)) {
    return false;
  }
  if (yy < 1900 || yy > 2100 || mm < 1 || mm > 12 || dd < 1) {
    return false;
  }
  return dd <= getDaysInSolarMonth(mm, yy);
}

/**
 * Return today's date in Asia/Ho_Chi_Minh (UTC+7) regardless of browser timezone.
 */
export function getTodayVietnam(): SolarDate {
  try {
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const [yStr, mStr, dStr] = formatted.split("-");
    const year = Number(yStr);
    const month = Number(mStr);
    const day = Number(dStr);
    if (isValidSolarDate(day, month, year)) {
      return { day, month, year };
    }
  } catch {
    // Fallback below
  }
  const now = new Date();
  const vnMs = now.getTime() + 7 * 3600 * 1000;
  const vnDate = new Date(vnMs);
  return {
    day: vnDate.getUTCDate(),
    month: vnDate.getUTCMonth() + 1,
    year: vnDate.getUTCFullYear(),
  };
}

/**
 * Check which lunar month (1-12) is a leap month in a lunar year, or null if none.
 */
export function getLeapMonthInLunarYear(
  lunarYear: number,
  timeZone = DEFAULT_TIMEZONE
): number | null {
  const a11 = getLunarMonth11(lunarYear - 1, timeZone);
  const b11 = getLunarMonth11(lunarYear, timeZone);
  if (b11 - a11 <= 365) return null;
  const leapOff = getLeapMonthOffset(a11, timeZone);
  let leapMonth = leapOff - 2;
  if (leapMonth < 0) leapMonth += 12;
  return leapMonth === 0 ? 12 : leapMonth;
}

/**
 * Check how many days a given lunar month has (29 or 30).
 */
export function getDaysInLunarMonth(
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: boolean,
  timeZone = DEFAULT_TIMEZONE
): number {
  const s30 = convertLunar2Solar(30, lunarMonth, lunarYear, lunarLeap, timeZone);
  if (s30.year === 0) return 0;
  const check = convertSolar2Lunar(s30.day, s30.month, s30.year, timeZone);
  return check.day === 30 && check.month === lunarMonth && check.leap === lunarLeap
    ? 30
    : 29;
}
