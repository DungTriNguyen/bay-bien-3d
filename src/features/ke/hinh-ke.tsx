import type { CSSProperties, ReactNode, Ref } from "react";
import { hienGia } from "@/domain/gia";
import { taoTu, type Ke } from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { ChuKe } from "@/shared/config/chu-ke";
import { boAnh, duongDanAnh } from "@/shared/ui/anh";
import { LienKet } from "@/shared/ui/lien-ket";
import { coChu } from "./do-chu";
import { choCacMon, type ChoMon } from "./khung";

/** Phần vẽ của cái kệ, dùng chung cho kệ tự xếp, trang kệ bày sẵn, thẻ kệ và trang xem kệ. */

export type MauTu = MonTu["mau"][number];

export function AnhKe({ mau, sizes, cho }: { mau: MauTu; sizes: string; cho?: boolean }) {
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={boAnh(mau.anh, "avif")} sizes={sizes} />
      <img
        src={duongDanAnh(mau.anh, 240)}
        srcSet={boAnh(mau.anh, "webp")}
        sizes={sizes}
        width={mau.anh.rong}
        height={mau.anh.cao}
        alt=""
        draggable={false}
        loading={cho ? "lazy" : "eager"}
        decoding="async"
      />
    </picture>
  );
}

/** Món nhỏ đứng trước món lớn, nên chật mấy vẫn thấy và bấm được. */
export const kieuMon = ({ hep, rong }: ChoMon): CSSProperties =>
  ({
    "--xh": hep.x,
    "--wh": hep.rong,
    "--xr": rong.x,
    "--wr": rong.rong,
    "--z": 60 - Math.round(hep.cao),
  }) as CSSProperties;

export const coAnh = ({ hep, rong }: ChoMon): string =>
  `(min-width: 861px) ${Math.ceil(rong.rong)}vw, ${Math.ceil(hep.rong)}vw`;

type Cap = "h1" | "p";

/** Hai dòng chữ đứng trên mặt kệ như món đồ. */
export function ChuKeTo({ dong, cap: Cap = "p", ...them }: { dong: readonly [string, string]; cap?: Cap }) {
  const co = coChu(dong);
  return (
    <Cap className="ke-chu" style={{ "--ch": co.hep, "--cr": co.rong } as CSSProperties} {...them}>
      <span>{dong[0]}</span> <span>{dong[1]}</span>
    </Cap>
  );
}

type KhungProps = {
  ref?: Ref<HTMLDivElement>;
  /** mon: chỉ hai tầng món, không có tầng chữ, cho thẻ kệ. */
  kieu?: "du" | "mon";
  chu?: ReactNode;
  children?: ReactNode;
};

export function KhungKe({ ref, kieu = "du", chu, children }: KhungProps) {
  return (
    <div ref={ref} className="khung-ke" data-kieu={kieu}>
      {kieu === "du" && (
        <>
          <i className="mat-ke mat-chu" data-mat="c0" />
          <i className="mat-ke mat-chu" data-mat="c1" />
        </>
      )}
      <i className="mat-ke" data-mat="0" />
      <i className="mat-ke" data-mat="1" />
      {chu}
      {children}
    </div>
  );
}

type KeTinhProps = {
  ke: Ke;
  mon: readonly MonTu[];
  nn: NgonNgu;
  chu: ChuKe["ke"];
  dong?: readonly [string, string];
  cap?: Cap;
  kieu?: "du" | "mon";
  /** Kệ nhỏ trong thẻ: bề ngang thẻ so với màn hình, để tải ảnh vừa cỡ. */
  sizes?: (m: ChoMon) => string;
  cho?: boolean;
};

/** Kệ chỉ để xem. Kệ đủ thì mỗi món là một link, kệ trong thẻ thì chỉ là hình vì cạnh nó đã có link. */
export function KeTinh({ ke, mon, nn, chu, dong, cap, kieu = "du", sizes = coAnh, cho }: KeTinhProps) {
  const cacCho = choCacMon(ke, taoTu(mon));
  const ds = ke.mon.flatMap((m) => {
    const ban = mon.find((x) => x.ma === m.ma);
    const mau = ban?.mau.find((x) => x.id === m.mau);
    return ban && mau ? [{ m, ban, mau, o: cacCho.get(m.id)! }] : [];
  });
  return (
    <KhungKe kieu={kieu} chu={dong && <ChuKeTo dong={dong} cap={cap} />}>
      <ul className="ke-ds" aria-label={kieu === "du" ? chu.khuKe : undefined} aria-hidden={kieu === "mon" || undefined}>
        {ds.map(({ m, ban, mau, o }) => (
          <li key={m.id} className="mon-ke" data-tang={m.tang} style={kieuMon(o)}>
            {kieu === "du" ? (
              <LienKet href={`/mon/${ban.slug}`} className="mon-ke-than" aria-label={`${ban.ten}, ${hienGia(ban, nn)}`}>
                <AnhKe mau={mau} sizes={sizes(o)} cho={cho} />
              </LienKet>
            ) : (
              <span className="mon-ke-than">
                <AnhKe mau={mau} sizes={sizes(o)} cho={cho} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </KhungKe>
  );
}
