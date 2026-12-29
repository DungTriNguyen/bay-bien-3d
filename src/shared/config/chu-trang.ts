import type { Rong } from "./chu-giao-dien";

/**
 * Chữ của các trang chỉ máy chủ vẽ, bản tiếng Việt. Bản tiếng Anh ở chu-trang.en.ts. Tách khỏi chu-giao-dien.ts để điện thoại không phải tải kèm.
 * Con số cam kết lấy từ dieu-khoan.json, truyền vào qua tham số.
 */
export const chuTrangVi = {
  /** Hiện ở trang có nêu điều khoản, khi dieu-khoan.json còn ghi demo. */
  nhap: "Bản nháp. Shop còn chỉnh nội dung trang này trước khi mở bán.",
  trangChu: {
    moTa: "Tự xếp hộp bút, chậu cây, bình hoa in 3D lên một cái kệ, đổi màu tường, xem tổng tiền rồi nhắn shop đặt cả kệ. Mua lẻ từng món cũng được.",
  },
  tatCaMon: {
    tieuDe: "Đồ decor in 3D để bày kệ, bày bàn",
    moTa: "Hộp đựng bút, chậu cây, bình hoa và đồ trang trí in 3D để bày kệ, bày bàn. Mỗi món ghi giá, số đo dài sâu cao và màu đang có. Đặt từ một cái.",
  },
  cachDat: {
    tieuDe: "Cách đặt",
    moDau:
      "Bạn xếp kệ hoặc chọn một món rồi nhắn shop. Máy chỉ chạy sau khi bạn đã xem hình duyệt, biết giá và đồng ý.",
    buocDe: "Các bước",
    buoc: (coc: number, sua: number, giao: string) => [
      {
        de: "Xếp kệ, hoặc chọn một món",
        ta: "Ở trang chủ, bạn bấm món để bày lên kệ, đổi màu nhựa và màu tường. Tổng tiền đổi theo ngay. Chỉ cần một món thì mở trang món đó.",
      },
      {
        de: "Gửi lời nhắn cho shop",
        ta: "Web soạn sẵn lời nhắn có tên món, màu, giá, mã đối chiếu và link mở lại đúng cái kệ của bạn. Bạn gửi qua kênh chat quen dùng.",
      },
      {
        de: "Xem hình duyệt",
        ta: `Shop gửi hình, giá và ngày giao. Lúc này vẫn đổi màu cho hợp cả kệ được, không tính thêm tiền. Hình sửa ${sua} lần miễn phí.`,
      },
      { de: "Đặt cọc", ta: `Bạn đồng ý thì cọc ${coc}%. Nhận cọc xong máy mới chạy.` },
      {
        de: "Xem ảnh món thật",
        ta: "In xong shop chụp món của bạn gửi xem trước, có gì chưa ổn thì nói ngay lúc này.",
      },
      { de: "Nhận hàng", ta: `Shop gửi đi, thường ${giao} là tới. Phí giao đã báo từ lúc chốt đơn.` },
    ],
    ngayDe: "Món nào làm bao lâu",
    ngayTa: (giao: string) =>
      `Tính từ lúc bạn duyệt hình và cọc. Cộng thêm ${giao} giao hàng. Đặt cả kệ thì shop báo một ngày xong cho cả bộ.`,
    ngayCot: ["Món", "Làm trong", "Giá"],
    hanDe: "Hạn đặt theo dịp",
    hanTa: "Sát lễ thì máy kín và bên giao hàng quá tải, nên shop ngừng nhận trước vài ngày.",
    guiDe: "Nhắn gì để shop trả lời được ngay",
    gui: [
      "Link kệ, tên món hoặc link món trên web.",
      "Màu của từng món. Chưa chắc thì tả màu tường, màu kệ để shop gợi ý.",
      "Số đo chỗ đặt: dài, sâu, cao. Ba con số đó cho biết món có vừa không.",
      "Ngày cần có, và tỉnh thành nơi nhận.",
    ],
    themDe: "Đọc trước khi cọc",
    nut: "Xem các món",
  },
  hoiDap: {
    tieuDe: "Hỏi đáp",
    moDau: "Những điều nên biết trước khi đặt. Chưa thấy câu của bạn thì nhắn shop.",
    nhom: {
      "dat-hang": "Xếp kệ và đặt",
      mon: "Món, màu và cỡ",
      nhua: "Nhựa và cách giữ",
      "giao-doi": "Giao hàng, đổi trả",
    },
    nhua: {
      de: "Nhựa nào cho món nào",
      cot: ["Loại", "Hợp với", "Bắt đầu mềm", "Lưu ý"],
      bang: [
        ["PLA", "Đồ để trên kệ, trên bàn trong nhà", "khoảng 60°C", "Tránh nắng gắt và xe hơi đóng kín giữa trưa"],
        ["PETG", "Món gần nước hoặc để ngoài hiên", "khoảng 80°C", "Dẻo hơn PLA, mặt hơi bóng"],
      ],
    },
  },
  lienHe: {
    tieuDe: "Nhắn shop",
    moDau: "Shop nhận đơn và trả lời qua khung chat, để hình duyệt, giá và ngày giao đều còn lưu lại cho cả hai bên.",
    kenhDe: "Chọn kênh bạn quen dùng",
    kenhTa: "Bấm vào thì web mở sẵn ô soạn tin. Bạn viết xong rồi gửi.",
    viecDe: "Bạn cần việc gì",
    viec: {
      ke: "Xếp kệ rồi đặt cả kệ",
      hoi: "Hỏi về một món",
      rieng: "Cần cỡ khác, màu khác, món khác",
      nhieu: "Đặt nhiều món giống nhau",
      loi: "Báo món bị lỗi",
    },
  },
  lamRieng: {
    tieuDe: "Làm riêng cho kệ nhà bạn",
    moDau:
      "Cần cỡ khác, màu khác, hoặc món chưa có trên web thì gửi shop số đo chỗ đặt: dài, sâu, cao. Shop xem làm được không, báo giá, bạn đồng ý rồi máy mới chạy. Nhận từ một cái.",
    formDe: "Kể cho shop nghe",
    doDe: "Đo chỗ đặt ra sao",
    do: [
      "Dài: đo dọc mép kệ, chỉ lấy đoạn bạn định bày món.",
      "Sâu: đo từ mép trước vào tới tường hoặc lưng kệ.",
      "Cao: đo từ mặt kệ lên đáy tầng trên. Có cắm cây hay hoa thì nói thêm cây cao bao nhiêu.",
      "Số đo là của chỗ trống, không phải của món. Shop tự trừ hao cho dễ nhấc ra.",
    ],
    nhanDe: "Bạn gửi được gì",
    nhan: [
      {
        de: "Ảnh cái kệ",
        ta: "Chụp thẳng, thấy trọn tầng kệ. Để cạnh đó cây thước hoặc điện thoại cho shop đoán cỡ.",
      },
      { de: "Hình phác tay", ta: "Vẽ bút bi trên giấy cũng được, ghi chiều dài, sâu, cao mong muốn." },
      {
        de: "Tệp 3D",
        ta: "STL, 3MF hoặc STEP. Tệp tải trên mạng thì gửi kèm link gốc để shop xem giấy phép có cho in bán không.",
      },
      {
        de: "Link món trên web",
        ta: "Muốn giống món đang có nhưng cỡ khác, màu khác thì gửi link món đó kèm số đo.",
      },
    ],
    giaDe: "Giá tính ra sao",
    gia: [
      "Tùy công dựng hình, cỡ món, lượng nhựa và số giờ máy chạy. Đặt nhiều cái giống nhau thì công dựng hình chỉ tính một lần.",
      "Chỉ đổi sang màu nhựa shop đang có thì giá không đổi.",
      "Shop báo giá trước khi bắt tay làm. Bạn thấy không hợp thì thôi.",
    ],
    khongDe: "Shop không nhận",
    khong: [
      "Nhân vật, logo, mẫu của người khác khi bạn chưa có quyền dùng.",
      "Vũ khí, bộ phận vũ khí và đồ dễ gây thương tích.",
      "Đồ đựng thức ăn, đồ cho trẻ nhỏ cầm chơi.",
      "Đồ chịu lực lớn hoặc chịu nóng, như phụ tùng xe, đế nồi.",
    ],
  },
  chinhSach: {
    khac: "Chính sách khác",
  },
  nguonMau: {
    tieuDe: "Nguồn mẫu và ảnh",
    moDau:
      "Các món trên web in từ mẫu của những tác giả chia sẻ trên mạng, loại giấy phép cho in bán và cho chỉnh sửa. Trang này ghi tên từng người.",
    mauDe: "Mẫu in",
    mauTa: "Bấm tên mẫu để tới trang gốc của tác giả.",
    doiDe: "Shop đổi gì trên mẫu",
    doi: [
      "Đổi màu nhựa, phóng to hoặc thu nhỏ theo món bạn đặt.",
      "Mẫu gốc ghi CC BY-SA thì tệp shop chỉnh cũng theo đúng giấy phép đó.",
      "Không tác giả nào ở đây bảo trợ hay liên kết với shop. Hỏi về món đã đặt thì bạn nhắn shop, đừng nhắn tác giả.",
    ],
    anhDe: "Ảnh",
    anhMon:
      "Ảnh có nhãn “Ảnh tác giả” là ảnh bản in của chính tác giả mẫu. Shop tách nền các ảnh đó để bày lên kệ, và sẽ thay bằng ảnh món shop in.",
    anhKhac: "Các ảnh khác lấy từ nguồn dưới đây.",
    tacGiaDe: "Bạn là tác giả?",
    tacGiaTa:
      "Bạn muốn sửa cách ghi tên, đổi link, hoặc muốn shop thôi dùng mẫu và ảnh của bạn thì nhắn shop, shop sẽ sửa.",
  },
  danhSach: {
    moTa: "Các món bạn đã lưu trên máy này, kèm màu và số lượng. Gửi shop một lần cho cả danh sách, không cần tài khoản, không trả tiền trên web.",
    ta: "Lưu trên máy này, không cần tài khoản. Gửi shop một lần cho cả danh sách.",
  },
} as const;

export type ChuTrang = Rong<typeof chuTrangVi>;
