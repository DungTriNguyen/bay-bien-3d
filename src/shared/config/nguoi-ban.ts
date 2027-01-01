/**
 * Thông tin người bán, hiện ở chân trang và trang Nhắn shop. Chưa có thì để null, web ghi "đang cập nhật".
 * Chỉ điền thông tin chủ shop đưa, không đoán. Repo công khai, nên chỉ ghi thứ sẽ hiện trên web.
 */
type MucNguoiBan = "ten" | "diaChi" | "maSoThue";

export const nguoiBan: Record<MucNguoiBan, string | null> = {
  ten: null,
  diaChi: null,
  maSoThue: null,
};

export const DS_MUC_NGUOI_BAN = Object.keys(nguoiBan) as MucNguoiBan[];
