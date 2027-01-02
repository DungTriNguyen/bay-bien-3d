"use client";

import { useState, type ReactNode } from "react";
import { chuMon } from "@/shared/config/chu-quan-tri-mon";

const chu = chuMon.tiengAnh;
type TiengAnhProps = { can: boolean; chuaXem: boolean; dich: string; children: ReactNode };

/** Bản tiếng Anh gập lại dưới ô tiếng Việt, tự mở khi cần xem lại hoặc đang sai. */
export function TiengAnh({ can, chuaXem, dich, children }: TiengAnhProps) {
  const [tuMo, datTuMo] = useState(false);
  return (
    <details
      open={tuMo || can}
      onToggle={(e) => datTuMo(e.currentTarget.open)}
      className="border-l-2 border-vien pl-4 [&[open]]:pb-2"
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-x-3 text-[.95rem]">
        <span className="font-semibold underline underline-offset-4">{chu.ten}</span>
        {chuaXem && <span className="text-nhan">{chu.xemLai}</span>}
      </summary>
      <div className="grid gap-2">
        {children}
        {dich.trim() && (
          <a
            href={`https://translate.google.com/?${new URLSearchParams({ sl: "vi", tl: "en", op: "translate", text: dich })}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-self-start text-[.95rem] underline underline-offset-4"
          >
            {chu.dich}
          </a>
        )}
      </div>
    </details>
  );
}
