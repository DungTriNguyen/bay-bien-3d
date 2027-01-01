import {
  cacCo,
  CANH_ANH,
  chamMep,
  daTachNen,
  KHUNG_KE,
  khungSat,
  maAnhShop,
  mauTrungBinh,
  tenAnhShop,
  thuVua,
  type Khung,
} from "@/domain/anh-shop";
import type { ThongSoAnh } from "@/domain/mon";
import { tachNen } from "./goi";

/** Xử lý ảnh ngay trên máy chủ shop, trước khi đưa lên (ADR-009). Ảnh vẽ lại nên mất tọa độ nơi chụp. */
export type AnhMoi = { tep: string; blob: Blob; thongSo: ThongSoAnh };

export class LoiAnh extends Error {
  constructor(readonly loai: "khong-doc" | "khong-tach") {
    super(loai);
  }
}

/** Ảnh gửi đi tách nền. Lớn hơn thì chậm mà viền không nét hơn bao nhiêu. */
const CANH_TACH = 1600;
/** Ảnh nặng hơn mức này thì nén thêm, vì máy chủ chỉ nhận khối dưới 3 MB sau khi mã hóa. */
const NANG = 2_100_000;

/** Đọc bằng thẻ ảnh thì trình duyệt nào cũng tự xoay ảnh chụp dọc, và ảnh 48 MP không chiếm hết bộ nhớ của Safari. */
async function mo(blob: Blob): Promise<HTMLImageElement> {
  const anh = new Image();
  anh.src = URL.createObjectURL(blob);
  try {
    await anh.decode();
    return anh;
  } catch {
    throw new LoiAnh("khong-doc");
  } finally {
    URL.revokeObjectURL(anh.src);
  }
}

type Co = { rong: number; cao: number };
function ve(anh: HTMLImageElement | HTMLCanvasElement, tu: Khung, ra: Co, nen?: string) {
  const khung = document.createElement("canvas");
  khung.width = ra.rong;
  khung.height = ra.cao;
  const but = khung.getContext("2d", { willReadFrequently: true })!;
  but.imageSmoothingQuality = "high";
  if (nen) {
    but.fillStyle = nen;
    but.fillRect(0, 0, ra.rong, ra.cao);
  }
  but.drawImage(anh, tu.x, tu.y, tu.rong, tu.cao, 0, 0, ra.rong, ra.cao);
  return { khung, hinh: { data: but.getImageData(0, 0, ra.rong, ra.cao).data, ...ra } };
}
const caAnh = (a: HTMLImageElement): Khung => ({ x: 0, y: 0, rong: a.naturalWidth, cao: a.naturalHeight });
const veThu = (a: HTMLImageElement, toiDa: Co, nen?: string) => ve(a, caAnh(a), thuVua(caAnh(a), toiDa), nen);

const xuat = (khung: HTMLCanvasElement, kieu: "image/jpeg" | "image/png", dep?: number): Promise<Blob> =>
  new Promise((xong, hong) => khung.toBlob((b) => (b ? xong(b) : hong(new LoiAnh("khong-doc"))), kieu, dep));

async function dong(blob: Blob, { data, rong, cao }: ReturnType<typeof ve>["hinh"], slug: string, mau?: string) {
  const ma = maAnhShop(await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()));
  const tep = tenAnhShop(slug, ma, mau);
  return { tep, blob, thongSo: { ma, rong, cao, co: cacCo(tep, rong), nen: mauTrungBinh({ data }) } };
}

/** Ảnh trên trang món: thu nhỏ, giữ nguyên khung hình. Ảnh nền trong thì lót trắng. */
export async function anhMon(tep: Blob, slug: string): Promise<AnhMoi> {
  const { khung, hinh } = veThu(await mo(tep), { rong: CANH_ANH, cao: CANH_ANH }, "white");
  const vua = await xuat(khung, "image/jpeg", 0.86);
  return dong(vua.size > NANG ? await xuat(khung, "image/jpeg", 0.6) : vua, hinh, slug);
}

/** Hình trên kệ: tách nền nếu ảnh chưa trong nền, rồi cắt sát món. cham: món chạm mép ảnh, có thể bị chụp thiếu. */
export async function hinhKe(tep: Blob, slug: string, mau: string): Promise<AnhMoi & { cham: boolean }> {
  const toiDa = { rong: CANH_TACH, cao: CANH_TACH };
  let { khung, hinh } = veThu(await mo(tep), toiDa);
  const canTach = !daTachNen(hinh);
  if (canTach) {
    const da = await tachNen(await xuat(khung, "image/jpeg", 0.9));
    if (!da) throw new LoiAnh("khong-tach");
    ({ khung, hinh } = veThu(await mo(da), toiDa));
  }
  const sat = daTachNen(hinh) ? khungSat(hinh) : null;
  if (!sat) throw new LoiAnh("khong-tach");
  const ra = ve(khung, sat, thuVua(sat, KHUNG_KE));
  const anh = await dong(await xuat(ra.khung, "image/png"), ra.hinh, slug, mau);
  return { ...anh, cham: canTach && chamMep(sat, hinh) };
}
