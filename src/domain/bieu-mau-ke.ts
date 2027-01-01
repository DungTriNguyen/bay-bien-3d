import type { KeTho } from "./bieu-mau-mon";
import { datO, doiCho, xetMuc, type DsLoiMuc, type Muc, type Tho } from "./bieu-mau-muc";
import { docKe, TANG, taoTu, type Tang, type Tuong } from "./ke";
import { keBaySanSchema, type MonTu } from "./ke-bay-san";

/** Luật riêng của màn sửa kệ bày sẵn. Phần chung cho mọi danh sách mục ở bieu-mau-muc.ts. */
export type KeDich = Pick<KeTho, "ten" | "tieuDe" | "cauTa" | "moDau" | "cachBay" | "seo">;
export type MucKe = Muc<KeTho, KeDich>;
export type MonDung = KeTho["mon"][number];

/** Kệ mới, chưa điền gì. Các trường xếp đúng thứ tự trong tệp. */
export function keTrong(slug: string, ten: string, homNay: string): MucKe {
  const chu = () => ({
    tieuDe: "",
    cauTa: "",
    moDau: [],
    cachBay: [
      { de: "", ta: "" },
      { de: "", ta: "" },
    ],
  });
  const seo = { tieuDe: "", moTa: "" };
  return {
    id: slug,
    vi: { slug, ten, ...chu(), tuong: "hong", mon: [], thuTu: 0, seo, capNhat: homNay },
    en: { ten: "", ...chu(), seo },
  };
}

/** Mỗi tầng một danh sách, trái sang phải, kèm chỗ của món trong tệp. */
export const theoTang = (mon: readonly MonDung[]): { tang: Tang; ds: { mon: MonDung; i: number }[] }[] =>
  TANG.map((tang) => ({ tang, ds: mon.map((m, i) => ({ mon: m, i })).filter((x) => x.mon.tang === tang) }));

/** Đổi thứ tự hay số món thì chỗ đứng cũ không còn đúng, cả kệ dàn đều lại. */
const danLai = (ds: readonly MonDung[]): MonDung[] =>
  [...ds].sort((a, b) => a.tang - b.tang).map(({ slug, mau, tang }) => ({ slug, mau, tang }));

export const themMonKe = (ds: readonly MonDung[], m: Pick<MonTu, "slug" | "mau">, tang: Tang): MonDung[] =>
  danLai([...ds, { slug: m.slug, mau: m.mau[0]!.id, tang }]);
export const boMonKe = (ds: readonly MonDung[], i: number): MonDung[] => danLai(ds.filter((_, j) => j !== i));
export const sangTangKia = (ds: readonly MonDung[], i: number): MonDung[] =>
  danLai([...ds.filter((_, j) => j !== i), { ...ds[i]!, tang: ds[i]!.tang ? 0 : 1 }]);
/** buoc: -1 là sang trái, 1 là sang phải, trong cùng tầng. */
export function dichMon(ds: readonly MonDung[], i: number, buoc: -1 | 1): MonDung[] {
  const cung = theoTang(ds)[ds[i]!.tang]!.ds.map((x) => x.i);
  const j = cung[cung.indexOf(i) + buoc];
  return j === undefined ? [...ds] : danLai(doiCho(ds, i, j));
}
/** Đổi món khác mà giữ chỗ đứng. Món mới không có màu đó thì lấy màu đầu. */
export const thayMon = (ds: readonly MonDung[], i: number, m: Pick<MonTu, "slug" | "mau">): MonDung[] =>
  ds.map((x, j) =>
    j === i ? { ...x, slug: m.slug, mau: m.mau.some((c) => c.id === x.mau) ? x.mau : m.mau[0]!.id } : x,
  );

/** Lấy tường, món, màu và chỗ đứng từ link kệ do web tạo. bo: số món nay không bày được nữa. null: không phải link kệ. */
export function tuLinkKe(chu: string, tu: readonly MonTu[]): { tuong: Tuong; mon: MonDung[]; bo: number } | null {
  const doc = docKe(/[?&]k=([^&#\s]+)/.exec(chu)?.[1], taoTu(tu));
  if (!doc || (!doc.ke.mon.length && !doc.biBo.length)) return null;
  const mon = doc.ke.mon.map(({ ma, mau, tang, x }) => ({ slug: tu.find((m) => m.ma === ma)!.slug, mau, tang, x }));
  return { tuong: doc.ke.tuong, mon, bo: doc.biBo.filter((b) => b.vi !== "het-khac").length };
}

/** Kiểm một kệ. Món trên kệ phải đang nhận đặt và có hình của màu đó. */
export function xetKe(ke: Muc, tu: readonly MonTu[]): DsLoiMuc {
  const loi = xetMuc(keBaySanSchema, ke);
  for (const [i, x] of (ke as MucKe).vi.mon.entries())
    if (!tu.some((m) => m.slug === x.slug && m.mau.some((c) => c.id === x.mau))) loi[`vi:mon.${i}`] = { loai: "sai" };
  return loi;
}

/** Chỉ một kệ được mở sẵn. Đặt kệ này thì kệ đang mở sẵn thôi. */
export const datMacDinh = (ds: readonly Muc[], id: string): Muc[] =>
  ds.map((m) => {
    const co = m.id === id;
    return co === Boolean(m.vi.macDinh) ? m : { ...m, vi: datCo(m.vi, "macDinh", co) };
  });

/** Bật tắt một trường có hoặc không. Trường chưa có thì đứng ngay trước thuTu, như trong tệp. */
export function datCo(vi: Tho, truong: string, co: boolean): Tho {
  if (truong in vi || !co) return datO(vi, truong, co || undefined);
  return Object.fromEntries(
    Object.entries(vi).flatMap(
      ([k, x]) =>
        (k === "thuTu"
          ? [
              [truong, true],
              [k, x],
            ]
          : [[k, x]]) as [string, unknown][],
    ),
  );
}

/**
 * Chỉnh cả danh sách trước khi ghi: thứ tự theo chỗ đang đứng, và địa chỉ của kệ đã bỏ thì chuyển hướng
 * sang kệ mở sẵn, vì khách và Google có thể còn giữ link. Kệ được lấy lại thì thôi chuyển hướng.
 */
export function ghiDsKe(ds: readonly Muc[], nay: readonly Muc[]): Muc[] {
  const cuaKe = (m: Muc) => [m.id, ...((m.vi.slugCu as string[] | undefined) ?? [])];
  const dang = new Set(ds.map((m) => m.id));
  const con = new Set(ds.flatMap(cuaKe));
  const mat = nay.flatMap(cuaKe).filter((s) => !con.has(s));
  return ds.map((m, i) => {
    const cu = (m.vi.slugCu as string[] | undefined) ?? [];
    const moi = [...cu.filter((s) => !dang.has(s)), ...(m.vi.macDinh ? mat : [])];
    const vi = m.vi.thuTu === i + 1 ? m.vi : { ...m.vi, thuTu: i + 1 };
    return {
      ...m,
      vi: moi.length === cu.length && !mat.length ? vi : datO(vi, "slugCu", moi.length ? moi : undefined),
    };
  });
}
