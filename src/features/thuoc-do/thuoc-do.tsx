"use client";

import { useState, type CSSProperties } from "react";
import type { MonTu } from "@/domain/ke-bay-san";
import { moNhanTin } from "@/features/nhan-tin";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien, giuaCau } from "@/shared/lib/dien-chu";
import { boAnh, duongDanAnh } from "@/shared/ui/anh";
import { cacVach, DAI, xepThat } from "./xep";

/**
 * Kệ đúng tỉ lệ thật, bù cho cái kệ đầu trang đã chỉnh cỡ món. Mọi số đo đều tính bằng cm nhân với --cm,
 * là bề ngang của 1 cm trên màn hình, nên máy chủ vẽ sẵn được và không phải đo khung.
 */
export function ThuocDo({ mon, chu }: { mon: MonTu[]; chu: ChuKe["thuoc"] }) {
  const [dai, datDai] = useState<number>(DAI.dau);
  const ds = xepThat(mon, dai);
  const ten = ds.map((m) => giuaCau(m.mon.ten)).join(", ");
  // Món cao nhất của shop quyết định khung cao bao nhiêu, để kéo thước không làm trang nhảy.
  const cao = Math.max(...mon.map((m) => m.mau[0]!.caoMm / 10));
  const so = dien(chu.cm, { so: dai });

  return (
    <>
      <div className="thuoc-dau">
        <h2>{chu.de}</h2>
        <div>
          <p className="max-w-[48ch] text-phu">{chu.ta}</p>
          <label className="thuoc-keo">
            <span className="sr-only">{chu.nhan}</span>
            <input
              type="range"
              min={DAI.it}
              max={DAI.nhieu}
              step={DAI.buoc}
              value={dai}
              aria-valuetext={so}
              onChange={(e) => datDai(Number(e.target.value))}
            />
            <output aria-hidden="true">{so}</output>
          </label>
        </div>
      </div>
      <div className="thuoc" style={{ "--dai": dai, "--cao": cao } as CSSProperties}>
        <div className="thuoc-ke" aria-hidden="true">
          {ds.map(({ mon: m, rong, giua }) => (
            <span key={m.ma} className="thuoc-mon" style={{ "--x": giua, "--r": rong } as CSSProperties}>
              <picture className="contents">
                <source type="image/avif" srcSet={boAnh(m.mau[0]!.anh, "avif")} sizes={`${Math.ceil(rong * 1.3)}vw`} />
                <img
                  src={duongDanAnh(m.mau[0]!.anh, 240)}
                  srcSet={boAnh(m.mau[0]!.anh, "webp")}
                  sizes={`${Math.ceil(rong * 1.3)}vw`}
                  width={m.mau[0]!.anh.rong}
                  height={m.mau[0]!.anh.cao}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </span>
          ))}
          <i className="thuoc-mat" />
          <div className="thuoc-vach">
            {cacVach(dai).map((v) => (
              <i key={v} data-dai={v % 10 === 0 || undefined} style={{ "--x": v } as CSSProperties}>
                {v % 10 === 0 && (v % 20 === 0 || dai <= 60) && <b>{v}</b>}
              </i>
            ))}
          </div>
        </div>
      </div>
      <div className="thuoc-cuoi">
        <p role="status" className="max-w-[62ch]">
          {dien(chu.vua, { so: dai, dem: ds.length, ds: ten })}
        </p>
        <button
          type="button"
          className="nut nut-vien"
          onClick={() => moNhanTin(dien(chu.tin, { so: dai, ds: ten }))}
        >
          {chu.gui}
        </button>
      </div>
    </>
  );
}
