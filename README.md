# Lịch Việt Nam (`lichvietnam`)

Ứng dụng web **Lịch Vạn Niên & Gia Lễ Việt Nam** chạy hoàn toàn phía trình duyệt (chuẩn múi giờ Việt Nam `UTC+7` / `Asia/Ho_Chi_Minh`) và triển khai trên **Cloudflare Workers Static Assets** kèm lá chắn bảo mật Mức 1 (Public Standard).

## Tính năng chính

1. **Lịch Âm Dương & Vạn Niên**: Tờ lịch ngày, lịch tháng Vạn Niên, Can Chi ngày/tháng/năm, Nạp Âm 60 Hoa Giáp, 12 giờ Hoàng Đạo/Hắc Đạo, 12 Kiến Trừ, Nhị Thập Bát Tú, Tiết Khí, Hướng Xuất Hành, Tuổi Xung Khắc và bộ đổi ngày Dương ↔ Âm lịch (hỗ trợ tháng nhuận 1900–2100).
2. **Xem Ngày Tốt Xấu**: Chấm điểm và lọc ngày theo công việc (Cưới hỏi, Khai trương, Động thổ, Nhập trạch, Xuất hành, Ký kết) và đối chiếu tuổi gia chủ.
3. **Tử Vi Sao Hạn & Bát Trạch**: Tra cứu Cửu Diệu Sao Chiếu Mệnh, Niên Hạn Nam/Nữ, Cung Phi Bát Trạch và 3 hạn Tam Tai – Kim Lâu – Hoang Ốc.
4. **Phong Thủy**: La bàn 24 Sơn Hướng tương tác + đối chiếu Bát Trạch và Thước Lỗ Ban 3 loại (`52.2 cm`, `42.9 cm`, `38.8 cm`).
5. **Gia Lễ & Sổ Giỗ Gia Tộc**: Kho 12 bài Văn khấn cổ truyền tự điền thông tin/in ấn, cùng Sổ Giỗ lưu cục bộ (`localStorage`), tự quy đổi ngày giỗ Dương lịch kế tiếp, sao lưu JSON và xuất lịch `.ics`.

## Bảo mật (Mức 1 — Public Standard)

- Worker Edge Shield (`worker/index.ts`) chạy trước Static Assets (`runWorkerFirst: true`): chặn AI/scraper/CLI UAs, bẫy honeypot khóa IP tạm thời, giới hạn tốc độ truy cập, giữ Social Preview Allowlist trên `/` và đính kèm các security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-Robots-Tag: noai, noimageai`).
- `robots.txt` chặn bot huấn luyện AI phổ biến.

## Phát triển & Triển khai

```bash
pnpm install        # Cài đặt thư viện
pnpm dev            # Chạy dev server cục bộ
pnpm run typecheck  # Kiểm tra kiểu TypeScript
pnpm test           # Chạy Vitest unit & component tests
pnpm run build      # Đóng gói bản production
pnpm run deploy     # Triển khai lên Cloudflare Workers (cf deploy)
```
