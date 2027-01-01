import localFont from "next/font/local";

const phongDe = localFont({
  src: "../../../brand/chu/web/phudu.woff2",
  variable: "--f-d",
  display: "swap",
  weight: "300 900",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});
const phongThan = localFont({
  src: "../../../brand/chu/web/snpro.woff2",
  variable: "--f-b",
  display: "swap",
  weight: "200 900",
  fallback: ["Segoe UI", "sans-serif"],
});

/** Đặt ở thẻ html của mọi khung trang. */
export const LOP_PHONG = `${phongDe.variable} ${phongThan.variable}`;
