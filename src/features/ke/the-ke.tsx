import { ghiGia } from "@/domain/gia";
import { TANG } from "@/domain/ke";
import type { KeBaySanDayDu, MonTu } from "@/domain/ke-bay-san";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { LienKet } from "@/shared/ui/lien-ket";
import { HangKe } from "./hang-ke";
import { NutBayKe } from "./nut-bay";

type Props = { ds: KeBaySanDayDu[]; mon: readonly MonTu[]; nn: NgonNgu; chu: ChuKe; className?: string };

/** Màu của từng món trên kệ, chia theo tầng. */
const cacTang = (k: KeBaySanDayDu, mon: readonly MonTu[]) =>
  TANG.map((t) =>
    k.ke.mon.flatMap((m) => {
      const mau = m.tang === t ? mon.find((x) => x.ma === m.ma)?.mau.find((x) => x.id === m.mau) : undefined;
      return mau ? [mau] : [];
    }),
  ).filter((ds) => ds.length);

/** Kệ bày sẵn: mỗi kệ là một mảng tường lớn, món đứng trên mặt kệ, tên và giá ở dưới. */
export function LuoiKe({ ds, mon, nn, chu, className = "" }: Props) {
  const c = chu.sanh;
  return (
    <ul className={`luoi-ke ${className}`}>
      {ds.map((k) => (
        <li key={k.slug} className="the-ke-san" data-tuong={k.tuong}>
          <HangKe hang={cacTang(k, mon)} sizes="(min-width: 861px) 10vw, 20vw" />
          <div className="the-ke-tin">
            <h3>{k.ten}</h3>
            <p className="tabular-nums">{dien(c.soMon, { so: k.ke.mon.length, gia: ghiGia(k.gia, k.giaTu, nn) })}</p>
            <LienKet
              href={`/ke/${k.slug}`}
              className="inline-flex min-h-11 items-center justify-self-start underline underline-offset-4"
              aria-label={dien(c.xemTa, { ten: k.ten })}
            >
              {c.xem}
            </LienKet>
            <NutBayKe
              ke={k.ke}
              bao={dien(chu.ke.daThay, { ten: k.ten })}
              className="nut"
              aria-label={dien(c.bayThuTa, { ten: k.ten })}
            >
              {c.bayThu}
            </NutBayKe>
          </div>
        </li>
      ))}
    </ul>
  );
}
