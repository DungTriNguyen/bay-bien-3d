"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ghiGia, hienGia } from "@/domain/gia";
import * as K from "@/domain/ke";
import type { MonTu } from "@/domain/ke-bay-san";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinKe, tongKe } from "@/domain/tin-ke";
import { TIN_MO } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import type { ChuKe } from "@/shared/config/chu-ke";
import { dien, giuaCau } from "@/shared/lib/dien-chu";
import { useManHinh } from "@/shared/lib/dung-trinh-duyet";
import { useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { BangDuoi } from "./bang-duoi";
import { useKeo } from "./dung-keo";
import { AnhKe, ChuKeTo, coAnh, KhungKe, kieuMon } from "./hinh-ke";
import { Khay } from "./khay";
import { choCacMon, KHUNG, MAN_RONG, sangTang, tangChat, viTri, type ChoMon } from "./khung";
import { daDoiBaoGio, khoViec, nhoDaDoi, taoKhoKe, useKe, type CauBao } from "./kho";
import { useThanhDay } from "./thanh-day-ke";
import { TheMon } from "./the-mon";
import { ThongBao } from "./thong-bao";

type Props = {
  mon: MonTu[];
  macDinh: K.Ke;
  chu: Pick<ChuKe, "ke" | "the">;
  /** Số món của cả shop, ghi ở ô cuối khay. */
  soMon: number;
  /** Địa chỉ phần kệ bày sẵn và phần thước đo trong cùng trang. */
  neo: { sanh: string; thuoc: string };
  /** Đoạn mã giữ kệ, máy chủ vẽ sẵn. */
  giu?: ReactNode;
};

/** Từ món thứ mấy thì hàng tổng ghi thêm mức tối đa. */
const GAN_DAY = 16;
const ROI = { duration: 190, easing: "cubic-bezier(.55, 0, .85, .55)" };
const giamDong = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const chay = (el: HTMLElement, dx: number, dy: number, tre = 0) => {
  if (giamDong() || (Math.abs(dx) < 1 && Math.abs(dy) < 1)) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
    ...ROI,
    delay: tre,
    fill: "backwards",
  });
};

/** Chỗ con trỏ bàn phím phải tới sau khi kệ vẽ lại: một món, hoặc khay. */
type ConTro = { id: number } | "khay";

export function KeTuXep({ mon, macDinh, chu, soMon, neo, giu }: Props) {
  const nn = useNn();
  const c = chu.ke;
  const tu = useMemo(() => K.taoTu(mon), [mon]);
  const [kho] = useState(() => taoKhoKe(tu, macDinh));
  const tt = useKe(kho, macDinh);
  const { ke, dot, may } = tt;
  const cho = useMemo(() => choCacMon(ke, tu), [ke, tu]);
  const manRong = useManHinh(MAN_RONG);
  const kieu = manRong ? "rong" : "hep";
  const khungTinh = KHUNG[kieu];

  const [chon, datChon] = useState<{ dot: number; id: number; vao: boolean } | null>(null);
  const [noi, datNoi] = useState("");
  const khu = useRef<HTMLElement>(null);
  const khung = useRef<HTMLDivElement>(null);
  const khay = useRef<HTMLUListElement>(null);
  const hangTong = useRef<HTMLDivElement>(null);
  const nutHoanTac = useRef<HTMLButtonElement>(null);
  const conTro = useRef<ConTro | null>(null);
  const vuaTha = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const henNoi = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hienThanh = useThanhDay(hangTong, khung);

  const banCua = (m: K.MonKe) => mon.find((x) => x.ma === m.ma)!;
  const theo = (id: number) => khung.current?.querySelector<HTMLElement>(`[data-id="${id}"]`);
  const dangChon = chon && chon.dot === dot ? ke.mon.find((m) => m.id === chon.id) : undefined;
  const tong = tongKe(ke, mon);
  const tien = ghiGia(tong.gia, tong.giaTu, nn);
  const trong = !ke.mon.length;

  /* ---------- đọc thành lời và báo chật ---------- */

  /** Đợi khách dừng tay rồi mới đọc, không đọc từng bước phím. */
  const docCho = (moi: K.Ke, id: number) => {
    const v = viTri(moi, id);
    const m = moi.mon.find((x) => x.id === id);
    if (!v || !m) return;
    const cau = dien(c.daDoi, { ten: banCua(m).ten, tang: c.tang[v.tang]!, thu: v.thu, trong: v.trong });
    clearTimeout(henNoi.current);
    henNoi.current = setTimeout(() => datNoi(cau), 500);
  };
  const baoChat = (cu: K.Ke, moi: K.Ke): CauBao | null => {
    const [truoc, sau] = [tangChat(cu, tu, kieu), tangChat(moi, tu, kieu)];
    const them = sau.find((t) => !truoc.includes(t));
    if (them === undefined) return null;
    if (sau.length > 1) return { chu: c.chatCa };
    return { chu: dien(them ? c.chat : c.chatDuoi, { tang: c.tang[them]!, kia: c.tang[1 - them]! }) };
  };

  /* ---------- thao tác ---------- */

  const doi = (id: number, lam: (ke: K.Ke) => K.Ke) => {
    if (document.activeElement === theo(id)) conTro.current = { id };
    const moi = kho.sua(lam, { theoMon: true, bao: baoChat });
    if (!moi) {
      conTro.current = null;
      return;
    }
    docCho(moi, id);
    nhoDaDoi();
    khu.current?.setAttribute("data-quen", "");
  };
  const nhich = (id: number, buoc: number) => doi(id, (k) => K.nhich(k, id, buoc, tu, khungTinh));
  const doiTang = (id: number, tang: K.Tang) =>
    doi(id, (k) => {
      const m = k.mon.find((x) => x.id === id);
      return !m || m.tang === tang ? k : K.doiCho(k, id, tang, sangTang(m.x, tang, kieu), tu, khungTinh);
    });
  const mo = (id: number, vao: boolean) => datChon({ dot, id, vao });
  const dong = () => {
    if (chon && khu.current?.querySelector(".the-ke")?.contains(document.activeElement))
      theo(chon.id)?.focus({ preventScroll: true });
    datChon(null);
  };
  const cat = (id: number) => {
    const m = ke.mon.find((x) => x.id === id);
    if (!m) return;
    const i = ke.mon.indexOf(m);
    const ben = ke.mon[i + 1] ?? ke.mon[i - 1];
    conTro.current = ben ? { id: ben.id } : "khay";
    datChon(null);
    kho.sua((k) => K.boMon(k, id), {
      theoMon: true,
      bao: () => ({ chu: dien(c.daCat, { ten: giuaCau(banCua(m).ten) }), hoanTac: true }),
    });
  };
  const them = (moi: { ma: string; mau: string; khac?: string }) => {
    const ban = mon.find((x) => x.ma === moi.ma);
    if (!ban) return;
    datChon(null);
    const co = kho.sua((k) => K.themMon(k, moi, tu, khungTinh), {
      bao: (cu, sau) => {
        const m = sau.mon.find((x) => !cu.mon.some((y) => y.id === x.id))!;
        const cau = dien(c.daThem, { ten: giuaCau(ban.ten), tang: c.tang[m.tang]! });
        const chat = baoChat(cu, sau);
        const dem = dien(c.demMon, { so: sau.mon.length });
        return chat ? { chu: chat.chu, phu: `${cau} ${dem}` } : { chu: cau, phu: dem };
      },
    });
    if (!co) kho.bao(dien(c.day, { toiDa: K.MON_TOI_DA }));
  };
  const hoanTac = () => {
    datChon(null);
    if (kho.hoanTac(c.daHoanTac)) nutHoanTac.current?.focus({ preventScroll: true });
  };
  const nhanShop = () => moNhanTin(trong ? TIN_MO[nn].chung : soanTinKe(ke, mon, location.origin, nn));

  /* ---------- việc gửi từ trang khác hoặc từ thẻ kệ bày sẵn ---------- */

  const viec = useSyncExternalStore(khoViec.nghe, khoViec.doc, () => null);
  const lamViec = useRef<() => void>(undefined);
  useEffect(() => {
    lamViec.current = () => {
      const v = khoViec.doc();
      if (!v) return;
      khoViec.ghi(null);
      if (v.loai === "them") them(v);
      else {
        datChon(null);
        kho.sua((cu) => ({ ...v.ke, ten: v.giuTen ? cu.ten : v.ke.ten }), {
          thay: true,
          bao: () => ({ chu: v.chu, hoanTac: true }),
        });
      }
      khu.current?.focus({ preventScroll: true });
      scrollTo({ top: 0, behavior: giamDong() ? "auto" : "smooth" });
    };
  });
  useEffect(() => {
    if (viec && !may) lamViec.current?.();
  }, [viec, may]);

  /* ---------- kéo ---------- */

  useKeo(khung, {
    nhac: () => datChon(null),
    cham: mo,
    huy: (el, dx, dy) => chay(el, dx, dy),
    tha(id, dx, dy, el) {
      const o = khung.current!.getBoundingClientRect();
      const m = ke.mon.find((x) => x.id === id);
      const noi0 = cho.get(id)?.[kieu];
      if (!m || !noi0) return;
      const day = (t: 0 | 1) => khung.current!.querySelector<HTMLElement>(`[data-mat="${t}"]`)!.offsetTop;
      const y = day(m.tang) + dy;
      const tang = Math.abs(y - day(0)) <= Math.abs(y - day(1)) ? 0 : 1;
      const giua = ((noi0.x / 100) * o.width + dx) * (khungTinh.rong / o.width);
      vuaTha.current = { id, dx, dy };
      const cu = kho.lay();
      doi(id, (k) => K.doiCho(k, id, tang, giua, tu, khungTinh));
      // Thả đúng chỗ cũ thì kệ không đổi, món tự về chỗ.
      if (kho.lay() === cu) {
        vuaTha.current = null;
        chay(el, dx, dy);
      }
    },
  });

  /** Kệ vừa vẽ lại: cho món chạy từ chỗ cũ tới chỗ mới, và trả con trỏ bàn phím về đúng chỗ. */
  const cu = useRef<{ cho: Map<number, ChoMon>; ke: K.Ke; dot: number; kieu: string; may?: boolean }>(undefined);
  useLayoutEffect(() => {
    const truoc = cu.current;
    cu.current = { cho, ke, dot, kieu, may };
    const tha = vuaTha.current;
    vuaTha.current = null;
    const goc = khung.current;
    if (truoc && truoc.cho !== cho && truoc.kieu === kieu && !truoc.may && goc) {
      const pt = goc.clientWidth / 100;
      const day = (t: number) => goc.querySelector<HTMLElement>(`[data-mat="${t}"]`)!.offsetTop;
      const buoc = day(1) - day(0);
      ke.mon.forEach((m, i) => {
        const el = goc.querySelector<HTMLElement>(`[data-id="${m.id}"]`);
        if (!el) return;
        const x = truoc.dot === dot ? truoc.cho.get(m.id)?.[kieu] : undefined;
        if (!x) return chay(el, 0, -Math.min(90, buoc / 2), truoc.dot === dot ? 0 : i * 22);
        const tangCu = truoc.ke.mon.find((y) => y.id === m.id)!.tang;
        const keo = tha?.id === m.id ? tha : { dx: 0, dy: 0 };
        chay(el, (x.x - cho.get(m.id)![kieu].x) * pt + keo.dx, (tangCu - m.tang) * buoc + keo.dy);
      });
    }
    const toi = conTro.current;
    conTro.current = null;
    if (toi === "khay") khay.current?.querySelector("button")?.focus({ preventScroll: true });
    else if (toi) goc?.querySelector<HTMLElement>(`[data-id="${toi.id}"]`)?.focus({ preventScroll: true });
  }, [cho, ke, dot, kieu, may]);

  /* ---------- bàn phím ---------- */

  const phim = (e: KeyboardEvent) => {
    const id = Number((e.target as HTMLElement).closest<HTMLElement>("[data-id]")?.dataset.id);
    const m = ke.mon.find((x) => x.id === id);
    if (!m || e.altKey || e.ctrlKey || e.metaKey) return;
    const buoc = e.shiftKey ? 100 : 20;
    const lam: Record<string, () => void> = {
      ArrowLeft: () => nhich(id, -buoc),
      ArrowRight: () => nhich(id, buoc),
      ArrowUp: () => doiTang(id, 0),
      ArrowDown: () => doiTang(id, 1),
      Enter: () => mo(id, true),
      " ": () => mo(id, true),
      Delete: () => cat(id),
      Backspace: () => cat(id),
    };
    if (!lam[e.key]) return;
    e.preventDefault();
    lam[e.key]!();
  };

  const phimChung = useRef<(e: globalThis.KeyboardEvent) => void>(undefined);
  useEffect(() => {
    phimChung.current = (e) => {
      const dangGo = (e.target as Element).matches?.("input:not([type=radio], [type=range]), textarea");
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape" && chon) dong();
      if (e.key.toLowerCase() !== "z" || !(e.ctrlKey || e.metaKey) || e.shiftKey || dangGo) return;
      if (!kho.lay().truoc) return;
      e.preventDefault();
      hoanTac();
    };
  });
  useEffect(() => {
    const nghe = (e: globalThis.KeyboardEvent) => phimChung.current?.(e);
    addEventListener("keydown", nghe);
    return () => removeEventListener("keydown", nghe);
  }, []);
  useEffect(() => () => clearTimeout(henNoi.current), []);

  // Kệ đã lưu vừa hiện xong thì thôi giấu (xem MA_GIU_KE), và khách quen thì không nhắc cách kéo nữa.
  useLayoutEffect(() => {
    if (may) return;
    khu.current?.removeAttribute("data-cho");
    if (daDoiBaoGio()) khu.current?.setAttribute("data-quen", "");
  }, [may]);

  const tatBao = useCallback((so: number) => kho.tatBao(so), [kho]);

  const the = dangChon && (
    <TheMon
      key={`${dot}-${dangChon.id}`}
      m={dangChon}
      ban={banCua(dangChon)}
      chu={chu.the}
      vao={chon!.vao}
      ben={manRong ? benMon(cho.get(dangChon.id)!, dangChon.tang) : undefined}
      doiMau={(mau) => kho.sua((k) => suaMon(k, dangChon.id, { mau }), { theoMon: true, bao: baoChat })}
      doiKhac={(khac, dau) => kho.sua((k) => suaMon(k, dangChon.id, { khac }), { theoMon: true, nho: dau })}
      nhich={(b) => nhich(dangChon.id, b)}
      doiTang={() => doiTang(dangChon.id, dangChon.tang ? 0 : 1)}
      cat={() => cat(dangChon.id)}
      dong={dong}
    />
  );
  const dem = dien(ke.mon.length >= GAN_DAY ? c.tongGanDay : c.tong, { so: ke.mon.length, toiDa: K.MON_TOI_DA });

  return (
    <>
      <section
        ref={khu}
        className="ke-khu ke-dau"
        data-tuong={ke.tuong}
        data-mo-the={dangChon ? "" : undefined}
        tabIndex={-1}
        aria-label={c.khuKe}
        suppressHydrationWarning
        onPointerDown={(e) => {
          if (chon && !(e.target as Element).closest("[data-id], .the-ke, .ke-bao")) dong();
        }}
      >
        {giu}
        <a href="#sau-ke" className="nut-ke nut-ke-chinh ke-bo-qua">
          {c.boQua}
        </a>
        <KhungKe
          ref={khung}
          chu={<ChuKeTo cap="h1" dong={[c.dong1, ke.ten ? dien(c.dong2Ten, { ten: ke.ten }) : c.dong2]} />}
        >
          <p id="ke-huong-dan" className="sr-only">
            {c.huongDan}
          </p>
          <ul className="ke-ds" aria-describedby="ke-huong-dan" aria-label={c.khuKe} onKeyDown={phim}>
            {ke.mon.map((m) => {
              const ban = banCua(m);
              const v = viTri(ke, m.id)!;
              const o = cho.get(m.id)!;
              const gia = hienGia(ban, nn);
              // Trước khi mã chạy thì đây là link thật tới trang món. Chạy rồi thì bỏ href, thành nút, để giữ lâu
              // trên điện thoại không bật menu của link.
              const nut = may
                ? { href: duongTheo(nn, `/mon/${ban.slug}`), "aria-label": `${ban.ten}, ${gia}` }
                : {
                    role: "button",
                    tabIndex: 0,
                    "aria-expanded": dangChon?.id === m.id,
                    "aria-label": dien(c.monTa, {
                      ten: ban.ten,
                      gia,
                      tang: c.tang[v.tang]!,
                      thu: v.thu,
                      trong: v.trong,
                    }),
                  };
              return (
                <li key={`${dot}-${m.id}`} className="mon-ke" data-tang={m.tang} style={kieuMon(o)}>
                  <a className="mon-ke-than" data-id={m.id} data-chon={dangChon?.id === m.id || undefined} {...nut}>
                    <AnhKe mau={ban.mau.find((x) => x.id === m.mau)!} sizes={coAnh(o)} />
                  </a>
                </li>
              );
            })}
          </ul>
          {trong && (
            <div className="ke-trong">
              <p>{c.trong}</p>
              <a href={neo.sanh} className="nut-ke">
                {c.layKe}
              </a>
            </div>
          )}
          {manRong && the}
          <ThongBao bao={tt.bao} chu={c} hoanTac={hoanTac} tat={tatBao} />
        </KhungKe>

        <div className="ke-bang">
          <p className="ke-ghi">
            <span>{c.ghiChu}</span> <span className="ke-ghi-them">{c.ghiChuCm} </span>
            <a href={neo.thuoc} className="ke-ghi-them">
              {c.dungTiLe}
            </a>
            <span className="ke-goi-y" data-may="chuot">
              {c.goiYChuot}
            </span>
          </p>
          {!manRong && the}
          {(manRong || !dangChon) && (
            <Khay
              ref={khay}
              mon={mon}
              ke={ke}
              chu={c}
              soMon={soMon}
              them={(m) => them({ ma: m.ma, mau: m.mau[0]!.id })}
            />
          )}
          <div ref={hangTong} className="ke-tong" hidden={!manRong && Boolean(dangChon)}>
            <p>
              {trong ? (
                <b>{c.chuaCo}</b>
              ) : (
                <>
                  {dem}, <b>{tien}</b>
                  <small>{c.chuaPhi}</small>
                </>
              )}
            </p>
            <button type="button" className="nut-ke nut-ke-chinh" onClick={nhanShop}>
              {trong ? c.hoiShop : c.nhanCaKe}
            </button>
          </div>
          <BangDuoi
            ke={ke}
            chu={c}
            coTruoc={Boolean(tt.truoc)}
            chanLuu={tt.chanLuu}
            nutHoanTac={nutHoanTac}
            doiTuong={(tuong) => kho.sua((k) => ({ ...k, tuong }), { nho: false })}
            doiTen={(ten) => kho.sua((k) => (k.ten === ten ? k : { ...k, ten }), { nho: false })}
            danDeu={() => kho.sua((k) => K.danDeu(k, tu, khungTinh), { bao: () => ({ chu: c.daDan }) })}
            don={() => {
              datChon(null);
              kho.sua((k) => ({ ...k, mon: [] }), {
                bao: (truoc) => ({ chu: dien(c.daDon, { so: truoc.mon.length }), hoanTac: true }),
              });
            }}
            hoanTac={hoanTac}
            bao={(cau) => kho.bao(cau)}
          />
          <p className="ke-nho ke-truoc">{c.truocKhiNhan}</p>
          <p className="ke-goi-y" data-may="cham">
            {c.goiYCham}
          </p>
          <p className="ke-nho ke-ghi-duoi">
            {c.ghiChuCm} <a href={neo.thuoc}>{c.dungTiLe}</a>
          </p>
          {tt.ngungBan > 0 && <p className="ke-nho">{dien(c.ngungBan, { so: tt.ngungBan })}</p>}
        </div>
        <p className="sr-only" role="status">
          {noi}
        </p>
        <div id="sau-ke" tabIndex={-1} />
      </section>
      <div className="thanh-day" data-hien={hienThanh} inert={!hienThanh}>
        {trong ? (
          <LienKet href="/mon" className="nut nut-vien flex-1">
            {c.xemCacMon}
          </LienKet>
        ) : (
          <p className="min-w-0 flex-1 leading-snug font-semibold tabular-nums">
            {dem}, {tien}
          </p>
        )}
        <button type="button" className="nut nut-chinh" onClick={nhanShop}>
          {trong ? c.hoiShop : c.nhanCaKe}
        </button>
      </div>
    </>
  );
}

const suaMon = (k: K.Ke, id: number, moi: Partial<Pick<K.MonKe, "mau" | "khac">>): K.Ke => ({
  ...k,
  mon: k.mon.map((m) => (m.id === id ? { ...m, ...moi } : m)),
});

/** Thẻ nổi bên nào còn rộng hơn. x là khoảng từ mép khung tới mép món, phần trăm bề ngang. */
function benMon({ rong: o }: ChoMon, tang: K.Tang) {
  return o.x > 50
    ? { ngang: "trai" as const, x: 100 - (o.x - o.rong / 2), tang }
    : { ngang: "phai" as const, x: o.x + o.rong / 2, tang };
}
