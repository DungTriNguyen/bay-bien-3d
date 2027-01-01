import { describe, expect, it } from "vitest";
import { ghepBanDich } from "@/domain/ban-dich";
import { laChuViet } from "@/domain/ngon-ngu";
import { TEN_KIEU } from "@/domain/tin-nhan";
import { chuVi } from "@/shared/config/chu-giao-dien";
import { chuEn } from "@/shared/config/chu-giao-dien.en";
import { chuTrangEn } from "@/shared/config/chu-trang.en";
import { chuTrangTin, DS_TRANG } from "@/shared/config/trang-thong-tin";
import { cacChu } from "../mau/cac-chu";

describe("ghép bản dịch", () => {
  const goc = [
    { slug: "hop", ten: "Hộp đựng đồ", gia: 5, moTa: ["Một câu đã dịch", "Hai câu đã dịch"], khac: { goiY: "Nhà Ổi" } },
  ];
  const ghep = (dich: Record<string, unknown>) => ghepBanDich("món", goc, dich, "slug");
  it("chỉ thay phần chữ, giá giữ theo bản gốc", () => {
    expect(ghep({ hop: { ten: "Box", moTa: ["One", "Two"] } })).toEqual([
      { slug: "hop", ten: "Box", gia: 5, moTa: ["One", "Two"], khac: { goiY: "Nhà Ổi" } },
    ]);
  });
  it("thiếu câu, lệch số mục, thừa trường hoặc thừa món thì dừng", () => {
    expect(() => ghep({ hop: { ten: "Box" } })).toThrow(/Thiếu bản tiếng Anh.*moTa\[1\]/);
    expect(() => ghep({})).toThrow(/món hop\.ten/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One"] } })).toThrow(/lệch/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One", "Two"], mau: "Red" } })).toThrow(/thừa/);
    expect(() => ghep({ hop: { ten: "Box", moTa: ["One", "Two"] }, la: {} })).toThrow(/không còn trong bản gốc: la/);
  });
});

describe("chữ giao diện tiếng Anh", () => {
  it("không sót tiếng Việt, trừ tên nút đổi sang tiếng Việt", () => {
    const tin = Object.fromEntries(DS_TRANG.map((t) => [t, chuTrangTin(t, "en")]));
    for (const x of [chuEn, chuTrangEn, tin])
      expect(cacChu(x, /doiNgonNgu/).filter(([, c]) => laChuViet(c))).toEqual([]);
  });
  it("tên kiểu khắc trong lời nhắn giống tên trên trang", () => {
    for (const k of ["chim", "noi"] as const) {
      expect(chuVi.kieuKhac[k].ten).toBe(TEN_KIEU.vi[k]);
      expect(chuEn.kieuKhac[k].ten).toBe(TEN_KIEU.en[k]);
    }
  });
});
