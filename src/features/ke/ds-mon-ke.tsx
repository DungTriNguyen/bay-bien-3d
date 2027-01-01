import { ghiGia, hienCao } from "@/domain/gia";
import { gomDong, type Ke } from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { tongKe } from "@/domain/tin-ke";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhKe } from "./hinh-ke";

type Props = { ke: Ke; mon: readonly MonTu[]; nn: NgonNgu; chu: ChuKe["sanh"]; the: ChuKe["the"] };

/** Bảng món của một kệ: ảnh nhỏ, tên, màu, số cm, giá, rồi tổng. Dùng ở trang kệ bày sẵn và trang xem kệ.
 * Món tạm chưa nhận đặt vẫn có trong bảng nhưng không tính vào tổng. */
export function DsMonKe({ ke, mon, nn, chu, the }: Props) {
  const dat = { ...ke, mon: ke.mon.filter((m) => !mon.find((x) => x.ma === m.ma)?.sapCo) };
  const tong = tongKe(dat, mon);
  return (
    <>
      <ul className="ds-mon-ke">
        {gomDong(ke).flatMap((d) => {
          const m = mon.find((x) => x.ma === d.ma);
          const mau = m?.mau.find((x) => x.id === d.mau);
          if (!m || !mau) return [];
          const ta = [
            mau.ten,
            hienCao(m.caoMonMm, nn).toLowerCase(),
            ...(m.khongKem ? [dien(the.khongKem, { gi: m.khongKem })] : []),
            ...(d.khac ? [dien(chu.khac1, { chu: d.khac })] : []),
            ...(d.soLuong > 1 ? [dien(chu.soLuong, { so: d.soLuong })] : []),
          ];
          return [
            <li key={`${d.ma}-${d.mau}-${d.khac}`}>
              <span className="ds-anh">
                <AnhKe mau={mau} sizes="56px" cho />
              </span>
              <span className="min-w-0">
                <LienKet
                  href={`/mon/${m.slug}`}
                  className="inline-flex min-h-11 items-center font-semibold hover:underline"
                >
                  {m.ten}
                </LienKet>
                <span className="-mt-1.5 block text-[.95rem] text-phu">{ta.join(", ")}</span>
              </span>
              <b className="font-semibold whitespace-nowrap tabular-nums">
                {m.sapCo ? chu.sapCo : ghiGia((m.gia + (d.khac ? m.congKhac : 0)) * d.soLuong, m.giaTu, nn)}
              </b>
            </li>,
          ];
        })}
      </ul>
      {dat.mon.length > 0 && (
        <>
          <p className="mt-4 flex items-baseline justify-between gap-4 text-[1.15rem] font-semibold">
            <span>{dien(chu.tong, { so: dat.mon.length })}</span>
            <span className="tabular-nums">{ghiGia(tong.gia, tong.giaTu, nn)}</span>
          </p>
          <p className="text-[.95rem] text-phu">{chu.tongTa}</p>
        </>
      )}
    </>
  );
}
