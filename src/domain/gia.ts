import { chuanHoa } from "./chu-khac";
import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";

/** kieu chỉ có khi có chữ khắc. Để trống chữ là đặt món trơn, không tính thêm tiền. */
export type LuaChon = { chu: string; kieu?: KieuKhac; mau: string; soLuong: number };
export type MonGia = { gia: number; khac?: { kieu: { id: KieuKhac; cong: number }[] } };

/** Đưa lựa chọn về đúng thứ món nhận: món không khắc hoặc chữ trống thì bỏ cả chữ lẫn kiểu. */
export function gonLuaChon(mon: Pick<MonGia, "khac">, chon: LuaChon): LuaChon {
  const { chu, kieu, ...con } = chon;
  const ds = mon.khac?.kieu;
  if (!ds || !chuanHoa(chu)) return { ...con, chu: "" };
  return { ...con, chu, kieu: ds.find((k) => k.id === kieu)?.id ?? ds[0]!.id };
}

export const SO_LUONG_TOI_DA = 99;

export function dinhDangTien(dong: number, nn: NgonNgu): string {
  const nhom = (dau: string) => dong.toString().replace(/\B(?=(\d{3})+(?!\d))/g, dau);
  return nn === "en" ? `${nhom(",")} VND` : `${nhom(".")}đ`;
}

/** Món có giá đổi theo cỡ thì ghi "từ" trước con số. */
export function ghiGia(dong: number, giaTu: boolean, nn: NgonNgu): string {
  return `${giaTu ? (nn === "en" ? "from " : "từ ") : ""}${dinhDangTien(dong, nn)}`;
}

export function kepSoLuong(n: number): number {
  return Number.isFinite(n) ? Math.min(SO_LUONG_TOI_DA, Math.max(1, Math.trunc(n))) : 1;
}

export function donGia(mon: MonGia, chon: LuaChon): number {
  const { kieu } = gonLuaChon(mon, chon);
  return mon.gia + (mon.khac?.kieu.find((k) => k.id === kieu)?.cong ?? 0);
}

export const tamTinh = (mon: MonGia, chon: LuaChon): number => donGia(mon, chon) * kepSoLuong(chon.soLuong);

export const hienGia = (mon: { gia: number; giaTu: boolean }, nn: NgonNgu): string => ghiGia(mon.gia, mon.giaTu, nn);

export function hienSoNgay([it, nhieu]: readonly [number, number], nn: NgonNgu): string {
  if (nn === "en") return it === nhieu ? `${it} day${it > 1 ? "s" : ""}` : `${it} to ${nhieu} days`;
  return it === nhieu ? `${it} ngày` : `${it} đến ${nhieu} ngày`;
}

const cm = (mm: number, nn: NgonNgu) => (mm / 10).toLocaleString(nn === "en" ? "en-US" : "vi-VN");

/** Số đo đủ ba chiều, cho trang món. */
export const hienSoDo = (s: { ngangMm: number; sauMm: number; caoMm: number }, nn: NgonNgu): string =>
  nn === "en"
    ? `${cm(s.ngangMm, nn)} cm wide, ${cm(s.sauMm, nn)} cm deep, ${cm(s.caoMm, nn)} cm tall`
    : `Ngang ${cm(s.ngangMm, nn)} cm, sâu ${cm(s.sauMm, nn)} cm, cao ${cm(s.caoMm, nn)} cm`;

/** Chỉ chiều cao, cho thẻ món và kệ. */
export const hienCao = (caoMm: number, nn: NgonNgu): string =>
  nn === "en" ? `${cm(caoMm, nn)} cm tall` : `Cao ${cm(caoMm, nn)} cm`;
