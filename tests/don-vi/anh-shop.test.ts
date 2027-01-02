import { describe, expect, it } from "vitest";
import {
  cacCo,
  chamMep,
  daTachNen,
  duongAnhShop,
  khungSat,
  laAnhShop,
  maAnhShop,
  mauTrungBinh,
  tenAnhShop,
  thuVua,
  timAnhKe,
} from "@/domain/anh-shop";
import { docGoi } from "@/domain/quan-tri";

const ts = (ma: string) => ({ ma, rong: 10, cao: 10, co: [10], nen: "#ffffff" });

/** Ảnh trong suốt, tô đặc các ô từ (x0, y0) tới (x1, y1). */
function ve(rong: number, cao: number, ...o: [number, number, number, number][]) {
  const data = new Uint8ClampedArray(rong * cao * 4);
  for (const [x0, y0, x1, y1] of o)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) data.set([200, 100, 50, 255], (y * rong + x) * 4);
  return { data, rong, cao };
}

describe("ảnh tải lên", () => {
  it("làm các cỡ nhỏ hơn ảnh và cỡ của chính ảnh, ảnh trên kệ dùng bậc riêng", () => {
    expect(cacCo("chau-1", 1500)).toEqual([360, 540, 800, 1200, 1500]);
    expect(cacCo("chau-1", 4000)).toEqual([360, 540, 800, 1200, 1800, 2600]);
    expect(cacCo("chau-1", 300)).toEqual([300]);
    expect(cacCo("ke-chau-kem", 540)).toEqual([96, 160, 240, 360, 540]);
  });

  it("tên và chỗ cất trên GitHub đúng kiểu mà máy chủ cho ghi", () => {
    const ma = maAnhShop(new Uint8Array([0x0a, 0xbc, 0x12, 0xff, 9]).buffer);
    expect(ma).toBe("s0abc12ff");
    expect(laAnhShop(ma)).toBe(true);
    expect(laAnhShop("c5bc2a65")).toBe(false);
    const [anh, ke] = [tenAnhShop("chau-mau", ma), tenAnhShop("chau-mau", ma, "xam-da")];
    expect([anh, ke]).toEqual(["chau-mau-0abc", "ke-chau-mau-xam-da-0abc"]);
    expect(duongAnhShop(anh, ma)).toBe("anh-shop/chau-mau-0abc.s0abc12ff.jpg");
    const A = "a".repeat(40);
    for (const t of [anh, ke]) {
      const tree = [{ path: duongAnhShop(t, ma), mode: "100644", type: "blob", sha: A }];
      expect(docGoi("POST", "git/trees", new URLSearchParams(), JSON.stringify({ base_tree: A, tree }))).not.toBeNull();
    }
  });

  it("tìm hình trên kệ của đúng màu, lấy bản thay sau cùng", () => {
    const anh = {
      "ke-chau-xam": ts("c5bc2a65"),
      "ke-chau-xam-da": ts("aaaaaaaa"),
      "ke-chau-xam-11aa": ts("s11aa0000"),
      "ke-chau-xam-da-22bb": ts("s22bb0000"),
      "ke-chau-xam-33cc": ts("s33cc0000"),
    };
    expect(timAnhKe(anh, "chau", "xam")).toBe("ke-chau-xam-33cc");
    expect(timAnhKe(anh, "chau", "xam-da")).toBe("ke-chau-xam-da-22bb");
    expect(timAnhKe({ "ke-chau-xam": ts("c5bc2a65") }, "chau", "xam")).toBe("ke-chau-xam");
    expect(timAnhKe(anh, "chau", "kem")).toBeUndefined();
  });

  it("thu vừa khung mà không phóng to", () => {
    expect(thuVua({ rong: 4000, cao: 3000 }, { rong: 2000, cao: 2000 })).toEqual({ rong: 2000, cao: 1500 });
    expect(thuVua({ rong: 300, cao: 200 }, { rong: 540, cao: 1100 })).toEqual({ rong: 300, cao: 200 });
  });
});

describe("ảnh tách nền", () => {
  it("biết ảnh đã trong nền hay chưa", () => {
    expect(daTachNen(ve(100, 100, [20, 20, 80, 80]))).toBe(true);
    expect(daTachNen(ve(100, 100, [0, 0, 99, 99]))).toBe(false);
  });

  it("cắt sát món, bỏ qua hạt lẻ còn sót", () => {
    const k = khungSat(ve(600, 600, [100, 200, 399, 499], [5, 5, 5, 5]))!;
    expect(k).toEqual({ x: 100, y: 200, rong: 300, cao: 300 });
    expect(chamMep(k, { rong: 600, cao: 600 })).toBe(false);
    expect(chamMep(khungSat(ve(100, 100, [20, 50, 70, 99]))!, { rong: 100, cao: 100 })).toBe(true);
    expect(khungSat(ve(50, 50))).toBeNull();
  });

  it("lấy màu của phần có hình", () => {
    expect(mauTrungBinh(ve(10, 10, [2, 2, 5, 5]))).toBe("#c86432");
    expect(mauTrungBinh(ve(2, 2))).toBe("#000000");
  });
});
