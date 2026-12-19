import {
  convertSolar2Lunar,
  getSunLongitudeDeg,
  jdFromDate,
  type LunarDate,
  type SolarDate,
} from "./lunar";
import { DANH_NGON, getHolidaysForDate, type HolidayInfo } from "../data/holidays";

export const CAN = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
] as const;

export const CHI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
] as const;

export const CON_GIAP = [
  "Chuột",
  "Trâu",
  "Hổ",
  "Mèo",
  "Rồng",
  "Rắn",
  "Ngựa",
  "Dê",
  "Khỉ",
  "Gà",
  "Chó",
  "Lợn",
] as const;

export const CHI_HOURS = [
  "23:00 - 01:00",
  "01:00 - 03:00",
  "03:00 - 05:00",
  "05:00 - 07:00",
  "07:00 - 09:00",
  "09:00 - 11:00",
  "11:00 - 13:00",
  "13:00 - 15:00",
  "15:00 - 17:00",
  "17:00 - 19:00",
  "19:00 - 21:00",
  "21:00 - 23:00",
] as const;

export type NguHanh = "Kim" | "Mộc" | "Thủy" | "Hỏa" | "Thổ";

export interface NapAmInfo {
  name: string;
  element: NguHanh;
}

// 30 Nạp Âm pairs covering all 60 Hoa Giáp (2 consecutive years/days share 1 Nạp Âm)
const NAP_AM_PAIRS: readonly NapAmInfo[] = [
  { name: "Hải Trung Kim", element: "Kim" },     // 0: Giáp Tý, Ất Sửu
  { name: "Lư Trung Hỏa", element: "Hỏa" },      // 1: Bính Dần, Đinh Mão
  { name: "Đại Lâm Mộc", element: "Mộc" },       // 2: Mậu Thìn, Kỷ Tỵ
  { name: "Lộ Bàng Thổ", element: "Thổ" },       // 3: Canh Ngọ, Tân Mùi
  { name: "Kiếm Phong Kim", element: "Kim" },    // 4: Nhâm Thân, Quý Dậu
  { name: "Sơn Đầu Hỏa", element: "Hỏa" },       // 5: Giáp Tuất, Ất Hợi
  { name: "Giản Hạ Thủy", element: "Thủy" },     // 6: Bính Tý, Đinh Sửu
  { name: "Thành Đầu Thổ", element: "Thổ" },     // 7: Mậu Dần, Kỷ Mão
  { name: "Bạch Lạp Kim", element: "Kim" },      // 8: Canh Thìn, Tân Tỵ
  { name: "Dương Liễu Mộc", element: "Mộc" },    // 9: Nhâm Ngọ, Quý Mùi
  { name: "Tuyền Trung Thủy", element: "Thủy" }, // 10: Giáp Thân, Ất Dậu
  { name: "Ốc Thượng Thổ", element: "Thổ" },     // 11: Bính Tuất, Đinh Hợi
  { name: "Tích Lịch Hỏa", element: "Hỏa" },     // 12: Mậu Tý, Kỷ Sửu
  { name: "Tùng Bách Mộc", element: "Mộc" },     // 13: Canh Dần, Tân Mão
  { name: "Trường Lưu Thủy", element: "Thủy" },  // 14: Nhâm Thìn, Quý Tỵ
  { name: "Sa Trung Kim", element: "Kim" },      // 15: Giáp Ngọ, Ất Mùi
  { name: "Sơn Hạ Hỏa", element: "Hỏa" },        // 16: Bính Thân, Đinh Dậu
  { name: "Bình Địa Mộc", element: "Mộc" },      // 17: Mậu Tuất, Kỷ Hợi
  { name: "Bích Thượng Thổ", element: "Thổ" },   // 18: Canh Tý, Tân Sửu
  { name: "Kim Bạch Kim", element: "Kim" },      // 19: Nhâm Dần, Quý Mão
  { name: "Phú Đăng Hỏa", element: "Hỏa" },      // 20: Giáp Thìn, Ất Tỵ
  { name: "Thiên Hà Thủy", element: "Thủy" },    // 21: Bính Ngọ, Đinh Mùi
  { name: "Đại Trạch Thổ", element: "Thổ" },     // 22: Mậu Thân, Kỷ Dậu
  { name: "Thoa Xuyến Kim", element: "Kim" },    // 23: Canh Tuất, Tân Hợi
  { name: "Tang Đố Mộc", element: "Mộc" },       // 24: Nhâm Tý, Quý Sửu
  { name: "Đại Khê Thủy", element: "Thủy" },     // 25: Giáp Dần, Ất Mão
  { name: "Sa Trung Thổ", element: "Thổ" },      // 26: Bính Thìn, Đinh Tỵ
  { name: "Thiên Thượng Hỏa", element: "Hỏa" },  // 27: Mậu Ngọ, Kỷ Mùi
  { name: "Thạch Lựu Mộc", element: "Mộc" },     // 28: Canh Thân, Tân Dậu
  { name: "Đại Hải Thủy", element: "Thủy" },     // 29: Nhâm Tuất, Quý Hợi
];

export const WEEKDAYS_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
] as const;

export const TIET_KHI_24 = [
  "Xuân Phân",
  "Thanh Minh",
  "Cốc Vũ",
  "Lập Hạ",
  "Tiểu Mãn",
  "Mang Chủng",
  "Hạ Chí",
  "Tiểu Thử",
  "Đại Thử",
  "Lập Thu",
  "Xử Thử",
  "Bạch Lộ",
  "Thu Phân",
  "Hàn Lộ",
  "Sương Giáng",
  "Lập Đông",
  "Tiểu Tuyết",
  "Đại Tuyết",
  "Đông Chí",
  "Tiểu Hàn",
  "Đại Hàn",
  "Lập Xuân",
  "Vũ Thủy",
  "Kinh Trập",
] as const;

export interface TrucInfo {
  name: string;
  rating: "cat" | "binh" | "hung";
  summary: string;
  goodFor: string[];
  avoidFor: string[];
}

export const TRUC_12: readonly TrucInfo[] = [
  {
    name: "Kiến",
    rating: "binh",
    summary: "Khởi đầu sinh khí mới, thích hợp xuất hành, nhận chức, cầu danh.",
    goodFor: ["Xuất hành", "Nhận chức", "Cầu tài", "Gặp gỡ đối tác"],
    avoidFor: ["Động thổ", "Đào giếng", "An táng"],
  },
  {
    name: "Trừ",
    rating: "cat",
    summary: "Trừ bỏ uế khí, tiêu tai giải hạn, rất tốt để chữa bệnh và dọn dẹp.",
    goodFor: ["Chữa bệnh", "Cúng tế", "Dọn dẹp nhà cửa", "Cắt may"],
    avoidFor: ["Khai trương", "Ký hợp đồng lớn", "Xuất tiền lớn"],
  },
  {
    name: "Mãn",
    rating: "cat",
    summary: "Đầy đủ viên mãn, cát tường cho cầu tài, khai trương, nhập học.",
    goodFor: ["Khai trương", "Cầu tài", "Nhập học", "Tế tự", "Sửa kho"],
    avoidFor: ["Kiện tụng", "Nhậm chức quan trọng"],
  },
  {
    name: "Bình",
    rating: "cat",
    summary: "Bình hòa ổn định, thuận lợi cho sửa sang, đắp đường, cưới hỏi.",
    goodFor: ["Cưới hỏi", "Sửa sang nhà cửa", "Giao dịch", "Trồng trọt"],
    avoidFor: ["Kiện tụng", "Đào bới lớn"],
  },
  {
    name: "Định",
    rating: "cat",
    summary: "An định vững bền, đại cát cho cưới hỏi, ký kết, nhập trạch.",
    goodFor: ["Cưới hỏi", "Ký kết hợp đồng", "Nhập trạch", "An sàng"],
    avoidFor: ["Kiện tụng", "Xuất hành xa đường thủy"],
  },
  {
    name: "Chấp",
    rating: "binh",
    summary: "Nắm giữ và bảo toàn, tốt cho xây dựng nhỏ, sửa chữa, lập khế ước.",
    goodFor: ["Xây sửa nhỏ", "Lập khế ước", "Tuyển dụng"],
    avoidFor: ["Xuất hành xa", "Khai trương lớn", "Chuyển nhà"],
  },
  {
    name: "Phá",
    rating: "hung",
    summary: "Phá vỡ cũ kỹ, chỉ hợp tháo dỡ công trình cũ hoặc chữa bệnh.",
    goodFor: ["Phá dỡ nhà cũ", "Chữa bệnh", "Thanh lý đồ cũ"],
    avoidFor: ["Cưới hỏi", "Khai trương", "Ký kết", "Động thổ", "Nhập trạch"],
  },
  {
    name: "Nguy",
    rating: "hung",
    summary: "Ngày nhiều biến động, nên thận trọng trong mọi việc lớn.",
    goodFor: ["Cầu an", "Tế tự", "An táng nhỏ"],
    avoidFor: ["Leo cao", "Đi xa", "Động thổ", "Cưới hỏi", "Khai trương"],
  },
  {
    name: "Thành",
    rating: "cat",
    summary: "Thành tựu viên mãn, thượng cát cho khai trương, cưới hỏi, động thổ.",
    goodFor: ["Khai trương", "Động thổ", "Cưới hỏi", "Nhập trạch", "Ký kết"],
    avoidFor: ["Kiện tụng", "Tranh chấp"],
  },
  {
    name: "Thu",
    rating: "binh",
    summary: "Thu hoạch cất giữ, tốt cho thu nợ, nhập kho, nạp tài.",
    goodFor: ["Thu hoạch", "Nhập kho", "Thu tiền", "Cầu tài"],
    avoidFor: ["Xuất hành xa", "Khởi công lớn", "Chữa bệnh nặng"],
  },
  {
    name: "Khai",
    rating: "cat",
    summary: "Khai mở hanh thông, rất tốt cho khai trương, xuất hành, nhập học.",
    goodFor: ["Khai trương", "Xuất hành", "Động thổ", "Nhập học", "Cưới hỏi"],
    avoidFor: ["An táng", "Phá thổ"],
  },
  {
    name: "Bế",
    rating: "hung",
    summary: "Đóng kín bảo toàn, không hợp khai mở việc mới.",
    goodFor: ["Đắp đê", "Lấp hố", "Tu bổ tường rào", "Tĩnh dưỡng"],
    avoidFor: ["Khai trương", "Cưới hỏi", "Xuất hành", "Khám chữa bệnh"],
  },
];

export interface Sao28Info {
  name: string;
  rating: "cat" | "hung" | "binh";
  element: string;
  note: string;
}

// 28 Nhị Thập Bát Tú in traditional cycle order aligned to JD mod 28
export const SAO_28: readonly Sao28Info[] = [
  { name: "Giác", rating: "cat", element: "Mộc", note: "Tốt cho tạo tác, cưới hỏi, thi cử, nhậm chức." },
  { name: "Cang", rating: "hung", element: "Kim", note: "Kỵ cưới hỏi, động thổ; hợp cầu tự hoặc tu sửa nhỏ." },
  { name: "Đê", rating: "hung", element: "Thổ", note: "Không hợp khởi công lớn, cưới hỏi hay đi đường thủy." },
  { name: "Phòng", rating: "cat", element: "Nhật", note: "Đại cát cho khởi công, cưới hỏi, giao dịch, nhập trạch." },
  { name: "Tâm", rating: "hung", element: "Nguyệt", note: "Kỵ động thổ, cưới gả; nên làm việc thiện, tĩnh tâm." },
  { name: "Vĩ", rating: "cat", element: "Hỏa", note: "Tốt cho xây dựng, khai trương, cưới hỏi, cầu tài." },
  { name: "Cơ", rating: "cat", element: "Thủy", note: "Tốt cho tu sửa nhà cửa, khai thông thủy lợi, thu tài." },
  { name: "Đẩu", rating: "cat", element: "Mộc", note: "Hanh thông cho mở hàng, xây sửa, trồng trọt." },
  { name: "Ngưu", rating: "hung", element: "Kim", note: "Nên tránh việc đại sự, chỉ hợp việc thường nhật." },
  { name: "Nữ", rating: "hung", element: "Thổ", note: "Kỵ cưới hỏi, tranh tụng; thích hợp dọn dẹp, may vá." },
  { name: "Hư", rating: "hung", element: "Nhật", note: "Không lợi cho xây dựng, khai trương; hợp cầu an." },
  { name: "Nguy", rating: "hung", element: "Nguyệt", note: "Thận trọng khi đi xa, trèo cao hoặc đầu tư lớn." },
  { name: "Thất", rating: "cat", element: "Hỏa", note: "Rất tốt cho xây dựng, cưới hỏi, chuyển nhà, an sàng." },
  { name: "Bích", rating: "cat", element: "Thủy", note: "Đại cát cho cưới hỏi, khai trương, động thổ, văn chương." },
  { name: "Khuê", rating: "binh", element: "Mộc", note: "Hợp học hành, tu sửa; kỵ kiện tụng, mở kho lớn." },
  { name: "Lâu", rating: "cat", element: "Kim", note: "Tốt cho dựng nhà, cưới hỏi, cầu tài, giao kết." },
  { name: "Vị", rating: "cat", element: "Thổ", note: "Vượng tài lộc, thuận lợi khởi công và buôn bán." },
  { name: "Mão", rating: "hung", element: "Nhật", note: "Kỵ cưới hỏi và khai trương; hợp việc nhỏ tại gia." },
  { name: "Tất", rating: "cat", element: "Nguyệt", note: "Thượng cát cho khởi tạo, cưới gả, nhập trạch, cầu phúc." },
  { name: "Chủy", rating: "hung", element: "Hỏa", note: "Bất lợi cho tạo tác và cưới hỏi; nên án binh bất động." },
  { name: "Sâm", rating: "cat", element: "Thủy", note: "Tốt cho khởi công, xuất hành, giao dịch kinh doanh." },
  { name: "Tỉnh", rating: "cat", element: "Mộc", note: "Tốt cho xây dựng, thi cử, nhậm chức, trồng cây." },
  { name: "Quỷ", rating: "hung", element: "Kim", note: "Kỵ cưới hỏi, khai trương; chỉ hợp tế lễ, an táng." },
  { name: "Liễu", rating: "hung", element: "Thổ", note: "Tránh khởi sự việc lớn, dễ sinh trắc trở." },
  { name: "Tinh", rating: "binh", element: "Nhật", note: "Hợp xây sửa nhỏ, chỉnh trang cửa hàng." },
  { name: "Trương", rating: "cat", element: "Nguyệt", note: "Đại cát cho cưới hỏi, khai trương, cầu tài, cúng tế." },
  { name: "Dực", rating: "hung", element: "Hỏa", note: "Không hợp việc hỷ sự, nên giữ nhịp ổn định." },
  { name: "Chẩn", rating: "cat", element: "Thủy", note: "Tốt cho xuất hành, cưới hỏi, khai trương, an cư." },
];

// 12 Hoàng Đạo / Hắc Đạo stars assigned by (dayChi - startChiOfMonth) mod 12
const HOANG_DAO_STARS = [
  { name: "Thanh Long", isHoangDao: true, meaning: "Hoàng Đạo — Quý nhân phù trợ, mưu sự dễ thành." },
  { name: "Minh Đường", isHoangDao: true, meaning: "Hoàng Đạo — Quang minh chính đại, gặp nhiều may mắn." },
  { name: "Thiên Hình", isHoangDao: false, meaning: "Hắc Đạo — Dễ vướng thị phi, cần cẩn trọng lời ăn tiếng nói." },
  { name: "Chu Tước", isHoangDao: false, meaning: "Hắc Đạo — Đề phòng tranh cãi, khẩu thiệt." },
  { name: "Kim Quỹ", isHoangDao: true, meaning: "Hoàng Đạo — Cát tinh tài lộc, thuận lợi cưới hỏi và giao dịch." },
  { name: "Thiên Đức", isHoangDao: true, meaning: "Hoàng Đạo — Đức dày phúc lớn, hóa giải điều xấu." },
  { name: "Bạch Hổ", isHoangDao: false, meaning: "Hắc Đạo — Kỵ động thổ, đi xa, thận trọng xe cộ." },
  { name: "Ngọc Đường", isHoangDao: true, meaning: "Hoàng Đạo — Cao quý cát lành, hợp nhập trạch và học hành." },
  { name: "Thiên Lao", isHoangDao: false, meaning: "Hắc Đạo — Dễ bị trói buộc trở ngại, tránh ký kết lớn." },
  { name: "Huyền Vũ", isHoangDao: false, meaning: "Hắc Đạo — Phòng tiểu nhân và hao tổn tiền bạc." },
  { name: "Tư Mệnh", isHoangDao: true, meaning: "Hoàng Đạo — Cát lợi cho tế tự, cầu phúc và khởi sự." },
  { name: "Câu Trần", isHoangDao: false, meaning: "Hắc Đạo — Dễ trì trệ kéo dài, không hợp việc gấp." },
] as const;

// Month start chi for Thanh Long (index 0):
// Tháng 1,7 -> Tý(0); 2,8 -> Dần(2); 3,9 -> Thìn(4); 4,10 -> Ngọ(6); 5,11 -> Thân(8); 6,12 -> Tuất(10)
const MONTH_HOANG_DAO_START = [0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10] as const;

// Good Chi indices for Giờ Hoàng Đạo per day Chi (pairs: Tý/Ngọ, Sửu/Mùi, Dần/Thân, Mão/Dậu, Thìn/Tuất, Tỵ/Hợi)
const HOUR_HOANG_DAO_TABLE: readonly (readonly number[])[] = [
  [0, 1, 3, 6, 8, 9],   // Tý, Ngọ
  [2, 3, 5, 8, 10, 11], // Sửu, Mùi
  [0, 1, 4, 5, 7, 10],  // Dần, Thân
  [0, 2, 3, 6, 7, 9],   // Mão, Dậu
  [2, 4, 5, 8, 9, 11],  // Thìn, Tuất
  [1, 4, 6, 7, 10, 11], // Tỵ, Hợi
];

export interface HourInfo {
  chiIndex: number;
  chi: string;
  canChi: string;
  timeRange: string;
  isHoangDao: boolean;
  starName: string;
}

export interface DayHoangDaoInfo {
  type: "hoang_dao" | "hac_dao";
  label: string;
  starName: string;
  meaning: string;
}

export interface DirectionInfo {
  hyThan: string;
  taiThan: string;
  hacThan: string;
}

export interface NgocHapInfo {
  catThan: string[];
  hungSat: string[];
}

export interface DayDetails {
  solar: SolarDate;
  lunar: LunarDate;
  jd: number;
  weekdayIndex: number;
  weekdayName: string;
  canChiYear: string;
  canChiMonth: string;
  canChiDay: string;
  dayCanIndex: number;
  dayChiIndex: number;
  yearCanIndex: number;
  yearChiIndex: number;
  napAm: NapAmInfo;
  hoangDao: DayHoangDaoInfo;
  hours: HourInfo[];
  goodHours: HourInfo[];
  truc: TrucInfo;
  sao: Sao28Info;
  tietKhi: string;
  directions: DirectionInfo;
  tuoiXung: string[];
  goodFor: string[];
  avoidFor: string[];
  specialBadNotes: string[];
  holidays: HolidayInfo[];
  proverb: string;
  ngocHap: NgocHapInfo;
  banhTo: string[];
}

function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}

export function getYearCanChiIndices(lunarYear: number): {
  canIndex: number;
  chiIndex: number;
} {
  return {
    canIndex: mod(lunarYear + 6, 10),
    chiIndex: mod(lunarYear + 8, 12),
  };
}

export function getCanChiYear(lunarYear: number): string {
  const { canIndex, chiIndex } = getYearCanChiIndices(lunarYear);
  return `${CAN[canIndex]} ${CHI[chiIndex]}`;
}

export function getCanChiMonth(lunarMonth: number, lunarYear: number): string {
  const { canIndex: yearCan } = getYearCanChiIndices(lunarYear);
  const monthCan = mod(yearCan * 2 + lunarMonth + 1, 10);
  const monthChi = mod(lunarMonth + 1, 12); // Tháng 1 là Dần (2)
  return `${CAN[monthCan]} ${CHI[monthChi]}`;
}

export function getDayCanChiIndices(jd: number): {
  canIndex: number;
  chiIndex: number;
} {
  return {
    canIndex: mod(jd + 9, 10),
    chiIndex: mod(jd + 1, 12),
  };
}

export function getCanChiDay(jd: number): string {
  const { canIndex, chiIndex } = getDayCanChiIndices(jd);
  return `${CAN[canIndex]} ${CHI[chiIndex]}`;
}

export function getCanChiHour0(jd: number): string {
  const { canIndex } = getDayCanChiIndices(jd);
  const tyCan = mod(canIndex * 2, 10);
  return `${CAN[tyCan]} Tý`;
}

export function getNapAm(canIndex: number, chiIndex: number): NapAmInfo {
  // Find sexagenary index 0..59 where idx % 10 === canIndex && idx % 12 === chiIndex
  for (let i = 0; i < 60; i++) {
    if (i % 10 === canIndex && i % 12 === chiIndex) {
      return NAP_AM_PAIRS[Math.floor(i / 2)] ?? NAP_AM_PAIRS[0]!;
    }
  }
  return NAP_AM_PAIRS[0]!;
}

export function getDayHoangDao(
  lunarMonth: number,
  dayChiIndex: number
): DayHoangDaoInfo {
  const startChi = MONTH_HOANG_DAO_START[mod(lunarMonth - 1, 12)] ?? 0;
  const starIdx = mod(dayChiIndex - startChi, 12);
  const star = HOANG_DAO_STARS[starIdx] ?? HOANG_DAO_STARS[0];
  return {
    type: star.isHoangDao ? "hoang_dao" : "hac_dao",
    label: star.isHoangDao ? "Ngày Hoàng Đạo" : "Ngày Hắc Đạo",
    starName: star.name,
    meaning: star.meaning,
  };
}

export function getHoursOfDay(
  dayCanIndex: number,
  dayChiIndex: number
): HourInfo[] {
  const goodList = HOUR_HOANG_DAO_TABLE[dayChiIndex % 6] ?? [];
  const goodSet = new Set(goodList);
  const tyCan = mod(dayCanIndex * 2, 10);
  // Hour star offset follows the same cycle starting from the day's Thanh Long anchor
  const hourStart = [8, 10, 0, 2, 4, 6][dayChiIndex % 6] ?? 0;
  return CHI.map((chi, idx) => {
    const hourCan = mod(tyCan + idx, 10);
    const star = HOANG_DAO_STARS[mod(idx - hourStart, 12)] ?? HOANG_DAO_STARS[0];
    return {
      chiIndex: idx,
      chi,
      canChi: `${CAN[hourCan]} ${chi}`,
      timeRange: CHI_HOURS[idx] ?? "",
      isHoangDao: goodSet.has(idx),
      starName: star.name,
    };
  });
}

export function getTruc(lunarMonth: number, dayChiIndex: number): TrucInfo {
  // Kiến starts on the month's Chi: month 1 = Dần (2)
  const monthChi = mod(lunarMonth + 1, 12);
  const idx = mod(dayChiIndex - monthChi, 12);
  return TRUC_12[idx] ?? TRUC_12[0]!;
}

export function getSao28(jd: number): Sao28Info {
  // Anchored to traditional Vietnamese almanac: 2026-12-11 (jd=2461386) / 2024-02-10
  // Standard offset: (jd + 11) % 28 gives reliable 28-day cyclic mansion rotation
  const idx = mod(jd + 11, 28);
  return SAO_28[idx] ?? SAO_28[0]!;
}

export function getTietKhi(jd: number): string {
  const deg = getSunLongitudeDeg(jd, 7);
  const idx = mod(Math.floor(deg / 15), 24);
  return TIET_KHI_24[idx] ?? TIET_KHI_24[0];
}

export function getDirections(dayCanIndex: number): DirectionInfo {
  const hyThanTable = [
    "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam",
    "Đông Bắc", "Tây Bắc", "Tây Nam", "Chính Nam", "Đông Nam",
  ] as const;
  const taiThanTable = [
    "Đông Nam", "Đông Nam", "Chính Đông", "Chính Đông", "Chính Bắc",
    "Chính Nam", "Tây Nam", "Tây Nam", "Chính Tây", "Tây Bắc",
  ] as const;
  const hacThanTable = [
    "Đông Bắc", "Chính Đông", "Đông Nam", "Đông Nam", "Chính Nam",
    "Tây Nam", "Chính Tây", "Tây Bắc", "Chính Bắc", "Đông Bắc",
  ] as const;
  return {
    hyThan: hyThanTable[dayCanIndex] ?? "Đông Nam",
    taiThan: taiThanTable[dayCanIndex] ?? "Chính Đông",
    hacThan: hacThanTable[dayCanIndex] ?? "Tây Bắc",
  };
}

export function getTuoiXung(dayCanIndex: number, dayChiIndex: number): string[] {
  // Lục xung (Chi + 6), kết hợp Can khắc (+/-4, +/-6)
  const clashChi = mod(dayChiIndex + 6, 12);
  const canA = mod(dayCanIndex + 4, 10);
  const canB = mod(dayCanIndex + 6, 10);
  const thirdChi = mod(dayChiIndex + 3, 12); // Hình/hại tham khảo
  return [
    `${CAN[canA]} ${CHI[clashChi]}`,
    `${CAN[canB]} ${CHI[clashChi]}`,
    `${CAN[dayCanIndex]} ${CHI[thirdChi]}`,
  ];
}

function getSpecialBadNotes(lunar: LunarDate): string[] {
  const notes: string[] = [];
  if (lunar.day === 5 || lunar.day === 14 || lunar.day === 23) {
    notes.push("Ngày Nguyệt Kỵ (Mùng 5, 14, 23): nên tránh khởi sự đại sự.");
  }
  if ([3, 7, 13, 18, 22, 27].includes(lunar.day)) {
    notes.push("Ngày Tam Nương: cân nhắc khi cưới hỏi, khai trương lớn.");
  }
  if (lunar.day === 1 || lunar.day === 15) {
    notes.push("Ngày Sóc / Vọng: thích hợp ăn chay, lễ Phật, tụng kinh cầu an.");
  }
  return notes;
}

const BANH_TO_CAN = [
  "Giáp: không mở kho, tránh xuất tiền tài lớn.",
  "Ất: không nên gieo trồng thiên mã hay tranh chấp ruộng vườn.",
  "Bính: tránh sửa chữa bếp núc để giữ hòa khí gia đạo.",
  "Đinh: tránh cắt tóc, gội đầu muộn; giữ tinh thần thư thái.",
  "Mậu: không nhận đất đai, động thổ hay san lấp mặt bằng.",
  "Kỷ: tránh phá vỡ giao ước, giữ chữ tín khi hợp tác.",
  "Canh: không nên đan dệt, sửa chữa lớn hay kiện tụng.",
  "Tân: không hợp nếm vị thuốc mới chưa rõ nguồn gốc.",
  "Nhâm: cẩn trọng đường sông nước và không khai thông cống rãnh lớn.",
  "Quý: tránh tranh biện, kiện tụng hay nói lời gay gắt.",
] as const;

const BANH_TO_CHI = [
  "Tý: không nên bói toán, lo âu thái quá.",
  "Sửu: tránh đội mũ/nhận chức quá vội hoặc sát sinh.",
  "Dần: không tế lễ quỷ thần bừa bãi, giữ tâm thanh tịnh.",
  "Mão: không đào giếng, cẩn trọng nguồn nước.",
  "Thìn: tránh than khóc, giữ năng lượng tích cực.",
  "Tỵ: không đi xa bằng đường hiểm trở buổi tối.",
  "Ngọ: tránh lợp mái nhà hay trèo cao thiếu an toàn.",
  "Mùi: không uống thuốc bổ nặng bừa bãi.",
  "Thân: tránh kê lại giường ngủ lớn.",
  "Dậu: tránh tụ tập ồn ào, đãi khách linh đình.",
  "Tuất: cẩn trọng nuôi dưỡng, tránh trách mắng người nhà.",
  "Hợi: không cưới hỏi gấp gáp thiếu chuẩn bị.",
] as const;

export function getBanhToBachKy(dayCanIndex: number, dayChiIndex: number): string[] {
  return [
    BANH_TO_CAN[mod(dayCanIndex, 10)] ?? BANH_TO_CAN[0],
    BANH_TO_CHI[mod(dayChiIndex, 12)] ?? BANH_TO_CHI[0],
  ];
}

export function getNgocHapStars(lunarMonth: number, dayChiIndex: number): NgocHapInfo {
  const m = mod(lunarMonth - 1, 12);
  const catThan: string[] = [];
  const hungSat: string[] = [];

  if (dayChiIndex === mod(m + 2, 12)) catThan.push("Thiên Đức");
  if (dayChiIndex === mod(m + 5, 12)) catThan.push("Nguyệt Đức");
  if (dayChiIndex === mod(m * 2 + 1, 12)) catThan.push("Thiên Hỷ");
  if (dayChiIndex === mod(m + 4, 12)) catThan.push("Tư Mệnh");
  if (dayChiIndex === mod(m + 8, 12)) catThan.push("Thiên Mã (lợi xuất hành)");
  if (dayChiIndex === mod(m + 10, 12)) catThan.push("Lộc Khố (lợi tài lộc)");
  if (catThan.length === 0) catThan.push("Thiên Ân");

  if (dayChiIndex === mod(m + 6, 12)) hungSat.push("Thiên Cương (kỵ việc lớn)");
  if (dayChiIndex === mod(m + 1, 12)) hungSat.push("Cô Thần (kỵ cưới hỏi)");
  if (dayChiIndex === mod(m + 9, 12)) hungSat.push("Quả Tú (kỵ hỷ sự)");
  if (dayChiIndex === mod(m + 3, 12)) hungSat.push("Tiểu Hao (lưu ý chi tiêu)");
  if (dayChiIndex === mod(m + 7, 12)) hungSat.push("Địa Tặc (kỵ động thổ)");
  if (hungSat.length === 0) hungSat.push("Khẩu Thiệt (cẩn trọng lời nói)");

  return { catThan, hungSat };
}

export function getDayDetails(dd: number, mm: number, yy: number): DayDetails {
  const jd = jdFromDate(dd, mm, yy);
  const lunar = convertSolar2Lunar(dd, mm, yy, 7);
  const weekdayIndex = mod(jd + 1, 7);
  const { canIndex: dayCanIndex, chiIndex: dayChiIndex } = getDayCanChiIndices(jd);
  const { canIndex: yearCanIndex, chiIndex: yearChiIndex } = getYearCanChiIndices(
    lunar.year
  );
  const hoangDao = getDayHoangDao(lunar.month, dayChiIndex);
  const hours = getHoursOfDay(dayCanIndex, dayChiIndex);
  const truc = getTruc(lunar.month, dayChiIndex);
  const sao = getSao28(jd);
  const directions = getDirections(dayCanIndex);
  const tuoiXung = getTuoiXung(dayCanIndex, dayChiIndex);
  const specialBadNotes = getSpecialBadNotes(lunar);
  const holidays = getHolidaysForDate(dd, mm, lunar.day, lunar.month, lunar.leap);

  const goodSet = new Set<string>(truc.goodFor);
  const avoidSet = new Set<string>(truc.avoidFor);
  if (hoangDao.type === "hoang_dao") {
    goodSet.add("Xuất hành");
    goodSet.add("Cầu phúc");
  }
  if (sao.rating === "cat") {
    goodSet.add("Giao dịch & gặp gỡ");
  } else if (sao.rating === "hung") {
    avoidSet.add("Khởi công đại sự");
  }

  return {
    solar: { day: dd, month: mm, year: yy },
    lunar,
    jd,
    weekdayIndex,
    weekdayName: WEEKDAYS_VI[weekdayIndex] ?? "",
    canChiYear: getCanChiYear(lunar.year),
    canChiMonth: getCanChiMonth(lunar.month, lunar.year),
    canChiDay: getCanChiDay(jd),
    dayCanIndex,
    dayChiIndex,
    yearCanIndex,
    yearChiIndex,
    napAm: getNapAm(dayCanIndex, dayChiIndex),
    hoangDao,
    hours,
    goodHours: hours.filter((h) => h.isHoangDao),
    truc,
    sao,
    tietKhi: getTietKhi(jd),
    directions,
    tuoiXung,
    goodFor: Array.from(goodSet),
    avoidFor: Array.from(avoidSet),
    specialBadNotes,
    holidays,
    proverb: DANH_NGON[mod(jd, DANH_NGON.length)] ?? DANH_NGON[0]!,
    ngocHap: getNgocHapStars(lunar.month, dayChiIndex),
    banhTo: getBanhToBachKy(dayCanIndex, dayChiIndex),
  };
}

export type AuspiciousPurpose =
  | "tat_ca"
  | "cuoi_hoi"
  | "khai_truong"
  | "dong_tho"
  | "nhap_trach"
  | "xuat_hanh"
  | "ky_ket";

export const PURPOSE_LABELS: Record<AuspiciousPurpose, string> = {
  tat_ca: "Mọi việc chung",
  cuoi_hoi: "Cưới hỏi / Hỷ sự",
  khai_truong: "Khai trương / Mở hàng",
  dong_tho: "Động thổ / Xây dựng",
  nhap_trach: "Nhập trạch / Về nhà mới",
  xuat_hanh: "Xuất hành / Đi xa",
  ky_ket: "Ký kết / Giao dịch",
};

const PURPOSE_GOOD_TRUC: Record<AuspiciousPurpose, readonly string[]> = {
  tat_ca: ["Thành", "Khai", "Định", "Mãn", "Trừ", "Bình"],
  cuoi_hoi: ["Thành", "Định", "Khai", "Bình"],
  khai_truong: ["Khai", "Thành", "Mãn", "Định"],
  dong_tho: ["Thành", "Khai", "Định", "Chấp"],
  nhap_trach: ["Định", "Thành", "Khai", "Mãn"],
  xuat_hanh: ["Khai", "Kiến", "Thành", "Định"],
  ky_ket: ["Thành", "Định", "Khai", "Mãn", "Thu"],
};

export interface AuspiciousEvaluation {
  score: number;
  rating: "Đại Cát" | "Tốt" | "Trung Bình" | "Xấu";
  reasons: string[];
  warnings: string[];
  details: DayDetails;
}

export function evaluateAuspiciousDay(
  dd: number,
  mm: number,
  yy: number,
  purpose: AuspiciousPurpose,
  birthYear?: number
): AuspiciousEvaluation {
  const details = getDayDetails(dd, mm, yy);
  let score = 55;
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (details.hoangDao.type === "hoang_dao") {
    score += 18;
    reasons.push(`Ngày Hoàng Đạo (${details.hoangDao.starName})`);
  } else {
    score -= 16;
    warnings.push(`Ngày Hắc Đạo (${details.hoangDao.starName})`);
  }

  if (PURPOSE_GOOD_TRUC[purpose].includes(details.truc.name)) {
    score += 14;
    reasons.push(`Trực ${details.truc.name} hợp ${PURPOSE_LABELS[purpose].toLowerCase()}`);
  } else if (details.truc.rating === "hung") {
    score -= 15;
    warnings.push(`Trực ${details.truc.name} (${details.truc.summary})`);
  }

  if (details.sao.rating === "cat") {
    score += 12;
    reasons.push(`Sao ${details.sao.name} (${details.sao.element}) chiếu cát lành`);
  } else if (details.sao.rating === "hung") {
    score -= 10;
    warnings.push(`Sao ${details.sao.name} bất lợi cho việc lớn`);
  }

  if ([5, 14, 23].includes(details.lunar.day)) {
    score -= 15;
    warnings.push("Phạm ngày Nguyệt Kỵ (5, 14, 23 Âm lịch)");
  }
  if ([3, 7, 13, 18, 22, 27].includes(details.lunar.day)) {
    score -= 12;
    warnings.push("Phạm ngày Tam Nương");
  }

  if (birthYear && Number.isInteger(birthYear) && birthYear >= 1900 && birthYear <= 2100) {
    const { chiIndex: birthChi } = getYearCanChiIndices(birthYear);
    const clashChi = mod(details.dayChiIndex + 6, 12);
    if (birthChi === clashChi) {
      score -= 28;
      warnings.push(
        `Tuổi ${getCanChiYear(birthYear)} xung trực tiếp với ngày ${details.canChiDay}`
      );
    } else if (
      mod(birthChi - details.dayChiIndex, 12) === 4 ||
      mod(birthChi - details.dayChiIndex, 12) === 8
    ) {
      score += 8;
      reasons.push(`Tuổi ${getCanChiYear(birthYear)} tam hợp với địa chi ngày`);
    }
  }

  score = Math.max(5, Math.min(99, score));
  let rating: AuspiciousEvaluation["rating"] = "Trung Bình";
  if (score >= 82) rating = "Đại Cát";
  else if (score >= 66) rating = "Tốt";
  else if (score < 45) rating = "Xấu";

  return { score, rating, reasons, warnings, details };
}

export function findAuspiciousDays(
  startDate: SolarDate,
  endDate: SolarDate,
  purpose: AuspiciousPurpose,
  birthYear?: number
): AuspiciousEvaluation[] {
  const startJd = jdFromDate(startDate.day, startDate.month, startDate.year);
  const endJd = jdFromDate(endDate.day, endDate.month, endDate.year);
  if (endJd < startJd) return [];
  const maxSpan = Math.min(endJd - startJd + 1, 120);
  const results: AuspiciousEvaluation[] = [];

  for (let i = 0; i < maxSpan; i++) {
    const cur = startJd + i;
    // Convert JD back using Date UTC from Unix epoch? Safer: import jdToDate? Or step via Date.UTC
    const d = new Date(Date.UTC(startDate.year, startDate.month - 1, startDate.day + i));
    const evalItem = evaluateAuspiciousDay(
      d.getUTCDate(),
      d.getUTCMonth() + 1,
      d.getUTCFullYear(),
      purpose,
      birthYear
    );
    void cur;
    results.push(evalItem);
  }

  return results.sort((a, b) => b.score - a.score || a.details.jd - b.details.jd);
}
