/** Mọi chuỗi trong một khối dữ liệu, kèm chỗ nằm. Hàm thì gọi thử với tham số bất kỳ. bo: chỗ không cần xem. */
export function cacChu(x: unknown, bo: RegExp, noi = ""): [string, string][] {
  if (bo.test(noi)) return [];
  if (typeof x === "string") return [[noi, x]];
  if (typeof x === "function") return cacChu((x as (...a: unknown[]) => unknown)("2", "3", "4"), bo, noi);
  if (x && typeof x === "object") return Object.entries(x).flatMap(([k, y]) => cacChu(y, bo, `${noi}.${k}`));
  return [];
}
