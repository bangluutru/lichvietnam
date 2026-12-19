import { sanitizeEventItem, type EventItem } from "./events";
import { sanitizeWidgetState, type WidgetState } from "./widgets";
import type { Lang } from "./i18n";

export interface FullBackupPayload {
  version: 2;
  exportedAt: string;
  events: EventItem[];
  widgets: WidgetState;
  cityId?: string;
  lang?: Lang;
  theme?: string;
}

export function buildBackupJson(params: {
  events: EventItem[];
  widgets: WidgetState;
  cityId: string;
  lang: Lang;
  theme: string;
}): string {
  const payload: FullBackupPayload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    events: params.events.filter((e) => !e.isBuiltIn),
    widgets: params.widgets,
    cityId: params.cityId,
    lang: params.lang,
    theme: params.theme,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): {
  data: Partial<FullBackupPayload> | null;
  error: string | null;
} {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { data: null, error: "Tệp sao lưu JSON không đúng cấu trúc." };
    }
    const obj = parsed as Record<string, unknown>;
    const events: EventItem[] = [];
    if (Array.isArray(obj.events)) {
      for (const e of obj.events.slice(0, 250)) {
        const clean = sanitizeEventItem(e);
        if (clean) events.push(clean);
      }
    }
    const widgets = obj.widgets ? sanitizeWidgetState(obj.widgets) : undefined;
    const cityId = typeof obj.cityId === "string" ? obj.cityId.slice(0, 32) : undefined;
    const lang: Lang | undefined = obj.lang === "en" ? "en" : obj.lang === "vi" ? "vi" : undefined;
    const theme = typeof obj.theme === "string" ? obj.theme.slice(0, 32) : undefined;

    return {
      data: {
        version: 2,
        exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : new Date().toISOString(),
        events,
        ...(widgets ? { widgets } : {}),
        ...(cityId ? { cityId } : {}),
        ...(lang ? { lang } : {}),
        ...(theme ? { theme } : {}),
      },
      error: null,
    };
  } catch {
    return { data: null, error: "Không thể giải mã tệp JSON sao lưu." };
  }
}
