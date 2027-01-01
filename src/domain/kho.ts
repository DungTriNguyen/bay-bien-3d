import { z } from "zod";
import { laAnhShop } from "./anh-shop";
import { chinhSachSchema, dienSo, type ChinhSach, type ChinhSachDayDu, type MucDayDu } from "./bai-viet";
import { ghepBanDich } from "./ban-dich";
import { dieuKhoanSchema, hoiDapSchema, type DieuKhoan, type HoiDap } from "./dieu-khoan";
import { danDeu, taoTu, X_TOI_DA, type Khung } from "./ke";
import { keBaySanSchema, monTu, type KeBaySan, type KeBaySanDayDu, type MonTu } from "./ke-bay-san";
import { xepDip } from "./lich";
import {
  dipSchema,
  mauNhuaSchema,
  monSchema,
  nguonAnhSchema,
  thongSoAnhSchema,
  type AnhDayDu,
  type AnhMon,
  type Dip,
  type DipDayDu,
  type Mon,
  type MonDayDu,
  type NguonAnh,
} from "./mon";
import type { NgonNgu } from "./ngon-ngu";
import type { TenTep } from "./quan-tri";
import { shopSchema, type ThongTinShop } from "./shop";
import { tongKe } from "./tin-ke";

/** Kiểm và ghép toàn bộ nội dung. Chạy lúc dựng web, và chạy ở trang quản trị trước khi đưa bản mới lên. */

/** Nhóm có ít hơn chừng này món nhận đặt thì ẩn, để không có trang trống. */
export const MON_TOI_THIEU = 3;

/** Cách mọi trang hỏi dữ liệu. Sau này đổi sang D1 thì viết lại phần ruột, trang không phải sửa. */
export interface Kho {
  dsMon(): Promise<MonDayDu[]>;
  mon(slug: string): Promise<MonDayDu | null>;
  /** Nhóm đủ món để hiện, nhóm có lễ đang nhận và gần ngày đứng trước. */
  dsDip(luc?: number): Promise<DipDayDu[]>;
  dip(slug: string): Promise<DipDayDu | null>;
  monCuaDip(slug: string): Promise<MonDayDu[]>;
  /** Mọi món bày được lên kệ và đang nhận đặt, theo thứ tự trong mon.json. */
  tuKe(): Promise<MonTu[]>;
  /** Thêm cả món tạm chưa nhận đặt, chỉ để vẽ lại kệ trong link cũ. */
  tuXem(): Promise<MonTu[]>;
  dsKe(): Promise<KeBaySanDayDu[]>;
  ke(slug: string): Promise<KeBaySanDayDu | null>;
  /** Kệ khách thấy khi mở web lần đầu. */
  keMacDinh(): Promise<KeBaySanDayDu>;
  anh(a: AnhMon): AnhDayDu;
  hoiDap(): Promise<HoiDap[]>;
  dieuKhoan(): Promise<DieuKhoan>;
  /** Link các kênh chat và thông tin người bán. */
  shop(): Promise<ThongTinShop>;
  dsChinhSach(): Promise<ChinhSachDayDu[]>;
  nguonAnh(): Promise<NguonAnh[]>;
}

export type DuLieuTho = Record<
  "mon" | "ke" | "dip" | "mau" | "anh" | "hoiDap" | "dieuKhoan" | "shop" | "chinhSach" | "nguonAnh",
  unknown
>;

/** Điền các con số của dieu-khoan.json vào mọi câu chữ trong một khối dữ liệu. */
function dienHet<T>(x: T, khoan: DieuKhoan, nn: NgonNgu): T {
  if (typeof x === "string") return dienSo(x, khoan, nn) as T;
  if (Array.isArray(x)) return x.map((y: unknown) => dienHet(y, khoan, nn)) as T;
  if (x && typeof x === "object")
    return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, dienHet(y as unknown, khoan, nn)])) as T;
  return x;
}

/** Khung điện thoại phổ biến, để dàn đều kệ bày sẵn lúc build. Vị trí lưu theo tỉ lệ nên máy khác vẫn đúng. */
const KHUNG_MAU: Khung = { rong: 390, cao: 560, hep: true };

function kiemTrung(ten: string, ds: string[]): void {
  const trung = ds.filter((x, i) => ds.indexOf(x) !== i);
  if (trung.length) throw new Error(`${ten} bị trùng: ${[...new Set(trung)].join(", ")}`);
}

/** Kiểm toàn bộ dữ liệu rồi ghép lại. Sai chỗ nào thì ném lỗi, build dừng ngay. */
export function taoKho(tho: DuLieuTho, nn: NgonNgu = "vi"): Kho {
  const dsMon: Mon[] = z.array(monSchema).parse(tho.mon);
  const dsDip: Dip[] = z.array(dipSchema).parse(tho.dip);
  const mau = new Map(
    z
      .array(mauNhuaSchema)
      .parse(tho.mau)
      .map((m) => [m.id, m]),
  );
  const dsKeTho: KeBaySan[] = z.array(keBaySanSchema).parse(tho.ke);
  const anhGoc = z.record(z.string(), thongSoAnhSchema).parse(tho.anh);
  const dsNguonAnh = z.array(nguonAnhSchema).parse(tho.nguonAnh);
  const khoan = dieuKhoanSchema.parse(tho.dieuKhoan);
  const thongTinShop = shopSchema.parse(tho.shop);
  const hoi = dienHet(z.array(hoiDapSchema).parse(tho.hoiDap), khoan, nn);
  const dsChinhSach: ChinhSach[] = dienHet(z.array(chinhSachSchema).parse(tho.chinhSach), khoan, nn);
  const coSeo = [...dsMon, ...dsKeTho, ...dsDip, ...dsChinhSach];

  kiemTrung(
    "Mã món",
    dsMon.map((m) => m.ma),
  );
  kiemTrung(
    "Địa chỉ món",
    dsMon.flatMap((m) => [m.slug, ...m.slugCu]),
  );
  kiemTrung(
    "Địa chỉ kệ",
    dsKeTho.flatMap((k) => [k.slug, ...k.slugCu]),
  );
  kiemTrung(
    "Địa chỉ nhóm",
    dsDip.flatMap((d) => [d.slug, ...d.slugCu]),
  );
  kiemTrung(
    "Địa chỉ chính sách",
    dsChinhSach.flatMap((x) => [x.slug, ...x.slugCu]),
  );
  kiemTrung(
    "Tiêu đề SEO",
    coSeo.map((x) => x.seo.tieuDe),
  );
  kiemTrung(
    "Mô tả SEO",
    coSeo.map((x) => x.seo.moTa),
  );

  const thongSo = (tep: string) => {
    const t = anhGoc[tep];
    if (!t)
      throw new Error(
        `Thiếu ảnh ${tep}: tải ảnh lên ở trang quản trị, hoặc đặt ảnh gốc vào assets-src/ rồi chạy npm run anh`,
      );
    return t;
  };
  const anh = (a: AnhMon): AnhDayDu => ({ ...a, ...thongSo(a.tep) });
  const monDayDu = dsMon.map(({ dien, ...m }): MonDayDu => {
    void dien; // Ghi chú nội bộ, không đem lên trang.
    for (const d of m.dip) if (!dsDip.some((x) => x.slug === d)) throw new Error(`${m.slug}: không có nhóm ${d}`);
    return {
      ...m,
      mau: m.mau.map((id) => {
        const x = mau.get(id);
        if (!x) throw new Error(`${m.slug}: không có màu nhựa ${id}`);
        return x;
      }),
      anh: m.anh.map(anh),
      ke: m.ke && Object.fromEntries(Object.entries(m.ke).map(([id, k]) => [id, { ...k, ...thongSo(k.tep) }])),
    };
  });
  const timMon = (noi: string, slug: string): MonDayDu => {
    const m = monDayDu.find((x) => x.slug === slug);
    if (!m) throw new Error(`${noi}: không có món ${slug}`);
    return m;
  };
  const conAnhCu = (slug: string) => {
    const m = timMon("Nguồn ảnh", slug);
    const ds = [...Object.values(m.ke ?? {}), ...m.anh.filter((a) => a.loai === "xem-thu")];
    return ds.some((a) => !laAnhShop(a.ma));
  };
  const nguonAnh = dsNguonAnh.filter((x) => !x.mon || conAnhCu(x.mon));
  const tuXem = monDayDu.flatMap((m) => monTu(m) ?? []);
  const tuKe = tuXem.filter((m) => !m.sapCo);
  const tu = taoTu(tuKe);
  const keDayDu = dsKeTho
    .map((k): KeBaySanDayDu => {
      const mon = k.mon.map((x, i) => {
        const m = timMon(`Kệ ${k.slug}`, x.slug);
        if (!tu.get(m.ma)?.mau.some((c) => c.id === x.mau))
          throw new Error(`Kệ ${k.slug}: ${x.slug} màu ${x.mau} chưa bày lên kệ được`);
        return { id: i + 1, ma: m.ma, mau: x.mau, tang: x.tang, x: x.x ?? -1, khac: "" };
      });
      const xep = mon.map((m) => ({ ...m, x: Math.max(0, m.x) })).sort((a, b) => a.tang - b.tang);
      const tho = { ten: "", tuong: k.tuong, mon: xep };
      const thieuX = mon.some((m) => m.x < 0);
      if (!thieuX && xep.some((m, i) => i && xep[i - 1]!.tang === m.tang && xep[i - 1]!.x > m.x))
        throw new Error(`Kệ ${k.slug}: x phải tăng dần từ trái sang phải, trong khoảng 0 đến ${X_TOI_DA}`);
      const keXong = thieuX ? danDeu(tho, tu, KHUNG_MAU) : tho;
      const rieng = [...new Set(k.mon.map((x) => x.slug))].map((s) => timMon(k.slug, s));
      return { ...k, ke: keXong, mon: rieng, ...tongKe(keXong, tuKe) };
    })
    .sort((a, b) => a.thuTu - b.thuTu);
  if (keDayDu.filter((k) => k.macDinh).length !== 1) throw new Error("Phải có đúng một kệ bày sẵn ghi macDinh");
  const mucDayDu = (noi: string, muc: ChinhSach["muc"]): MucDayDu[] =>
    muc.map((x) => ({
      ...x,
      mon: x.mon.map((s) => {
        const m = timMon(noi, s);
        if (x.gia && (m.gia < x.gia[0] || m.gia > x.gia[1]))
          throw new Error(`${noi}: món ${s} giá ${m.gia} không thuộc mục “${x.de}”`);
        return m;
      }),
    }));
  const chinhSachDayDu = dsChinhSach.map((x) => ({ ...x, muc: mucDayDu(x.slug, x.muc) }));
  for (const d of dsDip)
    for (const m of d.monDau)
      if (!dsMon.some((x) => x.slug === m && x.dip.includes(d.slug)))
        throw new Error(`Nhóm ${d.slug}: món đứng đầu ${m} không có hoặc không thuộc nhóm này`);
  const dipDayDu = dsDip
    .map((d): DipDayDu => ({
      ...d,
      anhBia: anh(d.anhBia),
      soMon: monDayDu.filter((m) => m.dip.includes(d.slug) && m.trangThai === "nhan-dat").length,
    }))
    .filter((d) => d.soMon >= MON_TOI_THIEU);

  return {
    dsMon: async () => monDayDu,
    mon: async (slug) => monDayDu.find((m) => m.slug === slug) ?? null,
    tuKe: async () => tuKe,
    tuXem: async () => tuXem,
    dsKe: async () => keDayDu,
    ke: async (slug) => keDayDu.find((k) => k.slug === slug) ?? null,
    keMacDinh: async () => keDayDu.find((k) => k.macDinh)!,
    dsDip: async (luc = Date.now()) => xepDip(dipDayDu, luc),
    dip: async (slug) => dipDayDu.find((d) => d.slug === slug) ?? null,
    monCuaDip: async (slug) => {
      const dau = dsDip.find((d) => d.slug === slug)?.monDau ?? [];
      // Món nhận đặt đứng trước món sắp có, rồi tới thứ tự shop chọn, rồi tới thứ tự trong tệp.
      const hang = (m: MonDayDu) =>
        (m.trangThai === "nhan-dat" ? 0 : 100) + (dau.includes(m.slug) ? dau.indexOf(m.slug) : 50);
      return monDayDu.filter((m) => m.dip.includes(slug)).sort((a, b) => hang(a) - hang(b));
    },
    anh,
    hoiDap: async () => hoi,
    dieuKhoan: async () => khoan,
    shop: async () => thongTinShop,
    dsChinhSach: async () => chinhSachDayDu,
    nguonAnh: async () => nguonAnh,
  };
}

/** Các tệp dịch trong content/en/. Giá, số đo và số liệu khác lấy ở bản gốc nên không có ở đây. */
export type BanDichTho = Record<"mon" | "ke" | "dip" | "mau" | "hoiDap" | "chinhSach" | "nguonAnh", object>;

/** Câu hỏi đáp tìm bản dịch theo chính câu hỏi tiếng Việt, nên sửa câu hỏi thì phải xem lại bản dịch. */
const KHOA_DICH: { [K in keyof BanDichTho]: [ten: string, khoa: string] } = {
  mon: ["món", "slug"],
  ke: ["kệ", "slug"],
  dip: ["nhóm", "slug"],
  mau: ["màu nhựa", "id"],
  hoiDap: ["hỏi đáp", "hoi"],
  chinhSach: ["chính sách", "slug"],
  nguonAnh: ["nguồn ảnh", "link"],
};

export function ghepTiengAnh(goc: DuLieuTho, dich: BanDichTho): DuLieuTho {
  const ghep = (Object.keys(KHOA_DICH) as (keyof BanDichTho)[]).map((k) => {
    const [ten, khoa] = KHOA_DICH[k];
    return [k, ghepBanDich(ten, goc[k] as unknown[], dich[k] as Record<string, unknown>, khoa)];
  });
  return { ...goc, ...Object.fromEntries(ghep) };
}

/** Kiểm trọn bộ tệp ở cả hai ngôn ngữ như lúc dựng web. Sai thì ném lỗi, câu lỗi nói sai ở đâu. */
export function kiemTep(t: Record<TenTep, unknown>): void {
  taoKho(t);
  const dich = {
    mon: t.monEn,
    ke: t.keEn,
    dip: t.dipEn,
    mau: t.mauEn,
    hoiDap: t.hoiDapEn,
    chinhSach: t.chinhSachEn,
    nguonAnh: t.nguonAnhEn,
  } as BanDichTho;
  taoKho(ghepTiengAnh(t, dich), "en");
}
