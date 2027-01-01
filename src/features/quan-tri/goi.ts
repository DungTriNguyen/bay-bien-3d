import { dieuKhoanSchema } from "@/domain/dieu-khoan";
import type { NoiDungShop } from "@/domain/bieu-mau-shop";
import { TEP } from "@/domain/quan-tri";
import { shopSchema } from "@/domain/shop";

/** Đọc và ghi nội dung của web trên GitHub, đi qua /api/quan-tri (ADR-008). */
export type LoaiLoi = "het-han" | "khong-quyen" | "xung-dot" | "khong-co" | "hong" | "mang";
export class LoiGoi extends Error {
  constructor(readonly loai: LoaiLoi) {
    super(loai);
  }
}
export const loaiLoi = (e: unknown): LoaiLoi => (e instanceof LoiGoi ? e.loai : "mang");

const THEO_MA: Record<number, LoaiLoi> = {
  401: "het-han",
  403: "khong-quyen",
  404: "khong-co",
  409: "xung-dot",
  422: "xung-dot",
};

async function goi<T>(duong: string, cach = "GET", than?: object): Promise<T> {
  const r = await fetch(`/api/quan-tri/github/${duong}`, { method: cach, body: than && JSON.stringify(than) }).catch(
    () => null,
  );
  if (!r?.ok) throw new LoiGoi((r && THEO_MA[r.status]) ?? "mang");
  return (await r.json()) as T;
}

export type Phien = { vao: boolean; ban: string };
export type LoiVao = "sai" | "loai-cu" | "khong-quyen" | "mang";

export async function docPhien(): Promise<Phien> {
  const r = await fetch("/api/quan-tri/phien");
  if (!r.ok) throw new LoiGoi("mang");
  return (await r.json()) as Phien;
}

/** null là vào được. */
export async function vao(khoa: string): Promise<LoiVao | null> {
  try {
    const r = await fetch("/api/quan-tri/phien", { method: "POST", body: khoa });
    return r.ok ? null : ((await r.json()) as { loi: LoiVao }).loi;
  } catch {
    return "mang";
  }
}

export const thoat = () => fetch("/api/quan-tri/phien", { method: "DELETE" }).catch(() => null);

type TenTep = keyof typeof TEP;
/** ma: mã của từng tệp lúc đọc, để lúc ghi biết có ai sửa trước không. */
export type BanShop = { noiDung: NoiDungShop; ma: Record<TenTep, string> };

const docDau = async () => (await goi<{ object: { sha: string } }>("git/ref/heads/main")).object.sha;

async function docTep(ten: TenTep, commit: string): Promise<{ ma: string; chu: string }> {
  const t = await goi<{ sha: string; content: string }>(`contents/${TEP[ten]}?ref=${commit}`);
  const byte = Uint8Array.from(atob(t.content.replace(/\s/g, "")), (c) => c.charCodeAt(0));
  return { ma: t.sha, chu: new TextDecoder().decode(byte) };
}

function docJson(chu: string): object {
  try {
    return JSON.parse(chu) as object;
  } catch {
    throw new LoiGoi("hong");
  }
}

/** Bản mới nhất trên main, hoặc bản ở một commit vừa ghi. */
export async function taiShop(commit?: string): Promise<BanShop> {
  const dau = commit ?? (await docDau());
  const [shop, khoan] = await Promise.all([docTep("shop", dau), docTep("dieuKhoan", dau)]);
  const [a, b] = [shopSchema.safeParse(docJson(shop.chu)), dieuKhoanSchema.safeParse(docJson(khoan.chu))];
  if (!a.success || !b.success) throw new LoiGoi("hong");
  return { noiDung: { shop: a.data, dieuKhoan: b.data }, ma: { shop: shop.ma, dieuKhoan: khoan.ma } };
}

/** Nội dung ở một commit cũ. Lúc đó chưa có tệp hay mục nào thì lấy theo bản đang dùng. */
export async function taiBanCu(commit: string, dangDung: NoiDungShop): Promise<NoiDungShop> {
  const cu = async (ten: TenTep) => {
    try {
      return docJson((await docTep(ten, commit)).chu);
    } catch (e) {
      if (loaiLoi(e) === "khong-co") return {};
      throw e;
    }
  };
  const [shop, khoan] = await Promise.all([cu("shop"), cu("dieuKhoan")]);
  const a = shopSchema.safeParse({ ...dangDung.shop, ...shop });
  const b = dieuKhoanSchema.safeParse({ ...dangDung.dieuKhoan, ...khoan });
  if (!a.success || !b.success) throw new LoiGoi("hong");
  return { shop: a.data, dieuKhoan: b.data };
}

/**
 * Ghi các tệp đã đổi thành một commit trên main, trả về mã commit. Chỉ cần so các tệp sắp ghi:
 * main có thêm việc khác thì cứ nối vào sau.
 */
export async function duaLen(
  tep: Partial<Record<TenTep, string>>,
  maLucDoc: BanShop["ma"],
  loiGhi: string,
): Promise<string> {
  const ds = Object.entries(tep) as [TenTep, string][];
  const dau = await docDau();
  const nay = await Promise.all(ds.map(([ten]) => docTep(ten, dau)));
  if (nay.some((t, i) => t.ma !== maLucDoc[ds[i]![0]])) throw new LoiGoi("xung-dot");
  const goc = await goi<{ tree: { sha: string } }>(`git/commits/${dau}`);
  const cay = await goi<{ sha: string }>("git/trees", "POST", {
    base_tree: goc.tree.sha,
    tree: ds.map(([ten, content]) => ({ path: TEP[ten], mode: "100644", type: "blob", content })),
  });
  const moi = await goi<{ sha: string }>("git/commits", "POST", { message: loiGhi, tree: cay.sha, parents: [dau] });
  await goi("git/refs/heads/main", "PATCH", { sha: moi.sha, force: false });
  return moi.sha;
}

/** Web đang chạy bản ban, bản đó có lần sửa ma chưa. Trong lúc đợi có PR khác gộp vào thì ban là commit mới hơn. */
export async function daLenWeb(ma: string, ban: string): Promise<boolean> {
  if (!ban || ban === ma) return ban === ma;
  const { status } = await goi<{ status: string }>(`compare/${ma}...${ban}`);
  return status === "ahead";
}

export type BanGhi = { ma: string; luc: string; ten: string };

/** Các lần sửa thông tin shop, mới nhất trước. */
export async function docBanCu(): Promise<BanGhi[]> {
  type Commit = { sha: string; commit: { message: string; committer: { date: string } } };
  const ds = await Promise.all(
    Object.values(TEP).map((t) => goi<Commit[]>(`commits?sha=main&path=${encodeURIComponent(t)}&per_page=10`)),
  );
  return [...new Map(ds.flat().map((c) => [c.sha, c])).values()]
    .map(({ sha, commit: { message, committer } }) => {
      const [dau = "", , cacO] = message.split("\n");
      const quaTrang = dau.startsWith("chore(noi-dung):");
      return { ma: sha, luc: committer.date, ten: (quaTrang && cacO) || dau.replace(/^\w+(\([^)]*\))?!?: /, "") };
    })
    .sort((a, b) => b.luc.localeCompare(a.luc))
    .slice(0, 10);
}
