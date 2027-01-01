/** Nhớ trong máy chủ shop, để lỡ đóng trang vẫn còn phần đang sửa. Máy không cho lưu thì thôi. */
export const KHOA_NHAP = "p4-quan-tri-shop";
export const KHOA_NHAP_MON = "p4-quan-tri-mon";
export const KHOA_VUA_DUA = "p4-quan-tri-vua-dua";

export function docNho(khoa: string): Record<string, string> {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(khoa) ?? "{}");
    if (!x || typeof x !== "object") return {};
    return Object.fromEntries(Object.entries(x).filter((o): o is [string, string] => typeof o[1] === "string"));
  } catch {
    return {};
  }
}

export function ghiNho(khoa: string, x: Record<string, string>): void {
  try {
    if (Object.keys(x).length) localStorage.setItem(khoa, JSON.stringify(x));
    else localStorage.removeItem(khoa);
  } catch {
    // Chỉ mất phần nhớ, trang vẫn chạy.
  }
}
