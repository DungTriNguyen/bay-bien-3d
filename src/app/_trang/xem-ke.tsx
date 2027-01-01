import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { XemKe } from "@/features/ke";
import { chuKeTheo } from "@/shared/config/chu-ke-theo";
import { pageMetadata } from "@/shared/lib/seo";

/** Kệ nằm trong địa chỉ và có tên khách, nên không cho Google đọc. */
export async function seo(nn: NgonNgu) {
  const { ten, moTa } = chuKeTheo(nn).xem;
  return pageMetadata({ nn, duong: "/xem-ke", tieuDe: ten, moTa, anhChiaSe: "trang-chu", lenGoogle: false });
}

export async function Trang({ nn }: { nn: NgonNgu }) {
  return <XemKe mon={await getKho(nn).tuXem()} chu={chuKeTheo(nn)} />;
}
