/**
 * Làm các cỡ cho ảnh chủ shop tải lên từ trang quản trị (ADR-009): anh-shop/<tên>.<mã>.{jpg,png}
 * thành public/anh/<tên>.<mã>-<rộng>.{avif,webp}. Tự chạy trước mỗi lần dựng web, tệp ra không đưa lên git.
 * Ảnh nào đã làm thì lấy lại ở .next/cache, chỗ Cloudflare giữ giữa hai lần dựng khi bật Build cache.
 */
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { duongAnhShop, laAnhShop } from "@/domain/anh-shop";
import type { ThongSoAnh } from "@/domain/mon";
import { DUOI_ANH, lamCo } from "./lam-co";

const RA = "public/anh";
const NHO = ".next/cache/anh-shop";

async function main() {
  await Promise.all([RA, NHO].map((d) => mkdir(d, { recursive: true })));
  const bang = JSON.parse(await readFile("src/content/anh.json", "utf8")) as Record<string, ThongSoAnh>;
  const ds = Object.entries(bang).filter(([, a]) => laAnhShop(a.ma));
  let moi = 0;
  for (const [tep, { ma, co }] of ds) {
    const nho = join(NHO, `${tep}.${ma}`);
    const ra = co.flatMap((c) => DUOI_ANH.map((d) => `${nho}-${c}.${d}`));
    if (!ra.every((f) => existsSync(f))) {
      const goc = duongAnhShop(tep, ma);
      if (!existsSync(goc)) throw new Error(`Thiếu ảnh ${goc}, anh.json có ghi ảnh này`);
      await lamCo(await readFile(goc), co, nho, 2);
      moi++;
    }
    await Promise.all(ra.map((f) => copyFile(f, join(RA, basename(f)))));
  }
  if (ds.length) console.log(`anh-shop: ${ds.length} ảnh tải lên, làm mới ${moi}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
