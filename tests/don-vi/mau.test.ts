import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import brand from "../../brand/brand.json";

const css = readFileSync("brand/mau.css", "utf8");
const khoi = (bo: string) => {
  const i = css.indexOf(bo);
  return Object.fromEntries(
    [...css.slice(css.indexOf("{", i), css.indexOf("}", i)).matchAll(/--([a-z-]+):\s*([^;]+);/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
};
const moiTep = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((t) => /\.(css|tsx?)$/.test(t))
  .map((t) => readFileSync(`src/${t}`, "utf8"))
  .join("\n");

const so = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const tuongPhan = (a: string, b: string) => {
  const [x, y] = [so(a), so(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

describe("bảng màu", () => {
  it("brand.json và mau.css ghi cùng một màu", () => {
    expect(khoi(":root")).toMatchObject(brand.themes.sang.tokens);
    expect(khoi('[data-giao-dien="toi"]')).toMatchObject(brand.themes.toi.tokens);
  });
  it("biến CSS nào mã dùng cũng có khai báo", () => {
    const khai = new Set([...(css + moiTep).matchAll(/(--[a-z][a-z0-9-]*)["']?\s*:/g)].map((m) => m[1]));
    const dung = new Set([...(css + moiTep).matchAll(/var\((--[a-z][a-z0-9-]*)/g)].map((m) => m[1]!));
    // next/font đặt hai biến phông lúc chạy.
    expect([...dung].filter((x) => !khai.has(x) && !/^--f-/.test(x))).toEqual([]);
  });
  it.each(["sang", "toi"] as const)("chữ trên nền đạt 4,5, viền ô đạt 3 ở giao diện %s", (gd) => {
    const t = { ...brand.themes.sang.tokens, ...brand.themes[gd].tokens };
    for (const nen of [t.nen, t.o, t.hop])
      for (const chu of [t.chu, t.phu, t.nhan])
        expect(tuongPhan(chu, nen), `${chu} trên ${nen}`).toBeGreaterThanOrEqual(4.5);
    expect(tuongPhan(t["tren-nut"], t.nut)).toBeGreaterThanOrEqual(4.5);
    expect(tuongPhan(t["tren-dam"], t.dam)).toBeGreaterThanOrEqual(4.5);
    for (const nen of [t.nen, t.o]) expect(tuongPhan(t["vien-dam"], nen)).toBeGreaterThanOrEqual(3);
  });
});
