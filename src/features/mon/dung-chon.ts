"use client";

import { useMemo, useState } from "react";
import { DAI_TOI_DA } from "@/domain/chu-khac";
import type { LuaChon } from "@/domain/gia";
import { docThamSo } from "@/domain/lien-ket";
import { useThamSo } from "@/shared/lib/dung-trinh-duyet";
import type { MonGon } from "./mon-gon";

/** Lựa chọn của khách: lấy từ link, rồi tới những gì khách vừa sửa. */
export function useLuaChon(mon: MonGon) {
  const tim = useThamSo();
  const tuLink = useMemo(() => docThamSo(tim, mon), [tim, mon]);
  const [sua, datSua] = useState<Partial<LuaChon>>({});
  const chon: LuaChon = { ...tuLink, ...sua };

  return {
    chon,
    dat(moi: Partial<LuaChon>) {
      if (moi.chu !== undefined) moi = { ...moi, chu: moi.chu.slice(0, DAI_TOI_DA) };
      datSua((cu) => ({ ...cu, ...moi }));
    },
  };
}
