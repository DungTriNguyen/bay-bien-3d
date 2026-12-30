/**
 * Bề rộng chữ hoa của Phudu 700, phần trăm của cỡ chữ. Đo sẵn từ phông để máy chủ tính được cỡ chữ vừa một dòng,
 * không phải đợi phông tải xong mới đo. Dấu tiếng Việt không làm chữ rộng thêm. Đổi phông thì đo lại bảng này.
 */
const RONG: Record<string, number> = {
  A: 55, B: 53, C: 50, D: 56, E: 43, F: 42, G: 59, H: 57, I: 25, J: 38, K: 52, L: 39, M: 71,
  N: 56, O: 63, P: 51, Q: 63, R: 54, S: 47, T: 43, U: 57, V: 55, W: 74, X: 55, Y: 55, Z: 50,
  Đ: 57, "0": 54, "1": 34, "2": 48, "3": 47, "4": 54, "5": 49, "6": 53, "7": 44, "8": 55, "9": 53,
  " ": 24, ".": 22, ",": 22, "&": 60, "'": 18, "’": 21, "!": 26, "?": 44, "+": 46, "-": 46, "/": 32,
}; // prettier-ignore

/** Chữ lạ lấy bằng chữ rộng nhất, để thà nhỏ hơn một chút còn hơn tràn kệ. */
export function rongEm(chu: string): number {
  return [...chu.toUpperCase()].reduce((t, c) => {
    const goc = c.normalize("NFD").charAt(0);
    return t + (RONG[c] ?? RONG[goc] ?? 74);
  }, 0) / 100;
}

/** Hai dòng luôn cùng một cỡ, tính bằng phần trăm bề ngang khung. */
export function coChu(dong: readonly string[]): { hep: number; rong: number } {
  const dai = Math.max(1, ...dong.map(rongEm));
  const lam = (n: number) => Math.round(n * 100) / 100;
  return { hep: lam(Math.min(12.6, 88.5 / dai)), rong: lam(Math.min(8.4, 46.5 / dai)) };
}
