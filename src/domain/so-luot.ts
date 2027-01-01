import { z } from "zod";
import type { ViecDem } from "./dem";
import { MAC_DINH, tachNgonNgu } from "./ngon-ngu";

/** Đọc sổ đếm cho trang quản trị (ADR-010). Ba ô của sổ ghi ở ADR-007. */
export const KY = [7, 30, 90] as const;
export type Ky = (typeof KY)[number];
export const docKy = (x: string | null): Ky | null => KY.find((k) => String(k) === x) ?? null;

const NGAY = 86_400_000;
/** Trang nào cũng chỉ có vài dòng, nên chừng này là dư. */
const NHIEU_NHAT = 1000;

/** Nhiều lượt quá thì Cloudflare chỉ giữ một phần số dòng, và COUNT ở Analytics SQL tự nhân bù. Không dùng _sample_interval như ở SQL API cũ. */
export const cauHoiSo = (ky: Ky, luc: number): { query: string; params: { tu: string } } => ({
  query: `SELECT blob1 AS viec, blob2 AS trang, blob3 AS kenh, COUNT(*) AS luot
FROM events.analyticsEngine.shelf_3d_dem
WHERE timestamp >= $tu
GROUP BY blob1, blob2, blob3
ORDER BY luot DESC
LIMIT ${NHIEU_NHAT}`,
  params: { tu: new Date(luc - ky * NGAY).toISOString() },
});

const dongSchema = z.object({
  viec: z.enum(["xem", "nhan", "gui"]) satisfies z.ZodType<ViecDem>,
  trang: z.string(),
  kenh: z.string(),
  luot: z.coerce.number().nonnegative(),
});
export type DongSo = z.infer<typeof dongSchema>;
/** Dòng nào không đọc được thì bỏ, không để hỏng cả màn. */
export const docSo = (ds: unknown): DongSo[] =>
  Array.isArray(ds) ? ds.flatMap((x) => dongSchema.safeParse(x).data ?? []) : [];

export type TrangSo = { duong: string; xem: number; nhan: number };
export type TongSo = {
  xem: number;
  /** Phần của bản tiếng Anh trong số lượt xem. */
  xemAnh: number;
  nhan: number;
  gui: number;
  trang: TrangSo[];
  kenh: { kenh: string; luot: number }[];
};

/** Cộng lại theo trang và theo kênh. Hai ngôn ngữ của một trang tính chung. */
export function gomSo(ds: readonly DongSo[]): TongSo {
  const tong: TongSo = { xem: 0, xemAnh: 0, nhan: 0, gui: 0, trang: [], kenh: [] };
  const trang = new Map<string, TrangSo>();
  const kenh = new Map<string, number>();
  for (const d of ds) {
    const { nn, duong } = tachNgonNgu(d.trang);
    tong[d.viec] += d.luot;
    if (d.viec === "gui") {
      kenh.set(d.kenh, (kenh.get(d.kenh) ?? 0) + d.luot);
      continue;
    }
    if (d.viec === "xem" && nn !== MAC_DINH) tong.xemAnh += d.luot;
    const t = trang.get(duong) ?? { duong, xem: 0, nhan: 0 };
    trang.set(duong, { ...t, [d.viec]: t[d.viec] + d.luot });
  }
  tong.trang = [...trang.values()].sort((a, b) => b.xem - a.xem || b.nhan - a.nhan || a.duong.localeCompare(b.duong));
  tong.kenh = [...kenh].map(([k, luot]) => ({ kenh: k, luot })).sort((a, b) => b.luot - a.luot);
  return tong;
}
