import { z } from "zod";

/** Kiểu và luật dữ liệu của món và nhóm món. Trong mã, nhóm gọi là dip vì có nhóm gắn với ngày lễ. Dữ liệu sai thì build dừng. */

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Địa chỉ chỉ gồm chữ thường không dấu, số và dấu gạch nối");
export const ngaySchema = z.iso.date();

export const KIEU_KHAC = ["chim", "noi"] as const;
export type KieuKhac = (typeof KIEU_KHAC)[number];

export const PHONG_KHAC = ["lon", "nho"] as const;
export type PhongKhac = (typeof PHONG_KHAC)[number];

/**
 * that: ảnh món shop đã in. xem-thu: hình dựng trên máy.
 * tac-gia: ảnh bản in của người vẽ mẫu, chưa có chữ khắc. tam: ảnh minh họa.
 * Hai loại sau là ảnh của người khác, chỉ dùng cho món demo.
 */
export const anhSchema = z.object({
  tep: z.string().min(1),
  ta: z.string().min(12, "Lời tả ảnh quá ngắn"),
  loai: z.enum(["that", "xem-thu", "tac-gia", "tam"]),
  viTri: z.string().optional(),
});
export type AnhMon = z.infer<typeof anhSchema>;

export const seoSchema = z.object({
  tieuDe: z.string().min(10).max(70),
  moTa: z.string().min(60).max(170),
});

/** Chỉ ba giấy phép này cho in bán và cho sửa mẫu, nên shop mới đổi được cỡ, thêm được chữ (ADR-003). */
export const GIAY_PHEP = ["CC0", "CC BY 4.0", "CC BY-SA 4.0"] as const;
export type GiayPhep = (typeof GIAY_PHEP)[number];

const nguonMauSchema = z.object({
  ten: z.string().min(2),
  tacGia: z.string().min(2),
  link: z.url({ protocol: /^https$/ }),
  giayPhep: z.enum(GIAY_PHEP),
});
/** goc: mẫu mà tác giả đã dựa vào, cũng phải ghi tên. */
const thietKeSchema = nguonMauSchema.extend({ goc: z.array(nguonMauSchema).default([]) });
export type ThietKe = z.infer<typeof thietKeSchema>;

/** Ảnh không phải ảnh món: ghi tên người chụp ở trang nguồn mẫu. */
export const nguonAnhSchema = z.object({
  anh: z.string().min(8),
  /** Ảnh của món nào. Shop thay hết ảnh đó bằng ảnh của mình thì dòng này tự ẩn. */
  mon: slugSchema.optional(),
  nguoiChup: z.string().min(2),
  link: z.url({ protocol: /^https$/ }),
  doi: z.string().min(8).optional(),
});
export type NguonAnh = z.infer<typeof nguonAnhSchema>;

/**
 * Vùng khắc tính bằng mm. phong ghi theo thứ tự ưu tiên: chữ quá dài cho phông đầu thì thử phông sau.
 * Cỡ chữ nhỏ nhất in được của từng phông nằm ở brand/brand.json. cong: tiền thêm khi có chữ.
 */
const khacSchema = z.object({
  nhan: z.string().min(3),
  goiY: z.string().min(1),
  rongMm: z.number().positive(),
  caoMm: z.number().positive(),
  phong: z.array(z.enum(PHONG_KHAC)).min(1),
  kieu: z.array(z.object({ id: z.enum(KIEU_KHAC), cong: z.number().int().nonnegative().default(0) })).min(1),
});

export const monSchema = z
  .object({
    slug: slugSchema,
    ma: z.string().regex(/^P4-\d{2,3}$/, "Mã món có dạng P4-01"),
    ten: z.string().min(2),
    cauTa: z.string().min(20),
    moTa: z.array(z.string().min(40)).min(1),
    deLamGi: z.string().min(20),
    cachLam: z.string().min(20),
    luuY: z.array(z.string().min(8)).min(1),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    capNhat: ngaySchema,
    dip: z.array(slugSchema),
    trangThai: z.enum(["nhan-dat", "sap-co"]),
    gia: z.number().int().positive(),
    giaTu: z.boolean().default(false),
    mau: z.array(slugSchema).min(1),
    /** Đo bằng thước, tính bằng mm, không tính cây hay hoa cắm vào. */
    soDo: z.object({
      ngangMm: z.number().int().positive(),
      sauMm: z.number().int().positive(),
      caoMm: z.number().int().positive(),
    }),
    /** Thứ có trong ảnh mà không bán kèm, ví dụ "cây". */
    khongKem: z.string().min(2).optional(),
    /** Ảnh tách nền theo từng màu, để bày lên kệ. Màu chưa có ảnh thì không cho chọn trên kệ. caoAnhMm: chiều cao cả ảnh, tính cả cây. */
    ke: z.record(slugSchema, z.object({ tep: z.string().min(1), caoAnhMm: z.number().int().positive() })).optional(),
    nhua: z.string().min(3),
    soNgay: z.tuple([z.number().int().positive(), z.number().int().positive()]),
    /** Không có là món không nhận khắc. Khách vẫn được để trống chữ ở món nhận khắc. */
    khac: khacSchema.optional(),
    anh: z.array(anhSchema).min(1),
    quyenThietKe: z.enum(["tu-ve", "giay-phep-ban"]),
    thietKe: thietKeSchema.optional(),
    ngayInThu: ngaySchema.optional(),
    /** Món có điện, kể cả chạy pin. ketLuan: có phải hợp quy không, căn cứ nào, xem ngày nào. Chưa có thì chưa mở bán. */
    dien: z.object({ ketLuan: z.string().min(10).optional() }).optional(),
    demo: z.boolean().default(false),
  })
  .superRefine((m, ctx) => {
    const loi = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message: `${m.slug}: ${message}` });
    if (m.soNgay[0] > m.soNgay[1]) loi("soNgay", "số ngày làm bị ngược");
    if ((m.quyenThietKe === "giay-phep-ban") !== Boolean(m.thietKe))
      loi("thietKe", "mẫu theo giấy phép phải ghi tác giả, link gốc và giấy phép, mẫu tự vẽ thì không");
    for (const [mau, a] of Object.entries(m.ke ?? {})) {
      if (!m.mau.includes(mau)) loi("ke", `ảnh trên kệ có màu ${mau} nhưng món không bán màu đó`);
      if (a.caoAnhMm < m.soDo.caoMm) loi("ke", `ảnh màu ${mau} thấp hơn chiều cao món`);
    }
    if (m.dien && !m.dien.ketLuan && m.trangThai === "nhan-dat")
      loi("dien", "món có điện chưa có kết luận hợp quy, chưa được mở bán");
    if (!m.demo) for (const x of conThieu(m)) loi(CHO_THIEU[x], `chưa phải món thật vì ${CAU_THIEU[x]}`);
  });
export type Mon = z.infer<typeof monSchema>;

/** Những thứ một món còn thiếu để thôi là hàng mẫu. */
export type ConThieu = "ngay-in" | "anh-that" | "anh-nguoi-khac" | "hinh-ke";
const CHO_THIEU: Record<ConThieu, string> = {
  "ngay-in": "ngayInThu",
  "anh-that": "anh",
  "anh-nguoi-khac": "anh",
  "hinh-ke": "ke",
};
const CAU_THIEU: Record<ConThieu, string> = {
  "ngay-in": "chưa ghi ngày in thử",
  "anh-that": "chưa có ảnh món shop in",
  "anh-nguoi-khac": "còn ảnh của người khác",
  "hinh-ke": "chưa có ảnh tách nền để bày lên kệ",
};
type MonXet = { ngayInThu?: string; anh: readonly { loai: string }[]; ke?: object };
export function conThieu(m: MonXet): ConThieu[] {
  const ds: [ConThieu, boolean][] = [
    ["ngay-in", !m.ngayInThu],
    ["anh-that", !m.anh.some((a) => a.loai === "that")],
    ["anh-nguoi-khac", m.anh.some((a) => a.loai === "tam" || a.loai === "tac-gia")],
    ["hinh-ke", !Object.keys(m.ke ?? {}).length],
  ];
  return ds.flatMap(([x, thieu]) => (thieu ? [x] : []));
}

export const dipSchema = z
  .object({
    slug: slugSchema,
    ten: z.string().min(2),
    tieuDe: z.string().min(4),
    cauTa: z.string().min(8),
    moDau: z.array(z.string().min(40)).min(1),
    goiY: z.array(z.object({ de: z.string().min(3), ta: z.string().min(20) })).default([]),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    capNhat: ngaySchema,
    anhBia: anhSchema,
    /** Món muốn đứng đầu trang nhóm, theo thứ tự. Món khác xếp sau. */
    monDau: z.array(slugSchema).default([]),
    ngayLe: ngaySchema.optional(),
    moTu: ngaySchema.optional(),
    hanDat: ngaySchema.optional(),
    thuTu: z.number().int(),
  })
  .superRefine((d, ctx) => {
    const co = [d.ngayLe, d.moTu, d.hanDat].filter(Boolean).length;
    if (co !== 0 && co !== 3)
      ctx.addIssue({
        code: "custom",
        path: ["ngayLe"],
        message: `${d.slug}: nhóm có ngày lễ phải ghi đủ ngày lễ, ngày mở, hạn đặt`,
      });
    if (d.moTu && d.hanDat && d.ngayLe && !(d.moTu < d.hanDat && d.hanDat < d.ngayLe))
      ctx.addIssue({
        code: "custom",
        path: ["hanDat"],
        message: `${d.slug}: thứ tự phải là ngày mở, hạn đặt, ngày lễ`,
      });
  });
export type Dip = z.infer<typeof dipSchema>;

export const mauNhuaSchema = z.object({
  id: slugSchema,
  ten: z.string().min(2),
  hex: z.string().regex(/^#[0-9a-f]{6}$/),
  conHang: z.boolean().default(true),
});
export type MauNhua = z.infer<typeof mauNhuaSchema>;

/** Thông số ảnh đã thu nhỏ, do scripts/anh.ts hoặc trang quản trị ghi ra. Ảnh tải lên có mã bắt đầu bằng s (ADR-009). */
export const thongSoAnhSchema = z.object({
  ma: z.string(),
  rong: z.number().int().positive(),
  cao: z.number().int().positive(),
  co: z.array(z.number().int().positive()).min(1),
  nen: z.string().regex(/^#[0-9a-f]{6}$/),
});
export type ThongSoAnh = z.infer<typeof thongSoAnhSchema>;

/** Ảnh sẵn sàng để hiện: lời tả đi kèm thông số. */
export type AnhDayDu = Pick<AnhMon, "tep" | "ta" | "loai" | "viTri"> & ThongSoAnh;

/** Món đem lên trang. Không có dien, vì đó là ghi chú nội bộ. */
export type MonDayDu = Omit<Mon, "mau" | "anh" | "ke" | "dien"> & {
  mau: MauNhua[];
  anh: AnhDayDu[];
  ke?: Record<string, ThongSoAnh & { tep: string; caoAnhMm: number }>;
};

/** Món gợi ý bày chung: chung nhiều nhóm hơn thì đứng trước, ngang nhau thì lấy từ món kế tiếp để mỗi trang gợi ý một khác. */
export function monBayChung<T extends Pick<Mon, "slug" | "dip" | "trangThai">>(
  mon: T,
  ds: readonly T[],
  so: number,
): T[] {
  const i = ds.findIndex((m) => m.slug === mon.slug);
  const chung = (m: T) => m.dip.filter((d) => mon.dip.includes(d)).length;
  return [...ds.slice(i + 1), ...ds.slice(0, Math.max(i, 0))]
    .filter((m) => m.trangThai === "nhan-dat")
    .sort((a, b) => chung(b) - chung(a))
    .slice(0, so);
}

export type DipDayDu = Omit<Dip, "anhBia"> & { anhBia: AnhDayDu; soMon: number };
