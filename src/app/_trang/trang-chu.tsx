import { hienSoNgay } from "@/domain/gia";
import { trangChungLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DsMonKe, GiuKe, KeTuXep, LuoiKe } from "@/features/ke";
import { LuoiMon } from "@/features/mon";
import { NutNhan } from "@/features/nhan-tin";
import { ThuocDo } from "@/features/thuoc-do";
import { chuKeTheo } from "@/shared/config/chu-ke-theo";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { thuongHieu } from "@/shared/config/brand";
import { dien } from "@/shared/lib/dien-chu";
import { JsonLd } from "@/shared/lib/json-ld";
import { pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { LienKet } from "@/shared/ui/lien-ket";

export async function seo(nn: NgonNgu) {
  return pageMetadata({
    nn,
    duong: "/",
    tieuDe: `${thuongHieu.ten}, ${thuongHieu.nganhHang[nn]}`,
    moTa: chuTrangTheo(nn).trangChu.moTa,
    anhChiaSe: "trang-chu",
    lenGoogle: trangChungLenGoogle(await getKho(nn).dsMon()),
    nguyenTieuDe: true,
  });
}

/** Ít món quá thì cái kệ tự xếp chưa có gì để chơi, nên kệ bày sẵn đứng trước. */
const DU_KHAY = 8;
const SO_HOI = 4;

/** Thứ tự các phần theo docs/trai-nghiem.md mục 1. Phần ảnh thật chưa có vì shop chưa chụp ảnh. */
export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [tuKe, dsKe, macDinh, dsMon, khoan, hoi] = await Promise.all([
    kho.tuKe(),
    kho.dsKe(),
    kho.keMacDinh(),
    kho.dsMon(),
    kho.dieuKhoan(),
    kho.hoiDap(),
  ]);
  const chu = chuKeTheo(nn);
  const t = chu.nha;
  const nhan = dsMon.filter((m) => m.trangThai === "nhan-dat");
  const ngay = nhan.map((m) => m.soNgay);
  const so = {
    sua: khoan.suaHinhLan,
    coc: khoan.datCocPhanTram,
    lam: hienSoNgay([Math.min(...ngay.map((n) => n[0])), Math.max(...ngay.map((n) => n[1]))], nn),
    giao: hienSoNgay(khoan.giaoHangNgay, nn),
  };
  const lk = "inline-flex min-h-12 items-center underline underline-offset-4";

  const sanh = (
    <section key="sanh" id="ke-bay-san" className="doan-nha bien">
      <div className="dau-phan">
        <h2>{chu.sanh.de}</h2>
        <p>{chu.sanh.ta}</p>
      </div>
      <LuoiKe ds={dsKe.filter((k) => k.trangChu).slice(0, 3)} mon={tuKe} nn={nn} chu={chu} />
    </section>
  );
  /** Tắt JavaScript thì các nút của kệ không chạy, nên ghi rõ tên, giá, link từng món trên kệ. */
  const khongMa = (
    <noscript key="khong-ma">
      <section className="bien pt-10">
        <DsMonKe ke={macDinh.ke} mon={tuKe} nn={nn} chu={chu.sanh} the={chu.the} />
      </section>
    </noscript>
  );
  const tuXep = (
    <KeTuXep
      key="ke"
      mon={tuKe}
      macDinh={macDinh.ke}
      chu={{ ke: chu.ke, the: chu.the }}
      soMon={dsMon.length}
      neo={{ sanh: "#ke-bay-san", thuoc: "#thuoc-do" }}
      giu={<GiuKe />}
    />
  );

  return (
    <>
      <JsonLd data={shopLd(nn)} />
      <JsonLd data={webLd(nn)} />
      {tuKe.length < DU_KHAY ? [sanh, tuXep, khongMa] : [tuXep, khongMa, sanh]}

      <section className="doan-nha bien">
        <div className="dau-phan">
          <h2>{t.mon}</h2>
        </div>
        <div className={nhan.length < 12 ? "mon-nha mon-nha-it" : "mon-nha"}>
          <LuoiMon ds={nhan.slice(0, nhan.length < 12 ? 6 : 8)} nn={nn} />
        </div>
        <LienKet href="/mon" className="nut nut-vien mt-10">
          {dien(t.xemCa, { so: dsMon.length })}
        </LienKet>
      </section>

      <section id="thuoc-do" className="doan-nha bien">
        <ThuocDo mon={tuKe} chu={chu.thuoc} />
      </section>

      <section className="doan-nha bien">
        <div className="dau-phan">
          <h2>{t.buocDe}</h2>
        </div>
        <ol className="buoc-dat">
          {t.buoc.map((b) => (
            <li key={b.de}>
              <h3>{b.de}</h3>
              <p>{dien(b.ta, so)}</p>
            </li>
          ))}
        </ol>
        <LienKet href="/cach-dat" className={`${lk} mt-4`}>
          {t.xemCachDat}
        </LienKet>
      </section>

      <section className="doan-nha bien hoi-nha">
        <h2>{t.hoiDe}</h2>
        <div>
          <HoiDap ds={hoi.filter((h) => h.trangChu).slice(0, SO_HOI)} />
          <div className="mt-5 flex flex-wrap items-center gap-x-8">
            <LienKet href="/hoi-dap" className={lk}>
              {t.xemHoi}
            </LienKet>
            <span className="inline-flex flex-wrap items-center gap-x-2">
              {t.coKhac}
              <NutNhan className={`${lk} font-semibold`}>{t.guiSoDo}</NutNhan>
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
