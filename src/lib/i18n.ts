export type Lang = "vi" | "en";

export const LANG_STORAGE_KEY = "lichvietnam_lang_v1";

const DICT = {
  vi: {
    brandName: "Lịch Việt Nam",
    brandSub: "Lịch Vạn Niên · Hình Nền Màn Hình Khóa · Gia Lễ",
    skipToContent: "Bỏ qua điều hướng",
    todayLabel: "Hôm nay",
    lunarLabel: "Âm lịch",
    navHome: "Hôm Nay",
    navCalendar: "Lịch Vạn Niên",
    navStudio: "Hình Nền",
    navAuspicious: "Ngày Tốt",
    navAstro: "Tử Vi · TSH",
    navGiaLe: "Gia Lễ & SK",
    themeSettings: "Giao diện",
    themeTitle: "Chủ đề & Hiển thị",
    colorSchemeLabel: "Chế độ sáng / tối",
    schemeSystem: "Theo hệ thống",
    schemeLight: "Sáng",
    schemeDark: "Tối",
    paletteLabel: "Bộ phong cách màu",
    languageLabel: "Ngôn ngữ",
    createWallpaper: "Tạo Hình Nền",
    prevDay: "Ngày trước",
    nextDay: "Ngày sau",
    goToday: "Hôm nay",
    goodHours: "Giờ hoàng đạo",
    badDay: "Ngày Hắc đạo",
    goodDay: "Ngày Hoàng đạo",
    fastingBadge: "Ngày ăn chay",
    solarMonthLabel: "THÁNG",
    lunarDateLabel: "NGÀY ÂM LỊCH",
    leapShort: "Nhuận",
    monthPrefix: "Tháng",
    yearPrefix: "Năm",
    dayPrefix: "Ngày",
    upNextTitle: "Sắp tới (Up Next)",
    weatherTitle: "Thời tiết & Bầu trời",
    buddhaTitle: "Lời dạy Đức Phật hôm nay",
    todoHabitsTitle: "Việc cần làm & Thói quen",
    focusTitle: "Tập trung (Pomodoro)",
    notesCounterTitle: "Ghi chú & Bộ đếm",
    photoTitle: "Ảnh kỷ niệm",
    customizeWidgets: "Tùy chỉnh Widget",
    backupExport: "Sao lưu JSON",
    backupImport: "Khôi phục JSON",
    footerLine1: "Tính toán thiên văn Âm Lịch chuẩn múi giờ Việt Nam (UTC+7).",
    footerLine2: "Không quảng cáo · Không cần tài khoản · Lưu trữ hoàn toàn trên thiết bị của bạn.",
    daysLeft: "ngày nữa",
    daysAgo: "ngày trước",
    todayBadge: "Hôm nay",
    downloadPng: "Tải ảnh PNG chuẩn iPhone",
    copyShortcutUrl: "Sao chép link Shortcuts",
    copied: "Đã sao chép!",
    shortcutsHeading: "Tự động đổi hình nền mỗi đêm (Apple Shortcuts)",
    previewOverlay: "Hiện đồng hồ & nút iPhone mẫu",
    appBgTitle: "Ảnh nền ứng dụng từ ảnh chụp",
    appBgTakePhoto: "Chụp ảnh làm nền",
    appBgUploadPhoto: "Chọn ảnh từ máy",
    appBgReset: "Dùng nền mặc định",
    appBgOverlayLabel: "Độ dịu nền (giữ rõ chữ)",
    appBgPrivacyNote: "Ảnh chỉ lưu cục bộ trong trình duyệt (IndexedDB), không tải lên máy chủ.",
  },
  en: {
    brandName: "Lịch Việt Nam",
    brandSub: "Vietnamese Lunar Almanac · Lock Screen Studio · Heritage",
    skipToContent: "Skip to content",
    todayLabel: "Today",
    lunarLabel: "Lunar",
    navHome: "Today",
    navCalendar: "Calendar",
    navStudio: "Wallpapers",
    navAuspicious: "Best Days",
    navAstro: "Astro & Num",
    navGiaLe: "Events & Rites",
    themeSettings: "Theme",
    themeTitle: "Theme & Display",
    colorSchemeLabel: "Light / Dark Mode",
    schemeSystem: "System",
    schemeLight: "Light",
    schemeDark: "Dark",
    paletteLabel: "Visual Style",
    languageLabel: "Language",
    createWallpaper: "Make Wallpaper",
    prevDay: "Prev",
    nextDay: "Next",
    goToday: "Today",
    goodHours: "Auspicious hours",
    badDay: "Inauspicious Day",
    goodDay: "Auspicious Day",
    fastingBadge: "Fasting Day",
    solarMonthLabel: "MONTH",
    lunarDateLabel: "LUNAR DATE",
    leapShort: "Leap",
    monthPrefix: "Month",
    yearPrefix: "Year",
    dayPrefix: "Day",
    upNextTitle: "Up Next",
    weatherTitle: "Weather & Sky",
    buddhaTitle: "Daily Buddhist Teaching",
    todoHabitsTitle: "Tasks & Habits",
    focusTitle: "Focus Timer",
    notesCounterTitle: "Notes & Counter",
    photoTitle: "Memory Collage",
    customizeWidgets: "Customize Widgets",
    backupExport: "Export JSON",
    backupImport: "Import JSON",
    footerLine1: "Astronomical Vietnamese Lunar Calendar (UTC+7).",
    footerLine2: "No ads · No account required · Stored locally on your device.",
    daysLeft: "days left",
    daysAgo: "days ago",
    todayBadge: "Today",
    downloadPng: "Download iPhone PNG",
    copyShortcutUrl: "Copy Shortcuts URL",
    copied: "Copied!",
    shortcutsHeading: "Auto-update nightly with Apple Shortcuts",
    previewOverlay: "Show iOS clock & button guides",
    appBgTitle: "Custom App Photo Background",
    appBgTakePhoto: "Take photo",
    appBgUploadPhoto: "Choose from library",
    appBgReset: "Use default background",
    appBgOverlayLabel: "Overlay tint (readability)",
    appBgPrivacyNote: "Photos stay locally in your browser (IndexedDB) and are never uploaded.",
  },
} as const;

export type I18nKey = keyof (typeof DICT)["vi"];

export function t(lang: Lang, key: I18nKey): string {
  return DICT[lang][key] ?? DICT.vi[key];
}

export function loadLang(): Lang {
  try {
    const raw = window.localStorage.getItem(LANG_STORAGE_KEY);
    return raw === "en" ? "en" : "vi";
  } catch {
    return "vi";
  }
}

export function saveLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}
