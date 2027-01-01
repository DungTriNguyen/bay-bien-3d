import { DUONG_DEM, type SuKien, type ViecDem } from "@/domain/dem";

/** Báo một lượt về web. Không cookie, không mã khách, không gửi phần sau dấu hỏi. Máy chạy tự động thì không đếm. */
export function dem(viec: ViecDem, { trang = location.pathname, kenh = "" }: Partial<SuKien> = {}): void {
  if (navigator.webdriver) return;
  navigator.sendBeacon?.(DUONG_DEM, JSON.stringify({ viec, trang, kenh } satisfies SuKien));
}
