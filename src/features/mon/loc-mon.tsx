"use client";

import { useState, type ReactNode } from "react";
import type { Chu } from "@/shared/config/chu-giao-dien";
import { useChu } from "@/shared/lib/ngon-ngu";

type Muc = { slug: string; dip: string[]; gia: number; ngay: number; the: ReactNode };
type Cach = keyof Chu["mon"]["xepTheo"];

/** Lọc và xếp ngay tại chỗ. Mọi món đều nằm sẵn trong HTML, tắt JavaScript vẫn xem được đủ. */
export function LocMon({ ds, dip }: { ds: Muc[]; dip: { slug: string; ten: string }[] }) {
  const chu = useChu();
  const [chon, datChon] = useState("");
  const [cach, datCach] = useState<Cach>("goiY");
  const loc = chon ? ds.filter((m) => m.dip.includes(chon)) : ds;
  const xep =
    cach === "goiY" ? loc : [...loc].sort((a, b) => (cach === "re" ? a.gia - b.gia : a.ngay - b.ngay || a.gia - b.gia));

  return (
    <>
      <div className="mt-7 mb-5 flex flex-col gap-x-8 gap-y-4 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label={chu.mon.loc}
          className="-mx-(--le) flex cuon-ngang gap-1.5 px-(--le) md:mx-0 md:px-0"
        >
          {/* Chưa nhóm nào đủ món thì không có gì để lọc. */}
          {(dip.length ? [{ slug: "", ten: chu.chung.tatCaMon }, ...dip] : []).map((d) => (
            <button
              key={d.slug}
              type="button"
              className="nut-loc"
              aria-pressed={chon === d.slug}
              onClick={() => datChon(d.slug)}
            >
              {d.ten}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-phu">
          {chu.mon.xep}
          <select className="o-nhap w-auto text-chu" value={cach} onChange={(e) => datCach(e.target.value as Cach)}>
            {Object.entries(chu.mon.xepTheo).map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="luoi-mon" data-mau="dam" data-cot={4}>
        {xep.map((m) => (
          <li key={m.slug}>{m.the}</li>
        ))}
      </ul>
      <p className="mt-3 text-[.9rem] text-phu">{chu.mon.hinhTrongTu}</p>
    </>
  );
}
