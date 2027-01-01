import { expect, test } from "@playwright/test";
import { cao, dsMon, gia, monCuaNhom, monDau, monNhieuMau, monSapCo, nhomDau, tenMau } from "./trang";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("chọn màu, số lượng thì giá và mã đổi, lời nhắn ghi đủ, link mở lại đúng bản đó", async ({ page }) => {
  const mon = monNhieuMau ?? monDau;
  const mau = tenMau(mon.mau.at(-1)!);
  await page.goto(`/mon/${mon.slug}`, { waitUntil: "networkidle" });
  if (mon.mau.length > 1) await page.getByRole("radio", { name: mau, exact: true }).check({ force: true });
  await page.getByRole("button", { name: "Thêm một" }).click();
  await expect(page.locator("main")).toContainText(gia(mon, 2));
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
  expect(tin).toContain(`${mon.ten} (${mon.ma})`);
  expect(tin).toContain(`Màu: ${mau}. Số lượng: 2`);
  expect(tin).not.toContain("Chữ cần khắc");
  const ma = /Mã đối chiếu: (\S+)/.exec(tin)![1]!;
  const link = new URL(/Xem lại: (\S+)/.exec(tin)![1]!);

  // Cùng một trang, chỉ khác phần sau dấu hỏi: đợi mạng rảnh ở đây thì Playwright treo.
  await page.goto(link.pathname + link.search);
  await expect(page.locator("main")).toContainText(ma);
  await expect(page.locator("main")).toContainText(gia(mon, 2));
});

test("link sửa bậy thì vẫn mở được bản mặc định", async ({ page }) => {
  await page.goto(`/mon/${monDau.slug}?ten=%3Cimg%20src%3Dx%3E&kieu=la&mau=khong-co&sl=-5`, {
    waitUntil: "networkidle",
  });
  expect(await page.locator("main img[src=x]").count()).toBe(0);
  await page.getByRole("button", { name: "Nhắn shop đặt món này" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(
    new RegExp(`Màu: ${tenMau(monDau.mau[0]!)}\\. Số lượng: 1`),
  );
});

test("món sắp có không cho đặt, chỉ nhận báo tin", async ({ page }) => {
  test.skip(!monSapCo, "Hiện không có món nào sắp có");
  await page.goto(`/mon/${monSapCo!.slug}`);
  await expect(page.locator("main")).toContainText("chưa nhận đặt");
  await expect(page.getByRole("button", { name: "Nhắn shop đặt món này" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Bày thử lên kệ" })).toHaveCount(0);
  await page.getByRole("button", { name: "Báo tôi khi có món này" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(/nhận đặt thì báo mình/);
});

test("thực đơn điện thoại mở, đóng bằng Esc, chọn thì sang trang", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const mo = page.getByRole("button", { name: "Mở thực đơn" });
  await mo.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(mo).toBeFocused();
  await mo.click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: nhomDau?.ten ?? "Cách đặt", exact: true })
    .click();
  await expect(page).toHaveURL(nhomDau ? `/chu-de/${nhomDau.slug}` : "/cach-dat");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("thẻ món ghi chiều cao, lọc được theo nhóm khi có nhóm", async ({ page }) => {
  await page.goto("/mon", { waitUntil: "networkidle" });
  const the = page.locator(".luoi-mon > li");
  await expect(the).toHaveCount(dsMon.length);
  await expect(the.filter({ hasText: monDau.ten }).first()).toContainText(cao(monDau));
  if (!nhomDau) return expect(page.locator(".nut-loc")).toHaveCount(0);
  await page.getByRole("button", { name: nhomDau.ten, exact: true }).click();
  await expect(the).toHaveCount(monCuaNhom(nhomDau.slug).length);
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("vẫn đọc được giá, số đo và link sang trang khác", async ({ page }) => {
    await page.goto(`/mon/${monDau.slug}`);
    await expect(page.locator("main")).toContainText(gia(monDau));
    await expect(page.locator("main dl")).toContainText(/Ngang .* cm, sâu .* cm, cao .* cm/);
    await page.goto("/mon");
    await expect(page.locator(".luoi-mon a")).toHaveCount(dsMon.length);
  });
});
