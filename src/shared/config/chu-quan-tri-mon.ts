import type { LoiMon, OChu, OMon } from "@/domain/bieu-mau-mon";

/** Chữ của phần món trong trang quản trị. */
export const chuMon = {
  de: "Món",
  ta: "Chạm vào món để sửa. Sửa nhiều món rồi đưa lên một lần cũng được.",
  trangThai: { "nhan-dat": "Nhận đặt", "sap-co": "Sắp có" },
  trong: "Chưa có món nào.",
  daSua: "Đã sửa",
  conSai: "Còn ô chưa đúng",
  veDs: "Tất cả món",
  xem: "Xem trên web",
  khongCo: "Không tìm thấy món này. Có thể món đã được đổi địa chỉ.",

  ban: {
    de: "Bán",
    ta: "Món “Sắp có” vẫn có trang riêng nhưng khách chưa đặt được và chưa bày lên kệ được.",
    khachThay: "Khách thấy",
    lam: "Shop làm mất",
    den: "đến",
    ngay: "ngày",
  },
  mau: {
    de: "Màu nhựa",
    ta: "Bỏ một màu thì khách không chọn được màu đó nữa. Muốn thêm màu mới cho shop thì chưa làm ở đây được.",
    chuaAnh: "chưa có ảnh bày lên kệ",
  },
  loi: {
    de: "Lời trên trang món",
    ta: "Câu ngắn, có số đo. Chưa in thử thì đừng ghi món giữ được nước.",
  },
  tiengAnh: {
    ten: "Tiếng Anh",
    xemLai: "Tiếng Việt đã đổi, xem lại câu này",
    dich: "Dịch thử bằng Google",
    nhac: (ds: string) => `Chưa xem lại tiếng Anh: ${ds}.`,
  },
  soDo: {
    de: "Số đo và chất liệu",
    ta: "Đo món đã in bằng thước, không tính cây hay hoa cắm vào. Hình trên kệ vẽ theo chiều cao này.",
  },
  nhom: {
    de: "Nhóm",
    ta: (so: number) => `Nhóm có đủ ${so} món nhận đặt thì mới hiện trên web.`,
  },
  google: {
    de: "Trên Google",
    ta: "Dòng chữ xanh và đoạn tả khi khách tìm thấy món này trên Google. Nhắc tên khách hay gõ, ví dụ “chậu cây để bàn”.",
  },

  o: {
    trangThai: "Trạng thái",
    gia: "Giá",
    giaTu: "Ghi “từ” trước giá, vì giá đổi theo cỡ",
    mau: "Màu nhựa",
    dip: "Nhóm",
    ngayTu: "Làm nhanh nhất",
    ngayDen: "Làm lâu nhất",
    ngangMm: "Ngang",
    sauMm: "Sâu",
    caoMm: "Cao",
    ten: "Tên món",
    cauTa: "Câu tả ngắn",
    moTa: "Mô tả",
    deLamGi: "Để ở đâu, dùng làm gì",
    cachLam: "Cách làm",
    luuY: "Lưu ý",
    khongKem: "Trong ảnh có mà không bán kèm",
    nhua: "Loại nhựa",
    seoTieuDe: "Tiêu đề trên Google",
    seoMoTa: "Đoạn tả trên Google",
  } satisfies Record<Exclude<OMon, `en.${string}`>, string>,

  goiY: {
    cauTa: "Một câu, hiện dưới tên món.",
    moTa: "Mỗi dòng là một đoạn.",
    luuY: "Mỗi dòng là một ý.",
    khongKem: "Ví dụ: cây. Không có thì để trống.",
  } satisfies Partial<Record<OChu, string>> as Partial<Record<OChu, string>>,

  sai: {
    trangThai: "Món có điện chưa có kết luận hợp quy nên chưa mở bán được.",
    gia: "Ghi giá bằng số, từ 1.000đ trở lên. Ví dụ: 129.000",
    giaTu: "",
    mau: "Chọn ít nhất một màu.",
    dip: "Nhóm chưa đúng.",
    ngayTu: "Ghi số ngày, số đầu không lớn hơn số sau.",
    ngayDen: "Ghi số ngày, số đầu không lớn hơn số sau.",
    ngangMm: "Ghi số mm, không có số lẻ.",
    sauMm: "Ghi số mm, không có số lẻ.",
    caoMm: "Ghi số mm, không có số lẻ.",
    ten: "Tên cần từ 2 ký tự.",
    cauTa: "Câu tả cần từ 20 ký tự.",
    moTa: "Cần ít nhất một đoạn, mỗi đoạn từ 40 ký tự.",
    deLamGi: "Cần từ 20 ký tự.",
    cachLam: "Cần từ 20 ký tự.",
    luuY: "Cần ít nhất một ý, mỗi ý từ 8 ký tự.",
    khongKem: "Cần từ 2 ký tự, hoặc để trống.",
    nhua: "Cần từ 3 ký tự.",
    seoTieuDe: "Tiêu đề từ 10 đến 70 ký tự.",
    seoMoTa: "Đoạn tả từ 60 đến 170 ký tự.",
  } satisfies Record<Exclude<OMon, `en.${string}`>, string>,

  loiGhi: "chore(noi-dung): sửa món",
} as const;

const laAnh = (o: OMon): o is `en.${OChu}` => o.startsWith("en.");
const goc = (o: OMon) => o.replace("en.", "") as Exclude<OMon, `en.${string}`>;

export const tenOMon = (o: OMon): string => (laAnh(o) ? `${chuMon.o[goc(o)]} tiếng Anh` : chuMon.o[goc(o)]);

export function cauLoiMon(o: OMon, loi: LoiMon | undefined): string | undefined {
  if (!loi) return undefined;
  if (loi.loai === "thieu") return "Cần có bản tiếng Anh.";
  if (loi.loai === "con-tieng-viet") return "Ô này còn chữ tiếng Việt.";
  if (loi.loai === "lech-doan") return `Bản tiếng Anh cần ${loi.can} dòng như bản tiếng Việt.`;
  if (loi.loai === "ke") {
    const ke = loi.ke.map((k) => `“${k}”`).join(", ");
    return o === "trangThai"
      ? `Kệ bày sẵn ${ke} đang có món này, nên chưa chuyển sang “Sắp có” được. Cần đổi kệ trước, phần sửa kệ sẽ có sau.`
      : `Kệ bày sẵn ${ke} đang dùng màu vừa bỏ. Cần đổi kệ trước, phần sửa kệ sẽ có sau.`;
  }
  return chuMon.sai[goc(o)];
}
