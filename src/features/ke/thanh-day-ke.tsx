"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Nút chính của kệ đã trôi khỏi mép trên thì mới cần thanh đáy. Kệ hoặc chân trang còn trong màn hình thì ẩn,
 * để không đè lên nội dung.
 */
export function useThanhDay(nut: RefObject<HTMLElement | null>, khung: RefObject<HTMLElement | null>): boolean {
  const [hien, datHien] = useState(false);
  useEffect(() => {
    const chan = document.querySelector("footer");
    const ds = [nut.current, khung.current, chan].filter((x) => x !== null);
    const thay = new Map<Element, boolean>();
    let qua = false;
    const io = new IntersectionObserver((e) => {
      for (const x of e) {
        thay.set(x.target, x.isIntersecting);
        if (x.target === nut.current) qua = !x.isIntersecting && x.boundingClientRect.top < 0;
      }
      datHien(qua && ![...thay.values()].includes(true));
    });
    ds.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, [nut, khung]);
  return hien;
}
