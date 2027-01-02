import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { linkKe } from "@/domain/ke";
import { thanhKe, type KeBaySan } from "@/domain/ke-bay-san";
import { taoKho, type DuLieuTho } from "@/domain/kho";
import { TEP } from "@/domain/quan-tri";
import { dua, giaGitHub, thanh, type Commit } from "./gia-github";

type Ke = KeBaySan & { slugCu?: string[] };
type Hoi = { hoi: string; dap: string; nhom: string; trangChu?: boolean };
type ChinhSach = { slug: string; ten: string; capNhat: string; muc: { de: string; doan?: string[]; y?: string[] }[] };
const doc = <T>(c: Commit, tep: keyof typeof TEP) => JSON.parse(c.tep[TEP[tep]]!) as T;
const dsKe = (c: Commit) => doc<Ke[]>(c, "ke").sort((a, b) => a.thuTu - b.thuTu);
const o = (page: Page, ten: string) => page.getByLabel(ten, { exact: true });
const homNay = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);

async function mo(page: Page, phan: string) {
  const gia = await giaGitHub(page);
  await page.goto("/quan-tri");
  await page.getByRole("navigation", { name: "Các phần quản trị" }).getByRole("link", { name: phan }).click();
  await expect(page.getByRole("heading", { level: 1, name: phan })).toBeVisible();
  return { gia, dau: gia.commit[0]! };
}
/** Điền một ô ở cả hai ngôn ngữ. */
async function dien(page: Page, ten: string, vi: string, en: string) {
  await o(page, ten).fill(vi);
  await o(page, `${ten} tiếng Anh`).fill(en);
}
async function xongLan(page: Page) {
  await dua(page);
  await expect(thanh(page)).toContainText("Web đang dựng bản mới");
}
const khongLoi = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
};

test.use({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true });

test("đổi tường, màu và chỗ đứng của một kệ, chỉ kệ đó đổi", async ({ page }) => {
  const { gia, dau } = await mo(page, "Kệ bày sẵn");
  const ds = dsKe(dau);
  const ke = ds.find((k) => k.mon.filter((m) => m.tang === 0).length > 1)!;
  await page.getByRole("link", { name: new RegExp(`^${ke.ten}`) }).click();
  await expect(page.getByRole("heading", { level: 1, name: ke.ten })).toBeVisible();
  await khongLoi(page);

  const tuong = ke.tuong === "troi" ? ["hong", "hồng"] : ["troi", "xanh trời"];
  await page.getByRole("radio", { name: tuong[1], exact: true }).check({ force: true });
  const tren = page.getByRole("region", { name: "Tầng trên" });
  const monTren = tren.getByRole("combobox", { name: /^Món, / });
  const [a, b] = await monTren.evaluateAll((x) => x.map((y) => (y as HTMLSelectElement).value));
  await tren
    .getByRole("button", { name: /^Sang phải, / })
    .first()
    .click();
  await expect(monTren.first()).toHaveValue(b!);
  await expect(monTren.nth(1)).toHaveValue(a!);
  // Con trỏ đi theo món vừa dời.
  await expect(
    tren.getByRole("button", { name: /^Sang (trái|phải), .*thứ 2/ }).and(page.locator(":focus")),
  ).toHaveCount(1);
  await expect(thanh(page)).toContainText(`Đã sửa: ${ke.ten} (Màu tường, Món trên kệ).`);

  // Tải lại trang thì phần đang sửa vẫn còn.
  await page.reload();
  await expect(monTren.first()).toHaveValue(b!);
  await xongLan(page);
  const moi = dsKe(gia.commit[1]!);
  const sua = moi.find((k) => k.slug === ke.slug)!;
  expect(sua).toMatchObject({ ...ke, tuong: tuong[0], mon: expect.anything() as unknown, capNhat: homNay() });
  expect(sua.mon.map((m) => m.slug).sort()).toEqual(ke.mon.map((m) => m.slug).sort());
  expect(sua.mon.slice(0, 2).map((m) => m.slug)).toEqual([b, a]);
  expect(moi.filter((k) => k !== sua)).toEqual(ds.filter((k) => k !== ke));
  expect(gia.commit[1]!.tep[TEP.keEn]).toBe(dau.tep[TEP.keEn]);
});

test("thêm kệ từ link, thiếu ô nào thì đưa tới ô đó", async ({ page }) => {
  const { gia, dau } = await mo(page, "Kệ bày sẵn");
  const ds = dsKe(dau);
  const noiDung = Object.fromEntries(Object.keys(TEP).map((t) => [t, doc(dau, t as keyof typeof TEP)]));
  const tu = await taoKho(noiDung as DuLieuTho).tuKe();
  const mau = ds.at(-1)!;
  const link = `https://vi-du.vn${linkKe(thanhKe({ tuong: "la", mon: mau.mon }, tu))}`;

  await page.getByRole("button", { name: "Thêm kệ" }).click();
  await o(page, "Tên kệ mới").fill("Kệ bếp thử");
  await expect(o(page, "Địa chỉ trang")).toHaveValue("ke-bep-thu");
  await page.getByRole("button", { name: "Tạo kệ" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kệ bếp thử" })).toBeVisible();
  await dua(page);
  await expect(thanh(page)).toContainText("Còn ô chưa đúng");
  await expect(page.getByText("Kệ cần ít nhất 3 món.")).toBeVisible();
  expect(gia.commit).toHaveLength(1);

  await o(page, "Lấy từ link kệ").fill("https://vi-du.vn/mon");
  await page.getByRole("button", { name: "Lấy kệ này" }).click();
  await expect(page.getByText("Đây không phải link kệ.")).toBeVisible();
  await o(page, "Lấy từ link kệ").fill(link);
  await o(page, "Lấy từ link kệ").press("Enter");
  await expect(page.getByText("Đã lấy món, màu và tường từ link.")).toBeVisible();
  await expect(page.getByRole("radio", { name: "xanh lá xám" })).toBeChecked();

  // Kệ chưa xong thì không chặn việc sửa kệ khác.
  await page.getByRole("link", { name: "Tất cả kệ" }).click();
  await expect(page.getByRole("link", { name: /^Kệ bếp thử/ })).toContainText(/Còn \d+ ô chưa xong/);
  await expect(thanh(page)).toBeHidden();
  await page.getByRole("link", { name: /^Kệ bếp thử/ }).click();

  const doan = "Đoạn thử đủ dài cho một kệ bếp, nói món nào đứng cạnh món nào.";
  const doanAnh = "A trial paragraph that is long enough, saying which item stands by which.";
  await o(page, "Tên kệ tiếng Anh").fill("Trial kitchen shelf");
  await dien(page, "Tiêu đề trang", "Decor kệ bếp thử", "Trial kitchen decor");
  await dien(page, "Câu tả", "Ba món cho kệ bếp.", "Three items for a kitchen.");
  await dien(page, "Mở đầu", `${doan}\n${doan}`, doanAnh);
  await o(page, "Mở đầu tiếng Anh").blur();
  await expect(page.getByText("Bản tiếng Anh cần 2 dòng như bản tiếng Việt.")).toBeVisible();
  await o(page, "Mở đầu tiếng Anh").fill(`${doanAnh}\n${doanAnh}`);
  for (const i of [0, 1]) {
    await o(page, "Tên cách bày")
      .nth(i)
      .fill(`Cách số ${i + 1}`);
    await o(page, "Tên cách bày tiếng Anh")
      .nth(i)
      .fill(`Way ${i + 1}`);
    await o(page, "Hướng dẫn").nth(i).fill(`${doan} ${i}`);
    await o(page, "Hướng dẫn tiếng Anh").nth(i).fill(`${doanAnh} ${i}`);
  }
  // Dời cách bày thì hai ngôn ngữ đi cùng nhau.
  await page.getByRole("button", { name: "Xuống, Cách bày 1" }).click();
  await dien(page, "Tiêu đề trên Google", "Decor kệ bếp thử có số đo", "Trial kitchen shelf decor");
  await dien(page, "Đoạn tả trên Google", `${doan} Có số đo.`, `${doanAnh} With sizes.`);
  await page.getByLabel("Hiện ở trang chủ").check();
  await xongLan(page);

  const c = gia.commit[1]!;
  const moi = dsKe(c).at(-1)!;
  expect(moi).toMatchObject({ slug: "ke-bep-thu", ten: "Kệ bếp thử", tuong: "la", trangChu: true, capNhat: homNay() });
  expect(moi.thuTu).toBe(ds.length + 1);
  expect(moi.mon.map((m) => [m.slug, m.mau])).toEqual(mau.mon.map((m) => [m.slug, m.mau]));
  expect(moi.cachBay.map((x) => x.de)).toEqual(["Cách số 2", "Cách số 1"]);
  const en = doc<Record<string, Ke>>(c, "keEn")[moi.slug]!;
  expect(en.cachBay.map((x) => x.de)).toEqual(["Way 2", "Way 1"]);
  expect(c.loi).toBe("chore(noi-dung): sửa kệ bày sẵn\n\nKệ bếp thử (mới)");
});

test("đổi thứ tự, đổi kệ mở sẵn, bỏ kệ thì link cũ sang kệ mở sẵn, lấy lại bản cũ", async ({ page }) => {
  const { gia, dau } = await mo(page, "Kệ bày sẵn");
  const ds = dsKe(dau);
  const cu = ds.find((k) => k.macDinh)!;
  const [moiSan, bo] = ds.filter((k) => k !== cu) as [Ke, Ke];
  await khongLoi(page);
  await page.getByRole("button", { name: `Xuống, ${ds[0]!.ten}` }).click();
  await page.getByRole("link", { name: new RegExp(`^${moiSan.ten}`) }).click();
  await page.getByLabel("Mở sẵn khi khách vào web lần đầu").check();
  await expect(page.getByText("Đây là kệ mở sẵn nên chưa bỏ được.")).toBeVisible();
  await page.getByRole("link", { name: "Tất cả kệ" }).click();
  await page.getByRole("link", { name: new RegExp(`^${bo.ten}`) }).click();
  await page.getByRole("button", { name: `Bỏ kệ này, ${bo.ten}` }).click();
  await page.getByRole("button", { name: `Bấm lần nữa để bỏ, ${bo.ten}` }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kệ bày sẵn" })).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(`^${bo.ten}`) })).toHaveCount(0);
  await expect(thanh(page)).toContainText(`bỏ “${bo.ten}”, thứ tự`);
  await xongLan(page);
  const moi = dsKe(gia.commit[1]!);
  const thuTu = [ds[1]!, ds[0]!, ...ds.slice(2)].filter((k) => k !== bo);
  expect(moi.map((k) => [k.slug, k.thuTu])).toEqual(thuTu.map((k, i) => [k.slug, i + 1]));
  expect(moi.filter((k) => k.macDinh).map((k) => [k.slug, k.slugCu])).toEqual([[moiSan.slug, [bo.slug]]]);
  expect(doc<object>(gia.commit[1]!, "keEn")).not.toHaveProperty(bo.slug);

  // Lấy lại bản đầu: kệ đã bỏ trở lại và thôi chuyển hướng.
  await page.getByRole("button", { name: "Xem các bản cũ" }).click();
  await page.getByRole("button", { name: /^Lấy lại bản / }).click();
  await expect(page.getByRole("link", { name: new RegExp(`^${bo.ten}`) })).toBeVisible();
  await xongLan(page);
  expect(dsKe(gia.commit[2]!).map(({ capNhat: _, ...k }) => (void _, k))).toEqual(
    ds.map(({ capNhat: _, ...k }) => (void _, k)),
  );
});

test("sửa, thêm, dời câu hỏi đáp", async ({ page }) => {
  const { gia, dau } = await mo(page, "Hỏi đáp");
  const ds = doc<Hoi[]>(dau, "hoiDap");
  const nhom = ds.filter((h) => h.nhom === ds[0]!.nhom);
  const cau = (ten: string) =>
    page.locator("details.gap-mo").filter({ has: page.locator("summary", { hasText: ten }) });

  const mot = cau(nhom[0]!.hoi);
  await mot.locator("summary").first().click();
  await mot.getByLabel("Trả lời", { exact: true }).fill("Bạn cọc {datCoc}% trước khi shop in.");
  await mot.getByLabel("Trả lời", { exact: true }).blur();
  await expect(mot.getByText("Không có con số nào tên {datCoc}.")).toBeVisible();
  await mot.getByLabel("Trả lời", { exact: true }).fill("Bạn cọc {datCocPhanTram}% trước khi shop in.");
  await expect(mot.getByText(/^Khách thấy: Bạn cọc \d+% trước khi shop in\.$/)).toBeVisible();
  await expect(thanh(page)).toContainText("Chưa xem lại tiếng Anh");
  await mot.getByLabel("Trả lời tiếng Anh", { exact: true }).fill("You pay {datCocPhanTram}% before we print.");
  await expect(thanh(page)).not.toContainText("Chưa xem lại tiếng Anh");
  await khongLoi(page);
  await mot.getByRole("button", { name: /^Xuống, / }).click();

  await page
    .getByRole("button", { name: /^Thêm câu hỏi, / })
    .last()
    .click();
  const moi = cau("Câu hỏi mới");
  await moi.getByLabel("Câu hỏi", { exact: true }).fill("Shop có gửi đi tỉnh");
  const hai = page.locator("details.gap-mo").last();
  await dua(page);
  await expect(hai.getByText("Câu hỏi cần kết thúc bằng dấu hỏi.")).toBeVisible();
  await expect(hai.getByLabel("Câu hỏi", { exact: true })).toBeFocused();
  await hai.getByLabel("Câu hỏi", { exact: true }).fill(nhom[1]!.hoi);
  await expect(hai.getByText("Câu này đã có rồi.")).toBeVisible();
  await hai.getByLabel("Câu hỏi", { exact: true }).fill("Shop có gửi đi tỉnh không?");
  await hai.getByLabel("Câu hỏi tiếng Anh", { exact: true }).fill("Do you ship to other provinces?");
  await hai.getByLabel("Trả lời", { exact: true }).fill("Có. Phí giao shop báo trước khi bạn cọc.");
  await hai.getByLabel("Trả lời tiếng Anh", { exact: true }).fill("Yes. We quote delivery before you pay.");
  await xongLan(page);

  const sau = doc<Hoi[]>(gia.commit[1]!, "hoiDap");
  expect(sau).toHaveLength(ds.length + 1);
  expect(sau.filter((h) => h.nhom === ds[0]!.nhom).slice(0, 2)).toEqual([
    nhom[1],
    { ...nhom[0], dap: "Bạn cọc {datCocPhanTram}% trước khi shop in." },
  ]);
  expect(sau.at(-1)).toMatchObject({ hoi: "Shop có gửi đi tỉnh không?", nhom: "giao-doi" });
  const en = doc<Record<string, Hoi>>(gia.commit[1]!, "hoiDapEn");
  expect(Object.keys(en).sort()).toEqual(sau.map((h) => h.hoi).sort());
});

test("nơi khác vừa sửa câu khác thì báo, bấm lại là giữ được cả hai", async ({ page }) => {
  const { gia, dau } = await mo(page, "Hỏi đáp");
  const ds = doc<Hoi[]>(dau, "hoiDap");
  const dau2 = page.locator("details.gap-mo").first();
  await dau2.locator("summary").first().click();
  await dau2.getByLabel("Trả lời", { exact: true }).fill("Câu trả lời sửa ở trang quản trị.");
  const noiKhac = ds.map((h, i) => (i === 1 ? { ...h, dap: "Câu trả lời sửa ở nơi khác." } : h));
  gia.nguoiKhac(TEP.hoiDap, JSON.stringify(noiKhac));
  await dua(page);
  await expect(thanh(page)).toContainText("Nội dung vừa được đổi ở nơi khác.");
  await xongLan(page);
  expect(doc<Hoi[]>(gia.commit.at(-1)!, "hoiDap").map((h) => h.dap)).toEqual([
    "Câu trả lời sửa ở trang quản trị.",
    "Câu trả lời sửa ở nơi khác.",
    ...ds.slice(2).map((h) => h.dap),
  ]);
});

test("sửa chính sách, thêm mục, hai ngôn ngữ phải đủ dòng như nhau", async ({ page }) => {
  const { gia, dau } = await mo(page, "Chính sách");
  const ds = doc<ChinhSach[]>(dau, "chinhSach");
  const trang = ds[0]!;
  await khongLoi(page);
  await page.getByRole("link", { name: new RegExp(`^${trang.ten}`) }).click();
  await expect(page.getByRole("heading", { level: 1, name: trang.ten })).toBeVisible();
  await page.getByRole("button", { name: "Thêm mục" }).click();
  const cuoi = (ten: string) => o(page, ten).last();
  await dua(page);
  await expect(page.getByText("Mục cần ít nhất một đoạn hoặc một ý.")).toBeVisible();
  await cuoi("Tên mục").fill("Mục thử");
  await cuoi("Tên mục tiếng Anh").fill("Trial section");
  await cuoi("Các ý").fill("Ý thứ nhất của mục.\nÝ thứ hai của mục.");
  await expect(page.getByText("Bản tiếng Anh cần 2 dòng như bản tiếng Việt.")).toBeVisible();
  await cuoi("Các ý tiếng Anh").fill("First point here.\nSecond point here.");
  await khongLoi(page);
  await expect(thanh(page)).toContainText(`Đã sửa: ${trang.ten} (Các mục).`);
  await xongLan(page);
  const sau = doc<ChinhSach[]>(gia.commit[1]!, "chinhSach");
  expect(sau).toEqual([
    {
      ...trang,
      capNhat: homNay(),
      muc: [...trang.muc, { de: "Mục thử", doan: [], y: ["Ý thứ nhất của mục.", "Ý thứ hai của mục."] }],
    },
    ...ds.slice(1),
  ]);
  expect(doc<Record<string, ChinhSach>>(gia.commit[1]!, "chinhSachEn")[trang.slug]!.muc.at(-1)).toEqual({
    de: "Trial section",
    doan: [],
    y: ["First point here.", "Second point here."],
  });
});

test("số lượt: tên trang, đổi khoảng thời gian, chưa có lượt, chưa đọc được sổ", async ({ page }) => {
  const gia = await giaGitHub(page);
  const ke = dsKe(gia.commit[0]!)[0]!;
  await page.goto("/quan-tri#so-luot");
  await expect(page.getByText("Chưa đọc được sổ đếm.")).toBeVisible();
  const dong = (viec: string, trang: string, luot: number, kenh = "") => ({ viec, trang, kenh, luot });
  const so = [
    dong("xem", "/", 1200),
    dong("xem", "/en", 34),
    dong("xem", `/ke/${ke.slug}`, 5),
    dong("xem", "/mon/mon-da-bo", 2),
    dong("nhan", "/", 7),
    dong("gui", "/", 3, "chep"),
    dong("gui", "/", 1, "zalo"),
  ];
  gia.so = { "7": so.slice(0, 1), "30": so, "90": [] };
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.getByRole("row", { name: "Trang chủ 1.234 7" })).toBeVisible();
  await expect(page.getByRole("row", { name: `Kệ ${ke.ten} 5 0` })).toBeVisible();
  await expect(page.getByRole("row", { name: "/mon/mon-da-bo 2 0" })).toBeVisible();
  await expect(page.getByText("Trong đó bản tiếng Anh 34.")).toBeVisible();
  await expect(page.getByText("Chép lời nhắn")).toBeVisible();
  await khongLoi(page);
  await page.getByRole("radio", { name: "7 ngày" }).check({ force: true });
  await expect(page.getByRole("row", { name: "Trang chủ 1.200 0" })).toBeVisible();
  await page.getByRole("radio", { name: "90 ngày" }).check({ force: true });
  await expect(page.getByText("Chưa có lượt nào trong khoảng này.")).toBeVisible();
  gia.hetHan = true;
  await page.getByRole("radio", { name: "30 ngày" }).check({ force: true });
  await expect(page.getByRole("heading", { level: 1, name: "Quản trị web" })).toBeVisible();
});
