/** Chuyển động của món trên kệ. Máy bật giảm chuyển động thì món đặt thẳng vào chỗ, số đổi ngay. */

const ROI = { duration: 190, easing: "cubic-bezier(.55, 0, .85, .55)" };
const NHUN_MS = 250;

export const giamDong = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Cho món chạy từ chỗ lệch (dx, dy) về chỗ của nó. nhun: món vừa rơi hoặc vừa được thả, nên khi chạm mặt kệ thì
 * nhún nhẹ một cái và bóng dưới chân mới hiện. Món chỉ bị đẩy sang bên thì trượt, không nhún.
 */
export function chay(el: HTMLElement, dx: number, dy: number, { tre = 0, nhun = false } = {}): void {
  if (giamDong() || (Math.abs(dx) < 1 && Math.abs(dy) < 1)) return;
  el.getAnimations({ subtree: true }).forEach((a) => a instanceof CSSTransition || a.cancel());
  el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
    ...ROI,
    delay: tre,
    fill: "backwards",
  });
  if (!nhun) return;
  el.querySelector("img")?.animate(
    [{ scale: "1 1" }, { scale: "1.035 0.95", offset: 0.3 }, { scale: "0.99 1.015", offset: 0.66 }, { scale: "1 1" }],
    { duration: NHUN_MS, delay: tre + ROI.duration, easing: "ease-out" },
  );
  el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], {
    pseudoElement: "::before",
    duration: ROI.duration + NHUN_MS / 2,
    delay: tre,
    fill: "backwards",
  });
}

/** Gọi ve với các số từ tu tới den trong 300 ms, lần cuối luôn đúng den. Trả về hàm dừng. */
export function chaySo(tu: number, den: number, ve: (so: number) => void): () => void {
  if (giamDong() || tu === den) return (ve(den), () => {});
  ve(tu);
  const dau = performance.now();
  let hen = requestAnimationFrame(function buoc(luc) {
    const p = Math.min(1, Math.max(0, (luc - dau) / 300));
    ve(p === 1 ? den : Math.round((tu + (den - tu) * (1 - (1 - p) ** 3)) / 1000) * 1000);
    if (p < 1) hen = requestAnimationFrame(buoc);
  });
  return () => cancelAnimationFrame(hen);
}
