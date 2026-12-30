import { NHOM_HOI } from "@/domain/dieu-khoan";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { BangNhua } from "@/shared/ui/bang-nhua";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { KhungDoc, LoiNhap, MucDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("hoi-dap", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const [hoi, khoan] = await Promise.all([getKho(nn).hoiDap(), getKho(nn).dieuKhoan()]);
  const { hoiDap: t, nhap } = chuTrangTheo(nn);
  return (
    <KhungDoc
      nn={nn}
      buoc={buocTrang("hoi-dap", nn)}
      tieuDe={t.tieuDe}
      moDau={t.moDau}
      canhDau={khoan.demo && <LoiNhap>{nhap}</LoiNhap>}
    >
      {NHOM_HOI.map((n) => (
        <MucDoc key={n} de={t.nhom[n]}>
          <HoiDap ds={hoi.filter((h) => h.nhom === n)} />
          {n === "nhua" && (
            <div className="mt-6">
              <h3 className="mb-2">{t.nhua.de}</h3>
              <BangNhua nn={nn} />
            </div>
          )}
        </MucDoc>
      ))}
      <NutNhan className="nut nut-chinh mt-12 max-sm:w-full">{chuTheo(nn).chung.nhanShop}</NutNhan>
    </KhungDoc>
  );
}
