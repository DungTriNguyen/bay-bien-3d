/**
 * Điền vào chỗ {tên} trong câu chữ. Thiếu giá trị thì giữ nguyên để dễ thấy lỗi.
 * {so|s}: phần đuôi số nhiều của tiếng Anh, chỉ hiện khi số khác 1.
 */
export const dien = (cau: string, gt: Record<string, string | number>): string =>
  cau.replace(/\{(\w+)(?:\|(\w+))?\}/g, (goc, k: string, duoi?: string) => {
    if (!(k in gt)) return goc;
    return duoi === undefined ? String(gt[k]) : Number(gt[k]) === 1 ? "" : duoi;
  });

/** Tên món đứng giữa câu: hạ chữ đầu, giữ tên riêng phía sau. */
export const giuaCau = (ten: string): string => ten.charAt(0).toLowerCase() + ten.slice(1);
