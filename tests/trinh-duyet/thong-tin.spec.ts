import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dinhDangTien } from "@/domain/gia";
import { dsMon, monCuoi, monDau, tenMau } from "./trang";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

/** Hai món khác nhau, một món đặt nhiều cái. */
const [mot, hai] = [monDau, monCuoi];

test("lưu hai món, sửa số lượng, gửi shop một lời nhắn", async ({ page }) => {
  await page.goto(`/mon/${mot.slug}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  await expect(page.locator("main")).toContainText("Danh sách của bạn có 1 món");
  await page.goto(`/mon/${hai.slug}?sl=3`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  await page.getByRole("link", { name: "Xem danh sách" }).click();

  await expect(page).toHaveURL(/\/danh-sach$/);
  const dong = page.locator("main li").filter({ hasText: mot.ten });
  await dong.getByRole("button", { name: "Thêm một" }).click();
  await expect(page.locator("main")).toContainText(dinhDangTien(mot.gia * 2 + hai.gia * 3, "vi"));
  await page.getByRole("button", { name: "Gửi shop cả 2 món" }).click();
  const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
  expect(tin).toContain(`1. ${mot.ten} (${mot.ma})\nMàu ${tenMau(mot.mau[0]!).toLowerCase()}, số lượng 2`);
  expect(tin).toContain(`2. ${hai.ten} (${hai.ma})`);
  await page.keyboard.press("Escape");

  await page.reload();
  await expect(dong.getByRole("status").or(dong.locator("output"))).toHaveText("2");
  await dong.getByRole("button", { name: /^Bỏ/ }).click();
  await expect(dong).toHaveCount(0);
  await page.getByRole("button", { name: /^Bỏ/ }).click();
  await expect(page.getByRole("heading", { name: "Chưa lưu món nào" })).toBeVisible();
});

test("danh sách có món thì không tràn ngang và đạt tiếp cận ở 360 px", async ({ page }) => {
  // Lấy món tên dài nhất, vì đó là món dễ làm tràn khung nhất.
  const dai = dsMon.filter((m) => m.trangThai === "nhan-dat").sort((a, b) => b.ten.length - a.ten.length)[0]!;
  const khac = dai === mot ? hai : mot;
  const luu = (m: typeof dai, soLuong: number) => ({ slug: m.slug, chon: { chu: "", mau: m.mau[0], soLuong } });
  await page.addInitScript(
    (x) => localStorage.setItem("p4-danh-sach", x),
    JSON.stringify([luu(dai, 99), luu(khac, 1)]),
  );
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/danh-sach", { waitUntil: "networkidle" });
  await expect(page.locator("main li").filter({ has: page.locator("output") })).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
});

test("danh sách trong máy bị hỏng thì trang vẫn mở được", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("p4-danh-sach", '[{"slug":"khong-co","chon":{}},7'));
  await page.goto("/danh-sach");
  await expect(page.getByRole("heading", { name: "Chưa lưu món nào" })).toBeVisible();
});

test("món shop không còn nhận thì khách dọn được khỏi danh sách", async ({ page }) => {
  await page.goto("/danh-sach");
  const chon = { chu: "", mau: mot.mau[0], soLuong: 1 };
  await page.evaluate(
    (x) => localStorage.setItem("p4-danh-sach", x),
    JSON.stringify([
      { slug: "mon-cu", chon },
      { slug: mot.slug, chon },
    ]),
  );
  // Không đợi mạng rảnh: tải lại lúc trang cũ còn đang tải trước thì Playwright đếm sót, đợi mãi không xong.
  await page.reload();
  await expect(page.locator("main")).toContainText("1 món đã lưu nay shop không còn nhận");
  await page.getByRole("button", { name: "Dọn món đó" }).click();
  await expect(page.locator("main")).not.toContainText("không còn nhận");
  await expect(page.getByRole("button", { name: "Gửi shop món này" })).toBeVisible();
  const con = await page.evaluate(() => localStorage.getItem("p4-danh-sach"));
  expect(con).not.toContain("mon-cu");
});

test("trang làm riêng ghép các ô thành lời nhắn", async ({ page }) => {
  await page.goto("/lam-rieng", { waitUntil: "networkidle" });
  await page.getByLabel("Bạn cần món gì").fill("Chậu thấp hơn");
  await page.getByLabel(/^Số đo chỗ đặt/).fill("dài 60, sâu 22, cao 28 cm");
  await page.getByLabel("Cần trước ngày").fill("2027-03-08");
  await page.getByRole("button", { name: "Soạn lời nhắn" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(/Cần trước ngày: 8\/3\/2027$/);
  await page.keyboard.press("Escape");
  await page.getByRole("radio", { name: "Hình phác tay" }).check();
  await page.getByRole("button", { name: "Soạn lời nhắn" }).click();
  await expect(page.getByRole("dialog").getByRole("textbox")).toHaveValue(
    /Món: Chậu thấp hơn\nSố đo chỗ đặt \(dài, sâu, cao\): dài 60, sâu 22, cao 28 cm\nCần trước ngày: 8\/3\/2027\n\nMình gửi hình phác tay/,
  );
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("chính sách, hỏi đáp vẫn đọc được", async ({ page }) => {
    await page.goto("/chinh-sach/doi-tra");
    await expect(page.locator("main")).toContainText("trong 7 ngày");
    await page.goto("/hoi-dap");
    await expect(page.locator("details")).not.toHaveCount(0);
    await page.goto("/danh-sach");
    await expect(page.locator("main")).toContainText("cần bật JavaScript");
  });
});

test("bộ nhớ đầy giữa chừng thì danh sách vẫn giữ số vừa sửa", async ({ page }) => {
  for (const m of [mot, hai]) {
    await page.goto(`/mon/${m.slug}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Lưu vào danh sách" }).click();
  }
  await page.getByRole("link", { name: "Xem danh sách" }).click();
  const dong = (m: typeof mot) => page.locator("main li").filter({ hasText: m.ten });
  await expect(dong(hai).locator("output")).toHaveText("1");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("đầy", "QuotaExceededError");
    };
  });
  await dong(mot).getByRole("button", { name: "Thêm một" }).click();
  await dong(hai).getByRole("button", { name: "Thêm một" }).click();
  await expect(dong(hai).locator("output")).toHaveText("2");
  await expect(dong(mot).locator("output")).toHaveText("2");
});
