import type { MonTu } from "@/domain/ke-bay-san";

export const DAI = { it: 30, nhieu: 150, buoc: 5, dau: 100 } as const;

/** Khe hẹp nhất giữa hai món, và giữa món với mép kệ, tính bằng cm. */
const KHE = 2;

export type MonThat = { mon: MonTu; rong: number; cao: number; giua: number };

/** Xếp các món đúng cỡ thật lên một kệ dài chừng này cm, theo thứ tự của shop, tới khi hết chỗ. Phần thừa chia đều vào các khe. */
export function xepThat(mon: readonly MonTu[], dai: number): MonThat[] {
  const chon: Omit<MonThat, "giua">[] = [];
  let da = KHE;
  for (const m of mon) {
    const a = m.mau[0]!;
    const cao = a.caoMm / 10;
    const rong = cao * a.tiLe;
    if (da + rong + KHE > dai) continue;
    chon.push({ mon: m, rong, cao });
    da += rong + KHE;
  }
  const thua = (dai - da) / (chon.length + 1);
  let x = KHE + thua;
  return chon.map((m) => {
    const giua = x + m.rong / 2;
    x += m.rong + KHE + thua;
    return { ...m, giua };
  });
}

/** Vạch trên thước, cứ 5 cm một vạch. */
export const cacVach = (dai: number): number[] => Array.from({ length: Math.floor(dai / 5) + 1 }, (_, i) => i * 5);
