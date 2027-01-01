import { describe, expect, it } from "vitest";
import { z } from "zod";
import { SO_CAM_KET } from "@/domain/bai-viet";
import {
  chuaXemAnh,
  conChuaXem,
  datO,
  docMuc,
  docO,
  doiCho,
  ghiMuc,
  giong,
  gonMuc,
  gopNhap,
  oDoi,
  soDoi,
  suaDs,
  xetMuc,
  type Muc,
} from "@/domain/bieu-mau-muc";
import { hoiDapSchema } from "@/domain/dieu-khoan";
import { keBaySanSchema } from "@/domain/ke-bay-san";
import { keMot } from "../mau/du-lieu";

const cau = (so: number, them = {}): Muc => ({
  id: `Câu hỏi số ${so}?`,
  vi: { hoi: `Câu hỏi số ${so}?`, dap: `Câu trả lời mẫu số ${so}, đủ dài.`, nhom: "mon", ...them },
  en: { hoi: `Question ${so}?`, dap: `Sample answer number ${so}, long enough.` },
});
const sua = (m: Muc, o: string, chu: string): Muc => ({ ...m, vi: datO(m.vi, o, chu) });

describe("đọc và ghi", () => {
  it("đổi thứ tự mục thì bản tiếng Anh vẫn giữ chỗ cũ, mục mới đứng cuối", () => {
    const [a, b, c] = [1, 2, 3].map((n) => cau(n)) as [Muc, Muc, Muc];
    const cu = { [b.id]: b.en, "Câu đã bỏ?": {}, [a.id]: a.en };
    expect(Object.keys(ghiMuc([a, c, b], "hoi", cu).en)).toEqual([b.id, a.id, c.id]);
  });

  it("tách hai tệp thành mục rồi ghép lại y như cũ", () => {
    const ds = [cau(1), cau(2)];
    const { vi, en } = ghiMuc(ds, "hoi");
    expect(docMuc(vi, en, "hoi")).toEqual(ds);
    expect(Object.keys(en)).toEqual(["Câu hỏi số 1?", "Câu hỏi số 2?"]);
  });

  it("đọc, sửa theo đường mà không đụng bản cũ", () => {
    const x = { a: [{ b: "một" }, { b: "hai" }] };
    expect(docO(x, "a.1.b")).toBe("hai");
    expect(docO(x, "a.5.b")).toBeUndefined();
    expect(datO(x, "a.1.b", "ba")).toEqual({ a: [{ b: "một" }, { b: "ba" }] });
    expect(x.a[1]!.b).toBe("hai");
    expect(datO({ a: 1, b: 2 }, "a", undefined)).toEqual({ b: 2 });
    expect(doiCho([1, 2, 3], 0, 2)).toEqual([3, 2, 1]);
  });

  it("sửa danh sách con thì hai ngôn ngữ đi cùng nhau", () => {
    const m: Muc = { id: "a", vi: { y: ["một", "hai"] }, en: { y: ["one", "two"] } };
    expect(suaDs(m, "y", (ds) => doiCho(ds, 0, 1))).toMatchObject({
      vi: { y: ["hai", "một"] },
      en: { y: ["two", "one"] },
    });
  });
});

describe("phần đang sửa", () => {
  const nay = [cau(1), cau(2), cau(3)];

  it("chưa sửa gì thì không có gì để đưa lên, khoảng trắng thừa không tính là sửa", () => {
    const d = soDoi(nay, [sua(cau(1), "dap", "  Câu trả lời mẫu số 1,  đủ dài. "), cau(2), cau(3)]);
    expect(d).toEqual({ moi: [], sua: [], bo: [], doiCho: false });
    expect(giong({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(giong([1, 2], [2, 1])).toBe(false);
  });

  it("biết mục nào mới, mục nào sửa, mục nào bỏ, và có đổi chỗ không", () => {
    const d = soDoi(nay, [cau(2), sua(cau(1), "dap", "Câu trả lời khác hẳn lúc đầu."), cau(4)]);
    expect([d.moi, d.sua, d.bo].map((x) => x.map((m) => m.id))).toEqual([
      ["Câu hỏi số 4?"],
      ["Câu hỏi số 1?"],
      ["Câu hỏi số 3?"],
    ]);
    expect(d.doiCho).toBe(true);
    expect(soDoi(nay, [cau(1), cau(3)]).doiCho).toBe(false);
    expect(oDoi(cau(1), d.sua[0]!)).toEqual(["dap"]);
  });

  it("web đổi ở nơi khác thì giữ ô chủ shop sửa, các ô còn lại theo bản mới", () => {
    const nhap = { goc: nay, ds: [sua(cau(1), "dap", "Chủ shop sửa câu này."), cau(2), cau(3)] };
    const moi = [sua(sua(cau(1), "nhom", "nhua"), "dap", "Nơi khác cũng sửa."), cau(3), cau(5)];
    const ds = gopNhap(moi, nhap);
    expect(ds.map((m) => m.id)).toEqual(["Câu hỏi số 1?", "Câu hỏi số 3?", "Câu hỏi số 5?"]);
    expect(ds[0]!.vi).toMatchObject({ dap: "Chủ shop sửa câu này.", nhom: "nhua" });
    expect(gopNhap(moi, null)).toEqual(moi);
  });

  it("hai nơi sửa hai ô khác nhau trong cùng một nhóm ô thì giữ cả hai", () => {
    const goc = cau(1, { seo: { tieuDe: "Tiêu đề cũ", moTa: "Mô tả cũ" } });
    const nhap = { goc: [goc], ds: [sua(goc, "seo.tieuDe", "Chủ shop sửa")] };
    const ds = gopNhap([sua(sua(goc, "seo.moTa", "Nơi khác sửa"), "seo.tieuDe", "Cũng sửa")], nhap);
    expect(ds[0]!.vi.seo).toEqual({ tieuDe: "Chủ shop sửa", moTa: "Nơi khác sửa" });
  });

  it("mục chủ shop đã bỏ thì không tự quay lại, mục đang sửa dở thì không mất", () => {
    const nhap = { goc: nay, ds: [cau(1), sua(cau(2), "dap", "Đang sửa dở câu này.")] };
    expect(gopNhap([cau(1), cau(3)], nhap).map((m) => m.id)).toEqual(["Câu hỏi số 1?", "Câu hỏi số 2?"]);
  });
});

describe("kiểm một mục", () => {
  it("đúng luật lúc dựng web, báo đúng ô và đúng ngôn ngữ", () => {
    expect(xetMuc(hoiDapSchema, cau(1))).toEqual({});
    const sai: Muc = {
      id: "x",
      vi: { hoi: "Câu này thiếu dấu hỏi", dap: "Ngắn quá", nhom: "mon" },
      en: { hoi: "Question one?", dap: "Câu này vẫn còn tiếng Việt." },
    };
    expect(xetMuc(hoiDapSchema, sai)).toEqual({
      "vi:hoi": { loai: "sai" },
      "vi:dap": { loai: "ngan", can: 20 },
      "en:dap": { loai: "con-tieng-viet" },
    });
  });

  it("chỉ nhận đúng các con số cam kết", () => {
    const m = sua(cau(1), "dap", "Cọc {datCocPhanTram}%, báo lỗi trong {baoLoi} ngày.");
    expect(xetMuc(hoiDapSchema, m, SO_CAM_KET)).toEqual({ "vi:dap": { loai: "la-so", so: "{baoLoi}" } });
    expect(xetMuc(hoiDapSchema, sua(m, "dap", "Cọc {datCocPhanTram}% trước khi in."), SO_CAM_KET)).toEqual({});
  });

  it("ô nhiều dòng có chữ tiếng Việt mà thiếu hẳn bản tiếng Anh, hoặc ngược lại", () => {
    const muc = (vi: object, en: object) => ({ id: "x", vi: { muc: [vi] }, en: { muc: [en] } });
    const xet = (vi: object, en: object) => xetMuc(z.any(), muc(vi, en));
    expect(xet({ y: ["Đổi màu thì không tính thêm."] }, {})).toEqual({ "en:muc.0.y": { loai: "lech-dong", can: 1 } });
    expect(xet({}, { y: ["Colour changes are free."] })).toEqual({ "en:muc.0.y": { loai: "lech-dong", can: 0 } });
    expect(xet({ mon: ["ong-but"] }, {})).toEqual({});
    expect(xet({ y: [] }, {})).toEqual({});
  });

  it("bản để ghi: bỏ trường thừa ở tiếng Anh, danh sách rỗng coi như không có", () => {
    const m = { id: "x", vi: { muc: [{ de: " Giá  món " }] }, en: { muc: [{ de: "Price", y: [] }] } };
    expect(gonMuc(m)).toEqual({ id: "x", vi: { muc: [{ de: "Giá món" }] }, en: { muc: [{ de: "Price" }] } });
    expect(giong({ a: 1, y: [] }, { a: 1 })).toBe(true);
    expect(giong({ a: 1, y: ["x"] }, { a: 1 })).toBe(false);
  });

  it("danh sách lệch số dòng, thiếu mục, mục con ngắn", () => {
    const dich = { moDau: [], cachBay: keMot.cachBay.map(() => ({ de: "Tall one", ta: "Short." })) };
    const loi = xetMuc(keBaySanSchema, { id: "k", vi: { ...keMot, mon: [] }, en: dich });
    expect(loi).toEqual({
      "vi:mon": { loai: "it-muc", can: 3 },
      "en:moDau": { loai: "lech-dong", can: 1 },
      "en:cachBay.0.ta": { loai: "ngan", can: 40 },
      "en:cachBay.1.ta": { loai: "ngan", can: 40 },
    });
  });

  it("nhắc xem lại tiếng Anh khi chỉ đổi tiếng Việt, dời chỗ thì không nhắc", () => {
    const goc: Muc = { id: "a", vi: { y: ["một", "hai"], t: "ba" }, en: { y: ["one", "two"], t: "three" } };
    expect(chuaXemAnh(goc, ["hai", "một"], ["two", "one"])).toBe(false);
    expect(chuaXemAnh(goc, ["hai rưỡi", "một"], ["two", "one"])).toBe(true);
    expect(chuaXemAnh(goc, ["hai rưỡi", "một"], ["two and a half", "one"])).toBe(false);
    expect(chuaXemAnh(undefined, ["mới"], ["one"])).toBe(false);
  });

  it("biết mục nào còn ô chưa xem lại tiếng Anh", () => {
    const goc = { id: "x", vi: { ten: "Giá", y: ["Một", "Hai"] }, en: { ten: "Price", y: ["One", "Two"] } };
    const doi = (vi: object, en: object) =>
      conChuaXem(goc, { id: "x", vi: { ...goc.vi, ...vi }, en: { ...goc.en, ...en } });
    expect(doi({}, {})).toBe(false);
    expect(doi({ ten: "Giá món" }, {})).toBe(true);
    expect(doi({ ten: "Giá món" }, { ten: "Item price" })).toBe(false);
    expect(doi({ y: ["Một", "Ba"] }, {})).toBe(true);
    expect(doi({ y: ["Một", "Ba"] }, { y: ["One", "Three"] })).toBe(false);
    expect(doi({ y: ["Hai", "Một"] }, {})).toBe(false);
  });
});
