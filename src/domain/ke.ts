import { chuanHoa, kyTuKhongKhacDuoc } from "./chu-khac";
import { bamMa, DANG_MA } from "./ma-doi-chieu";

/**
 * Luật của cái kệ: xếp món, tìm khe, đổi ra link và đọc ngược lại. Hàm thuần, không đụng tới DOM.
 * features/ke chỉ đo khung, vẽ và bắt thao tác.
 */

export const PHIEN_BAN = "1";
export const MON_TOI_DA = 18;
export const TEN_TOI_DA = 16;
/** Chữ khắc trên kệ ngắn hơn trên trang món, để link cả kệ còn gửi được qua khung chat. */
export const KHAC_TOI_DA = 20;
/** Vị trí ghi bằng số nguyên 0 đến 999, tính theo bề ngang phần trống của tầng, không phải của màn hình. */
export const X_TOI_DA = 999;

export const TUONG = ["hong", "troi", "bo", "la", "reu", "man"] as const;
export type Tuong = (typeof TUONG)[number];

export type Tang = 0 | 1;
export const TANG = [0, 1] as const;

/** Ô của món trong tủ sơn màu tường nào. Theo mã món nên ở trang nào cũng một màu, thêm món không phải chọn. */
export const tuongCuaMon = (ma: string): Tuong =>
  TUONG[(Number(/\d+$/.exec(ma)?.[0] ?? 1) + TUONG.length - 1) % TUONG.length]!;

/** id chỉ để giao diện nhận ra món khi kéo, không ghi vào link và không tính vào mã. */
export type MonKe = { id: number; ma: string; mau: string; tang: Tang; x: number; khac: string };
/** mon luôn xếp theo tầng, trong tầng từ trái qua phải. Thứ tự này là thứ tự trong lời nhắn và trong mã. */
export type Ke = { ten: string; tuong: Tuong; mon: readonly MonKe[] };

/** Phần của một món mà luật kệ cần. mau chỉ gồm màu còn bán và đã có ảnh tách nền. */
export type MonBan = {
  ma: string;
  khacDuoc: boolean;
  /** caoMm: chiều cao cả ảnh, tính cả cây nếu có. tiLe: rộng chia cao của ảnh. */
  mau: readonly { id: string; caoMm: number; tiLe: number }[];
};
export type TuKe = ReadonlyMap<string, MonBan>;
export const taoTu = (ds: readonly MonBan[]): TuKe => new Map(ds.map((m) => [m.ma, m]));

export const KE_TRONG: Ke = { ten: "", tuong: "hong", mon: [] };

/* ---------- khung hình ---------- */

/** Bề ngang và cao của khung kệ, tính bằng điểm ảnh. hep: chữ nằm hai tầng riêng phía trên. */
export type Khung = { rong: number; cao: number; hep: boolean };

/** Phần trống dành cho món, cố định theo kiểu màn hình. Tên dài thì chữ nhỏ lại, món không bị đẩy. */
const VUNG = {
  hep: [
    [0.02, 0.98],
    [0.02, 0.98],
  ],
  rong: [
    [0.53, 0.98],
    [0.02, 0.47],
  ],
} as const;
export const vungTang = (k: Khung, tang: Tang): readonly [number, number] => {
  const [a, b] = VUNG[k.hep ? "hep" : "rong"][tang];
  return [a * k.rong, b * k.rong];
};

/** Món nhỏ vẽ to lên, món cao thấp xuống cho cân mắt, vì vậy phải ghi "Hình xem thử". */
export const caoHien = (caoMm: number): number => Math.min((caoMm / 10) ** 0.72, 13.2);
const donVi = (k: Khung) => k.cao * (k.hep ? 0.025 : 0.041 * Math.min(1, k.rong / 1280));

type Co = { rong: number; cao: number };
function coMon(m: Pick<MonKe, "ma" | "mau">, tu: TuKe, k: Khung): Co {
  const a = tu.get(m.ma)?.mau.find((x) => x.id === m.mau);
  if (!a) return { rong: 0, cao: 0 };
  const cao = caoHien(a.caoMm) * donVi(k);
  return { cao, rong: cao * a.tiLe };
}

const KHE = 6;
/** Chật thì thu nhỏ cả kệ tới mức này, vẫn chật mới cho món đứng chồng mép. */
export const THU_NHO = 0.48;
/** Ít món thì vẽ to lên cho kệ đỡ trống: không quá mức này, không quá nửa tầng, không chạm tầng trên. */
export const PHONG_TO = 1.3;
const LAP_TANG = 0.5;
/** Cao nhất trong một tầng, cùng đơn vị với caoHien. Khung điện thoại và máy tính đều vừa. Xem --y0, --y1 ở app/ke.css. */
export const TANG_CAO = 11.2;

export type MonVe = { id: number; tang: Tang; giua: number; rong: number; cao: number };
export type HinhKe = { tiLe: number; mon: MonVe[] };

const cuaTang = <M extends { tang: Tang }>(ds: readonly M[], t: Tang) => ds.filter((m) => m.tang === t);
const tong = (ds: readonly Co[]) => ds.reduce((s, c) => s + c.rong, 0);

/** Quá chật thì tâm hai món liền nhau vẫn cách chừng này, đủ chuẩn vùng bấm của WCAG 2.2 AA. */
export const TAM_CACH = 24;

/** Đặt từng món sát chỗ khách chọn nhất mà không đè nhau, giữ nguyên thứ tự. */
function xepHang(giua: readonly number[], co: readonly Co[], [a, b]: readonly [number, number]): number[] {
  const n = co.length;
  if (n > 1 && b - a - tong(co) < KHE * (n - 1)) return xepChong(co, [a, b]);
  const ra = [...giua];
  let trai = a;
  co.forEach((c, i) => {
    ra[i] = Math.max(ra[i]!, trai + c.rong / 2);
    trai = ra[i]! + c.rong / 2 + KHE;
  });
  let phai = b;
  for (let i = n - 1; i >= 0; i--) {
    ra[i] = Math.min(ra[i]!, phai - co[i]!.rong / 2);
    phai = ra[i]! - co[i]!.rong / 2 - KHE;
  }
  return ra;
}

/** Không đủ chỗ thì chia đều tâm các món. Món nhỏ vẽ đứng trước món lớn nên món nào cũng còn thấy, còn bấm được. */
function xepChong(co: readonly Co[], [a, b]: readonly [number, number]): number[] {
  const n = co.length;
  const dau = a + co[0]!.rong / 2;
  const buoc = (b - co[n - 1]!.rong / 2 - dau) / (n - 1);
  const cach = Math.min(TAM_CACH, buoc);
  const ra = co.map((c, i) => Math.max(dau + buoc * i, a + c.rong / 2));
  for (let i = 1; i < n; i++) ra[i] = Math.max(ra[i]!, ra[i - 1]! + cach);
  for (let i = n - 1; i >= 0; i--)
    ra[i] = Math.min(ra[i]!, b - co[i]!.rong / 2, i < n - 1 ? ra[i + 1]! - cach : Infinity);
  return ra;
}

/** Kệ thưa thì phóng cả kệ cùng một mức, nên món cao thấp vẫn đúng so với nhau. Kệ đông thì là 1. */
function phongTo(hang: readonly { co: readonly Co[]; vung: readonly [number, number] }[], k: Khung): number {
  const coMonNao = hang.filter((h) => h.co.length);
  const cao = Math.max(0, ...coMonNao.flatMap((h) => h.co.map((c) => c.cao)));
  if (!cao) return 1;
  const rong = coMonNao.map(({ co, vung: [a, b] }) => ((b - a) * LAP_TANG) / tong(co));
  return Math.max(1, Math.min(PHONG_TO, (TANG_CAO * donVi(k)) / cao, ...rong));
}

/** Từ kệ đã lưu ra chỗ vẽ trên một màn hình cụ thể. Không sửa kệ, nên xem ở máy nào cũng không làm đổi link. */
export function xepHinh(ke: Ke, tu: TuKe, k: Khung): HinhKe {
  const hang = TANG.map((t) => {
    const mon = cuaTang(ke.mon, t);
    const vung = vungTang(k, t);
    return { t, mon, vung, co: mon.map((m) => coMon(m, tu, k)) };
  });
  const vua = hang.map(({ co, vung: [a, b] }) => (co.length ? (b - a - KHE * (co.length - 1)) / tong(co) : 1));
  const tiLe = Math.max(THU_NHO, Math.min(phongTo(hang, k), ...vua));
  return {
    tiLe,
    mon: hang.flatMap(({ t, mon, vung, co }) => {
      const nho = co.map((c) => ({ rong: c.rong * tiLe, cao: c.cao * tiLe }));
      const [a, b] = vung;
      const giua = xepHang(
        mon.map((m) => a + (m.x / X_TOI_DA) * (b - a)),
        nho,
        vung,
      );
      return mon.map((m, i) => ({ id: m.id, tang: t, giua: giua[i]!, ...nho[i]! }));
    }),
  };
}

/* ---------- thao tác ---------- */

const kepX = (x: number) => Math.min(X_TOI_DA, Math.max(0, Math.round(x)));
const raX = (giua: number, [a, b]: readonly [number, number]) => kepX(((giua - a) / (b - a)) * X_TOI_DA);

/** Xếp lại thứ tự mảng: tầng trước, rồi từ trái qua phải. Bằng nhau thì giữ thứ tự cũ. */
const xepThuTu = (ds: readonly MonKe[]): MonKe[] => [...ds].sort((p, q) => p.tang - q.tang || p.x - q.x);

/** Ghi chỗ đang thấy trên màn hình thành chỗ đã lưu, cho một tầng. Làm trước khi sửa tầng đó để không đảo thứ tự. */
function chotTang(ke: Ke, tang: Tang, tu: TuKe, k: Khung): MonKe[] {
  const ve = new Map(xepHinh(ke, tu, k).mon.map((m) => [m.id, m.giua]));
  const v = vungTang(k, tang);
  return ke.mon.map((m) => (m.tang === tang ? { ...m, x: raX(ve.get(m.id)!, v) } : m));
}

/** Kéo thả và phím mũi tên. giua tính bằng điểm ảnh của khung đang xem. */
export function doiCho(ke: Ke, id: number, tang: Tang, giua: number, tu: TuKe, k: Khung): Ke {
  if (!ke.mon.some((m) => m.id === id)) return ke;
  const x = raX(giua, vungTang(k, tang));
  const mon = chotTang(ke, tang, tu, k).map((m) => (m.id === id ? { ...m, tang, x } : m));
  return { ...ke, mon: xepThuTu(mon) };
}

/** Rải đều một hàng, khe không rộng quá để các món còn đứng thành nhóm. */
function rai(ds: readonly MonKe[], tang: Tang, tu: TuKe, k: Khung, phong = 1): MonKe[] {
  const [a, b] = vungTang(k, tang);
  const co = ds.map((m) => coMon(m, tu, k)).map((c) => ({ rong: c.rong * phong, cao: c.cao * phong }));
  const du = b - a - tong(co);
  const n = ds.length;
  const g = du >= 0 ? Math.min(du / n, k.hep ? Math.max(26, k.rong * 0.05) : 54) : du / Math.max(1, n - 1);
  let x = a + Math.max(0, (du - g * (n - 1)) / 2);
  return ds.map((m, i) => {
    const giua = x + co[i]!.rong / 2;
    x += co[i]!.rong + g;
    return { ...m, tang, x: raX(giua, [a, b]) };
  });
}

/** Chia cả dãy món ra hai tầng, tầng nào còn rộng hơn thì nhận món kế. Dùng khi chưa biết món nào ở tầng nào. */
export function chiaTang(ds: readonly MonKe[], tu: TuKe, k: Khung): MonKe[] {
  const con = TANG.map((t) => vungTang(k, t)[1] - vungTang(k, t)[0]);
  const hang: [MonKe[], MonKe[]] = [[], []];
  for (const m of ds) {
    const t: Tang = con[0]! >= con[1]! ? 0 : 1;
    hang[t].push(m);
    con[t]! -= coMon(m, tu, k).rong + 20;
  }
  return TANG.flatMap((t) => (hang[t].length ? rai(hang[t], t, tu, k) : []));
}

/** Nút Dàn đều: giữ tầng và thứ tự, chia lại khoảng cách. */
export function danDeu(ke: Ke, tu: TuKe, k: Khung): Ke {
  const phong = Math.max(1, xepHinh(ke, tu, k).tiLe);
  return { ...ke, mon: TANG.flatMap((t) => rai(cuaTang(ke.mon, t), t, tu, k, phong)) };
}

/** Nút sang trái, sang phải và phím mũi tên: dời buoc phần nghìn, vướng món bên cạnh thì đổi chỗ với nó. */
export function nhich(ke: Ke, id: number, buoc: number, tu: TuKe, k: Khung): Ke {
  const m = ke.mon.find((x) => x.id === id);
  if (!m || !buoc) return ke;
  const chot = chotTang(ke, m.tang, tu, k);
  const hang = cuaTang(chot, m.tang);
  const i = hang.findIndex((x) => x.id === id);
  const ben = hang[i + Math.sign(buoc)];
  const day = { ...ke, mon: chot };
  const moi = hang[i]!.x + buoc;
  const v = vungTang(k, m.tang);
  const px = (x: number) => v[0] + (x / X_TOI_DA) * (v[1] - v[0]);
  const ve = new Map(xepHinh(day, tu, k).mon.map((x) => [x.id, x.rong / 2]));
  const cham = ben && Math.abs(px(ben.x) - px(moi)) < ve.get(ben.id)! + ve.get(id)! + KHE;
  const doi = (a: number, b: number) =>
    chot.map((x) => (x.id === id ? { ...x, x: b } : x.id === ben!.id ? { ...x, x: a } : x));
  if (cham) {
    // Đổi thứ tự hai món liền nhau, mỗi món đứng vào chỗ của món kia.
    const mon = doi(hang[i]!.x, ben!.x);
    const p = mon.findIndex((x) => x.id === id);
    const q = mon.findIndex((x) => x.id === ben!.id);
    [mon[p], mon[q]] = [mon[q]!, mon[p]!];
    return { ...ke, mon: xepThuTu(mon) };
  }
  return { ...ke, mon: xepThuTu(chot.map((x) => (x.id === id ? { ...x, x: kepX(moi) } : x))) };
}

/** Khe trống rộng nhất của một tầng: rong là bề ngang, viTri là chỗ chen vào trong hàng. */
export function timKhe(ke: Ke, tang: Tang, tu: TuKe, k: Khung): { giua: number; rong: number; viTri: number } {
  const [a, b] = vungTang(k, tang);
  let trai = a;
  let khe = { giua: (a + b) / 2, rong: -Infinity, viTri: 0 };
  const hang = cuaTang(xepHinh(ke, tu, k).mon, tang);
  [...hang.map((m) => [m.giua - m.rong / 2, m.giua + m.rong / 2] as const), [b, b] as const].forEach(([p, q], i) => {
    if (p - trai > khe.rong) khe = { giua: (trai + p) / 2, rong: p - trai, viTri: i };
    trai = Math.max(trai, q);
  });
  return khe;
}

/** Thêm món từ khay. null là kệ đã đủ món, hoặc món không có trong tủ. */
export function themMon(ke: Ke, moi: { ma: string; mau: string; khac?: string }, tu: TuKe, k: Khung): Ke | null {
  if (ke.mon.length >= MON_TOI_DA || !tu.get(moi.ma)?.mau.some((x) => x.id === moi.mau)) return null;
  const trong = TANG.map((t) => {
    const [a, b] = vungTang(k, t);
    return b - a - tong(cuaTang(ke.mon, t).map((m) => coMon(m, tu, k)));
  });
  const tang: Tang = trong[0]! >= trong[1]! ? 0 : 1;
  const khe = timKhe(ke, tang, tu, k);
  const mon: MonKe = {
    id: 1 + Math.max(0, ...ke.mon.map((m) => m.id)),
    ma: moi.ma,
    mau: moi.mau,
    khac: moi.khac ?? "",
    tang,
    x: raX(khe.giua, vungTang(k, tang)),
  };
  const chot = chotTang(ke, tang, tu, k);
  if (khe.rong >= coMon(mon, tu, k).rong + KHE * 2) return { ...ke, mon: xepThuTu([...chot, mon]) };
  const hang = cuaTang(chot, tang);
  hang.splice(khe.viTri, 0, mon);
  return { ...ke, mon: xepThuTu([...chot.filter((m) => m.tang !== tang), ...rai(hang, tang, tu, k)]) };
}

export const boMon = (ke: Ke, id: number): Ke => ({ ...ke, mon: ke.mon.filter((m) => m.id !== id) });

/* ---------- link và mã ---------- */

const catChu = (s: string, dai: number) => [...chuanHoa(s)].slice(0, dai).join("").trim();
/** Tên trên kệ và chữ khắc: gộp dấu về một dạng, bỏ ký tự lạ, cắt theo chữ chứ không theo dấu rời. */
export const gonTen = (s: string): string => locChu(s, TEN_TOI_DA);
export const gonKhac = (s: string): string => locChu(s, KHAC_TOI_DA);
function locChu(s: string, dai: number): string {
  const la = new Set(kyTuKhongKhacDuoc(s));
  return catChu([...s.normalize("NFC")].filter((c) => !la.has(c)).join(""), dai);
}

/** Chữ có dấu ghi bằng base64url: ngắn hơn dạng %E1%BB, và app chat không tự đổi được. "-" là để trống. */
function maChu(s: string): string {
  if (!s) return "-";
  return btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
function giaiChu(s: string): string | null {
  if (s === "-") return "";
  if (!/^[A-Za-z0-9_-]{2,400}$/.test(s)) return null;
  try {
    const nhiPhan = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(nhiPhan, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

/** Mã của cả kệ: món, màu, chữ, tầng, thứ tự, màu tường. Nhích một món mà không đổi thứ tự thì mã giữ nguyên. */
export const maKe = (ke: Ke): string =>
  bamMa([ke.tuong, ...ke.mon.flatMap((m) => [m.tang, m.ma, m.mau, chuanHoa(m.khac)])]);

/**
 * 1.<tường>.<tên>.(<số mã>.<màu>.<a|b><000-999>.<chữ khắc>)*.<mã đối chiếu>
 * Chỉ dùng chữ, số và . - _ nên app chat nào cũng nhận trọn thành một link.
 */
export function ghiKe(ke: Ke): string {
  return [
    PHIEN_BAN,
    ke.tuong,
    maChu(gonTen(ke.ten)),
    ...ke.mon.flatMap((m) => [
      m.ma.replace(/^P4-/, ""),
      m.mau,
      `${"ab"[m.tang]}${String(m.x).padStart(3, "0")}`,
      maChu(gonKhac(m.khac)),
    ]),
    maKe(ke),
  ].join(".");
}

export const linkKe = (ke: Ke): string => `/xem-ke?k=${ghiKe(ke)}`;

export type BiBo = { ma: string; vi: "het-mon" | "het-mau" | "het-khac" };
export type KeDoc = {
  ke: Ke;
  /** Mã của kệ như lúc gửi, kể cả món nay đã nghỉ bán, để so với lời nhắn. */
  ma: string;
  /** Link bị cắt hoặc bị sửa: mã tính lại không khớp mã ghi ở cuối. */
  thieu: boolean;
  biBo: BiBo[];
};

/** Đọc kệ từ link hoặc từ máy khách. Người lạ gửi nên sai đâu bỏ đó. null là không phải link kệ. */
export function docKe(chuoi: string | null | undefined, tu: TuKe): KeDoc | null {
  const o = (chuoi ?? "").slice(0, 6000).split(".");
  if (o[0] !== PHIEN_BAN) return null;
  const cuoi = o.at(-1)!;
  const coMa = o.length >= 4 && (o.length - 4) % 4 === 0 && DANG_MA.test(cuoi);
  const than = o.slice(3, coMa ? -1 : undefined);
  const tuong = TUONG.find((t) => t === o[1]) ?? "hong";
  const tho: MonKe[] = [];
  for (let i = 0; i + 4 <= than.length && tho.length < MON_TOI_DA; i += 4) {
    const [so, mau, cho, khac] = than.slice(i, i + 4) as [string, string, string, string];
    const vt = /^([ab])(\d{3})$/.exec(cho);
    const chu = giaiChu(khac);
    if (!/^\d{2,3}$/.test(so) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(mau) || !vt) continue;
    tho.push({
      id: tho.length + 1,
      ma: `P4-${so}`,
      mau,
      tang: vt[1] === "a" ? 0 : 1,
      x: Number(vt[2]),
      khac: gonKhac(chu ?? ""),
    });
  }
  const goc: Ke = { ten: gonTen(giaiChu(o[2] ?? "-") ?? ""), tuong, mon: xepThuTu(tho) };
  const ma = maKe(goc);
  const biBo: BiBo[] = [];
  const mon = goc.mon.flatMap((m) => {
    const ban = tu.get(m.ma);
    if (!ban) return (biBo.push({ ma: m.ma, vi: "het-mon" }), []);
    if (!ban.mau.some((x) => x.id === m.mau)) return (biBo.push({ ma: m.ma, vi: "het-mau" }), []);
    if (m.khac && !ban.khacDuoc) return (biBo.push({ ma: m.ma, vi: "het-khac" }), [{ ...m, khac: "" }]);
    return [m];
  });
  return { ke: { ...goc, mon }, ma, thieu: !coMa || ma !== cuoi, biBo };
}

/** Phần đặt được của một kệ, và mã các món tạm chưa nhận đặt. Giá, lời nhắn và nút sửa chỉ tính phần đặt được. */
export function tachCho(ke: Ke, nhanDat: TuKe): { ke: Ke; cho: string[] } {
  const cho = ke.mon.filter((m) => !nhanDat.has(m.ma)).map((m) => m.ma);
  return { ke: cho.length ? { ...ke, mon: ke.mon.filter((m) => nhanDat.has(m.ma)) } : ke, cho };
}

/** Lấy phần kệ khỏi địa chỉ. Bỏ qua các tham số app chat tự gắn thêm. */
export const docLinkKe = (tim: string, tu: TuKe): KeDoc | null => docKe(new URLSearchParams(tim).get("k"), tu);

/** Gộp món giống hệt nhau thành một dòng có số lượng, cho lời nhắn và tổng tiền. */
export function gomDong(ke: Ke): { ma: string; mau: string; khac: string; soLuong: number }[] {
  const ra = new Map<string, { ma: string; mau: string; khac: string; soLuong: number }>();
  for (const { ma, mau, khac } of ke.mon) {
    const kh = [ma, mau, khac].join("\u0001");
    const co = ra.get(kh);
    if (co) co.soLuong++;
    else ra.set(kh, { ma, mau, khac, soLuong: 1 });
  }
  return [...ra.values()];
}
