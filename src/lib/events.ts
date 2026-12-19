import {
  convertLunar2Solar,
  getDaysInLunarMonth,
  getLeapMonthInLunarYear,
  jdFromDate,
  type SolarDate,
} from "./lunar";
import { loadMemorials, type MemorialEntry } from "./sogio";

export type EventCategory =
  | "gio"
  | "sinh_nhat"
  | "le_tet"
  | "ky_thi"
  | "du_lich"
  | "tai_chinh"
  | "ky_niem";

export const EVENT_CATEGORY_LABELS: Record<EventCategory, { vi: string; en: string }> = {
  gio: { vi: "Ngày giỗ", en: "Memorial" },
  sinh_nhat: { vi: "Sinh nhật", en: "Birthday" },
  le_tet: { vi: "Lễ / Tết", en: "Holiday" },
  ky_thi: { vi: "Kỳ thi / Mốc lớn", en: "Exam / Milestone" },
  du_lich: { vi: "Chuyến đi", en: "Trip" },
  tai_chinh: { vi: "Lương / Gia hạn", en: "Payday / Renewal" },
  ky_niem: { vi: "Kỷ niệm", en: "Anniversary" },
};

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  calendarType: "lunar" | "solar";
  day: number;
  month: number;
  year?: number;
  leap?: boolean;
  repeatYearly: boolean;
  mode: "countdown" | "countup";
  relation?: string;
  location?: string;
  notes?: string;
  isBuiltIn?: boolean;
}

export interface EventOccurrence {
  event: EventItem;
  targetSolar: SolarDate;
  daysDiff: number; // >= 0 for countdown days left; >= 0 for countup elapsed days
  effectiveLunarDay?: number;
  effectiveLunarLeap?: boolean;
  labelVi: string;
  labelEn: string;
}

export const EVENTS_STORAGE_KEY = "lichvietnam_events_v2";
const MAX_EVENTS = 250;

const VALID_CATEGORIES = new Set<EventCategory>([
  "gio",
  "sinh_nhat",
  "le_tet",
  "ky_thi",
  "du_lich",
  "tai_chinh",
  "ky_niem",
]);

export function sanitizeEventItem(raw: unknown): EventItem | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim().slice(0, 64) : "";
  const title = typeof obj.title === "string" ? obj.title.trim().slice(0, 120) : "";
  const catRaw = String(obj.category || "ky_niem") as EventCategory;
  const category: EventCategory = VALID_CATEGORIES.has(catRaw) ? catRaw : "ky_niem";
  const calendarType: "lunar" | "solar" = obj.calendarType === "lunar" ? "lunar" : "solar";
  const mode: "countdown" | "countup" = obj.mode === "countup" ? "countup" : "countdown";
  const day = Number(obj.day);
  const month = Number(obj.month);
  const repeatYearly = obj.repeatYearly !== undefined ? Boolean(obj.repeatYearly) : true;

  if (!id || !title) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Number.isInteger(day) || day < 1 || day > (calendarType === "lunar" ? 30 : 31)) {
    return null;
  }

  const item: EventItem = {
    id,
    title,
    category,
    calendarType,
    day,
    month,
    leap: Boolean(obj.leap),
    repeatYearly,
    mode,
  };

  if (obj.year !== undefined && obj.year !== null && obj.year !== "") {
    const y = Number(obj.year);
    if (Number.isInteger(y) && y >= 1800 && y <= 2100) {
      item.year = y;
    }
  }
  if (typeof obj.relation === "string" && obj.relation.trim()) {
    item.relation = obj.relation.trim().slice(0, 60);
  }
  if (typeof obj.location === "string" && obj.location.trim()) {
    item.location = obj.location.trim().slice(0, 120);
  }
  if (typeof obj.notes === "string" && obj.notes.trim()) {
    item.notes = obj.notes.trim().slice(0, 400);
  }

  return item;
}

export function memorialToEvent(m: MemorialEntry): EventItem {
  return {
    id: m.id,
    title: m.name,
    category: "gio",
    calendarType: "lunar",
    day: m.lunarDay,
    month: m.lunarMonth,
    year: m.deathYear,
    leap: m.lunarLeap,
    repeatYearly: true,
    mode: "countdown",
    relation: m.relation,
    location: m.location,
    notes: m.notes,
  };
}

export function eventToMemorial(e: EventItem): MemorialEntry {
  return {
    id: e.id,
    name: e.title,
    relation: e.relation || "Gia tiên",
    lunarDay: e.day,
    lunarMonth: e.month,
    lunarLeap: Boolean(e.leap),
    deathYear: e.year,
    location: e.location,
    notes: e.notes,
  };
}

export function loadEvents(): EventItem[] {
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const list: EventItem[] = [];
        for (const item of parsed) {
          const clean = sanitizeEventItem(item);
          if (clean) list.push(clean);
          if (list.length >= MAX_EVENTS) break;
        }
        return list;
      }
    }
    // Migrate legacy Sổ Giỗ v1 if present
    const legacy = loadMemorials();
    if (legacy.length > 0) {
      const migrated = legacy.map(memorialToEvent);
      saveEvents(migrated);
      return migrated;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveEvents(events: EventItem[]): void {
  try {
    const clean = events
      .filter((e) => !e.isBuiltIn)
      .map((e) => sanitizeEventItem(e))
      .filter((e): e is EventItem => e !== null)
      .slice(0, MAX_EVENTS);
    window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore storage quota errors
  }
}

function resolveLunarSolar(
  day: number,
  month: number,
  leap: boolean,
  lunarYear: number
): { solar: SolarDate; effectiveDay: number; effectiveLeap: boolean } {
  const leapInYear = getLeapMonthInLunarYear(lunarYear, 7);
  const effectiveLeap = leap && leapInYear === month;
  const maxDays = getDaysInLunarMonth(month, lunarYear, effectiveLeap, 7);
  const effectiveDay = maxDays === 29 && day === 30 ? 29 : day;
  return {
    solar: convertLunar2Solar(effectiveDay, month, lunarYear, effectiveLeap, 7),
    effectiveDay,
    effectiveLeap,
  };
}

export function resolveEventOccurrence(
  event: EventItem,
  todaySolar: SolarDate
): EventOccurrence {
  const todayJd = jdFromDate(todaySolar.day, todaySolar.month, todaySolar.year);

  if (event.mode === "countup") {
    const originYear = event.year ?? todaySolar.year;
    let originSolar: SolarDate;
    if (event.calendarType === "lunar") {
      originSolar = resolveLunarSolar(event.day, event.month, Boolean(event.leap), originYear).solar;
    } else {
      originSolar = { day: event.day, month: event.month, year: originYear };
    }
    const originJd = jdFromDate(originSolar.day, originSolar.month, originSolar.year);
    const elapsed = Math.max(0, todayJd - originJd);
    return {
      event,
      targetSolar: originSolar,
      daysDiff: elapsed,
      labelVi: elapsed === 0 ? "Bắt đầu hôm nay" : `Đã qua ${elapsed} ngày`,
      labelEn: elapsed === 0 ? "Started today" : `${elapsed} days elapsed`,
    };
  }

  // Countdown mode
  let targetSolar: SolarDate;
  let targetLunarYear = todaySolar.year;
  let effectiveLunarDay: number | undefined;
  let effectiveLunarLeap: boolean | undefined;

  if (!event.repeatYearly && event.year !== undefined) {
    if (event.calendarType === "lunar") {
      const r = resolveLunarSolar(event.day, event.month, Boolean(event.leap), event.year);
      targetSolar = r.solar;
      effectiveLunarDay = r.effectiveDay;
      effectiveLunarLeap = r.effectiveLeap;
      targetLunarYear = event.year;
    } else {
      targetSolar = { day: event.day, month: event.month, year: event.year };
    }
    const tJd = jdFromDate(targetSolar.day, targetSolar.month, targetSolar.year);
    const diff = tJd - todayJd;
    return {
      event,
      targetSolar,
      daysDiff: Math.max(0, diff),
      effectiveLunarDay,
      effectiveLunarLeap,
      labelVi: diff === 0 ? "Hôm nay" : diff > 0 ? `Còn ${diff} ngày` : `Đã qua ${Math.abs(diff)} ngày`,
      labelEn: diff === 0 ? "Today" : diff > 0 ? `${diff} days left` : `${Math.abs(diff)} days ago`,
    };
  }

  if (event.calendarType === "lunar") {
    let tryYear = todaySolar.year - 1;
    let resolved = resolveLunarSolar(event.day, event.month, Boolean(event.leap), tryYear);
    let tJd = jdFromDate(resolved.solar.day, resolved.solar.month, resolved.solar.year);
    for (let i = 0; i < 3; i++) {
      if (tJd >= todayJd) break;
      tryYear += 1;
      resolved = resolveLunarSolar(event.day, event.month, Boolean(event.leap), tryYear);
      tJd = jdFromDate(resolved.solar.day, resolved.solar.month, resolved.solar.year);
    }
    targetSolar = resolved.solar;
    effectiveLunarDay = resolved.effectiveDay;
    effectiveLunarLeap = resolved.effectiveLeap;
    targetLunarYear = tryYear;
    const diff = Math.max(0, tJd - todayJd);
    let extraVi = "";
    if (event.category === "gio" && event.year !== undefined) {
      const years = targetLunarYear - event.year;
      if (years === 1) extraVi = " · Giỗ đầu";
      else if (years === 2) extraVi = " · Giỗ hết";
      else if (years > 2) extraVi = ` · Giỗ năm thứ ${years}`;
    }
    return {
      event,
      targetSolar,
      daysDiff: diff,
      effectiveLunarDay,
      effectiveLunarLeap,
      labelVi: (diff === 0 ? "Hôm nay" : `Còn ${diff} ngày`) + extraVi,
      labelEn: diff === 0 ? "Today" : `${diff} days left`,
    };
  }

  // Yearly solar event
  let tryYear = todaySolar.year;
  let maxD = new Date(Date.UTC(tryYear, event.month, 0)).getUTCDate();
  targetSolar = { day: Math.min(event.day, maxD), month: event.month, year: tryYear };
  let tJd = jdFromDate(targetSolar.day, targetSolar.month, targetSolar.year);
  if (tJd < todayJd) {
    tryYear += 1;
    maxD = new Date(Date.UTC(tryYear, event.month, 0)).getUTCDate();
    targetSolar = { day: Math.min(event.day, maxD), month: event.month, year: tryYear };
    tJd = jdFromDate(targetSolar.day, targetSolar.month, targetSolar.year);
  }
  const diff = Math.max(0, tJd - todayJd);
  return {
    event,
    targetSolar,
    daysDiff: diff,
    labelVi: diff === 0 ? "Hôm nay" : `Còn ${diff} ngày`,
    labelEn: diff === 0 ? "Today" : `${diff} days left`,
  };
}

export function getBuiltInHolidayCountdowns(todaySolar: SolarDate): EventOccurrence[] {
  const builtIn: EventItem[] = [
    { id: "builtin-tet", title: "Tết Nguyên Đán", category: "le_tet", calendarType: "lunar", day: 1, month: 1, repeatYearly: true, mode: "countdown", isBuiltIn: true },
    { id: "builtin-newyear", title: "Tết Dương Lịch", category: "le_tet", calendarType: "solar", day: 1, month: 1, repeatYearly: true, mode: "countdown", isBuiltIn: true },
    { id: "builtin-nguyen-tieu", title: "Rằm Tháng Giêng", category: "le_tet", calendarType: "lunar", day: 15, month: 1, repeatYearly: true, mode: "countdown", isBuiltIn: true },
    { id: "builtin-gio-to", title: "Giỗ Tổ Hùng Vương", category: "le_tet", calendarType: "lunar", day: 10, month: 3, repeatYearly: true, mode: "countdown", isBuiltIn: true },
    { id: "builtin-trung-thu", title: "Tết Trung Thu", category: "le_tet", calendarType: "lunar", day: 15, month: 8, repeatYearly: true, mode: "countdown", isBuiltIn: true },
    { id: "builtin-noel", title: "Giáng Sinh", category: "le_tet", calendarType: "solar", day: 25, month: 12, repeatYearly: true, mode: "countdown", isBuiltIn: true },
  ];

  return builtIn
    .map((ev) => resolveEventOccurrence(ev, todaySolar))
    .sort((a, b) => a.daysDiff - b.daysDiff);
}

export const SAMPLE_EVENTS: readonly EventItem[] = [
  {
    id: "sample-ong-noi",
    title: "Giỗ Cụ Trần Văn Minh",
    category: "gio",
    calendarType: "lunar",
    day: 14,
    month: 3,
    year: 2014,
    leap: false,
    repeatYearly: true,
    mode: "countdown",
    relation: "Ông Nội",
    location: "Nhà thờ họ",
    notes: "Cúng cơm chay buổi trưa, hoa cúc vàng và trầu cau.",
  },
  {
    id: "sample-sn-ba",
    title: "Sinh nhật ba",
    category: "sinh_nhat",
    calendarType: "solar",
    day: 24,
    month: 12,
    repeatYearly: true,
    mode: "countdown",
    notes: "Chuẩn bị bánh kem và bữa tối gia đình.",
  },
  {
    id: "sample-ky-niem",
    title: "Ngày cưới ba mẹ",
    category: "ky_niem",
    calendarType: "solar",
    day: 10,
    month: 5,
    year: 1995,
    repeatYearly: false,
    mode: "countup",
    notes: "Ghi dấu chặng đường gia đình.",
  },
];
