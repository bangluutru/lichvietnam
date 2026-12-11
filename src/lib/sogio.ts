import {
  convertLunar2Solar,
  getDaysInLunarMonth,
  getLeapMonthInLunarYear,
  jdFromDate,
  type SolarDate,
} from "./lunar";

export interface MemorialEntry {
  id: string;
  name: string;
  relation: string;
  lunarDay: number;
  lunarMonth: number;
  lunarLeap: boolean;
  deathYear?: number;
  location?: string;
  notes?: string;
}

export interface MemorialOccurrence {
  entry: MemorialEntry;
  nextSolar: SolarDate;
  targetLunarYear: number;
  effectiveLunarDay: number;
  effectiveLunarLeap: boolean;
  daysRemaining: number;
  anniversaryYears: number | null;
  anniversaryLabel: string;
}

export const SOGIO_STORAGE_KEY = "lichvietnam_sogio_v1";
const MAX_MEMORIALS = 200;

export function sanitizeMemorialEntry(raw: unknown): MemorialEntry | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim().slice(0, 64) : "";
  const name = typeof obj.name === "string" ? obj.name.trim().slice(0, 120) : "";
  const relation = typeof obj.relation === "string" ? obj.relation.trim().slice(0, 60) : "";
  const lunarDay = Number(obj.lunarDay);
  const lunarMonth = Number(obj.lunarMonth);
  const lunarLeap = Boolean(obj.lunarLeap);

  if (!id || !name) return null;
  if (!Number.isInteger(lunarDay) || lunarDay < 1 || lunarDay > 30) return null;
  if (!Number.isInteger(lunarMonth) || lunarMonth < 1 || lunarMonth > 12) return null;

  const entry: MemorialEntry = {
    id,
    name,
    relation: relation || "Gia tiên",
    lunarDay,
    lunarMonth,
    lunarLeap,
  };

  if (obj.deathYear !== undefined && obj.deathYear !== null && obj.deathYear !== "") {
    const dy = Number(obj.deathYear);
    if (Number.isInteger(dy) && dy >= 1800 && dy <= 2100) {
      entry.deathYear = dy;
    }
  }
  if (typeof obj.location === "string" && obj.location.trim()) {
    entry.location = obj.location.trim().slice(0, 120);
  }
  if (typeof obj.notes === "string" && obj.notes.trim()) {
    entry.notes = obj.notes.trim().slice(0, 400);
  }

  return entry;
}

export function loadMemorials(): MemorialEntry[] {
  try {
    const raw = window.localStorage.getItem(SOGIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: MemorialEntry[] = [];
    for (const item of parsed) {
      const clean = sanitizeMemorialEntry(item);
      if (clean) valid.push(clean);
      if (valid.length >= MAX_MEMORIALS) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveMemorials(entries: MemorialEntry[]): void {
  try {
    const sanitized = entries
      .map((e) => sanitizeMemorialEntry(e))
      .filter((e): e is MemorialEntry => e !== null)
      .slice(0, MAX_MEMORIALS);
    window.localStorage.setItem(SOGIO_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

function resolveMemorialSolarInLunarYear(
  entry: MemorialEntry,
  lunarYear: number
): { solar: SolarDate; effectiveDay: number; effectiveLeap: boolean } {
  const leapInYear = getLeapMonthInLunarYear(lunarYear, 7);
  const effectiveLeap = entry.lunarLeap && leapInYear === entry.lunarMonth;
  const maxDays = getDaysInLunarMonth(entry.lunarMonth, lunarYear, effectiveLeap, 7);
  const effectiveDay = maxDays === 29 && entry.lunarDay === 30 ? 29 : entry.lunarDay;
  const solar = convertLunar2Solar(
    effectiveDay,
    entry.lunarMonth,
    lunarYear,
    effectiveLeap,
    7
  );
  return { solar, effectiveDay, effectiveLeap };
}

export function getNextMemorialOccurrence(
  entry: MemorialEntry,
  todaySolar: SolarDate
): MemorialOccurrence {
  const todayJd = jdFromDate(todaySolar.day, todaySolar.month, todaySolar.year);
  let targetYear = todaySolar.year - 1;
  let resolved = resolveMemorialSolarInLunarYear(entry, targetYear);
  let targetJd = jdFromDate(
    resolved.solar.day,
    resolved.solar.month,
    resolved.solar.year
  );

  for (let attempt = 0; attempt < 3; attempt++) {
    if (targetJd >= todayJd) break;
    targetYear += 1;
    resolved = resolveMemorialSolarInLunarYear(entry, targetYear);
    targetJd = jdFromDate(
      resolved.solar.day,
      resolved.solar.month,
      resolved.solar.year
    );
  }

  const daysRemaining = Math.max(0, targetJd - todayJd);
  const anniversaryYears =
    entry.deathYear !== undefined ? targetYear - entry.deathYear : null;

  let anniversaryLabel = "Giỗ thường niên";
  if (anniversaryYears !== null) {
    if (anniversaryYears === 1) anniversaryLabel = "Giỗ đầu (Tiểu tường)";
    else if (anniversaryYears === 2) anniversaryLabel = "Giỗ hết (Đại tường)";
    else if (anniversaryYears > 2) anniversaryLabel = `Giỗ năm thứ ${anniversaryYears}`;
    else anniversaryLabel = "Ngày giỗ";
  }

  return {
    entry,
    nextSolar: resolved.solar,
    targetLunarYear: targetYear,
    effectiveLunarDay: resolved.effectiveDay,
    effectiveLunarLeap: resolved.effectiveLeap,
    daysRemaining,
    anniversaryYears,
    anniversaryLabel,
  };
}

export function exportMemorialsToJson(entries: MemorialEntry[]): string {
  return JSON.stringify(entries, null, 2);
}

export function parseMemorialsJson(raw: string): {
  entries: MemorialEntry[];
  error: string | null;
} {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { entries: [], error: "Tệp JSON phải là danh sách mảng hợp lệ." };
    }
    const entries: MemorialEntry[] = [];
    for (const item of parsed) {
      const clean = sanitizeMemorialEntry(item);
      if (clean) entries.push(clean);
      if (entries.length >= MAX_MEMORIALS) break;
    }
    if (entries.length === 0 && parsed.length > 0) {
      return { entries: [], error: "Không tìm thấy bản ghi ngày giỗ hợp lệ trong tệp." };
    }
    return { entries, error: null };
  } catch {
    return { entries: [], error: "Không thể đọc tệp JSON. Vui lòng kiểm tra định dạng." };
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function exportMemorialsToIcs(
  entries: MemorialEntry[],
  todaySolar: SolarDate
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lich Viet Nam//So Gio Gia Toc//VI",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const entry of entries) {
    const occ = getNextMemorialOccurrence(entry, todaySolar);
    const dtStart = `${occ.nextSolar.year}${pad2(occ.nextSolar.month)}${pad2(occ.nextSolar.day)}`;
    const nextDay = new Date(
      Date.UTC(occ.nextSolar.year, occ.nextSolar.month - 1, occ.nextSolar.day + 1)
    );
    const dtEnd = `${nextDay.getUTCFullYear()}${pad2(nextDay.getUTCMonth() + 1)}${pad2(
      nextDay.getUTCDate()
    )}`;
    const summary = `Ngày giỗ: ${entry.name} (${entry.relation})`;
    const descParts = [
      `Ngày Âm lịch: ${entry.lunarDay}/${entry.lunarMonth}${entry.lunarLeap ? " nhuận" : ""}`,
      occ.anniversaryLabel,
      entry.notes ? `Ghi chú: ${entry.notes}` : "",
    ].filter(Boolean);

    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${escapeIcsText(entry.id)}@lichvietnam.local`);
    lines.push(`DTSTAMP:${dtStart}T000000Z`);
    lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
    lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcsText(summary)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(descParts.join(" — "))}`);
    if (entry.location) {
      lines.push(`LOCATION:${escapeIcsText(entry.location)}`);
    }
    lines.push("BEGIN:VALARM");
    lines.push("ACTION:DISPLAY");
    lines.push(`DESCRIPTION:${escapeIcsText(`Nhắc trước 3 ngày: ${summary}`)}`);
    lines.push("TRIGGER:-P3D");
    lines.push("END:VALARM");
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export const SAMPLE_MEMORIALS: readonly MemorialEntry[] = [
  {
    id: "sample-ong-noi",
    name: "Cụ Trần Văn Minh",
    relation: "Ông Nội",
    lunarDay: 14,
    lunarMonth: 3,
    lunarLeap: false,
    deathYear: 2014,
    location: "Nhà thờ họ",
    notes: "Cúng cơm chay buổi trưa, hoa cúc vàng và trầu cau.",
  },
  {
    id: "sample-ba-ngoai",
    name: "Cụ Nguyễn Thị Lan",
    relation: "Bà Ngoại",
    lunarDay: 22,
    lunarMonth: 8,
    lunarLeap: false,
    deathYear: 2019,
    location: "Tư gia",
    notes: "Con cháu tập trung đông đủ từ 10 giờ sáng.",
  },
  {
    id: "sample-chu-bac",
    name: "Bác Trần Văn Hùng",
    relation: "Bác Cả",
    lunarDay: 9,
    lunarMonth: 11,
    lunarLeap: false,
    deathYear: 2021,
    location: "Quê nhà",
    notes: "Chuẩn bị lễ mặn truyền thống.",
  },
];
