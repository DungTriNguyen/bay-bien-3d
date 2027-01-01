"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { duongAnhShop, timAnhKe } from "@/domain/anh-shop";
import {
  chuaDich,
  gopMon,
  gopNhom,
  maKeTiep,
  monTrong,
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
import type { MauNhua, ThongSoAnh } from "@/domain/mon";
import { MOI_TEP, TEP_GHI, vietJson, type TenTep } from "@/domain/quan-tri";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";
import { chuMon as chu, tenOMon } from "@/shared/config/chu-quan-tri-mon";
import { BanCu } from "./ban-cu";
import { bayGio, useDua } from "./dung-dua";
import { LoiGoi, taiTep, type BanTep } from "./goi";
import { Hinh, type AnhXem, type TimAnh } from "./hinh";
import { useKhoAnh } from "./kho-anh";
import { DangMo, Muc } from "./khung";
import { MonMoi } from "./mon-moi";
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

/** Các ô đang gõ dở của mọi món, khóa là <slug>/<ô>. Món chưa có trên web thì thêm dấu <slug>/moi. */
type Nhap = Record<string, string>;
const MOI = "moi";
const khoaO = (slug: string, o: OMon | typeof MOI) => `${slug}/${o}`;
const cuaMon = (slug: string) => (khoa: string) => khoa.startsWith(`${slug}/`);
const nhapCua = (nhap: Nhap, slug: string): Partial<GiaTriMon> =>
  Object.fromEntries(O_MON.flatMap((o) => (khoaO(slug, o) in nhap ? [[o, nhap[khoaO(slug, o)]]] : [])));

const moMon = (slug: string) => {
  location.hash = slug ? `#mon/${slug}` : "#mon";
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
  /** Chưa có trên web. */
  laMoi: boolean;
  goc: GiaTriMon;
  sua: Partial<GiaTriMon>;
  daSua: OMon[];
  moi: CapMon;
  loi: DsLoiMon;
  anh?: AnhXem;
};
const conSai = (m: MucMon) => Object.keys(m.loi).length > 0;

/** slug trống là danh sách món. */
export function MonQuanTri({ slug, khiHetHan }: { slug: string; khiHetHan: () => void }) {
  const [ban, datBan] = useState<Ban | null>(null);
  const [nhap, datNhap] = useState<Nhap>(() => docNho(KHOA_NHAP_MON));
  const [daCham, datDaCham] = useState<ReadonlySet<string>>(new Set());
  /** Ô sai cần đưa chủ shop tới sau khi bấm đưa lên. */
  const [toi, datToi] = useState<{ slug: string; o: OMon } | null>(null);
  const { trangThai, datTrangThai, hong, dua } = useDua(khiHetHan);
  const { ds: anhCho, them: themAnh, don: donAnh } = useKhoAnh();

  const tai = useCallback((commit?: string) => taiMon(commit).then(datBan, hong), [hong]);
  useEffect(() => void tai(), [tai]);
  useEffect(() => ghiNho(KHOA_NHAP_MON, nhap), [nhap]);

  // Ảnh đã lên web thì thôi giữ trong máy. Web đang dựng bản mới thì còn giữ, vì ảnh chưa xem được ở trên đó.
  const daDon = useRef(false);
  const coThe = !!ban && !!anhCho && trangThai.loai !== "cho";
  useEffect(() => {
    if (!coThe || daDon.current) return;
    daDon.current = true;
    const chu = Object.values(nhap).join(" ");
    donAnh((tep) => chu.includes(`"${tep}"`));
  }, [coThe, nhap, donAnh]);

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
  const timAnh: TimAnh = (tep) => {
    const cho = anhCho?.[tep];
    const thongSo = cho?.thongSo ?? anh[tep];
    return thongSo && { tep, thongSo, url: cho?.url };
  };
  /** Kho ảnh trong máy chưa đọc xong thì coi như còn đủ, để không báo sai trong chốc lát. */
  const conAnh = (tep: string) => !anhCho || tep in anh || tep in anhCho;
  const ghep = (cu: CapMon, laMoi: boolean, homNay: string): MucMon => {
    const goc = thanhGiaTriMon(cu);
    const sua = nhapCua(nhap, cu.mon.slug);
    const daSua = oDaSuaMon(goc, sua);
    const moi = gopMon(cu, sua, (mauMoi) => timAnhKe(anh, cu.mon.slug, mauMoi), homNay);
    const loi = daSua.length || laMoi ? xetMon(moi, ke, conAnh) : {};
    return { cu, laMoi, goc, sua, daSua, moi, loi, anh: moi.mon.anh[0] && timAnh(moi.mon.anh[0].tep) };
  };
  /** chi: chỉ lấy những món đang soạn này, lúc đưa lên. Mã món chia theo thứ tự nên không bị nhảy số. */
  const ghepHet = (homNay?: string, chi?: readonly string[]): MucMon[] => {
    const co = mon.map((m) => ghep({ mon: m, en: monEn[m.slug]! }, false, homNay ?? m.capNhat));
    const dsMa = mon.map((m) => m.ma);
    const soan = Object.keys(nhap).flatMap((k) => {
      const [s = "", o] = k.split("/");
      if (o !== MOI || mon.some((m) => m.slug === s) || (chi && !chi.includes(s))) return [];
      const ma = maKeTiep(dsMa);
      dsMa.push(ma);
      return [ghep(monTrong(s, ma, homNay ?? ""), true, homNay ?? "")];
    });
    return [...co, ...soan];
  };
  const ds = ghepHet();
  const dangSoan = ds.filter((m) => m.laMoi);
  const dangMo = slug ? ds.find((m) => m.cu.mon.slug === slug) : undefined;
  /** Món đang soạn mà chưa xong thì để lại, không chặn các món khác, trừ khi chủ shop đang mở chính món đó. */
  const seGui = (m: MucMon) => (m.laMoi ? !conSai(m) || m.cu.mon.slug === slug : m.daSua.length > 0);
  const gom = ds.filter(seGui);

  const ghiO = (o: OMon, x: string | ((cu: string) => string)) => {
    const khoa = khoaO(slug, o);
    const goc = dangMo?.goc[o] ?? "";
    datNhap((cu) => ({ ...cu, [khoa]: typeof x === "string" ? x : x(cu[khoa] ?? goc) }));
    datTrangThai((cu) => (cu.loai === "cho" ? cu : { loai: "yen" }));
  };
  const boNhap = (ds: readonly string[]) =>
    datNhap((cu) => Object.fromEntries(Object.entries(cu).filter(([k]) => !ds.some((s) => cuaMon(s)(k)))));
  const slugDangDung = (s: string) =>
    ds.some((m) => m.cu.mon.slug === s) || mon.some((m) => m.slugCu?.includes(s) ?? false);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    if (!gom.length) return;
    const sai = gom.filter(conSai);
    if (sai.length) {
      datDaCham(new Set(sai.flatMap((m) => O_MON.map((o) => khoaO(m.cu.mon.slug, o)))));
      datTrangThai({ loai: "con-sai" });
      const dau = sai.find((m) => m.cu.mon.slug === slug) ?? sai[0]!;
      moMon(dau.cu.mon.slug);
      datToi({ slug: dau.cu.mon.slug, o: O_MON.find((o) => dau.loi[o])! });
      return;
    }
    const homNay = ngayVn(bayGio());
    const moi = ghepHet(
      homNay,
      gom.map((m) => m.cu.mon.slug),
    ).map((m) => m.moi);
    const monMoi = moi.map((m) => m.mon);
    const dungAnh = new Set(monMoi.flatMap((m) => [...m.anh, ...Object.values(m.ke ?? {})].map((a) => a.tep)));
    const anhMoi = Object.entries(anhCho ?? {}).filter(([t]) => dungAnh.has(t) && !(t in anh));
    const noiDung: NoiDung = {
      ...ban.noiDung,
      mon: monMoi,
      monEn: Object.fromEntries(moi.map((m) => [m.mon.slug, m.en])),
      dip: gopNhom(dip, monMoi),
      anh: { ...anh, ...Object.fromEntries(anhMoi.map(([t, a]) => [t, a.thongSo])) },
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
    const ma = await dua({
      tep,
      ma: ban.ma,
      anh: Object.fromEntries(anhMoi.map(([t, a]) => [duongAnhShop(t, a.thongSo.ma), a.blob])),
      loiGhi: [chu.loiGhi, gom.map(tomTat).join("; ")],
      taiLai: tai,
    });
    if (!ma) return;
    // Chỉ bỏ những ô vừa gửi. Ô nào gõ thêm trong lúc đợi và món còn đang soạn thì giữ.
    const daGui = (k: string) => gom.some((m) => cuaMon(m.cu.mon.slug)(k));
    datNhap((cu) => Object.fromEntries(Object.entries(cu).filter(([k, x]) => x !== nhap[k] || !daGui(k))));
    datBan({ ...ban, noiDung });
    await tai(ma);
  };

  const chuaXemAnh = gom
    .filter((m) => !m.laMoi)
    .map((m) => ({ ten: m.cu.mon.ten, o: chuaDich(m.daSua) }))
    .filter((x) => x.o.length)
    .map((x) => {
      const o = x.o.map(tenOMon).join(", ");
      // Dòng trên đã có tên món, sửa một món thì khỏi nhắc lại.
      return gom.length > 1 ? `${x.ten} (${o})` : o;
    });
  const deLai = dangSoan.filter((m) => !seGui(m)).map((m) => m.moi.mon.ten);
  const nhac = [
    chuaXemAnh.length ? chu.tiengAnh.nhac(chuaXemAnh.join(", ")) : "",
    deLai.length ? chu.moi.nhac(deLai.join(", ")) : "",
  ].filter(Boolean);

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
          timAnh={timAnh}
          khiThemAnh={themAnh}
          khiHetHan={khiHetHan}
          khiBoMoi={() => {
            boNhap([slug]);
            moMon("");
          }}
        />
      ) : (
        <>
          <h1>{chu.de}</h1>
          <p className="mt-4 max-w-[56ch] text-[1.1rem]">{slug ? chu.khongCo : chu.ta}</p>
          <MonMoi
            daDung={slugDangDung}
            khiTao={(s, ten) => {
              datNhap((cu) => ({ ...cu, [khoaO(s, MOI)]: "1", [khoaO(s, "ten")]: ten }));
              moMon(s);
            }}
          />
          {dangSoan.length > 0 && <DanhSach de={chu.moi.de} ds={dangSoan} />}
          {(["nhan-dat", "sap-co"] as const).map((t) => (
            <DanhSach key={t} de={chu.trangThai[t]} ds={ds.filter((m) => !m.laMoi && m.moi.mon.trangThai === t)} />
          ))}
          <Muc de={chuQuanTri.banCu.de} ta={chuQuanTri.banCu.taMon}>
            <BanCu
              key={TEP_GHI.mon.map((t) => ban.ma[t]).join(" ")}
              tep={TEP_GHI.mon}
              khiHong={hong}
              khiLay={(cu) => {
                const moi = nhapTuBanCu(ds, cu);
                const soan = (k: string) => dangSoan.some((m) => cuaMon(m.cu.mon.slug)(k));
                datNhap((x) => ({ ...Object.fromEntries(Object.entries(x).filter(([k]) => soan(k))), ...moi }));
                datTrangThai({ loai: "yen" });
                return Object.keys(moi).length > 0;
              }}
            />
          </Muc>
        </>
      )}
      <ThanhDua
        daSua={gom.map(tomTat)}
        nhac={nhac.join(" ") || undefined}
        trangThai={trangThai}
        khiBo={() => {
          boNhap(gom.map((m) => m.cu.mon.slug));
          if (dangMo?.laMoi) moMon("");
          datDaCham(new Set());
          datTrangThai({ loai: "yen" });
        }}
        khiXong={datTrangThai}
      />
    </form>
  );
}

const tomTat = (m: MucMon) =>
  m.laMoi ? `${m.moi.mon.ten} (${chu.monMoi})` : `${m.cu.mon.ten} (${m.daSua.map(tenOMon).join(", ")})`;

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
        {ds.map(({ cu, laMoi, moi, daSua, loi, anh }) => (
          <li key={cu.mon.slug} id={`mon-${cu.mon.slug}`} className="border-t border-vien">
            <a href={`#mon/${cu.mon.slug}`} className="flex items-center gap-4 py-3">
              <Hinh anh={anh} sizes="80px" className="size-20 flex-none rounded-[6px] object-cover" />
              <span className="grid min-w-0 flex-auto gap-0.5">
                <span className="text-[1.1rem] font-semibold">{moi.mon.ten}</span>
                {moi.mon.gia > 0 && <span className="text-phu">{hienGia({ giaTu: false, ...moi.mon }, "vi")}</span>}
                {(laMoi || daSua.length > 0) && (
                  <span className="text-[.95rem] font-semibold text-nhan">
                    {laMoi ? chu.moi.con(Object.keys(loi).length) : Object.keys(loi).length ? chu.conSai : chu.daSua}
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
