"use client";

import { useLayoutEffect, useRef } from "react";
import { ghiGia } from "@/domain/gia";
import { useNn } from "@/shared/lib/ngon-ngu";
import { chaySo } from "./chuyen-dong";

/**
 * Tổng tiền chạy từ số cũ sang số mới. Sửa thẳng chữ trong thẻ, không vẽ lại cả kệ theo từng số.
 * yen: kệ vừa mở hoặc vừa đọc từ máy khách, chưa ai đổi gì, thì ghi luôn số đúng.
 */
export function TongChay({ gia, giaTu, yen }: { gia: number; giaTu: boolean; yen: boolean }) {
  const nn = useNn();
  const o = useRef<HTMLElement>(null);
  const dang = useRef(gia);
  const daYen = useRef(yen);
  useLayoutEffect(() => {
    const tu = daYen.current ? gia : dang.current;
    daYen.current = yen;
    return chaySo(tu, gia, (so) => {
      dang.current = so;
      if (o.current) o.current.textContent = ghiGia(so, giaTu, nn);
    });
  }, [gia, giaTu, nn, yen]);
  return <b ref={o}>{ghiGia(gia, giaTu, nn)}</b>;
}
