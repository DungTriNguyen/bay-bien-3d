import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { dua, giaGitHub, ma, thanh, type Commit } from "./gia-github";

const MON = "src/content/mon.json";
const MON_EN = "src/content/en/mon.json";
const NHOM = "src/content/chu-de.json";

type Mon = { slug: string; ten: string; gia: number; mau: string[]; dip: string[]; trangThai: string; luuY: string[] };
const doc = <T = never>(c: Commit, tep: string) => JSON.parse(c.tep[tep]!) as T;
const dsMon = (c: Commit) => doc<Mon[]>(c, MON);
const trenKe = (c: Commit) =>
  doc<{ ten: string; mon: { slug: string }[] }[]>(c, "src/content/ke.json").map((k) => ({
    ten: k.ten,
    mon: k.mon.map((m) => m.slug),
  }));
const hang = (page: Page, ten: string) => page.getByRole("link", { name: new RegExp(`^${ten}`) });
const o = (page: Page, ten: string) => page.getByLabel(ten, { exact: true });
const homNay = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);

async function mo(page: Page) {
  const gia = await giaGitHub(page);
  const dau = gia.commit[0]!;
  await page.goto("/quan-tri");
  await page.getByRole("navigation", { name: "Các phần quản trị" }).getByRole("link", { name: "Món" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Món" })).toBeVisible();
  return { gia, dau, mon: dsMon(dau) };
}

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("sửa hai món rồi đưa lên một lần, chỉ đổi đúng chỗ đã sửa", async ({ page }) => {
  const { gia, dau, mon } = await mo(page);
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("link") })).toHaveCount(mon.length);
  const [a, b] = [mon[0]!, mon[1]!];

  await hang(page, a.ten).click();
  await expect(page.getByRole("heading", { level: 1, name: a.ten })).toBeVisible();
  await o(page, "Giá").fill("155k");
  await expect(page.getByText("Khách thấy: 155.000đ")).toBeVisible();
  await o(page, "Tên món").fill("Tên thử");
  // Đổi tiếng Việt thì ô tiếng Anh tự mở ra để xem lại.
  const anh = o(page, "Tên món tiếng Anh");
  await expect(anh).toBeVisible();
  await expect(thanh(page)).toContainText("Chưa xem lại tiếng Anh");
  await expect(page.getByRole("link", { name: "Dịch thử bằng Google" }).first()).toHaveAttribute("href", /text=T/);
  await anh.fill("Trial name");
  await expect(thanh(page)).not.toContainText("Chưa xem lại tiếng Anh");

  // Nút quay lại của điện thoại đưa về danh sách, phần đang sửa vẫn còn, kể cả khi tải lại trang.
  await page.goBack();
  await expect(hang(page, "Tên thử")).toContainText("155.000đ");
  await page.reload();
  await expect(hang(page, "Tên thử")).toContainText("Đã sửa");

  await hang(page, b.ten).click();
  await o(page, "Lưu ý").fill(b.luuY.map((x) => `${x} thêm`).join("\n\n"));
  await expect(thanh(page)).toContainText(`Đã sửa: ${a.ten} (Giá, Tên món, Tên món tiếng Anh), ${b.ten} (Lưu ý).`);
  await dua(page);
  await expect(thanh(page)).toContainText("Web đang dựng bản mới");

  const moi = gia.commit[1]!;
  expect(moi.loi).toBe(`chore(noi-dung): sửa món\n\n${a.ten} (Giá, Tên món, Tên món tiếng Anh); ${b.ten} (Lưu ý)`);
  expect(dsMon(moi)).toEqual([
    { ...a, gia: 155000, ten: "Tên thử", capNhat: homNay() },
    { ...b, luuY: b.luuY.map((x) => `${x} thêm`), capNhat: homNay() },
    ...mon.slice(2),
  ]);
  const [enCu, enMoi] = [dau, moi].map((c) => doc<Record<string, object>>(c, MON_EN)) as [object, object];
  expect(enMoi).toEqual({
    ...enCu,
    [a.slug]: { ...(enCu as Record<string, object>)[a.slug], ten: "Trial name" },
  });
  expect(moi.tep[NHOM]).toBe(dau.tep[NHOM]);
  await expect(o(page, "Lưu ý")).toHaveValue(new RegExp("thêm$"));
});

test("còn ô sai thì mở đúng món, đưa tới đúng ô và không đưa lên", async ({ page }) => {
  const { gia, mon } = await mo(page);
  const m = mon.at(-1)!;
  await hang(page, m.ten).click();
  await o(page, "Giá").fill("chưa biết");
  await page.getByRole("link", { name: "Tất cả món" }).click();
  await expect(hang(page, m.ten)).toContainText("Còn ô chưa đúng");
  await dua(page);
  await expect(o(page, "Giá")).toBeFocused();
  await expect(page.getByText("Ghi giá bằng số")).toBeVisible();
  await o(page, "Giá").fill("");
  await o(page, "Giá").fill(String(m.gia));
  await expect(thanh(page)).toBeHidden();

  // Ô tiếng Anh đang gập mà sai thì tự mở ra.
  await page.getByText("Tiếng Anh", { exact: true }).first().click();
  await o(page, "Tên món tiếng Anh").fill("Chậu cây");
  await dua(page);
  await expect(o(page, "Tên món tiếng Anh")).toBeFocused();
  await expect(page.getByText("Ô này còn chữ tiếng Việt")).toBeVisible();
  expect(gia.commit).toHaveLength(1);
});

test("món đang đứng trên kệ bày sẵn thì chưa chuyển sang Sắp có được", async ({ page }) => {
  const { gia, dau, mon } = await mo(page);
  const ke = trenKe(dau);
  const m = mon.find((x) => x.trangThai === "nhan-dat" && ke.some((k) => k.mon.includes(x.slug)))!;
  await hang(page, m.ten).click();
  await page.getByRole("radio", { name: "Sắp có" }).check();
  await expect(page.getByText(`Kệ bày sẵn “${ke.find((k) => k.mon.includes(m.slug))!.ten}”`)).toBeVisible();
  await dua(page);
  await expect(thanh(page)).toContainText("Còn ô chưa đúng");
  expect(gia.commit).toHaveLength(1);
});

test("mở bán món sắp có và cho rời nhóm", async ({ page }) => {
  const { gia, dau, mon } = await mo(page);
  const m = mon.find((x) => x.trangThai === "sap-co" && x.dip.length);
  test.skip(!m, "không còn món sắp có");
  const nhom = doc<{ slug: string; ten: string }[]>(dau, NHOM);
  await hang(page, m!.ten).click();
  await page.getByRole("radio", { name: "Nhận đặt" }).check();
  for (const d of nhom.filter((d) => m!.dip.includes(d.slug)))
    await page.getByRole("checkbox", { name: d.ten }).uncheck();
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(2);
  const moi = gia.commit[1]!;
  expect(dsMon(moi).find((x) => x.slug === m!.slug)).toMatchObject({ trangThai: "nhan-dat", dip: [] });
  // Thứ tự trong nhóm để nguyên, món quay lại nhóm thì về chỗ cũ.
  expect(moi.tep[NHOM]).toBe(dau.tep[NHOM]);
  expect(moi.tep[MON_EN]).toBe(dau.tep[MON_EN]);
});

test("từng ô đúng mà cả web không dựng được thì nói lý do", async ({ page }) => {
  const { gia, mon } = await mo(page);
  await hang(page, mon[0]!.ten).click();
  const tieuDe = await o(page, "Tiêu đề trên Google").inputValue();
  await page.getByRole("link", { name: "Tất cả món" }).click();
  await hang(page, mon[1]!.ten).click();
  await o(page, "Tiêu đề trên Google").fill(tieuDe);
  await dua(page);
  await expect(thanh(page)).toContainText("Tiêu đề SEO bị trùng");
  expect(gia.commit).toHaveLength(1);
});

test("lấy lại bản cũ thì điền lại các món, bấm đưa lên mới đổi web", async ({ page }) => {
  const gia = await giaGitHub(page);
  const dau = gia.commit[0]!;
  const mon = dsMon(dau);
  gia.commit.push({
    ma: ma(2),
    tep: { ...dau.tep, [MON]: JSON.stringify([{ ...mon[0], gia: 999000 }, ...mon.slice(1)]) },
    loi: `chore(noi-dung): sửa món\n\n${mon[0]!.ten} (Giá)`,
    luc: "2027-01-01T16:50:00Z",
  });
  await page.goto("/quan-tri#mon");
  await expect(hang(page, mon[0]!.ten)).toContainText("999.000đ");
  await page.getByRole("button", { name: "Xem các bản cũ" }).click();
  await page
    .getByRole("button", { name: /^Lấy lại bản/ })
    .first()
    .click();
  await expect(thanh(page)).toContainText(`Đã sửa: ${mon[0]!.ten} (Giá).`);
  expect(gia.commit).toHaveLength(2);
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(3);
  expect(dsMon(gia.commit[2]!)[0]!.gia).toBe(mon[0]!.gia);
});

for (const [rong, giaoDien] of [
  [360, "sang"],
  [390, "toi"],
  [1440, "sang"],
] as const)
  for (const trang of ["danh sách", "một món"])
    test(`${trang}, ${rong} px, ${giaoDien}: không tràn ngang, đạt tiếp cận`, async ({ page }) => {
      await page.setViewportSize({ width: rong, height: 800 });
      await page.addInitScript((gd) => localStorage.setItem("p4-giao-dien", gd), giaoDien);
      const { mon } = await mo(page);
      await hang(page, mon[0]!.ten).click();
      await o(page, "Giá").fill("sai");
      await o(page, "Câu tả ngắn").fill("Ngắn");
      await o(page, "Tên món").fill("Tên thử");
      await o(page, "Tiêu đề trên Google").focus();
      if (trang === "danh sách") {
        await page.getByRole("link", { name: "Tất cả món" }).click();
        await expect(hang(page, "Tên thử")).toContainText("Còn ô chưa đúng");
      } else await expect(page.getByText("Ghi giá bằng số")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      const nho = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            "button, a, summary, label:has(input), input:not([type=checkbox], [type=radio], [type=file]), select, textarea",
          ),
        ]
          .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
          .map((e) => e.textContent || e.id),
      );
      expect(nho).toEqual([]);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });
