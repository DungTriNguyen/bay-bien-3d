"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { chuanGiaTriMon, type DipTho, type OChu, type OMon } from "@/domain/bieu-mau-mon";
import { ghiGia } from "@/domain/gia";
import { MON_TOI_THIEU } from "@/domain/kho";
import { conThieu, GIAY_PHEP, type MauNhua } from "@/domain/mon";
import { cauLoiMon, chuMon as chu, tenOMon } from "@/shared/config/chu-quan-tri-mon";
import type { AnhMoi } from "./anh-may";
import { Hinh, type TimAnh } from "./hinh";
import { Dong, LoiO, Muc } from "./khung";
import type { MucMon } from "./mon";
import { SuaAnh, SuaHinhKe } from "./sua-anh";

type Props = {
  muc: MucMon;
  bangMau: readonly MauNhua[];
  bangNhom: readonly DipTho[];
  daCham: (o: OMon) => boolean;
  khiCham: (o: OMon) => void;
  khiGo: (o: OMon, x: string | ((cu: string) => string)) => void;
  timAnh: TimAnh;
  khiThemAnh: (a: AnhMoi) => void;
  khiHetHan: () => void;
  khiBoMoi: () => void;
};

/** Ô nhiều dòng, cao theo chữ bên trong ở trình duyệt đã có field-sizing. */
const SO_DONG: Partial<Record<OChu, number>> = { cauTa: 2, moTa: 8, deLamGi: 3, cachLam: 3, luuY: 5, seoMoTa: 4 };
const DAI: Partial<Record<OChu, number>> = { ten: 80, cauTa: 200, khongKem: 60, nhua: 60, seoTieuDe: 70, seoMoTa: 170 };
const DEM_CHU: readonly OChu[] = ["seoTieuDe", "seoMoTa"];

/** Sửa một món. Ô nào cũng ghi vào phần đang sửa chung, nút đưa lên nằm ở thanh dưới màn hình. */
export function SuaMon({ muc, bangMau, bangNhom, daCham, khiCham, khiGo, ...props }: Props) {
  const { cu, laMoi, goc, sua, daSua, moi, loi, anh } = muc;
  const { timAnh, khiThemAnh, khiHetHan, khiBoMoi } = props;
  const { mon } = cu;
  const gt = (o: OMon) => sua[o] ?? goc[o];
  const cauLoi = (o: OMon) => (daCham(o) ? cauLoiMon(o, loi[o]) : undefined);
  const chung = (o: OMon) => ({
    id: `o-${o}`,
    name: o,
    "aria-invalid": !!cauLoi(o),
    "aria-describedby": `ta-${o}`,
  });
  const go = (o: OMon) => ({
    ...chung(o),
    value: gt(o),
    autoComplete: "off",
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => khiGo(o, e.target.value),
    onBlur: () => khiCham(o),
  });
  const oSo = (o: OMon) => (
    <input type="text" inputMode="numeric" maxLength={5} className="o-nhap w-24 flex-none text-center" {...go(o)} />
  );
  /** Ô chọn nhiều: giá trị là các mã cách nhau bằng dấu cách, mã mới chọn đứng cuối. */
  const chonNhieu = (o: "mau" | "dip", id: string) => {
    const ds = gt(o).split(" ").filter(Boolean);
    return {
      type: "checkbox",
      checked: ds.includes(id),
      onChange: (e: ChangeEvent<HTMLInputElement>) => {
        khiGo(o, (e.target.checked ? [...ds, id] : ds.filter((x) => x !== id)).join(" "));
        khiCham(o);
      },
      className: "size-6 flex-none accent-nut",
    } as const;
  };

  const oMotBan = (o: OChu, khoa: OMon) => {
    const thuocTinh = { ...go(khoa), maxLength: DAI[o], lang: khoa === o ? "vi" : "en" };
    return SO_DONG[o] ? (
      <textarea
        rows={SO_DONG[o]}
        className="o-nhap field-sizing-content resize-y leading-normal"
        {...thuocTinh}
        aria-label={khoa === o ? undefined : tenOMon(khoa)}
      />
    ) : (
      <input type="text" className="o-nhap" {...thuocTinh} aria-label={khoa === o ? undefined : tenOMon(khoa)} />
    );
  };
  const taO = (o: OChu, khoa: OMon) =>
    DEM_CHU.includes(o) ? `${chuanGiaTriMon(khoa, gt(khoa)).length}/${DAI[o]}` : khoa === o ? chu.goiY[o] : undefined;
  const oChu = (o: OChu) => {
    const en = `en.${o}` as const;
    const chuaXem = !laMoi && daSua.includes(o) && !daSua.includes(en) && !!chuanGiaTriMon(o, gt(o));
    return (
      <Dong
        key={o}
        o={o}
        ten={chu.o[o]}
        loi={cauLoi(o)}
        ta={taO(o, o)}
        duoi={
          <TiengAnh can={chuaXem || laMoi || !!cauLoi(en)} chuaXem={chuaXem} dich={gt(o)}>
            {oMotBan(o, en)}
            <LoiO id={`ta-${en}`} ta={taO(o, en)}>
              {cauLoi(en)}
            </LoiO>
          </TiengAnh>
        }
      >
        {oMotBan(o, o)}
      </Dong>
    );
  };

  const danhDau = (o: "giaTu" | "dien") => ({
    id: `o-${o}`,
    name: o,
    checked: gt(o) === "1",
    onChange: (e: ChangeEvent<HTMLInputElement>) => khiGo(o, e.target.checked ? "1" : ""),
    className: "size-6 flex-none accent-nut",
  });
  const chonMot = (o: "trangThai" | "quyen", chon: Record<string, string>) => (
    <div className="flex flex-wrap gap-x-8">
      {Object.entries(chon).map(([x, ten]) => (
        <label key={x} className="flex min-h-12 items-center gap-3">
          <input
            type="radio"
            name={o}
            value={x}
            checked={gt(o) === x}
            onChange={() => {
              khiGo(o, x);
              khiCham(o);
            }}
            className="size-6 flex-none accent-nut"
          />
          {ten}
        </label>
      ))}
    </div>
  );

  const gia = Number(chuanGiaTriMon("gia", gt("gia")));
  const thieu = conThieu(moi.mon);
  const chungAnh = { slug: mon.slug, timAnh, khiThem: khiThemAnh, khiHetHan };
  return (
    <>
      <a href="#mon" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {chu.veDs}
      </a>
      <div className="mt-3 flex items-center gap-5">
        <Hinh anh={anh} sizes="112px" className="size-28 flex-none rounded-[6px] object-cover" />
        <div className="min-w-0">
          <h1 className="text-[clamp(1.9rem,4.4vw,3.4rem)]">{laMoi ? moi.mon.ten : mon.ten}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-5 text-phu">
            {mon.ma}
            {laMoi ? (
              <span>{chu.moi.la}</span>
            ) : (
              <a
                href={`/mon/${mon.slug}`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-chu underline underline-offset-4"
              >
                {chu.xem}
              </a>
            )}
          </p>
        </div>
      </div>

      <Muc de={chu.ban.de} ta={chu.ban.ta}>
        <NhomO o="trangThai" ten={chu.o.trangThai} loi={cauLoi("trangThai")}>
          {chonMot("trangThai", chu.trangThai)}
        </NhomO>
        <Dong
          o="gia"
          ten={chu.o.gia}
          loi={cauLoi("gia")}
          ta={gia > 0 ? `${chu.ban.khachThay}: ${ghiGia(gia, gt("giaTu") === "1", "vi")}` : undefined}
        >
          <input type="text" inputMode="decimal" maxLength={14} className="o-nhap sm:max-w-64" {...go("gia")} />
        </Dong>
        <label className="flex min-h-12 items-center gap-3">
          <input type="checkbox" {...danhDau("giaTu")} />
          {chu.o.giaTu}
        </label>
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[.95rem] font-semibold">{chu.ban.lam}</legend>
          <span className="flex items-center gap-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              className="o-nhap w-20 flex-none text-center"
              {...go("ngayTu")}
              aria-label={chu.o.ngayTu}
            />
            {chu.ban.den}
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              className="o-nhap w-20 flex-none text-center"
              {...go("ngayDen")}
              aria-label={chu.o.ngayDen}
              aria-describedby="ta-ngayTu"
            />
            {chu.ban.ngay}
          </span>
          <LoiO id="ta-ngayTu">{cauLoi("ngayTu") ?? cauLoi("ngayDen")}</LoiO>
        </fieldset>
        <label className="flex min-h-12 items-center gap-3">
          <input type="checkbox" {...danhDau("dien")} />
          {chu.o.dien}
        </label>
        {gt("dien") === "1" && (
          <Dong o="ketLuan" ten={chu.o.ketLuan} loi={cauLoi("ketLuan")} ta={chu.dien.ta}>
            <textarea rows={2} className="o-nhap field-sizing-content resize-y leading-normal" {...go("ketLuan")} />
          </Dong>
        )}
      </Muc>

      <Muc de={chu.anh.de} ta={chu.anh.ta}>
        <NhomO o="anh" ten={chu.o.anh} anTen loi={cauLoi("anh")}>
          <SuaAnh gt={gt("anh")} khiGo={(x) => khiGo("anh", x)} {...chungAnh} />
        </NhomO>
      </Muc>

      <Muc de={chu.mau.de} ta={chu.mau.ta}>
        <NhomO o="mau" ten={chu.o.mau} anTen loi={cauLoi("mau")}>
          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
            {bangMau.map((m) => {
              const o = chonNhieu("mau", m.id);
              const coAnh = !!moi.mon.ke?.[m.id];
              return (
                <li key={m.id}>
                  <label className="flex min-h-12 items-center gap-3 py-1">
                    <input {...o} />
                    <span
                      aria-hidden="true"
                      className="size-7 flex-none rounded-full border border-vien-dam"
                      style={{ backgroundColor: m.hex }}
                    />
                    <span>
                      {m.ten}
                      {o.checked && !coAnh && <span className="block text-[.95rem] text-phu">{chu.mau.chuaAnh}</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </NhomO>
      </Muc>

      <Muc de={chu.hinh.de} ta={chu.hinh.ta}>
        <NhomO o="ke" ten={chu.o.ke} anTen loi={cauLoi("ke")}>
          <SuaHinhKe
            gt={gt("ke")}
            goc={goc.ke}
            khiGo={(x) => khiGo("ke", x)}
            mau={bangMau.filter((m) => moi.mon.mau.includes(m.id))}
            ke={moi.mon.ke}
            caoMm={moi.mon.soDo.caoMm}
            {...chungAnh}
          />
        </NhomO>
      </Muc>

      <Muc de={chu.loi.de} ta={chu.loi.ta}>
        {(["ten", "cauTa", "moTa", "deLamGi", "cachLam", "luuY"] as const).map(oChu)}
      </Muc>

      <Muc de={chu.soDo.de} ta={chu.soDo.ta}>
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          {(["ngangMm", "sauMm", "caoMm"] as const).map((o) => (
            <Dong key={o} o={o} ten={chu.o[o]} loi={cauLoi(o)}>
              <span className="flex items-center gap-2">{oSo(o)} mm</span>
            </Dong>
          ))}
        </div>
        {(["khongKem", "nhua"] as const).map(oChu)}
      </Muc>

      <Muc de={chu.nhom.de} ta={chu.nhom.ta(MON_TOI_THIEU)}>
        <NhomO o="dip" ten={chu.o.dip} anTen loi={cauLoi("dip")}>
          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
            {bangNhom.map((d) => (
              <li key={d.slug}>
                <label className="flex min-h-12 items-center gap-3">
                  <input {...chonNhieu("dip", d.slug)} />
                  {d.ten}
                </label>
              </li>
            ))}
          </ul>
        </NhomO>
      </Muc>

      <Muc de={chu.google.de} ta={chu.google.ta}>
        {(["seoTieuDe", "seoMoTa"] as const).map(oChu)}
      </Muc>

      <Muc de={chu.thietKe.de} ta={chu.thietKe.ta}>
        <NhomO o="quyen" ten={chu.o.quyen} loi={cauLoi("quyen")}>
          {chonMot("quyen", chu.thietKe.quyen)}
        </NhomO>
        {gt("quyen") === "giay-phep-ban" && (
          <>
            {(["tkTen", "tkTacGia", "tkLink"] as const).map((o) => (
              <Dong key={o} o={o} ten={chu.o[o]} loi={cauLoi(o)}>
                <input type="text" inputMode={o === "tkLink" ? "url" : undefined} className="o-nhap" {...go(o)} />
              </Dong>
            ))}
            <Dong o="tkGiayPhep" ten={chu.o.tkGiayPhep} loi={cauLoi("tkGiayPhep")}>
              <select className="o-nhap sm:max-w-72" {...go("tkGiayPhep")}>
                <option value="">{chu.thietKe.chonGiayPhep}</option>
                {GIAY_PHEP.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </Dong>
            <Dong o="tkGoc" ten={chu.o.tkGoc} loi={cauLoi("tkGoc")} ta={chu.tkGocTa}>
              <textarea rows={2} className="o-nhap field-sizing-content resize-y leading-normal" {...go("tkGoc")} />
            </Dong>
          </>
        )}
      </Muc>

      <Muc de={chu.that.de} ta={chu.that.ta}>
        <Dong o="ngayInThu" ten={chu.o.ngayInThu} loi={cauLoi("ngayInThu")} ta={chu.that.ngayTa}>
          <input type="date" className="o-nhap sm:max-w-64" {...go("ngayInThu")} />
        </Dong>
        <div>
          <p className="font-semibold">{thieu.length ? chu.that.thieu : chu.that.du}</p>
          <ul className="mt-2 grid list-disc gap-1 pl-5 empty:hidden">
            {thieu.map((x) => (
              <li key={x}>{chu.that.con[x]}</li>
            ))}
          </ul>
        </div>
        {laMoi && (
          <button type="button" className="nut nut-vien justify-self-start" onClick={khiBoMoi}>
            {chu.moi.bo}
          </button>
        )}
      </Muc>
    </>
  );
}

type NhomOProps = { o: OMon; ten: string; anTen?: boolean; loi?: string; children: ReactNode };

/** Nhóm nút chọn. Nhận con trỏ được, để lúc báo sai thì đưa chủ shop tới đúng chỗ. */
function NhomO({ o, ten, anTen, loi, children }: NhomOProps) {
  return (
    <fieldset id={`o-${o}`} tabIndex={-1} aria-describedby={`ta-${o}`} className="grid gap-2 outline-offset-8">
      <legend className={anTen ? "sr-only" : "mb-1 text-[.95rem] font-semibold"}>{ten}</legend>
      {children}
      <LoiO id={`ta-${o}`}>{loi}</LoiO>
    </fieldset>
  );
}

type TiengAnhProps = { can: boolean; chuaXem: boolean; dich: string; children: ReactNode };

/** Bản tiếng Anh gập lại dưới ô tiếng Việt, tự mở khi cần xem lại hoặc đang sai. */
function TiengAnh({ can, chuaXem, dich, children }: TiengAnhProps) {
  const [tuMo, datTuMo] = useState(false);
  return (
    <details
      open={tuMo || can}
      onToggle={(e) => datTuMo(e.currentTarget.open)}
      className="border-l-2 border-vien pl-4 [&[open]]:pb-2"
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-x-3 text-[.95rem]">
        <span className="font-semibold underline underline-offset-4">{chu.tiengAnh.ten}</span>
        {chuaXem && <span className="text-nhan">{chu.tiengAnh.xemLai}</span>}
      </summary>
      <div className="grid gap-2">
        {children}
        {dich.trim() && (
          <a
            href={`https://translate.google.com/?${new URLSearchParams({ sl: "vi", tl: "en", op: "translate", text: dich })}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-self-start text-[.95rem] underline underline-offset-4"
          >
            {chu.tiengAnh.dich}
          </a>
        )}
      </div>
    </details>
  );
}
