import type { DipDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { ThongBaoDip } from "@/features/chu-de";
import { LinkDanhSach } from "@/features/danh-sach";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, TRANG_MENU } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { MucDau } from "./muc-dau";
import { NutNgonNgu } from "./nut-ngon-ngu";
import { ThucDon } from "./thuc-don";

/**
 * Đầu trang là một tầng kệ: nét kệ trong logo kéo dài hết màn hình, menu và nút đứng trên nét đó.
 * Đây là phần riêng của thương hiệu này, web khác của shop không dùng kiểu này.
 */
export function DauTrang({ nn, dip }: { nn: NgonNgu; dip: DipDayDu[] }) {
  const chu = chuTheo(nn);
  const chinh = [
    { ten: chu.chung.keBaySan, href: "/#ke-bay-san" },
    { ten: chu.chung.tatCaMon, href: "/mon" },
  ];
  const nhom = dip.map((d) => ({ ten: d.ten, href: `/chu-de/${d.slug}` }));
  const trang = TRANG_MENU.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }));
  return (
    <>
      <ThongBaoDip
        ds={dip.map(({ slug, ten, thuTu, ngayLe, moTu, hanDat }) => ({ slug, ten, thuTu, ngayLe, moTu, hanDat }))}
      />
      <header className="dau-ke bien">
        <LienKet href="/" aria-label={`${thuongHieu.ten}, ${chu.chung.trangChu.toLowerCase()}`} className="dau-logo">
          <Logo theoGiaoDien className="h-(--co-logo) w-auto max-w-none" />
        </LienKet>
        <nav aria-label={chu.chung.dieuHuong} className="ml-auto hidden gap-[clamp(18px,2.3vw,36px)] lg:flex">
          {[...chinh, ...trang.slice(0, 2)].map((m) => (
            <MucDau key={m.href} href={m.href}>
              {m.ten}
            </MucDau>
          ))}
        </nav>
        <LinkDanhSach className="dau-muc hidden lg:flex" />
        <NutNgonNgu gon className="dau-muc hidden lg:flex" />
        <NutNhan className="dau-nhan hidden lg:flex">{chu.chung.nhanShop}</NutNhan>
        <ThucDon mon={[{ ten: chu.chung.xepKe, href: "/" }, ...chinh, ...nhom]} trang={trang} />
      </header>
    </>
  );
}
