import { describe, expect, it } from "vitest";
import { getDayDetails } from "../almanac";
import {
  buildWallpaperSvg,
  escapeXml,
  WALLPAPER_TEMPLATES,
  type WallpaperConfig,
} from "../wallpaperSvg";

describe("Lock Screen Wallpaper SVG Generator", () => {
  const details = getDayDetails(18, 12, 2026);
  const baseConfig: WallpaperConfig = {
    template: "lich-xe",
    device: "16",
    theme: "giay-do",
    artId: "banh-chung",
    greeting: "Builtbyme",
    stickers: ["heart", "shuttlecock"],
    countdownText: "6 ngày · Sinh nhật ba",
    notes: "Việc 1\nViệc 2",
    contactName: "Nguyễn Văn A",
    contactPhone: "0900 123 456",
    lang: "vi",
  };

  it("renders valid SVG across all 6 templates", () => {
    for (const tpl of WALLPAPER_TEMPLATES) {
      const svg = buildWallpaperSvg({ ...baseConfig, template: tpl.id }, details);
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toContain('viewBox="0 0 1179 2556"');
    }
  });

  it("escapes untrusted XML/HTML characters to prevent SVG injection", () => {
    const evil = `<script>alert("xss")</script>&'`;
    expect(escapeXml(evil)).not.toContain("<script>");
    const svg = buildWallpaperSvg(
      { ...baseConfig, greeting: evil, countdownText: evil },
      details
    );
    expect(svg).not.toContain("<script>");
    expect(svg).toContain("&lt;script&gt;");
  });

  it("positions stickers cleanly to the right of the greeting without overlap", () => {
    const svg = buildWallpaperSvg(
      { ...baseConfig, greeting: "LichVietNam", stickers: ["heart", "shuttlecock"] },
      details
    );
    const greetMatch = svg.match(/<text x="(\d+)" y="848"[^>]*>LichVietNam<\/text>/);
    const stickerMatch = svg.match(/<g transform="translate\((\d+),788\)/);
    expect(greetMatch).not.toBeNull();
    expect(stickerMatch).not.toBeNull();
    const greetX = Number(greetMatch![1]);
    const stickerX = Number(stickerMatch![1]);
    expect(stickerX - greetX).toBeGreaterThan(200);
  });
});
