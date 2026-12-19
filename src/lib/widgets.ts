export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority: "high" | "normal";
}

export interface HabitItem {
  id: string;
  titleVi: string;
  titleEn: string;
}

export type MoodValue = "vui" | "binh" | "met" | "biet_on";

export interface DailyHabitLog {
  completedIds: string[];
  mood: MoodValue | null;
}

export interface EnabledWidgets {
  upNext: boolean;
  weatherAstro: boolean;
  buddhaQuote: boolean;
  todoHabits: boolean;
  focusTimer: boolean;
  notesCounter: boolean;
  photoCollage: boolean;
}

export interface WidgetState {
  todos: TodoItem[];
  habits: HabitItem[];
  habitLogs: Record<string, DailyHabitLog>; // keyed YYYY-MM-DD
  quickNote: string;
  counterValue: number;
  counterLabel: string;
  enabled: EnabledWidgets;
}

export const WIDGETS_STORAGE_KEY = "lichvietnam_widgets_v1";

export const DEFAULT_HABITS: HabitItem[] = [
  { id: "h-water", titleVi: "Uống đủ 2L nước", titleEn: "Drink 2L water" },
  { id: "h-walk", titleVi: "Đi bộ / vận động 20p", titleEn: "Walk 20 min" },
  { id: "h-read", titleVi: "Đọc sách / tĩnh tâm", titleEn: "Read or reflect" },
];

export const DEFAULT_ENABLED_WIDGETS: EnabledWidgets = {
  upNext: true,
  weatherAstro: true,
  buddhaQuote: true,
  todoHabits: true,
  focusTimer: true,
  notesCounter: true,
  photoCollage: true,
};

export const DEFAULT_WIDGET_STATE: WidgetState = {
  todos: [
    { id: "t-1", text: "Thắp hương & dọn dẹp bàn thờ", done: false, priority: "high" },
    { id: "t-2", text: "Gọi điện thăm gia đình", done: false, priority: "normal" },
  ],
  habits: DEFAULT_HABITS,
  habitLogs: {},
  quickNote: "",
  counterValue: 0,
  counterLabel: "Ly nước / Lần tụng / Bước mục tiêu",
  enabled: DEFAULT_ENABLED_WIDGETS,
};

export function sanitizeWidgetState(raw: unknown): WidgetState {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_WIDGET_STATE;
  }
  const obj = raw as Record<string, unknown>;

  const todos: TodoItem[] = [];
  if (Array.isArray(obj.todos)) {
    for (const t of obj.todos.slice(0, 60)) {
      if (t && typeof t === "object" && !Array.isArray(t)) {
        const rec = t as Record<string, unknown>;
        const id = typeof rec.id === "string" ? rec.id.slice(0, 48) : "";
        const text = typeof rec.text === "string" ? rec.text.trim().slice(0, 140) : "";
        if (id && text) {
          todos.push({
            id,
            text,
            done: Boolean(rec.done),
            priority: rec.priority === "high" ? "high" : "normal",
          });
        }
      }
    }
  }

  const habits: HabitItem[] = [];
  if (Array.isArray(obj.habits)) {
    for (const h of obj.habits.slice(0, 20)) {
      if (h && typeof h === "object" && !Array.isArray(h)) {
        const rec = h as Record<string, unknown>;
        const id = typeof rec.id === "string" ? rec.id.slice(0, 48) : "";
        const titleVi = typeof rec.titleVi === "string" ? rec.titleVi.trim().slice(0, 80) : "";
        const titleEn = typeof rec.titleEn === "string" ? rec.titleEn.trim().slice(0, 80) : titleVi;
        if (id && titleVi) {
          habits.push({ id, titleVi, titleEn });
        }
      }
    }
  }

  const habitLogs: Record<string, DailyHabitLog> = {};
  if (obj.habitLogs && typeof obj.habitLogs === "object" && !Array.isArray(obj.habitLogs)) {
    const entries = Object.entries(obj.habitLogs as Record<string, unknown>).slice(-90);
    for (const [key, val] of entries) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      if (val && typeof val === "object" && !Array.isArray(val)) {
        const rec = val as Record<string, unknown>;
        const completedIds = Array.isArray(rec.completedIds)
          ? rec.completedIds.filter((x): x is string => typeof x === "string").slice(0, 20)
          : [];
        const moodRaw = rec.mood;
        const mood: MoodValue | null =
          moodRaw === "vui" || moodRaw === "binh" || moodRaw === "met" || moodRaw === "biet_on"
            ? moodRaw
            : null;
        habitLogs[key] = { completedIds, mood };
      }
    }
  }

  const enabledRaw =
    obj.enabled && typeof obj.enabled === "object" && !Array.isArray(obj.enabled)
      ? (obj.enabled as Record<string, unknown>)
      : {};
  const enabled: EnabledWidgets = {
    upNext: enabledRaw.upNext !== undefined ? Boolean(enabledRaw.upNext) : true,
    weatherAstro: enabledRaw.weatherAstro !== undefined ? Boolean(enabledRaw.weatherAstro) : true,
    buddhaQuote: enabledRaw.buddhaQuote !== undefined ? Boolean(enabledRaw.buddhaQuote) : true,
    todoHabits: enabledRaw.todoHabits !== undefined ? Boolean(enabledRaw.todoHabits) : true,
    focusTimer: enabledRaw.focusTimer !== undefined ? Boolean(enabledRaw.focusTimer) : true,
    notesCounter: enabledRaw.notesCounter !== undefined ? Boolean(enabledRaw.notesCounter) : true,
    photoCollage: enabledRaw.photoCollage !== undefined ? Boolean(enabledRaw.photoCollage) : true,
  };

  return {
    todos: todos.length > 0 ? todos : DEFAULT_WIDGET_STATE.todos,
    habits: habits.length > 0 ? habits : DEFAULT_HABITS,
    habitLogs,
    quickNote: typeof obj.quickNote === "string" ? obj.quickNote.slice(0, 2000) : "",
    counterValue: Number.isFinite(Number(obj.counterValue))
      ? Math.max(0, Math.min(99999, Math.floor(Number(obj.counterValue))))
      : 0,
    counterLabel:
      typeof obj.counterLabel === "string" && obj.counterLabel.trim()
        ? obj.counterLabel.trim().slice(0, 80)
        : DEFAULT_WIDGET_STATE.counterLabel,
    enabled,
  };
}

export function loadWidgetState(): WidgetState {
  try {
    const raw = window.localStorage.getItem(WIDGETS_STORAGE_KEY);
    if (!raw) return DEFAULT_WIDGET_STATE;
    return sanitizeWidgetState(JSON.parse(raw));
  } catch {
    return DEFAULT_WIDGET_STATE;
  }
}

export function saveWidgetState(state: WidgetState): void {
  try {
    window.localStorage.setItem(WIDGETS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
