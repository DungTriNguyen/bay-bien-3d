import { z } from "zod";
import { danDeu, taoTu, TUONG, X_TOI_DA, type Ke, type Khung, type MonBan } from "./ke";
import { ngaySchema, seoSchema, slugSchema, type MonDayDu, type ThongSoAnh } from "./mon";

/** Kệ bày sẵn: dữ liệu riêng ở content/ke.json. Giá luôn cộng từ giá món, nên không có trường giá ở đây. */
export const keBaySanSchema = z.object({
  slug: slugSchema,
  /** Tên ngắn trên thẻ, ví dụ "Bàn làm việc". */
  ten: z.string().min(2),
  /** Tiêu đề trang /ke/<slug>. */
  tieuDe: z.string().min(4),
  cauTa: z.string().min(8),
  moDau: z.array(z.string().min(40)).min(1),
  /** Hướng dẫn cách bày ở chỗ đó. Đây là phần giúp trang lên Google, viết riêng cho từng kệ. */
  cachBay: z.array(z.object({ de: z.string().min(3), ta: z.string().min(40) })).min(2),
  tuong: z.enum(TUONG),
  /** Theo thứ tự trái sang phải trong từng tầng. x để trống thì dàn đều. */
  mon: z
    .array(
      z.object({
        slug: slugSchema,
        mau: slugSchema,
        tang: z.union([z.literal(0), z.literal(1)]),
        x: z.number().int().min(0).max(X_TOI_DA).optional(),
      }),
    )
    .min(3),
  /** Kệ nào hiện ở trang chủ. Đúng một kệ có macDinh: đó là kệ khách thấy khi mở web lần đầu. */
  trangChu: z.boolean().default(false),
  macDinh: z.boolean().default(false),
  thuTu: z.number().int(),
  seo: seoSchema,
  slugCu: z.array(slugSchema).default([]),
  capNhat: ngaySchema,
});
export type KeBaySan = z.infer<typeof keBaySanSchema>;

/** Trang chủ hiện nhiều nhất chừng này kệ. */
export const KE_TRANG_CHU = 5;

/** Ảnh tách nền của một màu, cho kệ và thước đo. */
export type AnhKe = Pick<ThongSoAnh, "ma" | "rong" | "cao" | "co"> & { tep: string };

/** Một món trong khay của kệ. Vừa là MonBan cho luật kệ, vừa đủ tên và giá cho lời nhắn. */
export type MonTu = Omit<MonBan, "mau"> & {
  slug: string;
  ten: string;
  gia: number;
  giaTu: boolean;
  congKhac: number;
  /** Chiều cao thật của món, không tính cây. */
  caoMonMm: number;
  ngangMm: number;
  khongKem?: string;
  /** Món tạm chưa nhận đặt. Không có trong khay, chỉ vẽ lại khi khách mở một kệ cũ có món này. */
  sapCo?: true;
  mau: { id: string; ten: string; hex: string; caoMm: number; tiLe: number; anh: AnhKe }[];
};

/** Món vẽ được lên kệ: có ít nhất một màu còn hàng, đã có ảnh tách nền. Món chưa nhận đặt thì ghi sapCo. */
export function monTu(m: MonDayDu): MonTu | null {
  const mau = m.mau.flatMap((c) => {
    const k = m.ke?.[c.id];
    if (!k || !c.conHang) return [];
    const { tep, ma, rong, cao, co, caoAnhMm } = k;
    return [{ id: c.id, ten: c.ten, hex: c.hex, caoMm: caoAnhMm, tiLe: rong / cao, anh: { tep, ma, rong, cao, co } }];
  });
  if (!mau.length) return null;
  return {
    slug: m.slug,
    ma: m.ma,
    ten: m.ten,
    gia: m.gia,
    giaTu: m.giaTu,
    khacDuoc: Boolean(m.khac),
    congKhac: m.khac?.kieu[0]?.cong ?? 0,
    caoMonMm: m.soDo.caoMm,
    ngangMm: m.soDo.ngangMm,
    khongKem: m.khongKem,
    ...(m.trangThai !== "nhan-dat" && { sapCo: true as const }),
    mau,
  };
}

export type KeBaySanDayDu = Omit<KeBaySan, "mon"> & { ke: Ke; mon: MonDayDu[]; gia: number; giaTu: boolean };

/** Khung điện thoại phổ biến, để dàn đều kệ bày sẵn lúc build. Vị trí lưu theo tỉ lệ nên máy khác vẫn đúng. */
const KHUNG_MAU: Khung = { rong: 390, cao: 560, hep: true };

/** Kệ để vẽ. Có món chưa ghi chỗ đứng thì dàn đều cả kệ. Món không có trong tu thì bỏ qua. */
export function thanhKe({ tuong, mon }: Pick<KeBaySan, "tuong" | "mon">, tu: readonly MonTu[]): Ke {
  const ds = mon.flatMap((x, i) => {
    const m = tu.find((t) => t.slug === x.slug && t.mau.some((c) => c.id === x.mau));
    return m ? [{ id: i + 1, ma: m.ma, mau: x.mau, tang: x.tang, x: x.x ?? 0, khac: "" }] : [];
  });
  const ke: Ke = { ten: "", tuong, mon: ds.sort((a, b) => a.tang - b.tang) };
  return mon.some((x) => x.x === undefined) ? danDeu(ke, taoTu(tu), KHUNG_MAU) : ke;
}
