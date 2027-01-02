"use client";

import { useEffect } from "react";
import { chinhSachSchema, SO_CAM_KET, type ChinhSach } from "@/domain/bai-viet";
import { docO, xetMuc, type Muc as MucThu } from "@/domain/bieu-mau-muc";
import { TEP_GHI } from "@/domain/quan-tri";
import { chuChinhSach as chu, chuMuc } from "@/shared/config/chu-quan-tri-noi-dung";
import { useSoan, type PhanSoan, type Soan } from "./dung-soan";
import { Muc } from "./khung";
import { DsCon, KhungSoan, MucBanCu, NhanSua, OChu, VungMuc } from "./o-soan";

type MucChinhSach = MucThu<ChinhSach>;
const PHAN: PhanSoan = {
  phan: "chinhSach",
  khoa: "slug",
  schema: chinhSachSchema,
  xet: (m) => {
    const loi = xetMuc(chinhSachSchema, m, SO_CAM_KET);
    for (const [i, x] of (m as MucChinhSach).vi.muc.entries())
      if (![x.doan, x.y, x.mon].some((ds) => ds?.length) && !x.dan) loi[`vi:muc.${i}.doan`] ??= { loai: "sai" };
    return loi;
  },
  coNgay: true,
  trangRieng: true,
  ten: (m) => String(m.vi.ten),
  tenO: chu.o,
  loiGhi: chu.loiGhi,
};
const moTrang = (slug: string) => {
  location.hash = slug ? `#chinh-sach/${slug}` : "#chinh-sach";
};
const hienNgay = (ngay: string) => ngay.split("-").reverse().map(Number).join("/");

/** slug trống là danh sách trang chính sách. */
export function ChinhSachQuanTri({ slug, khiHetHan }: { slug: string; khiHetHan: () => void }) {
  const s = useSoan(PHAN, khiHetHan, slug, moTrang);
  // Trình duyệt mới trả về lời hứa từ scrollTo, nên bỏ nó đi để React không tưởng là việc dọn dẹp.
  useEffect(() => void scrollTo({ top: 0 }), [slug]);
  const ds = s.ds as MucChinhSach[];
  const dangMo = ds.find((m) => m.id === slug);
  return (
    <KhungSoan s={s} de={chu.de}>
      {dangMo ? (
        <SuaTrang key={slug} muc={dangMo} s={s} />
      ) : (
        <>
          <h1>{chu.de}</h1>
          <p className="mt-4 max-w-[56ch] text-[1.1rem]">{slug ? chu.khongCo : chu.ta}</p>
          <ul className="mt-8 grid gap-x-[5vw] border-b border-vien lg:grid-cols-2">
            {ds.map((m) => (
              <li key={m.id} className="border-t border-vien">
                <a href={`#chinh-sach/${m.id}`} className="grid min-h-16 content-center gap-0.5 py-3">
                  <span className="text-[1.1rem] font-semibold">{m.vi.ten}</span>
                  <span className="text-[.95rem] text-phu">{chu.sua(hienNgay(m.vi.capNhat))}</span>
                  <NhanSua s={s} muc={m} />
                </a>
              </li>
            ))}
          </ul>
          <MucBanCu s={s} tep={TEP_GHI.chinhSach} ta={chu.banCuTa} />
        </>
      )}
    </KhungSoan>
  );
}

const MUC_MOI = { de: "", doan: [] };

function SuaTrang({ muc, s }: { muc: MucChinhSach; s: Soan }) {
  return (
    <VungMuc value={{ ...s.canh(muc), khoan: s.ban!.noiDung.dieuKhoan }}>
      <a href="#chinh-sach" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {chu.veDs}
      </a>
      <h1 className="mt-3 text-[clamp(1.9rem,4.4vw,3.4rem)]">{muc.vi.ten}</h1>
      <p className="mt-2 flex flex-wrap items-center gap-x-5 text-phu">
        {chu.sua(hienNgay(muc.vi.capNhat))}
        <a
          href={`/chinh-sach/${muc.id}`}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 items-center text-chu underline underline-offset-4"
        >
          {chu.xem}
        </a>
      </p>

      <Muc de={chu.dau.de} ta={chu.dau.ta}>
        <OChu d="ten" ten={chu.o.ten!} dai={60} />
        <OChu d="tieuDe" ten={chu.o.tieuDe!} dai={90} />
        <OChu d="moDau" ten={chu.o.moDau!} hang={3} />
      </Muc>

      <Muc de={chu.muc.de} ta={chuMuc.so}>
        <DsCon d="muc" ten={chu.muc.thu} mau={{ vi: MUC_MOI, en: MUC_MOI }} them={chu.muc.them}>
          {(d) => {
            const dan = docO(muc.vi, `${d}.dan.duong`);
            return (
              <>
                <OChu d={`${d}.de`} ten={chu.o["muc.de"]!} dai={90} />
                <OChu
                  d={`${d}.doan`}
                  ten={chu.o["muc.doan"]!}
                  ta={chuMuc.moiDong}
                  hang={3}
                  nhieu
                  saiDang={chu.muc.trong}
                />
                <OChu d={`${d}.y`} ten={chu.o["muc.y"]!} ta={chu.moiY} hang={3} nhieu />
                {typeof dan === "string" && (
                  <OChu d={`${d}.dan.ten`} ten={chu.o["muc.dan"]!} ta={chu.muc.toi(dan)} dai={80} />
                )}
              </>
            );
          }}
        </DsCon>
      </Muc>

      <Muc de={chu.google.de} ta={chu.google.ta}>
        <OChu d="seo.tieuDe" ten={chu.o["seo.tieuDe"]!} dai={70} dem />
        <OChu d="seo.moTa" ten={chu.o["seo.moTa"]!} dai={170} dem hang={4} />
      </Muc>
    </VungMuc>
  );
}
