import type { ReactNode } from "react";
import { metadataChung, viewportChung } from "@/app/_khung/khung-web";
import { LOP_PHONG } from "@/app/_khung/phong-chu";
import { thuongHieu } from "@/shared/config/brand";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { MA_DAT_GIAO_DIEN } from "@/shared/lib/giao-dien";

/** Khung riêng của trang quản trị: không đầu trang, chân trang, hộp nhắn hay đếm lượt của khách (ADR-008). */
export const metadata = {
  ...metadataChung,
  title: `${chuQuanTri.ten} | ${thuongHieu.ten}`,
  robots: { index: false, follow: false },
};
export const viewport = viewportChung;

export default function Khung({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={LOP_PHONG} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MA_DAT_GIAO_DIEN }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
