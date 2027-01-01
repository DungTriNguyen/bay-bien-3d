"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { thuongHieu } from "@/shared/config/brand";
import { chuQuanTri as chu } from "@/shared/config/chu-quan-tri";
import { chuMon } from "@/shared/config/chu-quan-tri-mon";
import { Logo } from "@/shared/ui/logo";
import { DangNhap } from "./dang-nhap";
import { docPhien, thoat } from "./goi";
import { MonQuanTri } from "./mon";
import { ThongTinShop } from "./thong-tin-shop";

/** Phần đang mở nằm sau dấu #, nên nút quay lại của điện thoại dùng được mà không phải vào lại. */
const nghe = (goi: () => void) => {
  addEventListener("hashchange", goi);
  return () => removeEventListener("hashchange", goi);
};
const useMuc = (): [phan: "shop" | "mon", slug: string] => {
  const muc = useSyncExternalStore(
    nghe,
    () => location.hash.slice(1),
    () => "",
  );
  const [phan, slug = ""] = muc.split("/");
  return phan === "mon" ? ["mon", slug] : ["shop", ""];
};
const PHAN = [
  { phan: "shop", href: "#shop", ten: chu.shop.de },
  { phan: "mon", href: "#mon", ten: chuMon.de },
] as const;

type Cho = "dang-mo" | "chua-vao" | "het-han" | "da-vao" | "loi";

export function TrangQuanTri() {
  const [cho, datCho] = useState<Cho>("dang-mo");
  const [phan, slug] = useMuc();
  const mo = () =>
    docPhien().then(
      (p) => datCho(p.vao ? "da-vao" : "chua-vao"),
      () => datCho("loi"),
    );
  useEffect(() => void mo(), []);

  const hetHan = useCallback(() => datCho("het-han"), []);

  const ra = async () => {
    await thoat();
    datCho("chua-vao");
  };

  return (
    <>
      <header className="dau-ke bien">
        <span className="dau-logo">
          <Logo theoGiaoDien className="h-(--co-logo) w-auto max-w-none" />
        </span>
        <a href="/" target="_blank" rel="noopener" className="dau-muc ml-auto min-w-11">
          {chu.moWeb}
        </a>
        {cho === "da-vao" && (
          <button type="button" className="dau-muc min-w-11" onClick={() => void ra()}>
            {chu.thoat}
          </button>
        )}
      </header>
      <main className="bien pt-8 lg:pt-14" aria-busy={cho === "dang-mo"}>
        {cho === "dang-mo" && (
          <>
            <h1 className="sr-only">{`${chu.ten} ${thuongHieu.ten}`}</h1>
            <p role="status" className="min-h-[50svh] text-phu">
              {chu.dangMo}
            </p>
          </>
        )}
        {cho === "loi" && (
          <div className="grid justify-items-start gap-5 pb-24">
            <h1>{chu.ten}</h1>
            <p role="alert">{chu.vao.loi.mang}</p>
            <button type="button" className="nut nut-chinh" onClick={() => void mo()}>
              {chu.thuLai}
            </button>
          </div>
        )}
        {(cho === "chua-vao" || cho === "het-han") && (
          <DangNhap hetHan={cho === "het-han"} khiVao={() => datCho("da-vao")} />
        )}
        {cho === "da-vao" && (
          <>
            <nav aria-label={chu.phan} className="mb-6 flex flex-wrap gap-x-7 lg:mb-10">
              {PHAN.map((p) => (
                <a
                  key={p.phan}
                  href={p.href}
                  aria-current={p.phan === phan ? "page" : undefined}
                  className="inline-flex min-h-11 items-center text-[1.05rem] decoration-2 underline-offset-8 aria-[current]:font-bold aria-[current]:underline"
                >
                  {p.ten}
                </a>
              ))}
            </nav>
            {phan === "mon" ? <MonQuanTri slug={slug} khiHetHan={hetHan} /> : <ThongTinShop khiHetHan={hetHan} />}
          </>
        )}
      </main>
    </>
  );
}
