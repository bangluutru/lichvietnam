import { DONG_HO_ARTWORKS } from "./dongHoArtworks";
import { PROVINCE_ARTWORKS } from "./provinceArtworks";

export type ArtworkCollection = "mua-viet" | "dong-ho" | "tinh-thanh";
export type VietnamRegion = "bac" | "trung" | "nam";

export interface ArtworkMeta {
  id: string;
  titleVi: string;
  titleEn: string;
  src: string;
  seasonNoteVi: string;
  collection: ArtworkCollection;
  region?: VietnamRegion;
  meaningVi: string;
  meaningEn: string;
}

export const MUA_VIET_ARTWORKS: readonly ArtworkMeta[] = [
  {
    id: "banh-chung",
    titleVi: "Nồi Bánh Chưng Đêm Tết",
    titleEn: "Tet Rice Cake Fire",
    src: "/art/banh-chung.png",
    seasonNoteVi: "Tháng Chạp & Tết",
    collection: "mua-viet",
    meaningVi: "Đêm ba mươi quây quần bên bếp lửa hồng, gói trọn nghĩa tình gia đình.",
    meaningEn: "Warm family gathering around the Tet rice cake fire on New Year's Eve.",
  },
  {
    id: "hoa-dao",
    titleVi: "Hoa Đào & Đèn Lồng",
    titleEn: "Peach Blossom & Lantern",
    src: "/art/hoa-dao.png",
    seasonNoteVi: "Mùa Xuân",
    collection: "mua-viet",
    meaningVi: "Sắc xuân ấm áp tượng trưng cho bình an, khởi đầu tươi mới và tài lộc.",
    meaningEn: "Spring blossoms symbolizing peace, fresh beginnings, and good fortune.",
  },
  {
    id: "ho-sen",
    titleVi: "Đầm Sen Hạ Thanh",
    titleEn: "Lotus Pond",
    src: "/art/ho-sen.png",
    seasonNoteVi: "Mùa Hạ",
    collection: "mua-viet",
    meaningVi: "Sen thanh tao giữa nắng hạ, nhắc giữ tâm tĩnh lặng và trong sáng.",
    meaningEn: "Serene summer lotus reminding us to keep a clear and peaceful heart.",
  },
  {
    id: "trung-thu",
    titleVi: "Đêm Trăng Trung Thu",
    titleEn: "Mid-Autumn Lanterns",
    src: "/art/trung-thu.png",
    seasonNoteVi: "Mùa Thu",
    collection: "mua-viet",
    meaningVi: "Ánh trăng đoàn viên và đèn lồng tuổi thơ rực sáng đêm rằm tháng Tám.",
    meaningEn: "Full-moon reunion and glowing lanterns of the Mid-Autumn Festival.",
  },
  {
    id: "chua-mot-cot",
    titleVi: "Chùa Một Cột",
    titleEn: "One Pillar Pagoda",
    src: "/art/chua-mot-cot.png",
    seasonNoteVi: "Tâm linh & Rằm",
    collection: "mua-viet",
    meaningVi: "Biểu tượng thanh tịnh ngàn năm của Thăng Long – Hà Nội.",
    meaningEn: "Timeless spiritual emblem of Hanoi inspired by a blossoming lotus.",
  },
  {
    id: "pho-co",
    titleVi: "Phố Cổ Hà Nội",
    titleEn: "Hanoi Old Quarter",
    src: "/art/pho-co.png",
    seasonNoteVi: "Thu Đông",
    collection: "mua-viet",
    meaningVi: "Nét rêu phong mái ngói phố cũ, gợi thương nhớ về nhịp sống dịu dàng.",
    meaningEn: "Nostalgic tiled roofs and gentle rhythm of Hanoi's historic streets.",
  },
  {
    id: "ha-long",
    titleVi: "Vịnh Hạ Long",
    titleEn: "Ha Long Bay",
    src: "/art/ha-long.png",
    seasonNoteVi: "Thủy mặc",
    collection: "mua-viet",
    meaningVi: "Núi đá trùng điệp soi bóng nước xanh như bức tranh thủy mặc.",
    meaningEn: "Emerald waters and misty limestone peaks like a living ink painting.",
  },
  {
    id: "tra-dao",
    titleVi: "Trà Đạo & An Nhiên",
    titleEn: "Peaceful Tea Ritual",
    src: "/art/tra-dao.png",
    seasonNoteVi: "Tĩnh tâm",
    collection: "mua-viet",
    meaningVi: "Chén trà sớm mai giúp lắng lòng, biết ơn hiện tại và sống chậm lại.",
    meaningEn: "A quiet cup of tea to breathe deeply and appreciate the present moment.",
  },
];

export { DONG_HO_ARTWORKS, PROVINCE_ARTWORKS };

export const ARTWORKS: readonly ArtworkMeta[] = [
  ...MUA_VIET_ARTWORKS,
  ...DONG_HO_ARTWORKS,
  ...PROVINCE_ARTWORKS,
];

export type ArtworkId = string;

export const ARTWORK_IDS: ReadonlySet<string> = new Set(ARTWORKS.map((a) => a.id));

export function getArtworkMeta(id: string): ArtworkMeta {
  return ARTWORKS.find((a) => a.id === id) ?? ARTWORKS[0]!;
}

export function getDailyDongHoArtworkId(jd: number): string {
  const len = DONG_HO_ARTWORKS.length;
  const idx = ((Math.trunc(jd) % len) + len) % len;
  return DONG_HO_ARTWORKS[idx]!.id;
}

export function getDailyProvinceArtworkId(jd: number): string {
  const len = PROVINCE_ARTWORKS.length;
  const idx = ((Math.trunc(jd) % len) + len) % len;
  return PROVINCE_ARTWORKS[idx]!.id;
}

export function getAutoArtworkId(lunarMonth: number, lunarDay: number): string {
  if (lunarMonth === 12 && lunarDay >= 15) return "banh-chung";
  if (lunarMonth === 1 && lunarDay <= 15) return "hoa-dao";
  if (lunarMonth === 8 && lunarDay >= 1 && lunarDay <= 20) return "trung-thu";
  if (lunarDay === 1 || lunarDay === 15) return "chua-mot-cot";
  if (lunarMonth >= 2 && lunarMonth <= 3) return "hoa-dao";
  if (lunarMonth >= 4 && lunarMonth <= 6) return "ho-sen";
  if (lunarMonth >= 7 && lunarMonth <= 9) return "pho-co";
  if (lunarMonth === 10) return "ha-long";
  if (lunarMonth === 11) return "banh-chung";
  return "tra-dao";
}
