import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../App";

describe("Lịch Việt Nam App", () => {
  it("renders Lịch Âm Dương initially and navigates across all 5 main modules", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /Lịch Âm Dương & Vạn Niên/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Xem Ngày Tốt" }));
    expect(
      screen.getByRole("heading", { name: /Xem Ngày Tốt Xấu Theo Công Việc/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tử Vi Sao Hạn" }));
    expect(
      screen.getByRole("heading", { name: /Tử Vi Sao Hạn & Bát Trạch/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Phong Thủy" }));
    expect(
      screen.getByRole("heading", { name: /Phong Thủy: La Bàn & Thước Lỗ Ban/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Thước Lỗ Ban 3 Loại/i }));
    expect(screen.getByLabelText(/Kích thước cần đo/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gia Lễ & Sổ Giỗ" }));
    expect(
      screen.getByRole("heading", { name: /Gia Lễ & Sổ Giỗ Gia Tộc/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Sổ Giỗ Gia Tộc/i }));
    fireEvent.click(screen.getByRole("button", { name: "Nạp dữ liệu mẫu" }));
    expect(screen.getByText(/Cụ Trần Văn Minh/i)).toBeInTheDocument();
  });
});
