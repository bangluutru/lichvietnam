export type ArtworkId =
  | "banh-chung"
  | "hoa-dao"
  | "ho-sen"
  | "trung-thu"
  | "chua-mot-cot"
  | "pho-co"
  | "ha-long"
  | "tra-dao"
  | "dh-dam-cuoi-chuot"
  | "dh-ga-dan"
  | "dh-lon-dan"
  | "dh-vinh-hoa"
  | "dh-phu-quy"
  | "dh-ca-chep"
  | "dh-chan-trau"
  | "dh-hung-dua";

export type ArtworkCollection = "mua-viet" | "dong-ho";

export interface ArtworkMeta {
  id: ArtworkId;
  titleVi: string;
  titleEn: string;
  src: string;
  seasonNoteVi: string;
  collection: ArtworkCollection;
  meaningVi: string;
  meaningEn: string;
}

export const ARTWORKS: readonly ArtworkMeta[] = [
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
  {
    id: "dh-dam-cuoi-chuot",
    titleVi: "Đám Cưới Chuột",
    titleEn: "The Mice's Wedding",
    src: "/art/dh-dam-cuoi-chuot.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Bức tranh châm biếm dân gian hóm hỉnh, biểu trưng cho sự khéo léo và hòa hiếu.",
    meaningEn: "Beloved satirical folk print celebrating wit, harmony, and village humor.",
  },
  {
    id: "dh-ga-dan",
    titleVi: "Đàn Gà Mẹ Con",
    titleEn: "Mother Hen & Chicks",
    src: "/art/dh-ga-dan.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Cầu chúc gia đình sum vầy, con cháu đề huề, ấm no sung túc.",
    meaningEn: "A wish for warm family unity, abundance, and nurturing care.",
  },
  {
    id: "dh-lon-dan",
    titleVi: "Lợn Đàn Âm Dương",
    titleEn: "Yin-Yang Sow & Piglets",
    src: "/art/dh-lon-dan.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Xoáy âm dương mang ý nghĩa sinh sôi, tài lộc dồi dào và cuộc sống no đủ.",
    meaningEn: "Yin-yang swirls symbolize fertility, prosperity, and balanced abundance.",
  },
  {
    id: "dh-vinh-hoa",
    titleVi: "Vinh Hoa (Em Bé Ôm Gà)",
    titleEn: "Vinh Hoa (Boy & Rooster)",
    src: "/art/dh-vinh-hoa.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Cầu chúc công danh hiển đạt, trí dũng vẹn toàn và cuộc sống rạng rỡ.",
    meaningEn: "Blessing of honor, noble character, vitality, and bright achievements.",
  },
  {
    id: "dh-phu-quy",
    titleVi: "Phú Quý (Em Bé Ôm Vịt)",
    titleEn: "Phu Quy (Child & Duck)",
    src: "/art/dh-phu-quy.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Cầu chúc giàu sang bền vững, hiền hòa và an vui trong nếp nhà.",
    meaningEn: "Blessing of lasting wealth, gentleness, and joyful domestic peace.",
  },
  {
    id: "dh-ca-chep",
    titleVi: "Lý Ngư Vọng Nguyệt",
    titleEn: "Carp Gazing at the Moon",
    src: "/art/dh-ca-chep.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Tượng trưng ý chí kiên trì vượt khó, học hành tấn tới và cầu an viên mãn.",
    meaningEn: "Emblem of perseverance, scholarly success, and serene aspiration.",
  },
  {
    id: "dh-chan-trau",
    titleVi: "Chăn Trâu Thổi Sáo",
    titleEn: "Buffalo Boy & Flute",
    src: "/art/dh-chan-trau.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Khung cảnh đồng quê thanh bình, gợi nhắc tâm hồn tự do và an nhiên.",
    meaningEn: "Pastoral serenity capturing a carefree spirit in harmony with nature.",
  },
  {
    id: "dh-hung-dua",
    titleVi: "Hứng Dừa",
    titleEn: "Catching Coconuts",
    src: "/art/dh-hung-dua.png",
    seasonNoteVi: "Tranh Đông Hồ",
    collection: "dong-ho",
    meaningVi: "Bức tranh tươi vui ca ngợi sự đồng lòng, gắn bó và hạnh phúc lứa đôi.",
    meaningEn: "Joyful folk scene celebrating teamwork, affection, and shared happiness.",
  },
];

export const DONG_HO_ARTWORKS: readonly ArtworkMeta[] = ARTWORKS.filter(
  (a) => a.collection === "dong-ho"
);

export const MUA_VIET_ARTWORKS: readonly ArtworkMeta[] = ARTWORKS.filter(
  (a) => a.collection === "mua-viet"
);

export const ARTWORK_IDS: ReadonlySet<string> = new Set(ARTWORKS.map((a) => a.id));

export function getArtworkMeta(id: string): ArtworkMeta {
  return ARTWORKS.find((a) => a.id === id) ?? ARTWORKS[0]!;
}

export function getDailyDongHoArtworkId(jd: number): ArtworkId {
  const len = DONG_HO_ARTWORKS.length;
  const idx = ((Math.trunc(jd) % len) + len) % len;
  return DONG_HO_ARTWORKS[idx]!.id;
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
