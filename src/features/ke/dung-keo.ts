"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Ngón tay phải đi quá chừng này mới tính là kéo, chuột thì ít hơn vì tay cầm chuột vững hơn. */
const NGUONG_TAY = 8;
const NGUONG_CHUOT = 6;
const GIU_MS = 200;

type Dang = {
  el: HTMLElement;
  id: number;
  tay: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  chuot: boolean;
  /** Món đã nhấc lên, từ đây trang không cuộn nữa. */
  nhac: boolean;
  /** Đã đi quá ngưỡng, thả ra là dời chứ không phải chạm. */
  daDi: boolean;
  /** Ngón tay vuốt dọc trước khi món nhấc: nhường cho trang cuộn. */
  cuon: boolean;
  hen: ReturnType<typeof setTimeout> | undefined;
};

export type ViecKeo = {
  nhac(id: number): void;
  /** dx, dy: đoạn đã kéo so với chỗ đứng, tính bằng điểm ảnh. */
  tha(id: number, dx: number, dy: number, el: HTMLElement): void;
  huy(el: HTMLElement, dx: number, dy: number): void;
  cham(id: number, banPhim: boolean): void;
};

/**
 * Kéo món bằng ngón tay và chuột. Vuốt dọc luôn là của trang (touch-action: pan-y ở ke.css); kéo ngang hoặc
 * giữ 200 ms thì món mới nhấc. Trong lúc kéo chỉ sửa thẳng transform, không vẽ lại qua React.
 */
export function useKeo(khung: RefObject<HTMLElement | null>, viec: ViecKeo): void {
  const goi = useRef(viec);
  useEffect(() => {
    goi.current = viec;
  });

  useEffect(() => {
    const goc = khung.current;
    if (!goc) return;
    let k: Dang | null = null;

    const mon = (e: Event) => (e.target as Element).closest<HTMLElement>("[data-id]");
    const nhac = () => {
      if (!k || k.nhac) return;
      clearTimeout(k.hen);
      k.nhac = true;
      k.el.dataset.nhac = "";
      goc.dataset.keo = "";
      try {
        k.el.setPointerCapture(k.tay);
      } catch {
        // Ngón tay vừa rời màn hình, sự kiện thả sẽ tới ngay sau đây.
      }
      goi.current.nhac(k.id);
    };
    const buong = () => {
      if (!k) return null;
      const xong = k;
      clearTimeout(xong.hen);
      delete xong.el.dataset.nhac;
      delete goc.dataset.keo;
      xong.el.style.transform = "";
      k = null;
      return xong;
    };
    const huy = () => {
      const x = buong();
      if (x?.nhac) goi.current.huy(x.el, x.dx, x.dy);
    };

    const xuong = (e: PointerEvent) => {
      if (k && !k.el.isConnected) buong();
      const el = mon(e);
      if (k || !el || !e.isPrimary || e.button !== 0) return;
      const chuot = e.pointerType === "mouse";
      k = {
        el,
        id: Number(el.dataset.id),
        tay: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        dx: 0,
        dy: 0,
        chuot,
        nhac: false,
        daDi: false,
        cuon: false,
        hen: chuot ? undefined : setTimeout(nhac, GIU_MS),
      };
    };
    const di = (e: PointerEvent) => {
      if (!k || e.pointerId !== k.tay) return;
      k.dx = e.clientX - k.x;
      k.dy = e.clientY - k.y;
      const xa = Math.hypot(k.dx, k.dy) > (k.chuot ? NGUONG_CHUOT : NGUONG_TAY);
      if (xa && !k.nhac && !k.cuon) {
        if (k.chuot || Math.abs(k.dx) > Math.abs(k.dy)) nhac();
        else {
          k.cuon = true;
          clearTimeout(k.hen);
        }
      }
      if (!k.nhac) return;
      k.daDi ||= xa;
      k.el.style.transform = `translate3d(${k.dx}px, ${k.dy}px, 0)`;
    };
    const len = (e: PointerEvent) => {
      if (!k || e.pointerId !== k.tay) return;
      const x = buong()!;
      if (x.nhac && x.daDi) goi.current.tha(x.id, x.dx, x.dy, x.el);
      else if (!x.cuon) goi.current.cham(x.id, false);
    };
    const ngat = (e: PointerEvent) => {
      if (k && e.pointerId === k.tay) huy();
    };
    // Chỉ chặn cuộn sau khi món đã nhấc. Phải khai passive: false từ đầu thì mới chặn được.
    const chanCuon = (e: TouchEvent) => {
      if (k?.nhac && e.cancelable) e.preventDefault();
    };
    const menu = (e: Event) => {
      if (mon(e) && (k ? !k.chuot : !matchMedia("(hover: hover)").matches)) e.preventDefault();
    };
    const khongKeoAnh = (e: Event) => e.preventDefault();
    // Trình đọc màn hình và điều khiển bằng giọng nói chỉ gửi click, không gửi con trỏ.
    const bam = (e: MouseEvent) => {
      const el = mon(e);
      if (el && e.detail === 0) goi.current.cham(Number(el.dataset.id), true);
    };

    goc.addEventListener("pointerdown", xuong);
    goc.addEventListener("pointermove", di);
    goc.addEventListener("pointerup", len);
    goc.addEventListener("pointercancel", ngat);
    goc.addEventListener("touchmove", chanCuon, { passive: false });
    goc.addEventListener("contextmenu", menu);
    goc.addEventListener("dragstart", khongKeoAnh);
    goc.addEventListener("click", bam);
    return () => {
      buong();
      goc.removeEventListener("pointerdown", xuong);
      goc.removeEventListener("pointermove", di);
      goc.removeEventListener("pointerup", len);
      goc.removeEventListener("pointercancel", ngat);
      goc.removeEventListener("touchmove", chanCuon);
      goc.removeEventListener("contextmenu", menu);
      goc.removeEventListener("dragstart", khongKeoAnh);
      goc.removeEventListener("click", bam);
    };
  }, [khung]);
}
