import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { linkKe } from "@/domain/ke";
import { gia, monDau, monSapCo, RONG } from "./trang";

/** Các tiêu chí đạt của cái kệ. Không gọi tên món nào, để đổi hàng không phải sửa bài thử. */

const KHOA = "p4-ke";
const luu = (page: Page) => page.evaluate((k) => localStorage.getItem(k), KHOA);
const dsMon = (page: Page) => page.locator(".ke-dau .mon-ke-than");
const o = async (l: Locator) => (await l.boundingBox())!;
const hoanTacBao = (page: Page) => page.locator(".ke-bao button");

async function moKe(page: Page, duong = "/") {
  await page.goto(duong);
  await expect(page.locator(".ke-dau[data-cho]")).toHaveCount(0);
  await expect(page.locator(".ke-dau .mon-ke-than[href]")).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
}

/** Chờ món thôi chạy rồi mới đo. */
const yen = (page: Page) =>
  page.waitForFunction(() => document.querySelector(".ke-dau")!.getAnimations({ subtree: true }).length === 0);

/** Ngón tay thật qua CDP, để trình duyệt tự quyết cuộn hay không như trên điện thoại. */
async function tay(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const gui = (type: "touchStart" | "touchMove" | "touchEnd" | "touchCancel", x?: number, y?: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
  return {
    async keo(
      tu: { x: number; y: number },
      den: { x: number; y: number },
      { giu = 0, cuoi = "touchEnd" as const } = {},
    ) {
      await gui("touchStart", tu.x, tu.y);
      if (giu) await page.waitForTimeout(giu);
      for (let i = 1; i <= 10; i++) {
        await gui("touchMove", tu.x + ((den.x - tu.x) * i) / 10, tu.y + ((den.y - tu.y) * i) / 10);
        await page.waitForTimeout(16);
      }
      await gui(cuoi);
    },
    gui,
  };
}
const tam = async (l: Locator) => {
  const b = await o(l);
  return { x: b.x + b.width / 2, y: b.y + b.height * 0.75 };
};

const DIEN_THOAI = { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true };

for (const rong of RONG) {
  test.describe(`kệ ở ${rong} px`, () => {
    test.use({
      viewport: { width: rong, height: rong < 768 ? 664 : 900 },
      isMobile: rong < 1024,
      hasTouch: rong < 1024,
    });
    test("không tràn, chữ không đè món, tên dài không cụt, nút nhắn shop bấm được", async ({ page }) => {
      await moKe(page);
      for (const ten of ["", "Nguyễn Phượng", "Trưởng Ẩn", "WWWWWWWWWWWWWWWW"]) {
        await page.locator("input[name=ten-ke]").fill(ten);
        // Gõ vào ô tên làm trang cuộn xuống ô đó, kéo về đầu rồi mới đo.
        await page.evaluate(() => scrollTo(0, 0));
        await yen(page);
        const kq = await page.evaluate(() => {
          const chu = [...document.querySelectorAll(".ke-dau h1 span")].map((e) => e.getBoundingClientRect());
          const mon = [...document.querySelectorAll(".ke-dau .mon-ke-than")].map((e) => e.getBoundingClientRect());
          const de = chu.some((c) =>
            mon.some((m) => m.left < c.right - 1 && m.right > c.left + 1 && m.top < c.bottom && m.bottom > c.top + 8),
          );
          return {
            tran: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            de,
            lot: chu.every((c) => c.left >= 0 && c.right <= innerWidth && c.top >= 0),
          };
        });
        expect(kq, ten).toEqual({ tran: 0, de: false, lot: true });
      }
      const nut = page.getByRole("button", { name: "Nhắn shop cả kệ" }).first();
      const b = await o(nut);
      expect(b.y + b.height).toBeLessThanOrEqual(page.viewportSize()!.height);
      await nut.click();
      await expect(page.locator("dialog[open]")).toBeVisible();
      await expect(page.locator("dialog[open] textarea")).toHaveValue(/\/xem-ke\?k=1\./);
    });
  });
}

test.describe("ngón tay trên điện thoại", () => {
  test.use(DIEN_THOAI);

  test("vuốt dọc cuộn trang, cả khi bắt đầu trên món", async ({ page }) => {
    await moKe(page);
    const t = await tay(page);
    const d = await tam(dsMon(page).last());
    await t.keo(d, { x: d.x + 6, y: d.y - 260 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(120);
    expect(await luu(page)).toBeNull();
    await expect(page.locator(".the-ke")).toHaveCount(0);

    await page.evaluate(() => scrollTo(0, 0));
    const k = await o(page.locator(".khung-ke").first());
    await t.keo({ x: 200, y: k.y + k.height * 0.3 }, { x: 200, y: 20 });
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
  });

  test("kéo ngang thì dời món, trang đứng yên", async ({ page }) => {
    await moKe(page);
    const mon = dsMon(page).first();
    const [truoc, d] = [await o(mon), await tam(mon)];
    await (await tay(page)).keo(d, { x: d.x + 34, y: d.y + 3 });
    await yen(page);
    expect((await o(mon)).x).toBeGreaterThan(truoc.x + 8);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    expect(await luu(page)).toMatch(/^1\./);
    await expect(page.locator(".the-ke")).toHaveCount(0);
  });

  test("giữ rồi kéo thì đổi tầng, hoàn tác về chỗ cũ", async ({ page }) => {
    await moKe(page);
    const mon = dsMon(page).first();
    const ma = await mon.getAttribute("data-id");
    const theo = page.locator(`.ke-dau .mon-ke:has([data-id="${ma}"])`);
    await expect(theo).toHaveAttribute("data-tang", "0");
    const [truoc, d] = [await o(mon), await tam(mon)];
    await (await tay(page)).keo(d, { x: d.x, y: d.y + 150 }, { giu: 280 });
    await expect(theo).toHaveAttribute("data-tang", "1");
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.getByRole("button", { name: "Hoàn tác" }).last().tap();
    await expect(theo).toHaveAttribute("data-tang", "0");
    await yen(page);
    await page.evaluate(() => scrollTo(0, 0));
    expect(Math.abs((await o(theo.locator("a"))).x - truoc.x)).toBeLessThan(1);
  });

  test("hệ thống ngắt giữa chừng thì món về chỗ cũ", async ({ page }) => {
    await moKe(page);
    const mon = dsMon(page).first();
    const [truoc, d] = [await o(mon), await tam(mon)];
    const t = await tay(page);
    await t.gui("touchStart", d.x, d.y);
    await page.waitForTimeout(280);
    await t.gui("touchMove", d.x + 60, d.y + 60);
    await expect(mon).toHaveAttribute("data-nhac", "");
    await t.gui("touchCancel");
    await expect(mon).not.toHaveAttribute("data-nhac", "");
    await yen(page);
    expect(await o(mon)).toEqual(truoc);
    expect(await luu(page)).toBeNull();
  });

  test("chạm mở thẻ dưới kệ, cất đi rồi hoàn tác", async ({ page }) => {
    await moKe(page);
    const so = await dsMon(page).count();
    await dsMon(page).nth(1).tap();
    const the = page.locator(".the-ke");
    await expect(the).toBeVisible();
    expect((await o(the)).y).toBeGreaterThanOrEqual((await o(page.locator(".khung-ke").first())).y);
    await expect(the.getByRole("link", { name: "Xem món" })).toHaveAttribute("href", /\/mon\//);
    await the.getByRole("button", { name: "Cất đi" }).tap();
    await expect(dsMon(page)).toHaveCount(so - 1);
    await hoanTacBao(page).tap();
    await expect(dsMon(page)).toHaveCount(so);
  });

  test("ảnh màn đầu nhẹ, chữ và hình không nhảy", async ({ page }) => {
    let nang = 0;
    page.on("response", async (r) => {
      if (r.request().resourceType() === "image") nang += (await r.body().catch(() => Buffer.alloc(0))).length;
    });
    await page.addInitScript(() => {
      (window as unknown as { nhay: number }).nhay = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number })[])
          (window as unknown as { nhay: number }).nhay += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await moKe(page);
    await page.waitForLoadState("networkidle");
    expect(nang).toBeGreaterThan(0);
    expect(nang).toBeLessThan(300_000);
    const nhay = () => page.evaluate(() => (window as unknown as { nhay: number }).nhay);
    expect(await nhay()).toBeLessThan(0.1);
    // Khách quen: kệ đã lưu khác kệ mặc định, vẫn không được nhảy.
    await page.getByRole("button", { name: "Dọn trống" }).tap();
    await page.locator(".khay-o").first().tap();
    await page.reload();
    await expect(dsMon(page)).toHaveCount(1);
    expect(await nhay()).toBeLessThan(0.1);
  });
});

test.describe("máy tính", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("chuột kéo dời món ngay, bấm thì mở thẻ cạnh món", async ({ page }) => {
    await moKe(page);
    const mon = dsMon(page).first();
    const [truoc, d] = [await o(mon), await tam(mon)];
    await page.mouse.move(d.x, d.y);
    await page.mouse.down();
    await page.mouse.move(d.x - 50, d.y, { steps: 5 });
    await page.mouse.up();
    await yen(page);
    expect((await o(mon)).x).toBeLessThan(truoc.x - 5);
    await expect(page.locator(".the-ke")).toHaveCount(0);
    await mon.click();
    const the = await o(page.locator(".the-ke"));
    const m = await o(mon);
    expect(the.x > m.x + m.width || the.x + the.width < m.x).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.locator(".the-ke")).toHaveCount(0);
  });

  test("xếp kệ chỉ bằng bàn phím, con trỏ không bao giờ rơi mất", async ({ page }) => {
    await moKe(page);
    const dangO = () => page.evaluate(() => document.activeElement?.getAttribute("data-id") ?? null);
    const conDo = () => page.evaluate(() => document.activeElement !== document.body);
    const mon = dsMon(page).first();
    const id = await mon.getAttribute("data-id");
    const theo = page.locator(`.ke-dau .mon-ke:has([data-id="${id}"])`);
    await mon.focus();
    await page.keyboard.press("ArrowDown");
    await expect(theo).toHaveAttribute("data-tang", "1");
    expect(await dangO()).toBe(id);
    await page.keyboard.press("ArrowUp");
    await expect(theo).toHaveAttribute("data-tang", "0");
    const truoc = await luu(page);
    await page.keyboard.press("Shift+ArrowRight");
    expect(await luu(page)).not.toBe(truoc);
    expect(await dangO()).toBe(id);
    await expect(page.locator(".ke-dau > [role=status]")).toHaveText(/tầng trên, thứ \d+ trong \d+ món/);

    await page.keyboard.press("Enter");
    await expect(page.locator(".the-ke")).toBeFocused();
    await page.keyboard.press("Escape");
    expect(await dangO()).toBe(id);

    let con = await dsMon(page).count();
    while (con > 0) {
      await page.keyboard.press("Delete");
      await expect(dsMon(page)).toHaveCount(--con);
      expect(await conDo()).toBe(true);
    }
    await expect(page.locator(".khay-o").first()).toBeFocused();
    await expect(page.getByText("Kệ đang trống.")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(dsMon(page)).toHaveCount(1);
    await page.keyboard.press("Control+z");
    await expect(dsMon(page)).toHaveCount(0);
  });

  test("thứ tự Tab theo đúng thứ tự nhìn thấy", async ({ page }) => {
    await moKe(page);
    const kiem = async () => {
      const ds = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".ke-dau .mon-ke")].map((e) => {
          const b = e.getBoundingClientRect();
          return Number(e.dataset.tang) * 1e5 + b.left + b.width / 2;
        }),
      );
      expect(ds).toEqual([...ds].sort((a, b) => a - b));
    };
    await kiem();
    await dsMon(page).first().focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press("Shift+ArrowRight");
    await yen(page);
    await kiem();
  });

  test("tối đa 18 món, món thứ 19 chỉ báo", async ({ page }) => {
    await moKe(page);
    const khay = page.locator(".khay-o");
    const so = (await khay.count()) - 1;
    for (let i = await dsMon(page).count(); i < 18; i++) await khay.nth(i % so).click();
    await expect(dsMon(page)).toHaveCount(18);
    await expect(page.locator(".ke-tong")).toContainText("18 trong 18 món");
    await khay.first().click();
    await expect(page.locator(".ke-bao")).toContainText("Kệ đủ 18 món rồi");
    await expect(dsMon(page)).toHaveCount(18);
    await yen(page);
    const ho = await page.evaluate(() => {
      const ds = [...document.querySelectorAll(".ke-dau .mon-ke-than")];
      return ds.filter((e) => {
        const b = e.getBoundingClientRect();
        // Còn ít nhất một điểm trên món bấm trúng chính nó.
        for (let i = 1; i < 20; i++)
          for (let j = 1; j < 10; j++)
            if (document.elementFromPoint(b.left + (b.width * i) / 20, b.top + (b.height * j) / 10)?.closest("a") === e)
              return false;
        return true;
      }).length;
    });
    expect(ho).toBe(0);
  });

  test("tải lại còn nguyên, link mở ở máy khác ra đúng kệ và mã", async ({ page, browser }) => {
    await moKe(page);
    await page.locator("input[name=tuong][value=reu]").check({ force: true });
    await page.locator("input[name=ten-ke]").fill("An Nhiên");
    await page.locator(".khay-o").first().click();
    const k = (await luu(page))!;
    const so = await dsMon(page).count();
    await page.reload();
    await expect(dsMon(page)).toHaveCount(so);
    await expect(page.locator(".ke-dau")).toHaveAttribute("data-tuong", "reu");
    await expect(page.locator(".ke-dau h1")).toContainText("của An Nhiên");

    const khac = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p2 = await khac.newPage();
    await p2.goto(`/xem-ke?k=${k}`);
    await expect(p2.locator(".mon-ke")).toHaveCount(so);
    await expect(p2.locator("h1")).toContainText("của An Nhiên");
    await expect(p2.getByText("Mã đối chiếu").first()).toContainText(k.split(".").at(-1)!);
    await expect(p2.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    expect(await luu(p2)).toBeNull();
    await p2.getByRole("button", { name: "Sửa kệ này" }).click();
    await expect(p2.locator(".ke-dau .mon-ke-than")).toHaveCount(so);
    expect(await luu(p2)).toBe(k);
    await expect(hoanTacBao(p2)).toBeVisible();
    await hoanTacBao(p2).click();
    await expect(p2.locator(".ke-dau")).toHaveAttribute("data-tuong", /^(?!reu)/);
    await khac.close();
  });

  test("kệ cũ có món nay chưa nhận đặt: vẫn vẽ đủ, giá và lời nhắn chỉ tính món đặt được", async ({ page }) => {
    test.skip(!monSapCo, "Hiện không có món nào sắp có");
    const mon = [monDau, monSapCo!].map((m, i) => ({
      id: i + 1,
      ma: m.ma,
      mau: m.mau[0]!,
      tang: 0 as const,
      x: 200 + i * 500,
      khac: "",
    }));
    await page.goto(linkKe({ ten: "", tuong: "troi", mon }));
    await expect(page.locator(".khung-ke .mon-ke")).toHaveCount(2);
    await expect(page.locator("main")).toContainText("1 món trên kệ này shop chưa nhận đặt");
    await expect(page.locator(".ds-mon-ke li").nth(1)).toContainText("Sắp có");
    await expect(page.locator("main")).toContainText(`Tổng 1 món${gia(monDau)}`);
    await page.getByRole("button", { name: "Nhắn shop kệ này" }).click();
    const tin = await page.getByRole("dialog").getByRole("textbox").inputValue();
    expect(tin).toContain(monDau.ma);
    expect(tin).not.toContain(monSapCo!.ma);
  });

  test("bấm Bày thử ngay lúc phần đó chưa kịp chạy mã thì vẫn bày", async ({ page }) => {
    await moKe(page);
    // Bấm thẳng bằng mã, không cuộn tới trước, nên phần kệ bày sẵn còn là HTML của máy chủ.
    await page.evaluate(() => document.querySelector<HTMLButtonElement>("#ke-bay-san button")!.click());
    await expect(page.locator(".ke-bao")).toContainText("Đã thay bằng kệ");
  });

  test("thêm món thì tổng tiền dừng đúng bằng giá mọi món trên kệ", async ({ page }) => {
    await moKe(page);
    const so = async () => Number((await page.locator(".ke-tong b").textContent())!.replace(/\D/g, ""));
    const cu = await so();
    await page.locator(".khay button").first().click();
    await expect.poll(so).toBe(cu + monDau.gia);
  });

  test("link kệ bị cắt, bị hỏng", async ({ page }) => {
    await moKe(page);
    await page.locator(".khay-o").first().click();
    const k = (await luu(page))!;
    await page.goto(`/xem-ke?k=${k.split(".").slice(0, -5).join(".")}`);
    await expect(page.getByText("có thể thiếu món")).toBeVisible();
    for (const hong of ["", "?k=", "?k=linh-tinh"]) {
      await page.goto(`/xem-ke${hong}`);
      await expect(page.locator("h1")).toHaveText("Không mở được kệ này");
    }
    expect(await luu(page)).toBe(k);
  });

  test("hai thẻ cùng mở không xóa mất món của nhau", async ({ page, context }) => {
    await moKe(page);
    const so = await dsMon(page).count();
    const p2 = await context.newPage();
    await moKe(p2);
    await p2.locator(".khay-o").first().click();
    await expect(dsMon(page)).toHaveCount(so + 1);
    await page.locator(".khay-o").nth(1).click();
    await expect(dsMon(p2)).toHaveCount(so + 2);
  });

  test("trình duyệt chặn lưu thì kệ vẫn chạy và báo cho khách", async ({ page }) => {
    await page.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("chặn", "SecurityError");
        },
      }),
    );
    await moKe(page);
    const so = await dsMon(page).count();
    await page.locator(".khay-o").first().click();
    await expect(dsMon(page)).toHaveCount(so + 1);
    await expect(page.getByText("Trình duyệt đang chặn lưu.")).toBeVisible();
  });

  test("bộ nhớ đầy giữa chừng thì kệ vẫn giữ các món vừa thêm", async ({ page }) => {
    await moKe(page);
    const so = await dsMon(page).count();
    await page.locator(".khay-o").first().click();
    await expect(dsMon(page)).toHaveCount(so + 1);
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("đầy", "QuotaExceededError");
      };
    });
    await page.locator("input[name=ten-ke]").fill("An");
    await page.locator(".khay-o").nth(1).click();
    await expect(dsMon(page)).toHaveCount(so + 2);
    await expect(page.locator(".ke-dau h1")).toContainText("của An");
  });

  test("bày thử một kệ khác giữ tên khách, hoàn tác được", async ({ page }) => {
    await moKe(page);
    await page.locator("input[name=ten-ke]").fill("Trưởng Ẩn");
    const cu = (await luu(page))!;
    await page.locator("#ke-bay-san button").last().click();
    await expect.poll(() => luu(page)).not.toBe(cu);
    await expect(page.locator(".ke-dau h1")).toContainText("của Trưởng Ẩn");
    await hoanTacBao(page).click();
    expect(await luu(page)).toBe(cu);
  });

  test("trang món có nút bày thử lên kệ", async ({ page }) => {
    await moKe(page);
    const so = await dsMon(page).count();
    const mon = await dsMon(page)
      .first()
      .click()
      .then(() => page.locator(".the-ke a").getAttribute("href"));
    await page.goto(mon!);
    await page.getByRole("button", { name: "Bày thử lên kệ" }).click();
    await expect(dsMon(page)).toHaveCount(so + 1);
  });

  test("thước đo: kéo thước thì số món vừa kệ đổi theo", async ({ page }) => {
    await moKe(page);
    const thuoc = page.locator("#thuoc-do input[type=range]");
    const dem = () => page.locator("#thuoc-do .thuoc-mon").count();
    // Thước chỉ chạy mã khi khách tới gần. Con trỏ phải còn ở thước sau khi mã chạy, nên bấm phím là thước đổi.
    await thuoc.focus();
    const bam = (phim: string) => async () => {
      await page.keyboard.press(phim);
      return dem();
    };
    await expect.poll(bam("Home")).toBeLessThan(await dem());
    const it = await dem();
    await expect.poll(bam("End")).toBeGreaterThan(it);
    await page.keyboard.press("Home");
    await expect(page.locator("#thuoc-do [role=status]")).toContainText("Kệ 30 cm");
  });
});

test.describe("giảm chuyển động", () => {
  test.use({ reducedMotion: "reduce" } as object);
  test("món không rơi, vẫn đứng đúng chỗ", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await moKe(page);
    const so = await dsMon(page).count();
    await page.locator(".khay-o").first().click();
    await expect(dsMon(page)).toHaveCount(so + 1);
    expect(
      await page.evaluate(
        () =>
          document
            .querySelector(".ke-dau .ke-ds")!
            .getAnimations({ subtree: true })
            .filter((a) => !(a instanceof CSSTransition)).length,
      ),
    ).toBe(0);
  });
});

test.describe("tắt JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("đọc được tên, giá, link các món trên kệ", async ({ page }) => {
    await page.goto("/");
    const so = await dsMon(page).count();
    expect(so).toBeGreaterThan(0);
    await expect(dsMon(page).first()).toHaveAttribute("href", /\/mon\//);
    const dong = page.locator(".ds-mon-ke li");
    await expect(dong.first()).toBeVisible();
    await expect(dong.first()).toContainText(/\d+\.000đ/);
    await expect(page.locator(".ke-dau .khay")).toBeHidden();
  });
});

for (const giaoDien of ["sang", "toi"])
  for (const rong of [390, 1440])
    test(`tiếp cận của kệ, ${rong} px, giao diện ${giaoDien}`, async ({ page }) => {
      await page.setViewportSize({ width: rong, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript((gd) => localStorage.setItem("p4-giao-dien", gd), giaoDien);
      const soat = async (ten: string) => {
        const kq = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        expect(
          kq.violations.map(
            (v) =>
              `${ten} ${v.id}: ${v.nodes
                .map((n) => n.target.join(" "))
                .slice(0, 3)
                .join(" | ")}`,
          ),
        ).toEqual([]);
      };
      await moKe(page);
      for (const tuong of ["hong", "troi", "bo", "la", "reu", "man"]) {
        await page.locator(`input[name=tuong][value=${tuong}]`).check({ force: true });
        await page.waitForTimeout(400);
        await soat(tuong);
      }
      await dsMon(page).first().click();
      await soat("thẻ món");
      const k = (await luu(page))!;
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Dọn trống" }).click();
      await soat("kệ trống");
      const ke = await page.locator("#ke-bay-san a").first().getAttribute("href");
      await page.goto(ke!);
      await soat("kệ bày sẵn");
      await page.goto(`/xem-ke?k=${k}`);
      await expect(page.locator(".mon-ke").first()).toBeVisible();
      await soat("xem kệ");
    });
