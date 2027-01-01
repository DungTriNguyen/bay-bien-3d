import { describe, expect, it } from "vitest";
import {
  chuaDich,
  gopMon,
  gopNhom,
  oDaSuaMon,
  thanhGiaTriMon,
  xetMon,
  type CapMon,
  type DipTho,
  type GiaTriMon,
  type KeTho,
} from "@/domain/bieu-mau-mon";
import { duLieuMau, keMot, monChau, monSapCo } from "../mau/du-lieu";

const cap = {
  mon: { ...monChau, moTa: ["Đoạn một của món giả, đủ dài để qua phần kiểm của web.", ...monChau.moTa] },
  en: {
    ten: "Sample planter",
    cauTa: "One short line about the sample piece.",
    moTa: ["First paragraph about a piece that does not exist.", "Second paragraph about a piece that does not exist."],
    deLamGi: "For checking how the data rules behave.",
    cachLam: "Printed in layers, then sanded by hand.",
    luuY: ["This is sample data."],
    nhua: "PLA",
    khongKem: "plant",
    seo: {
      tieuDe: "Sample planter title",
      moTa: "A sample description for the planter, long enough for the search result check.",
    },
    anh: [{ ta: "Photo of a sample piece" }],
  },
} as unknown as CapMon;
const gt = thanhGiaTriMon(cap);
const coAnh = (tep: string) => tep === "ke-chau-mau-kem";
const luu = (sua: Partial<GiaTriMon>) => gopMon(cap, sua, coAnh, "2027-02-01");
const loi = (sua: Partial<GiaTriMon>, ke: KeTho[] = []) => xetMon(luu(sua), ke);

describe("biểu mẫu món", () => {
  it("không đổi gì thì giữ nguyên từng chữ, kể cả ngày cập nhật", () => {
    expect(luu({})).toBe(cap);
    expect(luu({ gia: "250.000", ten: " Chậu  mẫu " })).toBe(cap);
    expect(loi({})).toEqual({});
  });

  it("chỉ ghi chỗ đã sửa và đổi ngày, không thêm trường mặc định nào", () => {
    const { mon, en } = luu({ gia: "129k", giaTu: "1" });
    expect(mon).toEqual({ ...cap.mon, gia: 129000, giaTu: true, capNhat: "2027-02-01" });
    expect(Object.keys(mon).indexOf("giaTu")).toBe(Object.keys(mon).indexOf("mau") - 1);
    expect(en).toBe(cap.en);
    expect(gopMon({ mon, en }, { giaTu: "" }, coAnh, "2027-02-02").mon).not.toHaveProperty("giaTu");
  });

  it("đọc được giá gõ nhiều kiểu, giá thiếu số không thì báo", () => {
    for (const gia of ["129000", "129.000", "129,000đ", "129 000 đ", "129K"]) expect(luu({ gia }).mon.gia).toBe(129000);
    for (const gia of ["", "129", "khoảng 100k", "-5000"]) expect(loi({ gia })).toEqual({ gia: { loai: "sai" } });
  });

  it("mỗi dòng là một đoạn hay một ý, dòng trống thì bỏ", () => {
    const dong = "Lưu ý thứ nhất\n\n  Lưu ý thứ hai  \n";
    expect(luu({ luuY: dong }).mon.luuY).toEqual(["Lưu ý thứ nhất", "Lưu ý thứ hai"]);
    expect(oDaSuaMon(gt, { moTa: gt.moTa.replace("\n\n", "\n") })).toEqual([]);
  });

  it("bỏ một màu thì bỏ ảnh trên kệ của màu đó, thêm màu đã có ảnh thì dùng lại", () => {
    expect(luu({ mau: "dat" }).mon).toMatchObject({ mau: ["dat"], ke: {} });
    expect(luu({ mau: "xam dat kem" }).mon.ke).toEqual({
      xam: { tep: "ke-chau-xam", caoAnhMm: 240 },
      kem: { tep: "ke-chau-mau-kem", caoAnhMm: 240 },
    });
  });

  it("sửa chiều cao thì ảnh trên kệ cao theo cùng tỉ lệ", () => {
    expect(luu({ caoMm: "150" }).mon).toMatchObject({ soDo: { caoMm: 150 }, ke: { xam: { caoAnhMm: 360 } } });
    expect(loi({ caoMm: "cao" })).toEqual({ caoMm: { loai: "sai" } });
  });

  it("báo đúng ô đang sai", () => {
    expect(Object.keys(loi({ ten: "", seoMoTa: "Ngắn quá", ngayTu: "5", ngayDen: "3", mau: "" })).sort()).toEqual([
      "mau",
      "ngayDen",
      "ngayTu",
      "seoMoTa",
      "ten",
    ]);
  });

  it("bản tiếng Anh: thiếu, còn chữ tiếng Việt, lệch số đoạn, quá ngắn", () => {
    expect(loi({ "en.ten": "" })).toEqual({ "en.ten": { loai: "thieu" } });
    expect(loi({ "en.ten": "Chậu mẫu" })).toEqual({ "en.ten": { loai: "con-tieng-viet" } });
    expect(loi({ "en.seoTieuDe": "Short" })).toEqual({ "en.seoTieuDe": { loai: "sai" } });
    expect(loi({ luuY: "Lưu ý thứ nhất\nLưu ý thứ hai" })).toEqual({ "en.luuY": { loai: "lech-doan", can: 2 } });
  });

  it("bỏ trống phần không kèm thì bản tiếng Anh cũng bỏ, điền mới thì phải có cả hai", () => {
    const { mon, en } = luu({ khongKem: "" });
    expect(mon).not.toHaveProperty("khongKem");
    expect(en).not.toHaveProperty("khongKem");
    expect(xetMon({ mon, en }, [])).toEqual({});
    expect(xetMon(gopMon({ mon, en }, { khongKem: "sỏi" }, coAnh, "2027-02-02"), [])).toEqual({
      "en.khongKem": { loai: "thieu" },
    });
  });

  it("nhắc câu nào đổi tiếng Việt mà chưa xem lại tiếng Anh", () => {
    expect(chuaDich(oDaSuaMon(gt, { ten: "Tên khác", gia: "90000" }))).toEqual(["ten"]);
    expect(chuaDich(oDaSuaMon(gt, { ten: "Tên khác", "en.ten": "Another name" }))).toEqual([]);
  });

  it("món đang đứng trên kệ bày sẵn thì chưa tạm ngưng hay bỏ màu đó được", () => {
    const ke = [keMot, { ...keMot, slug: "ke-ba", ten: "Kệ ba" }] as unknown as KeTho[];
    expect(loi({ trangThai: "sap-co" }, ke)).toEqual({ trangThai: { loai: "ke", ke: ["Kệ một", "Kệ ba"] } });
    expect(loi({ mau: "dat" }, ke)).toEqual({ mau: { loai: "ke", ke: ["Kệ một", "Kệ ba"] } });
    expect(loi({ trangThai: "nhan-dat" }, ke)).toEqual({});
    expect(xetMon({ ...cap, mon: monSapCo as unknown as CapMon["mon"] }, ke)).not.toHaveProperty("trangThai");
  });

  it("món rời nhóm thì thôi đứng đầu nhóm đó, nhóm khác giữ nguyên", () => {
    const [du, thieu] = duLieuMau.dip as DipTho[];
    const nhom = [{ ...du!, monDau: ["chau-mau", "binh-mau"] }, thieu!];
    const con = (dip: string) => [luu({ dip }).mon, { ...cap.mon, slug: "binh-mau" }];
    expect(gopNhom(nhom, con("nhom-thieu"))).toEqual([{ ...du, monDau: ["binh-mau"] }, thieu]);
    expect(gopNhom(nhom, con("nhom-du"))).toEqual(nhom);
  });
});
