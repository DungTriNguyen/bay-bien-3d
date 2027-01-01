import { z } from "zod";
import { laLinkKenh, type Kenh } from "./kenh";

/** Thông tin chung của shop, chủ shop sửa ở trang quản trị. Mục chưa có để null, web ghi "đang cập nhật". */
const linkSchema = (kenh: Kenh) =>
  z
    .string()
    .refine((x) => laLinkKenh(kenh, x), `Link ${kenh} không đúng`)
    .nullable();

/** 10 số, 12 số của hộ kinh doanh, có thể thêm đuôi 3 số của chi nhánh. */
export const MA_SO_THUE = /^(\d{10}|\d{12})(-\d{3})?$/;

export const MUC_NGUOI_BAN = ["ten", "diaChi", "maSoThue"] as const;
export type MucNguoiBan = (typeof MUC_NGUOI_BAN)[number];

export const shopSchema = z.object({
  kenh: z.object({
    zalo: linkSchema("zalo"),
    messenger: linkSchema("messenger"),
    instagram: linkSchema("instagram"),
    telegram: linkSchema("telegram"),
  } satisfies Record<Kenh, z.ZodType>),
  nguoiBan: z.object({
    ten: z.string().min(2).max(120).nullable(),
    diaChi: z.string().min(8).max(200).nullable(),
    maSoThue: z.string().regex(MA_SO_THUE, "Mã số thuế không đúng").nullable(),
  } satisfies Record<MucNguoiBan, z.ZodType>),
});
export type ThongTinShop = z.infer<typeof shopSchema>;
export type NguoiBan = ThongTinShop["nguoiBan"];
