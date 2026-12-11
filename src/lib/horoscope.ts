import { getCanChiYear, getNapAm, getYearCanChiIndices, type NapAmInfo } from "./almanac";

export type Gender = "nam" | "nu";

export interface SaoChieuMenhInfo {
  name: string;
  rating: "Cát" | "Trung Bình" | "Hung";
  element: string;
  summary: string;
  cautionMonths: string;
  remedy: string;
}

export interface NienHanInfo {
  name: string;
  rating: "Cát" | "Bình" | "Hung";
  summary: string;
  advice: string;
}

export interface CungPhiInfo {
  cung: string;
  nhom: "Đông Tứ Mệnh" | "Tây Tứ Mệnh";
  element: string;
  goodDirections: { type: string; direction: string }[];
  badDirections: { type: string; direction: string }[];
}

export interface HoroscopeResult {
  birthYear: number;
  targetYear: number;
  gender: Gender;
  lunarAge: number;
  birthCanChi: string;
  targetCanChi: string;
  napAm: NapAmInfo;
  cungPhi: CungPhiInfo;
  saoChieuMenh: SaoChieuMenhInfo;
  nienHan: NienHanInfo;
  tamTai: {
    hasTamTai: boolean;
    tamTaiYears: string[];
    explanation: string;
  };
  kimLau: {
    hasKimLau: boolean;
    type: string | null;
    explanation: string;
  };
  hoangOc: {
    palace: string;
    isBad: boolean;
    explanation: string;
  };
}

const SAO_DETAILS: Record<string, SaoChieuMenhInfo> = {
  "La Hầu": {
    name: "La Hầu",
    rating: "Hung",
    element: "Kim",
    summary: "Chủ về khẩu thiệt, thị phi, hao tài hoặc sức khỏe mắt/huyết áp.",
    cautionMonths: "Tháng 1 và tháng 7 Âm lịch",
    remedy: "Giữ tâm bình hòa, tránh tranh chấp, làm việc thiện và kiểm tra sức khỏe định kỳ.",
  },
  "Thổ Tú": {
    name: "Thổ Tú",
    rating: "Trung Bình",
    element: "Thổ",
    summary: "Tiến độ công việc dễ chững lại, tâm lý hay lo âu, đề phòng tiểu nhân.",
    cautionMonths: "Tháng 4 và tháng 8 Âm lịch",
    remedy: "Kiên nhẫn giữ ổn định, chú trọng gia đạo hòa thuận.",
  },
  "Thủy Diệu": {
    name: "Thủy Diệu",
    rating: "Cát",
    element: "Thủy",
    summary: "Cát tinh về tài lộc và hỷ sự, nhưng nữ giới nên giữ lời ăn tiếng nói.",
    cautionMonths: "Tháng 4 và tháng 8 Âm lịch",
    remedy: "Tận dụng cơ hội mở rộng công việc, tránh đi sông nước xa.",
  },
  "Thái Bạch": {
    name: "Thái Bạch",
    rating: "Hung",
    element: "Kim",
    summary: "Dễ hao tốn tiền bạc, công việc gặp cạnh tranh hoặc áp lực tài chính.",
    cautionMonths: "Tháng 2, tháng 5 và tháng 8 Âm lịch",
    remedy: "Quản trị dòng tiền chặt chẽ, tránh đầu tư mạo hiểm hay cho vay lớn.",
  },
  "Thái Dương": {
    name: "Thái Dương",
    rating: "Cát",
    element: "Hỏa",
    summary: "Đệ nhất cát tinh: công danh rạng rỡ, tài lộc hanh thông, quý nhân nâng đỡ.",
    cautionMonths: "Tháng 6 và tháng 10 Âm lịch (lưu ý sức khỏe)",
    remedy: "Phát huy năng lực lãnh đạo, chủ động nắm bắt dự án mới.",
  },
  "Vân Hớn": {
    name: "Vân Hớn",
    rating: "Trung Bình",
    element: "Hỏa",
    summary: "Bình hòa, nhưng dễ nóng nảy gây bất hòa trong giao tiếp và giấy tờ.",
    cautionMonths: "Tháng 2 và tháng 8 Âm lịch",
    remedy: "Kiềm chế nóng giận, đọc kỹ hợp đồng và văn bản pháp lý.",
  },
  "Kế Đô": {
    name: "Kế Đô",
    rating: "Hung",
    element: "Thổ",
    summary: "Tâm tư bất an, dễ gặp hiểu lầm hoặc mệt mỏi tinh thần.",
    cautionMonths: "Tháng 3 và tháng 9 Âm lịch",
    remedy: "Giữ nhịp sống cân bằng, chia sẻ với người thân, tránh bi quan.",
  },
  "Thái Âm": {
    name: "Thái Âm",
    rating: "Cát",
    element: "Thủy",
    summary: "Cát tinh chủ về bất động sản, danh vọng, hỷ sự và tài lộc viên mãn.",
    cautionMonths: "Tháng 11 Âm lịch",
    remedy: "Thuận lợi mua bán nhà đất, lập gia đình, triển khai kế hoạch dài hạn.",
  },
  "Mộc Đức": {
    name: "Mộc Đức",
    rating: "Cát",
    element: "Mộc",
    summary: "Bình an, hòa hợp, nhiều cơ hội tốt về học vấn, hôn nhân và sự nghiệp.",
    cautionMonths: "Tháng 10 và tháng 12 Âm lịch",
    remedy: "Duy trì kết nối gia đình và cộng đồng, phát triển chuyên môn.",
  },
};

// Index by (lunarAge - 1) % 9
const NAM_SAO_ORDER = [
  "La Hầu", "Thổ Tú", "Thủy Diệu", "Thái Bạch", "Thái Dương",
  "Vân Hớn", "Kế Đô", "Thái Âm", "Mộc Đức",
] as const;

const NU_SAO_ORDER = [
  "Kế Đô", "Vân Hớn", "Mộc Đức", "Thái Âm", "Thổ Tú",
  "La Hầu", "Thái Dương", "Thái Bạch", "Thủy Diệu",
] as const;

const HAN_DETAILS: Record<string, NienHanInfo> = {
  "Huỳnh Tuyền": {
    name: "Huỳnh Tuyền",
    rating: "Hung",
    summary: "Chủ về sức khỏe, đau đầu, chóng mặt, tránh làm việc quá sức.",
    advice: "Khám sức khỏe định kỳ, hạn chế buôn bán đường thủy.",
  },
  "Tam Kheo": {
    name: "Tam Kheo",
    rating: "Bình",
    summary: "Lưu ý xương khớp, tay chân và các vấn đề về thị lực.",
    advice: "Cẩn trọng khi đi lại, tập thể dục nhẹ nhàng, tránh tụ tập ồn ào.",
  },
  "Ngũ Mộ": {
    name: "Ngũ Mộ",
    rating: "Bình",
    summary: "Phòng hao tài mất của, không nên mua đồ không rõ nguồn gốc.",
    advice: "Giữ hóa đơn chứng từ rõ ràng, cẩn trọng khi ngủ nhờ người lạ.",
  },
  "Thiên Tinh": {
    name: "Thiên Tinh",
    rating: "Bình",
    summary: "Lưu ý vấn đề tiêu hóa và rắc rối giấy tờ pháp lý.",
    advice: "Ăn uống hợp vệ sinh, minh bạch hợp đồng và sổ sách.",
  },
  "Toán Tận": {
    name: "Toán Tận",
    rating: "Hung",
    summary: "Hạn hao tài bất ngờ hoặc tai nạn giao thông nếu chủ quan.",
    advice: "Không mang nhiều tài sản khi đi đường, thận trọng khi tham gia giao thông.",
  },
  "Thiên La": {
    name: "Thiên La",
    rating: "Bình",
    summary: "Tâm lý dễ lo âu, vợ chồng dễ nảy sinh hiểu lầm nhỏ.",
    advice: "Lắng nghe và nhường nhịn trong gia đình, giữ tinh thần lạc quan.",
  },
  "Địa Võng": {
    name: "Địa Võng",
    rating: "Bình",
    summary: "Phòng lời qua tiếng lại, dễ vướng chuyện thị phi.",
    advice: "Không đi khuya nơi vắng, không tham gia bàn tán chuyện người khác.",
  },
  "Diêm Vương": {
    name: "Diêm Vương",
    rating: "Cát",
    summary: "Tốt cho tài lộc buôn bán nếu khỏe mạnh; nữ giới sinh nở cần chú ý dưỡng sức.",
    advice: "Chủ động chăm sóc sức khỏe, phát huy duyên kinh doanh.",
  },
};

// Age cycle mod 8 starting from age 10 (index 0 -> age 10, 18, 26...)
// Nam: Huỳnh Tuyền, Tam Kheo, Ngũ Mộ, Thiên Tinh, Toán Tận, Thiên La, Địa Võng, Diêm Vương
const NAM_HAN_FROM_10 = [
  "Huỳnh Tuyền", "Tam Kheo", "Ngũ Mộ", "Thiên Tinh",
  "Toán Tận", "Thiên La", "Địa Võng", "Diêm Vương",
] as const;

// Nu: Toán Tận, Thiên Tinh, Ngũ Mộ, Tam Kheo, Huỳnh Tuyền, Diêm Vương, Địa Võng, Thiên La
const NU_HAN_FROM_10 = [
  "Toán Tận", "Thiên Tinh", "Ngũ Mộ", "Tam Kheo",
  "Huỳnh Tuyền", "Diêm Vương", "Địa Võng", "Thiên La",
] as const;

function digitSumToSingle(n: number): number {
  let s = n;
  while (s >= 10) {
    s = String(s)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return s === 0 ? 9 : s;
}

const CUNG_PHI_DATA: Record<
  string,
  {
    nhom: "Đông Tứ Mệnh" | "Tây Tứ Mệnh";
    element: string;
    good: [string, string, string, string];
    bad: [string, string, string, string];
  }
> = {
  Khảm: {
    nhom: "Đông Tứ Mệnh",
    element: "Thủy",
    good: ["Đông Nam", "Chính Đông", "Chính Nam", "Chính Bắc"],
    bad: ["Tây Nam", "Đông Bắc", "Tây Bắc", "Chính Tây"],
  },
  Ly: {
    nhom: "Đông Tứ Mệnh",
    element: "Hỏa",
    good: ["Chính Đông", "Đông Nam", "Chính Bắc", "Chính Nam"],
    bad: ["Tây Bắc", "Chính Tây", "Tây Nam", "Đông Bắc"],
  },
  Chấn: {
    nhom: "Đông Tứ Mệnh",
    element: "Mộc",
    good: ["Chính Nam", "Chính Bắc", "Đông Nam", "Chính Đông"],
    bad: ["Chính Tây", "Tây Bắc", "Đông Bắc", "Tây Nam"],
  },
  Tốn: {
    nhom: "Đông Tứ Mệnh",
    element: "Mộc",
    good: ["Chính Bắc", "Chính Nam", "Chính Đông", "Đông Nam"],
    bad: ["Đông Bắc", "Tây Nam", "Chính Tây", "Tây Bắc"],
  },
  Càn: {
    nhom: "Tây Tứ Mệnh",
    element: "Kim",
    good: ["Chính Tây", "Đông Bắc", "Tây Nam", "Tây Bắc"],
    bad: ["Chính Nam", "Chính Đông", "Chính Bắc", "Đông Nam"],
  },
  Đoài: {
    nhom: "Tây Tứ Mệnh",
    element: "Kim",
    good: ["Tây Bắc", "Tây Nam", "Đông Bắc", "Chính Tây"],
    bad: ["Chính Đông", "Chính Nam", "Đông Nam", "Chính Bắc"],
  },
  Cấn: {
    nhom: "Tây Tứ Mệnh",
    element: "Thổ",
    good: ["Tây Nam", "Tây Bắc", "Chính Tây", "Đông Bắc"],
    bad: ["Đông Nam", "Chính Bắc", "Chính Nam", "Chính Đông"],
  },
  Khôn: {
    nhom: "Tây Tứ Mệnh",
    element: "Thổ",
    good: ["Đông Bắc", "Chính Tây", "Tây Bắc", "Tây Nam"],
    bad: ["Chính Bắc", "Đông Nam", "Chính Đông", "Chính Nam"],
  },
};

export function getCungPhi(birthYear: number, gender: Gender): CungPhiInfo {
  // For 1900..1999: Nam = (10 - s) % 9, Nu = (5 + s) % 9; For 2000..2099: Nam = (9 - s) % 9, Nu = (6 + s) % 9
  const lastTwo = digitSumToSingle(birthYear % 100);
  let kua: number;
  if (birthYear >= 2000) {
    kua = gender === "nam" ? (9 - lastTwo + 9) % 9 : (6 + lastTwo) % 9;
  } else {
    kua = gender === "nam" ? (10 - lastTwo + 9) % 9 : (5 + lastTwo) % 9;
  }
  if (kua === 0) kua = 9;
  if (kua === 5) kua = gender === "nam" ? 2 : 8;

  const kuaMap: Record<number, string> = {
    1: "Khảm",
    2: "Khôn",
    3: "Chấn",
    4: "Tốn",
    6: "Càn",
    7: "Đoài",
    8: "Cấn",
    9: "Ly",
  };
  const cung = kuaMap[kua] ?? "Khảm";
  const info = CUNG_PHI_DATA[cung] ?? CUNG_PHI_DATA["Khảm"]!;
  const goodNames = ["Sinh Khí", "Thiên Y", "Diên Niên", "Phục Vị"];
  const badNames = ["Tuyệt Mệnh", "Ngũ Quỷ", "Lục Sát", "Họa Hại"];

  return {
    cung,
    nhom: info.nhom,
    element: info.element,
    goodDirections: info.good.map((dir, i) => ({ type: goodNames[i] ?? "", direction: dir })),
    badDirections: info.bad.map((dir, i) => ({ type: badNames[i] ?? "", direction: dir })),
  };
}

const HOANG_OC_PALACES = [
  { name: "Nhất Cát", isBad: false, desc: "Chốn an cư thuận lợi, mọi việc hanh thông." },
  { name: "Nhì Nghi", isBad: false, desc: "Hưng vượng giàu có, có lợi cho gia chủ." },
  { name: "Tam Địa Sát", isBad: true, desc: "Dễ ảnh hưởng sức khỏe, không nên động thổ xây nhà." },
  { name: "Tứ Tấn Tài", isBad: false, desc: "Phúc lộc tới nhà, đại cát để làm nhà." },
  { name: "Ngũ Thọ Tử", isBad: true, desc: "Gia đạo bất hòa, chia rẽ, tránh khởi công nhà ở." },
  { name: "Lục Hoang Ốc", isBad: true, desc: "Khó thành đạt, nhà cửa lạnh lẽo, nên tránh xây dựng." },
] as const;

export function calculateHoroscope(
  birthYear: number,
  gender: Gender,
  targetYear: number
): HoroscopeResult {
  const lunarAge = Math.max(1, targetYear - birthYear + 1);
  const { canIndex, chiIndex } = getYearCanChiIndices(birthYear);
  const napAm = getNapAm(canIndex, chiIndex);
  const cungPhi = getCungPhi(birthYear, gender);

  // Sao Chiếu Mệnh
  const saoIdx = ((lunarAge - 1) % 9 + 9) % 9;
  const saoName =
    gender === "nam"
      ? NAM_SAO_ORDER[saoIdx] ?? "La Hầu"
      : NU_SAO_ORDER[saoIdx] ?? "Kế Đô";
  const saoChieuMenh = SAO_DETAILS[saoName] ?? SAO_DETAILS["La Hầu"]!;

  // Niên Hạn (cyclic from age 10)
  const hanOffset = (((lunarAge - 10) % 8) + 8) % 8;
  const hanName =
    gender === "nam"
      ? NAM_HAN_FROM_10[hanOffset] ?? "Huỳnh Tuyền"
      : NU_HAN_FROM_10[hanOffset] ?? "Toán Tận";
  const nienHan = HAN_DETAILS[hanName] ?? HAN_DETAILS["Huỳnh Tuyền"]!;

  // Tam Tai
  const { chiIndex: targetChi } = getYearCanChiIndices(targetYear);
  // Chi indices: Tý=0, Sửu=1, Dần=2, Mão=3, Thìn=4, Tỵ=5, Ngọ=6, Mùi=7, Thân=8, Dậu=9, Tuất=10, Hợi=11
  let tamTaiIndices: number[];
  let tamTaiLabels: string[];
  if ([8, 0, 4].includes(chiIndex)) {
    tamTaiIndices = [2, 3, 4];
    tamTaiLabels = ["Dần", "Mão", "Thìn"];
  } else if ([2, 6, 10].includes(chiIndex)) {
    tamTaiIndices = [8, 9, 10];
    tamTaiLabels = ["Thân", "Dậu", "Tuất"];
  } else if ([11, 3, 7].includes(chiIndex)) {
    tamTaiIndices = [5, 6, 7];
    tamTaiLabels = ["Tỵ", "Ngọ", "Mùi"];
  } else {
    tamTaiIndices = [11, 0, 1];
    tamTaiLabels = ["Hợi", "Tý", "Sửu"];
  }
  const hasTamTai = tamTaiIndices.includes(targetChi);

  // Kim Lâu
  const klRem = lunarAge % 9;
  const klMap: Record<number, string> = {
    1: "Kim Lâu Thân (kỵ bản thân)",
    3: "Kim Lâu Thê (kỵ vợ/chồng)",
    6: "Kim Lâu Tử (kỵ con cái)",
    8: "Kim Lâu Súc (kỵ gia súc, kinh doanh)",
  };
  const kimLauType = klMap[klRem] ?? null;

  // Hoang Ốc (authentic decade + unit count)
  const tens = Math.floor(lunarAge / 10);
  const ones = lunarAge % 10;
  const startPalace = tens > 0 ? (tens - 1) % 6 : 0;
  const hoangOcIdx = (startPalace + ones) % 6;
  const ho = HOANG_OC_PALACES[hoangOcIdx] ?? HOANG_OC_PALACES[0];

  return {
    birthYear,
    targetYear,
    gender,
    lunarAge,
    birthCanChi: getCanChiYear(birthYear),
    targetCanChi: getCanChiYear(targetYear),
    napAm,
    cungPhi,
    saoChieuMenh,
    nienHan,
    tamTai: {
      hasTamTai,
      tamTaiYears: tamTaiLabels,
      explanation: hasTamTai
        ? `Năm ${getCanChiYear(targetYear)} thuộc hạn Tam Tai (${tamTaiLabels.join(" - ")}), nên thận trọng khi khởi sự việc trọng đại.`
        : `Không phạm Tam Tai trong năm ${targetYear} (hạn Tam Tai rơi vào các năm ${tamTaiLabels.join(", ")}).`,
    },
    kimLau: {
      hasKimLau: kimLauType !== null,
      type: kimLauType,
      explanation: kimLauType
        ? `Tuổi mụ ${lunarAge} phạm ${kimLauType}. Nên cân nhắc mượn tuổi làm nhà hoặc chọn năm khác cưới hỏi.`
        : `Tuổi mụ ${lunarAge} không phạm Kim Lâu.`,
    },
    hoangOc: {
      palace: ho.name,
      isBad: ho.isBad,
      explanation: `Cung ${ho.name}: ${ho.desc}`,
    },
  };
}
