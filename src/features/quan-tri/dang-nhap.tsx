"use client";

import { useState, type FormEvent } from "react";
import { xetKhoa } from "@/domain/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { LINK_DS_KHOA, LINK_TAO_KHOA } from "@/shared/config/quan-tri";
import { vao, type LoiVao } from "./goi";

const chu = chuQuanTri.vao;

export function DangNhap({ hetHan, khiVao }: { hetHan: boolean; khiVao: () => void }) {
  const [khoa, datKhoa] = useState("");
  const [loi, datLoi] = useState<LoiVao | null>(null);
  const [dang, datDang] = useState(false);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    const sach = khoa.trim();
    const xet = xetKhoa(sach);
    if (xet !== "duoc") return datLoi(xet);
    datDang(true);
    const kq = await vao(sach);
    datDang(false);
    if (kq) datLoi(kq);
    else khiVao();
  };

  const [taoKhoa, chonRepo, dan] = chu.buoc;
  return (
    <div className="grid gap-x-[6vw] gap-y-10 pb-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h1>{chuQuanTri.ten}</h1>
        <p className="mt-4 max-w-[44ch] text-[1.1rem]">{hetHan ? chu.hetHan : chu.ta}</p>
      </div>
      <ol className="grid max-w-[64ch] gap-9">
        <Buoc so={1} {...taoKhoa}>
          <a href={LINK_TAO_KHOA} target="_blank" rel="noopener noreferrer" className="nut nut-vien">
            {chu.tao}
          </a>
        </Buoc>
        <Buoc so={2} {...chonRepo} />
        <Buoc so={3} {...dan}>
          <form onSubmit={(e) => void gui(e)} className="grid w-full gap-3">
            <label htmlFor="khoa" className="text-[.95rem] font-semibold">
              {chu.o}
            </label>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                id="khoa"
                name="khoa"
                type="password"
                autoComplete="current-password"
                autoCapitalize="none"
                spellCheck={false}
                className="o-nhap"
                value={khoa}
                aria-invalid={!!loi}
                aria-describedby="khoa-loi"
                onChange={(e) => {
                  datKhoa(e.target.value);
                  datLoi(null);
                }}
              />
              <button type="submit" className="nut nut-chinh" disabled={dang}>
                {dang ? chu.dang : chu.nut}
              </button>
            </div>
            <p id="khoa-loi" role="alert" className="text-nhan">
              {loi && chu.loi[loi]}
            </p>
          </form>
        </Buoc>
        <li className="list-none border-t border-vien pt-5 text-phu">
          <p>{chu.matMay}</p>
          <a
            href={LINK_DS_KHOA}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {chu.dsKhoa}
          </a>
        </li>
      </ol>
    </div>
  );
}

function Buoc({ so, de, ta, children }: { so: number; de: string; ta: string; children?: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[2.2rem_1fr] gap-x-3">
      <span aria-hidden="true" className="font-d text-[2rem] leading-none font-bold text-nhan">
        {so}
      </span>
      <div className="grid justify-items-start gap-3">
        <h2 className="font-d text-[1.5rem] leading-tight tracking-normal normal-case">{de}</h2>
        <p>{ta}</p>
        {children}
      </div>
    </li>
  );
}
