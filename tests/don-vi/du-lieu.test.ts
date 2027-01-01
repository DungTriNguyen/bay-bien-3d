import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { taoKho, type DuLieuTho } from "@/data";
import { diaChiCu } from "../../scripts/dia-chi-cu";
import { dsMon, duLieuMau, hoiMau, keHai, keMot, monBinh, monChau, monKhac, monSapCo } from "../mau/du-lieu";

const voi = (sua: Partial<DuLieuTho>) => taoKho({ ...duLieuMau, ...sua });
/** Thay một món rồi dựng lại kho dữ liệu. */
const suaMon = (slug: string, sua: object) => () =>
  voi({ mon: dsMon.map((m) => (m.slug === slug ? { ...m, ...sua } : m)) });
/** Thay kệ thứ nhất rồi dựng lại. */
const suaKe = (sua: object) => () => voi({ ke: [{ ...keMot, ...sua }, keHai] });
const thay = (i: number, sua: object) => ({ mon: keMot.mon.map((m, j) => (i === j ? { ...m, ...sua } : m)) });
const that = { demo: false, ngayInThu: "2027-01-10" };
const anhThat = [{ ...monKhac.anh[0], loai: "that" }];

describe("nhóm món", () => {
  it("ẩn nhóm chưa đủ 3 món nhận đặt, không tính món sắp có", async () => {
    const kho = voi({});
    expect((await kho.dsDip()).map((d) => [d.slug, d.soMon])).toEqual([["nhom-du", 3]]);
    expect(await kho.dip("nhom-thieu")).toBeNull();
    const doi = suaMon("chau-mau", { dip: ["nhom-thieu"] })();
    expect((await doi.dsDip()).map((d) => d.slug)).toEqual(["nhom-thieu"]);
  });
  it("món shop chọn đứng đầu, món sắp có đứng cuối", async () => {
    expect((await voi({}).monCuaDip("nhom-du")).map((m) => m.slug)).toEqual([
      "binh-mau",
      "hop-khac",
      "chau-mau",
      "sap-co-mau",
    ]);
  });
  it("món rời nhóm thì vắng ở nhóm, quay lại thì về đúng chỗ cũ", async () => {
    const roi = suaMon("binh-mau", { dip: ["nhom-thieu"] })();
    expect((await roi.monCuaDip("nhom-du")).map((m) => m.slug)).toEqual(["hop-khac", "chau-mau", "sap-co-mau"]);
    const sai = (duLieuMau.dip as object[]).map((d) => ({ ...d, monDau: ["khong-co"] }));
    expect(() => voi({ dip: sai })).toThrow(/món đứng đầu khong-co không có/);
  });
});

describe("dữ liệu sai thì dừng", () => {
  it("món thật còn ảnh mượn, thiếu ảnh thật, thiếu ảnh tách nền hoặc thiếu ngày in thử", () => {
    expect(suaMon("hop-khac", that)).toThrow(/chưa có ảnh món shop in/);
    expect(suaMon("hop-khac", { ...that, anh: anhThat, ngayInThu: undefined })).toThrow(/ngày in thử/);
    expect(suaMon("binh-mau", { ...that, anh: anhThat, ke: undefined })).toThrow(/ảnh tách nền/);
    expect(suaMon("hop-khac", { ...that, anh: anhThat })).not.toThrow();
  });
  it("món có điện chưa có kết luận hợp quy thì chưa nhận đặt được, kể cả món mẫu", () => {
    const monThat = { ...that, anh: anhThat, dien: {} };
    expect(suaMon("hop-khac", monThat)).toThrow(/hợp quy/);
    expect(suaMon("sap-co-mau", monThat)).not.toThrow();
    expect(suaMon("hop-khac", { ...monThat, dien: { ketLuan: "Không thuộc diện, xem 10/01/2027" } })).not.toThrow();
    expect(suaMon("hop-khac", { dien: {} })).toThrow(/hợp quy/);
  });
  it("thiếu tiêu đề, thiếu lời tả ảnh, thiếu ảnh, sai nhóm, sai màu, trùng địa chỉ, trùng mã", () => {
    expect(suaMon("hop-khac", { seo: { ...monKhac.seo, tieuDe: "" } })).toThrow();
    expect(suaMon("hop-khac", { anh: [{ ...monKhac.anh[0], ta: "" }] })).toThrow();
    expect(suaMon("hop-khac", { anh: [{ ...monKhac.anh[0], tep: "khong-co" }] })).toThrow(/npm run anh/);
    expect(suaMon("hop-khac", { dip: ["khong-co"] })).toThrow(/không có nhóm/);
    expect(suaMon("hop-khac", { mau: ["xam", "kem", "khong-co"] })).toThrow(/không có màu/);
    expect(suaMon("sap-co-mau", { slug: "hop-khac" })).toThrow(/Địa chỉ món bị trùng/);
    expect(suaMon("sap-co-mau", { ma: monKhac.ma })).toThrow(/Mã món bị trùng/);
  });
  it("ảnh trên kệ có màu món không bán, hoặc ảnh thấp hơn món", () => {
    expect(suaMon("hop-khac", { mau: ["xam"] })).toThrow(/không bán màu đó/);
    expect(suaMon("chau-mau", { ke: { xam: { ...monChau.ke.xam, caoAnhMm: 50 } } })).toThrow(/thấp hơn/);
  });
});

describe("mẫu lấy theo giấy phép", () => {
  it("dừng khi thiếu tác giả, khi giấy phép cấm bán hoặc cấm sửa", () => {
    expect(suaMon("hop-khac", { thietKe: undefined })).toThrow(/tác giả/);
    expect(suaMon("hop-khac", { quyenThietKe: "tu-ve" })).toThrow(/tác giả/);
    for (const giayPhep of ["CC BY-NC 4.0", "CC BY-ND 4.0", "CC BY-NC-SA 4.0"])
      expect(suaMon("hop-khac", { thietKe: { ...monKhac.thietKe, giayPhep } })).toThrow();
  });
  it("món thật không dùng ảnh của tác giả mẫu, phải là ảnh món shop in", () => {
    expect(suaMon("hop-khac", { ...that, anh: [...anhThat, ...monKhac.anh] })).toThrow(/ảnh của người khác/);
  });
  it("shop thay hết hình trên kệ bằng ảnh của mình thì thôi ghi nguồn ảnh cũ", async () => {
    const anh = duLieuMau.anh as Record<string, object>;
    const nguonAnh = [
      { anh: "Hình trên kệ của chậu mẫu", mon: "chau-mau", nguoiChup: "Tác giả mẫu", link: "https://vi-du.vn/1" },
      { anh: "Ảnh xưởng in của người khác", nguoiChup: "Người chụp", link: "https://vi-du.vn/2" },
    ];
    const conLai = async (them: object) =>
      (await voi({ nguonAnh, anh: { ...anh, ...them } }).nguonAnh()).map((x) => x.nguoiChup);
    expect(await conLai({})).toEqual(["Tác giả mẫu", "Người chụp"]);
    expect(await conLai({ "ke-chau-xam": { ...anh["ke-chau-xam"], ma: "s11aa22bb" } })).toEqual(["Người chụp"]);
    expect(() => voi({ nguonAnh: [{ ...nguonAnh[0], mon: "khong-co" }] })).toThrow(/không có món/);
  });
});

describe("kệ bày sẵn", () => {
  it("giá kệ bằng tổng giá món, món lặp thì tính đủ số lần", async () => {
    const kho = voi({});
    const ke = (await kho.ke("ke-mot"))!;
    expect(ke.gia).toBe(monKhac.gia * 2 + monChau.gia + monBinh.gia);
    expect(ke.giaTu).toBe(false);
    expect(ke.ke.mon).toHaveLength(4);
    expect(ke.mon.map((m) => m.slug)).toEqual(["hop-khac", "chau-mau", "binh-mau"]);
    const tu = await suaMon("binh-mau", { giaTu: true })().ke("ke-mot");
    expect(tu!.giaTu).toBe(true);
  });
  it("xếp theo thuTu, có một kệ mặc định, kệ không ghi x thì web tự dàn đều", async () => {
    const kho = voi({});
    expect((await kho.dsKe()).map((k) => k.slug)).toEqual(["ke-hai", "ke-mot"]);
    expect((await kho.keMacDinh()).slug).toBe("ke-mot");
    const { mon } = (await kho.ke("ke-hai"))!.ke;
    for (const t of [0, 1]) {
      const x = mon.filter((m) => m.tang === t).map((m) => m.x);
      expect(x).toEqual([...x].sort((a, b) => a - b));
      expect(new Set(x).size).toBe(2);
    }
  });
  it("món sắp có không vào khay, nhưng vẫn có để vẽ lại kệ cũ", async () => {
    const kho = voi({});
    expect((await kho.tuKe()).some((m) => m.slug === monSapCo.slug)).toBe(false);
    expect((await kho.tuXem()).find((m) => m.slug === monSapCo.slug)?.sapCo).toBe(true);
  });
  it("trỏ tới món không có, màu chưa có ảnh, hoặc món sắp có thì dừng", () => {
    expect(suaKe(thay(1, { slug: "khong-co" }))).toThrow(/ke-mot: không có món khong-co/);
    expect(suaKe(thay(1, { mau: "dat" }))).toThrow(/chau-mau màu dat chưa bày lên kệ được/);
    expect(suaKe(thay(1, { slug: "sap-co-mau" }))).toThrow(/chưa bày lên kệ được/);
  });
  it("không có kệ mặc định nào, hoặc có hai, thì dừng", () => {
    expect(suaKe({ macDinh: false })).toThrow(/đúng một kệ/);
    expect(() => voi({ ke: [keMot, { ...keHai, macDinh: true }] })).toThrow(/đúng một kệ/);
    expect(() => voi({ ke: [] })).toThrow(/đúng một kệ/);
  });
  it("x giảm dần từ trái sang phải, hoặc ra ngoài khoảng, thì dừng", () => {
    expect(suaKe(thay(1, { x: 150 }))).toThrow(/x phải tăng dần/);
    expect(suaKe(thay(1, { x: 1000 }))).toThrow();
    // Tầng dưới bắt đầu lại từ mép trái, x nhỏ hơn món cuối tầng trên là đúng.
    expect(suaKe(thay(2, { x: 0 }))).not.toThrow();
  });
});

describe("hỏi đáp và chính sách", () => {
  it("điền con số từ dieu-khoan.json, không để sót dấu ngoặc", async () => {
    const kho = voi({});
    expect((await kho.hoiDap())[0]!.dap).toBe("Giao trong 1 đến 3 ngày, cọc 50%, sửa hình 2 lần.");
    expect(JSON.stringify(await kho.dsChinhSach())).toContain("trong 7 ngày");
    expect(() => voi({ hoiDap: [{ ...hoiMau, dap: "Shop bảo hành {baoHanh} ngày cho mọi món." }] })).toThrow(/baoHanh/);
  });
});

describe("địa chỉ cũ", () => {
  it("chuyển hướng vĩnh viễn sang địa chỉ mới, cả món lẫn kệ, ở hai ngôn ngữ", () => {
    const thuMuc = mkdtempSync(join(tmpdir(), "dia-chi-cu-"));
    const ghi = (tep: string, x: object) => writeFileSync(`${thuMuc}/${tep}.json`, JSON.stringify([x]));
    ghi("mon", { slug: "moi", slugCu: ["cu"] });
    ghi("ke", { slug: "ke-moi", slugCu: ["ke-cu"] });
    for (const t of ["chu-de", "chinh-sach"]) ghi(t, { slug: "giu-nguyen" });
    expect(diaChiCu(thuMuc)).toEqual([
      { source: "/mon/cu", destination: "/mon/moi", permanent: true },
      { source: "/en/mon/cu", destination: "/en/mon/moi", permanent: true },
      { source: "/ke/ke-cu", destination: "/ke/ke-moi", permanent: true },
      { source: "/en/ke/ke-cu", destination: "/en/ke/ke-moi", permanent: true },
    ]);
  });
});
