import type { LoiMuc } from "@/domain/bieu-mau-muc";
import type { NhomHoi } from "@/domain/dieu-khoan";
import type { Ky } from "@/domain/so-luot";

/** Chữ của các phần kệ bày sẵn, hỏi đáp, chính sách và số lượt trong trang quản trị. */

/** Dùng chung cho ba phần là danh sách mục. */
export const chuMuc = {
  moi: "mới",
  bo: (ten: string) => `bỏ “${ten}”`,
  thuTu: "thứ tự",
  daSua: "Đã sửa",
  conSai: "Còn ô chưa đúng",
  deLai: (ds: string) => `Chưa gồm mục đang soạn: ${ds}.`,
  len: "Lên",
  xuong: "Xuống",
  boMuc: "Bỏ",
  boThat: "Bấm lần nữa để bỏ",
  /** Đọc cho người dùng trình đọc màn hình, vì nút nào cũng cùng một chữ. */
  cho: (viec: string, ten: string) => `${viec}, ${ten}`,
  khachThay: (chu: string) => `Khách thấy: ${chu}`,
  tiengAnh: (ten: string) => `${ten} tiếng Anh`,
  moiDong: "Mỗi dòng là một đoạn.",
  so: "Con số cam kết viết trong ngoặc nhọn, web tự điền: {datCocPhanTram}, {suaHinhLan}, {baoLoiNgay}, {giaoHangNgay}. Muốn đổi số thì sửa ở Thông tin shop.",
} as const;

export function cauLoiMuc(loi: LoiMuc, dong?: number): string {
  const dau = dong === undefined ? "" : `Dòng ${dong + 1}: `;
  switch (loi.loai) {
    case "ngan":
      return `${dau}Cần từ ${loi.can} ký tự.`;
    case "dai":
      return `${dau}Nhiều nhất ${loi.can} ký tự.`;
    case "it-muc":
      return `Cần ít nhất ${loi.can} mục.`;
    case "lech-dong":
      return `Bản tiếng Anh cần ${loi.can} dòng như bản tiếng Việt.`;
    case "la-so":
      return `${dau}Không có con số nào tên ${loi.so}.`;
    case "con-tieng-viet":
      return `${dau}Ô này còn chữ tiếng Việt.`;
    case "trung":
      return "Câu này đã có rồi.";
    case "sai":
      return `${dau}Chưa đúng.`;
  }
}

export const chuKeSan = {
  de: "Kệ bày sẵn",
  ta: "Kệ hiện ở trang chủ theo thứ tự này. Chạm vào kệ để đổi món, màu và lời.",
  veDs: "Tất cả kệ",
  xem: "Xem trên web",
  khongCo: "Không tìm thấy kệ này. Có thể kệ đã bị bỏ hoặc đổi địa chỉ.",
  soMon: (so: number, gia: string) => `${so} món, ${gia}`,
  moSan: "Kệ mở sẵn",
  trangChu: "Trang chủ",
  khongOTrangChu: "Không ở trang chủ",
  banCuTa: "Lấy lại một bản thì mọi kệ đổi theo bản đó. Bạn xem lại rồi bấm “Đưa lên web”.",
  conThieu: (so: number) => (so ? `Còn ${so} ô chưa xong` : "Đủ rồi, đưa lên được"),

  moi: {
    nut: "Thêm kệ",
    ten: "Tên kệ mới",
    diaChi: "Địa chỉ trang",
    diaChiTa: "Lên web rồi thì không đổi nữa, vì khách và Google đã lưu link.",
    tao: "Tạo kệ",
    thoi: "Thôi",
    la: "Kệ mới, chưa có trên web.",
    sai: {
      ten: "Tên cần từ 2 ký tự.",
      diaChi: "Địa chỉ chỉ gồm chữ thường không dấu, số và dấu gạch nối.",
      trung: "Địa chỉ này đã có kệ khác dùng.",
    },
  },

  bay: {
    de: "Trên kệ",
    ta: "Cần ít nhất 3 món. Chỉ chọn được món đang nhận đặt và đã có hình trên kệ.",
    xemTruoc: "Kệ này nhìn trên web",
    tang: ["Tầng trên", "Tầng dưới"],
    trong: "Chưa có món nào.",
    mon: "Món",
    mau: "Màu",
    trai: "Sang trái",
    phai: "Sang phải",
    sangTang: ["Xuống dưới", "Lên trên"],
    bo: "Bỏ",
    them: ["Thêm vào tầng trên", "Thêm vào tầng dưới"],
    chonMon: "Chọn món",
    nutThem: "Thêm",
    viTri: (ten: string, thu: number, tang: string) => `${ten}, thứ ${thu}, ${tang.toLowerCase()}`,
    monLa: "Món không còn nhận đặt",
    mauLa: "Màu chưa có hình",
    saiMon: "Món hoặc màu này chưa bày lên kệ được. Chọn lại.",
    itMon: (so: number) => `Kệ cần ít nhất ${so} món.`,
    tuong: "Màu tường",
    link: "Lấy từ link kệ",
    linkTa: "Kéo thả ở trang chủ cho vừa ý, bấm “Chép link kệ”, rồi dán link vào đây.",
    lay: "Lấy kệ này",
    daLay: "Đã lấy món, màu và tường từ link.",
    daLayThieu: (so: number) => `Đã lấy kệ từ link. ${so} món trong link không bày được nữa nên không có ở đây.`,
    linkSai: "Đây không phải link kệ. Link có dạng …/xem-ke?k=…",
  },
  loi: {
    de: "Lời trên trang kệ",
    ta: "Phần “Cách bày” giúp trang lên Google. Viết riêng cho chỗ đặt này, có số đo.",
    cachBay: (i: number) => `Cách bày ${i + 1}`,
    themCach: "Thêm cách bày",
  },
  google: { de: "Trên Google", ta: "Dòng tiêu đề và đoạn tả khi trang hiện ở kết quả tìm kiếm." },
  cho: {
    de: "Chỗ hiện",
    ta: (so: number) => `Trang chủ hiện nhiều nhất ${so} kệ, theo thứ tự trong danh sách.`,
    trangChu: "Hiện ở trang chủ",
    macDinh: "Mở sẵn khi khách vào web lần đầu",
    dangMacDinh: "Muốn đổi thì mở kệ khác rồi đánh dấu ô này ở đó.",
  },
  bo: {
    nut: "Bỏ kệ này",
    nutMoi: "Bỏ kệ đang soạn",
    ta: "Link cũ của kệ sẽ mở sang kệ mở sẵn.",
    khongBo: "Đây là kệ mở sẵn nên chưa bỏ được. Đặt kệ khác làm kệ mở sẵn trước.",
  },
  /** Tên ô, cũng là tên ghi trong lịch sử. */
  o: {
    ten: "Tên kệ",
    tieuDe: "Tiêu đề trang",
    cauTa: "Câu tả",
    moDau: "Mở đầu",
    cachBay: "Cách bày",
    tuong: "Màu tường",
    mon: "Món trên kệ",
    trangChu: "Hiện ở trang chủ",
    macDinh: "Kệ mở sẵn",
    seo: "Google",
    "cachBay.de": "Tên cách bày",
    "cachBay.ta": "Hướng dẫn",
    "seo.tieuDe": "Tiêu đề trên Google",
    "seo.moTa": "Đoạn tả trên Google",
  } as Record<string, string>,
  loiGhi: "chore(noi-dung): sửa kệ bày sẵn",
} as const;

export const chuHoi = {
  de: "Hỏi đáp",
  ta: (so: number) => `Chạm vào câu hỏi để sửa. Trang chủ hiện nhiều nhất ${so} câu có đánh dấu.`,
  nhom: {
    "dat-hang": "Xếp kệ và đặt",
    mon: "Món, màu và cỡ",
    nhua: "Nhựa và cách giữ",
    "giao-doi": "Giao hàng, đổi trả",
  } satisfies Record<NhomHoi, string>,
  them: "Thêm câu hỏi",
  cauMoi: "Câu hỏi mới",
  oTrangChu: "Trang chủ",
  hoiSai: "Câu hỏi cần kết thúc bằng dấu hỏi.",
  banCuTa: "Lấy lại một bản thì mọi câu đổi theo bản đó. Bạn xem lại rồi bấm “Đưa lên web”.",
  o: {
    hoi: "Câu hỏi",
    dap: "Trả lời",
    nhom: "Nhóm",
    trangChu: "Hiện ở trang chủ",
  } as Record<string, string>,
  loiGhi: "chore(noi-dung): sửa hỏi đáp",
} as const;

export const chuChinhSach = {
  de: "Chính sách",
  ta: "Bốn trang ở chân web. Chưa chốt các con số cam kết thì trang còn ghi là bản nháp.",
  veDs: "Tất cả chính sách",
  xem: "Xem trên web",
  khongCo: "Không tìm thấy trang chính sách này.",
  sua: (ngay: string) => `Sửa lần cuối ${ngay}`,
  banCuTa: "Lấy lại một bản thì mọi trang chính sách đổi theo bản đó. Bạn xem lại rồi bấm “Đưa lên web”.",
  dau: { de: "Đầu trang", ta: "Tên ngắn hiện ở chân web và trên đường dẫn." },
  muc: {
    de: "Các mục",
    thu: (i: number) => `Mục ${i + 1}`,
    them: "Thêm mục",
    toi: (duong: string) => `Cuối mục có link tới ${duong}`,
    trong: "Mục cần ít nhất một đoạn hoặc một ý.",
  },
  google: chuKeSan.google,
  o: {
    ten: "Tên ngắn",
    tieuDe: "Tiêu đề trang",
    moDau: "Câu mở đầu",
    muc: "Các mục",
    seo: "Google",
    "muc.de": "Tên mục",
    "muc.doan": "Đoạn",
    "muc.y": "Các ý",
    "muc.dan": "Chữ trên link",
    "seo.tieuDe": "Tiêu đề trên Google",
    "seo.moTa": "Đoạn tả trên Google",
  } as Record<string, string>,
  moiY: "Mỗi dòng là một ý, hiện thành gạch đầu dòng.",
  loiGhi: "chore(noi-dung): sửa chính sách",
} as const;

export const chuSoLuot = {
  de: "Số lượt",
  ta: "Số là lượt, không phải số người, và có cả lượt bạn tự mở. Cloudflare giữ số ba tháng.",
  ky: "Số lượt trong mấy ngày qua",
  kyTen: { 7: "7 ngày", 30: "30 ngày", 90: "90 ngày" } satisfies Record<Ky, string>,
  tong: { xem: "lượt xem trang", nhan: "lượt mở hộp Nhắn shop", gui: "lượt chép tin hoặc mở khung chat" },
  xemAnh: (so: string) => `Trong đó bản tiếng Anh ${so}.`,
  trong: "Chưa có lượt nào trong khoảng này.",
  trang: { de: "Theo trang", ten: "Trang", xem: "Xem", nhan: "Nhắn shop" },
  kenh: { de: "Gửi qua đâu", chep: "Chép lời nhắn" },
  loi: "Chưa đọc được sổ đếm. Phần này chỉ chạy trên web đã lên mạng, bạn thử lại sau ít phút.",
  tenTrang: {
    "/": "Trang chủ",
    "/mon": "Tất cả món",
    "/xem-ke": "Kệ khách gửi nhau",
    "/danh-sach": "Danh sách đã lưu",
  } as Record<string, string>,
  ke: (ten: string) => `Kệ ${ten}`,
  nhom: (ten: string) => `Nhóm ${ten}`,
} as const;
