import type { z } from "zod";
import type { keBaySanSchema } from "./ke-bay-san";
import { monSchema, type dipSchema } from "./mon";
import { laChuViet } from "./ngon-ngu";

/**
 * Biểu mẫu sửa món ở trang quản trị. Ô nào cũng là chữ, đúng như chủ shop đang gõ.
 * Làm việc trên dữ liệu đúng như trong tệp, không qua phần điền mặc định, để lịch sử chỉ hiện chỗ đã sửa.
 */
export type MonTho = z.input<typeof monSchema>;
export type DipTho = z.input<typeof dipSchema>;
export type KeTho = z.input<typeof keBaySanSchema>;

/** Các ô chữ, ô nào cũng có bản tiếng Anh. */
export const O_CHU = [
  "ten",
  "cauTa",
  "moTa",
  "deLamGi",
  "cachLam",
  "luuY",
  "khongKem",
  "nhua",
  "seoTieuDe",
  "seoMoTa",
] as const;
export type OChu = (typeof O_CHU)[number];
const SO_DO = ["ngangMm", "sauMm", "caoMm"] as const;
/** mau, dip: các mã cách nhau bằng dấu cách. giaTu: "1" là giá đổi theo cỡ. */
const O_BAN = ["trangThai", "gia", "giaTu", "mau", "dip", "ngayTu", "ngayDen", ...SO_DO] as const;
export type OMon = OChu | `en.${OChu}` | (typeof O_BAN)[number];
export const O_MON: readonly OMon[] = [...O_BAN, ...O_CHU, ...O_CHU.map((o) => `en.${o}` as const)];
export type GiaTriMon = Record<OMon, string>;

/** Một mục trong content/en/mon.json. */
export type MonDich = Pick<MonTho, "ten" | "cauTa" | "moTa" | "deLamGi" | "cachLam" | "luuY" | "nhua" | "khongKem"> & {
  seo: MonTho["seo"];
  anh: { ta: string }[];
};
export type CapMon = { mon: MonTho; en: MonDich };

const gon = (x: string) => x.trim().replace(/\s+/g, " ");
const cacDong = (x: string) => x.split("\n").map(gon).filter(Boolean);
const cacMa = (x: string) => x.split(" ").filter(Boolean);

/** Ô gồm nhiều đoạn hoặc nhiều ý: gõ mỗi dòng một cái, lúc hiện thì cách ra một dòng cho dễ phân biệt. */
const laNhieu = (o: OChu): o is "moTa" | "luuY" => o === "moTa" || o === "luuY";
const noiDong = (ds: readonly string[]) => ds.join("\n\n");
const SEO = { seoTieuDe: "tieuDe", seoMoTa: "moTa" } as const;
const laSeo = (o: OChu): o is keyof typeof SEO => o in SEO;

function docChu(x: MonTho | MonDich, o: OChu): string {
  if (laNhieu(o)) return noiDong(x[o]);
  if (laSeo(o)) return x.seo[SEO[o]];
  return x[o] ?? "";
}

/** Đặt một trường. Trường chưa có thì chèn ngay trước trường truoc, để tệp giữ một thứ tự. Trống là bỏ trường. */
function dat<T extends object>(x: T, khoa: string, gt: unknown, truoc = ""): T {
  if (khoa in x || gt === undefined)
    return Object.fromEntries(Object.entries({ ...x, [khoa]: gt }).filter(([, y]) => y !== undefined)) as T;
  const ds = Object.entries(x);
  const i = ds.findIndex(([k]) => k === truoc);
  ds.splice(i < 0 ? ds.length : i, 0, [khoa, gt]);
  return Object.fromEntries(ds) as T;
}

function ghiChu<T extends MonTho | MonDich>(x: T, o: OChu, gt: string): T {
  if (laNhieu(o)) return { ...x, [o]: cacDong(gt) };
  if (laSeo(o)) return { ...x, seo: { ...x.seo, [SEO[o]]: gt } };
  return dat(x, o, o === "khongKem" && !gt ? undefined : gt, "ke");
}

export function thanhGiaTriMon({ mon, en }: CapMon): GiaTriMon {
  return {
    ...(Object.fromEntries(
      O_CHU.flatMap((o) => [
        [o, docChu(mon, o)],
        [`en.${o}`, docChu(en, o)],
      ]),
    ) as Record<OChu | `en.${OChu}`, string>),
    trangThai: mon.trangThai,
    gia: String(mon.gia),
    giaTu: mon.giaTu ? "1" : "",
    mau: mon.mau.join(" "),
    dip: mon.dip.join(" "),
    ngayTu: String(mon.soNgay[0]),
    ngayDen: String(mon.soNgay[1]),
    ngangMm: String(mon.soDo.ngangMm),
    sauMm: String(mon.soDo.sauMm),
    caoMm: String(mon.soDo.caoMm),
  };
}

/** "129.000đ", "129,000" và "129k" đều là 129000. Không hiểu thì giữ nguyên chữ đang gõ để báo sai. */
function chuanGia(x: string): string {
  const so = x.toLowerCase().replace(/[\s.,đ]/g, "");
  if (/^\d+k$/.test(so)) return String(Number(so.slice(0, -1)) * 1000);
  return /^\d+$/.test(so) ? String(Number(so)) : gon(x);
}

export function chuanGiaTriMon(o: OMon, nhap: string): string {
  const chu = o.replace("en.", "") as OChu;
  if (laNhieu(chu)) return noiDong(cacDong(nhap));
  return o === "gia" ? chuanGia(nhap) : gon(nhap);
}

/** Các ô khác với bản đang có trên web. */
export const oDaSuaMon = (goc: GiaTriMon, sua: Partial<GiaTriMon>): OMon[] =>
  O_MON.filter((o) => sua[o] !== undefined && chuanGiaTriMon(o, sua[o]) !== goc[o]);

/** Ô đã đổi tiếng Việt mà bản tiếng Anh còn như cũ. */
export const chuaDich = (daSua: readonly OMon[]): OChu[] =>
  O_CHU.filter((o) => daSua.includes(o) && !daSua.includes(`en.${o}`));

const so = (x: string) => (/^\d{1,8}$/.test(x) ? Number(x) : Number.NaN);

/**
 * Ghép các ô đã sửa vào dữ liệu. Không đổi gì thì trả về đúng cặp cũ.
 * coAnh: ảnh có trong anh.json chưa, để màu từng bỏ mà bán lại thì vẫn bày lên kệ được.
 */
export function gopMon(cu: CapMon, sua: Partial<GiaTriMon>, coAnh: (tep: string) => boolean, homNay: string): CapMon {
  const doi = oDaSuaMon(thanhGiaTriMon(cu), sua);
  if (!doi.length) return cu;
  const gt = (o: OMon) => chuanGiaTriMon(o, sua[o] ?? "");
  let { mon, en } = cu;
  for (const o of O_CHU) {
    if (doi.includes(o)) mon = ghiChu(mon, o, gt(o));
    if (doi.includes(`en.${o}`)) en = ghiChu(en, o, gt(`en.${o}`));
  }
  if (!mon.khongKem) en = dat(en, "khongKem", undefined);

  if (doi.includes("trangThai")) mon = { ...mon, trangThai: gt("trangThai") as MonTho["trangThai"] };
  if (doi.includes("gia")) mon = { ...mon, gia: so(gt("gia")) };
  if (doi.includes("giaTu")) mon = dat(mon, "giaTu", gt("giaTu") ? true : undefined, "mau");
  if (doi.includes("dip")) mon = { ...mon, dip: cacMa(gt("dip")) };
  if (doi.includes("ngayTu")) mon = { ...mon, soNgay: [so(gt("ngayTu")), mon.soNgay[1]] };
  if (doi.includes("ngayDen")) mon = { ...mon, soNgay: [mon.soNgay[0], so(gt("ngayDen"))] };

  const keCu = mon.ke ?? {};
  if (doi.includes("mau")) {
    const mau = cacMa(gt("mau"));
    const caoAnhMm = Object.values(keCu)[0]?.caoAnhMm ?? mon.soDo.caoMm;
    const ke = mau.flatMap((id) => {
      const tep = `ke-${mon.slug}-${id}`;
      const anh = keCu[id] ?? (coAnh(tep) ? { tep, caoAnhMm } : null);
      return anh ? [[id, anh] as const] : [];
    });
    mon = dat({ ...mon, mau }, "ke", Object.fromEntries(ke), "nhua");
  }
  for (const o of SO_DO) if (doi.includes(o)) mon = { ...mon, soDo: { ...mon.soDo, [o]: so(gt(o)) } };
  // Ảnh trên kệ vẽ theo chiều cao thật, nên đo lại món thì ảnh cao thấp theo.
  const caoMm = mon.soDo.caoMm;
  if (doi.includes("caoMm") && caoMm && mon.ke)
    mon = {
      ...mon,
      ke: Object.fromEntries(
        Object.entries(mon.ke).map(([id, a]) => [
          id,
          { ...a, caoAnhMm: Math.max(caoMm, Math.round((a.caoAnhMm * caoMm) / cu.mon.soDo.caoMm)) },
        ]),
      ),
    };
  return { mon: { ...mon, capNhat: homNay }, en };
}

/** Món rời nhóm thì bỏ khỏi danh sách đứng đầu của nhóm đó. */
export const gopNhom = (dip: readonly DipTho[], mon: readonly MonTho[]): DipTho[] =>
  dip.map((d) => {
    const con = d.monDau?.filter((s) => mon.find((m) => m.slug === s)?.dip.includes(d.slug));
    return con?.length === d.monDau?.length ? d : { ...d, monDau: con };
  });

export type LoiMon =
  | { loai: "sai" | "thieu" | "con-tieng-viet" }
  /** Bản tiếng Anh phải có đúng chừng này đoạn. */
  | { loai: "lech-doan"; can: number }
  /** Các kệ bày sẵn đang cần món này nhận đặt và còn màu đó. */
  | { loai: "ke"; ke: string[] };
export type DsLoiMon = Partial<Record<OMon, LoiMon>>;

/** Ô ứng với chỗ sai trong dữ liệu. Chỗ không có ô thì để phần kiểm chung báo. */
function oCua(duong: readonly PropertyKey[]): OMon[] {
  const [a, b] = duong.map(String);
  if (a === "seo") return [b === "tieuDe" ? "seoTieuDe" : "seoMoTa"];
  if (a === "soDo") return SO_DO.filter((o) => o === b);
  if (a === "soNgay") return b === undefined ? ["ngayTu", "ngayDen"] : [b === "0" ? "ngayTu" : "ngayDen"];
  if (a === "dien") return ["trangThai"];
  return O_MON.filter((o) => o === (a === "ke" ? "mau" : a));
}
const loiTheoLuat = (mon: MonTho): OMon[] => monSchema.safeParse(mon).error?.issues.flatMap((i) => oCua(i.path)) ?? [];

const GIA_IT_NHAT = 1000;

/** Kiểm một món sau khi ghép, bằng đúng luật lúc dựng web. */
export function xetMon({ mon, en }: CapMon, dsKe: readonly KeTho[]): DsLoiMon {
  const loi: DsLoiMon = {};
  for (const o of loiTheoLuat(mon)) loi[o] = { loai: "sai" };
  if (mon.gia < GIA_IT_NHAT) loi.gia = { loai: "sai" };

  const coLuatRieng = new Set<OChu>();
  for (const o of O_CHU) {
    const [viet, anh] = [docChu(mon, o), docChu(en, o)];
    const can = laNhieu(o) ? mon[o].length : 0;
    const sai: LoiMon | null =
      viet && !anh
        ? { loai: "thieu" }
        : laChuViet(anh)
          ? { loai: "con-tieng-viet" }
          : laNhieu(o) && en[o].length !== can
            ? { loai: "lech-doan", can }
            : null;
    if (!sai) continue;
    loi[`en.${o}`] = sai;
    coLuatRieng.add(o);
  }
  const banAnh = O_CHU.reduce((m, o) => ghiChu(m, o, docChu(en, o)), mon);
  for (const o of loiTheoLuat(banAnh) as OChu[])
    if (O_CHU.includes(o) && !coLuatRieng.has(o)) loi[`en.${o}`] = { loai: "sai" };

  const tren = dsKe.flatMap((k) => k.mon.filter((x) => x.slug === mon.slug).map((x) => ({ ten: k.ten, mau: x.mau })));
  const vuong = (ds: typeof tren): LoiMon => ({ loai: "ke", ke: [...new Set(ds.map((x) => x.ten))] });
  const thieuMau = tren.filter((x) => !mon.ke?.[x.mau]);
  if (tren.length && mon.trangThai !== "nhan-dat") loi.trangThai = vuong(tren);
  if (thieuMau.length && !loi.mau) loi.mau = vuong(thieuMau);
  return loi;
}
