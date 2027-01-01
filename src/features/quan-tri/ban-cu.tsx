"use client";

import { useState } from "react";
import type { TenTep } from "@/domain/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { docBanCu, taiBanCu, type BanGhi } from "./goi";

const chu = chuQuanTri.banCu;
const LUC = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

type Props = {
  tep: readonly TenTep[];
  /** Điền bản cũ vào các ô. Trả về false là bản đó giống bản đang dùng. */
  khiLay: (cu: Partial<Record<TenTep, object>>) => boolean;
  khiHong: (e: unknown) => void;
};

/** Các lần sửa trước, lấy từ lịch sử GitHub. Lấy lại chỉ là điền vào các ô, chưa đổi gì trên web. */
export function BanCu({ tep, khiLay, khiHong }: Props) {
  const [ds, datDs] = useState<BanGhi[] | null>(null);
  const [dang, datDang] = useState(false);
  const [giong, datGiong] = useState("");

  const chay = async (viec: () => Promise<void>) => {
    datDang(true);
    await viec().catch(khiHong);
    datDang(false);
  };
  const lay = (ma: string) =>
    chay(async () => {
      const co = khiLay(await taiBanCu(ma, tep));
      datGiong(co ? "" : ma);
      if (co) scrollTo({ top: 0 });
    });

  if (!ds)
    return (
      <button
        type="button"
        className="nut nut-vien justify-self-start"
        disabled={dang}
        onClick={() => void chay(async () => datDs(await docBanCu(tep)))}
      >
        {dang ? chuQuanTri.dangMo : chu.mo}
      </button>
    );
  return (
    <ul className="border-b border-vien">
      {ds.map((b, i) => {
        const luc = LUC.format(new Date(b.luc));
        return (
          <li key={b.ma} className="flex min-h-16 items-center justify-between gap-4 border-t border-vien py-3">
            <div className="min-w-0">
              <p className="font-semibold">{luc}</p>
              <p className="text-[.95rem] [overflow-wrap:anywhere] text-phu">{b.ten}</p>
              <p role="status" className="text-[.95rem] empty:hidden">
                {giong === b.ma ? chu.giong : ""}
              </p>
            </div>
            {i === 0 ? (
              <span className="flex-none text-[.95rem]">{chu.dangDung}</span>
            ) : (
              <button
                type="button"
                className="nut nut-vien flex-none"
                aria-label={chu.layTa(luc)}
                disabled={dang}
                onClick={() => void lay(b.ma)}
              >
                {chu.lay}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
