import { Resvg, initResvg } from "@cf-wasm/resvg/workerd";
import { getDayDetails } from "../src/lib/almanac";
import {
  ARTWORK_IDS,
  getAutoArtworkId,
  getDailyDongHoArtworkId,
  getDailyProvinceArtworkId,
} from "../src/data/artworks";
import { resolveEventOccurrence, type EventItem } from "../src/lib/events";
import { getTodayVietnam } from "../src/lib/lunar";
import {
  buildWallpaperSvg,
  getDeviceMeta,
  getTemplateMeta,
  getThemePalette,
  type WallpaperConfig,
} from "../src/lib/wallpaperSvg";

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  EDGE_GUARD_SECRET?: string;
}

let fontBuffersPromise: Promise<Uint8Array[]> | null = null;
const artDataUriCache = new Map<string, string>();

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function ensureWasmReady(): Promise<void> {
  await initResvg.ensure();
}

async function loadFonts(origin: string, env: Env): Promise<Uint8Array[]> {
  if (!fontBuffersPromise) {
    const paths = [
      "/fonts/NotoSerif-Regular.ttf",
      "/fonts/NotoSerif-Bold.ttf",
      "/fonts/BeVietnamPro-Bold.ttf",
    ];
    fontBuffersPromise = Promise.all(
      paths.map(async (p) => {
        const res = await env.ASSETS.fetch(new Request(`${origin}${p}`));
        if (!res.ok) throw new Error(`Missing font asset: ${p}`);
        return new Uint8Array(await res.arrayBuffer());
      })
    ).catch((err: unknown) => {
      fontBuffersPromise = null;
      throw err;
    });
  }
  return fontBuffersPromise;
}

async function loadArtDataUri(
  origin: string,
  env: Env,
  artId: string
): Promise<string | undefined> {
  const safeId = ARTWORK_IDS.has(artId) ? artId : "banh-chung";
  const cached = artDataUriCache.get(safeId);
  if (cached) return cached;
  try {
    const res = await env.ASSETS.fetch(new Request(`${origin}/art/${safeId}.png`));
    if (!res.ok) return undefined;
    const b64 = arrayBufferToBase64(await res.arrayBuffer());
    const uri = `data:image/png;base64,${b64}`;
    artDataUriCache.set(safeId, uri);
    return uri;
  } catch {
    return undefined;
  }
}

function parseCountdownFromParams(
  url: URL,
  todaySolar: { day: number; month: number; year: number },
  lang: "vi" | "en"
): string {
  const eventTitle = (url.searchParams.get("event") || "").trim().slice(0, 32);
  const eventDate = (url.searchParams.get("eventDate") || "").trim();
  const eventCal = url.searchParams.get("eventCal") === "lunar" ? "lunar" : "solar";
  if (!eventTitle || !eventDate) return "";

  const parts = eventDate.split("-").map((s) => Number(s));
  let day = 0;
  let month = 0;
  let year: number | undefined;

  if (parts.length === 2 && Number.isInteger(parts[0]) && Number.isInteger(parts[1])) {
    day = parts[0]!;
    month = parts[1]!;
  } else if (
    parts.length === 3 &&
    Number.isInteger(parts[0]) &&
    Number.isInteger(parts[1]) &&
    Number.isInteger(parts[2])
  ) {
    if (parts[0]! > 1900) {
      year = parts[0]!;
      month = parts[1]!;
      day = parts[2]!;
    } else {
      day = parts[0]!;
      month = parts[1]!;
      year = parts[2]!;
    }
  } else {
    return eventTitle;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return eventTitle;

  const ev: EventItem = {
    id: "url-ev",
    title: eventTitle,
    category: "ky_niem",
    calendarType: eventCal,
    day,
    month,
    year,
    repeatYearly: true,
    mode: "countdown",
  };
  const occ = resolveEventOccurrence(ev, todaySolar);
  if (occ.daysDiff === 0) {
    return lang === "en" ? `Today · ${eventTitle}` : `Hôm nay · ${eventTitle}`;
  }
  return lang === "en"
    ? `${occ.daysDiff} days · ${eventTitle}`
    : `${occ.daysDiff} ngày · ${eventTitle}`;
}

export async function handleWallpaperRequest(
  request: Request,
  env: Env,
  ctx?: { waitUntil(p: Promise<unknown>): void }
): Promise<Response> {
  const url = new URL(request.url);
  const todaySolar = getTodayVietnam();
  const details = getDayDetails(todaySolar.day, todaySolar.month, todaySolar.year);

  const lang: "vi" | "en" = url.searchParams.get("lang") === "en" ? "en" : "vi";
  const template = getTemplateMeta(url.searchParams.get("template") || "lich-xe").id;
  const device = getDeviceMeta(url.searchParams.get("device") || "16");
  const theme = getThemePalette(url.searchParams.get("theme") || "giay-do").id;
  const rawArt = url.searchParams.get("art") || "auto";
  const artId =
    rawArt === "dong-ho"
      ? getDailyDongHoArtworkId(details.jd)
      : rawArt === "tinh-thanh"
        ? getDailyProvinceArtworkId(details.jd)
        : rawArt === "auto" || !ARTWORK_IDS.has(rawArt)
          ? getAutoArtworkId(details.lunar.month, details.lunar.day)
          : rawArt;

  const greeting = (url.searchParams.get("greeting") || "").trim().slice(0, 42);
  const stickers = (url.searchParams.get("stickers") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  const notes = (url.searchParams.get("notes") || "").trim().slice(0, 260);
  const contactName = (url.searchParams.get("contactName") || "").trim().slice(0, 40);
  const contactPhone = (url.searchParams.get("contact") || "").trim().slice(0, 28);
  const countdownText = parseCountdownFromParams(url, todaySolar, lang);

  // Cache key includes today's Vietnam date so nightly Shortcuts always get fresh wallpaper!
  const cacheUrl = new URL(url.toString());
  cacheUrl.searchParams.set("_d", `${todaySolar.year}-${todaySolar.month}-${todaySolar.day}`);
  const cacheKey = new Request(cacheUrl.toString(), { method: "GET" });

  const edgeCache =
    typeof caches !== "undefined" ? (caches as unknown as { default?: Cache }).default : undefined;
  if (edgeCache) {
    const hit = await edgeCache.match(cacheKey);
    if (hit) return hit;
  }

  try {
    const [, fontBuffers, artDataUri] = await Promise.all([
      ensureWasmReady(),
      loadFonts(url.origin, env),
      template === "lich-xe" || template === "dem-nguoc" || template === "thuy-mac"
        ? loadArtDataUri(url.origin, env, artId)
        : Promise.resolve(undefined),
    ]);

    const config: WallpaperConfig = {
      template,
      device: device.id,
      theme,
      artId,
      greeting,
      stickers,
      countdownText,
      notes,
      contactName,
      contactPhone,
      lang,
    };

    const svg = buildWallpaperSvg(config, details, { artDataUri });
    const renderWidth = Math.min(device.renderWidth, 1200);

    const resvg = await Resvg.async(svg, {
      fitTo: { mode: "width", value: renderWidth },
      font: {
        fontBuffers,
        loadSystemFonts: false,
        defaultFontFamily: "Noto Serif",
        sansSerifFamily: "Be Vietnam Pro",
        serifFamily: "Noto Serif",
      },
    });
    const rendered = resvg.render();
    const pngBytes = rendered.asPng();
    const copyBuffer = new Uint8Array(pngBytes).buffer;

    const response = new Response(copyBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=1800",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });

    if (edgeCache && ctx?.waitUntil) {
      ctx.waitUntil(edgeCache.put(cacheKey, response.clone()));
    }
    return response;
  } catch (err) {
    console.error(JSON.stringify({ event: "wallpaper_render_error", msg: String(err) }));
    return new Response(
      JSON.stringify({ error: "wallpaper_render_failed" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
