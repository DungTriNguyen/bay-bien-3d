import { readFileSync } from "node:fs";
import { DU_MON } from "@/domain/len-google";
import { dinhDangTien, hienCao } from "@/domain/gia";
import type { NgonNgu } from "@/domain/ngon-ngu";

/**
 * Bài thử lấy món, nhóm, kệ từ dữ liệu đang bán, nên đổi hàng không phải sửa bài thử.
 * Đọc thẳng tệp JSON, không qua getKho: bài thử phải thấy đúng thứ nằm trong tệp.
 */
type Mon = {
  slug: string;
  ma: string;
  ten: string;
  gia: number;
  giaTu?: boolean;
  mau: string[];
  dip: string[];
  trangThai: "nhan-dat" | "sap-co";
  soDo: { caoMm: number };
};
const doc = <T>(tep: string) => JSON.parse(readFileSync(`src/content/${tep}.json`, "utf8")) as T;
const tenEn = <T>(tep: string) => doc<Record<string, T>>(`en/${tep}`);

export const dsMon = doc<Mon[]>("mon");
const nhanDat = dsMon.filter((m) => m.trangThai === "nhan-dat");
export const monCuaNhom = (slug: string) => dsMon.filter((m) => m.dip.includes(slug));

export const monDau = nhanDat[0]!;
export const monCuoi = nhanDat.at(-1)!;
/** Món có từ hai màu, để thử đổi màu. */
export const monNhieuMau = nhanDat.find((m) => m.mau.length > 1);
export const monSapCo = dsMon.find((m) => m.trangThai === "sap-co");
/** Nhóm đầu tiên đủ món để hiện. Shop ít món thì có thể không có nhóm nào. */
export const nhomDau = doc<{ slug: string; ten: string; tieuDe: string }[]>("chu-de").find(
  (d) => nhanDat.filter((m) => m.dip.includes(d.slug)).length >= DU_MON,
);
export const dsKe = doc<{ slug: string; ten: string }[]>("ke");

const mau = doc<{ id: string; ten: string }[]>("mau-nhua");
export const tenMau = (id: string) => mau.find((m) => m.id === id)!.ten;
export const tenMonEn = (slug: string) => tenEn<{ ten: string }>("mon")[slug]!.ten;

/** Giá như web viết, nhân theo số lượng. */
export const gia = (m: Mon, so = 1, nn: NgonNgu = "vi") => dinhDangTien(m.gia * so, nn);
export const cao = (m: Mon) => hienCao(m.soDo.caoMm, "vi");

/** Mỗi loại trang một đại diện, cả hai ngôn ngữ. */
export const TRANG = [
  ...new Set([
    "/",
    "/mon",
    `/mon/${monDau.slug}`,
    `/mon/${monCuoi.slug}`,
    ...(monSapCo ? [`/mon/${monSapCo.slug}`] : []),
    ...(nhomDau ? [`/chu-de/${nhomDau.slug}`] : []),
    ...dsKe.slice(0, 1).map((k) => `/ke/${k.slug}`),
    "/cach-dat",
    "/hoi-dap",
    "/lien-he",
    "/lam-rieng",
    "/chinh-sach/doi-tra",
    "/danh-sach",
    "/nguon-mau",
    "/trang-khong-co",
    "/en",
    "/en/mon",
    `/en/mon/${monDau.slug}`,
    ...(nhomDau ? [`/en/chu-de/${nhomDau.slug}`] : []),
    ...dsKe.slice(0, 1).map((k) => `/en/ke/${k.slug}`),
    "/en/cach-dat",
    "/en/hoi-dap",
    "/en/lam-rieng",
    "/en/lien-he",
  ]),
];
export const RONG = [360, 390, 430, 768, 1024, 1440];
