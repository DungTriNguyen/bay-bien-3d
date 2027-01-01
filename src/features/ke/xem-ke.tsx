"use client";

import { useMemo, useSyncExternalStore } from "react";
import * as K from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import { duongTheo } from "@/domain/ngon-ngu";
import { TIN_MO } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien } from "@/shared/lib/dien-chu";
import { useThamSo } from "@/shared/lib/dung-trinh-duyet";
import { useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { DsMonKe } from "./ds-mon-ke";
import { KeTinh } from "./hinh-ke";
import { NutNhanKe, useGuiViec } from "./nut-bay";

const khongDoi = () => () => {};

/**
 * Kệ người khác gửi, chỉ xem. Kệ nằm trong địa chỉ nên trang dựng sẵn chỉ có khung, trình duyệt đọc xong mới vẽ món.
 * Không đụng tới kệ khách đang lưu, trừ khi bấm "Sửa kệ này".
 * mon có cả món tạm chưa nhận đặt: kệ cũ vẫn vẽ đủ món, nhưng giá, mã, lời nhắn và nút sửa chỉ tính món đặt được.
 */
export function XemKe({ mon, chu }: { mon: MonTu[]; chu: ChuKe }) {
  const nn = useNn();
  const tim = useThamSo();
  const may = useSyncExternalStore(
    khongDoi,
    () => false,
    () => true,
  );
  const gui = useGuiViec();
  const tu = useMemo(() => K.taoTu(mon), [mon]);
  const doc = useMemo(() => (may ? null : K.docLinkKe(tim, tu)), [may, tim, tu]);
  const ban = useMemo(() => mon.filter((m) => !m.sapCo), [mon]);
  const tach = useMemo(() => (doc ? K.tachCho(doc.ke, K.taoTu(ban)) : null), [doc, ban]);
  const c = chu.xem;
  const nghi = doc?.biBo.filter((b) => b.vi !== "het-khac") ?? [];
  const nghiKhac = (doc?.biBo.length ?? 0) - nghi.length;
  const hong = !may && (!doc || (!doc.ke.mon.length && !nghi.length));

  if (hong)
    return (
      <div className="bien py-20 lg:py-28">
        <h1 className="text-[clamp(2.2rem,5vw,4rem)]">{c.hongDe}</h1>
        <p className="mt-4 max-w-[52ch] text-[1.1rem]">{c.hongTa}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LienKet href="/" className="nut nut-chinh">
            {c.keMoi}
          </LienKet>
          <button type="button" className="nut nut-vien" onClick={() => moNhanTin(TIN_MO[nn].chung)}>
            {chu.ke.hoiShop}
          </button>
        </div>
      </div>
    );

  const ke = doc?.ke ?? K.KE_TRONG;
  const keDat = tach?.ke ?? K.KE_TRONG;
  const cho = tach?.cho ?? [];
  const doiMa = Boolean(doc && (doc.thieu || doc.biBo.length || cho.length));
  const hoiThay = () =>
    moNhanTin(
      dien(c.hoiThayTin, {
        ma: [...new Set([...nghi.map((b) => b.ma), ...cho])].join(", "),
        link: location.origin + duongTheo(nn, "/xem-ke") + location.search,
      }),
    );

  return (
    <>
      <section className="ke-khu" data-tuong={ke.tuong} aria-label={c.ten}>
        <KeTinh
          ke={ke}
          mon={mon}
          nn={nn}
          chu={{ ...chu.ke, khuKe: chu.sanh.keMon }}
          cap="h1"
          dong={[chu.ke.dong1, ke.ten ? dien(chu.ke.dong2Ten, { ten: ke.ten }) : chu.ke.dong2]}
        />
        <p className="ke-bang ke-bang-mong ke-nho">
          {chu.ke.ghiChu} {chu.ke.ghiChuCm}
        </p>
      </section>
      <div className="ke-tin bien py-10 lg:py-16">
        <div>
          {may && (
            <>
              <p role="status">{c.dangMo}</p>
              <noscript>
                <p>{c.canJs}</p>
              </noscript>
            </>
          )}
          {doc?.thieu && <p className="ke-luu-y">{c.thieu}</p>}
          {(nghi.length > 0 || cho.length > 0) && (
            <div className="ke-luu-y">
              {nghi.length > 0 && <p>{dien(c.nghiBan, { so: nghi.length })}</p>}
              {cho.length > 0 && <p>{dien(c.chuaNhan, { so: cho.length })}</p>}
              <button type="button" className="nut nut-vien mt-3" onClick={hoiThay}>
                {c.hoiThay}
              </button>
            </div>
          )}
          {nghiKhac > 0 && <p className="ke-luu-y">{dien(c.nghiKhac, { so: nghiKhac })}</p>}
          {ke.mon.length > 0 && (
            <>
              <h2 className="mb-3 text-[clamp(1.7rem,3vw,2.4rem)]">{chu.sanh.keMon}</h2>
              <DsMonKe ke={ke} mon={mon} nn={nn} chu={chu.sanh} the={chu.the} />
              <p className="mt-1 text-[.95rem] text-phu">{c.gia}</p>
            </>
          )}
        </div>
        {keDat.mon.length > 0 && (
          <div className="ke-tin-nut">
            <p>
              {doiMa ? c.maMoi : c.ma}: <b className="font-semibold tracking-wider">{K.maKe(keDat)}</b>
            </p>
            <NutNhanKe ke={keDat} mon={ban} className="nut nut-chinh w-full">
              {chu.sanh.nhanKe}
            </NutNhanKe>
            <button
              type="button"
              className="nut nut-vien w-full"
              onClick={() => gui({ loai: "thay", ke: keDat, chu: chu.ke.daThayLink, giuTen: false })}
            >
              {c.sua}
            </button>
            <p className="text-[.95rem] text-phu">{chu.ke.truocKhiNhan}</p>
          </div>
        )}
      </div>
    </>
  );
}
