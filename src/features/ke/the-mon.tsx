"use client";

import { useEffect, useRef, useState } from "react";
import { kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import { dinhDangTien, ghiGia, hienCao } from "@/domain/gia";
import { gonKhac, KHAC_TOI_DA, type MonKe } from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { LienKet } from "@/shared/ui/lien-ket";

type Props = {
  m: MonKe;
  ban: MonTu;
  chu: ChuKe["the"];
  /** Mở bằng bàn phím thì đưa con trỏ vào thẻ. */
  vao: boolean;
  /** Chỗ đứng của thẻ khi nổi cạnh món, trên máy tính. */
  ben?: { ngang: "trai" | "phai"; x: number; tang: 0 | 1 };
  doiMau(id: string): void;
  /** dau: chữ đầu tiên sau khi bấm vào ô, để cả lần gõ hoàn tác một lượt. */
  doiKhac(khac: string, dau: boolean): void;
  nhich(buoc: number): void;
  doiTang(): void;
  cat(): void;
  dong(): void;
};

/** Số bước của nút sang trái, sang phải: 5% vùng để món. */
const BUOC = 50;

export function TheMon({ m, ban, chu, vao, ben, doiMau, doiKhac, nhich, doiTang, cat, dong }: Props) {
  const nn = useNn();
  const loi = useChu().mon;
  const the = useRef<HTMLDivElement>(null);
  const dau = useRef(true);
  const [go, datGo] = useState<string | null>(null);
  const la = kyTuKhongKhacDuoc(go ?? "");
  const dai = [...(go ?? "").normalize("NFC").trim()].length > KHAC_TOI_DA;
  const cao = hienCao(ban.caoMonMm, nn);
  const cong = m.khac ? ban.congKhac : 0;

  useEffect(() => {
    if (vao) the.current?.focus({ preventScroll: true });
    the.current?.scrollIntoView({ block: "nearest" });
  }, [vao]);

  return (
    <div
      ref={the}
      className="the-ke"
      role="group"
      tabIndex={-1}
      aria-label={dien(chu.ten, { ten: ban.ten })}
      data-ben={ben?.ngang}
      data-tang={ben?.tang}
      style={ben && ({ "--bx": ben.x } as React.CSSProperties)}
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[1.1rem] leading-tight font-bold">{ban.ten}</p>
        <p className="font-semibold whitespace-nowrap tabular-nums">{ghiGia(ban.gia + cong, ban.giaTu, nn)}</p>
      </div>
      <p className="-mt-1.5 text-[.95rem]">
        {cao}
        {ban.khongKem && `, ${dien(chu.khongKem, { gi: ban.khongKem })}`}.
      </p>
      {ban.mau.length > 1 && (
        <fieldset className="flex flex-wrap items-center gap-x-1">
          <legend className="sr-only">{chu.mau}</legend>
          {ban.mau.map((c) => (
            <label key={c.id} className="o-mau hat-ke">
              <input type="radio" name="mau-mon" checked={m.mau === c.id} onChange={() => doiMau(c.id)} />
              <i style={{ background: c.hex }} aria-hidden="true" />
              <span className="sr-only">{c.ten}</span>
            </label>
          ))}
          <span className="ml-2 text-[.95rem]" aria-hidden="true">
            {ban.mau.find((c) => c.id === m.mau)?.ten}
          </span>
        </fieldset>
      )}
      {ban.khacDuoc && (
        <label className="grid gap-1 text-[.95rem] font-semibold">
          {chu.khac}
          <input
            type="text"
            className="o-ke"
            value={go ?? m.khac}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-invalid={dai || la.length > 0}
            aria-describedby="khac-ta"
            onFocus={() => (dau.current = true)}
            onChange={(e) => {
              datGo(e.target.value);
              doiKhac(gonKhac(e.target.value), dau.current);
              dau.current = false;
            }}
            onBlur={() => !dai && !la.length && datGo(null)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && e.currentTarget.blur()}
          />
          <span id="khac-ta" role="status" className="text-[.9rem] font-normal">
            {la.length ? loi.kyTu(la.join(" ")) : dien(chu.khacTa, { so: KHAC_TOI_DA })}
            {ban.congKhac > 0 && ` ${dien(chu.khacCong, { gia: dinhDangTien(ban.congKhac, nn) })}`}
          </span>
        </label>
      )}
      <div className="the-ke-nut" data-hang="doi">
        <button type="button" className="nut-ke" onClick={() => nhich(-BUOC)}>
          <BieuTuong ten="trai" className="size-5" />
          {chu.trai}
        </button>
        <button type="button" className="nut-ke" onClick={() => nhich(BUOC)}>
          {chu.phai}
          <BieuTuong ten="phai" className="size-5" />
        </button>
        <button type="button" className="nut-ke" onClick={doiTang}>
          {m.tang ? chu.len : chu.xuong}
        </button>
      </div>
      <div className="the-ke-nut" data-hang="xong">
        <button type="button" className="nut-chu" onClick={cat}>
          {chu.cat}
        </button>
        <LienKet href={`/mon/${ban.slug}`} className="nut-chu">
          {chu.xem}
        </LienKet>
        <button type="button" className="nut-ke nut-ke-chinh" onClick={dong}>
          {chu.xong}
        </button>
      </div>
    </div>
  );
}
