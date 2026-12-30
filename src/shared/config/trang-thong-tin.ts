import type { NgonNgu } from "@/domain/ngon-ngu";

/**
 * Các trang thông tin: tên trên menu và phần SEO. Thực đơn, chân trang, sitemap cùng đọc ở đây.
 * Sửa nội dung trang nào thì sửa capNhat của trang đó, vì sitemap báo ngày này cho Google.
 * camKet: trang có nêu điều khoản của shop, chỉ lên Google khi chủ shop đã chốt dieu-khoan.json.
 */
export const trangThongTin = {
  "cach-dat": {
    ten: "Cách đặt",
    camKet: true,
    seo: {
      tieuDe: "Cách đặt đồ bày kệ in 3D",
      moTa: "Xếp kệ trên web, nhắn shop, xem hình duyệt, cọc rồi mới in. Có giá và số ngày làm từng món, cùng những gì nên gửi để shop trả lời ngay.",
    },
    anhChiaSe: "cach-dat",
    capNhat: "2026-12-29",
  },
  "lam-rieng": {
    ten: "Làm riêng",
    camKet: false,
    seo: {
      tieuDe: "In 3D theo yêu cầu cho kệ nhà bạn",
      moTa: "Cần cỡ khác, màu khác hoặc món chưa có trên web? Gửi số đo dài, sâu, cao của chỗ đặt. Shop báo giá, bạn đồng ý rồi mới in. Nhận từ một cái.",
    },
    anhChiaSe: "lam-rieng",
    capNhat: "2026-12-29",
  },
  "hoi-dap": {
    ten: "Hỏi đáp",
    camKet: true,
    seo: {
      tieuDe: "Hỏi đáp về đồ bày kệ in 3D",
      moTa: "Màu trên màn hình có lệch không, có kèm cây không, chậu có giữ nước không, đổi màu có mất tiền không, bao lâu thì nhận. Nói thẳng cả điểm yếu.",
    },
    anhChiaSe: "hoi-dap",
    capNhat: "2026-12-29",
  },
  "lien-he": {
    ten: "Liên hệ",
    camKet: false,
    seo: {
      tieuDe: "Liên hệ đặt đồ bày kệ",
      moTa: "Nhắn shop qua Zalo, Messenger, Instagram hoặc Telegram để đặt cả kệ, hỏi một món, làm riêng theo số đo hoặc báo lỗi. Có mẫu tin cho từng việc.",
    },
    anhChiaSe: "lien-he",
    capNhat: "2026-12-29",
  },
  "nguon-mau": {
    ten: "Nguồn mẫu và ảnh",
    camKet: false,
    seo: {
      tieuDe: "Nguồn mẫu 3D và ảnh trên web",
      moTa: "Tên tác giả, link gốc và giấy phép của từng mẫu in 3D trên web, cùng nguồn các ảnh. Bạn là tác giả và cần sửa gì thì nhắn shop, shop sẽ sửa.",
    },
    anhChiaSe: "nguon-mau",
    capNhat: "2026-12-29",
  },
} as const;

type ChuTrangTin = Record<keyof typeof trangThongTin, { ten: string; seo: { tieuDe: string; moTa: string } }>;

const tiengAnh: ChuTrangTin = {
  "cach-dat": {
    ten: "How to order",
    seo: {
      tieuDe: "How to order 3D printed shelf decor",
      moTa: "Fill a shelf, message us, check the approval image, pay a deposit, then we print. Prices and lead times for each item, and what to send us.",
    },
  },
  "lam-rieng": {
    ten: "Custom orders",
    seo: {
      tieuDe: "Custom 3D printing to fit your shelf",
      moTa: "Need another size, colour or item? Send the length, depth and height of the spot. We quote a price and print once you agree. One piece is fine.",
    },
  },
  "hoi-dap": {
    ten: "FAQ",
    seo: {
      tieuDe: "FAQ about 3D printed shelf decor",
      moTa: "Do colours match the screen, are plants included, do planters hold water, are colour changes free, how long does it take. Weak points included.",
    },
  },
  "lien-he": {
    ten: "Contact",
    seo: {
      tieuDe: "Contact us to order shelf decor",
      moTa: "Message us on Zalo, Messenger, Instagram or Telegram to order a shelf, ask about an item, get a custom size or report a problem.",
    },
  },
  "nguon-mau": {
    ten: "Design and photo credits",
    seo: {
      tieuDe: "Credits for 3D designs and photos",
      moTa: "Designer, original link and licence for every 3D design on this site, plus where the pictures come from. Designers can ask us for changes.",
    },
  },
};

/** Tên và phần SEO của một trang theo ngôn ngữ. */
export const chuTrangTin = (trang: TrangThongTin, nn: NgonNgu): ChuTrangTin[TrangThongTin] =>
  nn === "en" ? tiengAnh[trang] : trangThongTin[trang];

export type TrangThongTin = keyof typeof trangThongTin;
export const DS_TRANG = Object.keys(trangThongTin) as TrangThongTin[];
/** Thứ tự trên thực đơn và chân trang. Trang ghi công có link riêng ở cuối chân trang. */
export const TRANG_MENU = DS_TRANG.filter((t) => t !== "nguon-mau");
