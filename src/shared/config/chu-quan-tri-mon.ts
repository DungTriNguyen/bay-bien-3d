import type { LoiMon, OChu, OMon } from "@/domain/bieu-mau-mon";
import type { AnhMon, ConThieu } from "@/domain/mon";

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

  moi: {
    nut: "Thêm món",
    de: "Món đang soạn",
    con: (so: number) => (so ? `Còn ${so} ô chưa xong` : "Đủ rồi, đưa lên được"),
    ten: "Tên món mới",
    diaChi: "Địa chỉ trang",
    diaChiTa: "Lên web rồi thì không đổi nữa, vì khách và Google đã lưu link.",
    tao: "Tạo món",
    thoi: "Thôi",
    bo: "Bỏ món đang soạn",
    la: "Món mới, chưa có trên web.",
    nhac: (ds: string) => `Chưa gồm món đang soạn: ${ds}.`,
    sai: {
      ten: "Tên cần từ 2 ký tự.",
      diaChi: "Địa chỉ chỉ gồm chữ thường không dấu, số và dấu gạch nối.",
      trung: "Địa chỉ này đã có món khác dùng.",
    },
  },

  ban: {
    de: "Bán",
    ta: "Món “Sắp có” vẫn có trang riêng nhưng khách chưa đặt được và chưa bày lên kệ được.",
    khachThay: "Khách thấy",
    lam: "Shop làm mất",
    den: "đến",
    ngay: "ngày",
  },
  dien: {
    ta: "Căn cứ nào, xem ngày nào. Chỉ shop đọc, không hiện trên web. Chưa có thì món chưa nhận đặt được.",
  },
  anh: {
    de: "Ảnh",
    ta: "Ảnh đầu hiện ở danh sách món. Ảnh đã đưa lên thì ở lại trong lịch sử công khai trên GitHub, nên đừng để lọt mặt người hay giấy tờ.",
    them: "Thêm ảnh",
    dang: "Đang xử lý ảnh",
    thu: (i: number) => (i === 1 ? "Ảnh 1, ảnh đầu" : `Ảnh ${i}`),
    o: { ta: "Ảnh chụp gì", en: "Ảnh chụp gì, tiếng Anh", loai: "Đây là" },
    taVd: "Ví dụ: Chậu sáu cạnh màu kem trồng sen đá, đặt trên bệ cửa sổ",
    loai: {
      that: "Ảnh món shop in",
      "xem-thu": "Hình dựng trên máy",
      "tac-gia": "Ảnh của tác giả mẫu",
      tam: "Ảnh minh họa",
    } satisfies Record<AnhMon["loai"], string>,
    lenDau: "Đưa lên đầu",
    bo: "Bỏ ảnh",
    /** Đọc cho người dùng trình đọc màn hình, vì nút nào cũng cùng một chữ. */
    choAnh: (viec: string, i: number) => `${viec}, ảnh ${i}`,
    loi: {
      "khong-doc": "Không mở được tệp này. Chọn ảnh JPEG, PNG hoặc WebP.",
      "khong-tach":
        "Chưa tách nền được ảnh này. Chụp lại trên nền trơn, hoặc tự tách trước: trên iPhone mở ứng dụng Ảnh, nhấn giữ vào món, chọn Chia sẻ rồi Lưu hình ảnh, sau đó chọn ảnh đó ở đây.",
      mang: "Chưa tới được máy chủ. Bạn thử lại sau ít phút.",
      "khong-quyen": "Khóa GitHub không ghi được vào repo này. Bạn bấm Thoát rồi vào lại bằng khóa khác.",
    },
  },
  hinh: {
    de: "Hình trên kệ",
    ta: "Mỗi màu một hình. Chụp thẳng ngang món, nền trơn, chừa khoảng trống quanh món. Trang tự tách nền và cắt sát.",
    chon: "Chọn ảnh",
    thay: "Thay hình",
    dang: "Đang tách nền",
    chuaMau: "Chọn màu nhựa trước, rồi thêm hình cho từng màu.",
    cao: "Cả hình cao",
    caoTa: "Tính cả cây, bút cắm trong món. Để trống là bằng chiều cao món.",
    cham: "Món chạm mép ảnh, có thể bị chụp thiếu. Xem lại hình bên cạnh.",
    choMau: (viec: string, mau: string) => `${viec}, màu ${mau}`,
  },
  that: {
    de: "Hàng mẫu hay món thật",
    ta: "Món thật cần bốn thứ: ngày in thử, ảnh món shop in, hình trên kệ và không còn ảnh của tác giả mẫu. Còn thiếu thì trang ghi rõ là hàng mẫu và không lên Google.",
    ngayTa: "Ghi ngày này nghĩa là shop đã đo lại số đo và tính lại giá.",
    du: "Đã đủ, món này là món thật.",
    thieu: "Còn thiếu:",
    con: {
      "ngay-in": "Ngày in thử",
      "anh-that": "Ít nhất một ảnh món shop in",
      "anh-nguoi-khac": "Bỏ các ảnh của tác giả mẫu",
      "hinh-ke": "Hình trên kệ cho ít nhất một màu",
    } satisfies Record<ConThieu, string>,
  },
  thietKe: {
    de: "Mẫu in",
    ta: "Mẫu lấy trên mạng thì giấy phép phải cho bán và cho sửa, web chỉ nhận ba loại trong danh sách. Tên tác giả hiện ở trang món.",
    quyen: { "tu-ve": "Shop tự vẽ", "giay-phep-ban": "Mẫu của người khác, có giấy phép" },
    chonGiayPhep: "Chọn giấy phép",
  },
  mau: {
    de: "Màu nhựa",
    ta: "Bỏ một màu thì khách không chọn được màu đó nữa. Muốn thêm màu mới cho shop thì chưa làm ở đây được.",
    chuaAnh: "chưa có hình trên kệ",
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
    anh: "Ảnh",
    ke: "Hình trên kệ",
    ngayInThu: "Ngày in thử",
    dien: "Món có điện, kể cả chạy pin",
    ketLuan: "Kết luận hợp quy",
    quyen: "Quyền dùng mẫu",
    tkTen: "Tên mẫu",
    tkTacGia: "Tác giả",
    tkLink: "Link trang mẫu",
    tkGiayPhep: "Giấy phép",
    tkGoc: "Mẫu mà tác giả đã dựa vào",
  } satisfies Record<Exclude<OMon, `en.${string}`>, string>,

  goiY: {
    cauTa: "Một câu, hiện dưới tên món.",
    moTa: "Mỗi dòng là một đoạn.",
    luuY: "Mỗi dòng là một ý.",
    khongKem: "Ví dụ: cây. Không có thì để trống.",
    nhua: "Ví dụ: PLA mờ.",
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
    anh: "Món cần ít nhất một ảnh.",
    ke: "Chiều cao cả hình ghi bằng số mm, không thấp hơn chiều cao món.",
    ngayInThu: "Ngày chưa đúng.",
    dien: "",
    ketLuan: "Cần từ 10 ký tự, hoặc để trống.",
    quyen: "",
    tkTen: "Cần tên mẫu như trên trang gốc.",
    tkTacGia: "Cần tên tác giả.",
    tkLink: "Dán link bắt đầu bằng https://",
    tkGiayPhep: "Chọn một giấy phép. Loại khác thì shop không được bán.",
    tkGoc: "Mỗi dòng đủ bốn phần: tên | tác giả | link | giấy phép.",
  } satisfies Record<Exclude<OMon, `en.${string}`>, string>,

  tkGocTa: "Mỗi dòng một mẫu: tên | tác giả | link | giấy phép. Không có thì để trống.",
  monMoi: "món mới",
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
  if (loi.loai === "mat-hinh") return "Một hình chưa đưa lên không còn trong máy này. Bạn chọn lại ảnh.";
  if (loi.loai === "anh")
    return `Ảnh ${loi.thu}: ${
      {
        ta: "câu tả tiếng Việt cần từ 12 ký tự.",
        en: "câu tả tiếng Anh cần từ 12 ký tự.",
        "con-tieng-viet": "câu tả tiếng Anh còn chữ tiếng Việt.",
        "khong-quyen": "món shop tự vẽ thì không có ảnh của tác giả mẫu. Đổi loại ảnh, hoặc ghi mẫu gốc ở mục Mẫu in.",
        mat: "ảnh chưa đưa lên mà không còn trong máy này. Bỏ ảnh rồi thêm lại.",
      }[loi.ly]
    }`;
  if (loi.loai === "ke") {
    const ke = loi.ke.map((k) => `“${k}”`).join(", ");
    return o === "trangThai"
      ? `Kệ bày sẵn ${ke} đang có món này, nên chưa chuyển sang “Sắp có” được. Cần đổi kệ trước, phần sửa kệ sẽ có sau.`
      : `Kệ bày sẵn ${ke} đang dùng màu vừa bỏ. Cần đổi kệ trước, phần sửa kệ sẽ có sau.`;
  }
  return chuMon.sai[goc(o)];
}
