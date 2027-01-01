import type { Muc, NhapMuc } from "@/domain/bieu-mau-muc";

/** Nhớ trong máy chủ shop, để lỡ đóng trang vẫn còn phần đang sửa. Máy không cho lưu thì thôi. */
export const KHOA_NHAP = "p4-quan-tri-shop";
export const KHOA_NHAP_MON = "p4-quan-tri-mon";
export const KHOA_NHAP_MUC = {
  ke: "p4-quan-tri-ke",
  hoiDap: "p4-quan-tri-hoi-dap",
  chinhSach: "p4-quan-tri-chinh-sach",
};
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

/** Phần đang sửa của kệ, hỏi đáp, chính sách. Bản nhớ không còn đọc được thì bỏ. */
export function docNhapMuc(khoa: string): NhapMuc | null {
  const { goc, ds } = docNho(khoa);
  try {
    const nhap = { goc: JSON.parse(goc ?? "") as Muc[], ds: JSON.parse(ds ?? "") as Muc[] };
    const laMuc = (m: Muc) => typeof m.id === "string" && !!m.vi && !!m.en;
    return [nhap.goc, nhap.ds].every((x) => Array.isArray(x) && x.every(laMuc)) ? nhap : null;
  } catch {
    return null;
  }
}
export const ghiNhapMuc = (khoa: string, nhap: NhapMuc | null): void =>
  ghiNho(khoa, nhap ? { goc: JSON.stringify(nhap.goc), ds: JSON.stringify(nhap.ds) } : {});
