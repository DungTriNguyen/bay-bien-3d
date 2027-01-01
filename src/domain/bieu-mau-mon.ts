import type { z } from "zod";
import type { keBaySanSchema } from "./ke-bay-san";
import { chuanAnh, chuanHinh, docAnh, docGoc, docHinh, ghiAnh, ghiGoc, ghiHinh } from "./bieu-mau-anh";
import { conThieu, monSchema, type dipSchema, type GiayPhep } from "./mon";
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
/** quyen: quyền dùng mẫu in. Các ô tk ghi công người vẽ mẫu, tkGoc là những mẫu mà tác giả đã dựa vào. */
const O_THIET_KE = ["quyen", "tkTen", "tkTacGia", "tkLink", "tkGiayPhep", "tkGoc"] as const;
/** mau, dip: các mã cách nhau bằng dấu cách. giaTu, dien: "1" là có. anh, ke: xem bieu-mau-anh.ts. */
const O_BAN = [
  "trangThai",
  "gia",
  "giaTu",
  "ngayTu",
  "ngayDen",
  "anh",
  "mau",
  "ke",
  "dip",
  ...SO_DO,
  "ngayInThu",
  "dien",
  "ketLuan",
  ...O_THIET_KE,
] as const;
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
    gia: chuSo(mon.gia),
    giaTu: mon.giaTu ? "1" : "",
    mau: mon.mau.join(" "),
    dip: mon.dip.join(" "),
    ngayTu: chuSo(mon.soNgay[0]),
    ngayDen: chuSo(mon.soNgay[1]),
    ngangMm: chuSo(mon.soDo.ngangMm),
    sauMm: chuSo(mon.soDo.sauMm),
    caoMm: chuSo(mon.soDo.caoMm),
    anh: ghiAnh(mon.anh.map(({ tep, ta, loai, viTri }, i) => ({ tep, ta, en: en.anh[i]?.ta ?? "", loai, viTri }))),
    ke: ghiHinh(
      Object.fromEntries(
        Object.entries(mon.ke ?? {}).map(([mau, { tep, caoAnhMm }]) => [
          mau,
          { tep, cao: caoAnhMm === mon.soDo.caoMm ? "" : chuSo(caoAnhMm) },
        ]),
      ),
    ),
    ngayInThu: mon.ngayInThu ?? "",
    dien: mon.dien ? "1" : "",
    ketLuan: mon.dien?.ketLuan ?? "",
    quyen: mon.quyenThietKe,
    tkTen: mon.thietKe?.ten ?? "",
    tkTacGia: mon.thietKe?.tacGia ?? "",
    tkLink: mon.thietKe?.link ?? "",
    tkGiayPhep: mon.thietKe?.giayPhep ?? "",
    tkGoc: ghiGoc(mon.thietKe?.goc),
  };
}
/** Món mới tạo chưa có số nào, ô phải trống chứ không phải số 0. */
const chuSo = (n: number) => (n ? String(n) : "");

/** Món mới, chưa điền gì. Các trường xếp đúng thứ tự trong tệp. */
export function monTrong(slug: string, ma: string, homNay: string): CapMon {
  const chu = { ten: "", cauTa: "", moTa: [], deLamGi: "", cachLam: "", luuY: [], seo: { tieuDe: "", moTa: "" } };
  return {
    mon: {
      slug,
      ma,
      ...chu,
      capNhat: homNay,
      dip: [],
      trangThai: "sap-co",
      gia: 0,
      mau: [],
      soDo: { ngangMm: 0, sauMm: 0, caoMm: 0 },
      ke: {},
      nhua: "",
      soNgay: [0, 0],
      anh: [],
      quyenThietKe: "tu-ve",
      demo: true,
    },
    en: { ...chu, nhua: "", anh: [] },
  };
}

/** Mã kế tiếp sau mã lớn nhất từng có, không lấp chỗ trống (ADR-005). */
export const maKeTiep = (dsMa: readonly string[]): string =>
  `P4-${String(Math.max(0, ...dsMa.map((m) => Number(m.slice(3)))) + 1).padStart(2, "0")}`;

/** Địa chỉ trang từ tên món: bỏ dấu, nối bằng gạch. */
export const thanhSlug = (ten: string): string =>
  ten
    .toLowerCase()
    .replaceAll("đ", "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** "129.000đ", "129,000" và "129k" đều là 129000. Không hiểu thì giữ nguyên chữ đang gõ để báo sai. */
function chuanGia(x: string): string {
  const so = x.toLowerCase().replace(/[\s.,đ]/g, "");
  if (/^\d+k$/.test(so)) return String(Number(so.slice(0, -1)) * 1000);
  return /^\d+$/.test(so) ? String(Number(so)) : gon(x);
}

export function chuanGiaTriMon(o: OMon, nhap: string): string {
  const chu = o.replace("en.", "") as OChu;
  if (laNhieu(chu)) return noiDong(cacDong(nhap));
  if (o === "anh") return chuanAnh(nhap);
  if (o === "ke") return chuanHinh(nhap);
  if (o === "tkGoc") return ghiGoc(docGoc(nhap));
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
 * timHinh: ảnh trên kệ đã có của một màu, để màu từng bỏ mà bán lại thì vẫn bày lên kệ được.
 */
export function gopMon(
  cu: CapMon,
  sua: Partial<GiaTriMon>,
  timHinh: (mau: string) => string | undefined,
  homNay: string,
): CapMon {
  const goc = thanhGiaTriMon(cu);
  const doi = oDaSuaMon(goc, sua);
  if (!doi.length) return cu;
  const gt = (o: OMon) => chuanGiaTriMon(o, sua[o] ?? goc[o]);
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

  for (const o of SO_DO) if (doi.includes(o)) mon = { ...mon, soDo: { ...mon.soDo, [o]: so(gt(o)) } };
  if (doi.includes("mau")) mon = { ...mon, mau: cacMa(gt("mau")) };
  if (doi.some((o) => o === "mau" || o === "ke" || o === "caoMm")) {
    const ke = gopHinh(cu.mon, mon, docHinh(gt("ke")), timHinh);
    if (mon.ke || Object.keys(ke).length) mon = dat(mon, "ke", ke, "nhua");
  }
  if (doi.includes("anh")) {
    const ds = docAnh(gt("anh"));
    mon = { ...mon, anh: ds.map(({ tep, ta, loai, viTri }) => ({ tep, ta, loai, ...(viTri && { viTri }) })) };
    en = { ...en, anh: ds.map((a) => ({ ta: a.en })) };
  }

  if (doi.includes("ngayInThu")) mon = dat(mon, "ngayInThu", gt("ngayInThu") || undefined, "demo");
  if (doi.includes("dien") || doi.includes("ketLuan")) {
    const ketLuan = gt("ketLuan");
    mon = dat(mon, "dien", gt("dien") ? { ...(ketLuan && { ketLuan }) } : undefined, "demo");
  }
  if (O_THIET_KE.some((o) => doi.includes(o))) {
    const quyenThietKe = gt("quyen") as MonTho["quyenThietKe"];
    const goc = docGoc(gt("tkGoc"));
    const thietKe = {
      ten: gt("tkTen"),
      tacGia: gt("tkTacGia"),
      link: gt("tkLink"),
      giayPhep: gt("tkGiayPhep") as GiayPhep,
      ...(goc.length && { goc }),
    };
    mon = dat({ ...mon, quyenThietKe }, "thietKe", quyenThietKe === "tu-ve" ? undefined : thietKe, "demo");
  }
  mon = dat(mon, "demo", conThieu(mon).length ? true : undefined);
  return { mon: { ...mon, capNhat: homNay }, en };
}

/** Hình trên kệ của từng màu đang bán. Hình vẽ theo chiều cao thật, nên đo lại món thì hình cao thấp theo. */
function gopHinh(
  cu: MonTho,
  moi: MonTho,
  nhap: ReturnType<typeof docHinh>,
  timHinh: (mau: string) => string | undefined,
): NonNullable<MonTho["ke"]> {
  const caoMm = moi.soDo.caoMm;
  const theoTiLe = (cao: number) => Math.max(caoMm, Math.round((cao * caoMm) / cu.soDo.caoMm));
  const quen = Object.values(cu.ke ?? {})[0]?.caoAnhMm;
  return Object.fromEntries(
    moi.mau.flatMap((id) => {
      const [a, truoc] = [nhap[id], cu.ke?.[id]];
      if (a) {
        const chuaDong = truoc?.tep === a.tep && a.cao === String(truoc.caoAnhMm);
        return [[id, { tep: a.tep, caoAnhMm: !a.cao ? caoMm : chuaDong ? theoTiLe(truoc.caoAnhMm) : so(a.cao) }]];
      }
      const tep = timHinh(id);
      return tep ? [[id, { tep, caoAnhMm: quen ? theoTiLe(quen) : caoMm }]] : [];
    }),
  );
}

/** Món rời nhóm thì bỏ khỏi danh sách đứng đầu của nhóm đó. */
export const gopNhom = (dip: readonly DipTho[], mon: readonly MonTho[]): DipTho[] =>
  dip.map((d) => {
    const con = d.monDau?.filter((s) => mon.find((m) => m.slug === s)?.dip.includes(d.slug));
    return con?.length === d.monDau?.length ? d : { ...d, monDau: con };
  });

export type LoiMon =
  | { loai: "sai" | "thieu" | "con-tieng-viet" }
  /** Ảnh thứ mấy sai chỗ nào. mat: ảnh chưa đưa lên mà không còn trong máy. */
  | { loai: "anh"; thu: number; ly: "ta" | "en" | "con-tieng-viet" | "khong-quyen" | "mat" }
  /** Hình trên kệ của màu này không còn trong máy. */
  | { loai: "mat-hinh"; mau: string }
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
  if (a === "dien") return [b === "ketLuan" ? "ketLuan" : "trangThai"];
  if (a === "thietKe") return O_THIET_KE.filter((o) => o.toLowerCase() === `tk${b}`.toLowerCase());
  return O_MON.filter((o) => o === a);
}
const loiTheoLuat = (mon: MonTho): OMon[] => monSchema.safeParse(mon).error?.issues.flatMap((i) => oCua(i.path)) ?? [];

const GIA_IT_NHAT = 1000;

const TA_ANH_NGAN = 12;
function xetAnh({ mon, en }: CapMon, conAnh: (tep: string) => boolean): LoiMon | undefined {
  for (const [i, { tep, ta, loai }] of mon.anh.entries()) {
    const anh = en.anh[i]?.ta ?? "";
    const ly = !conAnh(tep)
      ? "mat"
      : ta.length < TA_ANH_NGAN
        ? "ta"
        : laChuViet(anh)
          ? "con-tieng-viet"
          : anh.length < TA_ANH_NGAN
            ? "en"
            : loai === "tac-gia" && !mon.thietKe
              ? "khong-quyen"
              : null;
    if (ly) return { loai: "anh", thu: i + 1, ly };
  }
  return mon.anh.length ? undefined : { loai: "sai" };
}

/** Kiểm một món sau khi ghép, bằng đúng luật lúc dựng web. conAnh: ảnh đã có trên web hoặc đang chờ trong máy. */
export function xetMon(
  { mon, en }: CapMon,
  dsKe: readonly KeTho[],
  conAnh: (tep: string) => boolean = () => true,
): DsLoiMon {
  const loi: DsLoiMon = {};
  for (const o of loiTheoLuat(mon)) loi[o] = { loai: "sai" };
  if (mon.gia < GIA_IT_NHAT) loi.gia = { loai: "sai" };
  const sai = xetAnh({ mon, en }, conAnh);
  if (sai) loi.anh = sai;
  // Hình không ghi chiều cao thì lấy theo món, nên chiều cao món sai thì chỉ báo một chỗ.
  if (loi.caoMm) delete loi.ke;
  const mat = Object.entries(mon.ke ?? {}).find(([, a]) => !conAnh(a.tep));
  if (mat) loi.ke = { loai: "mat-hinh", mau: mat[0] };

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
