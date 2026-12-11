export type PrayerCategory =
  | "Tất cả"
  | "Lễ Tết & Hàng Tháng"
  | "Gia Lễ & Hiếu Hỷ"
  | "Công Việc & Xây Dựng";

export interface PrayerTemplate {
  id: string;
  title: string;
  category: Exclude<PrayerCategory, "Tất cả">;
  occasion: string;
  offerings: string[];
  body: string;
}

export const PRAYER_CATEGORIES: readonly PrayerCategory[] = [
  "Tất cả",
  "Lễ Tết & Hàng Tháng",
  "Gia Lễ & Hiếu Hỷ",
  "Công Việc & Xây Dựng",
];

export const PRAYERS: readonly PrayerTemplate[] = [
  {
    id: "mung-1-ram",
    title: "Văn Khấn Mùng 1 & Ngày Rằm Hàng Tháng",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Cúng Thần Linh, Thổ Công và Gia Tiên ngày mùng 1, ngày 15 Âm lịch",
    offerings: ["Hương hoa tươi", "Trầu cau", "Nước sạch / Trà", "Trái cây ngũ quả", "Xôi chè hoặc lễ mặn"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Bản gia Táo quân cùng chư vị Tôn thần.
Con kính lạy Tổ tiên nội ngoại họ mạc chư vị hương linh.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày {{ngayAm}}, tín chủ con thành tâm sửa biện hương hoa lễ vật, trà quả, thắp nén tâm hương dâng lên trước án.

Chúng con kính mời ngài Bản cảnh Thành hoàng chư vị Đại Vương, ngài Bản xứ Thần linh Thổ địa, ngài Bản gia Táo quân, Ngũ phương, Long mạch, Tài thần. Cúi xin các ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù trì cho toàn gia chúng con luôn được mạnh khỏe, bình an, công việc hanh thông, vạn sự tốt lành.

Chúng con kính mời các cụ Tổ Khảo, Tổ Tỷ, chư vị Hương linh gia tiên nội ngoại cùng về chứng giám và phù hộ độ trì cho con cháu.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "ong-cong-ong-tao",
    title: "Văn Khấn Ông Công Ông Táo (23 Tháng Chạp)",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Tiễn Táo Quân về chầu Ngọc Hoàng ngày 23 tháng Chạp Âm lịch",
    offerings: ["Mũ, áo, hài Táo Quân", "3 con cá chép sống (hoặc giấy)", "Hương hoa, trầu cau", "Mâm cơm lễ mặn / chay"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày {{ngayAm}} (23 tháng Chạp), tín chủ con thành tâm sắp sửa hương hoa phẩm vật, xiêm hài áo mũ, kính dâng tôn thần. Thắp nén tâm hương tín chủ con thành tâm kính bái.

Chúng con kính mời ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân hiển linh trước án hưởng thụ lễ vật. Cúi xin Tôn thần gia ân xá tội cho mọi lỗi lầm trong năm qua gia chủ chúng con đã lỡ phạm.

Xin Tôn thần tâu bày những điều tốt đẹp lên Ngọc Hoàng Thượng Đế, phù hộ cho toàn gia chúng con năm mới sức khỏe dồi dào, an khang thịnh vượng, gia đạo thuận hòa, mọi sự hanh thông.

Chúng con lễ bạc tâm thành, kính lễ cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "giao-thua-ngoai-troi",
    title: "Văn Khấn Giao Thừa Ngoài Trời",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Đón thời khắc chuyển giao năm cũ sang năm mới ngoài sân/ban công",
    offerings: ["Xôi gà hoặc bánh chưng", "Hương hoa đèn nến", "Trầu cau, rượu trắng, nước sạch", "Vàng mã, mũ áo Hành Khiển"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Kính lạy Đức Đương Lai Hạ Sanh Di Lặc Tôn Phật.
Kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Kính lạy ngài Cựu Niên Đương Cai Hành Khiển và ngài Tân Niên Đương Cai Thái Tuế Chí Đức Tôn thần.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Nay nhân phút giao thừa thiêng liêng đón mừng năm mới ({{ngayAm}}), tín chủ con thành tâm sửa biện hương hoa phẩm vật dâng lên trước án, tiễn đưa ngài Hành Khiển năm cũ, cung nghênh ngài Hành Khiển năm mới giáng lâm hạ giới.

Cúi xin chư vị Tôn thần chứng giám lòng thành, thụ hưởng lễ vật, phù hộ độ trì cho gia đình chúng con một năm mới quốc thái dân an, mưa thuận gió hòa, sức khỏe bình an, tài lộc vượng tiến, vạn sự cát tường.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "mung-1-tet",
    title: "Văn Khấn Mùng 1 Tết Nguyên Đán (Gia Tiên)",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Lễ cúng đầu năm mới sáng mùng 1 Tết tại bàn thờ gia tiên",
    offerings: ["Mâm ngũ quả", "Bánh chưng / bánh tét", "Hương hoa, trà rượu", "Mâm cỗ mặn hoặc chay ngày Tết"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương Lai Hạ Sanh Di Lặc Tôn Phật.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy chư vị Tổ tiên nội ngoại họ mạc gia tiên.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày mùng 1 tháng Giêng ({{ngayAm}}), ngày đầu xuân năm mới. Tín chủ con cùng toàn thể gia quyến thành tâm sửa biện hương hoa lễ vật, cơm canh dâng cúng trước bàn thờ Tổ tiên.

Nhớ ơn công đức sinh thành dưỡng dục của Tổ tiên, ông bà cha mẹ, chúng con kính mời chư vị hương linh gia tiên nội ngoại cùng về sum họp, chứng giám lòng thành, thụ hưởng lễ vật.

Cúi xin Tổ tiên phù hộ độ trì cho toàn thể con cháu trong năm mới mạnh khỏe bình an, trí tuệ sáng suốt, công thành danh toại, gia đạo êm ấm thuận hòa.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "ram-thang-gieng",
    title: "Văn Khấn Rằm Tháng Giêng (Tết Nguyên Tiêu)",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Lễ cầu an đầu năm vào ngày 15 tháng Giêng Âm lịch",
    offerings: ["Hương hoa tươi, trầu cau", "Đèn nến, nước sạch", "Xôi chè hoặc mâm cơm chay tịnh"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Bản gia Thổ công, Táo quân, Long mạch, Tài thần và Tổ tiên nội ngoại.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày Rằm tháng Giêng ({{ngayAm}}) — Tết Nguyên Tiêu cát lành, tín chủ con thành tâm sửa biện lễ vật hương hoa trà quả thắp nén tâm hương dâng lên trước án.

Cúi xin chư vị Tôn thần và Gia tiên chứng giám lòng thành, ban phúc lành cho gia đình chúng con cả năm được tiêu tai giải hạn, thân tâm an lạc, vạn sự hanh thông, gia môn hưng thịnh.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "thanh-minh-tao-mo",
    title: "Văn Khấn Tiết Thanh Minh & Tảo Mộ",
    category: "Gia Lễ & Hiếu Hỷ",
    occasion: "Sửa sang, dọn dẹp phần mộ tổ tiên vào tiết Thanh Minh",
    offerings: ["Hương hoa tươi, trầu cau", "Trà, rượu, nước sạch", "Bánh kẹo, xôi thịt hoặc đồ chay"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Kim Niên Đương Cai Thái Tuế, ngài Bản cảnh Thành hoàng, ngài Sơn Thần Thổ Địa cai quản khu vực này.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày {{ngayAm}}, nhân tiết Thanh Minh, con cháu chúng con thành tâm sắm sửa hương hoa lễ vật đến nơi phần mộ của {{tenNguoiMat}} để sửa sang, quét dọn phần mộ cho được trang nghiêm sạch sẽ.

Trước là kính cáo cùng Sơn Thần Thổ Địa sở tại xin phép được tu sửa phần mộ, sau là kính mời hương linh {{tenNguoiMat}} cùng chư vị tiền nhân về chứng giám lòng thành, thụ hưởng lễ vật và phù hộ cho con cháu bình an khỏe mạnh, hiếu thuận sum vầy.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "gio-chap",
    title: "Văn Khấn Ngày Giỗ (Cúng Giỗ Gia Tiên)",
    category: "Gia Lễ & Hiếu Hỷ",
    occasion: "Lễ cúng giỗ thường niên, giỗ đầu hoặc giỗ hết tại gia",
    offerings: ["Hương hoa tươi, trầu cau, rượu nước", "Mâm cơm cúng truyền thống", "Trái cây tươi", "Đồ lễ theo phong tục gia đình"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Bản xứ Thổ địa, Táo quân và chư vị Tôn thần.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày {{ngayAm}}, chính ngày kỵ nhật của {{tenNguoiMat}}.
Nhớ ơn công đức sinh thành, dưỡng dục cao dày, tín chủ con cùng toàn thể con cháu trong gia đình thành tâm sắm sửa hương hoa, cơm canh, trà quả kính dâng trước linh tọa.

Chúng con thành kính thỉnh mời hương linh {{tenNguoiMat}}, cùng kính mời các cụ Tổ tiên nội ngoại họ mạc đồng lai phối hưởng. Cúi xin hương linh chứng giám tấm lòng hiếu kính của con cháu, thụ hưởng lễ vật và phù hộ độ trì cho toàn gia luôn bình an, mạnh khỏe, hòa thuận, hưng vượng.

Chúng con lễ bạc tâm thành, trước án kính lễ.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "doan-ngo",
    title: "Văn Khấn Tết Đoan Ngọ (Mùng 5 Tháng 5)",
    category: "Lễ Tết & Hàng Tháng",
    occasion: "Cúng tổ tiên trưa mùng 5 tháng 5 Âm lịch",
    offerings: ["Cơm rượu nếp cẩm", "Bánh ú tro", "Hoa quả mùa hè (mận, vải, dưa hấu)", "Hương hoa, nước sạch"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, chư vị Tổ tiên nội ngoại.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày mùng 5 tháng 5 Âm lịch ({{ngayAm}}) — ngày Tết Đoan Ngọ truyền thống. Tín chủ con thành tâm sửa biện hương hoa, trà quả, cơm rượu nếp, bánh tro dâng lên trước án.

Cúi xin chư vị Tôn thần và Gia tiên chứng giám lòng thành, phù hộ cho toàn gia tránh khỏi dịch bệnh, mùa màng tươi tốt, sức khỏe bình an, công việc thuận buồm xuôi gió.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "vu-lan",
    title: "Văn Khấn Lễ Vu Lan (Rằm Tháng 7)",
    category: "Gia Lễ & Hiếu Hỷ",
    occasion: "Lễ báo hiếu cha mẹ và tưởng nhớ tổ tiên ngày Rằm tháng 7",
    offerings: ["Hương hoa tươi, đèn nến", "Mâm ngũ quả, nước sạch", "Xôi chè, cơm canh thanh tịnh"],
    body: `Nam mô A Di Đà Phật! (3 lần)
Nam mô Đại Hiếu Mục Kiền Liên Bồ Tát! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần và chư vị Tổ tiên nội ngoại.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày Rằm tháng Bảy ({{ngayAm}}), mùa Vu Lan báo hiếu. Tín chủ con nhớ nghĩ công ơn sinh thành dưỡng dục sâu nặng của cha mẹ nhiều đời nhiều kiếp, thành tâm sắm sửa hương hoa lễ vật thanh tịnh dâng lên trước án.

Nguyện cầu hồng ân Tam Bảo gia hộ cho cha mẹ hiện tiền được tăng phúc tăng thọ, thân tâm an lạc; cầu cho cửu huyền thất tổ và chư vị hương linh gia tiên được siêu sinh tịnh độ, chứng giám lòng hiếu thảo của con cháu.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "dong-tho",
    title: "Văn Khấn Động Thổ Khởi Công Xây Dựng",
    category: "Công Việc & Xây Dựng",
    occasion: "Lễ xin phép Thần linh, Thổ Địa trước khi đào móng khởi công",
    offerings: ["Gà luộc / thịt heo quay", "Xôi, trầu cau, rượu trắng, trà", "Hương hoa, đèn nến, muối gạo", "Vàng mã theo phong tục"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Đương Niên Thái Tuế, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, Thần tài, Long mạch và các vị Tôn thần cai quản khu đất này.

Tín chủ (chúng) con là: {{giaChu}}
Ngụ tại: {{diaChi}}

Hôm nay là ngày lành tháng tốt ({{ngayAm}}), tín chủ con thành tâm sửa biện lễ vật hương hoa quả phẩm dâng lên trước án, kính cáo chư vị Tôn thần cho phép chúng con được làm lễ động thổ khởi công xây dựng công trình tại địa chỉ nêu trên.

Cúi xin chư vị Tôn thần hoan hỷ chứng giám, cho phép được đào móng xây dựng thuận lợi, thi công an toàn, thợ thuyền bình an vô sự, công trình sớm hoàn thành viên mãn, gia đạo từ nay an cư lạc nghiệp.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "nhap-trach",
    title: "Văn Khấn Nhập Trạch Về Nhà Mới",
    category: "Công Việc & Xây Dựng",
    occasion: "Lễ trình báo Thần linh và rước Gia tiên khi chuyển vào nhà mới",
    offerings: ["Hương hoa tươi, mâm ngũ quả", "Trầu cau, trà rượu, nước sạch", "Xôi gà hoặc cỗ mặn", "Bếp lửa, ấm nước sôi, muối gạo"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy các ngài Thần linh Bản xứ, Thổ địa, Táo quân, Tài thần cai quản ngôi nhà này.
Con kính lạy chư vị Tổ tiên nội ngoại gia tiên.

Tín chủ (chúng) con là: {{giaChu}}
Hôm nay là ngày lành tháng tốt ({{ngayAm}}), gia đình chúng con chuyển về nơi ở mới tại: {{diaChi}}.

Chúng con thành tâm sửa biện hương hoa lễ vật, trà quả cơm canh dâng lên trước án, kính cáo chư vị Tôn thần cho phép gia đình chúng con nhập trạch an cư, đồng thời kính thỉnh chư vị hương linh Tổ tiên về ngự tại ngôi nhà mới.

Cúi xin chư vị Tôn thần và Gia tiên phù hộ cho gia đình chúng con từ nay an cư lạc nghiệp, sức khỏe dồi dào, tài lộc hưng vượng, gia đạo bình an hòa thuận.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: "khai-truong",
    title: "Văn Khấn Khai Trương Mở Hàng Đầu Năm / Cửa Hàng",
    category: "Công Việc & Xây Dựng",
    occasion: "Lễ cúng Thần Tài, Thổ Địa nhân dịp khai trương, mở cửa hàng",
    offerings: ["Lọ hoa tươi (cúc / đồng tiền)", "Mâm ngũ quả", "Trầu cau, trà rượu, nước sạch", "Xôi gấc, gà luộc hoặc heo quay", "Nến, hương"],
    body: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đương Niên Hành Khiển, ngài Bản cảnh Thành hoàng, ngài Bản xứ Thổ địa, ngài Định Phúc Táo quân, ngài Thần Tài và các vị Tôn thần cai quản khu vực này.

Tín chủ (chúng) con là: {{giaChu}}
Địa điểm kinh doanh tại: {{diaChi}}

Hôm nay là ngày lành tháng tốt ({{ngayAm}}), tín chủ con thành tâm sửa biện hương hoa lễ vật dâng lên trước án, làm lễ khai trương mở hàng cầu mong buôn may bán đắt, công việc hanh thông.

Cúi xin chư vị Tôn thần chứng giám lòng thành, thụ hưởng lễ vật, phù hộ cho cửa hàng / cơ sở kinh doanh của chúng con gặp nhiều khách quý, đối tác tin cậy, tài lộc tăng tiến, thuận buồm xuôi gió quanh năm.

Nam mô A Di Đà Phật! (3 lần)`,
  },
];

export function renderPrayerBody(
  templateBody: string,
  params: {
    giaChu: string;
    diaChi: string;
    ngayAm: string;
    tenNguoiMat?: string;
  }
): string {
  const safeGiaChu = params.giaChu.trim() || "(Họ tên tín chủ)";
  const safeDiaChi = params.diaChi.trim() || "(Địa chỉ cư ngụ)";
  const safeNgayAm = params.ngayAm.trim() || "(Ngày ... tháng ... năm ...)";
  const safeNguoiMat = params.tenNguoiMat?.trim() || "(Tên hương linh người quá cố)";

  return templateBody
    .replaceAll("{{giaChu}}", safeGiaChu)
    .replaceAll("{{diaChi}}", safeDiaChi)
    .replaceAll("{{ngayAm}}", safeNgayAm)
    .replaceAll("{{tenNguoiMat}}", safeNguoiMat);
}
