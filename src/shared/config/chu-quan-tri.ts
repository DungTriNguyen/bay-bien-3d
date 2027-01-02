import type { Truong } from "@/domain/bieu-mau-shop";
import type { Kenh } from "@/domain/kenh";
import { TEN_REPO } from "./quan-tri";

/** Chữ của trang quản trị. Chỉ chủ shop đọc nên không có bản tiếng Anh (ADR-008). */
export const chuQuanTri = {
  ten: "Quản trị web",
  moWeb: "Mở web",
  thoat: "Thoát",
  dangMo: "Đang mở",
  thuLai: "Thử lại",
  phan: "Các phần quản trị",

  vao: {
    ta: "Chỉ bạn vào được. Trang cần một khóa GitHub để ghi nội dung, mỗi máy dán một lần.",
    buoc: [
      {
        de: "Tạo khóa trên GitHub",
        ta: "GitHub mở trang đã điền sẵn tên, hạn một năm và quyền ghi nội dung.",
      },
      {
        de: "Chọn đúng một repo",
        ta: `Ở mục Repository access, chọn “Only select repositories” rồi chọn ${TEN_REPO}. Kéo xuống cuối, bấm “Generate token”.`,
      },
      {
        de: "Dán khóa vào đây",
        ta: "GitHub chỉ cho xem khóa một lần. Đừng gửi khóa cho ai, kể cả trong khung chat.",
      },
    ],
    tao: "Mở GitHub để tạo khóa",
    o: "Khóa GitHub",
    nut: "Vào",
    dang: "Đang kiểm khóa",
    loi: {
      sai: "Khóa chưa đúng. Khóa bắt đầu bằng github_pat_, bạn chép đủ cả dòng rồi dán lại.",
      "loai-cu": "Đây là khóa loại cũ, mở được mọi repo của bạn nên trang không nhận. Bạn tạo khóa mới ở bước 1.",
      "khong-quyen": `Khóa này chưa ghi được vào ${TEN_REPO}. Ở bước 2, bạn chọn đúng repo và giữ quyền Contents là Read and write.`,
      mang: "Chưa tới được GitHub. Bạn thử lại sau ít phút.",
    },
    hetHan: "Khóa cũ đã hết hạn hoặc đã bị xóa. Bạn tạo khóa mới rồi dán vào đây, phần đang sửa vẫn còn.",
    matMay: "Mất máy hay lộ khóa thì xóa khóa trên GitHub, máy đó hết vào được.",
    dsKhoa: "Xem các khóa đã tạo",
  },

  shop: {
    de: "Thông tin shop",
    ta: "Sửa xong bấm “Đưa lên web”, khoảng 2 phút sau khách thấy bản mới.",
    congKhai:
      "Mọi thứ ghi ở đây ai cũng đọc được, cả trên web lẫn trên GitHub, kể cả bản cũ. Đừng ghi giá vốn hay thông tin khách.",
    kenh: {
      de: "Kênh nhắn tin",
      ta: "Kênh để trống thì web ghi tên kênh nhưng chưa bấm được.",
      vd: {
        zalo: "Số điện thoại, hoặc link zalo.me",
        messenger: "Link trang Facebook, hoặc tên trang",
        instagram: "Tên tài khoản, hoặc link trang",
        telegram: "Tên tài khoản, hoặc link t.me",
      } satisfies Record<Kenh, string>,
      thu: "Mở thử",
    },
    nguoiBan: {
      de: "Người bán",
      ta: "Hiện ở chân trang và trang Liên hệ. Để trống thì web ghi “đang cập nhật”.",
      maSoThueTa: "Mã số thuế 12 số cũng là số định danh cá nhân của bạn. Cân nhắc trước khi đưa lên web.",
    },
    camKet: {
      de: "Con số cam kết",
      ta: "Đổi ở đây thì trang Cách đặt, Hỏi đáp, Chính sách và trang từng món đổi theo.",
      daChotTa: "Chưa chốt thì các trang đó ghi là bản nháp và không lên Google.",
      giao: "Giao hàng mất",
      den: "đến",
    },
    donVi: {
      datCocPhanTram: "%",
      suaHinhLan: "lần",
      baoLoiNgay: "ngày",
      giaoDen: "ngày",
    } satisfies Partial<Record<Truong, string>>,
  },

  /** Tên từng ô, cũng là tên ghi trong lịch sử. */
  o: {
    zalo: "Zalo",
    messenger: "Messenger",
    instagram: "Instagram",
    telegram: "Telegram",
    ten: "Tên người bán",
    diaChi: "Địa chỉ",
    maSoThue: "Mã số thuế",
    datCocPhanTram: "Đặt cọc",
    suaHinhLan: "Sửa hình không tính tiền",
    baoLoiNgay: "Báo lỗi trong",
    giaoTu: "Giao nhanh nhất",
    giaoDen: "Giao lâu nhất",
    daChot: "Đã chốt các con số này",
  } satisfies Record<Truong, string>,

  loiO: {
    zalo: "Chưa đúng. Ví dụ: 0912345678 hoặc https://zalo.me/0912345678",
    messenger: "Chưa đúng. Ví dụ: facebook.com/ten.trang. Link chia sẻ thì không dùng được.",
    instagram: "Chưa đúng. Ví dụ: @ten_tai_khoan",
    telegram: "Chưa đúng. Ví dụ: @ten_tai_khoan",
    ten: "Tên từ 2 đến 120 ký tự.",
    diaChi: "Địa chỉ từ 8 đến 200 ký tự.",
    maSoThue: "Mã số thuế có 10 hoặc 12 số, chi nhánh thêm gạch nối và 3 số.",
    datCocPhanTram: "Từ 0 đến 100.",
    suaHinhLan: "Từ 1 đến 20.",
    baoLoiNgay: "Từ 1 đến 90.",
    giaoTu: "Từ 1 đến 60, số đầu không lớn hơn số sau.",
    giaoDen: "Từ 1 đến 60, số đầu không lớn hơn số sau.",
    daChot: "",
  } satisfies Record<Truong, string>,

  dua: {
    vung: "Đưa lên web",
    daSua: (ds: string) => `Đã sửa: ${ds}.`,
    bo: "Bỏ phần đã sửa",
    boThat: "Bấm lần nữa để bỏ",
    nut: "Đưa lên web",
    dang: "Đang đưa lên",
    cho: "Đã lưu. Web đang dựng bản mới, khoảng 2 phút.",
    xong: "Web đã đổi sang bản mới.",
    lau: "Đã lưu nhưng web chưa đổi. Nếu vài phút nữa vẫn vậy thì bản mới bị lỗi lúc dựng, khách vẫn thấy bản cũ. Bạn có thể lấy lại bản trước ở cuối trang.",
    conSai: "Còn ô chưa đúng, bạn sửa rồi bấm lại.",
    vuong: (tin: string) => `Chưa đưa lên được vì web sẽ không dựng được. ${tin}`,
    loi: {
      "xung-dot":
        "Nội dung vừa được đổi ở nơi khác. Trang đã lấy bản mới, phần bạn sửa vẫn còn. Xem lại rồi bấm lần nữa.",
      "khong-quyen": "Khóa GitHub không ghi được vào repo này. Bạn bấm Thoát rồi vào lại bằng khóa khác.",
      mang: "Chưa tới được GitHub, phần đã sửa vẫn còn trong máy. Bạn thử lại sau ít phút.",
      hong: "Không đọc được nội dung trên GitHub. Tệp có thể đang sai, web vẫn chạy bản cũ.",
    },
  },

  banCu: {
    de: "Bản cũ",
    ta: "Lấy lại một bản thì các ô phía trên đổi theo bản đó. Bạn xem lại rồi bấm “Đưa lên web”.",
    taMon: "Lấy lại một bản thì mọi món đổi theo bản đó, cả ảnh. Bạn xem lại rồi bấm “Đưa lên web”.",
    mo: "Xem các bản cũ",
    dangDung: "Đang dùng",
    lay: "Lấy lại",
    layTa: (luc: string) => `Lấy lại bản ${luc}`,
    giong: "Bản này giống bản đang dùng.",
  },
  /** Dòng đầu của lời ghi trong lịch sử. Dòng sau là tên các ô đã sửa. */
  loiGhi: "chore(noi-dung): sửa thông tin shop",
} as const;

export type LoiDua = keyof typeof chuQuanTri.dua.loi;
