/**
 * Thu nhỏ ảnh gốc: assets-src/<tên>.{jpg,png} thành public/anh/<tên>.<mã>-<rộng>.{avif,webp}
 * và ghi thông số vào src/content/anh.json. Mã tính từ nội dung ảnh, nên thay ảnh là đổi địa chỉ ảnh
 * và trình duyệt không giữ bản cũ. Ảnh gốc không nằm trong repo: máy nào thiếu ảnh gốc thì giữ thông số cũ.
 *
 *   npm run anh
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp";
import { cacCo } from "@/domain/anh-shop";
import type { ThongSoAnh } from "@/domain/mon";
import { vietJson } from "@/domain/quan-tri";
import { DUOI_ANH, lamCo } from "./lam-co";

const GOC = "assets-src";
const RA = "public/anh";
const BANG = "src/content/anh.json";

async function main() {
  await mkdir(RA, { recursive: true });
  const bang: Record<string, ThongSoAnh> = existsSync(BANG) ? JSON.parse(await readFile(BANG, "utf8")) : {};
  const tep = existsSync(GOC) ? (await readdir(GOC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];

  for (const f of tep) {
    const { name } = parse(f);
    if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`Tên ảnh chỉ gồm chữ thường không dấu, số, gạch nối: ${f}`);
    const duLieu = await readFile(join(GOC, f));
    const ma = createHash("sha256").update(duLieu).digest("hex").slice(0, 8);
    const { width: rong = 0, height: cao = 0 } = await sharp(await sharp(duLieu).rotate().toBuffer()).metadata();
    const co = cacCo(name, rong);
    const ra = join(RA, `${name}.${ma}`);
    if (bang[name]?.ma !== ma || !co.every((c) => existsSync(`${ra}-${c}.avif`))) await lamCo(duLieu, co, ra, 5);
    const { dominant: d } = await sharp(duLieu).resize(64).stats();
    const nen = `#${[d.r, d.g, d.b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
    bang[name] = { ma, rong, cao, co, nen };
  }

  const xep = Object.fromEntries(Object.entries(bang).sort(([a], [b]) => (a < b ? -1 : 1)));
  await writeFile(BANG, vietJson(xep));
  const giu = new Set(
    Object.entries(xep).flatMap(([ten, a]) => a.co.flatMap((c) => DUOI_ANH.map((d) => `${ten}.${a.ma}-${c}.${d}`))),
  );
  for (const f of await readdir(RA)) if (!giu.has(f)) await rm(join(RA, f));
  console.log(`anh: ${tep.length} ảnh gốc, ${giu.size} tệp trong ${RA}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
