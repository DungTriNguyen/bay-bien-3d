"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { thanhSlug } from "@/domain/bieu-mau-mon";
import { slugSchema } from "@/domain/mon";
import { Dong } from "./khung";

type ChuMoi = Record<"nut" | "ten" | "diaChi" | "diaChiTa" | "tao" | "thoi", string> & {
  sai: Record<"ten" | "diaChi" | "trung", string>;
};
type Props = {
  chu: ChuMoi;
  /** Phần đầu của địa chỉ trang, ví dụ /mon/. */
  dau: string;
  daDung: (slug: string) => boolean;
  khiTao: (slug: string, ten: string) => void;
};

/** Đặt tên và địa chỉ cho món hay kệ mới. Địa chỉ tự lấy từ tên cho tới khi chủ shop sửa tay. */
export function ThemMoi({ chu, dau, daDung, khiTao }: Props) {
  const [mo, datMo] = useState(false);
  const [ten, datTen] = useState("");
  const [tay, datTay] = useState<string | null>(null);
  const [daBam, datDaBam] = useState(false);
  const o = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (mo) o.current?.focus();
  }, [mo]);

  if (!mo)
    return (
      <button type="button" className="nut nut-vien mt-6" onClick={() => datMo(true)}>
        {chu.nut}
      </button>
    );

  const slug = tay ?? thanhSlug(ten);
  const saiTen = ten.trim().length < 2 ? chu.sai.ten : undefined;
  const saiSlug = !slugSchema.safeParse(slug).success ? chu.sai.diaChi : daDung(slug) ? chu.sai.trung : undefined;
  const tao = () => {
    datDaBam(true);
    if (!saiTen && !saiSlug) khiTao(slug, ten);
  };
  /** Ô này nằm trong biểu mẫu chung, bấm Enter mà không chặn thì thành đưa lên web. */
  const khiGo = (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    tao();
  };
  return (
    <section aria-label={chu.nut} className="mt-6 grid max-w-[60ch] gap-5 border-t border-vien pt-6">
      <Dong o="ten-moi" ten={chu.ten} loi={daBam ? saiTen : undefined}>
        <input
          ref={o}
          id="o-ten-moi"
          type="text"
          maxLength={80}
          autoComplete="off"
          className="o-nhap"
          aria-describedby="ta-ten-moi"
          aria-invalid={daBam && !!saiTen}
          value={ten}
          onChange={(e) => datTen(e.target.value)}
          onKeyDown={khiGo}
        />
      </Dong>
      <Dong o="dia-chi-moi" ten={chu.diaChi} ta={chu.diaChiTa} loi={daBam && !saiTen ? saiSlug : undefined}>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true">{dau}</span>
          <input
            id="o-dia-chi-moi"
            type="text"
            maxLength={60}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="o-nhap"
            aria-describedby="ta-dia-chi-moi"
            aria-invalid={daBam && !saiTen && !!saiSlug}
            value={slug}
            onChange={(e) => datTay(e.target.value)}
            onKeyDown={khiGo}
          />
        </span>
      </Dong>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="nut nut-chinh" onClick={tao}>
          {chu.tao}
        </button>
        <button type="button" className="nut nut-vien" onClick={() => datMo(false)}>
          {chu.thoi}
        </button>
      </div>
    </section>
  );
}
