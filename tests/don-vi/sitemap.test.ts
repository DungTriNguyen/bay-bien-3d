import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DuLieuTho } from "@/data";
import { dsMon, duLieuMau, monKhac } from "../mau/du-lieu";

/** Món trong bộ giả đang là món mẫu. Đổi thành món thật để xem trang nào được lên Google. */
const thanhThat = (bo: readonly string[]) =>
  dsMon.map((m) =>
    bo.includes(m.slug)
      ? m
      : { ...m, demo: false, ngayInThu: "2027-01-10", anh: [{ ...monKhac.anh[0], loai: "that" }] },
  );
let tho: DuLieuTho;
vi.mock("@/data", async (goc) => {
  const that = await goc<typeof import("@/data")>();
  return { ...that, getKho: () => that.taoKho(tho) };
});
const doc = async () => {
  const ds = await (await import("@/app/sitemap")).default();
  return { ds, duong: ds.map((x) => new URL(x.url).pathname) };
};
const llms = async () => (await (await import("@/app/llms.txt/route")).GET()).text();

beforeEach(() => {
  tho = {
    ...duLieuMau,
    mon: thanhThat([]),
    dieuKhoan: { ...(duLieuMau.dieuKhoan as object), demo: false, capNhat: "2027-02-01" },
  };
});

describe("sitemap", () => {
  it("mỗi trang có đủ hai ngôn ngữ, trỏ qua lại và mặc định là tiếng Việt", async () => {
    const { ds, duong } = await doc();
    const goc = new URL(ds[0]!.url).origin;
    expect(new Set(duong).size).toBe(duong.length);
    for (const d of ["/mon/hop-khac", "/chu-de/nhom-du", "/ke/ke-mot", "/cach-dat", "/chinh-sach/doi-tra"]) {
      const [viet, anh] = [`${goc}${d}`, `${goc}/en${d}`];
      for (const u of [viet, anh])
        expect(ds.find((x) => x.url === u)?.alternates?.languages, d).toEqual({
          vi: viet,
          en: anh,
          "x-default": viet,
        });
    }
    expect(duong.filter((d) => /^\/en(\/|$)/.test(d)).length).toBe(duong.length / 2);
  });
  it("còn món mẫu trên kệ thì kệ chưa lên, còn điều khoản nháp thì trang cam kết chưa lên", async () => {
    tho = { ...duLieuMau, mon: thanhThat(["binh-mau"]) };
    const { duong } = await doc();
    expect(duong).toContain("/mon/hop-khac");
    expect(duong).toContain("/lam-rieng");
    for (const d of ["/mon/binh-mau", "/ke/ke-mot", "/ke/ke-hai", "/chu-de/nhom-du", "/cach-dat"])
      expect(duong).not.toContain(d);
  });
  it("đổi con số cam kết thì trang có nêu số đó báo ngày mới, trang khác giữ nguyên", async () => {
    const { ds } = await doc();
    const ngay = (d: string) => ds.find((x) => new URL(x.url).pathname === d)?.lastModified;
    for (const d of ["/", "/mon/hop-khac", "/chinh-sach/doi-tra", "/hoi-dap"]) expect(ngay(d), d).toBe("2027-02-01");
    for (const d of ["/mon", "/ke/ke-mot", "/lien-he"]) expect(ngay(d), d).not.toBe("2027-02-01");
  });
  it("toàn món mẫu thì trống", async () => {
    tho = duLieuMau;
    expect((await doc()).ds).toEqual([]);
  });
});

describe("llms.txt", () => {
  it("kể kệ và món thật, không kể món mẫu", async () => {
    const du = await llms();
    expect(du).toMatch(/## Kệ bày sẵn\n\n- \[Kệ hai\]\(\S+\/ke\/ke-hai\): 4 món, 520\.000đ/);
    expect(du).toContain("/mon/chau-mau");
    tho = duLieuMau;
    expect(await llms()).not.toMatch(/\/(ke|mon)\//);
  });
});
