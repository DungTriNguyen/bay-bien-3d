"use client";

import { useEffect, useRef } from "react";
import { datMacDinh, ghiDsKe, keTrong, xetKe, type MucKe } from "@/domain/bieu-mau-ke";
import { doiCho } from "@/domain/bieu-mau-muc";
import { ghiGia } from "@/domain/gia";
import { KE_TRANG_CHU, keBaySanSchema, thanhKe } from "@/domain/ke-bay-san";
import { ngayVn } from "@/domain/lich";
import { TEP_GHI } from "@/domain/quan-tri";
import { tongKe } from "@/domain/tin-ke";
import { chuKeSan as chu } from "@/shared/config/chu-quan-tri-noi-dung";
import { bayGio } from "./dung-dua";
import { useSoan, type PhanSoan } from "./dung-soan";
import { KhungSoan, MucBanCu, NhanSua, NutDoi } from "./o-soan";
import { SuaKe, XemKe } from "./sua-ke";
import { ThemMoi } from "./them-moi";

const tenKe = (m: { vi: Record<string, unknown> }) => String(m.vi.ten);
const PHAN: PhanSoan = {
  phan: "ke",
  khoa: "slug",
  schema: keBaySanSchema,
  xet: (m, _, ban) => xetKe(m, ban.tuKe),
  ghi: ghiDsKe,
  coNgay: true,
  trangRieng: true,
  ten: tenKe,
  tenO: chu.o,
  loiGhi: chu.loiGhi,
};
const moKe = (slug: string) => {
  location.hash = slug ? `#ke/${slug}` : "#ke";
};

/** slug trống là danh sách kệ. */
export function KeQuanTri({ slug, khiHetHan }: { slug: string; khiHetHan: () => void }) {
  const s = useSoan(PHAN, khiHetHan, slug, moKe);
  const truoc = useRef("");
  useEffect(() => {
    if (slug) scrollTo({ top: 0 });
    else document.getElementById(`ke-${truoc.current}`)?.scrollIntoView({ block: "center" });
    truoc.current = slug;
  }, [slug]);

  const ds = s.ds as MucKe[];
  const tu = s.ban?.tuKe ?? [];
  const dangMo = ds.find((m) => m.id === slug);
  const oTrangChu = ds.filter((m) => m.vi.trangChu).slice(0, KE_TRANG_CHU);
  return (
    <KhungSoan s={s} de={chu.de}>
      {dangMo ? (
        <SuaKe
          key={slug}
          muc={dangMo}
          s={s}
          tu={tu}
          khiMacDinh={() => s.dat((cu) => datMacDinh(cu, slug))}
          khiBo={() => {
            s.dat((cu) => cu.filter((m) => m.id !== slug));
            moKe("");
          }}
        />
      ) : (
        <>
          <h1>{chu.de}</h1>
          <p className="mt-4 max-w-[56ch] text-[1.1rem]">{slug ? chu.khongCo : chu.ta}</p>
          <ThemMoi
            chu={chu.moi}
            dau="/ke/"
            daDung={(x) => [...ds, ...s.nay].some((m) => m.id === x || (m.vi as MucKe["vi"]).slugCu?.includes(x))}
            khiTao={(x, ten) => {
              s.dat((cu) => [...cu, keTrong(x, ten, ngayVn(bayGio()))]);
              moKe(x);
            }}
          />
          <ul className="mt-8 border-b border-vien">
            {ds.map((m, i) => {
              const { gia, giaTu } = tongKe(thanhKe(m.vi, tu), tu);
              return (
                <li
                  key={m.id}
                  id={`ke-${m.id}`}
                  className="grid items-center gap-x-8 border-t border-vien py-3 sm:grid-cols-[1fr_auto]"
                >
                  <a href={`#ke/${m.id}`} className="flex items-center gap-4 lg:gap-7">
                    <span
                      aria-hidden="true"
                      data-tuong={m.vi.tuong}
                      className="ke-khu block w-24 flex-none overflow-hidden rounded-[6px] lg:w-52"
                    >
                      <XemKe muc={m} tu={tu} />
                    </span>
                    <span className="grid min-w-0 gap-0.5">
                      <span className="text-[1.1rem] font-semibold">{m.vi.ten}</span>
                      <span className="text-phu">{chu.soMon(m.vi.mon.length, ghiGia(gia, giaTu, "vi"))}</span>
                      <span className="text-[.95rem] text-phu">
                        {[
                          m.vi.macDinh ? chu.moSan : "",
                          oTrangChu.includes(m) ? chu.trangChu : m.vi.macDinh ? "" : chu.khongOTrangChu,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      <NhanSua s={s} muc={m} moi={chu.conThieu} />
                    </span>
                  </a>
                  <div className="flex gap-x-5 pl-28 sm:pl-0">
                    <NutDoi
                      nhom="ds-ke"
                      i={i}
                      so={ds.length}
                      ten={m.vi.ten}
                      khiDoi={(j) => s.dat((cu) => doiCho(cu, i, j))}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <MucBanCu s={s} tep={TEP_GHI.ke} ta={chu.banCuTa} />
        </>
      )}
    </KhungSoan>
  );
}
