import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as github, POST as githubGhi } from "@/app/api/quan-tri/github/[...duong]/route";
import { DELETE, GET, POST } from "@/app/api/quan-tri/phien/route";
import { GET as soLuot } from "@/app/api/quan-tri/so-luot/route";
import { POST as tachNen } from "@/app/api/quan-tri/tach-nen/route";
import { KHOI_TOI_DA } from "@/domain/quan-tri";

const cf = vi.hoisted(() => ({ env: {} as object }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => cf }));

/** Thử phần máy chủ với GitHub giả. Khóa dưới đây là chữ bịa, không mở được gì. */
const KHOA = `github_pat_${"x".repeat(40)}`;
const giaGitHub = (ma: number, than: object = {}) => {
  const f = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(than), { status: ma }));
  vi.stubGlobal("fetch", f);
  return f;
};
const yc = (duong: string, them: RequestInit & { cookie?: string; tu?: string } = {}) => {
  const { cookie, tu = "same-origin", ...khac } = them;
  return new Request(`https://vi-du.vn/api/quan-tri/${duong}`, {
    ...khac,
    headers: { "sec-fetch-site": tu, ...(cookie && { cookie }) },
  });
};
const cookie = `khac=1; khoa-quan-tri=${KHOA}`;
const nguCanh = (duong: string) => ({ params: Promise.resolve({ duong: duong.split("?")[0]!.split("/") }) });

afterEach(() => vi.unstubAllGlobals());

describe("vào trang quản trị", () => {
  it("khóa ghi được thì cất vào cookie mà mã trên trang không đọc được", async () => {
    const f = giaGitHub(201);
    const r = await POST(yc("phien", { method: "POST", body: ` ${KHOA}\n` }));
    expect(r.status).toBe(200);
    const c = r.headers.get("set-cookie")!;
    for (const x of [KHOA, "HttpOnly", "Secure", "SameSite=Strict", "Path=/api/quan-tri"]) expect(c).toContain(x);
    expect(await r.text()).not.toContain(KHOA);
    expect(String(f.mock.calls[0]![0])).toMatch(/^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+\/git\/blobs$/);
  });

  it("khóa sai, khóa thiếu quyền, khóa loại cũ thì không cất", async () => {
    for (const [ma, cau, loi] of [
      [401, 401, "sai"],
      [403, 403, "khong-quyen"],
      [404, 403, "khong-quyen"],
      [500, 502, "mang"],
    ] as const) {
      giaGitHub(ma);
      const r = await POST(yc("phien", { method: "POST", body: KHOA }));
      expect([r.status, await r.json(), r.headers.get("set-cookie")]).toEqual([cau, { loi }, null]);
    }
    const f = giaGitHub(201);
    const r = await POST(yc("phien", { method: "POST", body: `ghp_${"a".repeat(36)}` }));
    expect([r.status, await r.json()]).toEqual([400, { loi: "loai-cu" }]);
    expect(f).not.toHaveBeenCalled();
  });

  it("biết máy đã vào chưa, thoát thì quên khóa", async () => {
    expect(await (await GET(yc("phien"))).json()).toMatchObject({ vao: false });
    expect(await (await GET(yc("phien", { cookie }))).json()).toMatchObject({ vao: true });
    expect((await DELETE(yc("phien", { method: "DELETE", cookie }))).headers.get("set-cookie")).toContain("Max-Age=0");
  });
});

describe("chặng chuyển tới GitHub", () => {
  it("gắn khóa, không trả khóa hay tiêu đề của GitHub về trang", async () => {
    const f = giaGitHub(200, { object: { sha: "a" } });
    const r = await github(yc("github/git/ref/heads/main", { cookie }), nguCanh("git/ref/heads/main"));
    expect(await r.json()).toEqual({ object: { sha: "a" } });
    expect(new Headers(f.mock.calls[0]![1]!.headers).get("authorization")).toBe(`Bearer ${KHOA}`);
    expect([...r.headers.keys()].sort()).toEqual(["cache-control", "content-type"]);
  });

  it("chưa vào, gọi từ web khác, gọi việc không cho thì dừng trước khi tới GitHub", async () => {
    const f = giaGitHub(200);
    const doc = (duong: string, them = {}) => github(yc(`github/${duong}`, them), nguCanh(duong));
    expect((await doc("git/ref/heads/main")).status).toBe(401);
    expect((await doc("git/ref/heads/main", { cookie, tu: "cross-site" })).status).toBe(403);
    expect((await doc("actions/secrets", { cookie })).status).toBe(400);
    const ghi = { method: "POST", cookie, body: '{"tree":[]}' };
    expect((await githubGhi(yc("github/git/trees", ghi), nguCanh("git/trees"))).status).toBe(400);
    for (const goi of [GET, POST, DELETE]) {
      const cach = goi === GET ? "GET" : goi === POST ? "POST" : "DELETE";
      expect((await goi(yc("phien", { method: cach, tu: "none" }))).status).toBe(403);
    }
    expect(f).not.toHaveBeenCalled();
  });

  it("khóa hết hạn thì quên luôn", async () => {
    giaGitHub(401);
    const r = await github(yc("github/git/ref/heads/main", { cookie }), nguCanh("git/ref/heads/main"));
    expect([r.status, r.headers.get("set-cookie")?.includes("Max-Age=0")]).toEqual([401, true]);
  });
});

describe("gửi ảnh và tách nền", () => {
  const anh = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]);
  const tach = (them = {}) => tachNen(yc("tach-nen", { method: "POST", cookie, body: anh, ...them }));
  const coImages = (loi = false) => {
    const nhan = vi.fn(async (x: ReadableStream) => {
      if (loi) throw new Error("9422");
      return { image: () => x };
    });
    cf.env = { IMAGES: { input: (x: ReadableStream) => ({ transform: () => ({ output: () => nhan(x) }) }) } };
    return nhan;
  };
  afterEach(() => void (cf.env = {}));

  it("ảnh đi thẳng tới GitHub, quá nặng thì dừng", async () => {
    const f = giaGitHub(201, { sha: "a" });
    const gui = (than: Uint8Array<ArrayBuffer>) =>
      githubGhi(yc("github/git/blobs", { method: "POST", cookie, body: than }), nguCanh("git/blobs"));
    // Trình duyệt đã gói ảnh thành JSON như GitHub đòi, xem duaLen trong goi.ts. Máy chủ chỉ chuyển nguyên gói đó.
    const goi = JSON.stringify({ encoding: "base64", content: btoa(String.fromCharCode(...anh)) });
    expect((await gui(new TextEncoder().encode(goi))).status).toBe(201);
    const di = f.mock.calls[0]![1]!;
    expect(new TextDecoder().decode(di.body as ArrayBuffer)).toBe(goi);
    expect(di.headers).toMatchObject({ "content-type": "application/json" });
    expect((await gui(new Uint8Array(KHOI_TOI_DA + 1))).status).toBe(400);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("khóa ghi được repo thì tách nền, trả về PNG", async () => {
    coImages();
    const f = giaGitHub(200, { permissions: { push: true } });
    const r = await tach();
    expect([r.status, r.headers.get("content-type")]).toEqual([200, "image/png"]);
    expect(new Uint8Array(await r.arrayBuffer())).toEqual(anh);
    expect(String(f.mock.calls[0]![0])).toMatch(/^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+$/);
  });

  it("khóa của người khác, khóa hết hạn, chưa vào, gọi từ web khác thì không tốn lượt", async () => {
    const dem = coImages();
    giaGitHub(200, { permissions: { push: false } });
    expect((await tach()).status).toBe(403);
    giaGitHub(401);
    expect((await tach()).headers.get("set-cookie")).toContain("Max-Age=0");
    expect((await tach({ cookie: "" })).status).toBe(401);
    expect((await tach({ tu: "cross-site" })).status).toBe(403);
    expect(dem).not.toHaveBeenCalled();
  });

  it("hết lượt hoặc không có Images thì báo 503", async () => {
    giaGitHub(200, { permissions: { push: true } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await tach()).status).toBe(503);
    coImages(true);
    expect((await tach()).status).toBe(503);
  });
});

describe("đọc sổ đếm", () => {
  const doc = (ngay: string, them = {}) => soLuot(yc(`so-luot?ngay=${ngay}`, { cookie, ...them }));
  const dong = { viec: "xem", trang: "/", kenh: "", luot: "8" };
  const coSo = (loi = false) => {
    const query = vi.fn(async (hoi: { query: string; params: object }) => {
      if (loi) throw new Error("hỏng");
      return { data: [dong, { viec: "la" }], hoi };
    });
    cf.env = { SO_DEM: { query } };
    return query;
  };
  afterEach(() => void (cf.env = {}));

  it("khóa ghi được repo thì trả số, dòng lạ bỏ qua", async () => {
    const query = coSo();
    giaGitHub(200, { permissions: { push: true } });
    const r = await doc("7");
    expect([r.status, r.headers.get("cache-control")]).toEqual([200, "no-store"]);
    expect(await r.json()).toEqual({ so: [{ ...dong, luot: 8 }] });
    expect(query.mock.calls[0]![0].query).not.toContain("ngay");
  });

  it("số ngày lạ, khóa của người khác, chưa vào, gọi từ web khác thì không hỏi sổ", async () => {
    const query = coSo();
    const f = giaGitHub(200, { permissions: { push: false } });
    for (const x of ["", "8", "7 OR 1=1"]) expect((await doc(encodeURIComponent(x))).status).toBe(400);
    expect(f).not.toHaveBeenCalled();
    expect((await doc("7")).status).toBe(403);
    expect((await doc("7", { cookie: "" })).status).toBe(401);
    expect((await doc("7", { tu: "cross-site" })).status).toBe(403);
    expect(query).not.toHaveBeenCalled();
  });

  it("không có sổ hoặc sổ hỏng thì báo 503", async () => {
    giaGitHub(200, { permissions: { push: true } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await doc("30")).status).toBe(503);
    coSo(true);
    expect((await doc("30")).status).toBe(503);
  });
});
