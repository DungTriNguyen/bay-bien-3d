import type { DuLieuTho } from "@/data";

/**
 * Bộ dữ liệu giả để thử luật. Không lấy từ src/content, nên đổi hàng thật không làm hỏng bài thử.
 * Bốn món, hai nhóm (nhóm sau thiếu món nên phải ẩn), hai kệ.
 */
const doan = "Đoạn văn mẫu đủ dài để qua phần kiểm của dữ liệu, không nói về món nào có thật.";
const seo = (ten: string) => ({ tieuDe: `Tiêu đề mẫu của ${ten}`, moTa: `Mô tả mẫu của ${ten}. ${doan}` });
const thongSo = (ma: string) => ({ ma, rong: 400, cao: 500, co: [160, 400], nen: "#eeeeee" });

const chung = {
  cauTa: "Một câu tả ngắn cho món mẫu.",
  moTa: [doan],
  deLamGi: "Để thử phần kiểm dữ liệu.",
  cachLam: "In từng lớp rồi chà mép.",
  luuY: ["Chỉ là dữ liệu giả."],
  capNhat: "2027-01-01",
  trangThai: "nhan-dat",
  soDo: { ngangMm: 80, sauMm: 80, caoMm: 100 },
  nhua: "PLA",
  soNgay: [2, 3],
  quyenThietKe: "tu-ve",
  demo: true,
};
const anhTam = (tep: string) => [{ tep, ta: "Ảnh mẫu của một món giả", loai: "tac-gia" }];

export const monKhac = {
  ...chung,
  slug: "hop-khac",
  ma: "P4-901",
  ten: "Hộp mẫu khắc được",
  seo: seo("hộp"),
  dip: ["nhom-du", "nhom-thieu"],
  gia: 100000,
  mau: ["xam", "kem"],
  ke: { xam: { tep: "ke-hop-xam", caoAnhMm: 100 }, kem: { tep: "ke-hop-kem", caoAnhMm: 100 } },
  khac: { nhan: "Chữ trên hộp", goiY: "Nhà An", rongMm: 60, caoMm: 12, phong: ["lon"], kieu: [{ id: "chim" }] },
  anh: anhTam("hop-1"),
  quyenThietKe: "giay-phep-ban",
  thietKe: {
    ten: "Sample box",
    tacGia: "Tác giả mẫu",
    link: "https://www.printables.com/model/1",
    giayPhep: "CC BY 4.0",
  },
};
export const monChau = {
  ...chung,
  slug: "chau-mau",
  ma: "P4-902",
  ten: "Chậu mẫu",
  seo: seo("chậu"),
  dip: ["nhom-du"],
  gia: 250000,
  /** Màu đất có bán nhưng chưa có ảnh tách nền, nên không bày lên kệ được. */
  mau: ["xam", "dat"],
  khongKem: "cây",
  ke: { xam: { tep: "ke-chau-xam", caoAnhMm: 240 } },
  anh: anhTam("chau-1"),
};
export const monBinh = {
  ...chung,
  slug: "binh-mau",
  ma: "P4-903",
  ten: "Bình mẫu",
  seo: seo("bình"),
  dip: ["nhom-du", "nhom-thieu"],
  gia: 70000,
  mau: ["kem"],
  ke: { kem: { tep: "ke-binh-kem", caoAnhMm: 100 } },
  anh: anhTam("binh-1"),
};
export const monSapCo = {
  ...chung,
  slug: "sap-co-mau",
  ma: "P4-904",
  ten: "Món mẫu sắp có",
  seo: seo("món sắp có"),
  dip: ["nhom-du"],
  gia: 90000,
  mau: ["xam"],
  ke: { xam: { tep: "ke-hop-xam", caoAnhMm: 100 } },
  trangThai: "sap-co",
  anh: anhTam("hop-1"),
};
export const dsMon: ({ slug: string } & Record<string, unknown>)[] = [monSapCo, monKhac, monChau, monBinh];

const nhom = (slug: string, thuTu: number, monDau: string[]) => ({
  slug,
  ten: `Nhóm ${slug}`,
  tieuDe: `Nhóm mẫu ${slug}`,
  cauTa: "Câu tả của nhóm mẫu.",
  moDau: [doan],
  seo: seo(slug),
  capNhat: "2027-01-02",
  anhBia: anhTam("chau-1")[0],
  monDau,
  thuTu,
});

export const keMot = {
  slug: "ke-mot",
  ten: "Kệ một",
  tieuDe: "Kệ mẫu số một",
  cauTa: "Câu tả của kệ mẫu.",
  moDau: [doan],
  cachBay: [
    { de: "Món cao đứng sau", ta: doan },
    { de: "Chừa khoảng trống", ta: doan },
  ],
  tuong: "troi",
  mon: [
    { slug: "hop-khac", mau: "xam", tang: 0, x: 200 },
    { slug: "chau-mau", mau: "xam", tang: 0, x: 700 },
    { slug: "hop-khac", mau: "xam", tang: 1, x: 100 },
    { slug: "binh-mau", mau: "kem", tang: 1, x: 500 },
  ],
  macDinh: true,
  thuTu: 2,
  seo: seo("kệ một"),
  capNhat: "2027-01-03",
};
export const keHai = {
  ...keMot,
  slug: "ke-hai",
  ten: "Kệ hai",
  tuong: "bo",
  mon: keMot.mon.map(({ slug, mau, tang }) => ({ slug, mau, tang })),
  macDinh: false,
  thuTu: 1,
  seo: seo("kệ hai"),
};

export const hoiMau = {
  hoi: "Bao lâu thì nhận được?",
  dap: "Giao trong {giaoHangNgay}, cọc {datCocPhanTram}%, sửa hình {suaHinhLan} lần.",
  nhom: "dat-hang",
};

export const duLieuMau: DuLieuTho = {
  mon: dsMon,
  ke: [keMot, keHai],
  dip: [nhom("nhom-du", 1, ["binh-mau"]), nhom("nhom-thieu", 2, [])],
  mau: [
    { id: "xam", ten: "Xám đá", hex: "#777777" },
    { id: "kem", ten: "Kem", hex: "#eeddcc" },
    { id: "dat", ten: "Nâu đất", hex: "#885533" },
  ],
  anh: Object.fromEntries(
    ["hop-1", "chau-1", "binh-1", "ke-hop-xam", "ke-hop-kem", "ke-chau-xam", "ke-binh-kem"].map((t, i) => [
      t,
      thongSo(`0000000${i}`),
    ]),
  ),
  hoiDap: [hoiMau],
  dieuKhoan: {
    demo: true,
    baoLoiNgay: 7,
    datCocPhanTram: 50,
    suaHinhLan: 2,
    giaoHangNgay: [1, 3],
    capNhat: "2027-01-03",
  },
  shop: {
    kenh: { zalo: "https://zalo.me/0900000000", messenger: null, instagram: null, telegram: null },
    nguoiBan: { ten: "Người bán mẫu", diaChi: null, maSoThue: null },
  },
  chinhSach: [
    {
      slug: "doi-tra",
      ten: "Đổi trả",
      tieuDe: "Đổi trả mẫu",
      moDau: doan,
      seo: seo("đổi trả"),
      capNhat: "2027-01-04",
      muc: [{ de: "Báo lỗi", doan: ["Báo lỗi trong {baoLoiNgay} ngày từ lúc bạn nhận món."] }],
    },
  ],
  nguonAnh: [],
};
