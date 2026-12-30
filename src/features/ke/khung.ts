import { TANG, vungTang, xepHinh, type HinhKe, type Ke, type Khung, type Tang, type TuKe } from "@/domain/ke";

/**
 * Khung kệ luôn giữ đúng một tỉ lệ cho mỗi kiểu màn hình, nên máy chủ tính được chỗ của từng món theo phần trăm
 * bề ngang và trình duyệt vẽ ra y hệt, không phải đo lại. Đổi tỉ lệ khung thì sửa cả --y0, --y1 ở app/ke.css.
 */
export const KIEU = ["hep", "rong"] as const;
export type Kieu = (typeof KIEU)[number];

/** Từ bề ngang này trở lên là kiểu máy tính. Trùng với mốc trong app/ke.css. */
export const MAN_RONG = "(min-width: 861px)";

/** cao ở đây chỉ định cỡ món cho vừa một tầng, không phải chiều cao thật của khung. hep lấy máy nhỏ nhất, 360 px. */
export const KHUNG: Record<Kieu, Khung> = {
  hep: { rong: 360, cao: 470, hep: true },
  rong: { rong: 1440, cao: 690, hep: false },
};

/** Chỗ của một món, tính bằng phần trăm bề ngang khung. */
export type Cho = { x: number; rong: number; cao: number };
export type ChoMon = Record<Kieu, Cho>;

const lam = (n: number) => Math.round(n * 100) / 100;

export function choCacMon(ke: Ke, tu: TuKe): Map<number, ChoMon> {
  const ra = new Map<number, ChoMon>();
  for (const kieu of KIEU) {
    const pt = 100 / KHUNG[kieu].rong;
    for (const m of xepHinh(ke, tu, KHUNG[kieu]).mon) {
      const cho = { x: lam(m.giua * pt), rong: lam(m.rong * pt), cao: lam(m.cao * pt) };
      ra.set(m.id, { ...ra.get(m.id)!, [kieu]: cho });
    }
  }
  return ra;
}

/** Tầng nào đang có món đè lên nhau. */
export function tangChat(ke: Ke, tu: TuKe, kieu: Kieu): Tang[] {
  const { mon }: HinhKe = xepHinh(ke, tu, KHUNG[kieu]);
  return TANG.filter((t) => {
    const hang = mon.filter((m) => m.tang === t);
    return hang.some((m, i) => i > 0 && m.giua - hang[i - 1]!.giua < (m.rong + hang[i - 1]!.rong) / 2 - 1);
  });
}

/** Giữ nguyên chỗ tương đối khi sang tầng kia, vì hai tầng có vùng để món khác nhau. */
export function sangTang(x: number, tang: Tang, kieu: Kieu): number {
  const [a, b] = vungTang(KHUNG[kieu], tang);
  return a + (x / 999) * (b - a);
}

/** Thứ tự nhìn thấy của một món trong tầng của nó, đếm từ 1. */
export function viTri(ke: Ke, id: number): { tang: Tang; thu: number; trong: number } | null {
  const m = ke.mon.find((x) => x.id === id);
  if (!m) return null;
  const hang = ke.mon.filter((x) => x.tang === m.tang);
  return { tang: m.tang, thu: hang.indexOf(m) + 1, trong: hang.length };
}
