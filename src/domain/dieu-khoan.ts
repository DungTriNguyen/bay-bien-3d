import { z } from "zod";
import { ngaySchema } from "./mon";

export const dieuKhoanSchema = z.object({
  /** true: chủ shop chưa chốt. Trang ghi rõ là bản nháp và không lên Google. */
  demo: z.boolean(),
  baoLoiNgay: z.number().int().min(1).max(90),
  datCocPhanTram: z.number().int().min(0).max(100),
  suaHinhLan: z.number().int().min(1).max(20),
  /** Từ mấy tới mấy ngày. */
  giaoHangNgay: z
    .tuple([z.number().int().min(1).max(60), z.number().int().min(1).max(60)])
    .refine(([tu, den]) => tu <= den, "Số ngày giao đầu phải nhỏ hơn hoặc bằng số sau"),
  /** Ngày đổi con số gần nhất. Trang có nêu các con số này lấy ngày mới hơn để báo cho Google. */
  capNhat: ngaySchema,
});
export type DieuKhoan = z.infer<typeof dieuKhoanSchema>;

export const NHOM_HOI = ["dat-hang", "mon", "nhua", "giao-doi"] as const;
export type NhomHoi = (typeof NHOM_HOI)[number];

/** Trang chủ hiện nhiều nhất chừng này câu. */
export const HOI_TRANG_CHU = 4;

export const hoiDapSchema = z.object({
  hoi: z.string().min(8).endsWith("?"),
  dap: z.string().min(20),
  nhom: z.enum(NHOM_HOI),
  /** Câu hay hỏi nhất thì hiện cả ở trang chủ. */
  trangChu: z.boolean().default(false),
});
export type HoiDap = z.infer<typeof hoiDapSchema>;
