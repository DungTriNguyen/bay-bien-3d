import { describe, expect, it } from "vitest";
import { monBayChung } from "@/domain/mon";
import {
  dipLenGoogle,
  keLenGoogle,
  monLenGoogle,
  trangCamKetLenGoogle,
  trangChungLenGoogle,
} from "@/domain/len-google";

const mon = (demo: boolean, trangThai: "nhan-dat" | "sap-co" = "nhan-dat", dip = ["chau-cay"]) => ({
  slug: "a",
  demo,
  trangThai,
  dip,
});

describe("trang nào được lên Google", () => {
  it("món mẫu không bao giờ lên", () => {
    expect(monLenGoogle(mon(true))).toBe(false);
    expect(monLenGoogle(mon(false))).toBe(true);
  });
  it("nhóm cần ba món thật đang nhận đặt", () => {
    const that = mon(false);
    expect(dipLenGoogle("chau-cay", [that, that, that])).toBe(true);
    expect(dipLenGoogle("chau-cay", [that, that, mon(true)])).toBe(false);
    expect(dipLenGoogle("chau-cay", [that, that, mon(false, "sap-co")])).toBe(false);
    expect(dipLenGoogle("binh-hoa", [that, that, that])).toBe(false);
  });
  it("kệ bày sẵn cần mọi món là món thật đang nhận đặt", () => {
    const that = mon(false);
    expect(keLenGoogle({ mon: [that, that] })).toBe(true);
    expect(keLenGoogle({ mon: [that, mon(true)] })).toBe(false);
    expect(keLenGoogle({ mon: [that, mon(false, "sap-co")] })).toBe(false);
    expect(keLenGoogle({ mon: [] })).toBe(false);
  });
  it("trang chủ chờ có ít nhất một món thật", () => {
    expect(trangChungLenGoogle([mon(true)])).toBe(false);
    expect(trangChungLenGoogle([mon(true), mon(false)])).toBe(true);
  });
  it("trang có cam kết chờ chủ shop chốt điều khoản", () => {
    expect(trangCamKetLenGoogle([mon(false)], { demo: true })).toBe(false);
    expect(trangCamKetLenGoogle([mon(true)], { demo: false })).toBe(false);
    expect(trangCamKetLenGoogle([mon(false)], { demo: false })).toBe(true);
  });
});

describe("món gợi ý bày chung", () => {
  const m = (slug: string, dip: string[], trangThai: "nhan-dat" | "sap-co" = "nhan-dat") => ({ slug, dip, trangThai });
  const ds = [
    m("a", ["chau-cay"]),
    m("b", ["chau-cay", "binh-hoa"]),
    m("c", ["chau-cay"]),
    m("d", ["binh-hoa"]),
    m("e", ["chau-cay"], "sap-co"),
  ];
  it("món chung nhiều nhóm đứng trước, rồi tới món kế tiếp trong tệp, thiếu thì lấy món nhóm khác", () => {
    expect(monBayChung(ds[1]!, ds, 4).map((x) => x.slug)).toEqual(["c", "d", "a"]);
    expect(monBayChung(ds[2]!, ds, 4).map((x) => x.slug)).toEqual(["a", "b", "d"]);
  });
  it("không gợi ý chính nó hay món sắp có, không quá số cần", () => {
    expect(monBayChung(ds[0]!, ds, 1).map((x) => x.slug)).toEqual(["b"]);
  });
});
