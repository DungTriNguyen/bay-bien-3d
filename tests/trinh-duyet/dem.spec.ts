import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

/** Web không đếm máy chạy tự động, nên bài thử phải giả làm khách. */
async function nghe(page: Page) {
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }));
  const luot: unknown[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/dem")) luot.push(r.postDataJSON());
  });
  return luot;
}

test("đếm lượt xem khi mở trang và khi chuyển trang, không gửi phần sau dấu hỏi", async ({ page }) => {
  const luot = await nghe(page);
  await page.goto("/?ten=An", { waitUntil: "networkidle" });
  expect(luot).toEqual([{ viec: "xem", trang: "/", kenh: "" }]);
  await page.locator('main a[href^="/ke/"]').first().click();
  await page.waitForURL("**/ke/**");
  await expect.poll(() => luot.length).toBe(2);
  expect(luot[1]).toEqual({ viec: "xem", trang: new URL(page.url()).pathname, kenh: "" });
});

test("đếm lượt mở hộp nhắn và lượt chép, không gửi tên hay lời nhắn", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const luot = await nghe(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Nhắn shop cả kệ" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: /^Chép/ }).click();
  await expect.poll(() => luot.length).toBe(3);
  expect(luot.slice(1)).toEqual([
    { viec: "nhan", trang: "/", kenh: "" },
    { viec: "gui", trang: "/", kenh: "chep" },
  ]);
});

test("máy chạy tự động thì không đếm", async ({ page }) => {
  let so = 0;
  page.on("request", (r) => void (r.url().endsWith("/api/dem") && so++));
  await page.goto("/", { waitUntil: "networkidle" });
  expect(so).toBe(0);
});

test("chỗ nhận lượt chỉ nhận đúng mẫu và chỉ từ web này", async ({ request }) => {
  const gui = (data: string, headers = {}) => request.post("/api/dem", { data, headers }).then((r) => r.status());
  expect(await gui('{"viec":"xem","trang":"/"}')).toBe(204);
  expect(await gui('{"viec":"xem","trang":"/xem-ke?k=1"}')).toBe(400);
  expect(await gui("{")).toBe(400);
  expect(await gui('{"viec":"xem","trang":"/"}', { "sec-fetch-site": "cross-site" })).toBe(403);
  expect((await request.get("/api/dem")).status()).toBe(405);
});
