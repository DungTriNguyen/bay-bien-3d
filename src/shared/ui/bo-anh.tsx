import type { AnhDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "./anh";
import { NhanAnh } from "./nhan-anh";

/** Ảnh món: điện thoại vuốt ngang, máy tính xếp hai cột, số ảnh lẻ thì ảnh đầu chiếm cả hàng. Không cần JavaScript. */
export function BoAnh({ ds, nn, dauTrang }: { ds: AnhDayDu[]; nn: NgonNgu; dauTrang?: boolean }) {
  const chu = chuTheo(nn);
  const nhieu = ds.length > 1;
  return (
    <div
      className="bo-anh"
      data-so={ds.length}
      {...(nhieu && { role: "group", "aria-label": chu.mon.boAnh(ds.length), tabIndex: 0 })}
    >
      {ds.map((a, i) => (
        <div key={a.tep} className="relative">
          <Anh
            anh={a}
            sizes={`(min-width: 1024px) ${i === 0 && ds.length % 2 ? 56 : 28}vw, 88vw`}
            uuTien={dauTrang && i === 0}
            className="size-full object-cover"
          />
          <NhanAnh loai={a.loai} chu={chu} />
        </div>
      ))}
    </div>
  );
}
