import type { ThongSoAnh } from "./mon";

/** Ảnh chủ shop tải lên từ trang quản trị (ADR-009), và các cỡ ảnh dùng chung cho mọi ảnh của web. */
const CO_ANH = [360, 540, 800, 1200, 1800, 2600];
/** Ảnh tách nền cho kệ. Một món trên kệ chỉ rộng vài chục tới hai trăm điểm ảnh. */
const CO_KE = [96, 160, 240, 360, 540];

const laAnhKe = (tep: string) => tep.startsWith("ke-");

/** Các bề rộng cần làm cho một ảnh. Ảnh nhỏ hơn bậc nào thì bỏ bậc đó, không phóng to. */
export function cacCo(tep: string, rong: number): number[] {
  const bac = laAnhKe(tep) ? CO_KE : CO_ANH;
  return [...new Set([...bac.filter((c) => c < rong), Math.min(rong, bac.at(-1)!)])];
}

/** Cạnh dài nhất của ảnh gửi đi. Ảnh trên kệ giữ đúng cỡ của các ảnh đang có. */
export const CANH_ANH = 1800;
export const KHUNG_KE = { rong: 540, cao: 1100 };

/** Mã ảnh tải lên có chữ s ở đầu, để lúc dựng web biết còn phải làm các cỡ. */
export const laAnhShop = (ma: string): boolean => /^s[0-9a-f]{8}$/.test(ma);
export const maAnhShop = (bam: ArrayBuffer): string =>
  `s${[...new Uint8Array(bam, 0, 4)].map((b) => b.toString(16).padStart(2, "0")).join("")}`;

/** Tên có thêm bốn ký tự của mã, nên thay ảnh không đè ảnh cũ. mau: màu nhựa của ảnh trên kệ. */
export const tenAnhShop = (slug: string, ma: string, mau?: string): string =>
  [mau && "ke", slug, mau, ma.slice(1, 5)].filter(Boolean).join("-");

export const THU_MUC_ANH = "anh-shop";
/** Nơi cất ảnh trong repo. Ảnh trên kệ cần nền trong nên là PNG. */
export const duongAnhShop = (tep: string, ma: string): string =>
  `${THU_MUC_ANH}/${tep}.${ma}.${laAnhKe(tep) ? "png" : "jpg"}`;

/** Ảnh trên kệ của một món theo màu: bản mới nhất nếu từng thay, không thì bản đầu. */
export function timAnhKe(anh: Record<string, ThongSoAnh>, slug: string, mau: string): string | undefined {
  const dau = `ke-${slug}-${mau}`;
  const ds = Object.keys(anh);
  return (
    ds.findLast((t) => laAnhShop(anh[t]!.ma) && t === `${dau}-${anh[t]!.ma.slice(1, 5)}`) ?? ds.find((t) => t === dau)
  );
}

type Hinh = { data: Uint8ClampedArray; rong: number; cao: number };
export type Khung = { x: number; y: number; rong: number; cao: number };

const TRONG = 16;
const DAC = 64;

/** Nền đã trong chưa: có ít nhất nửa phần trăm điểm ảnh trong suốt. */
export function daTachNen({ data, rong, cao }: Hinh): boolean {
  let trong = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i]! < TRONG) trong++;
  return trong >= rong * cao * 0.005;
}

/** Khung sát món trong ảnh đã tách nền, bỏ qua vài hạt lẻ còn sót. Không còn gì thì trả null. */
export function khungSat({ data, rong, cao }: Hinh): Khung | null {
  const hang = new Uint32Array(cao);
  const cot = new Uint32Array(rong);
  for (let y = 0; y < cao; y++)
    for (let x = 0; x < rong; x++)
      if (data[(y * rong + x) * 4 + 3]! >= DAC) {
        hang[y]!++;
        cot[x]!++;
      }
  const dau = (ds: Uint32Array, it: number) =>
    [ds.findIndex((n) => n >= it), ds.findLastIndex((n) => n >= it)] as const;
  const [x0, x1] = dau(cot, Math.max(1, cao * 0.004));
  const [y0, y1] = dau(hang, Math.max(1, rong * 0.004));
  return x0 < 0 || y0 < 0 ? null : { x: x0, y: y0, rong: x1 - x0 + 1, cao: y1 - y0 + 1 };
}

/** Món chạm mép ảnh, nhiều khả năng bị chụp thiếu. */
export const chamMep = (k: Khung, { rong, cao }: Pick<Hinh, "rong" | "cao">): boolean =>
  k.x <= 1 || k.y <= 1 || k.x + k.rong >= rong - 1 || k.y + k.cao >= cao - 1;

/** Màu hiện trong lúc đợi ảnh tải. */
export function mauTrungBinh({ data }: Pick<Hinh, "data">): string {
  const tong = [0, 0, 0];
  let dem = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < DAC) continue;
    for (let j = 0; j < 3; j++) tong[j]! += data[i + j]!;
    dem++;
  }
  return `#${tong
    .map((t) =>
      Math.round(t / Math.max(1, dem))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Thu cho vừa khung, không phóng to. */
export function thuVua({ rong, cao }: { rong: number; cao: number }, toiDa: { rong: number; cao: number }) {
  const tiLe = Math.min(1, toiDa.rong / rong, toiDa.cao / cao);
  return { rong: Math.max(1, Math.round(rong * tiLe)), cao: Math.max(1, Math.round(cao * tiLe)) };
}
