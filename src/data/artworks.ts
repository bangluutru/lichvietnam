export type ArtworkId =
  | "banh-chung"
  | "hoa-dao"
  | "ho-sen"
  | "trung-thu"
  | "chua-mot-cot"
  | "pho-co"
  | "ha-long"
  | "tra-dao";

export interface ArtworkMeta {
  id: ArtworkId;
  titleVi: string;
  titleEn: string;
  src: string;
  seasonNoteVi: string;
}

export const ARTWORKS: readonly ArtworkMeta[] = [
  { id: "banh-chung", titleVi: "Nồi Bánh Chưng Đêm Tết", titleEn: "Tet Rice Cake Fire", src: "/art/banh-chung.png", seasonNoteVi: "Tháng Chạp & Tết" },
  { id: "hoa-dao", titleVi: "Hoa Đào & Đèn Lồng", titleEn: "Peach Blossom & Lantern", src: "/art/hoa-dao.png", seasonNoteVi: "Mùa Xuân" },
  { id: "ho-sen", titleVi: "Đầm Sen Hạ Thanh", titleEn: "Lotus Pond", src: "/art/ho-sen.png", seasonNoteVi: "Mùa Hạ" },
  { id: "trung-thu", titleVi: "Đêm Trăng Trung Thu", titleEn: "Mid-Autumn Lanterns", src: "/art/trung-thu.png", seasonNoteVi: "Mùa Thu" },
  { id: "chua-mot-cot", titleVi: "Chùa Một Cột", titleEn: "One Pillar Pagoda", src: "/art/chua-mot-cot.png", seasonNoteVi: "Tâm linh & Rằm" },
  { id: "pho-co", titleVi: "Phố Cổ Hà Nội", titleEn: "Hanoi Old Quarter", src: "/art/pho-co.png", seasonNoteVi: "Thu Đông" },
  { id: "ha-long", titleVi: "Vịnh Hạ Long", titleEn: "Ha Long Bay", src: "/art/ha-long.png", seasonNoteVi: "Thủy mặc" },
  { id: "tra-dao", titleVi: "Trà Đạo & An Nhiên", titleEn: "Peaceful Tea Ritual", src: "/art/tra-dao.png", seasonNoteVi: "Tĩnh tâm" },
];

export const ARTWORK_IDS: ReadonlySet<string> = new Set(ARTWORKS.map((a) => a.id));

export function getArtworkMeta(id: string): ArtworkMeta {
  return ARTWORKS.find((a) => a.id === id) ?? ARTWORKS[0]!;
}

export function getAutoArtworkId(lunarMonth: number, lunarDay: number): ArtworkId {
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
