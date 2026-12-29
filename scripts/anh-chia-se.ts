/**
 * Ảnh chia sẻ 1200 × 630 cho từng món, nhóm, kệ và trang thông tin: public/og/<tên>.jpg.
 * Mọi thứ lấy từ dữ liệu của web: thêm món, thêm kệ là có ảnh, không phải sửa tệp này.
 * JPEG vì Zalo, Facebook, Messenger đọc ổn định hơn WebP. Không vẽ chữ để không phụ thuộc phông của máy build,
 * tên shop là logo. Tự chạy trước mỗi lần build, tệp ra không đưa lên git.
 */
import { mkdir, readFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { caoHien, type Tuong } from "@/domain/ke";
import type { AnhKe, MonTu } from "@/domain/ke-bay-san";
import type { AnhDayDu } from "@/domain/mon";
import { getKho } from "@/data";
import { DS_TRANG, trangThongTin } from "@/shared/config/trang-thong-tin";

const W = 1200;
const H = 630;
const RA = "public/og";

type MauTuong = Record<"tuong" | "tren-tuong" | "nhan-tuong", string>;
type Do = { anh: AnhKe; caoMm: number };

/** Tệp ảnh nhỏ nhất vẫn đủ rộng. */
const tepAnh = (a: Pick<AnhDayDu, "tep" | "ma" | "co">, rong: number) =>
  join("public/anh", `${a.tep}.${a.ma}-${a.co.find((c) => c >= rong) ?? a.co.at(-1)!}.webp`);

/** Màu của sáu tường nằm ở brand/mau.css, web cũng đọc ở đó. */
async function docTuong(): Promise<(t: Tuong) => MauTuong> {
  const css = await readFile("brand/mau.css", "utf8");
  const khoi = (bo: string) => {
    const i = css.indexOf(`${bo} {`);
    if (i < 0) return {};
    return Object.fromEntries(
      [...css.slice(i, css.indexOf("}", i)).matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]),
    );
  };
  return (t) => ({ ...khoi("[data-tuong]"), ...khoi(`[data-tuong="${t}"]`) }) as MauTuong;
}

/** Logo bản chính, đổi hai màu gốc sang màu cần dùng. */
async function veLogo(rong: number, chu: string, dau: string) {
  const svg = (await readFile("brand/logo/svg/logo-bay-bien-nen-sang.svg", "utf8"))
    .replace(/#3a1026/gi, chu)
    .replace(/#d9291c/gi, dau);
  const { data, info } = await sharp(Buffer.from(svg), { density: 300 })
    .resize({ width: rong })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { input: data, rong: info.width, cao: info.height };
}

const xuat = (nen: string, lop: OverlayOptions[], ten: string) =>
  sharp({ create: { width: W, height: H, channels: 3, background: nen } })
    .composite(lop)
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(join(RA, `${ten}.jpg`));

/** Một bức tường, logo ở trên, các món tách nền đứng thành hàng trên một nét ngang. */
async function veKe(ten: string, ds: readonly Do[], m: MauTuong) {
  const DAY = 536;
  const CAO = 340;
  const LE = 64;
  const KHE = ds.length > 5 ? 16 : 32;
  const goc = ds.map(({ anh, caoMm }) => ({ anh, cao: caoHien(caoMm), rong: (caoHien(caoMm) * anh.rong) / anh.cao }));
  const tongRong = goc.reduce((t, x) => t + x.rong, 0);
  const tiLe = Math.min(CAO / Math.max(...goc.map((x) => x.cao)), (W - LE * 2 - KHE * (goc.length - 1)) / tongRong);
  let x = (W - tongRong * tiLe - KHE * (goc.length - 1)) / 2;
  const lop: OverlayOptions[] = [];
  for (const g of goc) {
    const rong = Math.max(1, Math.round(g.rong * tiLe));
    const cao = Math.max(1, Math.round(g.cao * tiLe));
    lop.push({
      input: await sharp(tepAnh(g.anh, rong)).resize({ width: rong, height: cao, fit: "fill" }).png().toBuffer(),
      left: Math.round(x),
      top: DAY - cao,
    });
    x += g.rong * tiLe + KHE;
  }
  // Món thấp thì tường còn trống nhiều, logo to ra cho đỡ hụt. Ô xem trước trong khung chat rất nhỏ nên càng to càng dễ đọc.
  const trong = DAY - Math.max(...goc.map((g) => g.cao)) * tiLe;
  const logo = await veLogo(Math.round(Math.min(600, Math.max(340, trong * 1.9))), m["tren-tuong"], m["nhan-tuong"]);
  await xuat(
    m.tuong,
    [
      ...lop,
      { input: { create: { width: W, height: 12, channels: 3, background: m["tren-tuong"] } }, left: 0, top: DAY },
      { input: logo.input, left: Math.round((W - logo.rong) / 2), top: Math.round((trong - logo.cao) / 2) },
    ],
    ten,
  );
}

async function main() {
  const kho = getKho("vi");
  const [mon, dip, ke, tu, macDinh, mau] = await Promise.all([
    kho.dsMon(),
    kho.dsDip(),
    kho.dsKe(),
    kho.tuKe(),
    kho.keMacDinh(),
    docTuong(),
  ]);
  await mkdir(RA, { recursive: true });
  const { dam, "tren-dam": trenDam } = (
    JSON.parse(await readFile("brand/brand.json", "utf8")) as {
      themes: { sang: { tokens: Record<"dam" | "tren-dam", string> } };
    }
  ).themes.sang.tokens;
  const giu = new Set<string>();

  /** Món và nhóm: ảnh thật của món, bên trái là mảng mận có logo. */
  const DAI = 350;
  const logoDam = await veLogo(DAI - 70, trenDam, mau("man")["nhan-tuong"]);
  const veAnh = async (ten: string, a: AnhDayDu) => {
    const anh = await sharp(tepAnh(a, W - DAI))
      .resize({ width: W - DAI, height: H, fit: "cover", position: "centre" })
      .toBuffer();
    giu.add(ten);
    await xuat(
      dam,
      [
        { input: anh, left: DAI, top: 0 },
        { input: logoDam.input, left: 35, top: Math.round((H - logoDam.cao) / 2) },
      ],
      ten,
    );
  };

  const doCuaKe = (k: (typeof ke)[number]): Do[] =>
    k.ke.mon.map((x) => {
      const m = tu.find((y) => y.ma === x.ma)!.mau.find((c) => c.id === x.mau)!;
      return { anh: m.anh, caoMm: m.caoMm };
    });
  const mauDau = (m: MonTu): Do => ({ anh: m.mau[0]!.anh, caoMm: m.mau[0]!.caoMm });
  /** Mỗi trang thông tin bày một nhóm món khác nhau, lấy vòng quanh tủ. */
  const TREN_TRANG = 5;
  const tuongTrang: Tuong[] = ["troi", "la", "bo", "hong", "reu"];
  const veTrang = (tep: string, i: number) => {
    const ds = Array.from({ length: Math.min(TREN_TRANG, tu.length) }, (_, j) => mauDau(tu[(i * 3 + j) % tu.length]!));
    giu.add(tep);
    return veKe(tep, ds, mau(tuongTrang[i % tuongTrang.length]!));
  };

  const trang = [...new Set(DS_TRANG.map((t) => trangThongTin[t].anhChiaSe))];
  giu.add("trang-chu");
  await veKe("trang-chu", doCuaKe(macDinh), mau(macDinh.tuong));
  await Promise.all([
    ...mon.map((m) => veAnh(`mon-${m.slug}`, m.anh[0]!)),
    ...dip.map((d) => veAnh(`dip-${d.slug}`, d.anhBia)),
    ...ke.map((k) => {
      giu.add(`ke-${k.slug}`);
      return veKe(`ke-${k.slug}`, doCuaKe(k), mau(k.tuong));
    }),
    ...trang.map(veTrang),
  ]);
  for (const f of await readdir(RA)) if (!giu.has(f.replace(/\.jpg$/, ""))) await rm(join(RA, f));
  console.log(`og: ${giu.size} ảnh trong ${RA}/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
