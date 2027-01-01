import { expect, test } from "@playwright/test";
import { gia, monCuoi, monDau, nhomDau, tenMonEn } from "./trang";

const maytinh = { width: 1440, height: 900 };

test("mặc định là tiếng Việt, kể cả khi máy dùng tiếng Anh", async ({ browser }) => {
  const may = await browser.newContext({ locale: "en-US" });
  const page = await may.newPage();
  await page.goto("/");
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await may.close();
});

test("đổi sang tiếng Anh rồi đổi lại vẫn ở đúng món, giữ phần sau dấu hỏi", async ({ page }) => {
  await page.setViewportSize(maytinh);
  await page.goto(`/mon/${monDau.slug}?mau=${monDau.mau.at(-1)}&sl=3`, { waitUntil: "networkidle" });
  await page.locator("header").getByRole("link", { name: "Read this page in English" }).click();
  await expect(page).toHaveURL(new RegExp(`/en/mon/${monDau.slug}\\?mau=.*sl=3`));
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(tenMonEn(monDau.slug));
  await expect(page.locator("main")).toContainText(gia(monDau, 3, "en"));

  await page.locator("header").getByRole("link", { name: "Đọc trang này bằng tiếng Việt" }).click();
  await expect(page).toHaveURL(new RegExp(`:\\d+/mon/${monDau.slug}\\?mau=.*sl=3`));
  await expect(page.locator("main")).toContainText(gia(monDau, 3));
});

test("đang xem tiếng Anh thì bấm link nào cũng vẫn là tiếng Anh", async ({ page }) => {
  await page.setViewportSize(maytinh);
  for (const duong of ["/en", `/en/mon/${monCuoi.slug}`, "/en/cach-dat"]) {
    await page.goto(duong);
    const lac = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>("a[href^='/']")]
        .filter((a) => a.hreflang !== "vi")
        .map((a) => a.getAttribute("href")!)
        .filter((h) => !/^\/en(\/|$|[?#])/.test(h)),
    );
    expect(lac, duong).toEqual([]);
  }
  await page.locator("header").getByRole("link", { name: "All items" }).click();
  await expect(page).toHaveURL(/\/en\/mon$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("lời nhắn đặt món viết bằng tiếng Anh, link trong đó mở bản tiếng Anh", async ({ page }) => {
  await page.goto(`/en/mon/${monDau.slug}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "One more" }).click();
  await page.getByRole("button", { name: "Message us to order this" }).click();
  const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
  expect(tin).toContain(tenMonEn(monDau.slug));
  expect(tin).toContain(gia(monDau, 2, "en"));
  expect(tin).not.toMatch(/Chữ cần khắc|Số lượng|Màu/);
  const link = new URL(/https?:\/\/\S+/.exec(tin)![0]);
  expect(link.pathname).toBe(`/en/mon/${monDau.slug}`);
  // Cùng một trang, chỉ khác phần sau dấu hỏi: đợi mạng rảnh ở đây thì Playwright treo.
  await page.goto(link.pathname + link.search);
  await expect(page.locator("main")).toContainText(gia(monDau, 2, "en"));
});

test("món đã lưu ở bản tiếng Việt vẫn còn khi sang tiếng Anh", async ({ page }) => {
  await page.goto(`/mon/${monDau.slug}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Lưu vào danh sách/ }).click();
  await page.goto("/en/danh-sach", { waitUntil: "networkidle" });
  await expect(page.locator("main")).toContainText(tenMonEn(monDau.slug));
});

test("điện thoại đổi ngôn ngữ trong thực đơn", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const duong = nhomDau ? `/chu-de/${nhomDau.slug}` : `/mon/${monDau.slug}`;
  await page.goto(duong, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Mở thực đơn" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(new RegExp(`/en${duong}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("địa chỉ sai thì báo bằng cả hai thứ tiếng, nút đổi ngôn ngữ về trang chủ", async ({ page }) => {
  await page.setViewportSize(maytinh);
  const r = await page.goto("/en/khong-co-trang-nay");
  expect(r!.status()).toBe(404);
  await expect(page.locator("main")).toContainText("Không có trang này");
  await expect(page.locator("main")).toContainText("Page not found");
  await expect(page.locator("main").getByRole("link", { name: "All items" })).toHaveAttribute("href", "/en/mon");
  await expect(page.locator("header").getByRole("link", { name: "Read this page in English" })).toHaveAttribute(
    "href",
    "/en",
  );
});
