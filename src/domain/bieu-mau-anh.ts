import type { AnhMon, GiayPhep, ThietKe } from "./mon";

/** Các ô gồm nhiều phần trong biểu mẫu món: ảnh, hình trên kệ, mẫu gốc. Cất thành chữ để nhớ và so như ô thường. */
export type AnhNhap = { tep: string; ta: string; en: string; loai: AnhMon["loai"]; viTri?: string };
/** Theo màu nhựa. cao: cả hình cao bao nhiêu mm, để trống là bằng chiều cao món. */
export type HinhNhap = Record<string, { tep: string; cao: string }>;

const gon = (x: string) => x.trim().replace(/\s+/g, " ");

function doc<T>(chu: string, trong: T): T {
  try {
    return (JSON.parse(chu) as T | null) ?? trong;
  } catch {
    return trong;
  }
}

export const docAnh = (chu: string): AnhNhap[] => doc<AnhNhap[]>(chu, []);
export const ghiAnh = (ds: readonly AnhNhap[]): string =>
  ds.length ? JSON.stringify(ds.map(({ tep, ta, en, loai, viTri }) => ({ tep, ta, en, loai, viTri }))) : "";
export const chuanAnh = (chu: string): string =>
  ghiAnh(docAnh(chu).map((a) => ({ ...a, ta: gon(a.ta), en: gon(a.en) })));

export const docHinh = (chu: string): HinhNhap => doc<HinhNhap>(chu, {});
export const ghiHinh = (x: HinhNhap): string => {
  const ds = Object.entries(x).map(([mau, { tep, cao }]) => [mau, { tep, cao }] as const);
  return ds.length ? JSON.stringify(Object.fromEntries(ds)) : "";
};
export const chuanHinh = (chu: string): string =>
  ghiHinh(Object.fromEntries(Object.entries(docHinh(chu)).map(([mau, a]) => [mau, { ...a, cao: gon(a.cao) }])));

/** Mỗi dòng một mẫu: tên | tác giả | link | giấy phép. */
type Goc = Omit<ThietKe, "goc">;
export const ghiGoc = (ds: readonly Goc[] = []): string =>
  ds.map((g) => [g.ten, g.tacGia, g.link, g.giayPhep].join(" | ")).join("\n");
export const docGoc = (chu: string): Goc[] =>
  chu
    .split("\n")
    .filter((d) => d.trim())
    .map((d) => {
      const [ten = "", tacGia = "", link = "", giayPhep = ""] = d.split("|").map(gon);
      return { ten, tacGia, link, giayPhep: giayPhep as GiayPhep };
    });
