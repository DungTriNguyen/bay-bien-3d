"use client";

import { useEffect, useState } from "react";
import { KENH } from "@/domain/kenh";
import { gomSo, KY, type DongSo, type Ky } from "@/domain/so-luot";
import { chuSoLuot as chu } from "@/shared/config/chu-quan-tri-noi-dung";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { kenhNhan } from "@/shared/config/lien-he";
import { trangThongTin } from "@/shared/config/trang-thong-tin";
import { loaiLoi, taiSoLuot, taiTep } from "./goi";

const so = (n: number) => n.toLocaleString("vi-VN");

/** Địa chỉ trang và tên của nó. Trang đã bỏ thì không có tên, lúc đó hiện địa chỉ. */
type TenTrang = Record<string, string>;
const TEN_SAN: TenTrang = {
  ...chu.tenTrang,
  ...Object.fromEntries(Object.entries(trangThongTin).map(([t, x]) => [`/${t}`, x.ten])),
};
async function docTen(): Promise<TenTrang> {
  const { noiDung } = await taiTep(["mon", "ke", "dip", "chinhSach"]);
  const ds = (x: unknown) => x as { slug: string; ten: string }[];
  return Object.fromEntries([
    ...ds(noiDung.mon).map((m) => [`/mon/${m.slug}`, m.ten]),
    ...ds(noiDung.ke).map((k) => [`/ke/${k.slug}`, chu.ke(k.ten)]),
    ...ds(noiDung.dip).map((d) => [`/chu-de/${d.slug}`, chu.nhom(d.ten)]),
    ...ds(noiDung.chinhSach).map((c) => [`/chinh-sach/${c.slug}`, c.ten]),
  ]) as TenTrang;
}
const tenKenh = (k: string) =>
  k === "chep" ? chu.kenh.chep : (KENH.find((x) => x === k) && kenhNhan[k as "zalo"].ten) || k;

type Cho = { ky: Ky; ds?: DongSo[]; loi?: string };

/** Số lượt xem và lượt nhắn, đọc từ sổ đếm của web. */
export function SoLuot({ khiHetHan }: { khiHetHan: () => void }) {
  const [ky, datKy] = useState<Ky>(30);
  const [lan, datLan] = useState(0);
  const [cho, datCho] = useState<Cho | null>(null);
  const [ten, datTen] = useState<TenTrang>({});
  // Không lấy được tên thì vẫn xem được số, chỉ là hiện địa chỉ trang.
  useEffect(() => void docTen().then(datTen, () => null), []);
  useEffect(() => {
    let con = true;
    taiSoLuot(ky).then(
      (ds) => con && datCho(ds ? { ky, ds } : { ky, loi: chu.loi }),
      (e) => {
        if (!con) return;
        const loai = loaiLoi(e);
        if (loai === "het-han") return khiHetHan();
        datCho({ ky, loi: loai === "khong-quyen" ? chuQuanTri.dua.loi["khong-quyen"] : chu.loi });
      },
    );
    return () => void (con = false);
  }, [ky, lan, khiHetHan]);

  const xong = cho?.ky === ky ? cho : null;
  return (
    <div className="pb-24">
      <h1>{chu.de}</h1>
      <p className="mt-4 max-w-[60ch] text-[1.1rem]">{chu.ta}</p>
      <fieldset className="mt-6 flex flex-wrap gap-3">
        <legend className="sr-only">{chu.ky}</legend>
        {KY.map((k) => (
          <label key={k} className="o-chon min-w-24">
            <input type="radio" name="ky" checked={k === ky} onChange={() => datKy(k)} />
            {chu.kyTen[k]}
          </label>
        ))}
      </fieldset>
      <div className="mt-10" aria-busy={!xong}>
        {!xong && (
          <p role="status" className="min-h-64 text-phu">
            {chuQuanTri.dangMo}
          </p>
        )}
        {xong?.loi && (
          <div className="grid justify-items-start gap-5">
            <p role="alert" className="max-w-[60ch]">
              {xong.loi}
            </p>
            <button
              type="button"
              className="nut nut-chinh"
              onClick={() => {
                datCho(null);
                datLan((n) => n + 1);
              }}
            >
              {chuQuanTri.thuLai}
            </button>
          </div>
        )}
        {xong?.ds && <BangSo ds={xong.ds} ten={{ ...TEN_SAN, ...ten }} />}
      </div>
    </div>
  );
}

function BangSo({ ds, ten }: { ds: DongSo[]; ten: TenTrang }) {
  const t = gomSo(ds);
  if (!ds.length) return <p role="status">{chu.trong}</p>;
  const cot = "py-3 pl-5 text-right tabular-nums";
  return (
    <>
      <dl className="grid gap-x-[5vw] border-b border-vien sm:grid-cols-3 sm:border-b-0">
        {(["xem", "nhan", "gui"] as const).map((k) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-4 border-t border-vien py-3 sm:flex-col-reverse sm:justify-end sm:gap-1"
          >
            <dt>{chu.tong[k]}</dt>
            <dd className="text-[2.25rem] leading-none font-semibold tabular-nums lg:text-[3rem]">{so(t[k])}</dd>
          </div>
        ))}
      </dl>
      {t.xemAnh > 0 && <p className="mt-3 text-phu">{chu.xemAnh(so(t.xemAnh))}</p>}
      <div className="mt-12 grid items-start gap-x-[5vw] gap-y-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
        <section>
          <h2 className="text-[clamp(1.75rem,2.7vw,2.5rem)]">{chu.trang.de}</h2>
          <table className="mt-4 w-full border-b border-vien">
            <thead className="text-[.95rem] text-phu">
              <tr>
                <th scope="col" className="py-2 text-left font-normal">
                  {chu.trang.ten}
                </th>
                <th scope="col" className="py-2 pl-5 text-right font-normal">
                  {chu.trang.xem}
                </th>
                <th scope="col" className="py-2 pl-5 text-right font-normal">
                  {chu.trang.nhan}
                </th>
              </tr>
            </thead>
            <tbody>
              {t.trang.map((x) => (
                <tr key={x.duong} className="border-t border-vien">
                  <th scope="row" className="py-3 text-left font-normal [overflow-wrap:anywhere]">
                    {ten[x.duong] ?? x.duong}
                  </th>
                  <td className={cot}>{so(x.xem)}</td>
                  <td className={cot}>{so(x.nhan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        {t.kenh.length > 0 && (
          <section>
            <h2 className="text-[clamp(1.75rem,2.7vw,2.5rem)]">{chu.kenh.de}</h2>
            <dl className="mt-4 border-b border-vien">
              {t.kenh.map((x) => (
                <div key={x.kenh} className="flex justify-between gap-4 border-t border-vien py-3">
                  <dt>{tenKenh(x.kenh)}</dt>
                  <dd className="tabular-nums">{so(x.luot)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </>
  );
}
