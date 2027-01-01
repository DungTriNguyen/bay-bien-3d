import { KENH } from "@/domain/kenh";
import type { DipDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { NguoiBan as ThongTinNguoiBan } from "@/domain/shop";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { kenhNhan } from "@/shared/config/lien-he";
import { chuTrangTin, TRANG_MENU } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NguoiBan } from "@/shared/ui/nguoi-ban";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";

const LK =
  "inline-flex min-h-11 items-center py-1.5 leading-snug text-phu hover:text-tren-dam hover:underline lg:min-h-9";

const DE = "mb-2 font-b text-base font-semibold tracking-normal text-tren-dam";

type Muc = { ten: string; href: string };
type Trang = { slug: string; ten: string };

function Cot({ de, ds }: { de: string; ds: Muc[] }) {
  return (
    <div>
      <h2 className={DE}>{de}</h2>
      <ul>
        {ds.map((m) => (
          <li key={m.href}>
            <LienKet href={m.href} className={LK}>
              {m.ten}
            </LienKet>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = {
  nn: NgonNgu;
  mon: MonDayDu[];
  dip: DipDayDu[];
  ke: Trang[];
  chinhSach: Trang[];
  nguoiBan: ThongTinNguoiBan;
};

/** Cuối trang là cái tên to hết bề ngang màn hình, đứng trên nét kệ của nó. */
export function ChanTrang({ nn, mon, dip, ke, chinhSach, nguoiBan }: Props) {
  const chu = chuTheo(nn);
  // Chưa nhóm nào đủ món để có trang riêng thì dẫn thẳng tới từng món.
  const monBan = mon.filter((m) => m.trangThai === "nhan-dat").slice(0, 6);
  const toi = (duong: string, ds: Trang[]) => ds.map((x) => ({ ten: x.ten, href: `${duong}/${x.slug}` }));
  return (
    <footer data-mau="dam" className="overflow-x-clip bg-dam bien pt-14 pb-28 text-tren-dam lg:pt-20 lg:pb-7">
      <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1.25fr_.8fr] lg:gap-x-[2.6vw]">
        <div className="col-span-2 lg:col-span-1">
          <h2 className={DE}>{thuongHieu.ten}</h2>
          <p className="max-w-[40ch] text-phu">{chu.chan.gioiThieu}</p>
          <h3 className="mt-5 mb-1 font-b text-base font-semibold tracking-normal text-tren-dam">{chu.nguoiBan.de}</h3>
          <NguoiBan nn={nn} nguoiBan={nguoiBan} className="text-phu" />
          <NutGiaoDien coChu className="mt-3 inline-flex min-h-11 items-center gap-2 hover:underline" />
        </div>
        <Cot
          de={chu.chan.mon}
          ds={[
            ...(dip.length > 0 ? toi("/chu-de", dip) : toi("/mon", monBan)),
            { ten: chu.chung.tatCaMon, href: "/mon" },
          ]}
        />
        <Cot de={chu.chung.keBaySan} ds={toi("/ke", ke)} />
        <Cot de={chu.chan.datHang} ds={TRANG_MENU.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }))} />
        <Cot de={chu.chan.chinhSach} ds={toi("/chinh-sach", chinhSach)} />
        <div>
          <h2 className={DE}>{chu.chan.nhan}</h2>
          <ul>
            {KENH.map((k) => (
              <li key={k}>
                <NutNhan className={LK}>{kenhNhan[k].ten}</NutNhan>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="-mx-(--le) mt-14 lg:mt-20" aria-hidden="true">
        <Logo ban="chinh" className="h-auto w-full" />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 text-[.9rem] text-phu">
        {mon.some((m) => m.demo) && <p>{chu.chung.banXemThu}</p>}
        <LienKet href="/nguon-mau" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {chuTrangTin("nguon-mau", nn).ten}
        </LienKet>
        <NutNgonNgu className="inline-flex min-h-11 items-center underline underline-offset-4" />
      </div>
    </footer>
  );
}
