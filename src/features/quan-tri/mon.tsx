"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  chuaDich,
  gopMon,
  gopNhom,
  oDaSuaMon,
  O_MON,
  thanhGiaTriMon,
  xetMon,
  type CapMon,
  type DipTho,
  type DsLoiMon,
  type GiaTriMon,
  type KeTho,
  type MonDich,
  type MonTho,
  type OMon,
} from "@/domain/bieu-mau-mon";
import { hienGia } from "@/domain/gia";
import { kiemTep } from "@/domain/kho";
import { ngayVn } from "@/domain/lich";
import type { AnhDayDu, MauNhua, ThongSoAnh } from "@/domain/mon";
import { MOI_TEP, TEP_GHI, vietJson, type TenTep } from "@/domain/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { chuMon as chu, tenOMon } from "@/shared/config/chu-quan-tri-mon";
import { Anh } from "@/shared/ui/anh";
import { BanCu } from "./ban-cu";
import { bayGio, useDua } from "./dung-dua";
import { LoiGoi, taiTep, type BanTep } from "./goi";
import { DangMo, Muc } from "./khung";
import { docNho, ghiNho, KHOA_NHAP_MON } from "./nho";
import { SuaMon } from "./sua-mon";
import { ThanhDua } from "./thanh-dua";

/** Nội dung đã kiểm, nên đọc theo kiểu của từng tệp được. */
type NoiDung = Record<TenTep, unknown> & {
  mon: MonTho[];
  monEn: Record<string, MonDich>;
  dip: DipTho[];
  ke: KeTho[];
  mau: MauNhua[];
  anh: Record<string, ThongSoAnh>;
};
type Ban = { noiDung: NoiDung; ma: BanTep["ma"] };

/** Các ô đang gõ dở của mọi món, khóa là <slug>/<ô>. */
type Nhap = Record<string, string>;
const khoaO = (slug: string, o: OMon) => `${slug}/${o}`;
const nhapCua = (nhap: Nhap, slug: string): Partial<GiaTriMon> =>
  Object.fromEntries(O_MON.flatMap((o) => (khoaO(slug, o) in nhap ? [[o, nhap[khoaO(slug, o)]]] : [])));

const moMon = (slug: string) => {
  location.hash = `#mon/${slug}`;
};

const tepDung = (noiDung: Record<TenTep, unknown>): NoiDung => {
  try {
    kiemTep(noiDung);
  } catch {
    throw new LoiGoi("hong");
  }
  return noiDung as NoiDung;
};
const taiMon = async (commit?: string): Promise<Ban> => {
  const { noiDung, ma } = await taiTep(MOI_TEP, commit);
  return { noiDung: tepDung(noiDung), ma };
};

/** Mọi thứ cần để vẽ một món: bản đang trên web, phần đang sửa, bản sau khi ghép và các ô sai. */
export type MucMon = {
  cu: CapMon;
  goc: GiaTriMon;
  sua: Partial<GiaTriMon>;
  daSua: OMon[];
  moi: CapMon;
  loi: DsLoiMon;
  anh: AnhDayDu;
};

/** slug trống là danh sách món. */
export function MonQuanTri({ slug, khiHetHan }: { slug: string; khiHetHan: () => void }) {
  const [ban, datBan] = useState<Ban | null>(null);
  const [nhap, datNhap] = useState<Nhap>(() => docNho(KHOA_NHAP_MON));
  const [daCham, datDaCham] = useState<ReadonlySet<string>>(new Set());
  /** Ô sai cần đưa chủ shop tới sau khi bấm đưa lên. */
  const [toi, datToi] = useState<{ slug: string; o: OMon } | null>(null);
  const { trangThai, datTrangThai, hong, dua } = useDua(khiHetHan);

  const tai = useCallback((commit?: string) => taiMon(commit).then(datBan, hong), [hong]);
  useEffect(() => void tai(), [tai]);
  useEffect(() => ghiNho(KHOA_NHAP_MON, nhap), [nhap]);

  const monTruoc = useRef("");
  useEffect(() => {
    if (slug) scrollTo({ top: 0 });
    else document.getElementById(`mon-${monTruoc.current}`)?.scrollIntoView({ block: "center" });
    monTruoc.current = slug;
  }, [slug]);
  useEffect(() => {
    if (toi?.slug === slug) document.getElementById(`o-${toi.o}`)?.focus();
  }, [toi, slug]);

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

  const { mon, monEn, dip, ke, mau, anh } = ban.noiDung;
  const ghep = (m: MonTho, homNay: string): MucMon => {
    const cu = { mon: m, en: monEn[m.slug]! };
    const goc = thanhGiaTriMon(cu);
    const sua = nhapCua(nhap, m.slug);
    const daSua = oDaSuaMon(goc, sua);
    const moi = gopMon(cu, sua, (tep) => tep in anh, homNay);
    const bia = m.anh[0]!;
    return { cu, goc, sua, daSua, moi, loi: daSua.length ? xetMon(moi, ke) : {}, anh: { ...bia, ...anh[bia.tep]! } };
  };
  const ds = mon.map((m) => ghep(m, m.capNhat));
  const dangSua = ds.filter((m) => m.daSua.length);
  const dangMo = slug ? ds.find((m) => m.cu.mon.slug === slug) : undefined;

  const ghiO = (o: OMon, x: string) => {
    datNhap((cu) => ({ ...cu, [khoaO(slug, o)]: x }));
    datTrangThai((cu) => (cu.loai === "cho" ? cu : { loai: "yen" }));
  };

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    if (!dangSua.length) return;
    const sai = dangSua.filter((m) => Object.keys(m.loi).length);
    if (sai.length) {
      datDaCham(new Set(sai.flatMap((m) => O_MON.map((o) => khoaO(m.cu.mon.slug, o)))));
      datTrangThai({ loai: "con-sai" });
      const dau = sai.find((m) => m.cu.mon.slug === slug) ?? sai[0]!;
      moMon(dau.cu.mon.slug);
      datToi({ slug: dau.cu.mon.slug, o: O_MON.find((o) => dau.loi[o])! });
      return;
    }
    const homNay = ngayVn(bayGio());
    const moi = mon.map((m) => ghep(m, homNay).moi);
    const monMoi = moi.map((m) => m.mon);
    const noiDung: NoiDung = {
      ...ban.noiDung,
      mon: monMoi,
      monEn: Object.fromEntries(moi.map((m) => [m.mon.slug, m.en])),
      dip: gopNhom(dip, monMoi),
    };
    try {
      kiemTep(noiDung);
    } catch (loi) {
      datTrangThai({ loai: "vuong", tin: loi instanceof Error ? loi.message : "" });
      return;
    }
    const tep = Object.fromEntries(
      TEP_GHI.mon.flatMap((t) => {
        const viet = vietJson(noiDung[t]);
        return viet === vietJson(ban.noiDung[t]) ? [] : [[t, viet]];
      }),
    );
    const ma = await dua({ tep, ma: ban.ma, loiGhi: [chu.loiGhi, dangSua.map(tomTat).join("; ")], taiLai: tai });
    if (!ma) return;
    // Chỉ bỏ những ô vừa gửi, ô nào gõ thêm trong lúc đợi thì giữ.
    datNhap((cu) => Object.fromEntries(Object.entries(cu).filter(([k, x]) => x !== nhap[k])));
    datBan({ ...ban, noiDung });
    await tai(ma);
  };

  const nhac = dangSua
    .map((m) => ({ ten: m.cu.mon.ten, o: chuaDich(m.daSua) }))
    .filter((x) => x.o.length)
    .map((x) => {
      const o = x.o.map(tenOMon).join(", ");
      // Dòng trên đã có tên món, sửa một món thì khỏi nhắc lại.
      return dangSua.length > 1 ? `${x.ten} (${o})` : o;
    });

  return (
    <form onSubmit={(e) => void gui(e)} noValidate>
      {dangMo ? (
        <SuaMon
          key={slug}
          muc={dangMo}
          bangMau={mau}
          bangNhom={dip}
          daCham={(o) => daCham.has(khoaO(slug, o))}
          khiCham={(o) => datDaCham((cu) => new Set(cu).add(khoaO(slug, o)))}
          khiGo={ghiO}
        />
      ) : (
        <>
          <h1>{chu.de}</h1>
          <p className="mt-4 max-w-[56ch] text-[1.1rem]">{slug ? chu.khongCo : chu.ta}</p>
          {(["nhan-dat", "sap-co"] as const).map((t) => (
            <DanhSach key={t} de={chu.trangThai[t]} ds={ds.filter((m) => m.moi.mon.trangThai === t)} />
          ))}
          <Muc de={chuQuanTri.banCu.de} ta={chuQuanTri.banCu.taMon}>
            <BanCu
              key={TEP_GHI.mon.map((t) => ban.ma[t]).join(" ")}
              tep={TEP_GHI.mon}
              khiHong={hong}
              khiLay={(cu) => {
                const moi = nhapTuBanCu(ds, cu);
                datNhap(moi);
                datTrangThai({ loai: "yen" });
                return Object.keys(moi).length > 0;
              }}
            />
          </Muc>
        </>
      )}
      <ThanhDua
        daSua={dangSua.map(tomTat)}
        nhac={nhac.length ? chu.tiengAnh.nhac(nhac.join(", ")) : undefined}
        trangThai={trangThai}
        khiBo={() => {
          datNhap({});
          datDaCham(new Set());
          datTrangThai({ loai: "yen" });
        }}
        khiXong={datTrangThai}
      />
    </form>
  );
}

const tomTat = (m: MucMon) => `${m.cu.mon.ten} (${m.daSua.map(tenOMon).join(", ")})`;

/** Món nào cũng có ở cả hai bản thì lấy lại từng ô khác nhau. Món chỉ có ở một bản thì để yên. */
function nhapTuBanCu(ds: readonly MucMon[], cu: Partial<Record<TenTep, object>>): Nhap {
  const [monCu, enCu] = [cu.mon as MonTho[] | undefined, cu.monEn as Record<string, MonDich> | undefined];
  try {
    return Object.fromEntries(
      ds.flatMap(({ cu: { mon }, goc }) => {
        const m = monCu?.find((x) => x.slug === mon.slug);
        const en = enCu?.[mon.slug];
        if (!m || !en) return [];
        const gt = thanhGiaTriMon({ mon: m, en });
        return O_MON.filter((o) => gt[o] !== goc[o]).map((o) => [khoaO(mon.slug, o), gt[o]]);
      }),
    );
  } catch {
    throw new LoiGoi("hong");
  }
}

function DanhSach({ de, ds }: { de: string; ds: MucMon[] }) {
  return (
    <section className="mt-12 lg:mt-16">
      <h2 className="text-[clamp(1.75rem,2.7vw,2.5rem)]">{de}</h2>
      {!ds.length && <p className="mt-3 text-phu">{chu.trong}</p>}
      <ul className="mt-4 grid gap-x-[5vw] border-b border-vien lg:grid-cols-2">
        {ds.map(({ cu, moi, daSua, loi, anh }) => (
          <li key={cu.mon.slug} id={`mon-${cu.mon.slug}`} className="border-t border-vien">
            <a href={`#mon/${cu.mon.slug}`} className="flex items-center gap-4 py-3">
              <Anh anh={anh} sizes="80px" trangTri className="size-20 flex-none rounded-[6px] object-cover" />
              <span className="grid min-w-0 flex-auto gap-0.5">
                <span className="text-[1.1rem] font-semibold">{moi.mon.ten}</span>
                <span className="text-phu">{hienGia({ giaTu: false, ...moi.mon }, "vi")}</span>
                {daSua.length > 0 && (
                  <span className="text-[.95rem] font-semibold text-nhan">
                    {Object.keys(loi).length ? chu.conSai : chu.daSua}
                  </span>
                )}
              </span>
              <span className="flex-none text-[.95rem] text-phu">{cu.mon.ma}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
