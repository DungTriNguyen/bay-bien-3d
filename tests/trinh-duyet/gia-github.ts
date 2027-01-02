import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { docGoi, TEP } from "@/domain/quan-tri";

/** Trang quản trị chạy với GitHub giả ngay trong trình duyệt, không khóa thật và không ghi gì lên repo. */
export const KHOA = `github_pat_${"x".repeat(40)}`;
export const ma = (n: number) => n.toString(16).padStart(40, "0");
const noiDungThat = () => Object.fromEntries(Object.values(TEP).map((t) => [t, readFileSync(t, "utf8")]));

export type Commit = { ma: string; tep: Record<string, string>; loi: string; luc: string };

export async function giaGitHub(page: Page, { vao = true, ban = "" } = {}) {
  const gia = {
    vao,
    ban,
    hetHan: false,
    /** Khối ảnh đã gửi, theo mã. */
    khoi: new Map<string, Buffer>(),
    /** Ảnh PNG mà máy chủ tách nền trả về. null là tách không được. */
    daTach: null as Buffer | null,
    lanTach: 0,
    /** Sổ đếm theo số ngày. null là máy chủ chưa đọc được. */
    so: null as Record<string, object[]> | null,
    commit: [{ ma: ma(1), tep: noiDungThat(), loi: "feat: bản đầu", luc: "2027-01-01T03:00:00Z" }] as Commit[],
    cay: new Map<string, Record<string, string>>(),
    cho: new Map<string, Commit>(),
    /** Người khác sửa thẳng trên GitHub. */
    nguoiKhac(tep: string, chu: string) {
      const cuoi = gia.commit.at(-1)!;
      gia.commit.push({ ...cuoi, ma: ma(500 + gia.commit.length), tep: { ...cuoi.tep, [tep]: chu }, loi: "sửa tay" });
    },
  };
  const tim = (x: string) => gia.commit.find((c) => c.ma === x)!;
  const maTep = (chu: string) => ma([...chu].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 1e9, 7));
  await page.route("**/api/quan-tri/**", async (r) => {
    const yc = r.request();
    const u = new URL(yc.url());
    const tra = (status: number, json: object = {}) => r.fulfill({ status, json });
    if (u.pathname.endsWith("/phien")) {
      if (yc.method() === "POST") {
        gia.vao = yc.postData() === KHOA;
        return gia.vao ? tra(200, { vao: true }) : tra(401, { loi: "sai" });
      }
      if (yc.method() === "DELETE") gia.vao = false;
      return tra(200, { vao: gia.vao, ban: gia.ban });
    }
    if (gia.hetHan) return tra(401);
    if (u.pathname.endsWith("/tach-nen")) {
      gia.lanTach++;
      return gia.daTach ? r.fulfill({ body: gia.daTach, contentType: "image/png" }) : tra(503);
    }
    if (u.pathname.endsWith("/so-luot"))
      return gia.so ? tra(200, { so: gia.so[u.searchParams.get("ngay")!] }) : tra(503);
    const duong = u.pathname.split("/github/")[1]!;
    const than = yc.postDataJSON() as Record<string, never> | null;
    const cuoi = gia.commit.at(-1)!;
    if (duong === "git/ref/heads/main") return tra(200, { object: { sha: cuoi.ma } });
    if (duong === "commits") {
      const tep = u.searchParams.get("path")!;
      const ds = gia.commit.filter((c, i) => c.tep[tep] !== gia.commit[i - 1]?.tep[tep]);
      return tra(
        200,
        ds.reverse().map((c) => ({ sha: c.ma, commit: { message: c.loi, committer: { date: c.luc } } })),
      );
    }
    if (duong.startsWith("contents/")) {
      const chu = tim(u.searchParams.get("ref")!).tep[duong.slice(9)];
      if (chu === undefined) return tra(404);
      return tra(200, {
        sha: maTep(chu),
        content: Buffer.from(chu)
          .toString("base64")
          .replace(/(.{60})/g, "$1\n"),
      });
    }
    if (duong.startsWith("compare/")) {
      const [a, b] = duong
        .slice(8)
        .split("...")
        .map((x) => gia.commit.findIndex((c) => c.ma === x)) as [number, number];
      return tra(200, { status: b > a ? "ahead" : "behind" });
    }
    if (duong.startsWith("git/commits/")) return tra(200, { tree: { sha: duong.slice(12) } });
    if (duong === "git/blobs") {
      const sha = ma(5000 + gia.khoi.size);
      gia.khoi.set(sha, Buffer.from((than as unknown as { content: string }).content, "base64"));
      return tra(201, { sha });
    }
    if (duong === "git/trees") {
      // Lọc bằng đúng luật của máy chủ, để trang gửi sai là bài thử biết.
      if (!docGoi("POST", duong, u.searchParams, yc.postData()!)) return tra(400);
      type Cay = { base_tree: string; tree: { path: string; content?: string; sha?: string }[] };
      const { base_tree, tree } = than as unknown as Cay;
      const moi = ma(1000 + gia.cay.size);
      gia.cay.set(moi, {
        ...tim(base_tree).tep,
        ...Object.fromEntries(tree.map((x) => [x.path, x.content ?? x.sha!])),
      });
      return tra(201, { sha: moi });
    }
    if (duong === "git/commits") {
      const { message, tree } = than as unknown as { message: string; tree: string };
      const c = { ma: ma(2000 + gia.cho.size), tep: gia.cay.get(tree)!, loi: message, luc: "2027-01-02T03:00:00Z" };
      gia.cho.set(c.ma, c);
      return tra(201, { sha: c.ma });
    }
    if (duong === "git/refs/heads/main") {
      gia.commit.push(gia.cho.get((than as unknown as { sha: string }).sha)!);
      return tra(200);
    }
    return tra(400);
  });
  return gia;
}

/** Thanh dưới màn hình và nút đưa lên. */
export const thanh = (page: Page) => page.getByRole("region", { name: "Đưa lên web" });
export const dua = (page: Page) => thanh(page).getByRole("button", { name: "Đưa lên web" }).click();
