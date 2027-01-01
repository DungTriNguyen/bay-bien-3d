import { z } from "zod";

/**
 * Trang quản trị được làm gì trên GitHub (ADR-008). Máy chủ chỉ chuyển những lời gọi qua được docGoi,
 * nên khóa có lọt vào tay người khác qua trang này thì cũng chỉ sửa được tệp nội dung.
 */
export const TEP = {
  shop: "src/content/shop.json",
  dieuKhoan: "src/content/dieu-khoan.json",
  mon: "src/content/mon.json",
  dip: "src/content/chu-de.json",
  ke: "src/content/ke.json",
  mau: "src/content/mau-nhua.json",
  anh: "src/content/anh.json",
  hoiDap: "src/content/hoi-dap.json",
  chinhSach: "src/content/chinh-sach.json",
  nguonAnh: "src/content/nguon-anh.json",
  monEn: "src/content/en/mon.json",
  dipEn: "src/content/en/chu-de.json",
  keEn: "src/content/en/ke.json",
  mauEn: "src/content/en/mau-nhua.json",
  hoiDapEn: "src/content/en/hoi-dap.json",
  chinhSachEn: "src/content/en/chinh-sach.json",
  nguonAnhEn: "src/content/en/nguon-anh.json",
} as const;
export type TenTep = keyof typeof TEP;
export const MOI_TEP = Object.keys(TEP) as TenTep[];

/** Mỗi phần của trang quản trị ghi những tệp nào. */
export const TEP_GHI = {
  shop: ["shop", "dieuKhoan"],
  mon: ["mon", "monEn", "anh"],
  ke: ["ke", "keEn"],
  hoiDap: ["hoiDap", "hoiDapEn"],
  chinhSach: ["chinhSach", "chinhSachEn"],
} as const;

const MA = /^[0-9a-f]{40}$/;
const TEP_NOI_DUNG = /^src\/content\/(en\/)?[a-z0-9]+(-[a-z0-9]+)*\.json$/;
/** Ảnh tải lên (ADR-009), tên do duongAnhShop trong anh-shop.ts đặt. */
const TEP_ANH = /^anh-shop\/[a-z0-9]+(-[a-z0-9]+)*\.s[0-9a-f]{8}\.(jpg|png)$/;

/** Lời gọi đọc. Tham số nào đã kể thì phải có, tham số lạ thì bỏ cả lời gọi. */
const DOC: { duong: RegExp; hoi: Record<string, RegExp> }[] = [
  { duong: /^git\/ref\/heads\/main$/, hoi: {} },
  { duong: /^git\/commits\/[0-9a-f]{40}$/, hoi: {} },
  { duong: /^compare\/[0-9a-f]{40}\.{3}[0-9a-f]{40}$/, hoi: {} },
  { duong: /^contents\/src\/content\/(en\/)?[a-z0-9]+(-[a-z0-9]+)*\.json$/, hoi: { ref: MA } },
  { duong: /^commits$/, hoi: { sha: /^main$/, path: TEP_NOI_DUNG, per_page: /^\d{1,2}$/ } },
];

const ma = z.string().regex(MA);
const tepThuong = { mode: z.literal("100644"), type: z.literal("blob") };
const GHI: Record<string, z.ZodType> = {
  // Thiếu base_tree thì GitHub hiểu là xóa mọi tệp khác, nên bắt buộc có.
  "POST git/trees": z.strictObject({
    base_tree: ma,
    tree: z
      .array(
        z.union([
          z.strictObject({
            path: z.string().regex(TEP_NOI_DUNG),
            ...tepThuong,
            content: z.string().min(2).max(400_000),
          }),
          z.strictObject({ path: z.string().regex(TEP_ANH), ...tepThuong, sha: ma }),
        ]),
      )
      .min(1)
      .max(100),
  }),
  "POST git/commits": z.strictObject({ message: z.string().min(5).max(1000), tree: ma, parents: z.tuple([ma]) }),
  "PATCH git/refs/heads/main": z.strictObject({ sha: ma, force: z.literal(false) }),
};

export type Goi = { duong: string; than?: string | ArrayBuffer };

/**
 * Gửi một ảnh, đã mã hóa base64. Máy chủ chuyển nguyên khối vì chỉ có 10 ms xử lý.
 * Khối chưa được git/trees trỏ tới thì chưa đổi gì trên repo.
 */
export const laGuiAnh = (cach: string, duong: string): boolean => cach === "POST" && duong === "git/blobs";
/** Vừa cho hình trên kệ nặng nhất có thể: 540 × 1100 điểm ảnh, PNG không nén được chút nào. */
export const KHOI_TOI_DA = 3_200_000;

/** Trả về lời gọi đã kiểm để chuyển tới GitHub, hoặc null nếu không cho. */
export function docGoi(cach: string, duong: string, hoi: URLSearchParams, than: string): Goi | null {
  if (cach === "GET") {
    const luat = DOC.find((d) => d.duong.test(duong));
    const co = [...hoi.keys()];
    const can = Object.keys(luat?.hoi ?? {});
    if (!luat || co.length !== can.length || !can.every((k) => luat.hoi[k]!.test(hoi.get(k) ?? ""))) return null;
    const sach = new URLSearchParams(can.map((k) => [k, hoi.get(k)!]));
    return { duong: can.length ? `${duong}?${sach}` : duong };
  }
  const luat = GHI[`${cach} ${duong}`];
  if (!luat || hoi.size) return null;
  try {
    return { duong, than: JSON.stringify(luat.parse(JSON.parse(than))) };
  } catch {
    return null;
  }
}

/** Chỉ nhận khóa loại fine-grained, vì loại cũ ghp_ mở được mọi repo của tài khoản. */
export function xetKhoa(khoa: string): "duoc" | "loai-cu" | "sai" {
  if (/^github_pat_[A-Za-z0-9_]{20,300}$/.test(khoa)) return "duoc";
  return /^gh[a-z]_[A-Za-z0-9]{20,}$/.test(khoa) ? "loai-cu" : "sai";
}

const RONG = 120;

/** Viết JSON giống cách Prettier viết các tệp nội dung, để lịch sử chỉ hiện đúng dòng đã đổi. */
export function vietJson(x: unknown): string {
  const viet = (v: unknown, lui: string, dau: number): string => {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    const sau = `${lui}  `;
    const [mo, dong] = Array.isArray(v) ? "[]" : "{}";
    const ds = Array.isArray(v)
      ? v.map((y) => viet(y, sau, 0))
      : Object.entries(v).map(([k, y]) => `${JSON.stringify(k)}: ${viet(y, sau, JSON.stringify(k).length + 2)}`);
    if (!ds.length) return `${mo}${dong}`;
    const motDong = `[${ds.join(", ")}]`;
    const ngan = Array.isArray(v) && v.every((y) => y === null || typeof y !== "object");
    if (ngan && lui.length + dau + motDong.length < RONG) return motDong;
    return `${mo}\n${ds.map((d) => sau + d).join(",\n")}\n${lui}${dong}`;
  };
  return `${viet(x, "", 0)}\n`;
}
