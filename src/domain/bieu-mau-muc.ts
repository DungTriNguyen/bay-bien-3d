import type { z } from "zod";
import { laChuViet } from "./ngon-ngu";

/**
 * Biểu mẫu cho các phần là danh sách mục ở trang quản trị: kệ bày sẵn, hỏi đáp, chính sách. Mục nào cũng có chữ
 * ở hai ngôn ngữ và nhiều danh sách con, nên phần đang sửa giữ nguyên hình dạng như trong tệp.
 */
export type Tho = Record<string, unknown>;
export type Muc<V extends Tho = Tho, E extends Tho = Tho> = { id: string; vi: V; en: E };
/** goc: nội dung trên web lúc bắt đầu sửa, để biết chủ shop đổi những ô nào. */
export type NhapMuc = { goc: Muc[]; ds: Muc[] };

/** khoa: trường dùng để tìm bản tiếng Anh, như trong KHOA_DICH ở kho.ts. */
export const docMuc = (vi: readonly Tho[], en: Record<string, Tho>, khoa: string): Muc[] =>
  vi.map((v) => ({ id: String(v[khoa]), vi: v, en: en[String(v[khoa])] ?? {} }));
/** enCu: tệp tiếng Anh trên web. Mục nào đã có thì đứng yên chỗ cũ, để lịch sử chỉ hiện đúng chỗ đã sửa. */
export function ghiMuc(
  ds: readonly Muc[],
  khoa: string,
  enCu: Record<string, Tho> = {},
): { vi: Tho[]; en: Record<string, Tho> } {
  const en = Object.fromEntries(ds.map((m) => [String(m.vi[khoa]), m.en]));
  const cho = Object.keys(enCu).filter((k) => k in en);
  return { vi: ds.map((m) => m.vi), en: { ...Object.fromEntries(cho.map((k) => [k, en[k]!])), ...en } };
}

const trongRong = (x: unknown) => x === undefined || (Array.isArray(x) && !x.length);

/** So nội dung, không kể thứ tự trường. Trường trống và danh sách rỗng coi như không có. */
export function giong(a: unknown, b: unknown): boolean {
  if (Object.is(a, b) || (trongRong(a) && trongRong(b))) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) return false;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every((k) => giong((a as Tho)[k], (b as Tho)[k]));
}

/** Bỏ khoảng trắng thừa trong mọi câu chữ. */
export function gonHet<T>(x: T): T {
  if (typeof x === "string") return x.trim().replace(/\s+/g, " ") as T;
  if (Array.isArray(x)) return x.map(gonHet) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, gonHet(y)])) as T;
  return x;
}
/** Bản để ghi: bỏ khoảng trắng thừa, và bỏ ở bản tiếng Anh những trường mà bản tiếng Việt không có. */
export const gonMuc = (m: Muc): Muc => ({ ...m, vi: gonHet(m.vi), en: theoKhung(m.vi, gonHet(m.en)) as Tho });
function theoKhung(vi: unknown, en: unknown): unknown {
  if (Array.isArray(vi) && Array.isArray(en)) return en.map((x: unknown, i) => theoKhung(vi[i], x));
  if (!vi || !en || typeof vi !== "object" || typeof en !== "object") return en;
  return Object.fromEntries(
    Object.entries(en).flatMap(([k, x]) => (k in vi ? [[k, theoKhung((vi as Tho)[k], x)]] : [])),
  );
}
export const khacMuc = (a: Muc, b: Muc): boolean => !giong(gonHet([a.vi, a.en]), gonHet([b.vi, b.en]));

const laNhom = (x: unknown): x is Tho => !!x && typeof x === "object" && !Array.isArray(x);

/** Ô nào chủ shop không đụng tới thì lấy theo bản mới nhất trên web. Nhóm ô như seo thì xét từng ô, danh sách thì xét cả khối. */
const gopO = (goc: Tho, soan: Tho, nay: Tho): Tho =>
  Object.fromEntries(
    Object.keys({ ...soan, ...nay })
      .map((k) => {
        const [g, s, n] = [goc[k], soan[k], nay[k]];
        if (giong(s, g)) return [k, n] as const;
        return [k, laNhom(g) && laNhom(s) && laNhom(n) ? gopO(g, s, n) : s] as const;
      })
      .filter(([, x]) => x !== undefined),
  );

const theoId = (ds: readonly Muc[]) => new Map(ds.map((m) => [m.id, m]));

/** Đặt phần đang sửa lên bản mới nhất. Nơi khác thêm, bỏ hay sửa mục nào mà chủ shop không đụng tới thì theo nơi đó. */
export function gopNhap(nay: readonly Muc[], nhap: NhapMuc | null): Muc[] {
  if (!nhap) return [...nay];
  const [goc, co, soan] = [nhap.goc, nay, nhap.ds].map(theoId) as [
    Map<string, Muc>,
    Map<string, Muc>,
    Map<string, Muc>,
  ];
  return [
    ...nhap.ds.flatMap((m) => {
      const [g, n] = [goc.get(m.id), co.get(m.id)];
      if (!g) return [m];
      if (!n) return khacMuc(g, m) ? [m] : [];
      return [{ id: m.id, vi: gopO(g.vi, m.vi, n.vi), en: gopO(g.en, m.en, n.en) }];
    }),
    ...nay.filter((n) => !goc.has(n.id) && !soan.has(n.id)),
  ];
}

export type DoiMuc = { moi: Muc[]; sua: Muc[]; bo: Muc[]; doiCho: boolean };
export function soDoi(nay: readonly Muc[], ds: readonly Muc[]): DoiMuc {
  const [cu, con] = [theoId(nay), theoId(ds)];
  const chung = (x: readonly Muc[], y: Map<string, Muc>) => x.filter((m) => y.has(m.id)).map((m) => m.id);
  return {
    moi: ds.filter((m) => !cu.has(m.id)),
    sua: ds.filter((m) => cu.has(m.id) && khacMuc(cu.get(m.id)!, m)),
    bo: nay.filter((m) => !con.has(m.id)),
    doiCho: !giong(chung(nay, con), chung(ds, cu)),
  };
}
/** Tên các trường đã đổi ở một trong hai ngôn ngữ. */
export const oDoi = (cu: Muc, moi: Muc): string[] =>
  Object.keys({ ...cu.vi, ...moi.vi }).filter(
    (k) => !giong(gonHet([cu.vi[k], cu.en[k]]), gonHet([moi.vi[k], moi.en[k]])),
  );

/* ---------- đọc và sửa theo đường, ví dụ cachBay.1.ta ---------- */

export const docO = (x: unknown, duong: string): unknown =>
  duong.split(".").reduce<unknown>((y, k) => (y as Tho | undefined)?.[k], x);

export function datO<T>(x: T, duong: string, gt: unknown): T {
  const [dau = "", ...sau] = duong.split(".");
  const moi = sau.length ? datO((x as Tho)[dau] ?? {}, sau.join("."), gt) : gt;
  if (Array.isArray(x)) return x.map((y: unknown, i) => (String(i) === dau ? moi : y)) as T;
  return Object.fromEntries(Object.entries({ ...x, [dau]: moi }).filter(([, y]) => y !== undefined)) as T;
}

/** Sửa một danh sách con ở cả hai ngôn ngữ, để hai bản luôn cùng số mục, cùng thứ tự. */
export const suaDs = (m: Muc, duong: string, viec: (ds: unknown[], nn: "vi" | "en") => unknown[]): Muc => ({
  ...m,
  vi: datO(m.vi, duong, viec((docO(m.vi, duong) as unknown[] | undefined) ?? [], "vi")),
  en: datO(m.en, duong, viec((docO(m.en, duong) as unknown[] | undefined) ?? [], "en")),
});
export const doiCho = <T>(ds: readonly T[], i: number, j: number): T[] =>
  ds.map((x, k) => (k === i ? (ds[j] ?? x) : k === j ? (ds[i] ?? x) : x));

/* ---------- kiểm ---------- */

export type LoiMuc =
  /** Câu chữ ngắn hoặc dài quá. */
  | { loai: "ngan" | "dai"; can: number }
  /** Danh sách cần ít nhất chừng này mục. */
  | { loai: "it-muc"; can: number }
  /** Bản tiếng Anh phải có đúng chừng này dòng. */
  | { loai: "lech-dong"; can: number }
  /** Viết {…} mà không phải con số cam kết nào. */
  | { loai: "la-so"; so: string }
  | { loai: "con-tieng-viet" | "trung" | "sai" };
/** Khóa là <ngôn ngữ>:<đường>, ví dụ en:cachBay.1.ta. */
export type DsLoiMuc = Record<string, LoiMuc>;

/** Mọi câu chữ trong một mục, kèm đường tới nó. */
function cacCau(x: unknown, duong = ""): [duong: string, chu: string][] {
  if (typeof x === "string") return [[duong, x]];
  if (!x || typeof x !== "object") return [];
  return Object.entries(x).flatMap(([k, y]) => cacCau(y, duong ? `${duong}.${k}` : k));
}

/** Đặt chữ tiếng Anh lên bản gốc để kiểm bằng cùng một luật. */
function phu(vi: unknown, en: unknown): unknown {
  if (en === undefined) return vi;
  if (Array.isArray(vi) && Array.isArray(en)) return vi.map((x: unknown, i) => phu(x, en[i]));
  if (vi && en && typeof vi === "object" && typeof en === "object")
    return Object.fromEntries(Object.entries(vi).map(([k, x]) => [k, phu(x, (en as Tho)[k])]));
  return en;
}

const laDsChu = (x: unknown): x is string[] =>
  Array.isArray(x) && x.length > 0 && x.every((y) => typeof y === "string");

/**
 * Các ô nhiều dòng mà hai bản lệch số dòng. Danh sách mục thì hai bản luôn đi cùng nhau nên không cần xem.
 * Bản tiếng Anh không có ô đó mà bản tiếng Việt không có chữ nào cần dịch, ví dụ mã món, thì thôi.
 */
function dongLech(vi: unknown, en: unknown, duong = ""): [string, number][] {
  if (laDsChu(vi) || laDsChu(en)) {
    const [soVi, soEn] = [vi, en].map((x) => (laDsChu(x) ? x.length : 0));
    const khoiDich = en === undefined && !(vi as string[]).some(laChuViet);
    return soVi === soEn || khoiDich ? [] : [[duong, soVi!]];
  }
  if (!vi || typeof vi !== "object") return [];
  return Object.keys({ ...vi, ...(en as Tho | undefined) }).flatMap((k) =>
    dongLech((vi as Tho)[k], (en as Tho | undefined)?.[k], duong ? `${duong}.${k}` : k),
  );
}

function thanhLoi(i: z.core.$ZodIssue): LoiMuc {
  if (i.code === "too_small" && i.origin === "string") return { loai: "ngan", can: Number(i.minimum) };
  if (i.code === "too_small" && i.origin === "array") return { loai: "it-muc", can: Number(i.minimum) };
  if (i.code === "too_big" && i.origin === "string") return { loai: "dai", can: Number(i.maximum) };
  return { loai: "sai" };
}

/** Kiểm một mục ở cả hai ngôn ngữ, bằng đúng luật lúc dựng web. so: các con số cam kết được viết trong {…}. */
export function xetMuc(schema: z.ZodType, muc: Muc, so: readonly string[] = []): DsLoiMuc {
  const { vi, en } = gonHet(muc);
  const loi: DsLoiMuc = {};
  const them = (khoa: string, x: LoiMuc) => void (loi[khoa] ??= x);
  for (const [nn, ban] of Object.entries({ vi, en }))
    for (const [d, chu] of cacCau(ban)) {
      if (nn === "en" && laChuViet(chu)) them(`en:${d}`, { loai: "con-tieng-viet" });
      const la = [...chu.matchAll(/\{([^{}]*)\}/g)].find(([, ten]) => !so.includes(ten!));
      if (la) them(`${nn}:${d}`, { loai: "la-so", so: la[0] });
    }
  for (const [d, can] of dongLech(vi, en)) them(`en:${d}`, { loai: "lech-dong", can });
  for (const i of schema.safeParse(vi).error?.issues ?? []) them(`vi:${i.path.join(".")}`, thanhLoi(i));
  const coAnh = new Set(cacCau(en).map(([d]) => d));
  for (const i of schema.safeParse(phu(vi, en)).error?.issues ?? []) {
    const d = i.path.join(".");
    if (coAnh.has(d)) them(`en:${d}`, thanhLoi(i));
  }
  return loi;
}

/**
 * Câu tiếng Việt đã đổi mà câu tiếng Anh vẫn là câu cũ. So theo chữ chứ không theo chỗ, nên dời mục lên xuống
 * thì không bị nhắc nhầm. goc trống là mục mới, chưa có câu cũ nào.
 */
export function chuaXemAnh(goc: Muc | undefined, vi: readonly string[], en: readonly string[]): boolean {
  if (!goc) return false;
  const [viCu, enCu] = [goc.vi, goc.en].map((x) => new Set(cacCau(gonHet(x)).map(([, chu]) => chu)));
  return gonHet([...vi]).some((x) => x && !viCu!.has(x)) && en.length > 0 && gonHet([...en]).every((x) => enCu!.has(x));
}

/** Mục này còn ô nào đổi tiếng Việt mà chưa xem lại tiếng Anh không. Các dòng của một ô tính chung. */
export function conChuaXem(goc: Muc | undefined, m: Muc): boolean {
  const theoO = new Map<string, string[]>();
  for (const [d, chu] of cacCau(m.vi)) {
    const o = d.replace(/\.\d+$/, "");
    theoO.set(o, [...(theoO.get(o) ?? []), chu]);
  }
  return [...theoO].some(([o, vi]) => {
    const en = [docO(m.en, o) ?? []].flat();
    return en.every((x) => typeof x === "string") && chuaXemAnh(goc, vi, en);
  });
}
