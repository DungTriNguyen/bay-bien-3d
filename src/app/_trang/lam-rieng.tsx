import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { FormRieng } from "@/features/lam-rieng";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("lam-rieng", getKho(nn), nn);

export function Trang({ nn }: { nn: NgonNgu }) {
  const t = chuTrangTheo(nn).lamRieng;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("lam-rieng", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <MucDoc de={t.formDe}>
        <FormRieng />
      </MucDoc>
      <MucDoc de={t.doDe}>
        <YDoc ds={t.do} />
      </MucDoc>
      <MucDoc de={t.nhanDe}>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {t.nhan.map((n) => (
            <div key={n.de}>
              <dt className="font-d text-[1.35rem] leading-tight">{n.de}</dt>
              <dd className="mt-1.5 text-phu">{n.ta}</dd>
            </div>
          ))}
        </dl>
      </MucDoc>
      <MucDoc de={t.giaDe}>
        {t.gia.map((g) => (
          <p key={g}>{g}</p>
        ))}
      </MucDoc>
      <MucDoc de={t.khongDe}>
        <YDoc ds={t.khong} />
      </MucDoc>
    </KhungDoc>
  );
}
