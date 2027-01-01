"use client";

import { useState } from "react";
import { docAnh, docHinh, ghiAnh, ghiHinh, type AnhNhap } from "@/domain/bieu-mau-anh";
import type { MonTho } from "@/domain/bieu-mau-mon";
import type { AnhMon, MauNhua } from "@/domain/mon";
import { chuMon } from "@/shared/config/chu-quan-tri-mon";
import { anhMon, hinhKe, type AnhMoi } from "./anh-may";
import { Hinh, NutTep, type TimAnh } from "./hinh";

type Chung = {
  slug: string;
  gt: string;
  timAnh: TimAnh;
  khiGo: (sua: (cu: string) => string) => void;
  khiThem: (a: AnhMoi) => void;
  khiHetHan: () => void;
};

const LOAI_CHON = ["that", "xem-thu", "tac-gia"] as const satisfies readonly AnhMon["loai"][];

/** Các ảnh trên trang món. Ảnh mới thêm đứng cuối, mặc định là ảnh món shop in. */
export function SuaAnh({ slug, gt, timAnh, khiGo, khiThem, khiHetHan }: Chung) {
  const chu = chuMon.anh;
  const ds = docAnh(gt);
  const doi = (viec: (ds: AnhNhap[]) => AnhNhap[]) => khiGo((cu) => ghiAnh(viec(docAnh(cu))));
  const sua = (i: number, x: Partial<AnhNhap>) => doi((cu) => cu.map((a, j) => (j === i ? { ...a, ...x } : a)));
  return (
    <>
      <ul className="mb-4 grid gap-9 empty:hidden">
        {ds.map((a, i) => (
          <li key={a.tep} className="grid gap-4">
            <div className="flex items-center gap-5">
              <Hinh anh={timAnh(a.tep)} sizes="128px" className="size-32 flex-none rounded-[6px] object-cover" />
              <div className="grid justify-items-start gap-2">
                <p className="font-semibold">{chu.thu(i + 1)}</p>
                {i > 0 && (
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                    aria-label={chu.choAnh(chu.lenDau, i + 1)}
                    onClick={() => doi((cu) => [cu[i]!, ...cu.filter((_, j) => j !== i)])}
                  >
                    {chu.lenDau}
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                  aria-label={chu.choAnh(chu.bo, i + 1)}
                  onClick={() => doi((cu) => cu.filter((_, j) => j !== i))}
                >
                  {chu.bo}
                </button>
              </div>
            </div>
            {(["ta", "en"] as const).map((o) => (
              <label key={o} className="grid gap-2">
                <span className="text-[.95rem] font-semibold">{chu.o[o]}</span>
                <textarea
                  rows={2}
                  maxLength={200}
                  lang={o === "ta" ? "vi" : "en"}
                  placeholder={o === "ta" ? chu.taVd : undefined}
                  className="o-nhap field-sizing-content resize-y leading-normal"
                  value={a[o]}
                  onChange={(e) => sua(i, { [o]: e.target.value })}
                />
              </label>
            ))}
            <label className="grid gap-2">
              <span className="text-[.95rem] font-semibold">{chu.o.loai}</span>
              <select
                className="o-nhap sm:max-w-72"
                value={a.loai}
                onChange={(e) => sua(i, { loai: e.target.value as AnhMon["loai"] })}
              >
                {(a.loai === "tam" ? [...LOAI_CHON, a.loai] : LOAI_CHON).map((l) => (
                  <option key={l} value={l}>
                    {chu.loai[l]}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>
      <NutTep
        nhieu
        dang={chu.dang}
        khiHetHan={khiHetHan}
        khiChon={async (tep) => {
          const a = await anhMon(tep, slug);
          khiThem(a);
          doi((cu) => (cu.some((x) => x.tep === a.tep) ? cu : [...cu, { tep: a.tep, ta: "", en: "", loai: "that" }]));
        }}
      >
        {chu.them}
      </NutTep>
    </>
  );
}

type HinhKeProps = Chung & {
  mau: readonly MauNhua[];
  /** Món sau khi ghép, để hiện hình và chiều cao đúng như sẽ lên web. */
  ke: MonTho["ke"];
  caoMm: number;
  goc: string;
};

/** Hình tách nền của từng màu đang bán. */
export function SuaHinhKe({ slug, gt, goc, mau, ke, caoMm, timAnh, khiGo, khiThem, khiHetHan }: HinhKeProps) {
  const chu = chuMon.hinh;
  const [cham, datCham] = useState<Record<string, boolean>>({});
  const nhap = docHinh(gt);
  const cu = docHinh(goc);
  const sua = (id: string, x: { tep?: string; cao?: string }) =>
    khiGo((chuCu) => {
      const ds = docHinh(chuCu);
      const truoc = ds[id] ?? { tep: ke?.[id]?.tep ?? "", cao: "" };
      return ghiHinh({ ...ds, [id]: { ...truoc, ...x } });
    });
  if (!mau.length) return <p className="text-phu">{chu.chuaMau}</p>;
  return (
    <>
      <p id="ta-cao-hinh" className="text-[.95rem] text-phu">
        {chu.caoTa}
      </p>
      <ul className="mt-3 grid gap-7">
        {mau.map(({ id, ten }) => {
          const hinh = ke?.[id];
          // Chưa sửa chiều cao hình thì hiện con số web tự tính theo chiều cao món.
          const tuTinh = hinh && nhap[id]?.cao && nhap[id].cao === cu[id]?.cao && hinh.caoAnhMm > caoMm;
          const cao = tuTinh ? String(hinh.caoAnhMm) : (nhap[id]?.cao ?? "");
          return (
            <li key={id} className="grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-5">
              <div data-tuong className="flex h-36 items-end justify-center rounded-[6px] bg-(--tuong) px-3 pt-3">
                {hinh && <Hinh anh={timAnh(hinh.tep)} sizes="88px" className="max-h-full max-w-full object-contain" />}
              </div>
              <div className="grid justify-items-start gap-3">
                <p className="font-semibold">{ten}</p>
                {hinh && (
                  <label className="grid gap-2 text-[.95rem]">
                    {chu.cao}
                    <span className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        aria-label={chu.choMau(chu.cao, ten)}
                        aria-describedby="ta-cao-hinh"
                        placeholder={caoMm ? String(caoMm) : ""}
                        className="o-nhap w-24 flex-none text-center"
                        value={cao}
                        onChange={(e) => sua(id, { cao: e.target.value })}
                      />
                      mm
                    </span>
                  </label>
                )}
                <NutTep
                  ten={chu.choMau(hinh ? chu.thay : chu.chon, ten)}
                  dang={chu.dang}
                  khiHetHan={khiHetHan}
                  khiChon={async (tep) => {
                    const { cham: bi, ...a } = await hinhKe(tep, slug, id);
                    khiThem(a);
                    datCham((x) => ({ ...x, [id]: bi }));
                    sua(id, { tep: a.tep });
                  }}
                >
                  {hinh ? chu.thay : chu.chon}
                </NutTep>
                {cham[id] && <p className="text-[.95rem]">{chu.cham}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
