import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { z } from "zod";
import {
  conChuaXem,
  docMuc,
  ghiMuc,
  giong,
  gonMuc,
  gopNhap,
  oDoi,
  soDoi,
  type DsLoiMuc,
  type Muc,
  type NhapMuc,
  type Tho,
} from "@/domain/bieu-mau-muc";
import { kiemTep } from "@/domain/kho";
import { ngayVn } from "@/domain/lich";
import { TEP_GHI, vietJson, type TenTep } from "@/domain/quan-tri";
import { chuMon } from "@/shared/config/chu-quan-tri-mon";
import { chuMuc } from "@/shared/config/chu-quan-tri-noi-dung";
import { bayGio, useDua } from "./dung-dua";
import { LoiGoi } from "./goi";
import { docNhapMuc, ghiNhapMuc, KHOA_NHAP_MUC } from "./nho";
import { taiHet, type Ban } from "./noi-dung";

/** Một phần là danh sách mục, chữ của hai ngôn ngữ nằm ở hai tệp. Khai ngoài thành phần để không đổi giữa các lần vẽ. */
export type PhanSoan = {
  phan: keyof typeof KHOA_NHAP_MUC;
  /** Trường dùng để tìm bản tiếng Anh. */
  khoa: string;
  schema: z.ZodType;
  xet: (m: Muc, ds: readonly Muc[], ban: Ban) => DsLoiMuc;
  /** Chỉnh cả danh sách ngay trước khi ghi. */
  ghi?: (ds: readonly Muc[], nay: readonly Muc[]) => Muc[];
  /** Mục có trường capNhat, đổi nội dung thì ghi ngày mới. */
  coNgay: boolean;
  /** Mỗi mục một trang riêng, nên mục mới chưa xong thì để lại chứ không chặn các mục khác. */
  trangRieng: boolean;
  ten: (m: Muc) => string;
  /** Tên các trường, để ghi vào câu tóm tắt và lịch sử. */
  tenO: Record<string, string>;
  loiGhi: string;
};

/** Ô của một mục trên trang. khoa: <ngôn ngữ>:<đường>, như trong DsLoiMuc. */
export const idO = (khoi: string, khoa: string): string => `${khoi}-${khoa.replace(":", "-")}`;
const khoiCua = (i: number) => `m${i}`;

/** Tìm ô đang sai để đặt con trỏ. Lỗi của một dòng thì về ô chứa dòng đó. */
function timO(khoi: string, khoa: string): HTMLElement | null {
  for (let d = khoa; ; d = d.slice(0, d.lastIndexOf("."))) {
    const o = document.getElementById(`o-${idO(khoi, d)}`);
    if (o || !d.includes(".")) return o;
  }
}

const docBan = (p: PhanSoan, noiDung: Partial<Record<TenTep, unknown>>): Muc[] => {
  const [vi, en] = TEP_GHI[p.phan];
  const ds = docMuc(noiDung[vi] as Tho[], noiDung[en] as Record<string, Tho>, p.khoa);
  // Kệ xếp theo thuTu. Phần khác không có trường này nên giữ thứ tự trong tệp.
  return ds.sort((a, b) => Number(a.vi.thuTu ?? 0) - Number(b.vi.thuTu ?? 0));
};

/** Phần chung của ba màn: tải, nhớ phần đang sửa, kiểm, đưa lên. mo: mục đang mở, khiMo: chuyển sang mục khác. */
export function useSoan(p: PhanSoan, khiHetHan: () => void, mo = "", khiMo?: (id: string) => void) {
  const [ban, datBan] = useState<Ban | null>(null);
  const [nhap, datNhap] = useState<NhapMuc | null>(() => docNhapMuc(KHOA_NHAP_MUC[p.phan]));
  const [daCham, datDaCham] = useState<ReadonlySet<string>>(new Set());
  const [hienHet, datHienHet] = useState(false);
  const [toi, datToi] = useState<{ id: string; khoa: string } | null>(null);
  const { trangThai, datTrangThai, hong, dua } = useDua(khiHetHan);

  const tai = useCallback((commit?: string) => taiHet(commit).then(datBan, hong), [hong]);
  useEffect(() => void tai(), [tai]);
  useEffect(() => ghiNhapMuc(KHOA_NHAP_MUC[p.phan], nhap), [p.phan, nhap]);

  const nay = useMemo(() => (ban ? docBan(p, ban.noiDung) : []), [p, ban]);
  const ds = useMemo(() => gopNhap(nay, nhap), [nay, nhap]);
  const doi = useMemo(() => soDoi(nay, ds), [nay, ds]);
  const dsLoi = useMemo(
    () => new Map(ban ? [...doi.moi, ...doi.sua].map((m) => [m.id, p.xet(m, ds, ban)] as const) : []),
    [p, ban, doi, ds],
  );
  const loi = (id: string): DsLoiMuc => dsLoi.get(id) ?? {};
  const soLoi = (m: Muc) => Object.keys(loi(m.id)).length;

  useEffect(() => {
    if (!toi || (p.trangRieng && toi.id !== mo)) return;
    timO(khoiCua(ds.findIndex((m) => m.id === toi.id)), toi.khoa)?.focus();
    // Chỉ chạy lúc vừa báo sai hoặc vừa mở mục đó, không chạy theo từng chữ đang gõ.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toi, mo]);

  const deLai = p.trangRieng ? doi.moi.filter((m) => soLoi(m) && m.id !== mo) : [];
  const moi = doi.moi.filter((m) => !deLai.includes(m));

  const dat = (viec: (ds: Muc[]) => Muc[]) => {
    datNhap((cu) => {
      const sau = viec(gopNhap(nay, cu));
      return giong(nay, sau) ? null : { goc: [...nay], ds: sau };
    });
    datTrangThai((cu) => (cu.loai === "cho" ? cu : { loai: "yen" }));
  };
  const lamLai = () => {
    datDaCham(new Set());
    datHienHet(false);
    datToi(null);
  };
  const cuMuc = (id: string) => nay.find((m) => m.id === id);

  const daSua = [
    ...moi.map((m) => `${p.ten(m)} (${chuMuc.moi})`),
    ...doi.sua.map(
      (m) =>
        `${p.ten(m)} (${oDoi(cuMuc(m.id)!, m)
          .map((k) => p.tenO[k] ?? k)
          .join(", ")})`,
    ),
    ...doi.bo.map((m) => chuMuc.bo(p.ten(m))),
    ...(doi.doiCho ? [chuMuc.thuTu] : []),
  ];

  const chuaXem = doi.sua.filter((m) => conChuaXem(cuMuc(m.id), m));
  const nhac = [
    chuaXem.length ? chuMon.tiengAnh.nhac(chuaXem.map(p.ten).join(", ")) : "",
    deLai.length ? chuMuc.deLai(deLai.map(p.ten).join(", ")) : "",
  ].filter(Boolean);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    if (!ban || !daSua.length) return;
    const sai = [...moi, ...doi.sua].filter(soLoi);
    if (sai.length) {
      const dau = sai.find((m) => m.id === mo) ?? sai[0]!;
      datHienHet(true);
      datTrangThai({ loai: "con-sai" });
      khiMo?.(dau.id);
      datToi({ id: dau.id, khoa: Object.keys(loi(dau.id))[0]! });
      return;
    }
    const homNay = ngayVn(bayGio());
    const ngay = p.coNgay ? { capNhat: homNay } : {};
    const doiChu = new Set([...moi, ...doi.sua]);
    const sach = ds.flatMap((m) => {
      if (deLai.includes(m)) return [];
      if (!doiChu.has(m)) return [m];
      const gon = gonMuc(m);
      return [{ ...gon, vi: { ...gon.vi, ...ngay } }];
    });
    const [tepVi, tepEn] = TEP_GHI[p.phan];
    const enCu = ban.noiDung[tepEn] as Record<string, Tho>;
    const { vi, en } = ghiMuc(p.ghi ? p.ghi(sach, nay) : sach, p.khoa, enCu);
    const noiDung = { ...ban.noiDung, [tepVi]: vi, [tepEn]: en };
    try {
      kiemTep(noiDung);
    } catch (x) {
      datTrangThai({ loai: "vuong", tin: x instanceof Error ? x.message : "" });
      return;
    }
    const tep = Object.fromEntries(
      [tepVi, tepEn].flatMap((t) => {
        const viet = vietJson(noiDung[t]);
        return viet === vietJson(ban.noiDung[t]) ? [] : [[t, viet]];
      }),
    );
    const ma = await dua({ tep, ma: ban.ma, loiGhi: [p.loiGhi, daSua.join("; ")], taiLai: tai });
    if (!ma) return;
    const sau = { ...ban, noiDung };
    const nayMoi = docBan(p, noiDung);
    datBan(sau);
    datNhap(deLai.length ? { goc: nayMoi, ds: [...nayMoi, ...deLai] } : null);
    lamLai();
    await tai(ma);
  };

  return {
    ban,
    nay,
    ds,
    loi,
    soLoi,
    trangThai,
    datTrangThai,
    thuLai: () => {
      datTrangThai({ loai: "yen" });
      void tai();
    },
    hong,
    dat,
    gui,
    daSua,
    /** Câu nhắc thêm ở thanh đưa lên, không chặn việc đưa lên. */
    nhac: nhac.join(" ") || undefined,
    tinhTrang: (m: Muc): "moi" | "sua" | "nguyen" =>
      doi.moi.includes(m) ? "moi" : doi.sua.includes(m) ? "sua" : "nguyen",
    /** Mọi thứ một ô cần để đọc, sửa và báo sai. */
    canh: (m: Muc): Canh => ({
      khoi: khoiCua(ds.indexOf(m)),
      muc: m,
      goc: cuMuc(m.id),
      loi: loi(m.id),
      hien: (khoa) => hienHet || daCham.has(`${m.id}|${khoa}`),
      khiCham: (khoa) => datDaCham((cu) => new Set(cu).add(`${m.id}|${khoa}`)),
      khiSua: (viec) => dat((cu) => cu.map((x) => (x.id === m.id ? viec(x) : x))),
    }),
    boSua: () => {
      const bo = new Set(deLai);
      datNhap(bo.size ? { goc: [...nay], ds: [...nay, ...bo] } : null);
      lamLai();
      datTrangThai({ loai: "yen" });
    },
    /** Điền bản cũ vào các ô. Trả về false là bản đó giống bản đang dùng. */
    layBanCu: (cu: Partial<Record<TenTep, object>>): boolean => {
      const [vi, en] = TEP_GHI[p.phan];
      if (!cu[vi] || !cu[en]) throw new LoiGoi("hong");
      const dsCu = docBan(p, cu);
      if (dsCu.some((m) => !p.schema.safeParse(m.vi).success)) throw new LoiGoi("hong");
      const khac = !giong(nay, dsCu);
      datNhap(khac ? { goc: [...nay], ds: dsCu } : null);
      lamLai();
      datTrangThai({ loai: "yen" });
      return khac;
    },
  };
}
export type Soan = ReturnType<typeof useSoan>;

export type Canh = {
  /** Đầu của mọi id trong mục này, để không trùng với mục khác trên trang. */
  khoi: string;
  muc: Muc;
  /** Bản trên web. Mục mới thì không có. */
  goc: Muc | undefined;
  loi: DsLoiMuc;
  hien: (khoa: string) => boolean;
  khiCham: (khoa: string) => void;
  khiSua: (viec: (m: Muc) => Muc) => void;
};
