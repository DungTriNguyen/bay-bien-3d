import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import sharp, { type Color } from "sharp";
import type { AnhMon, ThongSoAnh } from "@/domain/mon";
import { dua, giaGitHub, thanh, type Commit } from "./gia-github";

type Mon = {
  slug: string;
  ma: string;
  ten: string;
  mau: string[];
  trangThai: string;
  soDo: { caoMm: number };
  anh: AnhMon[];
  ke: Record<string, { tep: string; caoAnhMm: number }>;
};
const doc = <T>(c: Commit, tep: string) => JSON.parse(c.tep[`src/content/${tep}.json`]!) as T;
const dsMon = (c: Commit) => doc<Mon[]>(c, "mon");
const dsAnh = (c: Commit) => doc<Record<string, ThongSoAnh>>(c, "anh");
const o = (page: Page | Locator, ten: string) => page.getByLabel(ten, { exact: true });
const khung = (page: Page, ten: string) => page.getByRole("region", { name: ten, exact: true });
const tenMau = (c: Commit, id: string) =>
  doc<{ id: string; ten: string }[]>(c, "mau-nhua").find((m) => m.id === id)!.ten;

const nen = (rong: number, cao: number, background: Color) =>
  sharp({ create: { width: rong, height: cao, channels: 4, background } });
/** Ảnh chụp bằng điện thoại, có ghi nơi chụp. Điểm ảnh nằm dọc, kèm dấu xoay thành 3000 x 2000. */
const anhChup = () =>
  nen(2000, 3000, "#a0b0c0")
    .jpeg()
    .withMetadata({ orientation: 6 })
    .withExifMerge({ IFD0: { Make: "May thu" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "10/1 46/1 0/1" } })
    .toBuffer();
/** Khối nâu rộng 300, cao 450 trên nền trong. */
const daTach = async () =>
  nen(900, 900, { r: 0, g: 0, b: 0, alpha: 0 })
    .composite([{ input: await nen(300, 450, "#885533").png().toBuffer(), left: 250, top: 200 }])
    .png()
    .toBuffer();

/** Bấm nút chọn ảnh rồi đưa tệp vào. */
async function chon(page: Page, nut: Locator, buffer: Buffer, mimeType = "image/jpeg") {
  const [hop] = await Promise.all([page.waitForEvent("filechooser"), nut.click()]);
  await hop.setFiles({ name: "anh.jpg", mimeType, buffer });
}

async function mo(page: Page, slug = "") {
  const gia = await giaGitHub(page);
  await page.goto(`/quan-tri#mon${slug && `/${slug}`}`);
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Quản trị web");
  return gia;
}
const monDau = async (page: Page) => {
  const gia = await giaGitHub(page);
  return dsMon(gia.commit[0]!)[0]!;
};

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test("thêm ảnh món: thu nhỏ, bỏ nơi chụp, nhớ khi đóng trang, đưa lên cùng một lần với lời", async ({ page }) => {
  const m = await monDau(page);
  const gia = await mo(page, m.slug);
  const vung = khung(page, "Ảnh");
  await chon(page, vung.getByRole("button", { name: "Thêm ảnh" }), await anhChup());
  const moi = vung.getByRole("listitem").nth(m.anh.length);
  await expect(moi.locator("img")).toHaveJSProperty("naturalWidth", 1800);

  // Thiếu lời tả thì chưa đưa lên, và nói rõ ảnh thứ mấy.
  await dua(page);
  await expect(vung.getByText(`Ảnh ${m.anh.length + 1}: câu tả tiếng Việt cần từ 12 ký tự.`)).toBeVisible();
  expect(gia.khoi.size).toBe(0);
  await o(moi, "Ảnh chụp gì").fill("Món shop in đặt trên bàn gỗ");
  await o(moi, "Ảnh chụp gì, tiếng Anh").fill("The printed piece on a wooden desk");
  await page.reload();
  await expect(moi.locator("img")).toHaveJSProperty("naturalWidth", 1800);
  await expect(moi.getByRole("textbox", { name: "Ảnh chụp gì", exact: true })).toHaveValue(
    "Món shop in đặt trên bàn gỗ",
  );

  await moi.getByRole("button", { name: /^Đưa lên đầu/ }).click();
  await vung.getByRole("button", { name: "Bỏ ảnh, ảnh 2" }).click();
  await dua(page);
  await expect(thanh(page)).toContainText("Web đang dựng bản mới");

  const [cu, sau] = gia.commit as [Commit, Commit];
  const m2 = dsMon(sau)[0]!;
  expect(m2.anh.slice(1)).toEqual(m.anh.slice(1));
  expect(m2.anh[0]).toMatchObject({ ta: "Món shop in đặt trên bàn gỗ", loai: "that" });
  expect(doc<Record<string, { anh: { ta: string }[] }>>(sau, "en/mon")[m.slug]!.anh[0]!.ta).toMatch(/^The printed/);
  const { tep } = m2.anh[0]!;
  const ts = dsAnh(sau)[tep]!;
  expect(ts).toMatchObject({ rong: 1800, cao: 1200, co: [360, 540, 800, 1200, 1800], nen: "#a0b0c0" });
  expect(dsAnh(sau)).toEqual({ ...dsAnh(cu), [tep]: ts });
  const khoi = gia.khoi.get(sau.tep[`anh-shop/${tep}.${ts.ma}.jpg`]!)!;
  const { format, width, exif } = await sharp(khoi).metadata();
  expect([format, width, exif]).toEqual(["jpeg", 1800, undefined]);
  expect(sau.loi).toContain(`${m.ten} (Ảnh)`);
});

test("hình trên kệ: tách nền, cắt sát món, ảnh tách sẵn thì dùng luôn", async ({ page }) => {
  const m = await monDau(page);
  const gia = await mo(page, m.slug);
  const [a, b] = m.mau.map((id) => tenMau(gia.commit[0]!, id)) as [string, string];
  const vung = khung(page, "Hình trên kệ");
  const thay = (mau: string) => vung.getByRole("button", { name: `Thay hình, màu ${mau}` });
  await chon(page, thay(a), await anhChup());
  await expect(vung.getByText("Chưa tách nền được ảnh này")).toBeVisible();
  await expect(thanh(page)).toBeHidden();

  gia.daTach = await daTach();
  await chon(page, thay(a), await anhChup());
  await expect(thanh(page)).toContainText("Hình trên kệ");
  await expect(vung.getByText("Chưa tách nền được ảnh này")).toBeHidden();
  await o(vung, `Cả hình cao, màu ${a}`).fill(String(m.soDo.caoMm + 40));
  expect(gia.lanTach).toBe(2);
  await chon(page, thay(b), gia.daTach, "image/png");
  await expect(vung.getByRole("listitem").nth(1).locator("img")).toHaveAttribute("src", /^blob:/);
  expect(gia.lanTach).toBe(2);

  await o(vung, `Cả hình cao, màu ${b}`).fill("5");
  await dua(page);
  await expect(vung.getByText("không thấp hơn chiều cao món")).toBeVisible();
  await o(vung, `Cả hình cao, màu ${b}`).fill("");
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(2);

  const sau = gia.commit[1]!;
  const { ke, anh } = dsMon(sau)[0]!;
  expect(anh).toEqual(m.anh);
  expect(m.mau.map((id) => ke[id]!.caoAnhMm)).toEqual(
    m.mau.map((id, i) => [m.soDo.caoMm + 40, m.soDo.caoMm][i] ?? m.ke[id]!.caoAnhMm),
  );
  const ts = dsAnh(sau)[ke[m.mau[0]!]!.tep]!;
  expect(ts).toMatchObject({ rong: 300, cao: 450, nen: "#885533" });
  const khoi = gia.khoi.get(sau.tep[`anh-shop/${ke[m.mau[0]!]!.tep}.${ts.ma}.png`]!)!;
  expect((await sharp(khoi).metadata()).hasAlpha).toBe(true);
});

test("tệp không phải ảnh thì nói rõ", async ({ page }) => {
  const m = await monDau(page);
  await mo(page, m.slug);
  const vung = khung(page, "Ảnh");
  await chon(page, vung.getByRole("button", { name: "Thêm ảnh" }), Buffer.from("không phải ảnh"));
  await expect(vung.getByText("Không mở được tệp này")).toBeVisible();
  await expect(vung.getByRole("button", { name: "Thêm ảnh" })).toBeEnabled();
});

/** Mở một món mới, điền đủ mọi ô trừ tên. */
async function dienDu(page: Page, gia: Awaited<ReturnType<typeof mo>>) {
  const cau = "Câu này đủ dài để qua phần kiểm của trang, không nói về món có thật.";
  const anh = "This sentence is long enough to pass the checks on the page for a sample piece.";
  await o(page, "Giá").fill("119k");
  await o(page, "Làm nhanh nhất").fill("2");
  await o(page, "Làm lâu nhất").fill("4");
  await chon(page, page.getByRole("button", { name: "Thêm ảnh" }), await anhChup());
  await o(page, "Ảnh chụp gì").fill("Món mới đặt trên bàn gỗ");
  await o(page, "Ảnh chụp gì, tiếng Anh").fill("The new piece on a desk");
  await page.getByRole("checkbox", { name: tenMau(gia.commit[0]!, "kem"), exact: true }).check();
  for (const [ten, vi, en] of [
    ["Tên món", null, "New pot"],
    ["Câu tả ngắn", cau, anh],
    ["Mô tả", cau, anh],
    ["Để ở đâu, dùng làm gì", cau, anh],
    ["Cách làm", cau, anh],
    ["Lưu ý", "Lau bằng khăn ẩm", "Wipe with a damp cloth"],
    ["Loại nhựa", "PLA mờ", "Matte PLA"],
    ["Tiêu đề trên Google", "Tiêu đề của món mới", "Title of the new piece"],
    ["Đoạn tả trên Google", cau, anh],
  ] as const) {
    if (vi) await o(page, ten).fill(vi);
    await o(page, `${ten} tiếng Anh`).fill(en);
  }
  for (const ten of ["Ngang", "Sâu", "Cao"]) await o(page, ten).fill("90");
}

test("thêm món mới: soạn dở thì để lại, đủ thì lên web với mã kế tiếp", async ({ page }) => {
  const gia = await mo(page);
  const mon = dsMon(gia.commit[0]!);
  await page.getByRole("button", { name: "Thêm món" }).click();
  await expect(o(page, "Tên món mới")).toBeFocused();
  await o(page, "Tên món mới").fill(mon[0]!.ten);
  await o(page, "Địa chỉ trang").fill(mon[0]!.slug);
  await page.getByRole("button", { name: "Tạo món" }).click();
  await expect(page.getByText("Địa chỉ này đã có món khác dùng.")).toBeVisible();
  await o(page, "Tên món mới").fill("Chậu thử Đá");
  await o(page, "Địa chỉ trang").fill("chau-thu-da");
  await o(page, "Địa chỉ trang").press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Chậu thử Đá" })).toBeVisible();
  await expect(page.getByText("Món mới, chưa có trên web.")).toBeVisible();

  // Đang soạn dở: bấm đưa lên ở chính món này thì báo thiếu, ở chỗ khác thì chỉ nhắc.
  await dua(page);
  await expect(o(page, "Giá")).toBeFocused();
  await page.getByRole("link", { name: "Tất cả món" }).click();
  await expect(page.getByRole("link", { name: /^Chậu thử Đá/ })).toContainText(/Còn \d+ ô chưa xong/);
  await expect(thanh(page)).toContainText("Còn ô chưa đúng");
  await page.getByRole("link", { name: new RegExp(`^${mon[1]!.ten}`) }).click();
  await o(page, "Giá").fill("88k");
  await expect(thanh(page)).toContainText("Chưa gồm món đang soạn: Chậu thử Đá.");
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(2);
  expect(dsMon(gia.commit[1]!).map((m) => m.slug)).toEqual(mon.map((m) => m.slug));

  await page.goto("/quan-tri#mon/chau-thu-da");
  await dienDu(page, gia);
  await dua(page);
  await expect.poll(() => gia.commit.length).toBe(3);
  const sau = dsMon(gia.commit[2]!);
  expect(sau).toHaveLength(mon.length + 1);
  const so = Math.max(...mon.map((m) => Number(m.ma.slice(3)))) + 1;
  expect(sau.at(-1)).toMatchObject({
    slug: "chau-thu-da",
    ma: `P4-${so}`,
    ten: "Chậu thử Đá",
    trangThai: "sap-co",
    gia: 119000,
    mau: ["kem"],
    demo: true,
  });
  expect(gia.commit[2]!.loi).toContain("Chậu thử Đá (món mới)");
  await expect(page.getByRole("link", { name: "Xem trên web" })).toBeVisible();
});

test("bỏ món đang soạn thì về danh sách, không đổi gì trên web", async ({ page }) => {
  const gia = await mo(page);
  await page.getByRole("button", { name: "Thêm món" }).click();
  await o(page, "Tên món mới").fill("Chậu thử");
  await expect(o(page, "Địa chỉ trang")).toHaveValue("chau-thu");
  await page.getByRole("button", { name: "Tạo món" }).click();
  await page.getByRole("button", { name: "Bỏ món đang soạn" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Món" })).toBeVisible();
  await expect(page.getByText("Chậu thử")).toHaveCount(0);
  await expect(thanh(page)).toBeHidden();
  expect(gia.commit).toHaveLength(1);
});

for (const [rong, giaoDien] of [
  [360, "sang"],
  [1440, "toi"],
] as const)
  test(`món mới, ${rong} px, ${giaoDien}: không tràn ngang, đạt tiếp cận`, async ({ page }) => {
    await page.setViewportSize({ width: rong, height: 800 });
    await page.addInitScript((gd) => localStorage.setItem("p4-giao-dien", gd), giaoDien);
    const gia = await mo(page);
    gia.daTach = await daTach();
    await page.getByRole("button", { name: "Thêm món" }).click();
    await o(page, "Tên món mới").fill("Chậu thử");
    await page.getByRole("button", { name: "Tạo món" }).click();
    await page.getByRole("checkbox", { name: tenMau(gia.commit[0]!, "kem"), exact: true }).check();
    await chon(page, page.getByRole("button", { name: "Thêm ảnh" }), await anhChup());
    await chon(page, page.getByRole("button", { name: /^Chọn ảnh, màu/ }), await anhChup());
    await expect(page.getByRole("button", { name: /^Thay hình/ })).toBeVisible();
    await page.getByRole("radio", { name: "Mẫu của người khác" }).check();
    await page.getByRole("checkbox", { name: "Món có điện" }).check();
    await dua(page);
    await expect(page.getByText("Chọn một giấy phép")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    const nho = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("button, a, summary, label:has(input), select, textarea")]
        .filter((e) => e.checkVisibility() && e.getBoundingClientRect().height < 44)
        .map((e) => e.textContent || e.id),
    );
    expect(nho).toEqual([]);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  });
