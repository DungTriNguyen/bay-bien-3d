"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { dem } from "@/shared/lib/dem";

/** Đếm mỗi lần khách mở một trang, kể cả khi chuyển trang mà web không tải lại. */
export function DemXem() {
  const trang = usePathname();
  useEffect(() => dem("xem", { trang }), [trang]);
  return null;
}
