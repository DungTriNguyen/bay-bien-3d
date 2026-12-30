"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { tachNgonNgu } from "@/domain/ngon-ngu";
import { useChu } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutNhan } from "./nut-nhan";

/** Trang đã có nút chính của mình. Trang chủ thì cái kệ tự vẽ thanh đáy riêng, có tổng tiền. */
const CO_NUT_RIENG = /^\/((mon|xem|goi-y|ke)\/.|(danh-sach|lam-rieng|xem-ke)?$)/;

/** Thanh đáy trên điện thoại, hiện sau khi khách cuộn qua màn đầu, và nhường chỗ khi tới chân trang. */
export function ThanhDay() {
  const chu = useChu();
  const { duong } = tachNgonNgu(usePathname());
  const moc = useRef<HTMLDivElement>(null);
  const [qua, datQua] = useState(false);
  const an = CO_NUT_RIENG.test(duong);

  useEffect(() => {
    if (an || !moc.current) return;
    const chan = document.querySelector("footer");
    let daQua = false;
    let toiChan = false;
    const io = new IntersectionObserver((ds) => {
      for (const e of ds) {
        if (e.target === chan) toiChan = e.isIntersecting;
        else daQua = !e.isIntersecting && e.boundingClientRect.top < 0;
      }
      datQua(daQua && !toiChan);
    });
    io.observe(moc.current);
    if (chan) io.observe(chan);
    return () => io.disconnect();
  }, [an, duong]);

  if (an) return null;
  return (
    <>
      <div ref={moc} aria-hidden="true" className="absolute top-[90svh] h-px w-px" />
      <div className="thanh-day" data-hien={qua} inert={!qua}>
        <LienKet href="/mon" className="nut nut-vien flex-1">
          {chu.chung.xemMon}
        </LienKet>
        <NutNhan className="nut nut-chinh flex-1">{chu.chung.nhanShop}</NutNhan>
      </div>
    </>
  );
}
