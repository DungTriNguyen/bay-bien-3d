import { expect, test, type Page } from "@playwright/test";
import brand from "../../brand/brand.json" with { type: "json" };

const mauNen = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const mauThanh = (page: Page) => page.locator('meta[name="theme-color"]').getAttribute("content");
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;
const SANG = brand.themes.sang.tokens.nen;
const TOI = brand.themes.toi.tokens.nen;

test("mặc định là giao diện sáng, kể cả khi máy đang để tối", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/mon");
  expect(await mauNen(page)).toBe(rgb(SANG));
});

test("đổi sang tối thì nhớ cho trang sau và lần sau", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/mon");
  await page.getByRole("button", { name: "Đổi sang giao diện tối" }).click();
  expect(await mauNen(page)).toBe(rgb(TOI));
  await expect.poll(() => mauThanh(page)).toBe(TOI);
  await page.locator("header nav a[href='/cach-dat']").click();
  await expect(page).toHaveURL(/\/cach-dat$/);
  expect(await mauNen(page)).toBe(rgb(TOI));
  await page.reload();
  expect(await mauNen(page)).toBe(rgb(TOI));
  await page.getByRole("button", { name: "Đổi sang giao diện sáng" }).click();
  expect(await mauNen(page)).toBe(rgb(SANG));
});

test("mở lại trang thì tối ngay từ khung hình đầu, không nháy màu sáng", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("p4-giao-dien", "toi"));
  // Chặn mã của web: chỉ còn đoạn đặt giao diện nằm sẵn trong trang.
  await page.route(/\/_next\/static\/.*\.js/, (r) => r.abort());
  await page.goto("/");
  expect(await mauNen(page)).toBe(rgb(TOI));
});
