import { describe, expect, it } from "vitest";
import { maKe, type Ke } from "@/domain/ke";
import { soanTinKe, tongKe } from "@/domain/tin-ke";

const TEN = [
  "Hộp đựng bút hai ngăn",
  "Ống bút tròn gân dọc",
  "Khay để đồ nhỏ trên bàn",
  "Chậu sen đá sáu cạnh",
  "Chậu đứng có khay hứng nước",
  "Chậu dài ba ngăn",
  "Bình xoắn cao",
  "Lọ thấp miệng hẹp",
  "Đồng hồ để bàn máy kim",
  "Tượng khối cong",
  "Tượng đôi mái vòm",
  "Bục kê hai bậc",
];
const mon = TEN.map((ten, i) => ({
  ma: `P4-${String(i + 1).padStart(2, "0")}`,
  ten,
  gia: 129000,
  giaTu: false,
  congKhac: 20000,
  mau: [
    { id: "xam-da", ten: "Xám đá" },
    { id: "trang-nga", ten: "Trắng ngà" },
  ],
}));
const dat = (id: number, so: number, mau: string, khac = "") =>
  ({ id, ma: `P4-${String(so).padStart(2, "0")}`, mau, khac, tang: id <= 9 ? 0 : 1, x: 500 }) as const;
const ke: Ke = {
  ten: "An Nhiên",
  tuong: "hong",
  mon: [dat(1, 5, "xam-da", "An"), dat(2, 8, "trang-nga"), dat(3, 8, "trang-nga")],
};

describe("lời nhắn cả kệ", () => {
  it("đủ tên, món, chữ khắc, tường, tổng, mã, link; món trùng gộp một dòng", () => {
    expect(soanTinKe(ke, mon, "https://vi.du", "vi")).toBe(
      [
        "Chào shop, mình muốn đặt nguyên kệ của An Nhiên:",
        "1. Chậu đứng có khay hứng nước (P4-05), xám đá, khắc “An”, 1 cái, 149.000đ",
        "2. Lọ thấp miệng hẹp (P4-08), trắng ngà, 2 cái, 258.000đ",
        "Tường màu hồng. Tạm tính 407.000đ, chưa gồm phí giao.",
        `Mã đối chiếu: ${maKe(ke)}`,
        `Xem lại kệ: https://vi.du/xem-ke?k=1.hong.QW4gTmhpw6pu.05.xam-da.a500.QW4.08.trang-nga.a500.-.08.trang-nga.a500.-.${maKe(ke)}`,
        "Nhờ shop gửi hình duyệt trước khi in.",
      ].join("\n"),
    );
    expect(tongKe(ke, mon)).toEqual({ gia: 407000, giaTu: false });
  });
  it("tiếng Anh dẫn về bản tiếng Anh, chữ khách gõ giữ nguyên", () => {
    const tin = soanTinKe({ ...ke, ten: "" }, mon, "https://vi.du", "en");
    expect(tin).toContain("https://vi.du/en/xem-ke?k=1.hong.-.");
    expect(tin).toContain("order this whole shelf:");
  });
  it("18 món khác nhau vẫn gói trong một tin 2.000 ký tự", () => {
    const day: Ke = {
      ...ke,
      mon: Array.from({ length: 18 }, (_, i) =>
        dat(i + 1, (i % 12) + 1, i < 12 ? "xam-da" : "trang-nga", i < 6 ? "Nguyễn An" : ""),
      ),
    };
    const dai = soanTinKe(day, mon, "https://shop.example", "vi").length;
    console.log("tin 18 món", dai);
    expect(dai).toBeLessThan(2000);
  });
});
