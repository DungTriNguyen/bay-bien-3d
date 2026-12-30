"use client";

import { useEffect, useState } from "react";
import type { ChuKe } from "@/shared/config/chu-ke";
import type { Bao } from "./kho";

const CO_HOAN_TAC = 8000;
const THUONG = 4000;

type Viec = { chu: ChuKe["ke"]; hoanTac(): void; tat(so: number): void };

/** Thông báo nằm ở mép dưới kệ, trên khay và hàng tổng nên không đè nút nào. */
export function ThongBao({ bao, ...viec }: Viec & { bao: Bao | null }) {
  return (
    <div className="ke-bao" role="status">
      {bao && <Cau key={bao.so} bao={bao} {...viec} />}
    </div>
  );
}

function Cau({ bao, chu, hoanTac, tat }: Viec & { bao: Bao }) {
  /** Con trỏ hoặc phím đang ở trong thì ngừng đếm. */
  const [dung, datDung] = useState(false);
  useEffect(() => {
    if (dung) return;
    const hen = setTimeout(() => tat(bao.so), bao.hoanTac ? CO_HOAN_TAC : THUONG);
    return () => clearTimeout(hen);
  }, [bao, dung, tat]);
  return (
    <p
      onPointerEnter={(e) => e.pointerType === "mouse" && datDung(true)}
      onPointerLeave={() => datDung(false)}
      onFocus={() => datDung(true)}
      onBlur={() => datDung(false)}
    >
      <span>{bao.chu}</span>
      {bao.phu && <span className="sr-only"> {bao.phu}</span>}
      {bao.hoanTac && (
        <button type="button" onClick={hoanTac}>
          {chu.hoanTac}
        </button>
      )}
    </p>
  );
}
