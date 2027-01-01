"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { chuanGiaTriMon, type DipTho, type OChu, type OMon } from "@/domain/bieu-mau-mon";
import { ghiGia } from "@/domain/gia";
import { MON_TOI_THIEU } from "@/domain/kho";
import type { MauNhua } from "@/domain/mon";
import { cauLoiMon, chuMon as chu, tenOMon } from "@/shared/config/chu-quan-tri-mon";
import { Anh } from "@/shared/ui/anh";
import { Dong, LoiO, Muc } from "./khung";
import type { MucMon } from "./mon";

type Props = {
  muc: MucMon;
  bangMau: readonly MauNhua[];
  bangNhom: readonly DipTho[];
  daCham: (o: OMon) => boolean;
  khiCham: (o: OMon) => void;
  khiGo: (o: OMon, x: string) => void;
};

/** Ô nhiều dòng, cao theo chữ bên trong ở trình duyệt đã có field-sizing. */
const SO_DONG: Partial<Record<OChu, number>> = { cauTa: 2, moTa: 8, deLamGi: 3, cachLam: 3, luuY: 5, seoMoTa: 4 };
const DAI: Partial<Record<OChu, number>> = { ten: 80, cauTa: 200, khongKem: 60, nhua: 60, seoTieuDe: 70, seoMoTa: 170 };
const DEM_CHU: readonly OChu[] = ["seoTieuDe", "seoMoTa"];

/** Sửa một món. Ô nào cũng ghi vào phần đang sửa chung, nút đưa lên nằm ở thanh dưới màn hình. */
export function SuaMon({ muc: { cu, goc, sua, daSua, loi, anh }, bangMau, bangNhom, daCham, khiCham, khiGo }: Props) {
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
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => khiGo(o, e.target.value),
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
    const chuaXem = daSua.includes(o) && !daSua.includes(en) && !!chuanGiaTriMon(o, gt(o));
    return (
      <Dong
        key={o}
        o={o}
        ten={chu.o[o]}
        loi={cauLoi(o)}
        ta={taO(o, o)}
        duoi={
          <TiengAnh can={chuaXem || !!cauLoi(en)} chuaXem={chuaXem} dich={gt(o)}>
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

  const gia = Number(chuanGiaTriMon("gia", gt("gia")));
  return (
    <>
      <a href="#mon" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {chu.veDs}
      </a>
      <div className="mt-3 flex items-center gap-5">
        <Anh anh={anh} sizes="112px" trangTri className="size-28 flex-none rounded-[6px] object-cover" />
        <div className="min-w-0">
          <h1 className="text-[clamp(1.9rem,4.4vw,3.4rem)]">{mon.ten}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-5 text-phu">
            {mon.ma}
            <a
              href={`/mon/${mon.slug}`}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 items-center text-chu underline underline-offset-4"
            >
              {chu.xem}
            </a>
          </p>
        </div>
      </div>

      <Muc de={chu.ban.de} ta={chu.ban.ta}>
        <NhomO o="trangThai" ten={chu.o.trangThai} loi={cauLoi("trangThai")}>
          <div className="flex flex-wrap gap-x-8">
            {(["nhan-dat", "sap-co"] as const).map((t) => (
              <label key={t} className="flex min-h-12 items-center gap-3">
                <input
                  type="radio"
                  name="trangThai"
                  value={t}
                  checked={gt("trangThai") === t}
                  onChange={() => {
                    khiGo("trangThai", t);
                    khiCham("trangThai");
                  }}
                  className="size-6 flex-none accent-nut"
                />
                {chu.trangThai[t]}
              </label>
            ))}
          </div>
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
          <input
            type="checkbox"
            id="o-giaTu"
            name="giaTu"
            checked={gt("giaTu") === "1"}
            onChange={(e) => khiGo("giaTu", e.target.checked ? "1" : "")}
            className="size-6 flex-none accent-nut"
          />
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
      </Muc>

      <Muc de={chu.mau.de} ta={chu.mau.ta}>
        <NhomO o="mau" ten={chu.o.mau} anTen loi={cauLoi("mau")}>
          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
            {bangMau.map((m) => {
              const o = chonNhieu("mau", m.id);
              const coAnh = !!mon.ke?.[m.id];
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
