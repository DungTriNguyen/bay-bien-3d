"use client";

import { useCallback, useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import {
  chuanGiaTri,
  docGiaTri,
  oDaSua,
  thanhGiaTri,
  TRUONG,
  type GiaTri,
  type NoiDungShop,
  type Truong,
} from "@/domain/bieu-mau-shop";
import { KENH } from "@/domain/kenh";
import { ngayVn } from "@/domain/lich";
import { vietJson } from "@/domain/quan-tri";
import { chuQuanTri, type LoiDua } from "@/shared/config/chu-quan-tri";
import { BanCu } from "./ban-cu";
import { duaLen, loaiLoi, taiShop, type BanShop } from "./goi";
import { docNho, ghiNho, KHOA_NHAP, KHOA_VUA_DUA } from "./nho";
import { ThanhDua, type TrangThai } from "./thanh-dua";

const chu = chuQuanTri.shop;
type Sua = Partial<GiaTri>;

/** Để ngoài thành phần vì React không cho gọi đồng hồ trong lúc vẽ. */
const bayGio = () => Date.now();

const docNhap = (): Sua =>
  Object.fromEntries(Object.entries(docNho(KHOA_NHAP)).filter(([t]) => (TRUONG as readonly string[]).includes(t)));

export function ThongTinShop({ khiHetHan }: { khiHetHan: () => void }) {
  const [ban, datBan] = useState<BanShop | null>(null);
  const [sua, datSua] = useState<Sua>(docNhap);
  /** Ô đã gõ xong hoặc đã bấm đưa lên thì mới báo sai, không báo khi đang gõ dở. */
  const [daCham, datDaCham] = useState<ReadonlySet<Truong>>(new Set());
  const [trangThai, datTrangThai] = useState<TrangThai>(() => {
    const { ma, luc } = docNho(KHOA_VUA_DUA);
    return ma ? { loai: "cho", ma, luc: Number(luc) } : { loai: "yen" };
  });

  const hong = useCallback(
    (e: unknown) => {
      const loai = loaiLoi(e);
      if (loai === "het-han") return khiHetHan();
      datTrangThai({ loai: "loi", loi: loai === "khong-co" ? "hong" : (loai satisfies LoiDua) });
    },
    [khiHetHan],
  );
  const tai = useCallback((commit?: string) => taiShop(commit).then(datBan, hong), [hong]);
  useEffect(() => void tai(), [tai]);
  useEffect(() => ghiNho(KHOA_NHAP, sua), [sua]);

  const nhap = (t: Truong, x: string) => {
    datSua((cu) => ({ ...cu, [t]: x }));
    datTrangThai((cu) => (cu.loai === "cho" ? cu : { loai: "yen" }));
  };
  const boSua = () => {
    datSua({});
    datDaCham(new Set());
  };

  if (!ban)
    return (
      <div className="grid min-h-[50svh] content-start justify-items-start gap-5 pb-24">
        <h1>{chu.de}</h1>
        {trangThai.loai === "loi" ? (
          <>
            <p role="alert">{chuQuanTri.dua.loi[trangThai.loi]}</p>
            <button
              type="button"
              className="nut nut-chinh"
              onClick={() => {
                datTrangThai({ loai: "yen" });
                void tai();
              }}
            >
              {chuQuanTri.thuLai}
            </button>
          </>
        ) : (
          <p role="status" className="text-phu">
            {chuQuanTri.dangMo}
          </p>
        )}
      </div>
    );

  const goc = thanhGiaTri(ban.noiDung);
  const gt: GiaTri = { ...goc, ...sua };
  const daSua = oDaSua(goc, sua);
  const thu = docGiaTri(gt, ban.noiDung.dieuKhoan, ban.noiDung.dieuKhoan.capNhat);
  const sai: ReadonlySet<Truong> = "loi" in thu ? thu.loi : new Set();
  const loi = (t: Truong) => (sai.has(t) && daCham.has(t) ? chuQuanTri.loiO[t] : undefined);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    if (!daSua.length) return;
    const luc = bayGio();
    const kq = docGiaTri(gt, ban.noiDung.dieuKhoan, ngayVn(luc));
    if ("loi" in kq) {
      datDaCham(new Set(TRUONG));
      datTrangThai({ loai: "con-sai" });
      document.getElementById(`o-${TRUONG.find((t) => sai.has(t))}`)?.focus();
      return;
    }
    const cu: NoiDungShop = ban.noiDung;
    const khac = (k: keyof NoiDungShop) => (vietJson(cu[k]) === vietJson(kq.noiDung[k]) ? {} : { [k]: kq.noiDung[k] });
    const tep = Object.fromEntries(
      Object.entries({ ...khac("shop"), ...khac("dieuKhoan") }).map(([k, x]) => [k, vietJson(x)]),
    );
    datTrangThai({ loai: "dang" });
    try {
      const ten = daSua.map((t) => chuQuanTri.o[t]).join(", ");
      const ma = await duaLen(tep, ban.ma, `${chuQuanTri.loiGhi}\n\n${ten}`);
      ghiNho(KHOA_VUA_DUA, { ma, luc: String(luc) });
      // Chỉ bỏ những ô vừa gửi, ô nào gõ thêm trong lúc đợi thì giữ.
      datSua((cu) => Object.fromEntries(Object.entries(cu).filter(([t, x]) => x !== sua[t as Truong])));
      datBan({ ...ban, noiDung: kq.noiDung });
      datTrangThai({ loai: "cho", ma, luc });
      // Lấy lại mã tệp mới để sửa tiếp được ngay, chờ mạng cũng không sao.
      await tai(ma);
    } catch (e) {
      if (loaiLoi(e) === "xung-dot") await tai();
      hong(e);
    }
  };

  const o = (t: Truong) => ({
    id: `o-${t}`,
    name: t,
    value: gt[t],
    onChange: (e: { target: { value: string } }) => nhap(t, e.target.value),
    onBlur: () => datDaCham((cu) => new Set(cu).add(t)),
    "aria-invalid": !!loi(t),
    "aria-describedby": `ta-${t}`,
  });
  const so = (t: Truong) => ({
    ...o(t),
    type: "text",
    inputMode: "numeric" as const,
    maxLength: 3,
    autoComplete: "off",
  });
  const oSo = "o-nhap w-20 flex-none text-center";

  return (
    <form onSubmit={(e) => void gui(e)} noValidate>
      <h1>{chu.de}</h1>
      <p className="mt-4 max-w-[56ch] text-[1.1rem]">{chu.ta}</p>
      <p className="mt-5 max-w-[64ch] border-l-2 border-nhan pl-4">{chu.congKhai}</p>

      <Muc de={chu.kenh.de} ta={chu.kenh.ta}>
        {KENH.map((k) => {
          const link = chuanGiaTri(k, gt[k]);
          return (
            <Dong key={k} truong={k} loi={loi(k)} ta={link && !sai.has(k) ? undefined : chu.kenh.vd[k]}>
              <input
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                className="o-nhap"
                {...o(k)}
              />
              {link && !sai.has(k) && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 justify-self-start [overflow-wrap:anywhere] underline underline-offset-4"
                >
                  {`${chu.kenh.thu} ${link.replace("https://", "")}`}
                </a>
              )}
            </Dong>
          );
        })}
      </Muc>

      <Muc de={chu.nguoiBan.de} ta={chu.nguoiBan.ta}>
        <Dong truong="ten" loi={loi("ten")}>
          <input type="text" autoComplete="off" maxLength={120} className="o-nhap" {...o("ten")} />
        </Dong>
        <Dong truong="diaChi" loi={loi("diaChi")}>
          <textarea
            rows={2}
            autoComplete="off"
            maxLength={200}
            className="o-nhap resize-y leading-normal"
            {...o("diaChi")}
          />
        </Dong>
        <Dong truong="maSoThue" loi={loi("maSoThue")} ta={chu.nguoiBan.maSoThueTa}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={20}
            className="o-nhap sm:max-w-64"
            {...o("maSoThue")}
          />
        </Dong>
      </Muc>

      <Muc de={chu.camKet.de} ta={chu.camKet.ta}>
        {(["datCocPhanTram", "suaHinhLan", "baoLoiNgay"] as const).map((t) => (
          <Dong key={t} truong={t} loi={loi(t)}>
            <span className="flex items-center gap-3">
              <input className={oSo} {...so(t)} />
              {chu.donVi[t]}
            </span>
          </Dong>
        ))}
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[.95rem] font-semibold">{chu.camKet.giao}</legend>
          <span className="flex items-center gap-3">
            <input className={oSo} {...so("giaoTu")} aria-label={chuQuanTri.o.giaoTu} />
            {chu.camKet.den}
            <input className={oSo} {...so("giaoDen")} aria-label={chuQuanTri.o.giaoDen} aria-describedby="ta-giaoTu" />
            {chu.donVi.giaoDen}
          </span>
          <LoiO id="ta-giaoTu">{loi("giaoTu") ?? loi("giaoDen")}</LoiO>
        </fieldset>
        <div>
          <label className="flex min-h-12 items-center gap-3 font-semibold">
            <input
              {...o("daChot")}
              type="checkbox"
              value="1"
              checked={gt.daChot === "1"}
              onChange={(e) => nhap("daChot", e.target.checked ? "1" : "")}
              className="size-6 flex-none accent-nut"
            />
            {chuQuanTri.o.daChot}
          </label>
          <p id="ta-daChot" className="text-[.95rem] text-phu">
            {chu.camKet.daChotTa}
          </p>
        </div>
      </Muc>

      <Muc de={chuQuanTri.banCu.de} ta={chuQuanTri.banCu.ta}>
        <BanCu
          key={`${ban.ma.shop} ${ban.ma.dieuKhoan}`}
          dangDung={ban.noiDung}
          khiHong={hong}
          khiLay={(cu) => {
            const moi = thanhGiaTri(cu);
            const khac = Object.fromEntries(TRUONG.filter((t) => moi[t] !== goc[t]).map((t) => [t, moi[t]]));
            datSua(khac);
            datTrangThai({ loai: "yen" });
            return Object.keys(khac).length > 0;
          }}
        />
      </Muc>

      <ThanhDua daSua={daSua.map((t) => chuQuanTri.o[t])} trangThai={trangThai} khiBo={boSua} khiXong={datTrangThai} />
    </form>
  );
}

function Muc({ de, ta, children }: { de: string; ta: string; children: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="mt-12 grid gap-x-[5vw] gap-y-6 border-t border-vien pt-7 lg:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
    >
      <div>
        <h2 id={id} className="text-[clamp(1.75rem,2.7vw,2.5rem)]">
          {de}
        </h2>
        <p className="mt-3 max-w-[44ch] text-phu">{ta}</p>
      </div>
      <div className="grid max-w-[60ch] content-start gap-6">{children}</div>
    </section>
  );
}

type DongProps = { truong: Truong; loi?: string; ta?: string; children: ReactNode };

function Dong({ truong, loi, ta, children }: DongProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor={`o-${truong}`} className="text-[.95rem] font-semibold">
        {chuQuanTri.o[truong]}
      </label>
      {children}
      <LoiO id={`ta-${truong}`} ta={ta}>
        {loi}
      </LoiO>
    </div>
  );
}

/** Câu báo sai thay cho câu giải thích, để ô không bị đẩy xuống khi báo. */
const LoiO = ({ id, ta, children }: { id: string; ta?: string; children?: string }) => (
  <p id={id} className={`text-[.95rem] empty:hidden ${children ? "text-nhan" : "text-phu"}`}>
    {children ?? ta}
  </p>
);
