import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";

describe("Lịch Việt Nam v2 App", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "";
  });

  it("renders Today Bento dashboard and navigates across all 6 main modules", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /Hôm Nay Của Bạn/i })
    ).toBeInTheDocument();

    // Navigate via desktop header nav buttons (first match)
    fireEvent.click(screen.getAllByRole("button", { name: "Lịch Vạn Niên" })[0]!);
    expect(
      screen.getByRole("heading", { name: /Lịch Vạn Niên & Đổi Ngày/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Hình Nền" })[0]!);
    expect(
      screen.getByRole("heading", { name: /Xưởng Hình Nền Màn Hình Khóa/i })
    ).toBeInTheDocument();
    expect(
      document.querySelector('input[type="file"][accept="image/*"][capture="environment"]')
    ).not.toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /Tranh Đông Hồ \(40\)/i }));
    expect(screen.getByRole("button", { name: /Đám Cưới Chuột/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lợn Đàn/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /64 Tỉnh Thành Cũ \(64\)/i }));
    const searchInput = screen.getByLabelText(/Tìm tranh Đông Hồ hoặc tỉnh thành/i);
    fireEvent.change(searchInput, { target: { value: "ha tay" } });
    expect(screen.getByRole("button", { name: /Hà Tây \(cũ\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Ngày Tốt" })[0]!);
    expect(
      screen.getByRole("heading", { name: /Xem Ngày Tốt Xấu Theo Công Việc/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Tử Vi · TSH" })[0]!);
    expect(
      screen.getByRole("heading", { name: /Tử Vi Sao Hạn & Bát Trạch/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Thần Số Học/i }));
    expect(
      screen.getByRole("heading", { name: /Thần Số Học Pythagoras/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /La Bàn 24 Sơn/i }));
    expect(
      screen.getByRole("heading", { name: /Phong Thủy: La Bàn & Thước Lỗ Ban/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Gia Lễ & SK" })[0]!);
    expect(
      screen.getByRole("heading", { name: /Gia Lễ, Sự Kiện & Sổ Giỗ/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Sự Kiện & Sổ Giỗ/i }));
    fireEvent.click(screen.getByRole("button", { name: "Nạp dữ liệu mẫu" }));
    expect(screen.getByText(/Giỗ Cụ Trần Văn Minh/i)).toBeInTheDocument();
  });

  it("supports switching VI/EN language and opening theme settings dialog", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Chuyển sang tiếng Anh/i }));
    expect(
      screen.getByRole("heading", { name: /Your Day in Harmony/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    expect(
      screen.getByRole("heading", { name: /Theme & Display/i })
    ).toBeInTheDocument();
  });
});
