"use client";

import { createContext, useContext, useState, type ComponentProps, type FocusEvent, type ReactNode } from "react";
import { chuaXemAnh, datO, docO, doiCho, suaDs, type Muc } from "@/domain/bieu-mau-muc";
import { dienSo } from "@/domain/bai-viet";
import type { DieuKhoan } from "@/domain/dieu-khoan";
import type { TenTep } from "@/domain/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { cauLoiMuc, chuMuc as chu } from "@/shared/config/chu-quan-tri-noi-dung";
import { BanCu } from "./ban-cu";
import { idO, type Canh, type Soan } from "./dung-soan";
import { DangMo, Dong, LoiO, Muc as MucO } from "./khung";
import { ThanhDua } from "./thanh-dua";
import { TiengAnh } from "./tieng-anh";

/** Khung của một màn: biểu mẫu, thanh đưa lên, và lúc nội dung chưa về. */
export function KhungSoan({ s, de, children }: { s: Soan; de: string; children: ReactNode }) {
  const { trangThai } = s;
  if (!s.ban)
    return (
      <DangMo
        de={de}
        loi={trangThai.loai === "loi" ? chuQuanTri.dua.loi[trangThai.loi] : undefined}
        thuLai={s.thuLai}
      />
    );
  return (
    <form onSubmit={(e) => void s.gui(e)} noValidate>
      {/* Đang gửi thì khóa các ô, để không có chữ nào gõ thêm mà bị rơi. */}
      <fieldset disabled={trangThai.loai === "dang"} className="contents">
        {children}
      </fieldset>
      <ThanhDua daSua={s.daSua} nhac={s.nhac} trangThai={trangThai} khiBo={s.boSua} khiXong={s.datTrangThai} />
    </form>
  );
}

export function MucBanCu({ s, tep, ta }: { s: Soan; tep: readonly TenTep[]; ta: string }) {
  return (
    <MucO de={chuQuanTri.banCu.de} ta={ta}>
      <BanCu key={tep.map((t) => s.ban!.ma[t]).join(" ")} tep={tep} khiHong={s.hong} khiLay={s.layBanCu} />
    </MucO>
  );
}

type CanhO = Canh & {
  /** Phần nào viết được con số cam kết thì đưa vào đây, để xem trước câu đã điền số. */
  khoan?: DieuKhoan;
};
const MucCtx = createContext<CanhO | null>(null);
export const VungMuc = MucCtx.Provider;
function useCanh(): CanhO {
  const c = useContext(MucCtx);
  if (!c) throw new Error("Ô này phải nằm trong VungMuc");
  return c;
}

const gon = (x: string) => x.trim().replace(/\s+/g, " ");
const cacDong = (x: string) => x.split("\n").map(gon).filter(Boolean);

type ODongProps = Omit<ComponentProps<"textarea">, "value" | "onChange"> & {
  ds: readonly string[];
  khiDoi: (ds: string[]) => void;
};
/** Nhiều đoạn trong một ô, mỗi dòng một đoạn. Đang gõ thì giữ nguyên chữ, rời ô mới xếp lại. */
function ODong({ ds, khiDoi, onBlur, ...con }: ODongProps) {
  const [tho, datTho] = useState<string | null>(null);
  return (
    <textarea
      {...con}
      value={tho ?? ds.join("\n\n")}
      onChange={(e) => {
        datTho(e.target.value);
        khiDoi(cacDong(e.target.value));
      }}
      onBlur={(e: FocusEvent<HTMLTextAreaElement>) => {
        datTho(null);
        onBlur?.(e);
      }}
    />
  );
}

/** Câu báo sai của một ô, kể cả lỗi của một dòng trong ô đó. */
function cauLoi({ loi, hien }: Canh, khoa: string): string | undefined {
  if (!hien(khoa)) return undefined;
  if (loi[khoa]) return cauLoiMuc(loi[khoa]);
  const con = Object.keys(loi).find((k) => k.startsWith(`${khoa}.`));
  return con && cauLoiMuc(loi[con]!, Number(con.slice(khoa.length + 1)));
}

type OChuProps = {
  /** Đường tới ô trong mục, ví dụ cachBay.1.ta. */
  d: string;
  ten: string;
  ta?: string;
  hang?: number;
  dai?: number;
  /** Đếm chữ thay cho câu giải thích. */
  dem?: boolean;
  /** Ô gồm nhiều đoạn, mỗi dòng một đoạn. */
  nhieu?: boolean;
  /** Câu báo riêng khi chữ tiếng Việt sai dạng, ví dụ câu hỏi thiếu dấu hỏi. */
  saiDang?: string;
};

/** Một ô chữ ở cả hai ngôn ngữ. Bản tiếng Anh gập dưới ô tiếng Việt. */
export function OChu({ d, ten, ta, hang = 1, dai, dem, nhieu, saiDang }: OChuProps) {
  const canh = useCanh();
  const { khoi, muc, goc, khiCham, khiSua, khoan } = canh;
  const gt = (nn: "vi" | "en") => docO(muc[nn], d) as string | string[] | undefined;
  const dong = (nn: "vi" | "en") => [gt(nn) ?? []].flat();
  const sai = (nn: "vi" | "en") => cauLoi(canh, `${nn}:${d}`);

  const o = (nn: "vi" | "en") => {
    const khoa = `${nn}:${d}`;
    const ghi = (x: string | string[]) => khiSua((m) => ({ ...m, [nn]: datO(m[nn], d, x) }));
    const chung = {
      id: `o-${idO(khoi, khoa)}`,
      lang: nn,
      autoComplete: "off",
      "aria-label": nn === "en" ? chu.tiengAnh(ten) : undefined,
      "aria-invalid": !!sai(nn),
      "aria-describedby": `ta-${idO(khoi, khoa)}`,
      onBlur: () => khiCham(khoa),
    };
    const caoTheoChu = "o-nhap field-sizing-content resize-y leading-normal";
    if (nhieu) return <ODong {...chung} rows={hang} className={caoTheoChu} ds={dong(nn)} khiDoi={ghi} />;
    const mot = { ...chung, maxLength: dai, value: String(gt(nn) ?? "") };
    return hang > 1 ? (
      <textarea {...mot} rows={hang} className={caoTheoChu} onChange={(e) => ghi(e.target.value)} />
    ) : (
      <input {...mot} type="text" className="o-nhap" onChange={(e) => ghi(e.target.value)} />
    );
  };
  const taO = (nn: "vi" | "en") => (dem ? `${gon(String(gt(nn) ?? "")).length}/${dai}` : nn === "vi" ? ta : undefined);
  const xemSo = (nn: "vi" | "en") => {
    const cau = khoan ? dong(nn).filter((x) => x.includes("{")) : [];
    const coLa = Object.values(canh.loi).some((x) => x.loai === "la-so");
    return khoan && cau.length > 0 && !coLa ? (
      <p className="text-[.95rem] text-phu">{chu.khachThay(cau.map((x) => dienSo(x, khoan, nn)).join(" "))}</p>
    ) : null;
  };

  const coViet = dong("vi").some((x) => x.trim());
  const chuaXem = coViet && chuaXemAnh(goc, dong("vi"), dong("en"));
  const loiAnh = sai("en");
  return (
    <Dong
      o={idO(khoi, `vi:${d}`)}
      ten={ten}
      loi={sai("vi") && canh.loi[`vi:${d}`]?.loai === "sai" ? (saiDang ?? sai("vi")) : sai("vi")}
      ta={taO("vi")}
      duoi={
        <>
          {xemSo("vi")}
          <TiengAnh can={chuaXem || !goc || !!loiAnh} chuaXem={chuaXem} dich={dong("vi").join("\n\n")}>
            {o("en")}
            <LoiO id={`ta-${idO(khoi, `en:${d}`)}`} ta={taO("en")}>
              {loiAnh}
            </LoiO>
            {xemSo("en")}
          </TiengAnh>
        </>
      }
    >
      {o("vi")}
    </Dong>
  );
}

const NUT_CHU =
  "inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 disabled:no-underline disabled:opacity-50";

/** Nút chữ trong biểu mẫu. ten: đủ nghĩa cho người dùng trình đọc màn hình. */
export function NutChu({ ten, children, ...con }: ComponentProps<"button"> & { ten: string }) {
  return (
    <button type="button" className={NUT_CHU} aria-label={chu.cho(String(children), ten)} {...con}>
      {children}
    </button>
  );
}

type NutDoiProps = {
  /** Tên danh sách, không trùng với danh sách khác trên trang. */
  nhom: string;
  i: number;
  so: number;
  ten: string;
  chu?: readonly [truoc: string, sau: string];
  khiDoi: (j: number) => void;
};
/** Hai nút dời một mục tới trước hay lui sau. Con trỏ đi theo mục vừa dời, để bấm phím liền mấy lần được. */
export function NutDoi({ nhom, i, so, ten, chu: [truoc, sau] = [chu.len, chu.xuong], khiDoi }: NutDoiProps) {
  const id = (j: number, huong: "truoc" | "sau") => `${nhom}-${j}-${huong}`;
  const doi = (j: number, huong: "truoc" | "sau") => {
    khiDoi(j);
    requestAnimationFrame(() => {
      const nut = [huong, huong === "sau" ? "truoc" : "sau"].map(
        (h) => document.getElementById(id(j, h as "truoc" | "sau")) as HTMLButtonElement | null,
      );
      nut.find((x) => x && !x.disabled)?.focus();
    });
  };
  return (
    <>
      <NutChu id={id(i, "truoc")} ten={ten} disabled={i === 0} onClick={() => doi(i - 1, "truoc")}>
        {truoc}
      </NutChu>
      <NutChu id={id(i, "sau")} ten={ten} disabled={i === so - 1} onClick={() => doi(i + 1, "sau")}>
        {sau}
      </NutChu>
    </>
  );
}

/** Nút bỏ, bấm hai lần mới bỏ thật. */
export function NutBo({
  ten,
  children,
  khiBo,
  vien,
}: {
  ten: string;
  children: string;
  khiBo: () => void;
  vien?: boolean;
}) {
  const [hoi, datHoi] = useState(false);
  return (
    <button
      type="button"
      className={vien ? "nut nut-vien justify-self-start" : NUT_CHU}
      aria-label={chu.cho(hoi ? chu.boThat : children, ten)}
      onClick={() => {
        if (hoi) khiBo();
        datHoi(!hoi);
      }}
      onBlur={() => datHoi(false)}
    >
      {hoi ? chu.boThat : children}
    </button>
  );
}

type DsConProps = {
  /** Đường tới danh sách, ví dụ cachBay. */
  d: string;
  ten: (i: number) => string;
  /** Mục mới thêm, ở từng ngôn ngữ. */
  mau: { vi: object; en: object };
  them: string;
  children: (duong: string, i: number) => ReactNode;
};

/** Danh sách con có thêm, bỏ, dời lên xuống. Hai ngôn ngữ luôn đổi cùng nhau. */
export function DsCon({ d, ten, mau, them, children }: DsConProps) {
  const canh = useCanh();
  const { khoi, muc, khiSua } = canh;
  const so = (docO(muc.vi, d) as unknown[] | undefined)?.length ?? 0;
  const sua = (viec: Parameters<typeof suaDs>[2]) => khiSua((m: Muc) => suaDs(m, d, viec));
  const loi = canh.hien(`vi:${d}`) && canh.loi[`vi:${d}`];
  return (
    <div id={`o-${idO(khoi, `vi:${d}`)}`} tabIndex={-1} className="grid gap-6 outline-offset-8">
      <ol className="grid gap-9 empty:hidden">
        {Array.from({ length: so }, (_, i) => (
          <li key={i} className="grid gap-5 border-t border-vien pt-4 first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-x-5">
              <h3 className="mr-auto font-b text-[1.1rem]">{ten(i)}</h3>
              <NutDoi
                nhom={idO(khoi, `vi:${d}`)}
                i={i}
                so={so}
                ten={ten(i)}
                khiDoi={(j) => sua((ds) => doiCho(ds, i, j))}
              />
              <NutBo ten={ten(i)} khiBo={() => sua((ds) => ds.filter((_, j) => j !== i))}>
                {chu.boMuc}
              </NutBo>
            </div>
            {children(`${d}.${i}`, i)}
          </li>
        ))}
      </ol>
      <LoiO id={`ta-${idO(khoi, `vi:${d}`)}`}>{loi ? cauLoiMuc(loi) : undefined}</LoiO>
      <button
        type="button"
        className="nut nut-vien justify-self-start"
        onClick={() => sua((ds, nn) => [...ds, mau[nn]])}
      >
        {them}
      </button>
    </div>
  );
}

type OCoProps = Omit<ComponentProps<"input">, "type"> & { children: ReactNode };
/** Ô đánh dấu có hay không. */
export const OCo = ({ children, ...con }: OCoProps) => (
  <label className="flex min-h-12 items-center gap-3">
    <input type="checkbox" className="size-6 flex-none accent-nut" {...con} />
    {children}
  </label>
);

/** Nhãn nhỏ ở hàng trong danh sách: mục mới, đã sửa hay còn sai. */
export function NhanSua({ s, muc, moi }: { s: Soan; muc: Muc; moi?: (so: number) => string }) {
  const loai = s.tinhTrang(muc);
  if (loai === "nguyen") return null;
  const so = s.soLoi(muc);
  return (
    <span className="text-[.95rem] font-semibold text-nhan">
      {loai === "moi" && moi ? moi(so) : so ? chu.conSai : chu.daSua}
    </span>
  );
}
