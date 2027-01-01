/**
 * Đếm lượt xem và lượt nhắn shop (ADR-007). Chỉ có ba ô dưới đây, không nhận gì thêm:
 * link kệ có tên khách nên địa chỉ trang dừng trước dấu hỏi, và không ô nào chứa được chữ khách gõ.
 */
const VIEC = ["xem", "nhan", "gui"] as const;

/** xem: mở một trang. nhan: mở hộp "Nhắn shop". gui: chép lời nhắn hoặc mở khung chat. */
export type ViecDem = (typeof VIEC)[number];
export type SuKien = { viec: ViecDem; trang: string; /** Với "gui": "chep" hoặc tên kênh. */ kenh: string };

export const DUONG_DEM = "/api/dem";

const TRANG = /^\/[a-z0-9/-]{0,100}$/;
const KENH = /^[a-z]{0,12}$/;

/** Ai cũng gửi được tới địa chỉ này, nên sai một ô là bỏ cả lượt. */
export function docSuKien(than: string): SuKien | null {
  let v: Partial<Record<keyof SuKien, unknown>> | null;
  try {
    v = JSON.parse(than);
  } catch {
    return null;
  }
  const viec = VIEC.find((x) => x === v?.viec);
  const trang = v?.trang;
  const kenh = v?.kenh ?? "";
  if (!viec || typeof trang !== "string" || typeof kenh !== "string") return null;
  return TRANG.test(trang) && KENH.test(kenh) ? { viec, trang, kenh } : null;
}
