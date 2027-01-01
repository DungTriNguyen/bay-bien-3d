import { describe, expect, it } from "vitest";
import { cauHoiSo, docKy, docSo, gomSo } from "@/domain/so-luot";

describe("đọc sổ đếm", () => {
  it("chỉ nhận ba khoảng, mốc thời gian đi qua tham số", () => {
    expect([docKy("7"), docKy("90"), docKy("8"), docKy(null), docKy("7;")]).toEqual([7, 90, null, null, null]);
    const { query, params } = cauHoiSo(7, Date.UTC(2027, 0, 8));
    expect(params).toEqual({ tu: "2027-01-01T00:00:00.000Z" });
    expect(query).toContain("timestamp >= $tu");
  });

  it("dòng lạ thì bỏ, số gửi dạng chữ vẫn đọc được", () => {
    const tot = { viec: "xem", trang: "/", kenh: "", luot: "8" };
    expect(docSo([tot, { ...tot, viec: "la" }, null])).toEqual([{ ...tot, luot: 8 }]);
    expect(docSo({ loi: 1 })).toEqual([]);
  });

  it("cộng theo trang và kênh, hai ngôn ngữ tính chung", () => {
    const d = (viec: "xem" | "nhan" | "gui", trang: string, luot: number, kenh = "") => ({ viec, trang, kenh, luot });
    const t = gomSo([
      d("xem", "/", 10),
      d("xem", "/en", 2),
      d("xem", "/mon", 12),
      d("nhan", "/mon", 3),
      d("gui", "/mon", 1, "chep"),
      d("gui", "/en/mon", 2, "zalo"),
      d("gui", "/", 1, "zalo"),
    ]);
    expect(t).toMatchObject({ xem: 24, xemAnh: 2, nhan: 3, gui: 4 });
    expect(t.trang).toEqual([
      { duong: "/mon", xem: 12, nhan: 3 },
      { duong: "/", xem: 12, nhan: 0 },
    ]);
    expect(t.kenh).toEqual([
      { kenh: "zalo", luot: 3 },
      { kenh: "chep", luot: 1 },
    ]);
  });
});
