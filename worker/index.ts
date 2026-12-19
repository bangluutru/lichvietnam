import { handleWallpaperRequest } from "./wallpaper";

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
  EDGE_GUARD_SECRET?: string;
}

interface ExecutionCtx {
  waitUntil(promise: Promise<unknown>): void;
}

const SOCIAL_PREVIEW_BOT_RE =
  /(facebookexternalhit|twitterbot|telegrambot|discordbot|slackbot|linkedinbot|whatsapp|zalo|line-poker|line\/)/i;
const SOCIAL_PREVIEW_PATHS = new Set([
  "/",
  "/index.html",
  "/og-image.svg",
  "/favicon.svg",
  "/manifest.webmanifest",
]);

const SHORTCUTS_UA_RE = /(BackgroundShortcutRunner|Shortcuts|CFNetwork)/i;

const BLOCKED_EDGE_BOT_RE =
  /(^$|\b(curl|wget|python-requests|python-urllib|python\/|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|axios\/|node-fetch|undici|libwww-perl|lwp-trivial|php\/|guzzlehttp|ruby|mechanize|gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic-ai|ccbot|bytespider|amazonbot|meta-externalagent|facebookbot|perplexitybot|google-extended|applebot-extended|diffbot|semrushbot|ahrefsbot|petalbot|mj12bot|dotbot|httrack|webcopier|teleport|offline explorer|sitegrabber|archive\.org_bot|heritrix|nutch|colly|phantomjs|slimerjs|headlesschrome|playwright|puppeteer|selenium|webdriver)\b)/i;

const EDGE_HONEYPOT_PATHS = new Set([
  "/wp-login.php",
  "/.env",
  "/api/dump",
  "/api/export-all.json",
  "/export.json",
  "/backup.sql",
]);

const CSP_HEADER =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://api.open-meteo.com https://air-quality-api.open-meteo.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";

const _enc = new TextEncoder();
const _edgeBans = new Map<string, { until: number; reason: string }>();
const _ipBurst = new Map<string, number[]>();
const _wallpaperBurst = new Map<string, number[]>();

async function hashIp(ip: string, secret: string): Promise<string> {
  if (!ip) return "";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    _enc.encode(`edge:${secret || "local"}:${ip}`)
  );
  return Array.from(new Uint8Array(digest).slice(0, 10), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

function recordLocalBan(key: string, durationSec: number, reason: string): void {
  if (!key) return;
  const now = Date.now();
  const until = now + durationSec * 1000;
  _edgeBans.set(key, { until, reason });
}

function bumpWindow(
  map: Map<string, number[]>,
  key: string,
  now: number,
  winMs: number
): number {
  if (map.size > 2000) {
    for (const [k, arr] of map.entries()) {
      const kept = arr.filter((t) => t > now - winMs);
      if (kept.length) map.set(k, kept);
      else map.delete(k);
    }
  }
  const arr = (map.get(key) || []).filter((t) => t > now - winMs);
  arr.push(now);
  map.set(key, arr);
  return arr.length;
}

function bannedResponse(path: string, retryAfterSec = 3600): Response {
  const sec = Math.max(60, Number(retryAfterSec || 3600));
  const headers: Record<string, string> = {
    "Cache-Control": "no-store, max-age=0",
    "Retry-After": String(sec),
    "X-Robots-Tag": "noindex, nofollow, noai, noimageai",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
  };
  if (path === "/" || path.endsWith(".html")) {
    return new Response(
      `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>403 — Truy cập bị hạn chế</title></head><body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100dvh;margin:0;padding:24px;background:#FBF7F0;color:#1F1815;"><main style="max-width:480px;background:#fff;border:1px solid #E5D6C3;border-radius:14px;padding:28px;text-align:center;"><h1>Truy cập tạm thời bị hạn chế</h1><p>Hệ thống phát hiện dấu hiệu thu thập dữ liệu tự động từ địa chỉ IP của bạn. Vui lòng thử lại sau.</p></main></body></html>`,
      {
        status: 403,
        headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }
  return new Response(JSON.stringify({ error: "ip_banned", retryAfterSec: sec }), {
    status: 403,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionCtx): Promise<Response> {
    const url = new URL(request.url);
    const p = url.pathname;
    const ua = (request.headers.get("User-Agent") || "").trim();
    const ip =
      request.headers.get("CF-Connecting-IP") ||
      (request.headers.get("X-Forwarded-For") || "").split(",")[0]?.trim() ||
      "";
    const secret = env?.EDGE_GUARD_SECRET?.trim() || "";

    if (p === "/robots.txt") {
      const r = await env.ASSETS.fetch(request);
      const h = new Headers(r.headers);
      h.set("X-Content-Type-Options", "nosniff");
      return new Response(r.body, { status: r.status, headers: h });
    }

    const eHash = await hashIp(ip, secret);

    if (EDGE_HONEYPOT_PATHS.has(p)) {
      recordLocalBan(eHash, 86400, "edge_honeypot");
      return bannedResponse(p, 86400);
    }

    const isSocialPreview =
      SOCIAL_PREVIEW_BOT_RE.test(ua) && SOCIAL_PREVIEW_PATHS.has(p);
    const isWallpaperApi = p === "/api/wallpaper";
    const isShortcutsClient = isWallpaperApi && SHORTCUTS_UA_RE.test(ua);

    if (
      !isSocialPreview &&
      !isShortcutsClient &&
      (ua.length < 10 || BLOCKED_EDGE_BOT_RE.test(ua))
    ) {
      recordLocalBan(eHash, 86400, "edge_bot_ua");
      return bannedResponse(p, 86400);
    }

    const existing = _edgeBans.get(eHash);
    if (existing && existing.until > Date.now()) {
      return bannedResponse(
        p,
        Math.ceil((existing.until - Date.now()) / 1000)
      );
    }

    if (isWallpaperApi) {
      if (eHash && bumpWindow(_wallpaperBurst, eHash, Date.now(), 60000) > 25) {
        return new Response(JSON.stringify({ error: "rate_limited" }), {
          status: 429,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Retry-After": "60",
            "Cache-Control": "no-store",
          },
        });
      }
      return handleWallpaperRequest(request, env, ctx);
    }

    if (
      !isSocialPreview &&
      eHash &&
      bumpWindow(_ipBurst, eHash, Date.now(), 60000) > 120
    ) {
      recordLocalBan(eHash, 7200, "edge_rate_burst");
      return bannedResponse(p, 7200);
    }

    const resp = await env.ASSETS.fetch(request);
    const headers = new Headers(resp.headers);
    headers.set("X-Frame-Options", "DENY");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    headers.set("Cross-Origin-Resource-Policy", "same-origin");
    headers.set("X-Robots-Tag", "noai, noimageai");
    const contentType = headers.get("Content-Type") || "";
    if (p === "/" || p.endsWith(".html") || contentType.includes("text/html")) {
      headers.set("Content-Security-Policy", CSP_HEADER);
    }
    return new Response(resp.body, {
      status: resp.status,
      statusText: resp.statusText,
      headers,
    });
  },
};
