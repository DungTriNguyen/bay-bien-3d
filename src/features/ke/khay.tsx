"use client";

import type { Ref } from "react";
import { hienGia } from "@/domain/gia";
import type { Ke } from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { AnhKe } from "./hinh-ke";

type Props = {
  ref?: Ref<HTMLUListElement>;
  mon: readonly MonTu[];
  ke: Ke;
  chu: ChuKe["ke"];
  soMon: number;
  them(m: MonTu): void;
};

/** Khay món. Bấm là thêm, không kéo, để vuốt ngang khay không bị nhầm thành dời món. */
export function Khay({ ref, mon, ke, chu, soMon, them }: Props) {
  const nn = useNn();
  return (
    <ul ref={ref} className="khay" aria-label={chu.khay}>
      {mon.map((m, i) => {
        const co = ke.mon.filter((x) => x.ma === m.ma).length;
        const nhan = dien(chu.khayMon, { ten: m.ten, gia: hienGia(m, nn) });
        return (
          <li key={m.ma}>
            <button
              type="button"
              className="khay-o"
              aria-label={co ? `${nhan}, ${dien(chu.khayCo, { so: co })}` : nhan}
              onClick={() => them(m)}
            >
              <span className="khay-anh">
                {/* Ô ngoài màn hình đầu thì đợi khách vuốt tới mới tải. */}
                <AnhKe mau={m.mau[0]!} sizes="(min-width: 861px) 64px, 48px" cho={i > 5} />
                {co > 0 && <b className="khay-so">{co}</b>}
              </span>
              <span className="khay-ten">{m.ten}</span>
            </button>
          </li>
        );
      })}
      <li>
        <LienKet href="/mon" className="khay-o khay-het">
          <span className="khay-anh">{dien(chu.khayTatCa, { so: soMon })}</span>
        </LienKet>
      </li>
    </ul>
  );
}
