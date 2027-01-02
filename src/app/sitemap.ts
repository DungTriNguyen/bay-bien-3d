import type { MetadataRoute } from "next";
import {
  dipLenGoogle,
  keLenGoogle,
  monLenGoogle,
  trangCamKetLenGoogle,
  trangChungLenGoogle,
} from "@/domain/len-google";
import { MAC_DINH, NGON_NGU } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DS_TRANG, trangThongTin } from "@/shared/config/trang-thong-tin";
import { cacBan, diaChi } from "@/shared/lib/seo";
import { trangLenGoogle } from "@/shared/lib/seo-trang";
import { duongDanAnh } from "@/shared/ui/anh";

type Muc = { duong: string; lastModified?: string; images?: string[] };

/**
 * Chỉ có trang được lên Google, mỗi trang một dòng cho từng ngôn ngữ.
 * Ngày cập nhật là ngày sửa thật ghi trong dữ liệu, không phải ngày build.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const kho = getKho(MAC_DINH);
  const [mon, ke, dip, chinhSach, khoan] = await Promise.all([
    kho.dsMon(),
    kho.dsKe(),
    kho.dsDip(),
    kho.dsChinhSach(),
    kho.dieuKhoan(),
  ]);
  const camKet = trangCamKetLenGoogle(mon, khoan);
  /** Trang có nêu con số cam kết thì đổi con số cũng là đổi trang. */
  const moiHon = (ngay: string) => (ngay > khoan.capNhat ? ngay : khoan.capNhat);
  const trang = await Promise.all(DS_TRANG.map(async (d) => ({ d, len: await trangLenGoogle(d, kho) })));
  const that = mon.filter(monLenGoogle);
  const dipThat = dip.filter((d) => dipLenGoogle(d.slug, mon));
  const keThat = ke.filter(keLenGoogle);
  const moiNhat = [...that, ...keThat, ...dipThat]
    .map((x) => x.capNhat)
    .sort()
    .at(-1);
  const ds: Muc[] = [
    ...(trangChungLenGoogle(mon)
      ? [
          { duong: "/", lastModified: moiHon(moiNhat ?? "") },
          { duong: "/mon", lastModified: moiNhat },
        ]
      : []),
    ...that.map((m) => ({
      duong: `/mon/${m.slug}`,
      lastModified: moiHon(m.capNhat),
      images: m.anh.map((a) => diaChi(duongDanAnh(a, 1200))),
    })),
    ...keThat.map((k) => ({ duong: `/ke/${k.slug}`, lastModified: k.capNhat })),
    ...dipThat.map((d) => ({ duong: `/chu-de/${d.slug}`, lastModified: d.capNhat })),
    ...trang
      .filter((t) => t.len)
      .map(({ d }) => {
        const { camKet: coSo, capNhat } = trangThongTin[d];
        return { duong: `/${d}`, lastModified: coSo ? moiHon(capNhat) : capNhat };
      }),
    ...(camKet ? chinhSach.map((c) => ({ duong: `/chinh-sach/${c.slug}`, lastModified: moiHon(c.capNhat) })) : []),
  ];
  return ds.flatMap(({ duong, ...con }) =>
    NGON_NGU.map((nn) => ({ url: diaChi(duong, nn), ...con, alternates: { languages: cacBan(duong) } })),
  );
}
