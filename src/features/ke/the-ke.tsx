import { ghiGia } from "@/domain/gia";
import type { KeBaySanDayDu, MonTu } from "@/domain/ke-bay-san";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { LienKet } from "@/shared/ui/lien-ket";
import { KeTinh } from "./hinh-ke";
import { NutBayKe } from "./nut-bay";

type Props = { ds: KeBaySanDayDu[]; mon: readonly MonTu[]; nn: NgonNgu; chu: ChuKe };

const sizes = ({ hep }: { hep: { rong: number } }) =>
  `(min-width: 861px) ${Math.ceil(hep.rong * 0.32)}vw, ${Math.ceil(hep.rong)}vw`;

/** Dãy thẻ kệ bày sẵn: kệ nhỏ trên đúng màu tường của nó, tên, số món, tổng tiền. */
export function LuoiKe({ ds, mon, nn, chu }: Props) {
  const c = chu.sanh;
  return (
    <ul className="luoi-ke">
      {ds.map((k) => (
        <li key={k.slug} className="the-ke-san">
          <div className="ke-khu" data-tuong={k.tuong}>
            <KeTinh ke={k.ke} mon={mon} nn={nn} chu={chu.ke} kieu="mon" sizes={sizes} cho />
          </div>
          <div className="the-ke-tin">
            <h3>{k.ten}</h3>
            <p className="tabular-nums">
              {dien(c.soMon, { so: k.ke.mon.length, gia: ghiGia(k.gia, k.giaTu, nn) })}
            </p>
            <div className="the-ke-viec">
              <NutBayKe
                ke={k.ke}
                bao={dien(chu.ke.daThay, { ten: k.ten })}
                className="nut nut-vien"
                aria-label={dien(c.bayThuTa, { ten: k.ten })}
              >
                {c.bayThu}
              </NutBayKe>
              <LienKet
                href={`/ke/${k.slug}`}
                className="inline-flex min-h-12 items-center underline underline-offset-4"
                aria-label={dien(c.xemTa, { ten: k.ten })}
              >
                {c.xem}
              </LienKet>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
