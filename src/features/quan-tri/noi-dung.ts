import type { DipTho, KeTho, MonDich, MonTho } from "@/domain/bieu-mau-mon";
import type { MonTu } from "@/domain/ke-bay-san";
import { kiemTep, taoKho } from "@/domain/kho";
import type { DieuKhoan } from "@/domain/dieu-khoan";
import type { MauNhua, ThongSoAnh } from "@/domain/mon";
import { MOI_TEP, type TenTep } from "@/domain/quan-tri";
import { LoiGoi, taiTep, type BanTep } from "./goi";

/** Nội dung đã kiểm, nên đọc theo kiểu của từng tệp được. */
export type NoiDung = Record<TenTep, unknown> & {
  mon: MonTho[];
  monEn: Record<string, MonDich>;
  dip: DipTho[];
  ke: KeTho[];
  mau: MauNhua[];
  anh: Record<string, ThongSoAnh>;
  dieuKhoan: DieuKhoan;
};
/** tuKe: các món đang bày lên kệ được, theo bản trên web. */
export type Ban = { noiDung: NoiDung; ma: BanTep["ma"]; tuKe: MonTu[] };

/** Lấy mọi tệp nội dung và kiểm như lúc dựng web. Sửa phần nào cũng cần đủ, vì các tệp trỏ tới nhau. */
export async function taiHet(commit?: string): Promise<Ban> {
  const { noiDung, ma } = await taiTep(MOI_TEP, commit);
  try {
    kiemTep(noiDung);
    return { noiDung: noiDung as NoiDung, ma, tuKe: await taoKho(noiDung).tuKe() };
  } catch {
    throw new LoiGoi("hong");
  }
}
