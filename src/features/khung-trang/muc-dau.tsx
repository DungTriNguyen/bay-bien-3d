"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { tachNgonNgu } from "@/domain/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";

/** Một mục đứng trên nét kệ. Trang đang mở có chấm son treo dưới nét, như dấu nặng trong logo. */
export function MucDau({ href, children }: { href: string; children: ReactNode }) {
  const { duong } = tachNgonNgu(usePathname());
  const dangO = duong === href || duong.startsWith(`${href}/`);
  return (
    <LienKet href={href} className="dau-muc" aria-current={dangO ? "page" : undefined}>
      {children}
    </LienKet>
  );
}
