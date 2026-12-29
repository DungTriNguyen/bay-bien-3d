import { ghiGia } from "./gia";
import { gomDong, linkKe, maKe, type Ke, type Tuong } from "./ke";
import { duongTheo, type NgonNgu } from "./ngon-ngu";

type MonTin = {
  ma: string;
  ten: string;
  gia: number;
  giaTu: boolean;
  congKhac: number;
  mau: { id: string; ten: string }[];
};

const CAU = {
  vi: {
    mo: (ten: string) => `Chào shop, mình muốn đặt nguyên kệ${ten ? ` của ${ten}` : ""}:`,
    khac: (chu: string) => `, khắc “${chu}”`,
    cai: (n: number) => `${n} cái`,
    tuong: { hong: "hồng", troi: "xanh trời", bo: "vàng bơ", la: "xanh lá xám", reu: "xanh rêu", man: "đỏ mận" },
    tong: (tuong: string, gia: string) => `Tường màu ${tuong}. Tạm tính ${gia}, chưa gồm phí giao.`,
    ma: "Mã đối chiếu",
    xem: "Xem lại kệ",
    duyet: "Nhờ shop gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (ten: string) => `Hi, I would like to order this whole shelf${ten ? ` (${ten})` : ""}:`,
    khac: (chu: string) => `, engraved “${chu}”`,
    cai: (n: number) => `qty ${n}`,
    tuong: { hong: "pink", troi: "sky blue", bo: "butter yellow", la: "sage", reu: "moss green", man: "plum" },
    tong: (tuong: string, gia: string) => `Wall: ${tuong}. Estimate ${gia}, delivery not included.`,
    ma: "Reference code",
    xem: "See the shelf",
    duyet: "Please send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, Record<string, unknown> & { tuong: Record<Tuong, string> }>;

const giaDong = (m: MonTin, khac: string, n: number) => (m.gia + (khac ? m.congKhac : 0)) * n;

/** Tổng tiền luôn cộng từ giá món, không lấy từ link. */
export function tongKe(ke: Ke, mon: readonly MonTin[]): { gia: number; giaTu: boolean } {
  const ds = gomDong(ke).flatMap((d) => mon.filter((m) => m.ma === d.ma).map((m) => ({ m, d })));
  return { gia: ds.reduce((t, { m, d }) => t + giaDong(m, d.khac, d.soLuong), 0), giaTu: ds.some(({ m }) => m.giaTu) };
}

export function soanTinKe(ke: Ke, mon: readonly MonTin[], goc: string, nn: NgonNgu): string {
  const c = CAU[nn];
  const t = tongKe(ke, mon);
  return [
    c.mo(ke.ten),
    ...gomDong(ke).flatMap((d, i) => {
      const m = mon.find((x) => x.ma === d.ma);
      const mau = m?.mau.find((x) => x.id === d.mau)?.ten.toLowerCase();
      if (!m) return [];
      return [
        `${i + 1}. ${m.ten} (${m.ma}), ${mau}${d.khac ? c.khac(d.khac) : ""}, ${c.cai(d.soLuong)}, ${ghiGia(giaDong(m, d.khac, d.soLuong), m.giaTu, nn)}`,
      ];
    }),
    c.tong(c.tuong[ke.tuong], ghiGia(t.gia, t.giaTu, nn)),
    `${c.ma}: ${maKe(ke)}`,
    `${c.xem}: ${goc}${duongTheo(nn, linkKe(ke))}`,
    c.duyet,
  ].join("\n");
}
