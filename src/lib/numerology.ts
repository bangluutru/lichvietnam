export interface NumerologyMeaning {
  titleVi: string;
  titleEn: string;
  archetypeVi: string;
  archetypeEn: string;
  strengthsVi: string[];
  strengthsEn: string[];
  challengesVi: string[];
  challengesEn: string[];
  careersVi: string;
  careersEn: string;
  adviceVi: string;
  adviceEn: string;
}

export interface PersonalYearMeaning {
  titleVi: string;
  titleEn: string;
  focusVi: string;
  focusEn: string;
  actionVi: string;
  actionEn: string;
}

export interface ArrowInfo {
  id: string;
  digits: [number, number, number];
  nameVi: string;
  nameEn: string;
  descVi: string;
  descEn: string;
  kind: "strength" | "missing";
}

export interface PinnacleStage {
  index: 1 | 2 | 3 | 4;
  number: number;
  startAge: number;
  endAge: number | null;
  labelVi: string;
  labelEn: string;
}

export type BirthChartDigit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface NumerologyResult {
  normalizedName: string;
  birthDate: { day: number; month: number; year: number };
  targetYear: number;
  targetMonth: number;
  currentAge: number;
  lifePath: number;
  lifePathBase: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthday: number;
  attitude: number;
  maturity: number;
  personalYear: number;
  personalMonth: number;
  birthChart: Record<BirthChartDigit, number>;
  strengthArrows: ArrowInfo[];
  missingArrows: ArrowInfo[];
  pinnacles: PinnacleStage[];
}

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const BASIC_VOWELS = new Set(["A", "E", "I", "O", "U"]);

/**
 * Normalize Vietnamese full name to uppercase ASCII letters & single spaces.
 * Handles Đ/đ explicitly because String.normalize("NFD") does not decompose it.
 */
export function normalizeVietnameseName(raw: string): string {
  return raw
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sumDigits(n: number): number {
  return String(Math.abs(Math.trunc(n)))
    .split("")
    .reduce((acc, ch) => acc + Number(ch), 0);
}

export function reduceNumber(n: number, preserveMaster = true): number {
  let curr = Math.abs(Math.trunc(n));
  if (curr === 0) return 0;
  while (curr > 9) {
    if (preserveMaster && (curr === 11 || curr === 22 || curr === 33)) {
      return curr;
    }
    curr = sumDigits(curr);
  }
  return curr;
}

function isVowelAt(word: string, index: number): boolean {
  const ch = word[index];
  if (!ch) return false;
  if (BASIC_VOWELS.has(ch)) return true;
  if (ch === "Y") {
    const prev = index > 0 ? word[index - 1] ?? "" : "";
    const next = index < word.length - 1 ? word[index + 1] ?? "" : "";
    return !BASIC_VOWELS.has(prev) && !BASIC_VOWELS.has(next);
  }
  return false;
}

const STRENGTH_ARROWS: readonly Omit<ArrowInfo, "kind">[] = [
  {
    id: "str-123",
    digits: [1, 2, 3],
    nameVi: "Mũi tên Kế hoạch (1-2-3)",
    nameEn: "Arrow of Planning (1-2-3)",
    descVi: "Có khả năng sắp xếp thứ tự ưu tiên, nhìn xa trông rộng và tổ chức công việc rõ ràng.",
    descEn: "Natural organizer who plans ahead with structure and clear priorities.",
  },
  {
    id: "str-456",
    digits: [4, 5, 6],
    nameVi: "Mũi tên Ý chí (4-5-6)",
    nameEn: "Arrow of Willpower (4-5-6)",
    descVi: "Bền bỉ, kiên định và không dễ bỏ cuộc trước nghịch cảnh.",
    descEn: "Resilient, determined, and steady when facing setbacks.",
  },
  {
    id: "str-789",
    digits: [7, 8, 9],
    nameVi: "Mũi tên Hoạt động (7-8-9)",
    nameEn: "Arrow of Activity (7-8-9)",
    descVi: "Ưa trải nghiệm thực tế, năng động và hành động nhanh nhạy.",
    descEn: "Action-oriented, energetic, and thrives through hands-on experience.",
  },
  {
    id: "str-147",
    digits: [1, 4, 7],
    nameVi: "Mũi tên Thực tế (1-4-7)",
    nameEn: "Arrow of Practicality (1-4-7)",
    descVi: "Gắn kết tốt với đời sống thực tiễn, khéo léo và có năng lực thực thi.",
    descEn: "Grounded, resourceful, and skilled at turning ideas into tangible results.",
  },
  {
    id: "str-258",
    digits: [2, 5, 8],
    nameVi: "Mũi tên Cân bằng cảm xúc (2-5-8)",
    nameEn: "Arrow of Emotional Balance (2-5-8)",
    descVi: "Thấu cảm, ổn định nội tâm và dễ tạo sự hòa hợp trong các mối quan hệ.",
    descEn: "Empathetic, emotionally steady, and harmonious in relationships.",
  },
  {
    id: "str-369",
    digits: [3, 6, 9],
    nameVi: "Mũi tên Trí tuệ (3-6-9)",
    nameEn: "Arrow of Intellect (3-6-9)",
    descVi: "Tư duy phân tích sắc bén, trí nhớ tốt và yêu thích học hỏi sâu.",
    descEn: "Sharp analytical mind, strong memory, and love for lifelong learning.",
  },
  {
    id: "str-159",
    digits: [1, 5, 9],
    nameVi: "Mũi tên Quyết tâm (1-5-9)",
    nameEn: "Arrow of Determination (1-5-9)",
    descVi: "Tập trung mục tiêu, chủ động theo đuổi lý tưởng tới cùng.",
    descEn: "Focused and persistent when pursuing meaningful goals.",
  },
  {
    id: "str-357",
    digits: [3, 5, 7],
    nameVi: "Mũi tên Tâm linh / Nhạy bén (3-5-7)",
    nameEn: "Arrow of Spirituality (3-5-7)",
    descVi: "Trực giác tinh tế, thích chiêm nghiệm triết lý sống và thế giới nội tâm.",
    descEn: "Intuitive, reflective, and drawn to deeper philosophical meaning.",
  },
];

const MISSING_ARROWS: readonly Omit<ArrowInfo, "kind">[] = [
  {
    id: "mis-456",
    digits: [4, 5, 6],
    nameVi: "Trống 4-5-6 (Dễ nản chí)",
    nameEn: "Empty 4-5-6 (Frustration)",
    descVi: "Đôi khi dễ chán hoặc nóng vội khi gặp rào cản. Nên chia nhỏ mục tiêu để giữ nhịp.",
    descEn: "May feel discouraged by obstacles; break goals into small, steady milestones.",
  },
  {
    id: "mis-159",
    digits: [1, 5, 9],
    nameVi: "Trống 1-5-9 (Trì hoãn)",
    nameEn: "Empty 1-5-9 (Procrastination)",
    descVi: "Cần rèn thói quen bắt tay ngay vào việc nhỏ và tránh chần chừ quá lâu.",
    descEn: "Benefit from starting with quick actions and clear daily deadlines.",
  },
  {
    id: "mis-369",
    digits: [3, 6, 9],
    nameVi: "Trống 3-6-9 (Dễ quên / Phân tâm)",
    nameEn: "Empty 3-6-9 (Short Memory)",
    descVi: "Nên ghi chú, lập danh sách và tập trung từng việc một thay vì đa nhiệm.",
    descEn: "Written notes and single-tasking help sharpen focus and recall.",
  },
  {
    id: "mis-258",
    digits: [2, 5, 8],
    nameVi: "Trống 2-5-8 (Nhạy cảm)",
    nameEn: "Empty 2-5-8 (Hypersensitivity)",
    descVi: "Dễ bị ảnh hưởng bởi lời nói xung quanh. Học cách đặt ranh giới cảm xúc lành mạnh.",
    descEn: "Sensitive to surroundings; healthy emotional boundaries restore calm.",
  },
  {
    id: "mis-357",
    digits: [3, 5, 7],
    nameVi: "Trống 3-5-7 (Hoài nghi)",
    nameEn: "Empty 3-5-7 (Skepticism)",
    descVi: "Thường cần bằng chứng cụ thể trước khi tin tưởng. Giữ sự cởi mở giúp bớt căng thẳng.",
    descEn: "Prefers proof over intuition; balancing logic with openness eases tension.",
  },
  {
    id: "mis-147",
    digits: [1, 4, 7],
    nameVi: "Trống 1-4-7 (Thiếu trật tự)",
    nameEn: "Empty 1-4-7 (Disorder)",
    descVi: "Không gian làm việc hoặc lịch trình dễ rối; thói quen sắp xếp mỗi ngày rất hữu ích.",
    descEn: "Simple daily routines and tidy spaces boost productivity.",
  },
  {
    id: "mis-789",
    digits: [7, 8, 9],
    nameVi: "Trống 7-8-9 (Thụ động)",
    nameEn: "Empty 7-8-9 (Passivity)",
    descVi: "Thích sự an toàn nên cần chủ động bước ra khỏi vùng quen thuộc từng chút một.",
    descEn: "Encouraged to take gentle, proactive steps outside the comfort zone.",
  },
];

export const NUMEROLOGY_MEANINGS: Record<number, NumerologyMeaning> = {
  1: {
    titleVi: "Người Tiên Phong",
    titleEn: "The Pioneer",
    archetypeVi: "Độc lập · Bản lĩnh · Dẫn dắt",
    archetypeEn: "Independent · Bold · Leader",
    strengthsVi: ["Chủ động, quyết đoán", "Sáng tạo ý tưởng mới", "Tự lực và tinh thần trách nhiệm cao"],
    strengthsEn: ["Decisive and proactive", "Original thinker", "Self-reliant and accountable"],
    challengesVi: ["Dễ cố chấp, ít lắng nghe", "Áp lực khi phải làm mọi thứ một mình"],
    challengesEn: ["Can be stubborn", "Tendency to shoulder everything alone"],
    careersVi: "Khởi nghiệp, quản lý dự án, lãnh đạo sản phẩm, kiến trúc sư, tư vấn chiến lược.",
    careersEn: "Entrepreneur, project lead, product director, architect, strategy consultant.",
    adviceVi: "Học cách ủy quyền và lắng nghe góc nhìn khác để sức mạnh dẫn dắt trở nên bền vững.",
    adviceEn: "Balance initiative with collaboration and active listening.",
  },
  2: {
    titleVi: "Người Kết Nối",
    titleEn: "The Peacemaker",
    archetypeVi: "Hòa hợp · Thấu cảm · Tinh tế",
    archetypeEn: "Harmonious · Empathetic · Diplomatic",
    strengthsVi: ["Khéo léo trong giao tiếp và hòa giải", "Trực giác tốt, giàu lòng trắc ẩn", "Làm việc nhóm xuất sắc"],
    strengthsEn: ["Diplomatic mediator", "Intuitive and compassionate", "Exceptional team player"],
    challengesVi: ["Dễ do dự khi cần quyết định dứt khoát", "Dễ ôm cảm xúc của người khác"],
    challengesEn: ["Indecisive under pressure", "May absorb others' emotions"],
    careersVi: "Nhân sự, tâm lý - tham vấn, ngoại giao, chăm sóc khách hàng, giáo dục, biên tập.",
    careersEn: "HR, counseling, diplomacy, community management, education, editing.",
    adviceVi: "Giữ ranh giới rõ ràng và mạnh dạn bảo vệ nhu cầu chính đáng của bản thân.",
    adviceEn: "Set clear boundaries and honor your own needs alongside others'.",
  },
  3: {
    titleVi: "Người Truyền Cảm Hứng",
    titleEn: "The Communicator",
    archetypeVi: "Sáng tạo · Lạc quan · Biểu đạt",
    archetypeEn: "Creative · Optimistic · Expressive",
    strengthsVi: ["Giàu trí tưởng tượng và năng lượng tích cực", "Khả năng ngôn ngữ, kể chuyện lôi cuốn", "Dễ tạo bầu không khí vui vẻ"],
    strengthsEn: ["Imaginative and upbeat", "Compelling storyteller", "Energizes any room"],
    challengesVi: ["Dễ phân tán, bỏ dở giữa chừng", "Cảm xúc lên xuống nhanh"],
    challengesEn: ["Scattered focus", "Mood swings when overwhelmed"],
    careersVi: "Nội dung số, thiết kế, nghệ thuật, giảng dạy, truyền thông, marketing.",
    careersEn: "Content creation, design, arts, teaching, PR, marketing.",
    adviceVi: "Ghi chép ý tưởng và chọn 1–2 việc quan trọng nhất để hoàn tất trọn vẹn mỗi tuần.",
    adviceEn: "Channel creativity into one or two finished projects at a time.",
  },
  4: {
    titleVi: "Người Kiến Tạo",
    titleEn: "The Builder",
    archetypeVi: "Kỷ luật · Thực tế · Bền vững",
    archetypeEn: "Disciplined · Practical · Reliable",
    strengthsVi: ["Cẩn trọng, đáng tin cậy", "Tư duy hệ thống và tổ chức quy trình giỏi", "Chịu khó, bền bỉ"],
    strengthsEn: ["Dependable and thorough", "Systems-minded organizer", "Patient and hardworking"],
    challengesVi: ["Đôi lúc cứng nhắc với sự thay đổi", "Dễ làm việc quá sức"],
    challengesEn: ["Resistant to sudden change", "Risk of overworking"],
    careersVi: "Kỹ thuật, tài chính - kế toán, vận hành, pháp chế, quản trị hệ thống, xây dựng.",
    careersEn: "Engineering, finance, operations, legal, systems architecture, construction.",
    adviceVi: "Chừa khoảng trống nghỉ ngơi và linh hoạt thử nghiệm các cách làm mới khi phù hợp.",
    adviceEn: "Build rest into your schedule and stay open to flexible methods.",
  },
  5: {
    titleVi: "Người Tự Do",
    titleEn: "The Explorer",
    archetypeVi: "Linh hoạt · Tò mò · Thích nghi",
    archetypeEn: "Adaptable · Curious · Adventurous",
    strengthsVi: ["Nhanh nhạy, ứng biến giỏi", "Yêu khám phá, dễ kết bạn đa môi trường", "Truyền lửa thay đổi"],
    strengthsEn: ["Quick to adapt", "Social and curious", "Catalyst for positive change"],
    challengesVi: ["Dễ chán việc lặp lại", "Thiếu kiên nhẫn nếu không có tự do"],
    challengesEn: ["Restless with routine", "Impulsive decisions"],
    careersVi: "Du lịch, thương mại, truyền thông, công nghệ sản phẩm, báo chí, bán hàng.",
    careersEn: "Travel, business development, media, product growth, journalism, sales.",
    adviceVi: "Tự do bền vững nhất khi đi kèm kỷ luật tối thiểu về thời gian và tài chính.",
    adviceEn: "Pair curiosity with light structure in time and finances.",
  },
  6: {
    titleVi: "Người Chăm Sóc",
    titleEn: "The Nurturer",
    archetypeVi: "Trách nhiệm · Yêu thương · Thẩm mỹ",
    archetypeEn: "Responsible · Caring · Aesthetic",
    strengthsVi: ["Tận tâm với gia đình và cộng đồng", "Gu thẩm mỹ hài hòa, ấm áp", "Đáng tin cậy khi mọi người cần chỗ dựa"],
    strengthsEn: ["Devoted to loved ones", "Warm aesthetic sense", "Steady pillar of support"],
    challengesVi: ["Dễ cầu toàn hoặc lo lắng thái quá", "Khó từ chối người thân"],
    challengesEn: ["Overprotective or perfectionist", "Hard to say no"],
    careersVi: "Y tế, giáo dục, nội thất, ẩm thực, cố vấn gia đình, tổ chức sự kiện.",
    careersEn: "Healthcare, education, interior design, culinary, family coaching, hospitality.",
    adviceVi: "Yêu thương đúng cách là tôn trọng cả giới hạn của bản thân lẫn sự tự chủ của người khác.",
    adviceEn: "Care for yourself with the same warmth you give everyone else.",
  },
  7: {
    titleVi: "Người Chiêm Nghiệm",
    titleEn: "The Seeker",
    archetypeVi: "Sâu sắc · Phân tích · Trí tuệ",
    archetypeEn: "Analytical · Reflective · Wise",
    strengthsVi: ["Ham học hỏi bản chất sự việc", "Tự lập tư duy, trực giác tốt", "Làm việc độc lập hiệu quả"],
    strengthsEn: ["Deep investigator of truth", "Independent thinker", "Excels in focused solo work"],
    challengesVi: ["Dễ khép kín, giữ suy nghĩ trong lòng", "Phân tích quá mức gây chậm hành động"],
    challengesEn: ["Tendency to isolate", "Overthinking slows decisions"],
    careersVi: "Nghiên cứu, khoa học dữ liệu, công nghệ, triết học, kiểm toán, viết chuyên sâu.",
    careersEn: "Research, data science, engineering, philosophy, auditing, technical writing.",
    adviceVi: "Kết hợp tri thức với trải nghiệm đời sống và chia sẻ chân thành với người đáng tin cậy.",
    adviceEn: "Balance inner reflection with trusted human connection and real-world practice.",
  },
  8: {
    titleVi: "Người Điều Hành",
    titleEn: "The Achiever",
    archetypeVi: "Tham vọng · Quản trị · Thịnh vượng",
    archetypeEn: "Ambitious · Executive · Abundant",
    strengthsVi: ["Nhạy bén với giá trị và nguồn lực", "Bản lĩnh đối mặt áp lực lớn", "Tầm nhìn thực thi rõ ràng"],
    strengthsEn: ["Strategic with resources", "Calm under big stakes", "Strong executive presence"],
    challengesVi: ["Dễ đặt nặng thành tích hoặc kiểm soát", "Mất cân bằng giữa công việc và gia đình"],
    challengesEn: ["Over-identifying with status", "Work-life imbalance"],
    careersVi: "Tài chính, đầu tư, quản trị doanh nghiệp, bất động sản, thương mại điện tử.",
    careersEn: "Finance, investing, executive leadership, real estate, commerce.",
    adviceVi: "Dùng năng lực quản trị để tạo giá trị chung và nuôi dưỡng sự bình an tinh thần.",
    adviceEn: "Measure success by lasting integrity and well-being, not output alone.",
  },
  9: {
    titleVi: "Người Nhân Ái",
    titleEn: "The Humanitarian",
    archetypeVi: "Bao dung · Lý tưởng · Phụng sự",
    archetypeEn: "Compassionate · Idealistic · Giving",
    strengthsVi: ["Trái tim rộng mở, tầm nhìn cộng đồng", "Trí tuệ cảm xúc chín chắn", "Sức hút từ sự chân thành"],
    strengthsEn: ["Big-hearted perspective", "Mature empathy", "Inspires through authenticity"],
    challengesVi: ["Dễ thất vọng khi thực tế khác kỳ vọng", "Khó buông bỏ chuyện cũ"],
    challengesEn: ["Disappointed by harsh realities", "Holding onto the past"],
    careersVi: "Giáo dục, phi lợi nhuận, nghệ thuật, y tế cộng đồng, coaching, xuất bản.",
    careersEn: "Education, nonprofit, arts, public health, coaching, publishing.",
    adviceVi: "Thực tế hóa lý tưởng bằng những hành động nhỏ, đều đặn và học cách buông nhẹ.",
    adviceEn: "Ground ideals in practical daily kindness and gentle letting go.",
  },
  11: {
    titleVi: "Số Chủ 11 · Người Khai Sáng",
    titleEn: "Master 11 · The Illuminator",
    archetypeVi: "Trực giác cao · Cảm hứng · Tinh tế",
    archetypeEn: "Visionary · Intuitive · Inspiring",
    strengthsVi: ["Nhạy bén trực giác vượt trội", "Khả năng truyền cảm hứng tinh thần", "Sáng tạo và thấu hiểu sâu"],
    strengthsEn: ["Heightened intuition", "Inspiring communicator", "Deep creative sensitivity"],
    challengesVi: ["Dễ căng thẳng thần kinh, quá tải cảm xúc", "Áp lực từ kỳ vọng cao với chính mình"],
    challengesEn: ["Nervous exhaustion", "High self-expectations"],
    careersVi: "Tư vấn, giảng dạy, sáng tác nghệ thuật, truyền thông ý nghĩa, chữa lành tinh thần.",
    careersEn: "Advisory, teaching, creative direction, meaningful media, holistic work.",
    adviceVi: "Chăm sóc giấc ngủ, thiền tĩnh tâm và tiếp đất qua những thói quen giản dị hằng ngày.",
    adviceEn: "Stay grounded through sleep, breathwork, and simple everyday routines.",
  },
  22: {
    titleVi: "Số Chủ 22 · Kiến Trúc Sư Vĩ Đại",
    titleEn: "Master 22 · The Master Builder",
    archetypeVi: "Tầm nhìn lớn · Thực thi · Di sản",
    archetypeEn: "Visionary · Pragmatic · Legacy",
    strengthsVi: ["Kết hợp ước mơ lớn với năng lực xây dựng thực tế", "Tư duy hệ thống quy mô rộng", "Bền bỉ vì lợi ích lâu dài"],
    strengthsEn: ["Turns grand visions into reality", "Large-scale systems thinking", "Enduring discipline"],
    challengesVi: ["Áp lực nặng nề, sợ chưa đủ tầm", "Dễ ôm đồm trách nhiệm"],
    challengesEn: ["Heavy self-pressure", "Taking on too much at once"],
    careersVi: "Kiến trúc, công nghệ nền tảng, khởi nghiệp xã hội, quản trị chiến lược, quy hoạch.",
    careersEn: "Architecture, platform engineering, social enterprise, strategic leadership.",
    adviceVi: "Mỗi công trình lớn đều khởi đầu từ một viên gạch vững chắc mỗi ngày.",
    adviceEn: "Every lasting legacy is built one solid brick at a time.",
  },
  33: {
    titleVi: "Số Chủ 33 · Người Thầy Chữa Lành",
    titleEn: "Master 33 · The Master Teacher",
    archetypeVi: "Tình thương lớn · Dạy dỗ · Nâng đỡ",
    archetypeEn: "Compassionate · Guiding · Uplifting",
    strengthsVi: ["Năng lượng lắng nghe và nâng đỡ tự nhiên", "Kết hợp sáng tạo (3) với trách nhiệm (6)", "Gắn kết cộng đồng tích cực"],
    strengthsEn: ["Natural mentor and healer", "Merges creativity with devotion", "Uplifts communities"],
    challengesVi: ["Quên chăm sóc bản thân khi lo cho người khác", "Nhạy cảm với đau khổ chung"],
    challengesEn: ["Self-neglect", "Over-responsibility for others' feelings"],
    careersVi: "Giáo dục, trị liệu - tâm lý, y khoa, nghệ thuật nhân văn, lãnh đạo cộng đồng.",
    careersEn: "Education, therapy, medicine, humanitarian arts, community leadership.",
    adviceVi: "Chỉ khi giữ bình an cho chính mình, bạn mới có thể nâng đỡ người khác lâu dài.",
    adviceEn: "Nurture your own calm first so your care remains sustainable.",
  },
};

export const PERSONAL_YEAR_MEANINGS: Record<number, PersonalYearMeaning> = {
  1: {
    titleVi: "Năm Khởi Đầu Mới",
    titleEn: "Year of New Beginnings",
    focusVi: "Gieo hạt giống dự án mới, định hình lại mục tiêu cá nhân.",
    focusEn: "Plant fresh seeds and redefine personal direction.",
    actionVi: "Mạnh dạn thử hướng đi bạn đã ấp ủ và ưu tiên tính tự chủ.",
    actionEn: "Launch a meaningful initiative and take ownership.",
  },
  2: {
    titleVi: "Năm Kết Nối & Kiên Nhẫn",
    titleEn: "Year of Partnership & Patience",
    focusVi: "Chậm lại để lắng nghe, xây dựng mối quan hệ và phối hợp đội nhóm.",
    focusEn: "Slow down to deepen relationships and teamwork.",
    actionVi: "Nuôi dưỡng niềm tin, tránh nóng vội ép kết quả sớm.",
    actionEn: "Cultivate patience and strengthen trusted alliances.",
  },
  3: {
    titleVi: "Năm Sáng Tạo & Mở Rộng",
    titleEn: "Year of Expression & Joy",
    focusVi: "Giao tiếp, học hỏi, lan tỏa ý tưởng và niềm vui sống.",
    focusEn: "Communicate, create, learn, and enjoy social warmth.",
    actionVi: "Viết, chia sẻ năng lực và giữ kỷ luật để không phân tâm.",
    actionEn: "Express your ideas publicly while protecting focus.",
  },
  4: {
    titleVi: "Năm Xây Nền Tảng",
    titleEn: "Year of Foundations",
    focusVi: "Tổ chức lại công việc, sức khỏe, tài chính và kỷ luật cá nhân.",
    focusEn: "Strengthen routines, finances, health, and structure.",
    actionVi: "Làm chắc từng bước nhỏ; nền móng năm nay nâng đỡ 5 năm tới.",
    actionEn: "Invest in steady systems that pay off for years.",
  },
  5: {
    titleVi: "Năm Chuyển Mình & Tự Do",
    titleEn: "Year of Change & Freedom",
    focusVi: "Cơ hội mới, xê dịch, đổi mới môi trường và mở rộng trải nghiệm.",
    focusEn: "Welcome fresh experiences, travel, and adaptable change.",
    actionVi: "Linh hoạt đón nhận cơ hội nhưng cân nhắc trước quyết định lớn.",
    actionEn: "Stay agile while keeping wise guardrails.",
  },
  6: {
    titleVi: "Năm Gia Đình & Trách Nhiệm",
    titleEn: "Year of Family & Care",
    focusVi: "Hướng về người thân, nhà cửa, sự cân bằng và cam kết lâu dài.",
    focusEn: "Center home, loved ones, wellness, and commitments.",
    actionVi: "Sắp xếp lại ưu tiên để dành thời gian chất lượng cho người thương.",
    actionEn: "Prioritize meaningful time with family and community.",
  },
  7: {
    titleVi: "Năm Chiêm Nghiệm & Học Sâu",
    titleEn: "Year of Reflection & Study",
    focusVi: "Nâng cấp kiến thức, chăm sóc nội tâm và đánh giá lại chặng đường.",
    focusEn: "Deepen skills, rest, and evaluate your life direction.",
    actionVi: "Dành thời gian đọc sách, tự học và nghỉ ngơi chất lượng.",
    actionEn: "Schedule quiet study, introspection, and rest.",
  },
  8: {
    titleVi: "Năm Thu Hoạch & Bản Lĩnh",
    titleEn: "Year of Harvest & Power",
    focusVi: "Kết quả từ nỗ lực trước đó về sự nghiệp, uy tín và tài chính.",
    focusEn: "Reap rewards of past effort in career and resources.",
    actionVi: "Quản trị minh bạch, quyết đoán nhưng giữ chữ tín và sự công bằng.",
    actionEn: "Act decisively with financial prudence and integrity.",
  },
  9: {
    titleVi: "Năm Hoàn Tất & Thanh Lọc",
    titleEn: "Year of Completion & Release",
    focusVi: "Khép lại chu kỳ cũ, tha thứ, dọn dẹp và chuẩn bị trang mới.",
    focusEn: "Close old chapters, forgive, and clear space for renewal.",
    actionVi: "Buông những điều không còn phù hợp và chia sẻ giá trị cho cộng đồng.",
    actionEn: "Let go lightly and finish lingering commitments.",
  },
};

function computeNameSums(normalizedName: string): {
  expression: number;
  soulUrge: number;
  personality: number;
} {
  const words = normalizedName.split(" ").filter(Boolean);
  let totalAll = 0;
  let totalVowels = 0;
  let totalConsonants = 0;

  for (const word of words) {
    for (let i = 0; i < word.length; i++) {
      const ch = word[i] ?? "";
      const val = PYTHAGOREAN_MAP[ch] ?? 0;
      if (val === 0) continue;
      totalAll += val;
      if (isVowelAt(word, i)) totalVowels += val;
      else totalConsonants += val;
    }
  }

  return {
    expression: reduceNumber(totalAll, true),
    soulUrge: reduceNumber(totalVowels, true),
    personality: reduceNumber(totalConsonants, true),
  };
}

export function calculateNumerology(
  fullName: string,
  birthDate: { day: number; month: number; year: number },
  targetYear: number,
  targetMonth = 1
): NumerologyResult {
  const normalizedName = normalizeVietnameseName(fullName);
  const { day, month, year } = birthDate;

  // Life Path: reduce day, month, year components first (classic Pythagorean method)
  const rDay = reduceNumber(day, true);
  const rMonth = reduceNumber(month, true);
  const rYear = reduceNumber(year, true);
  const lifePath = reduceNumber(rDay + rMonth + rYear, true);
  const lifePathBase = reduceNumber(lifePath, false) || 1;

  const { expression, soulUrge, personality } = computeNameSums(normalizedName);
  const birthday = reduceNumber(day, true); // preserves 11, 22
  const attitude = reduceNumber(day + month, false);
  const maturity = reduceNumber(lifePath + expression, true);
  const personalYear = reduceNumber(day + month + targetYear, false);
  const personalMonth = reduceNumber(personalYear + targetMonth, false);

  // Birth Chart 1..9 from DDMMYYYY digits
  const birthChart: Record<BirthChartDigit, number> = {
    1: 0, 2: 0, 3: 0,
    4: 0, 5: 0, 6: 0,
    7: 0, 8: 0, 9: 0,
  };
  const dateDigits = `${String(day).padStart(2, "0")}${String(month).padStart(2, "0")}${String(year).padStart(4, "0")}`;
  for (const ch of dateDigits) {
    const d = Number(ch);
    if (d >= 1 && d <= 9) {
      birthChart[d as BirthChartDigit] += 1;
    }
  }

  const strengthArrows: ArrowInfo[] = STRENGTH_ARROWS.filter((a) =>
    a.digits.every((d) => birthChart[d as BirthChartDigit] > 0)
  ).map((a) => ({ ...a, kind: "strength" }));

  const missingArrows: ArrowInfo[] = MISSING_ARROWS.filter((a) =>
    a.digits.every((d) => birthChart[d as BirthChartDigit] === 0)
  ).map((a) => ({ ...a, kind: "missing" }));

  // 4 Life Pinnacles
  const bd = reduceNumber(day, false);
  const bm = reduceNumber(month, false);
  const by = reduceNumber(year, false);
  const p1 = reduceNumber(bm + bd, true);
  const p2 = reduceNumber(bd + by, true);
  const p3 = reduceNumber(p1 + p2, true);
  const p4 = reduceNumber(bm + by, true);

  const end1 = 36 - lifePathBase;
  const end2 = end1 + 9;
  const end3 = end2 + 9;

  const pinnacles: PinnacleStage[] = [
    { index: 1, number: p1, startAge: 0, endAge: end1, labelVi: "Đỉnh cao 1", labelEn: "Pinnacle 1" },
    { index: 2, number: p2, startAge: end1 + 1, endAge: end2, labelVi: "Đỉnh cao 2", labelEn: "Pinnacle 2" },
    { index: 3, number: p3, startAge: end2 + 1, endAge: end3, labelVi: "Đỉnh cao 3", labelEn: "Pinnacle 3" },
    { index: 4, number: p4, startAge: end3 + 1, endAge: null, labelVi: "Đỉnh cao 4", labelEn: "Pinnacle 4" },
  ];

  const currentAge = Math.max(0, targetYear - year);

  return {
    normalizedName,
    birthDate: { day, month, year },
    targetYear,
    targetMonth,
    currentAge,
    lifePath,
    lifePathBase,
    expression,
    soulUrge,
    personality,
    birthday,
    attitude,
    maturity,
    personalYear,
    personalMonth,
    birthChart,
    strengthArrows,
    missingArrows,
    pinnacles,
  };
}
