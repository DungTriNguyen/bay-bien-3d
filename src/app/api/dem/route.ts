import { getCloudflareContext } from "@opennextjs/cloudflare";
import { docSuKien } from "@/domain/dem";

type BoDem = { writeDataPoint(diem: { indexes: [string]; blobs: string[] }): void };

/** Chạy bằng next dev hay next start thì không có Cloudflare, lúc đó không đếm. */
function boDem(): BoDem | undefined {
  try {
    return (getCloudflareContext().env as { DEM?: BoDem }).DEM;
  } catch {
    return undefined;
  }
}

/** Không đọc địa chỉ mạng, loại máy hay trang trước của khách. Thứ tự ô ghi ở ADR-007, đổi là số cũ sai nghĩa. */
export async function POST(yeuCau: Request) {
  if (yeuCau.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const suKien = docSuKien(await yeuCau.text());
  if (!suKien) return new Response(null, { status: 400 });
  const { viec, trang, kenh } = suKien;
  boDem()?.writeDataPoint({ indexes: [viec], blobs: [viec, trang, kenh] });
  return new Response(null, { status: 204 });
}
