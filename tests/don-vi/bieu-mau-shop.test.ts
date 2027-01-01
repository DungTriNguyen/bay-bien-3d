import { describe, expect, it } from "vitest";
import { docGiaTri, oDaSua, thanhGiaTri, type GiaTri, type NoiDungShop } from "@/domain/bieu-mau-shop";

const goc: NoiDungShop = {
  shop: {
    kenh: { zalo: "https://zalo.me/0900000000", messenger: null, instagram: null, telegram: null },
    nguoiBan: { ten: "Người bán mẫu", diaChi: null, maSoThue: null },
  },
  dieuKhoan: {
    demo: true,
    baoLoiNgay: 7,
    datCocPhanTram: 50,
    suaHinhLan: 2,
    giaoHangNgay: [1, 3],
    capNhat: "2027-01-03",
  },
};
const gt = thanhGiaTri(goc);
const luu = (sua: Partial<GiaTri>) => docGiaTri({ ...gt, ...sua }, goc.dieuKhoan, "2027-02-01");
const loi = (sua: Partial<GiaTri>) => {
  const kq = luu(sua);
  return "loi" in kq ? [...kq.loi].sort() : [];
};

describe("biểu mẫu thông tin shop", () => {
  it("không sửa gì thì ra lại đúng nội dung cũ", () => {
    expect(luu({})).toEqual({ noiDung: goc });
    expect(oDaSua(gt, {})).toEqual([]);
  });

  it("gõ số điện thoại, tên trang thì lưu thành link, để trống thì bỏ link", () => {
    expect(luu({ zalo: "0912 345 678", messenger: "facebook.com/ten.shop" })).toMatchObject({
      noiDung: { shop: { kenh: { zalo: "https://zalo.me/0912345678", messenger: "https://m.me/ten.shop" } } },
    });
    expect(luu({ zalo: " " })).toMatchObject({ noiDung: { shop: { kenh: { zalo: null } } } });
  });

  it("chỉ tính là đã sửa khi thứ sẽ lưu khác bản đang có", () => {
    expect(oDaSua(gt, { zalo: "0900 000 000", ten: "  Người bán  mẫu " })).toEqual([]);
    expect(oDaSua(gt, { zalo: "", daChot: "1" })).toEqual(["zalo", "daChot"]);
  });

  it("đổi con số cam kết thì ghi ngày hôm nay, sửa chỗ khác thì giữ ngày cũ", () => {
    expect(luu({ datCocPhanTram: "30" })).toMatchObject({
      noiDung: { dieuKhoan: { datCocPhanTram: 30, capNhat: "2027-02-01" } },
    });
    expect(luu({ daChot: "1" })).toMatchObject({ noiDung: { dieuKhoan: { demo: false, capNhat: "2027-02-01" } } });
    expect(luu({ ten: "Tên khác" })).toMatchObject({ noiDung: { dieuKhoan: { capNhat: "2027-01-03" } } });
  });

  it("chỉ đúng ô đang sai", () => {
    expect(loi({ zalo: "chưa có", maSoThue: "123" })).toEqual(["maSoThue", "zalo"]);
    expect(loi({ datCocPhanTram: "150", suaHinhLan: "" })).toEqual(["datCocPhanTram", "suaHinhLan"]);
    expect(loi({ baoLoiNgay: "7 ngày" })).toEqual(["baoLoiNgay"]);
    expect(loi({ giaoTu: "5", giaoDen: "3" })).toEqual(["giaoDen", "giaoTu"]);
    expect(loi({ giaoDen: "0" })).toContain("giaoDen");
  });

  it("nhận mã số thuế 10 số, 12 số và mã chi nhánh", () => {
    for (const maSoThue of ["0101234567", "0101234567-001", "001 234 567 890"]) expect(loi({ maSoThue })).toEqual([]);
  });
});
