import { ghepTiengAnh, taoKho, type BanDichTho, type DuLieuTho, type Kho } from "@/domain/kho";
import type { NgonNgu } from "@/domain/ngon-ngu";
import chinhSach from "@/content/chinh-sach.json";
import chuDe from "@/content/chu-de.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import hoiDap from "@/content/hoi-dap.json";
import ke from "@/content/ke.json";
import mauNhua from "@/content/mau-nhua.json";
import mon from "@/content/mon.json";
import nguonAnh from "@/content/nguon-anh.json";
import shop from "@/content/shop.json";
import bangAnh from "@/content/anh.json";
import chinhSachEn from "@/content/en/chinh-sach.json";
import chuDeEn from "@/content/en/chu-de.json";
import hoiDapEn from "@/content/en/hoi-dap.json";
import keEn from "@/content/en/ke.json";
import mauNhuaEn from "@/content/en/mau-nhua.json";
import monEn from "@/content/en/mon.json";
import nguonAnhEn from "@/content/en/nguon-anh.json";

/** Nơi duy nhất đọc các tệp trong content/. Phần kiểm và ghép nằm ở domain/kho.ts. */
export { taoKho };
export type { DuLieuTho, Kho };

const vi: DuLieuTho = {
  mon,
  ke,
  dip: chuDe,
  mau: mauNhua,
  anh: bangAnh,
  hoiDap,
  dieuKhoan,
  shop,
  chinhSach,
  nguonAnh,
};
const en: BanDichTho = {
  mon: monEn,
  ke: keEn,
  dip: chuDeEn,
  mau: mauNhuaEn,
  hoiDap: hoiDapEn,
  chinhSach: chinhSachEn,
  nguonAnh: nguonAnhEn,
};

const daTao: Partial<Record<NgonNgu, Kho>> = {};

export function getKho(nn: NgonNgu): Kho {
  return (daTao[nn] ??= taoKho(nn === "vi" ? vi : ghepTiengAnh(vi, en), nn));
}
