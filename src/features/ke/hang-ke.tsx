import type { CSSProperties } from "react";
import { caoHien } from "@/domain/ke";
import { AnhKe, type MauTu } from "./hinh-ke";

type Props = {
  /** Mỗi hàng là các món từ trái sang phải. Điện thoại xếp thành từng tầng, máy tính nối thành một tầng dài. */
  hang: MauTu[][];
  sizes: string;
};

const cao = (m: MauTu) => caoHien(m.caoMm);
const tong = (ds: MauTu[]) => ds.reduce((s, m) => s + cao(m) * m.tiLe, 0);

/**
 * Các món đứng thành hàng trên mặt kệ, chỉ để xem. Cỡ món co theo khung: --tn là tổng bề ngang của hàng dài nhất,
 * --tr của mọi hàng nối lại, --tc là món cao nhất.
 */
export function HangKe({ hang, sizes }: Props) {
  const moi = hang.flat();
  const co = {
    "--tn": Math.max(...hang.map(tong)).toFixed(2),
    "--tr": tong(moi).toFixed(2),
    "--tc": Math.max(...moi.map(cao)).toFixed(2),
  } as CSSProperties;
  return (
    <div className="hang-ke" data-hang={hang.length} style={co} aria-hidden="true">
      {hang.map((ds, i) => (
        <div key={i} className="hang-ke-tang">
          {ds.map((m, j) => (
            <span
              key={j}
              className="hang-ke-mon"
              style={{ "--h": cao(m).toFixed(2), "--r": m.tiLe.toFixed(3) } as CSSProperties}
            >
              <AnhKe mau={m} sizes={sizes} cho />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
