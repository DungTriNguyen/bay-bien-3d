import { describe, expect, it } from "vitest";
import {
  chuaDich,
  gopMon,
  gopNhom,
  maKeTiep,
  monTrong,
  oDaSuaMon,
  thanhGiaTriMon,
  thanhSlug,
  xetMon,
  type CapMon,
  type DipTho,
  type GiaTriMon,
  type KeTho,
} from "@/domain/bieu-mau-mon";
import { ghiAnh, ghiHinh, type AnhNhap } from "@/domain/bieu-mau-anh";
import { duLieuMau, keMot, monChau, monSapCo } from "../mau/du-lieu";

const cap = {
  mon: {
    ...monChau,
    anh: [{ tep: "chau-1", ta: "Ảnh mẫu của một món giả", loai: "xem-thu" }],
    moTa: ["Đoạn một của món giả, đủ dài để qua phần kiểm của web.", ...monChau.moTa],
  },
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
const timHinh = (mau: string) => (mau === "kem" ? "ke-chau-mau-kem" : undefined);
const luu = (sua: Partial<GiaTriMon>) => gopMon(cap, sua, timHinh, "2027-02-01");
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
    expect(gopMon({ mon, en }, { giaTu: "" }, timHinh, "2027-02-02").mon).not.toHaveProperty("giaTu");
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
    expect(xetMon(gopMon({ mon, en }, { khongKem: "sỏi" }, timHinh, "2027-02-02"), [])).toEqual({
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

describe("ảnh, hình trên kệ và món mới", () => {
  const anh: AnhNhap[] = [
    { tep: "chau-mau-11aa", ta: "Chậu mẫu màu xám trên bàn", en: "Grey sample planter on a desk", loai: "that" },
    { tep: "chau-1", ta: "Ảnh mẫu của một món giả", en: "Photo of a sample piece", loai: "xem-thu" },
  ];
  const voiAnh = (...doi: Partial<AnhNhap>[]) => ghiAnh(doi.map((d) => ({ ...anh[0]!, ...d })));

  it("thêm, xếp lại, bỏ ảnh thì hai ngôn ngữ đi cùng nhau", () => {
    const { mon, en } = luu({ anh: ghiAnh(anh) });
    expect(mon.anh).toEqual(anh.map(({ tep, ta, loai }) => ({ tep, ta, loai })));
    expect(en.anh).toEqual(anh.map((a) => ({ ta: a.en })));
    expect(oDaSuaMon(gt, { anh: ghiAnh([{ ...anh[1]!, ta: " Ảnh mẫu  của một món giả" }]) })).toEqual([]);
  });

  it("báo ảnh thứ mấy sai chỗ nào", () => {
    expect(loi({ anh: "" })).toEqual({ anh: { loai: "sai" } });
    expect(loi({ anh: "chữ hỏng" })).toEqual({ anh: { loai: "sai" } });
    for (const [doi, ly] of [
      [{ ta: "Ngắn" }, "ta"],
      [{ en: "" }, "en"],
      [{ en: "Chậu màu xám trên bàn" }, "con-tieng-viet"],
      [{ loai: "tac-gia" }, "khong-quyen"],
    ] as const)
      expect(loi({ anh: voiAnh({}, doi) })).toEqual({ anh: { loai: "anh", thu: 2, ly } });
    const mat = (tep: string) => tep !== "chau-mau-11aa" && tep !== "ke-chau-mau-dat-22bb";
    expect(xetMon(luu({ anh: ghiAnh(anh) }), [], mat)).toEqual({ anh: { loai: "anh", thu: 1, ly: "mat" } });
    const ke = ghiHinh({ dat: { tep: "ke-chau-mau-dat-22bb", cao: "" } });
    expect(xetMon(luu({ ke }), [], mat)).toEqual({ ke: { loai: "mat-hinh", mau: "dat" } });
  });

  it("hình trên kệ: để trống chiều cao là bằng món, thấp hơn món thì báo", () => {
    const voiCao = (cao: string) => ({ ke: ghiHinh({ dat: { tep: "ke-chau-mau-dat-22bb", cao } }) });
    expect(luu(voiCao("")).mon.ke).toEqual({ dat: { tep: "ke-chau-mau-dat-22bb", caoAnhMm: 100 } });
    expect(luu({ ...voiCao("180"), caoMm: "150" }).mon.ke!.dat).toMatchObject({ caoAnhMm: 180 });
    for (const cao of ["90", "cao"]) expect(loi(voiCao(cao))).toEqual({ ke: { loai: "sai" } });
  });

  it("đủ ngày in, ảnh món shop in và hình trên kệ thì thôi là hàng mẫu, thiếu lại thì về hàng mẫu", () => {
    const du = luu({ anh: ghiAnh(anh), ngayInThu: "2027-01-20" });
    expect(du.mon).not.toHaveProperty("demo");
    expect(xetMon(du, [])).toEqual({});
    expect(luu({ anh: ghiAnh(anh) }).mon.demo).toBe(true);
    expect(gopMon(du, { ngayInThu: "" }, timHinh, "2027-02-02").mon).toMatchObject({ demo: true });
    expect(loi({ ngayInThu: "20/1" })).toEqual({ ngayInThu: { loai: "sai" } });
  });

  it("món có điện phải có kết luận hợp quy mới nhận đặt", () => {
    expect(loi({ dien: "1" })).toEqual({ trangThai: { loai: "sai" } });
    expect(loi({ dien: "1", ketLuan: "Ngắn" })).toEqual({ ketLuan: { loai: "sai" } });
    expect(luu({ dien: "1", ketLuan: "Chỉ chạy pin, xem ngày 01/01/2027" }).mon.dien).toEqual({
      ketLuan: "Chỉ chạy pin, xem ngày 01/01/2027",
    });
  });

  it("mẫu theo giấy phép: ghi công đủ, báo đúng ô thiếu, đổi sang tự vẽ thì bỏ", () => {
    const tk = { quyen: "giay-phep-ban", tkTen: "Sample pot", tkTacGia: "Someone", tkGiayPhep: "CC BY 4.0" } as const;
    expect(loi(tk)).toEqual({ tkLink: { loai: "sai" } });
    const du = { ...tk, tkLink: "https://www.printables.com/model/1" };
    const coGoc = luu({ ...du, tkGoc: "Base | Other | https://www.printables.com/model/2 |CC0\n" });
    expect(coGoc.mon.thietKe).toEqual({
      ten: "Sample pot",
      tacGia: "Someone",
      link: "https://www.printables.com/model/1",
      giayPhep: "CC BY 4.0",
      goc: [{ ten: "Base", tacGia: "Other", link: "https://www.printables.com/model/2", giayPhep: "CC0" }],
    });
    expect(loi({ ...du, tkGoc: "Base | Other" })).toEqual({ tkGoc: { loai: "sai" } });
    expect(gopMon(coGoc, { quyen: "tu-ve" }, timHinh, "2027-02-02").mon).not.toHaveProperty("thietKe");
  });

  it("món mới: ô trống hết, điền đủ thì qua, thiếu thì báo đủ các ô", () => {
    const trong = monTrong("chau-moi", "P4-13", "2027-02-01");
    const ds = Object.entries(thanhGiaTriMon(trong)).filter(([, x]) => x);
    expect(Object.fromEntries(ds)).toEqual({ trangThai: "sap-co", quyen: "tu-ve" });
    const dien = { ...gt, ten: "Chậu mới", anh: ghiAnh(anh) };
    const { mon, en } = gopMon(trong, dien, timHinh, "2027-02-01");
    expect(xetMon({ mon, en }, [])).toEqual({});
    expect(mon).toMatchObject({ slug: "chau-moi", ma: "P4-13", ten: "Chậu mới", demo: true, gia: cap.mon.gia });
    const thieu = Object.keys(xetMon(gopMon(trong, { ten: "Chậu mới" }, timHinh, "2027-02-01"), []));
    for (const o of ["gia", "anh", "mau", "caoMm", "ngayTu", "moTa", "luuY", "nhua", "seoMoTa", "en.ten"])
      expect(thieu).toContain(o);
    expect(thieu).not.toContain("ke");
  });

  it("mã món nối tiếp mã lớn nhất, địa chỉ lấy từ tên", () => {
    expect(maKeTiep(["P4-02", "P4-12", "P4-07"])).toBe("P4-13");
    expect(maKeTiep(["P4-99"])).toBe("P4-100");
    expect(thanhSlug("  Đèn ngủ Ống Bút (cỡ 2)! ")).toBe("den-ngu-ong-but-co-2");
  });
});
