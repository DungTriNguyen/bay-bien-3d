import { TEP, type TenTep } from "@/domain/quan-tri";
import type { DongSo, Ky } from "@/domain/so-luot";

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

/** Bỏ nền một ảnh JPEG, trả về PNG. Máy chủ không tách được, hoặc hết lượt trong tháng, thì trả null. */
export async function tachNen(anh: Blob): Promise<Blob | null> {
  const r = await fetch("/api/quan-tri/tach-nen", { method: "POST", body: anh }).catch(() => null);
  if (r?.ok) return r.blob();
  if (r?.status === 503) return null;
  throw new LoiGoi((r && THEO_MA[r.status]) ?? "mang");
}

const base64 = (blob: Blob): Promise<string> =>
  new Promise((xong, hong) => {
    const doc = new FileReader();
    doc.onload = () => xong(String(doc.result).split(",")[1] ?? "");
    doc.onerror = () => hong(doc.error);
    doc.readAsDataURL(blob);
  });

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

/** ma: mã của từng tệp lúc đọc, để lúc ghi biết có ai sửa trước không. */
export type BanTep<T extends TenTep = TenTep> = { noiDung: Record<T, unknown>; ma: Record<T, string> };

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
export async function taiTep<T extends TenTep>(ds: readonly T[], commit?: string): Promise<BanTep<T>> {
  const dau = commit ?? (await docDau());
  const tep = await Promise.all(ds.map(async (ten) => [ten, await docTep(ten, dau)] as const));
  return {
    noiDung: Object.fromEntries(tep.map(([ten, t]) => [ten, docJson(t.chu)])) as Record<T, unknown>,
    ma: Object.fromEntries(tep.map(([ten, t]) => [ten, t.ma])) as Record<T, string>,
  };
}

/** Các tệp ở một commit cũ. Lúc đó chưa có tệp nào thì bỏ qua tệp đó. */
export async function taiBanCu(commit: string, ds: readonly TenTep[]): Promise<Partial<Record<TenTep, object>>> {
  const tep = await Promise.all(
    ds.map(async (ten) => {
      try {
        return [[ten, docJson((await docTep(ten, commit)).chu)] as const];
      } catch (e) {
        if (loaiLoi(e) === "khong-co") return [];
        throw e;
      }
    }),
  );
  return Object.fromEntries(tep.flat());
}

/**
 * Ghi các tệp đã đổi thành một commit trên main, trả về mã commit. Chỉ cần so các tệp sắp ghi:
 * main có thêm việc khác thì cứ nối vào sau. anh: ảnh mới, theo đường dẫn trong repo.
 */
export async function duaLen(
  tep: Partial<Record<TenTep, string>>,
  maLucDoc: Partial<Record<TenTep, string>>,
  loiGhi: string,
  anh: Record<string, Blob> = {},
): Promise<string> {
  const ds = Object.entries(tep) as [TenTep, string][];
  const dau = await docDau();
  const nay = await Promise.all(ds.map(([ten]) => docTep(ten, dau)));
  if (nay.some((t, i) => t.ma !== maLucDoc[ds[i]![0]])) throw new LoiGoi("xung-dot");
  // Gửi lần lượt, vì GitHub hạn chế ghi nhiều thứ cùng lúc.
  const khoi: { path: string; sha: string }[] = [];
  for (const [path, blob] of Object.entries(anh)) {
    const { sha } = await goi<{ sha: string }>("git/blobs", "POST", {
      encoding: "base64",
      content: await base64(blob),
    });
    khoi.push({ path, sha });
  }
  const goc = await goi<{ tree: { sha: string } }>(`git/commits/${dau}`);
  const cay = await goi<{ sha: string }>("git/trees", "POST", {
    base_tree: goc.tree.sha,
    tree: [...ds.map(([ten, content]) => ({ path: TEP[ten], content })), ...khoi].map((x) => ({
      ...x,
      mode: "100644",
      type: "blob",
    })),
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

/** Các lần sửa những tệp này, mới nhất trước. */
export async function docBanCu(tep: readonly TenTep[]): Promise<BanGhi[]> {
  type Commit = { sha: string; commit: { message: string; committer: { date: string } } };
  const ds = await Promise.all(
    tep.map((t) => goi<Commit[]>(`commits?sha=main&path=${encodeURIComponent(TEP[t])}&per_page=10`)),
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

/** Sổ đếm của chừng này ngày qua. null là máy chủ chưa đọc được sổ. */
export async function taiSoLuot(ky: Ky): Promise<DongSo[] | null> {
  const r = await fetch(`/api/quan-tri/so-luot?ngay=${ky}`).catch(() => null);
  if (r?.ok) return ((await r.json()) as { so: DongSo[] }).so;
  if (r?.status === 503) return null;
  throw new LoiGoi((r && THEO_MA[r.status]) ?? "mang");
}
