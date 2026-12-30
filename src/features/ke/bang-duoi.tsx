"use client";

import { useState, type RefObject } from "react";
import { duongTheo } from "@/domain/ngon-ngu";
import { gonTen, linkKe, TEN_TOI_DA, TUONG, type Ke, type Tuong } from "@/domain/ke";
import { chep } from "@/features/nhan-tin";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { useNn } from "@/shared/lib/ngon-ngu";

type Props = {
  ke: Ke;
  chu: ChuKe["ke"];
  coTruoc: boolean;
  chanLuu: boolean;
  nutHoanTac: RefObject<HTMLButtonElement | null>;
  doiTuong(t: Tuong): void;
  doiTen(ten: string): void;
  danDeu(): void;
  don(): void;
  hoanTac(): void;
  bao(chu: string): void;
};

/** Các việc chỉnh sửa sau khi đã thêm món: màu tường, tên, dàn đều, dọn, hoàn tác, chép link. */
export function BangDuoi({ ke, chu, coTruoc, chanLuu, nutHoanTac, ...p }: Props) {
  const nn = useNn();
  const trong = !ke.mon.length;
  const [go, datGo] = useState<string | null>(null);
  const [link, datLink] = useState("");
  const dai = [...(go ?? "").normalize("NFC").trim()].length > TEN_TOI_DA;

  const chepLink = async () => {
    const l = location.origin + duongTheo(nn, linkKe(ke));
    const duoc = await chep(l);
    datLink(duoc ? "" : l);
    p.bao(duoc ? chu.daChepLink : chu.khongChep);
  };

  return (
    <div className="ke-duoi">
      <fieldset className="ke-tuong">
        <legend className="sr-only">{chu.mauTuong}</legend>
        <span aria-hidden="true" className="ke-tuong-ten">
          {chu.mauTuong}: {chu.tuong[ke.tuong]}
        </span>
        <span className="ke-tuong-ds">
          {TUONG.map((t) => (
            <label key={t} className="o-mau hat-ke">
              <input type="radio" name="tuong" value={t} checked={ke.tuong === t} onChange={() => p.doiTuong(t)} />
              <i data-tuong={t} className="bg-(--tuong)" aria-hidden="true" />
              <span className="sr-only">{chu.tuong[t]}</span>
            </label>
          ))}
        </span>
      </fieldset>

      <div className="ke-ten">
        <label>
          <span>{chu.ten}</span>
          <input
            type="text"
            name="ten-ke"
            className="o-ke"
            value={go ?? ke.ten}
            placeholder={chu.tenGoiY}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-invalid={dai}
            aria-describedby="ten-ke-bao"
            onChange={(e) => {
              datGo(e.target.value);
              p.doiTen(gonTen(e.target.value));
            }}
            onBlur={() => !dai && datGo(null)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && e.currentTarget.blur()}
          />
        </label>
        <span id="ten-ke-bao" role="status">
          {dai && dien(chu.tenDai, { so: TEN_TOI_DA })}
        </span>
      </div>

      <div className="ke-viec">
        <button type="button" className="nut-chu" aria-disabled={trong} onClick={() => !trong && p.danDeu()}>
          {chu.danDeu}
        </button>
        <button type="button" className="nut-chu" aria-disabled={trong} onClick={() => !trong && p.don()}>
          {chu.donTrong}
        </button>
        <button
          ref={nutHoanTac}
          type="button"
          className="nut-chu"
          aria-disabled={!coTruoc}
          onClick={() => coTruoc && p.hoanTac()}
        >
          {chu.hoanTac}
        </button>
        <button type="button" className="nut-chu" aria-disabled={trong} onClick={() => !trong && void chepLink()}>
          {chu.chepLink}
        </button>
      </div>

      {link && (
        <label className="ke-link">
          <span className="sr-only">{chu.linkKe}</span>
          <input type="text" className="o-ke" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
      {chanLuu && <p className="ke-nho">{chu.chanLuu}</p>}
      <p className="ke-nho">{chu.truocKhiNhan}</p>
    </div>
  );
}
