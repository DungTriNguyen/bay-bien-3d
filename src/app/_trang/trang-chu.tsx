import { HOI_TRANG_CHU } from "@/domain/dieu-khoan";
import { hienCao, hienSoNgay } from "@/domain/gia";
import { KE_TRANG_CHU, type MonTu } from "@/domain/ke-bay-san";
import { trangChungLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { AnhKe, DsMonKe, GiuKe, HangKe, KeTuXep, LuoiKe } from "@/features/ke";
import { LuoiMon } from "@/features/mon";
import { NutNhan } from "@/features/nhan-tin";
import { ThuocDoTre } from "@/features/thuoc-do";
import { chuKeTheo } from "@/shared/config/chu-ke-theo";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { thuongHieu } from "@/shared/config/brand";
import { dien } from "@/shared/lib/dien-chu";
import { JsonLd } from "@/shared/lib/json-ld";
import { pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { KhiToi } from "@/shared/ui/khi-toi";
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
const DU_KHAY = 6;

/** Bốn bước, mỗi bước một món đứng trên kệ, lấy rải đều trong tủ. */
const monBuoc = (tu: readonly MonTu[], i: number) => tu[Math.floor((i * tu.length) / 4)]!.mau[0]!;

/** Thứ tự và màu từng mảng theo docs/trai-nghiem.md mục 1. Phần ảnh thật chưa có vì shop chưa chụp ảnh. */
export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [tuKe, dsKe, macDinh, dsMon, khoan, hoi, shop] = await Promise.all([
    kho.tuKe(),
    kho.dsKe(),
    kho.keMacDinh(),
    kho.dsMon(),
    kho.dieuKhoan(),
    kho.hoiDap(),
    kho.shop(),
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
  /** Món nhiều màu nhất, bằng nhau thì lấy món cao hơn. */
  const nhieuMau = [...tuKe].sort((a, b) => b.mau.length - a.mau.length || b.caoMonMm - a.caoMonMm)[0];
  const lk = "inline-flex min-h-12 items-center underline underline-offset-4";

  const sanh = (
    <section key="sanh" id="ke-bay-san" className="mang">
      <KhiToi>
        <div className="dau-phan">
          <h2>{chu.sanh.de}</h2>
          <p>{chu.sanh.ta}</p>
        </div>
        <LuoiKe
          ds={dsKe.filter((k) => k.trangChu).slice(0, KE_TRANG_CHU)}
          mon={tuKe}
          nn={nn}
          chu={chu}
          className="luoi-ke-nha"
        />
      </KhiToi>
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
      soMon={nhan.length}
      neo={{ sanh: "#ke-bay-san", thuoc: "#thuoc-do" }}
      giu={<GiuKe />}
    />
  );

  return (
    <>
      <JsonLd data={shopLd(nn, shop)} />
      <JsonLd data={webLd(nn)} />
      {tuKe.length < DU_KHAY ? [sanh, tuXep, khongMa] : [tuXep, khongMa, sanh]}

      <section data-mau="dam" className="mang bg-dam text-tren-dam">
        <div className="dau-phan">
          <h2>{t.mon}</h2>
          <p>{t.monTa}</p>
        </div>
        <div className="mon-nha">
          <LuoiMon ds={nhan.slice(0, nhan.length < 12 ? 6 : 8)} nn={nn} />
        </div>
        <LienKet href="/mon" className="nut nut-vien mt-8">
          {dien(t.xemCa, { so: nhan.length })}
        </LienKet>
      </section>

      {nhieuMau && nhieuMau.mau.length > 1 && (
        <section data-tuong="bo" className="mang-tuong mau-nha">
          <div>
            <h2>{dien(t.mauDe, { so: nhieuMau.mau.length })}</h2>
            <p>{dien(t.mauTa, { ten: nhieuMau.ten, cao: hienCao(nhieuMau.caoMonMm, nn) })}</p>
            <LienKet href={`/mon/${nhieuMau.slug}`} className="nut nut-chinh">
              {t.mauNut}
            </LienKet>
          </div>
          <HangKe hang={[nhieuMau.mau]} sizes="(min-width: 861px) 14vw, 22vw" />
        </section>
      )}

      <section id="thuoc-do" data-tuong="troi" className="mang mang-tuong">
        <KhiToi>
          <ThuocDoTre mon={tuKe} chu={chu.thuoc} />
        </KhiToi>
      </section>

      <section className="mang">
        <div className="dau-phan">
          <h2>{t.buocDe}</h2>
          <LienKet href="/cach-dat" className={lk}>
            {t.xemCachDat}
          </LienKet>
        </div>
        <ol className="buoc-dat">
          {t.buoc.map((b, i) => (
            <li key={b.de}>
              {tuKe.length > 0 && (
                <span className="buoc-hinh">
                  <AnhKe mau={monBuoc(tuKe, i)} sizes="(min-width: 861px) 10vw, 24vw" cho />
                </span>
              )}
              <h3>{b.de}</h3>
              <p>{dien(b.ta, so)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mang mang-tiep hoi-nha">
        <div>
          <h2>{t.hoiDe}</h2>
          <p className="mt-4 mb-5 max-w-[34ch] text-phu">{t.hoiTa}</p>
          <NutNhan className="nut nut-vien">{chu.ke.hoiShop}</NutNhan>
        </div>
        <div>
          <HoiDap ds={hoi.filter((h) => h.trangChu).slice(0, HOI_TRANG_CHU)} />
          <LienKet href="/hoi-dap" className={`${lk} mt-4`}>
            {t.xemHoi}
          </LienKet>
        </div>
      </section>

      <section className="khac-nha">
        <div>
          <h2>{t.khacDe}</h2>
          <p>{t.khacTa}</p>
          <LienKet href="/lam-rieng" className="nut">
            {t.khacNut}
          </LienKet>
        </div>
        <div className="khac-ke" data-tuong="hong" aria-hidden="true">
          {tuKe.length > 1 && (
            <span className="khac-mon">
              <AnhKe mau={tuKe.at(-3)?.mau[0] ?? tuKe[0]!.mau[0]!} sizes="(min-width: 861px) 14vw, 30vw" cho />
            </span>
          )}
          <span className="khac-trong">
            <b>? cm</b>
            {t.khacDo}
          </span>
          {tuKe.length > 1 && (
            <span className="khac-mon">
              <AnhKe mau={tuKe[1]!.mau[0]!} sizes="(min-width: 861px) 14vw, 30vw" cho />
            </span>
          )}
        </div>
      </section>
    </>
  );
}
