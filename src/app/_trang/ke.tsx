import { notFound } from "next/navigation";
import { keLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { MAC_DINH } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DsMonKe, KeTinh, LuoiKe, NutBayKe, NutNhanKe } from "@/features/ke";
import { chuKeTheo } from "@/shared/config/chu-ke-theo";
import { chuTheo } from "@/shared/config/chu-theo";
import { dien, giuaCau } from "@/shared/lib/dien-chu";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsKe()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const ke = await getKho(nn).ke(slug);
  if (!ke) return {};
  return pageMetadata({
    nn,
    duong: `/ke/${ke.slug}`,
    ...ke.seo,
    anhChiaSe: `ke-${ke.slug}`,
    lenGoogle: keLenGoogle(ke),
  });
}

const SO_KE_KHAC = 3;

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const kho = getKho(nn);
  const [ke, tuKe, dsKe] = await Promise.all([kho.ke(slug), kho.tuKe(), kho.dsKe()]);
  if (!ke) notFound();
  const chu = chuKeTheo(nn);
  const c = chu.sanh;
  const mon = tuKe.filter((m) => ke.ke.mon.some((x) => x.ma === m.ma));
  const i = dsKe.findIndex((k) => k.slug === slug);
  const khac = [...dsKe.slice(i + 1), ...dsKe.slice(0, i)].slice(0, SO_KE_KHAC);
  const buoc = [
    { ten: chuTheo(nn).chung.trangChu, href: "/" },
    { ten: ke.ten, href: `/ke/${ke.slug}` },
  ];
  const [dau, ...sau] = ke.moDau;

  return (
    <>
      <JsonLd data={duongDanLd(buoc, nn)} />
      <JsonLd data={danhSachLd(ke.mon, nn)} />
      <header className="bien pt-3 pb-7 lg:pb-10">
        <DuongDan nn={nn} buoc={buoc} />
        <h1 className="mt-3 lg:mt-6">{ke.tieuDe}</h1>
        <p className="mt-3 max-w-[52ch] text-[1.1rem] text-phu">{ke.cauTa}</p>
      </header>

      <section className="ke-khu" data-tuong={ke.tuong} aria-label={dien(c.xemTa, { ten: ke.ten })}>
        <KeTinh
          ke={ke.ke}
          mon={mon}
          nn={nn}
          chu={{ ...chu.ke, khuKe: c.keMon }}
          dong={[chu.ke.dong1, giuaCau(ke.ten)]}
        />
        <p className="ke-bang ke-bang-mong ke-nho">
          {chu.ke.ghiChu} {chu.ke.ghiChuCm}
        </p>
      </section>

      <div className="bien ke-tin py-12 lg:py-20">
        <section>
          <h2 className="mb-3 text-[clamp(1.7rem,3vw,2.4rem)]">{c.keMon}</h2>
          <DsMonKe ke={ke.ke} mon={mon} nn={nn} chu={c} the={chu.the} />
        </section>
        <div className="ke-tin-nut">
          <p className="max-w-[56ch]">{dau}</p>
          <NutNhanKe ke={ke.ke} mon={mon} className="nut nut-chinh w-full">
            {c.nhanKe}
          </NutNhanKe>
          <NutBayKe ke={ke.ke} bao={dien(chu.ke.daThay, { ten: ke.ten })} className="nut nut-vien w-full">
            {c.bayThu}
          </NutBayKe>
          <p className="text-[.95rem] text-phu">{chu.ke.truocKhiNhan}</p>
        </div>
      </div>

      <section className="bien ke-cach-bay">
        <h2>{c.cachBay}</h2>
        <div className="grid max-w-[65ch] gap-7">
          {sau.map((d) => (
            <p key={d}>{d}</p>
          ))}
          {ke.cachBay.map((g) => (
            <div key={g.de}>
              <h3 className="font-b text-[1.2rem]">{g.de}</h3>
              <p className="mt-1.5 text-phu">{g.ta}</p>
            </div>
          ))}
        </div>
      </section>

      {khac.length > 0 && (
        <section className="doan-nha bien">
          <div className="dau-phan">
            <h2>{c.khac}</h2>
          </div>
          <LuoiKe ds={khac} mon={tuKe} nn={nn} chu={chu} />
        </section>
      )}
    </>
  );
}


