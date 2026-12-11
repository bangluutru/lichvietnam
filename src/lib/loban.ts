import type { CungPhiInfo } from "./horoscope";

export interface SonHuongInfo {
  index: number;
  son: string;
  huong: string;
  batQuai: string;
  element: string;
  startDeg: number;
  endDeg: number;
  centerDeg: number;
}

// 24 Sơn Hướng clockwise starting from Bắc (Tý centered at 0°)
export const SON_HUONG_24: readonly SonHuongInfo[] = [
  { index: 0, son: "Tý", huong: "Chính Bắc", batQuai: "Khảm", element: "Thủy", startDeg: 352.5, endDeg: 7.5, centerDeg: 0 },
  { index: 1, son: "Quý", huong: "Chính Bắc", batQuai: "Khảm", element: "Thủy", startDeg: 7.5, endDeg: 22.5, centerDeg: 15 },
  { index: 2, son: "Sửu", huong: "Đông Bắc", batQuai: "Cấn", element: "Thổ", startDeg: 22.5, endDeg: 37.5, centerDeg: 30 },
  { index: 3, son: "Cấn", huong: "Đông Bắc", batQuai: "Cấn", element: "Thổ", startDeg: 37.5, endDeg: 52.5, centerDeg: 45 },
  { index: 4, son: "Dần", huong: "Đông Bắc", batQuai: "Cấn", element: "Mộc", startDeg: 52.5, endDeg: 67.5, centerDeg: 60 },
  { index: 5, son: "Giáp", huong: "Chính Đông", batQuai: "Chấn", element: "Mộc", startDeg: 67.5, endDeg: 82.5, centerDeg: 75 },
  { index: 6, son: "Mão", huong: "Chính Đông", batQuai: "Chấn", element: "Mộc", startDeg: 82.5, endDeg: 97.5, centerDeg: 90 },
  { index: 7, son: "Ất", huong: "Chính Đông", batQuai: "Chấn", element: "Mộc", startDeg: 97.5, endDeg: 112.5, centerDeg: 105 },
  { index: 8, son: "Thìn", huong: "Đông Nam", batQuai: "Tốn", element: "Thổ", startDeg: 112.5, endDeg: 127.5, centerDeg: 120 },
  { index: 9, son: "Tốn", huong: "Đông Nam", batQuai: "Tốn", element: "Mộc", startDeg: 127.5, endDeg: 142.5, centerDeg: 135 },
  { index: 10, son: "Tỵ", huong: "Đông Nam", batQuai: "Tốn", element: "Hỏa", startDeg: 142.5, endDeg: 157.5, centerDeg: 150 },
  { index: 11, son: "Bính", huong: "Chính Nam", batQuai: "Ly", element: "Hỏa", startDeg: 157.5, endDeg: 172.5, centerDeg: 165 },
  { index: 12, son: "Ngọ", huong: "Chính Nam", batQuai: "Ly", element: "Hỏa", startDeg: 172.5, endDeg: 187.5, centerDeg: 180 },
  { index: 13, son: "Đinh", huong: "Chính Nam", batQuai: "Ly", element: "Hỏa", startDeg: 187.5, endDeg: 202.5, centerDeg: 195 },
  { index: 14, son: "Mùi", huong: "Tây Nam", batQuai: "Khôn", element: "Thổ", startDeg: 202.5, endDeg: 217.5, centerDeg: 210 },
  { index: 15, son: "Khôn", huong: "Tây Nam", batQuai: "Khôn", element: "Thổ", startDeg: 217.5, endDeg: 232.5, centerDeg: 225 },
  { index: 16, son: "Thân", huong: "Tây Nam", batQuai: "Khôn", element: "Kim", startDeg: 232.5, endDeg: 247.5, centerDeg: 240 },
  { index: 17, son: "Canh", huong: "Chính Tây", batQuai: "Đoài", element: "Kim", startDeg: 247.5, endDeg: 262.5, centerDeg: 255 },
  { index: 18, son: "Dậu", huong: "Chính Tây", batQuai: "Đoài", element: "Kim", startDeg: 262.5, endDeg: 277.5, centerDeg: 270 },
  { index: 19, son: "Tân", huong: "Chính Tây", batQuai: "Đoài", element: "Kim", startDeg: 277.5, endDeg: 292.5, centerDeg: 285 },
  { index: 20, son: "Tuất", huong: "Tây Bắc", batQuai: "Càn", element: "Thổ", startDeg: 292.5, endDeg: 307.5, centerDeg: 300 },
  { index: 21, son: "Càn", huong: "Tây Bắc", batQuai: "Càn", element: "Kim", startDeg: 307.5, endDeg: 322.5, centerDeg: 315 },
  { index: 22, son: "Hợi", huong: "Tây Bắc", batQuai: "Càn", element: "Thủy", startDeg: 322.5, endDeg: 337.5, centerDeg: 330 },
  { index: 23, son: "Nhâm", huong: "Chính Bắc", batQuai: "Khảm", element: "Thủy", startDeg: 337.5, endDeg: 352.5, centerDeg: 345 },
];

export interface CompassReading {
  degrees: number;
  sonInfo: SonHuongInfo;
  toa: string;
  batTrachMatch?: {
    isGood: boolean;
    label: string;
  };
}

export function normalizeDegrees(deg: number): number {
  const n = ((deg % 360) + 360) % 360;
  return Math.round(n * 10) / 10;
}

export function getCompassReading(
  rawDegrees: number,
  cungPhi?: CungPhiInfo
): CompassReading {
  const degrees = normalizeDegrees(rawDegrees);
  const shifted = (degrees + 7.5) % 360;
  const idx = Math.floor(shifted / 15) % 24;
  const sonInfo = SON_HUONG_24[idx] ?? SON_HUONG_24[0]!;
  const toaInfo = SON_HUONG_24[(idx + 12) % 24] ?? SON_HUONG_24[12]!;

  let batTrachMatch: CompassReading["batTrachMatch"];
  if (cungPhi) {
    const goodHit = cungPhi.goodDirections.find(
      (d) => d.direction === sonInfo.huong
    );
    if (goodHit) {
      batTrachMatch = { isGood: true, label: `Cát (${goodHit.type})` };
    } else {
      const badHit = cungPhi.badDirections.find(
        (d) => d.direction === sonInfo.huong
      );
      batTrachMatch = {
        isGood: false,
        label: badHit ? `Hung (${badHit.type})` : "Không hợp mệnh",
      };
    }
  }

  return {
    degrees,
    sonInfo,
    toa: `${toaInfo.son} (${toaInfo.huong})`,
    batTrachMatch,
  };
}

// --- Thước Lỗ Ban 3 Loại ---

export type LoBanKey = "52.2" | "42.9" | "38.8";

export interface LoBanCung {
  name: string;
  isGood: boolean;
  meaning: string;
  subNames: readonly string[];
}

export interface LoBanDefinition {
  key: LoBanKey;
  title: string;
  subtitle: string;
  cycleCm: number;
  cungList: readonly LoBanCung[];
}

export const LOBAN_RULERS: Record<LoBanKey, LoBanDefinition> = {
  "52.2": {
    key: "52.2",
    title: "Thước 52.2 cm (Thông thủy)",
    subtitle: "Đo khoảng thông thủy: cửa chính, cửa sổ, chiều cao tầng, ô thoáng",
    cycleCm: 52.2,
    cungList: [
      {
        name: "Quý Nhân",
        isGood: true,
        meaning: "Gia đình bình an, gặp nhiều quý nhân giúp đỡ, con cái thông minh.",
        subNames: ["Quyền Lộc", "Trung Tín", "Tác Quan", "Phát Đạt", "Thông Minh"],
      },
      {
        name: "Hiểm Họa",
        isGood: false,
        meaning: "Dễ gặp trắc trở tài chính, gia đạo bất an, hao tán.",
        subNames: ["Án Thành", "Hỗn Nhân", "Thất Hiếu", "Tai Họa", "Trường Bệnh"],
      },
      {
        name: "Thiên Tai",
        isGood: false,
        meaning: "Bất lợi về sức khỏe, bệnh tật hoặc tai nạn bất ngờ.",
        subNames: ["Hoàn Tử", "Quan Tài", "Thân Tàn", "Thất Tài", "Hệ Quả"],
      },
      {
        name: "Thiên Tài",
        isGood: true,
        meaning: "Thiên lộc hanh thông, làm ăn phát đạt, con cái hiếu thảo.",
        subNames: ["Thi Thơ", "Văn Học", "Thanh Quý", "Tác Lộc", "Thiên Lộc"],
      },
      {
        name: "Phúc Lộc",
        isGood: true,
        meaning: "Sung túc, gia môn hưng thịnh, công danh sự nghiệp vững bền.",
        subNames: ["Trí Tồn", "Phú Quý", "Tiến Bửu", "Thập Thiện", "Văn Chương"],
      },
      {
        name: "Cô Độc",
        isGood: false,
        meaning: "Hao tài tốn của, cô đơn, dễ chia ly hoặc bất hòa.",
        subNames: ["Bạc Nghịch", "Vô Vọng", "Ly Tán", "Tửu Thục", "Dâm Dục"],
      },
      {
        name: "Thiên Tặc",
        isGood: false,
        meaning: "Đề phòng trộm cắp, kiện tụng, bệnh tật bất ngờ.",
        subNames: ["Phong Bệnh", "Chiêu Ôn", "Ôn Tài", "Ngục Tù", "Quang Tài"],
      },
      {
        name: "Tể Tướng",
        isGood: true,
        meaning: "Hanh thông mọi mặt, con cái hiếu thuận, gia chủ thăng tiến.",
        subNames: ["Đại Tài", "Thi Thơ", "Hoạnh Tài", "Hiếu Tử", "Quý Nhân"],
      },
    ],
  },
  "42.9": {
    key: "42.9",
    title: "Thước 42.9 cm (Dương trạch)",
    subtitle: "Đo khối xây dựng & nội thất: bệ bếp, bậc cầu thang, giường, tủ",
    cycleCm: 42.9,
    cungList: [
      {
        name: "Tài",
        isGood: true,
        meaning: "Tài đức, tiền bạc dồi dào, gặp nhiều vận may kinh doanh.",
        subNames: ["Tài Đức", "Báo Khố", "Lục Hợp", "Nghênh Phúc"],
      },
      {
        name: "Bệnh",
        isGood: false,
        meaning: "Dễ ốm đau, hao tài, gặp chuyện bất lợi.",
        subNames: ["Thoát Tài", "Công Sự", "Lao Chấp", "Cô Quả"],
      },
      {
        name: "Ly",
        isGood: false,
        meaning: "Chia ly, mất mát, tài lộc tiêu tán.",
        subNames: ["Trưởng Khố", "Kiếp Tài", "Quan Quỷ", "Thất Thoát"],
      },
      {
        name: "Nghĩa",
        isGood: true,
        meaning: "Cát lợi, quý nhân phù trợ, gia đạo hòa thuận.",
        subNames: ["Thêm Đinh", "Ích Lợi", "Quý Tử", "Đại Cát"],
      },
      {
        name: "Quan",
        isGood: true,
        meaning: "Thuận lợi công danh, thăng tiến và tài lộc.",
        subNames: ["Thuận Khoa", "Hoành Tài", "Tiến Ích", "Phú Quý"],
      },
      {
        name: "Kiếp",
        isGood: false,
        meaning: "Tai ách, mất mát, kiện tụng không đáng có.",
        subNames: ["Tử Biệt", "Thoát Khẩu", "Ly Hương", "Tài Thất"],
      },
      {
        name: "Hại",
        isGood: false,
        meaning: "Tổn hại danh dự, sức khỏe hoặc tài chính.",
        subNames: ["Tai Chí", "Tử Tuyệt", "Bệnh Lâm", "Khẩu Thiệt"],
      },
      {
        name: "Bản",
        isGood: true,
        meaning: "Gốc rễ vững chắc, tài trí và hưng thịnh lâu dài.",
        subNames: ["Tài Chí", "Đăng Khoa", "Tiến Bảo", "Hưng Vượng"],
      },
    ],
  },
  "38.8": {
    key: "38.8",
    title: "Thước 38.8 cm (Âm phần / Bàn thờ)",
    subtitle: "Đo đồ thờ cúng, bàn thờ, tủ thờ, khung ảnh, phần mộ",
    cycleCm: 38.8,
    cungList: [
      {
        name: "Đinh",
        isGood: true,
        meaning: "Phúc tinh gia đình, thêm nhân đinh và tài lộc.",
        subNames: ["Phúc Tinh", "Cập Đệ", "Tài Vượng", "Đăng Khoa"],
      },
      {
        name: "Hại",
        isGood: false,
        meaning: "Khẩu thiệt, bệnh tật, trắc trở đường con cái.",
        subNames: ["Khẩu Thiệt", "Lâm Bệnh", "Tử Tuyệt", "Họa Chí"],
      },
      {
        name: "Vượng",
        isGood: true,
        meaning: "Hưng thịnh, phúc đức, hỷ sự ngập tràn.",
        subNames: ["Thiên Đức", "Hỷ Sự", "Tiến Bảo", "Nạp Phúc"],
      },
      {
        name: "Khổ",
        isGood: false,
        meaning: "Gian nan, hao tài, gia đạo lục đục.",
        subNames: ["Thất Thoát", "Quan Quỷ", "Kiếp Tài", "Vô Tự"],
      },
      {
        name: "Nghĩa",
        isGood: true,
        meaning: "Đại cát, gia đình hòa hiếu, giàu sang bền vững.",
        subNames: ["Đại Cát", "Tài Vượng", "Ích Lợi", "Thiên Khố"],
      },
      {
        name: "Quan",
        isGood: true,
        meaning: "Phú quý, công danh rạng rỡ, gặp nhiều tài lộc.",
        subNames: ["Phú Quý", "Tiến Bảo", "Tài Lộc", "Thuận Khoa"],
      },
      {
        name: "Tử",
        isGood: false,
        meaning: "Bất lợi nặng, dễ chia ly và hao tán.",
        subNames: ["Ly Hương", "Tử Biệt", "Thoát Đinh", "Thất Tài"],
      },
      {
        name: "Hưng",
        isGood: true,
        meaning: "Hưng vượng, thi cử đỗ đạt, thêm phúc thêm đinh.",
        subNames: ["Đăng Khoa", "Quý Tử", "Thêm Đinh", "Hưng Vượng"],
      },
      {
        name: "Thất",
        isGood: false,
        meaning: "Tổn thất, cô độc, gặp chuyện không may.",
        subNames: ["Cô Quả", "Lao Chấp", "Công Sự", "Thoát Tài"],
      },
      {
        name: "Tài",
        isGood: true,
        meaning: "Tài lộc dồi dào, nghênh đón phúc đức.",
        subNames: ["Nghênh Phúc", "Lục Hợp", "Tiến Bảo", "Tài Đức"],
      },
    ],
  },
};

export interface LoBanReading {
  key: LoBanKey;
  title: string;
  subtitle: string;
  cm: number;
  cungLon: string;
  cungNho: string;
  isGood: boolean;
  meaning: string;
  cungIndex: number;
  subIndex: number;
}

export function measureLoBanSingle(cm: number, key: LoBanKey): LoBanReading {
  const def = LOBAN_RULERS[key];
  const safeCm = Math.max(0, cm);
  const pos = safeCm % def.cycleCm;
  const cungWidth = def.cycleCm / def.cungList.length;
  const cungIndex = Math.min(
    def.cungList.length - 1,
    Math.floor(pos / cungWidth)
  );
  const cung = def.cungList[cungIndex] ?? def.cungList[0]!;
  const subWidth = cungWidth / cung.subNames.length;
  const posInCung = pos - cungIndex * cungWidth;
  const subIndex = Math.min(
    cung.subNames.length - 1,
    Math.floor(posInCung / subWidth)
  );

  return {
    key,
    title: def.title,
    subtitle: def.subtitle,
    cm: safeCm,
    cungLon: cung.name,
    cungNho: cung.subNames[subIndex] ?? "",
    isGood: cung.isGood,
    meaning: cung.meaning,
    cungIndex,
    subIndex,
  };
}

export function measureLoBanAll(cm: number): Record<LoBanKey, LoBanReading> {
  return {
    "52.2": measureLoBanSingle(cm, "52.2"),
    "42.9": measureLoBanSingle(cm, "42.9"),
    "38.8": measureLoBanSingle(cm, "38.8"),
  };
}

export function findNearestGoodDimensions(
  cm: number,
  requiredKeys: LoBanKey[]
): { smaller: number | null; larger: number | null } {
  const keys: LoBanKey[] = requiredKeys.length > 0 ? requiredKeys : ["52.2"];
  const isAllGood = (val: number) =>
    keys.every((k) => measureLoBanSingle(val, k).isGood);

  let smaller: number | null = null;
  let larger: number | null = null;

  for (let delta = 0.5; delta <= 60; delta += 0.5) {
    if (smaller === null) {
      const candidate = Math.round((cm - delta) * 10) / 10;
      if (candidate >= 1 && isAllGood(candidate)) {
        smaller = candidate;
      }
    }
    if (larger === null) {
      const candidate = Math.round((cm + delta) * 10) / 10;
      if (isAllGood(candidate)) {
        larger = candidate;
      }
    }
    if (smaller !== null && larger !== null) break;
  }

  return { smaller, larger };
}
