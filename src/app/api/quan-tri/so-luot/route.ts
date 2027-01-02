import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cauHoiSo, docKy, docSo } from "@/domain/so-luot";
import { chanNguoiLa, traLoi } from "../may-chu";

/** Phần của binding Analytics SQL mà trang này dùng. */
type SoDem = { query(hoi: { query: string; params: object }): Promise<{ data?: unknown }> };

function soDem(): SoDem | undefined {
  try {
    return (getCloudflareContext().env as { SO_DEM?: SoDem }).SO_DEM;
  } catch {
    return undefined;
  }
}

/** Số lượt trong 7, 30 hoặc 90 ngày qua (ADR-010). Câu hỏi viết sẵn, trình duyệt chỉ chọn được số ngày. */
export async function GET(yeuCau: Request) {
  const ky = docKy(new URL(yeuCau.url).searchParams.get("ngay"));
  if (!ky) return traLoi(400);
  const chan = await chanNguoiLa(yeuCau);
  if (chan) return chan;
  const so = soDem();
  if (!so) return traLoi(503);
  try {
    return traLoi(200, { so: docSo((await so.query(cauHoiSo(ky, Date.now()))).data) });
  } catch (e) {
    console.error("so-luot", e instanceof Error ? e.message : e);
    return traLoi(503);
  }
}
