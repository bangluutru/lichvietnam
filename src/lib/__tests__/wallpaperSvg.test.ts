import { describe, expect, it } from "vitest";
import {
  ARTWORKS,
  ARTWORK_IDS,
  DONG_HO_ARTWORKS,
  getDailyDongHoArtworkId,
  getDailyProvinceArtworkId,
  PROVINCE_ARTWORKS,
} from "../../data/artworks";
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

  it("renders full-bleed custom photo background with glass card and safe escaping", () => {
    const fakePhoto = "data:image/jpeg;base64,AAAA";
    const svg = buildWallpaperSvg(baseConfig, details, {
      artDataUri: "data:image/png;base64,CENTERART",
      bgPhotoDataUri: fakePhoto,
      bgDimOpacity: 0.4,
      hideArtOnBgPhoto: true,
      photoCardStyle: "dark-glass",
    });
    expect(svg).toContain(`href="${fakePhoto}"`);
    expect(svg).toContain('preserveAspectRatio="xMidYMid slice"');
    expect(svg).toContain('opacity="0.40"');
    expect(svg).toContain('fill="rgba(15,23,36,0.72)"');
    expect(svg).not.toContain("CENTERART");

    const lightSvg = buildWallpaperSvg(baseConfig, details, {
      artDataUri: "data:image/png;base64,CENTERART",
      bgPhotoDataUri: fakePhoto,
      hideArtOnBgPhoto: false,
      photoCardStyle: "light-glass",
    });
    expect(lightSvg).toContain('fill="rgba(255,252,245,0.82)"');
    expect(lightSvg).toContain("CENTERART");

    // Rejects non-image URI / XML injection attempts
    const badSvg = buildWallpaperSvg(baseConfig, details, {
      bgPhotoDataUri: 'javascript:alert(1)" onload="x',
    });
    expect(badSvg).not.toContain("javascript:");
    expect(badSvg).not.toContain("onload=");
  });

  it("renders Đông Hồ scallop-shell paper theme with woodblock border and cinnabar sticker ink", () => {
    const svg = buildWallpaperSvg(
      { ...baseConfig, theme: "dong-ho", artId: "dh-dam-cuoi-chuot" },
      details
    );
    expect(svg).toContain('id="diepShimmer"');
    expect(svg).toContain('stroke="#A81D1A"');
    expect(svg).toContain('stroke="#C48A20"');
    expect(svg).toContain('fill="#9E221D"');
  });

  it("registers all 40 Đông Hồ and 64 historical province artworks (112 total) with full rotation", () => {
    expect(DONG_HO_ARTWORKS).toHaveLength(40);
    expect(PROVINCE_ARTWORKS).toHaveLength(64);
    expect(ARTWORKS).toHaveLength(112);
    expect(ARTWORK_IDS.size).toBe(112);
    expect(PROVINCE_ARTWORKS.some((p) => p.id === "vn-ha-tay")).toBe(true);

    const bacCount = PROVINCE_ARTWORKS.filter((p) => p.region === "bac").length;
    const trungCount = PROVINCE_ARTWORKS.filter((p) => p.region === "trung").length;
    const namCount = PROVINCE_ARTWORKS.filter((p) => p.region === "nam").length;
    expect(bacCount).toBe(26);
    expect(trungCount).toBe(19);
    expect(namCount).toBe(19);

    for (const art of DONG_HO_ARTWORKS) {
      expect(ARTWORK_IDS.has(art.id)).toBe(true);
      expect(art.collection).toBe("dong-ho");
      expect(art.meaningVi).toBeTruthy();
      expect(art.meaningEn).toBeTruthy();
    }
    const seenDh = new Set<string>();
    for (let i = 0; i < 40; i++) {
      seenDh.add(getDailyDongHoArtworkId(details.jd + i));
    }
    expect(seenDh.size).toBe(40);

    const seenProv = new Set<string>();
    for (let i = 0; i < 64; i++) {
      seenProv.add(getDailyProvinceArtworkId(details.jd + i));
    }
    expect(seenProv.size).toBe(64);
  });
});
