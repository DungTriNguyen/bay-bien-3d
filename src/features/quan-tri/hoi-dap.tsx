"use client";

import { useState } from "react";
import { datCo } from "@/domain/bieu-mau-ke";
import { datO, doiCho, gonHet, xetMuc, type Muc } from "@/domain/bieu-mau-muc";
import { SO_CAM_KET } from "@/domain/bai-viet";
import { HOI_TRANG_CHU, hoiDapSchema, NHOM_HOI, type NhomHoi } from "@/domain/dieu-khoan";
import { TEP_GHI } from "@/domain/quan-tri";
import { chuHoi as chu, chuMuc } from "@/shared/config/chu-quan-tri-noi-dung";
import { bayGio } from "./dung-dua";
import { idO, useSoan, type PhanSoan, type Soan } from "./dung-soan";
import { Dong } from "./khung";
import { KhungSoan, MucBanCu, NhanSua, NutBo, NutDoi, OChu, OCo, VungMuc } from "./o-soan";

const cauHoi = (m: Muc) => String(gonHet(m.vi.hoi));
const PHAN: PhanSoan = {
  phan: "hoiDap",
  khoa: "hoi",
  schema: hoiDapSchema,
  // Câu hỏi là khóa để tìm bản tiếng Anh, nên hai câu giống nhau thì mất một bản dịch.
  xet: (m, ds) => ({
    ...xetMuc(hoiDapSchema, m, SO_CAM_KET),
    ...(ds.some((x) => x.id !== m.id && cauHoi(x) === cauHoi(m)) && { "vi:hoi": { loai: "trung" as const } }),
  }),
  coNgay: false,
  trangRieng: false,
  ten: (m) => cauHoi(m) || chu.cauMoi,
  tenO: chu.o,
  loiGhi: chu.loiGhi,
};

const cauTrong = (id: string, nhom: NhomHoi): Muc => ({
  id,
  vi: { hoi: "", dap: "", nhom },
  en: { hoi: "", dap: "" },
});

export function HoiDapQuanTri({ khiHetHan }: { khiHetHan: () => void }) {
  const s = useSoan(PHAN, khiHetHan);
  const [mo, datMo] = useState("");
  const oTrangChu = s.ds.filter((m) => m.vi.trangChu).slice(0, HOI_TRANG_CHU);
  return (
    <KhungSoan s={s} de={chu.de}>
      <h1>{chu.de}</h1>
      <p className="mt-4 max-w-[56ch] text-[1.1rem]">{chu.ta(HOI_TRANG_CHU)}</p>
      <p className="mt-3 max-w-[64ch] [overflow-wrap:anywhere] text-phu">{chuMuc.so}</p>
      {NHOM_HOI.map((nhom) => {
        const ds = s.ds.filter((m) => m.vi.nhom === nhom);
        return (
          <section key={nhom} className="mt-12 max-w-[78ch] lg:mt-16">
            <h2 className="text-[clamp(1.75rem,2.7vw,2.5rem)]">{chu.nhom[nhom]}</h2>
            <div className="mt-3 border-t border-vien">
              {ds.map((m, i) => (
                <CauHoi
                  key={m.id}
                  muc={m}
                  s={s}
                  moSan={mo === m.id}
                  oTrangChu={oTrangChu.includes(m)}
                  doi={{
                    nhom: `hoi-${nhom}`,
                    i,
                    so: ds.length,
                    // Chỉ đổi chỗ trong nhóm, câu của nhóm khác nằm xen giữa thì đứng yên.
                    khiDoi: (j) => s.dat((cu) => doiCho(cu, viTri(cu, m.id), viTri(cu, ds[j]!.id))),
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              className="nut nut-vien mt-5"
              aria-label={chuMuc.cho(chu.them, chu.nhom[nhom])}
              onClick={() => {
                const id = `moi-${bayGio()}`;
                s.dat((cu) => [...cu, cauTrong(id, nhom)]);
                datMo(id);
              }}
            >
              {chu.them}
            </button>
          </section>
        );
      })}
      <MucBanCu s={s} tep={TEP_GHI.hoiDap} ta={chu.banCuTa} />
    </KhungSoan>
  );
}
const viTri = (ds: readonly Muc[], id: string) => ds.findIndex((m) => m.id === id);

type CauHoiProps = {
  muc: Muc;
  s: Soan;
  moSan: boolean;
  oTrangChu: boolean;
  doi: { nhom: string; i: number; so: number; khiDoi: (j: number) => void };
};

function CauHoi({ muc, s, moSan, oTrangChu, doi }: CauHoiProps) {
  const canh = s.canh(muc);
  const ten = PHAN.ten(muc);
  const [mo, datMo] = useState(moSan);
  const coSai = Object.keys(canh.loi).some(canh.hien);
  const suaVi = (viec: (vi: Muc["vi"]) => Muc["vi"]) => canh.khiSua((m) => ({ ...m, vi: viec(m.vi) }));
  return (
    <details className="gap-mo" open={mo || coSai} onToggle={(e) => datMo(e.currentTarget.open)}>
      <summary>
        <span className="grid min-w-0 flex-auto gap-0.5">
          <span>{ten}</span>
          {oTrangChu && <span className="text-[.95rem] font-normal text-phu">{chu.oTrangChu}</span>}
          <NhanSua s={s} muc={muc} />
        </span>
      </summary>
      <div className="grid gap-6 text-chu">
        <VungMuc value={{ ...canh, khoan: s.ban!.noiDung.dieuKhoan }}>
          <OChu d="hoi" ten={chu.o.hoi!} dai={160} hang={2} saiDang={chu.hoiSai} />
          <OChu d="dap" ten={chu.o.dap!} dai={900} hang={4} />
        </VungMuc>
        <Dong o={idO(canh.khoi, "vi:nhom")} ten={chu.o.nhom!}>
          <select
            id={`o-${idO(canh.khoi, "vi:nhom")}`}
            className="o-nhap sm:max-w-72"
            value={String(muc.vi.nhom)}
            onChange={(e) => suaVi((v) => datO(v, "nhom", e.target.value))}
          >
            {NHOM_HOI.map((n) => (
              <option key={n} value={n}>
                {chu.nhom[n]}
              </option>
            ))}
          </select>
        </Dong>
        <OCo checked={!!muc.vi.trangChu} onChange={(e) => suaVi((v) => datCo(v, "trangChu", e.target.checked))}>
          {chu.o.trangChu}
        </OCo>
        <div className="flex flex-wrap gap-x-5">
          <NutDoi {...doi} ten={ten} />
          <NutBo ten={ten} khiBo={() => s.dat((cu) => cu.filter((m) => m.id !== muc.id))}>
            {chuMuc.boMuc}
          </NutBo>
        </div>
      </div>
    </details>
  );
}
