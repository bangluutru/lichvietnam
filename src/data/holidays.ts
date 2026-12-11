export interface HolidayInfo {
  name: string;
  type: "solar" | "lunar";
  isMajor: boolean;
  description: string;
}

const SOLAR_HOLIDAYS: Record<string, { name: string; isMajor: boolean; description: string }> = {
  "1-1": { name: "Tết Dương Lịch", isMajor: true, description: "Ngày đầu năm mới theo Dương lịch." },
  "3-2": { name: "Thành lập Đảng CSVN", isMajor: false, description: "Kỷ niệm ngày thành lập Đảng Cộng sản Việt Nam (3/2/1930)." },
  "14-2": { name: "Lễ Tình Nhân", isMajor: false, description: "Ngày tôn vinh tình yêu đôi lứa." },
  "27-2": { name: "Ngày Thầy Thuốc Việt Nam", isMajor: false, description: "Tri ân đội ngũ y bác sĩ và nhân viên y tế." },
  "8-3": { name: "Quốc tế Phụ nữ", isMajor: false, description: "Ngày tôn vinh phụ nữ trên toàn thế giới." },
  "26-3": { name: "Ngày thành lập Đoàn TNCS", isMajor: false, description: "Ngày thành lập Đoàn Thanh niên Cộng sản Hồ Chí Minh." },
  "30-4": { name: "Giải phóng miền Nam", isMajor: true, description: "Ngày Giải phóng miền Nam, Thống nhất đất nước (30/4/1975)." },
  "1-5": { name: "Quốc tế Lao động", isMajor: true, description: "Ngày Quốc tế Lao động 1/5." },
  "7-5": { name: "Chiến thắng Điện Biên Phủ", isMajor: false, description: "Kỷ niệm chiến thắng lịch sử Điện Biên Phủ (7/5/1954)." },
  "19-5": { name: "Ngày sinh Chủ tịch Hồ Chí Minh", isMajor: false, description: "Kỷ niệm ngày sinh Chủ tịch Hồ Chí Minh (19/5/1890)." },
  "1-6": { name: "Quốc tế Thiếu nhi", isMajor: false, description: "Ngày Tết của thiếu nhi Việt Nam và thế giới." },
  "28-6": { name: "Ngày Gia đình Việt Nam", isMajor: false, description: "Tôn vinh giá trị mái ấm gia đình Việt." },
  "27-7": { name: "Ngày Thương binh - Liệt sĩ", isMajor: false, description: "Uống nước nhớ nguồn, tri ân anh hùng liệt sĩ." },
  "19-8": { name: "Cách mạng Tháng Tám", isMajor: false, description: "Kỷ niệm Cách mạng Tháng Tám thành công (19/8/1945)." },
  "2-9": { name: "Quốc khánh Việt Nam", isMajor: true, description: "Ngày Quốc khánh nước Cộng hòa Xã hội Chủ nghĩa Việt Nam." },
  "10-10": { name: "Ngày Giải phóng Thủ đô", isMajor: false, description: "Kỷ niệm giải phóng Thủ đô Hà Nội (10/10/1954)." },
  "13-10": { name: "Ngày Doanh nhân Việt Nam", isMajor: false, description: "Tôn vinh giới doanh nhân Việt Nam." },
  "20-10": { name: "Ngày Phụ nữ Việt Nam", isMajor: false, description: "Kỷ niệm thành lập Hội Liên hiệp Phụ nữ Việt Nam." },
  "20-11": { name: "Ngày Nhà giáo Việt Nam", isMajor: false, description: "Tôn sư trọng đạo, tri ân thầy cô giáo." },
  "22-12": { name: "Thành lập QĐND Việt Nam", isMajor: false, description: "Ngày thành lập Quân đội Nhân dân Việt Nam & Quốc phòng toàn dân." },
  "24-12": { name: "Đêm Giáng Sinh", isMajor: false, description: "Lễ Vọng Giáng Sinh." },
  "25-12": { name: "Lễ Giáng Sinh", isMajor: false, description: "Ngày lễ Giáng Sinh (Noel)." },
};

const LUNAR_HOLIDAYS: Record<string, { name: string; isMajor: boolean; description: string }> = {
  "1-1": { name: "Mùng 1 Tết Nguyên Đán", isMajor: true, description: "Ngày đầu năm mới Âm lịch, lễ gia tiên và chúc Tết." },
  "2-1": { name: "Mùng 2 Tết Nguyên Đán", isMajor: true, description: "Ngày mùng 2 Tết cổ truyền, thăm hỏi bên ngoại và họ hàng." },
  "3-1": { name: "Mùng 3 Tết Nguyên Đán", isMajor: true, description: "Ngày mùng 3 Tết thầy, hóa vàng tiễn gia tiên." },
  "15-1": { name: "Tết Nguyên Tiêu (Rằm tháng Giêng)", isMajor: true, description: "Rằm đầu tiên của năm mới, lễ Phật và cầu an." },
  "3-3": { name: "Tết Hàn Thực", isMajor: false, description: "Ngày làm bánh trôi, bánh chay dâng cúng tổ tiên." },
  "10-3": { name: "Giỗ Tổ Hùng Vương", isMajor: true, description: "Quốc giỗ tưởng nhớ các Vua Hùng dựng nước." },
  "15-4": { name: "Lễ Phật Đản", isMajor: true, description: "Kỷ niệm ngày Đức Phật Thích Ca Mâu Ni đản sinh." },
  "5-5": { name: "Tết Đoan Ngọ", isMajor: true, description: "Tết giết sâu bọ, dâng hương giữa mùa hạ." },
  "15-7": { name: "Lễ Vu Lan (Rằm tháng Bảy)", isMajor: true, description: "Mùa báo hiếu cha mẹ và lễ xá tội vong nhân." },
  "15-8": { name: "Tết Trung Thu", isMajor: true, description: "Rằm tháng Tám, Tết trông trăng và đoàn viên gia đình." },
  "9-9": { name: "Tết Trùng Cửu", isMajor: false, description: "Ngày cát tường theo truyền thống Á Đông." },
  "10-10": { name: "Tết Cơm Mới (Thường Tân)", isMajor: false, description: "Tạ ơn trời đất và tổ tiên sau mùa gặt." },
  "15-10": { name: "Tết Hạ Nguyên", isMajor: false, description: "Rằm tháng Mười, lễ tạ cuối năm." },
  "23-12": { name: "Ông Công Ông Táo", isMajor: true, description: "Tiễn Táo Quân chầu trời chuẩn bị đón Tết." },
};

export function getHolidaysForDate(
  solarDay: number,
  solarMonth: number,
  lunarDay: number,
  lunarMonth: number,
  lunarLeap: boolean
): HolidayInfo[] {
  const result: HolidayInfo[] = [];
  const sHit = SOLAR_HOLIDAYS[`${solarDay}-${solarMonth}`];
  if (sHit) {
    result.push({ ...sHit, type: "solar" });
  }
  if (!lunarLeap) {
    const lHit = LUNAR_HOLIDAYS[`${lunarDay}-${lunarMonth}`];
    if (lHit) {
      result.push({ ...lHit, type: "lunar" });
    } else if (lunarDay === 1) {
      result.push({
        name: `Mùng 1 tháng ${lunarMonth} Âm lịch`,
        type: "lunar",
        isMajor: false,
        description: "Ngày Sóc đầu tháng Âm lịch, thích hợp dâng hương lễ gia tiên.",
      });
    } else if (lunarDay === 15) {
      result.push({
        name: `Rằm tháng ${lunarMonth} Âm lịch`,
        type: "lunar",
        isMajor: false,
        description: "Ngày Vọng trăng tròn giữa tháng Âm lịch.",
      });
    }
  }
  return result;
}

export const DANH_NGON: readonly string[] = [
  "Có công mài sắt, có ngày nên kim.",
  "Uống nước nhớ nguồn, ăn quả nhớ người trồng cây.",
  "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.",
  "Tiên học lễ, hậu học văn.",
  "Thuận vợ thuận chồng tát biển Đông cũng cạn.",
  "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.",
  "Đói cho sạch, rách cho thơm.",
  "Cây ngay không sợ chết đứng.",
  "Chớ thấy sóng cả mà ngã tay chèo.",
  "Lá lành đùm lá rách.",
  "Ở hiền gặp lành, tích đức phùng xuân.",
  "Đi một ngày đàng, học một sàng khôn.",
  "Học ăn, học nói, học gói, học mở.",
  "Gần mực thì đen, gần đèn thì rạng.",
  "Thương người như thể thương thân.",
  "Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.",
  "Anh em như thể tay chân, rách lành đùm bọc dở hay đỡ đần.",
  "Trăm hay không bằng tay quen.",
  "Thất bại là mẹ thành công.",
  "Biết người biết ta, trăm trận trăm thắng.",
  "Tâm an vạn sự an, gia hòa vạn sự hưng.",
  "Cẩn tắc vô áy náy.",
  "Đức năng thắng số, thiện tâm sinh phúc.",
  "Dĩ hòa vi quý, nhẫn một bước biển rộng trời cao.",
  "Thời gian thấm thoắt thoi đưa, trân trọng từng khoảnh khắc sum vầy.",
  "Làm việc thiện nhỏ chớ bỏ qua, làm việc ác nhỏ chớ làm.",
  "Tích tiểu thành đại, góp gió thành bão.",
  "Sống trên đời cần có một tấm lòng.",
  "Giữ chữ tín hơn giữ vàng.",
  "Muốn sang thì bắc cầu kiều, muốn con hay chữ thì yêu lấy thầy.",
  "Đêm tháng Năm chưa nằm đã sáng, ngày tháng Mười chưa cười đã tối.",
  "Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.",
];
