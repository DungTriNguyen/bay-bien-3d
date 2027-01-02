"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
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
import { dieuKhoanSchema } from "@/domain/dieu-khoan";
import { KENH } from "@/domain/kenh";
import { ngayVn } from "@/domain/lich";
import { TEP_GHI, vietJson } from "@/domain/quan-tri";
import { shopSchema } from "@/domain/shop";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { BanCu } from "./ban-cu";
import { bayGio, useDua } from "./dung-dua";
import { LoiGoi, taiTep, type BanTep } from "./goi";
import { DangMo, Dong, LoiO, Muc } from "./khung";
import { docNho, ghiNho, KHOA_NHAP } from "./nho";
import { ThanhDua } from "./thanh-dua";

const chu = chuQuanTri.shop;
type Sua = Partial<GiaTri>;

type BanShop = { noiDung: NoiDungShop; ma: BanTep<keyof NoiDungShop>["ma"] };

function docNoiDung(x: Record<keyof NoiDungShop, unknown>): NoiDungShop {
  const [shop, dieuKhoan] = [shopSchema.safeParse(x.shop), dieuKhoanSchema.safeParse(x.dieuKhoan)];
  if (!shop.success || !dieuKhoan.success) throw new LoiGoi("hong");
  return { shop: shop.data, dieuKhoan: dieuKhoan.data };
}
const taiShop = async (commit?: string): Promise<BanShop> => {
  const { noiDung, ma } = await taiTep(TEP_GHI.shop, commit);
  return { noiDung: docNoiDung(noiDung), ma };
};

const docNhap = (): Sua =>
  Object.fromEntries(Object.entries(docNho(KHOA_NHAP)).filter(([t]) => (TRUONG as readonly string[]).includes(t)));

export function ThongTinShop({ khiHetHan }: { khiHetHan: () => void }) {
  const [ban, datBan] = useState<BanShop | null>(null);
  const [sua, datSua] = useState<Sua>(docNhap);
  /** Ô đã gõ xong hoặc đã bấm đưa lên thì mới báo sai, không báo khi đang gõ dở. */
  const [daCham, datDaCham] = useState<ReadonlySet<Truong>>(new Set());
  const { trangThai, datTrangThai, hong, dua } = useDua(khiHetHan);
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
      <DangMo
        de={chu.de}
        loi={trangThai.loai === "loi" ? chuQuanTri.dua.loi[trangThai.loi] : undefined}
        thuLai={() => {
          datTrangThai({ loai: "yen" });
          void tai();
        }}
      />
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
    const kq = docGiaTri(gt, ban.noiDung.dieuKhoan, ngayVn(bayGio()));
    if ("loi" in kq) {
      datDaCham(new Set(TRUONG));
      datTrangThai({ loai: "con-sai" });
      document.getElementById(`o-${TRUONG.find((t) => sai.has(t))}`)?.focus();
      return;
    }
    const khac = (k: keyof NoiDungShop) =>
      vietJson(ban.noiDung[k]) === vietJson(kq.noiDung[k]) ? {} : { [k]: vietJson(kq.noiDung[k]) };
    const ma = await dua({
      tep: { ...khac("shop"), ...khac("dieuKhoan") },
      ma: ban.ma,
      loiGhi: [chuQuanTri.loiGhi, daSua.map((t) => chuQuanTri.o[t]).join(", ")],
      taiLai: tai,
    });
    if (!ma) return;
    // Chỉ bỏ những ô vừa gửi, ô nào gõ thêm trong lúc đợi thì giữ.
    datSua((cu) => Object.fromEntries(Object.entries(cu).filter(([t, x]) => x !== sua[t as Truong])));
    datBan({ ...ban, noiDung: kq.noiDung });
    // Lấy lại mã tệp mới để sửa tiếp được ngay, chờ mạng cũng không sao.
    await tai(ma);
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
            <Dong
              key={k}
              o={k}
              ten={chuQuanTri.o[k]}
              loi={loi(k)}
              ta={link && !sai.has(k) ? undefined : chu.kenh.vd[k]}
            >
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
        <Dong o="ten" ten={chuQuanTri.o.ten} loi={loi("ten")}>
          <input type="text" autoComplete="off" maxLength={120} className="o-nhap" {...o("ten")} />
        </Dong>
        <Dong o="diaChi" ten={chuQuanTri.o.diaChi} loi={loi("diaChi")}>
          <textarea
            rows={2}
            autoComplete="off"
            maxLength={200}
            className="o-nhap resize-y leading-normal"
            {...o("diaChi")}
          />
        </Dong>
        <Dong o="maSoThue" ten={chuQuanTri.o.maSoThue} loi={loi("maSoThue")} ta={chu.nguoiBan.maSoThueTa}>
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
          <Dong key={t} o={t} ten={chuQuanTri.o[t]} loi={loi(t)}>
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
          tep={TEP_GHI.shop}
          khiHong={hong}
          khiLay={(cu) => {
            // Lúc đó chưa có tệp hay mục nào thì lấy theo bản đang dùng.
            const moi = thanhGiaTri(
              docNoiDung({
                shop: { ...ban.noiDung.shop, ...cu.shop },
                dieuKhoan: { ...ban.noiDung.dieuKhoan, ...cu.dieuKhoan },
              }),
            );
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
