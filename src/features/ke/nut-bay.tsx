"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { gonKhac, type Ke } from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinKe } from "@/domain/tin-ke";
import { moNhanTin } from "@/features/nhan-tin";
import { useNn } from "@/shared/lib/ngon-ngu";
import { khoViec, type Viec } from "./kho";

/** Để việc lại rồi về trang chủ. Đang ở trang chủ thì cái kệ nhận việc ngay. */
export function useGuiViec(): (v: Viec) => void {
  const nn = useNn();
  const duong = usePathname();
  const router = useRouter();
  return (v) => {
    khoViec.ghi(v);
    const nha = duongTheo(nn, "/");
    if (duong !== nha) router.push(nha);
  };
}

type Chung = { className?: string; children: ReactNode; "aria-label"?: string };

/** "Bày thử": thay kệ đang có bằng một kệ bày sẵn, giữ tên khách đã gõ, hoàn tác được. */
export function NutBayKe({ ke, bao, ...nut }: Chung & { ke: Ke; bao: string }) {
  const gui = useGuiViec();
  return <button type="button" onClick={() => gui({ loai: "thay", ke, chu: bao, giuTen: true })} {...nut} />;
}

/** "Bày thử lên kệ" ở trang món: thêm món vào kệ đang lưu rồi về trang chủ. */
export function NutBayMon({ ma, mau, khac = "", ...nut }: Chung & { ma: string; mau: string; khac?: string }) {
  const gui = useGuiViec();
  return <button type="button" onClick={() => gui({ loai: "them", ma, mau, khac: gonKhac(khac) })} {...nut} />;
}

/** Nhắn shop một kệ bày sẵn, lời nhắn y như khi khách tự xếp. */
export function NutNhanKe({ ke, mon, ...nut }: Chung & { ke: Ke; mon: MonTu[] }) {
  const nn = useNn();
  return <button type="button" onClick={() => moNhanTin(soanTinKe(ke, mon, location.origin, nn))} {...nut} />;
}
