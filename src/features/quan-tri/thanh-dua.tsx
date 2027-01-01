"use client";

import { useEffect, useState } from "react";
import { chuQuanTri, type LoiDua } from "@/shared/config/chu-quan-tri";
import { daLenWeb, docPhien } from "./goi";
import { ghiNho, KHOA_VUA_DUA } from "./nho";

const chu = chuQuanTri.dua;
const HOI_LAI = 10_000;
/** Dựng lại web mất khoảng một phút, có lúc phải đợi lượt. Quá mức này thì coi như có chuyện. */
const LAU = 8 * 60_000;

export type TrangThai =
  | { loai: "yen" | "dang" | "con-sai" | "xong" | "lau" }
  /** Đã ghi, đang đợi web dựng xong bản có mã commit này. */
  | { loai: "cho"; ma: string; luc: number }
  | { loai: "loi"; loi: LoiDua }
  /** Từng ô đều đúng nhưng ghép lại thì web không dựng được. */
  | { loai: "vuong"; tin: string };

const cau = (t: TrangThai): string => {
  if (t.loai === "loi") return chu.loi[t.loi];
  if (t.loai === "vuong") return chu.vuong(t.tin);
  if (t.loai === "yen" || t.loai === "dang") return "";
  return { "con-sai": chu.conSai, cho: chu.cho, xong: chu.xong, lau: chu.lau }[t.loai];
};

const LA_LOI: readonly TrangThai["loai"][] = ["loi", "con-sai", "vuong"];

type Props = {
  daSua: string[];
  /** Câu nhắc thêm, không chặn việc đưa lên. */
  nhac?: string;
  trangThai: TrangThai;
  khiBo: () => void;
  khiXong: (t: TrangThai) => void;
};

/** Thanh dính cuối màn hình, chỉ hiện khi có chỗ đã sửa hoặc có tin về lần đưa lên gần nhất. */
export function ThanhDua({ daSua, nhac, trangThai, khiBo, khiXong }: Props) {
  /** Bỏ là mất hết phần đang gõ, nên phải bấm hai lần. */
  const [hoiBo, datHoiBo] = useState(false);
  const ma = trangThai.loai === "cho" ? trangThai.ma : "";
  const luc = trangThai.loai === "cho" ? trangThai.luc : 0;
  useEffect(() => {
    if (!ma) return;
    /** Bản đã hỏi rồi mà chưa có lần sửa này thì khỏi hỏi lại. */
    let chuaCo = "";
    const hoi = async () => {
      const { ban } = await docPhien().catch(() => ({ ban: "" }));
      const co = ban !== chuaCo && (await daLenWeb(ma, ban).catch(() => false));
      if (!co) chuaCo = ban;
      const loai = co ? "xong" : Date.now() - luc > LAU ? "lau" : null;
      if (!loai) return;
      ghiNho(KHOA_VUA_DUA, {});
      khiXong({ loai });
    };
    void hoi();
    const nhip = setInterval(() => void hoi(), HOI_LAI);
    return () => clearInterval(nhip);
  }, [ma, luc, khiXong]);

  const tin = cau(trangThai);
  const dang = trangThai.loai === "dang";
  return (
    <div
      role="region"
      aria-label={chu.vung}
      className="sticky bottom-0 z-20 -mx-(--le) mt-16 border-t-2 border-(--net-ke) bg-nen bien pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)]"
      hidden={!daSua.length && !tin && !dang}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="min-w-0 flex-[1_1_22rem]">
          <p role="status" className={LA_LOI.includes(trangThai.loai) ? "text-nhan" : ""}>
            {tin}
          </p>
          {daSua.length > 0 && <p className="line-clamp-2 text-[.95rem]">{chu.daSua(daSua.join(", "))}</p>}
          {daSua.length > 0 && nhac && <p className="line-clamp-2 text-[.95rem] text-phu">{nhac}</p>}
        </div>
        {(daSua.length > 0 || dang) && (
          <div className="flex flex-auto flex-wrap justify-end gap-3 sm:flex-none">
            <button
              type="button"
              className="nut nut-vien"
              onClick={() => {
                if (hoiBo) khiBo();
                datHoiBo(!hoiBo);
              }}
              onBlur={() => datHoiBo(false)}
              disabled={dang}
            >
              {hoiBo ? chu.boThat : chu.bo}
            </button>
            <button type="submit" className="nut nut-chinh flex-auto" disabled={dang}>
              {dang ? chu.dang : chu.nut}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
