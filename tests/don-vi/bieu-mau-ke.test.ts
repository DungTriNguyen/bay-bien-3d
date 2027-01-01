import { beforeAll, describe, expect, it } from "vitest";
import {
  boMonKe,
  datCo,
  datMacDinh,
  dichMon,
  ghiDsKe,
  keTrong,
  sangTangKia,
  thayMon,
  themMonKe,
  theoTang,
  tuLinkKe,
  xetKe,
  type MonDung,
} from "@/domain/bieu-mau-ke";
import type { Muc } from "@/domain/bieu-mau-muc";
import { linkKe } from "@/domain/ke";
import { thanhKe, type MonTu } from "@/domain/ke-bay-san";
import { taoKho } from "@/domain/kho";
import { duLieuMau, keHai, keMot } from "../mau/du-lieu";

let tu: MonTu[];
beforeAll(async () => {
  tu = await taoKho(duLieuMau).tuKe();
});
const mon = keMot.mon as MonDung[];
const ten = (ds: readonly MonDung[]) => theoTang(ds).map((t) => t.ds.map((x) => x.mon.slug));
const ke = (x: object): Muc => ({ id: String((x as { slug: string }).slug), vi: { ...x }, en: {} });

describe("xếp món trên kệ bày sẵn", () => {
  it("dời trái phải trong tầng, sang tầng kia, thêm, bỏ thì dàn đều lại", () => {
    expect(ten(mon)).toEqual([
      ["hop-khac", "chau-mau"],
      ["hop-khac", "binh-mau"],
    ]);
    expect(ten(dichMon(mon, 1, -1))).toEqual([
      ["chau-mau", "hop-khac"],
      ["hop-khac", "binh-mau"],
    ]);
    expect(dichMon(mon, 0, -1)).toEqual(mon);
    expect(ten(sangTangKia(mon, 3))).toEqual([["hop-khac", "chau-mau", "binh-mau"], ["hop-khac"]]);
    expect(ten(boMonKe(mon, 0))[0]).toEqual(["chau-mau"]);
    expect(themMonKe(mon, tu[1]!, 0).every((m) => m.x === undefined)).toBe(true);
    expect(
      ten(
        themMonKe(
          mon,
          tu.find((m) => m.slug === "binh-mau")!,
          0,
        ),
      )[0],
    ).toEqual(["hop-khac", "chau-mau", "binh-mau"]);
  });

  it("thay món thì giữ chỗ đứng, món mới không có màu đó thì lấy màu đầu", () => {
    const binh = tu.find((m) => m.slug === "binh-mau")!;
    expect(thayMon(mon, 0, binh)[0]).toEqual({ slug: "binh-mau", mau: "kem", tang: 0, x: 200 });
  });

  it("lấy kệ từ link web tạo, giữ cả tường và chỗ đứng", () => {
    const goc = thanhKe({ tuong: "troi", mon }, tu);
    const link = `https://vi-du.vn/en${linkKe(goc)}&zarsrc=30`;
    expect(tuLinkKe(`Kệ của mình: ${link}`, tu)).toEqual({ tuong: "troi", mon, bo: 0 });
    expect(tuLinkKe(link, tu.slice(0, 1))!.bo).toBeGreaterThan(0);
    for (const x of ["", "https://vi-du.vn/mon", "https://vi-du.vn/xem-ke?k=abc"]) expect(tuLinkKe(x, tu)).toBeNull();
  });

  it("món chưa nhận đặt hoặc màu chưa có hình thì báo đúng món", () => {
    const xet = (x: object) =>
      xetKe({ ...ke(x), en: { moDau: ["A sample paragraph that is long enough to pass."] } }, tu);
    expect(xet(keMot)).toEqual({});
    const sai = [{ slug: "sap-co-mau", mau: "xam", tang: 0 }, { slug: "chau-mau", mau: "dat", tang: 0 }, mon[3]!];
    expect(Object.keys(xet({ ...keMot, mon: sai }))).toEqual(["vi:mon.0", "vi:mon.1"]);
    expect(xetKe(keTrong("moi", "Kệ mới", "2027-01-02"), tu)).toHaveProperty("vi:mon", { loai: "it-muc", can: 3 });
  });
});

describe("cả danh sách kệ", () => {
  const nay = [ke({ ...keHai, macDinh: undefined }), ke(keMot)];

  it("chỉ một kệ mở sẵn", () => {
    expect(datMacDinh(nay, "ke-hai").map((m) => m.vi.macDinh)).toEqual([true, undefined]);
    expect(Object.keys(datCo({ tuong: "bo", thuTu: 1 }, "trangChu", true))).toEqual(["tuong", "trangChu", "thuTu"]);
    expect(datCo({ trangChu: true, thuTu: 1 }, "trangChu", false)).toEqual({ thuTu: 1 });
  });

  it("thứ tự ghi theo chỗ đang đứng, kệ không đổi thì giữ nguyên", () => {
    const ds = ghiDsKe(nay, nay);
    expect(ds.map((m) => m.vi.thuTu)).toEqual([1, 2]);
    expect(ds[1]!.vi).toBe(nay[1]!.vi);
    expect(ghiDsKe([nay[1]!, nay[0]!], nay).map((m) => [m.id, m.vi.thuTu])).toEqual([
      ["ke-mot", 1],
      ["ke-hai", 2],
    ]);
  });

  it("bỏ kệ thì địa chỉ cũ mở sang kệ mở sẵn, lấy lại thì thôi", () => {
    const co = { ...nay[0]!, vi: { ...nay[0]!.vi, slugCu: ["ke-cu"] } };
    const [con] = ghiDsKe([nay[1]!], [co, nay[1]!]);
    expect(con!.vi.slugCu).toEqual(["ke-hai", "ke-cu"]);
    const lai = ghiDsKe([nay[0]!, con!], [con!]);
    expect(lai[1]!.vi.slugCu).toEqual(["ke-cu"]);
  });
});
