"use client";

import { useState } from "react";
import {
  boMonKe,
  datCo,
  dichMon,
  sangTangKia,
  themMonKe,
  thayMon,
  theoTang,
  tuLinkKe,
  type MonDung,
  type MucKe,
} from "@/domain/bieu-mau-ke";
import { datO, type DsLoiMuc, type Muc as MucThu } from "@/domain/bieu-mau-muc";
import { ghiGia } from "@/domain/gia";
import { TUONG, type Tang, type Tuong } from "@/domain/ke";
import { KE_TRANG_CHU, thanhKe, type MonTu } from "@/domain/ke-bay-san";
import { tongKe } from "@/domain/tin-ke";
import { KeTinh } from "@/features/ke";
import { chuKeVi } from "@/shared/config/chu-ke";
import { chuKeSan as chu, chuMuc } from "@/shared/config/chu-quan-tri-noi-dung";
import { idO, type Soan } from "./dung-soan";
import { Dong, LoiO, Muc } from "./khung";
import { DsCon, NutBo, NutChu, NutDoi, OChu, OCo, VungMuc } from "./o-soan";

type Props = {
  muc: MucKe;
  s: Soan;
  tu: readonly MonTu[];
  khiMacDinh: () => void;
  khiBo: () => void;
};

/** Hình một kệ, chỉ để nhìn. Tên và giá có chữ riêng bên cạnh nên trình đọc màn hình bỏ qua. */
export function XemKe({ muc, tu }: { muc: MucKe; tu: readonly MonTu[] }) {
  return <KeTinh ke={thanhKe(muc.vi, tu)} mon={tu} nn="vi" chu={chuKeVi.ke} khongLink />;
}

/** Sửa một kệ bày sẵn. */
export function SuaKe({ muc, s, tu, khiMacDinh, khiBo }: Props) {
  const canh = s.canh(muc);
  const { vi } = muc;
  const laMoi = s.tinhTrang(muc) === "moi";
  const { gia, giaTu } = tongKe(thanhKe(vi, tu), tu);
  const suaVi = (viec: (vi: MucThu["vi"]) => MucThu["vi"]) => canh.khiSua((m) => ({ ...m, vi: viec(m.vi) }));
  return (
    <VungMuc value={canh}>
      <a href="#ke" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {chu.veDs}
      </a>
      <h1 className="mt-3 text-[clamp(1.9rem,4.4vw,3.4rem)]">{vi.ten}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-x-5 text-phu">
        {chu.soMon(vi.mon.length, ghiGia(gia, giaTu, "vi"))}
        {laMoi ? (
          <span>{chu.moi.la}</span>
        ) : (
          <a
            href={`/ke/${muc.id}`}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center text-chu underline underline-offset-4"
          >
            {chu.xem}
          </a>
        )}
      </p>

      <Muc de={chu.bay.de} ta={chu.bay.ta}>
        <div data-tuong={vi.tuong} className="ke-khu overflow-hidden rounded-[6px]">
          <div role="img" aria-label={chu.bay.xemTruoc}>
            <XemKe muc={muc} tu={tu} />
          </div>
          <fieldset className="flex flex-wrap items-center gap-x-1 px-4 py-3">
            <legend className="sr-only">{chu.bay.tuong}</legend>
            {TUONG.map((t: Tuong) => (
              <label key={t} className="o-mau hat-ke" title={chuKeVi.ke.tuong[t]}>
                <input
                  type="radio"
                  name="tuong"
                  value={t}
                  checked={vi.tuong === t}
                  onChange={() => suaVi((v) => datO(v, "tuong", t))}
                />
                <i data-tuong={t} className="bg-(--tuong)" aria-hidden="true" />
                <span className="sr-only">{chuKeVi.ke.tuong[t]}</span>
              </label>
            ))}
            <span aria-hidden="true" className="ml-2 text-[.95rem]">
              {chuKeVi.ke.tuong[vi.tuong]}
            </span>
          </fieldset>
        </div>
        <MonTrenKe
          muc={muc}
          tu={tu}
          khoi={canh.khoi}
          loi={canh.loi}
          hien={canh.hien("vi:mon")}
          suaMon={(viec) => suaVi((v) => datO(v, "mon", viec(v.mon as MonDung[])))}
        />
        <LayTuLink tu={tu} khiLay={({ tuong, mon }) => suaVi((v) => ({ ...v, tuong, mon }))} />
      </Muc>

      <Muc de={chu.loi.de} ta={chu.loi.ta}>
        <OChu d="ten" ten={chu.o.ten!} dai={40} />
        <OChu d="tieuDe" ten={chu.o.tieuDe!} dai={80} />
        <OChu d="cauTa" ten={chu.o.cauTa!} dai={200} hang={2} />
        <OChu d="moDau" ten={chu.o.moDau!} hang={6} nhieu ta={chuMuc.moiDong} />
        <DsCon
          d="cachBay"
          ten={chu.loi.cachBay}
          mau={{ vi: { de: "", ta: "" }, en: { de: "", ta: "" } }}
          them={chu.loi.themCach}
        >
          {(d) => (
            <>
              <OChu d={`${d}.de`} ten={chu.o["cachBay.de"]!} dai={80} />
              <OChu d={`${d}.ta`} ten={chu.o["cachBay.ta"]!} hang={4} />
            </>
          )}
        </DsCon>
      </Muc>

      <Muc de={chu.google.de} ta={chu.google.ta}>
        <OChu d="seo.tieuDe" ten={chu.o["seo.tieuDe"]!} dai={70} dem />
        <OChu d="seo.moTa" ten={chu.o["seo.moTa"]!} dai={170} dem hang={4} />
      </Muc>

      <Muc de={chu.cho.de} ta={chu.cho.ta(KE_TRANG_CHU)}>
        <div>
          <OCo checked={!!vi.trangChu} onChange={(e) => suaVi((v) => datCo(v, "trangChu", e.target.checked))}>
            {chu.cho.trangChu}
          </OCo>
          <OCo checked={!!vi.macDinh} disabled={!!vi.macDinh} onChange={khiMacDinh} aria-describedby="ta-mac-dinh">
            {chu.cho.macDinh}
          </OCo>
          <p id="ta-mac-dinh" className="text-[.95rem] text-phu empty:hidden">
            {vi.macDinh ? chu.cho.dangMacDinh : ""}
          </p>
        </div>
        {vi.macDinh ? (
          <p className="text-[.95rem] text-phu">{chu.bo.khongBo}</p>
        ) : (
          <div className="grid gap-2">
            <NutBo vien ten={vi.ten} khiBo={khiBo}>
              {laMoi ? chu.bo.nutMoi : chu.bo.nut}
            </NutBo>
            {!laMoi && <p className="text-[.95rem] text-phu">{chu.bo.ta}</p>}
          </div>
        )}
      </Muc>
    </VungMuc>
  );
}

type MonTrenKeProps = {
  muc: MucKe;
  tu: readonly MonTu[];
  khoi: string;
  loi: DsLoiMuc;
  hien: boolean;
  suaMon: (viec: (ds: MonDung[]) => MonDung[]) => void;
};

/** Hai tầng, mỗi tầng một danh sách món từ trái sang phải. */
function MonTrenKe({ muc, tu, khoi, loi, hien, suaMon }: MonTrenKeProps) {
  const c = chu.bay;
  const id = idO(khoi, "vi:mon");
  const it = loi["vi:mon"];
  return (
    <div id={`o-${id}`} tabIndex={-1} className="grid gap-8 outline-offset-8">
      {theoTang(muc.vi.mon).map(({ tang, ds }) => (
        <section key={tang} aria-label={c.tang[tang]}>
          <h3 className="font-b text-[1.1rem]">{c.tang[tang]}</h3>
          {!ds.length && <p className="mt-1 text-phu">{c.trong}</p>}
          <ul className="mt-2">
            {ds.map(({ mon, i }, thu) => {
              const m = tu.find((x) => x.slug === mon.slug);
              const ten = c.viTri(m?.ten ?? c.monLa, thu + 1, c.tang[tang]!);
              const coMau = m?.mau.some((x) => x.id === mon.mau);
              return (
                <li key={thu} className="border-t border-vien py-3">
                  <div className="grid gap-3 sm:grid-cols-[3fr_2fr]">
                    <select
                      id={`o-${idO(khoi, `vi:mon.${i}`)}`}
                      className="o-nhap"
                      aria-label={`${c.mon}, ${ten}`}
                      aria-invalid={!coMau}
                      value={mon.slug}
                      onChange={(e) => {
                        const moi = tu.find((x) => x.slug === e.target.value);
                        if (moi) suaMon((cu) => thayMon(cu, i, moi));
                      }}
                    >
                      {!m && <option value={mon.slug}>{c.monLa}</option>}
                      {tu.map((x) => (
                        <option key={x.slug} value={x.slug}>
                          {x.ten}
                        </option>
                      ))}
                    </select>
                    <select
                      className="o-nhap"
                      aria-label={`${c.mau}, ${ten}`}
                      value={mon.mau}
                      disabled={!m}
                      onChange={(e) => suaMon((cu) => datO(cu, `${i}.mau`, e.target.value))}
                    >
                      {!coMau && <option value={mon.mau}>{c.mauLa}</option>}
                      {m?.mau.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.ten}
                        </option>
                      ))}
                    </select>
                  </div>
                  <LoiO id={`ta-${idO(khoi, `vi:mon.${i}`)}`}>{coMau ? undefined : c.saiMon}</LoiO>
                  <div className="mt-1 flex flex-wrap gap-x-5">
                    <NutDoi
                      nhom={`mon-${tang}`}
                      i={thu}
                      so={ds.length}
                      ten={ten}
                      chu={[c.trai, c.phai]}
                      khiDoi={(j) => suaMon((cu) => dichMon(cu, i, j < thu ? -1 : 1))}
                    />
                    <NutChu ten={ten} onClick={() => suaMon((cu) => sangTangKia(cu, i))}>
                      {c.sangTang[tang]}
                    </NutChu>
                    <NutChu ten={ten} onClick={() => suaMon((cu) => boMonKe(cu, i))}>
                      {c.bo}
                    </NutChu>
                  </div>
                </li>
              );
            })}
          </ul>
          <ThemMonVao tang={tang} tu={tu} khiThem={(m) => suaMon((cu) => themMonKe(cu, m, tang))} />
        </section>
      ))}
      <LoiO id={`ta-${id}`}>{hien && it?.loai === "it-muc" ? c.itMon(it.can) : undefined}</LoiO>
    </div>
  );
}

function ThemMonVao({ tang, tu, khiThem }: { tang: Tang; tu: readonly MonTu[]; khiThem: (m: MonTu) => void }) {
  const [chon, datChon] = useState("");
  const c = chu.bay;
  const m = tu.find((x) => x.slug === chon);
  return (
    <div className="flex items-end gap-3 border-t border-vien pt-3">
      <label className="grid min-w-0 flex-auto gap-2 text-[.95rem] font-semibold">
        {c.them[tang]}
        <select className="o-nhap font-normal" value={chon} onChange={(e) => datChon(e.target.value)}>
          <option value="">{c.chonMon}</option>
          {tu.map((x) => (
            <option key={x.slug} value={x.slug}>
              {x.ten}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="nut nut-vien flex-none"
        aria-label={c.them[tang]}
        disabled={!m}
        onClick={() => {
          if (m) khiThem(m);
          datChon("");
        }}
      >
        {c.nutThem}
      </button>
    </div>
  );
}

type KeLay = NonNullable<ReturnType<typeof tuLinkKe>>;
/** Chủ shop kéo thả ở trang chủ cho vừa ý rồi dán link vào đây, khỏi chọn lại từng món. */
function LayTuLink({ tu, khiLay }: { tu: readonly MonTu[]; khiLay: (ke: KeLay) => void }) {
  const [link, datLink] = useState("");
  const [tin, datTin] = useState<{ sai: boolean; chu: string } | null>(null);
  const c = chu.bay;
  const lay = () => {
    const ke = tuLinkKe(link, tu);
    if (!ke) return datTin({ sai: true, chu: c.linkSai });
    khiLay(ke);
    datLink("");
    datTin({ sai: false, chu: ke.bo ? c.daLayThieu(ke.bo) : c.daLay });
  };
  return (
    <div>
      <Dong o="link-ke" ten={c.link} ta={c.linkTa}>
        <span className="flex flex-wrap gap-3">
          <input
            id="o-link-ke"
            type="url"
            inputMode="url"
            autoComplete="off"
            className="o-nhap min-w-0 flex-[1_1_14rem]"
            aria-describedby="ta-link-ke"
            value={link}
            onChange={(e) => datLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              lay();
            }}
          />
          <button type="button" className="nut nut-vien flex-none" disabled={!link.trim()} onClick={lay}>
            {c.lay}
          </button>
        </span>
      </Dong>
      <p role="status" className={`mt-2 text-[.95rem] empty:hidden ${tin?.sai ? "text-nhan" : ""}`}>
        {tin?.chu}
      </p>
    </div>
  );
}
