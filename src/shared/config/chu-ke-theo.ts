import "server-only";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuKeVi, type ChuKe } from "./chu-ke";
import { chuKeEn } from "./chu-ke.en";

/** Chữ của kệ theo ngôn ngữ. Trang lấy ở máy chủ rồi truyền xuống features/ke. */
export const chuKeTheo = (nn: NgonNgu): ChuKe => (nn === "en" ? chuKeEn : chuKeVi);
