"use client";

import { useRef } from "react";
import { LinkDanhSach } from "@/features/danh-sach";
import { useChu } from "@/shared/lib/ngon-ngu";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";

export type Muc = { ten: string; href: string };

/** Thực đơn toàn màn hình trên điện thoại. Chọn xong thì tự đóng. */
export function ThucDon({ mon, trang }: { mon: Muc[]; trang: Muc[] }) {
  const chu = useChu();
  const hop = useRef<HTMLDialogElement>(null);
  const dong = () => hop.current?.close();
  return (
    <>
      <button
        type="button"
        className="dau-muc ml-auto lg:hidden"
        aria-label={chu.chung.moMenu}
        onClick={() => hop.current?.showModal()}
      >
        {chu.chung.menu}
      </button>
      <dialog ref={hop} aria-label={chu.chung.menu} data-mau="dam" className="thuc-don">
        <div className="dau-ke bien">
          <Logo className="h-(--co-logo) w-auto" />
          <button type="button" className="dau-muc ml-auto" onClick={dong}>
            {chu.chung.dong}
          </button>
        </div>
        <ul className="thuc-don-ke">
          {mon.map((m) => (
            <li key={m.href}>
              <LienKet href={m.href} onClick={dong}>
                {m.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <LinkDanhSach
          onClick={dong}
          className="mx-(--le) mt-5 flex min-h-12 items-center text-[1.1rem] font-semibold"
        />
        <ul aria-label={chu.chung.giupDo} className="grid grid-cols-2 gap-x-6 bien pt-5">
          {trang.map((m) => (
            <li key={m.href}>
              <LienKet href={m.href} onClick={dong} className="flex min-h-12 items-center text-[1.1rem]">
                {m.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-x-6 bien pt-1 pb-8 text-[1.1rem]">
          <NutNgonNgu className="flex min-h-12 items-center underline underline-offset-4" />
          <NutGiaoDien coChu className="flex min-h-12 items-center gap-2 text-left" />
        </div>
      </dialog>
    </>
  );
}
