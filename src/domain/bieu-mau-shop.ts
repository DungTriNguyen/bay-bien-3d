import { dieuKhoanSchema, type DieuKhoan } from "./dieu-khoan";
import { chuanLink, KENH, type Kenh } from "./kenh";
import { MUC_NGUOI_BAN, shopSchema, type ThongTinShop } from "./shop";

/** Biểu mẫu thông tin shop ở trang quản trị. Ô nào cũng là chữ, đúng như chủ shop đang gõ. */
export const TRUONG_SO = ["datCocPhanTram", "suaHinhLan", "baoLoiNgay", "giaoTu", "giaoDen"] as const;
export const TRUONG = [...KENH, ...MUC_NGUOI_BAN, ...TRUONG_SO, "daChot"] as const;
export type Truong = (typeof TRUONG)[number];
/** daChot: "1" là đã chốt các con số cam kết, trống là còn nháp. */
export type GiaTri = Record<Truong, string>;
export type NoiDungShop = { shop: ThongTinShop; dieuKhoan: DieuKhoan };

const laKenh = (t: Truong): t is Kenh => (KENH as readonly string[]).includes(t);
const gon = (x: string) => x.trim().replace(/\s+/g, " ");

export function thanhGiaTri({ shop: { kenh, nguoiBan }, dieuKhoan: k }: NoiDungShop): GiaTri {
  return {
    zalo: kenh.zalo ?? "",
    messenger: kenh.messenger ?? "",
    instagram: kenh.instagram ?? "",
    telegram: kenh.telegram ?? "",
    ten: nguoiBan.ten ?? "",
    diaChi: nguoiBan.diaChi ?? "",
    maSoThue: nguoiBan.maSoThue ?? "",
    datCocPhanTram: String(k.datCocPhanTram),
    suaHinhLan: String(k.suaHinhLan),
    baoLoiNgay: String(k.baoLoiNgay),
    giaoTu: String(k.giaoHangNgay[0]),
    giaoDen: String(k.giaoHangNgay[1]),
    daChot: k.demo ? "" : "1",
  };
}

/** Giá trị sẽ được lưu: link đã đổi cho đúng, bỏ khoảng trắng thừa. Link chưa hiểu được thì giữ nguyên chữ đang gõ. */
export function chuanGiaTri(truong: Truong, nhap: string): string {
  const x = truong === "maSoThue" ? nhap.replace(/\s/g, "") : gon(nhap);
  return laKenh(truong) && x ? (chuanLink(truong, x) ?? x) : x;
}

/** Các ô khác với bản đang có trên web. */
export const oDaSua = (goc: GiaTri, sua: Partial<GiaTri>): Truong[] =>
  TRUONG.filter((t) => sua[t] !== undefined && chuanGiaTri(t, sua[t]) !== goc[t]);

const so = (x: string) => (/^\d{1,4}$/.test(x) ? Number(x) : Number.NaN);

/** Ô báo lỗi ứng với từng chỗ trong dữ liệu. */
const O_LOI: Record<string, Truong[]> = { giaoHangNgay: ["giaoTu", "giaoDen"] };

/** Kiểm bằng đúng luật mà lúc dựng web dùng, nên đã qua đây thì web dựng được. */
export function docGiaTri(
  nhap: GiaTri,
  cu: DieuKhoan,
  homNay: string,
): { noiDung: NoiDungShop } | { loi: ReadonlySet<Truong> } {
  const o = Object.fromEntries(TRUONG.map((t) => [t, chuanGiaTri(t, nhap[t])])) as GiaTri;
  const dieuKhoan = {
    demo: o.daChot !== "1",
    baoLoiNgay: so(o.baoLoiNgay),
    datCocPhanTram: so(o.datCocPhanTram),
    suaHinhLan: so(o.suaHinhLan),
    giaoHangNgay: [so(o.giaoTu), so(o.giaoDen)],
  };
  const { capNhat, ...conCu } = cu;
  const doiSo = JSON.stringify(conCu) !== JSON.stringify(dieuKhoan);
  const shop = shopSchema.safeParse({
    kenh: Object.fromEntries(KENH.map((k) => [k, o[k] || null])),
    nguoiBan: Object.fromEntries(MUC_NGUOI_BAN.map((m) => [m, o[m] || null])),
  });
  const khoan = dieuKhoanSchema.safeParse({ ...dieuKhoan, capNhat: doiSo ? homNay : capNhat });
  if (shop.success && khoan.success) return { noiDung: { shop: shop.data, dieuKhoan: khoan.data } };
  const cho = [
    ...(shop.error?.issues.map((i) => String(i.path[1])) ?? []),
    ...(khoan.error?.issues.map((i) => (i.path.length > 1 ? `giao${i.path[1] ? "Den" : "Tu"}` : String(i.path[0]))) ??
      []),
  ];
  return { loi: new Set(cho.flatMap((c) => O_LOI[c] ?? [c as Truong])) };
}
