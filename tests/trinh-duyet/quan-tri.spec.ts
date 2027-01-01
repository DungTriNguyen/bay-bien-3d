import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Trang quản trị chạy với GitHub giả ngay trong trình duyệt, không khóa thật và không ghi gì lên repo. */
const KHOA = `github_pat_${"x".repeat(40)}`;
const SHOP = "src/content/shop.json";
const KHOAN = "src/content/dieu-khoan.json";
const ma = (n: number) => n.toString(16).padStart(40, "0");
const noiDungThat = () => Object.fromEntries([SHOP, KHOAN].map((t) => [t, readFileSync(t, "utf8")]));

type Commit = { ma: string; tep: Record<string, string>; loi: string; luc: string };

async function giaGitHub(page: Page, { vao = true, ban = "" } = {}) {
  const gia = {
    vao,
    ban,
    hetHan: false,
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
    if (duong === "git/trees") {
      const { base_tree, tree } = than as unknown as { base_tree: string; tree: { path: string; content: string }[] };
      const moi = ma(1000 + gia.cay.size);
      gia.cay.set(moi, { ...tim(base_tree).tep, ...Object.fromEntries(tree.map((x) => [x.path, x.content])) });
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

const mo = async (page: Page) => {
  await page.goto("/quan-tri");
  await expect(page.getByLabel("Zalo")).toBeVisible();
};
const thanh = (page: Page) => page.getByRole("region", { name: "Đưa lên web" });
const dua = (page: Page) => thanh(page).getByRole("button", { name: "Đưa lên web" }).click();
const docShop = (c: Commit) => JSON.parse(c.tep[SHOP]!);
const docKhoan = (c: Commit) => JSON.parse(c.tep[KHOAN]!);

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("chưa có khóa thì chỉ thấy phần vào, dán khóa đúng mới vào được", async ({ page }) => {
  await giaGitHub(page, { vao: false });
  await page.goto("/quan-tri");
  const tao = page.getByRole("link", { name: "Mở GitHub để tạo khóa" });
  const link = new URL((await tao.getAttribute("href"))!);
  expect(link.origin + link.pathname).toBe("https://github.com/settings/personal-access-tokens/new");
  expect(link.searchParams.get("contents")).toBe("write");
  await expect(page.getByLabel("Zalo")).toHaveCount(0);

  const o = page.getByLabel("Khóa GitHub");
  const vao = page.getByRole("button", { name: "Vào", exact: true });
  for (const [khoa, cau] of [
    ["mat-khau", "Khóa chưa đúng"],
    [`ghp_${"a".repeat(36)}`, "khóa loại cũ"],
    [`${KHOA}y`, "Khóa chưa đúng"],
  ] as const) {
    await o.fill(khoa);
    await vao.click();
    await expect(page.getByRole("alert").filter({ hasText: cau })).toBeVisible();
  }
  await o.fill(`  ${KHOA} `);
  await vao.click();
  await expect(page.getByRole("heading", { level: 1, name: "Thông tin shop" })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + document.cookie)).not.toContain("github_pat_");

  await page.getByRole("button", { name: "Thoát" }).click();
  await expect(o).toBeVisible();
});

test("sửa link và mức cọc, đưa lên một lần, web đổi thì báo", async ({ page }) => {
  const gia = await giaGitHub(page);
  await mo(page);
  await expect(thanh(page)).toBeHidden();
  await page.getByLabel("Zalo").fill("0912 345 678");
  await expect(page.getByRole("link", { name: "Mở thử zalo.me/0912345678" })).toBeVisible();
  await page.getByLabel("Đặt cọc").fill("30");
  await expect(thanh(page)).toContainText("Đã sửa: Zalo, Đặt cọc.");
  await dua(page);

  await expect(thanh(page)).toContainText("Web đang dựng bản mới");
  expect(gia.commit).toHaveLength(2);
  const moi = gia.commit[1]!;
  expect(moi.loi).toBe("chore(noi-dung): sửa thông tin shop\n\nZalo, Đặt cọc");
  expect(docShop(moi).kenh.zalo).toBe("https://zalo.me/0912345678");
  expect(docKhoan(moi)).toEqual({
    ...docKhoan(gia.commit[0]!),
    datCocPhanTram: 30,
    capNhat: new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10),
  });
  await expect(page.getByLabel("Zalo")).toHaveValue("https://zalo.me/0912345678");

  // Đóng trang rồi mở lại thì vẫn theo dõi tiếp. Web còn chạy bản trước thì chưa báo xong.
  gia.ban = gia.commit[0]!.ma;
  // Đợi trang so xong với bản trước rồi mới đổi bản, không thì lượt hỏi đang chạy dở đã thấy bản mới.
  const soXong = page.waitForResponse((r) => r.url().includes("/compare/"));
  await page.reload();
  await soXong;
  await expect(thanh(page)).toContainText("Web đang dựng bản mới");
  // Có PR khác gộp ngay sau đó, web dựng thẳng bản mới hơn thì lần sửa này cũng đã lên.
  gia.nguoiKhac(KHOAN, moi.tep[KHOAN]!);
  gia.ban = gia.commit.at(-1)!.ma;
  await page.reload();
  await expect(thanh(page)).toContainText("Web đã đổi sang bản mới");
});

test("chỉ sửa một tệp thì chỉ ghi tệp đó", async ({ page }) => {
  const gia = await giaGitHub(page);
  await mo(page);
  const ghi = page.waitForRequest((r) => r.url().endsWith("/git/trees"));
  await page.getByLabel("Tên người bán").fill("Nguyễn Văn Mẫu");
  await dua(page);
  expect((await ghi).postDataJSON().tree.map((t: { path: string }) => t.path)).toEqual([SHOP]);
  await expect.poll(() => gia.commit.length).toBe(2);
});

test("ô sai thì báo ngay cạnh ô và không đưa lên", async ({ page }) => {
  const gia = await giaGitHub(page);
  await mo(page);
  await page.getByLabel("Messenger").fill("https://www.facebook.com/share/1AbCd/");
  // Đang gõ dở thì chưa báo, sang ô khác mới báo.
  await expect(page.getByText("Link chia sẻ thì không dùng được")).toHaveCount(0);
  await page.getByLabel("Giao lâu nhất").fill("0");
  await expect(page.getByText("Link chia sẻ thì không dùng được")).toBeVisible();
  await dua(page);
  await expect(page.getByText("số đầu không lớn hơn số sau")).toBeVisible();
  await expect(page.getByLabel("Messenger")).toBeFocused();
  await expect(thanh(page)).toContainText("Còn ô chưa đúng");
  expect(gia.commit).toHaveLength(1);
});

test("phần đang sửa còn nguyên khi đóng trang, khi khóa hết hạn, và bỏ được", async ({ page }) => {
  const gia = await giaGitHub(page);
  await mo(page);
  await page.getByLabel("Địa chỉ").fill("12 Đường Mẫu, Phường Mẫu, Hà Nội");
  await page.reload();
  await expect(page.getByLabel("Địa chỉ")).toHaveValue("12 Đường Mẫu, Phường Mẫu, Hà Nội");

  gia.hetHan = true;
  await dua(page);
  await expect(page.getByText("Khóa cũ đã hết hạn")).toBeVisible();
  gia.hetHan = false;
  await page.getByLabel("Khóa GitHub").fill(KHOA);
  await page.getByRole("button", { name: "Vào", exact: true }).click();
  await expect(page.getByLabel("Địa chỉ")).toHaveValue("12 Đường Mẫu, Phường Mẫu, Hà Nội");

  await page.getByRole("button", { name: "Bỏ phần đã sửa" }).click();
  await expect(page.getByLabel("Địa chỉ")).toHaveValue(docShop(gia.commit[0]!).nguoiBan.diaChi ?? "");
  await expect(thanh(page)).toBeHidden();
});

test("có người sửa trước thì lấy bản mới, giữ phần đang gõ, không ghi đè", async ({ page }) => {
  const gia = await giaGitHub(page);
  await mo(page);
  await page.getByLabel("Telegram").fill("@ten_shop");
  const khac = { ...docShop(gia.commit[0]!) };
  khac.kenh = { ...khac.kenh, zalo: "https://zalo.me/0987654321" };
  gia.nguoiKhac(SHOP, JSON.stringify(khac, null, 2));
  await dua(page);
  await expect(thanh(page)).toContainText("vừa được đổi ở nơi khác");
  await expect(page.getByLabel("Zalo")).toHaveValue("https://zalo.me/0987654321");
  await expect(page.getByLabel("Telegram")).toHaveValue("@ten_shop");
  expect(gia.commit).toHaveLength(2);

  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(3);
  expect(docShop(gia.commit[2]!).kenh).toMatchObject({
    zalo: "https://zalo.me/0987654321",
    telegram: "https://t.me/ten_shop",
  });
});

test("lấy lại bản cũ thì điền vào các ô, bấm đưa lên mới đổi web", async ({ page }) => {
  const gia = await giaGitHub(page);
  const dau = gia.commit[0]!;
  gia.commit.push({
    ma: ma(2),
    tep: { ...dau.tep, [KHOAN]: JSON.stringify({ ...docKhoan(dau), datCocPhanTram: 99 }) },
    loi: "chore(noi-dung): sửa thông tin shop\n\nĐặt cọc",
    luc: "2027-01-01T16:50:00Z",
  });
  // Bản đầu có từ trước khi web có tệp thông tin shop.
  delete dau.tep[SHOP];
  await mo(page);
  await expect(page.getByLabel("Đặt cọc")).toHaveValue("99");
  await page.getByRole("button", { name: "Xem các bản cũ" }).click();
  const ds = page.getByRole("listitem");
  await expect(ds.first()).toContainText("Đặt cọc");
  await expect(ds.first()).toContainText("Đang dùng");
  await expect(ds.nth(1)).toContainText("bản đầu");
  await ds
    .nth(1)
    .getByRole("button", { name: /^Lấy lại/ })
    .click();
  await expect(page.getByLabel("Đặt cọc")).toHaveValue(String(docKhoan(dau).datCocPhanTram));
  await expect(thanh(page)).toContainText("Đã sửa: Đặt cọc.");
  expect(gia.commit).toHaveLength(2);
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(3);
  expect(docKhoan(gia.commit[2]!).datCocPhanTram).toBe(docKhoan(dau).datCocPhanTram);
});

test("trang quản trị không lên Google, không đếm lượt, không có link dẫn tới", async ({ page, request }) => {
  const dem: string[] = [];
  page.on("request", (r) => void (r.url().endsWith("/api/dem") && dem.push(r.url())));
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  const r = await page.goto("/quan-tri", { waitUntil: "networkidle" });
  expect(r!.headers()["x-robots-tag"]).toContain("noindex");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  expect(dem).toEqual([]);
  expect(await (await request.get("/")).text()).not.toContain("/quan-tri");
});

test("máy chủ không cho ai chưa vào, hay web khác, gọi tới GitHub", async ({ request }) => {
  const doc = (headers: Record<string, string>, duong = "git/ref/heads/main") =>
    request.get(`/api/quan-tri/github/${duong}`, { headers }).then((r) => r.status());
  const cookie = `khoa-quan-tri=${KHOA}`;
  expect(await doc({})).toBe(403);
  expect(await doc({ "sec-fetch-site": "same-origin" })).toBe(401);
  expect(await doc({ "sec-fetch-site": "cross-site", cookie })).toBe(403);
  expect(await doc({ "sec-fetch-site": "same-origin", cookie }, "actions/secrets")).toBe(400);
});

for (const [rong, giaoDien] of [
  [360, "sang"],
  [390, "toi"],
  [1440, "sang"],
] as const)
  for (const vao of [false, true])
    test(`${rong} px, ${giaoDien}, ${vao ? "đã vào" : "chưa vào"}: không tràn ngang, đạt tiếp cận`, async ({
      page,
    }) => {
      await giaGitHub(page, { vao });
      await page.setViewportSize({ width: rong, height: 800 });
      await page.addInitScript((gd) => localStorage.setItem("p4-giao-dien", gd), giaoDien);
      await page.goto("/quan-tri");
      if (vao) {
        await page.getByLabel("Zalo").fill("sai");
        await page.getByLabel("Messenger").fill("ten.shop");
        await page.getByRole("button", { name: "Xem các bản cũ" }).click();
        await expect(page.getByRole("listitem").first()).toBeVisible();
      } else await expect(page.getByLabel("Khóa GitHub")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      const nho = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("button, a, input:not([type=checkbox]), textarea")]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
          .map((e) => e.textContent || e.id),
      );
      expect(nho).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
