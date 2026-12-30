import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { TheMon } from "./the-mon";

type Props = {
  ds: MonDayDu[];
  nn: NgonNgu;
  cap?: "h2" | "h3";
  /** Tủ nằm ngay đầu trang thì ảnh món đầu tải ngay. */
  dauTrang?: boolean;
};

/** Cái tủ chia ô. Số món lẻ thì để trống ô cuối, như tủ thật còn chỗ. */
export function LuoiMon({ ds, nn, cap, dauTrang }: Props) {
  return (
    <>
      <ul className="luoi-mon" data-mau="dam" data-cot={ds.length % 4 && ds.length % 3 === 0 ? 3 : 4}>
        {ds.map((m, i) => (
          <li key={m.slug}>
            <TheMon mon={m} nn={nn} cap={cap} uuTien={dauTrang && i === 0} />
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[.9rem] text-phu">{chuTheo(nn).mon.hinhTrongTu}</p>
    </>
  );
}
