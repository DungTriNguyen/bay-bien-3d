import type { CSSProperties } from "react";
import { hienCao, hienGia } from "@/domain/gia";
import { tuongCuaMon } from "@/domain/ke";
import { monTu } from "@/domain/ke-bay-san";
import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { AnhKe } from "@/features/ke";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "@/shared/ui/anh";
import { NhanAnh } from "@/shared/ui/nhan-anh";
import { LienKet } from "@/shared/ui/lien-ket";

type Props = {
  mon: MonDayDu;
  nn: NgonNgu;
  cap?: "h2" | "h3";
  /** Thẻ đầu trang danh sách: ảnh của nó là ảnh lớn nhất màn đầu, phải tải ngay. */
  uuTien?: boolean;
};

const SIZES = "(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 40vw";

/** Món cao thì chiếm nhiều ô hơn, nhưng không theo đúng tỉ lệ, nên lưới phải ghi "Hình xem thử". */
const caoTrongO = (mm: number) => Math.round(34 + 52 * Math.min(1, (mm / 280) ** 0.62));

/** Một ô trong tủ: món đứng trên kệ, tường sau lưng mỗi ô một màu, tên và giá ở mép kệ. */
export function TheMon({ mon, nn, cap: Cap = "h3", uuTien }: Props) {
  const chu = chuTheo(nn);
  const sapCo = mon.trangThai === "sap-co";
  const hinh = monTu(mon)?.mau[0];
  return (
    <LienKet href={`/mon/${mon.slug}`} className="o-tu" data-tuong={tuongCuaMon(mon.ma)}>
      <span className="o-tu-trong" style={hinh && ({ "--h": `${caoTrongO(hinh.caoMm)}%` } as CSSProperties)}>
        {hinh ? (
          <AnhKe mau={hinh} sizes={SIZES} cho={!uuTien} />
        ) : (
          <>
            <Anh anh={mon.anh[0]!} sizes={SIZES} uuTien={uuTien} className="o-tu-anh" />
            <NhanAnh loai={mon.anh[0]!.loai} chu={chu} />
          </>
        )}
      </span>
      <span className="o-tu-mep">
        <Cap>{mon.ten}</Cap>
        <b>{hienGia(mon, nn)}</b>
        <small>
          {sapCo ? `${chu.chung.sapCo}, ${chu.chung.giaDuKien.toLowerCase()}` : hienCao(mon.soDo.caoMm, nn)}
        </small>
      </span>
    </LienKet>
  );
}
