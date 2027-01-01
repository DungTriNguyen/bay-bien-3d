import { getCloudflareContext } from "@opennextjs/cloudflare";
import { KHOI_TOI_DA } from "@/domain/quan-tri";
import { COOKIE_XOA, docKhoa, goiGitHub, traLoi, tuWebNay } from "../may-chu";

/** Phần của binding Images mà trang này dùng. */
type Images = {
  input(anh: ReadableStream): {
    transform(doi: { segment: "foreground" }): {
      output(ra: { format: "image/png" }): Promise<{ image(): ReadableStream }>;
    };
  };
};

function images(): Images | undefined {
  try {
    return (getCloudflareContext().env as { IMAGES?: Images }).IMAGES;
  } catch {
    return undefined;
  }
}

/** Nhận ảnh JPEG, trả ảnh PNG đã bỏ nền (ADR-009). Chỉ khóa ghi được repo mới dùng được, vì mỗi tháng có hạn số lượt. */
export async function POST(yeuCau: Request) {
  if (!tuWebNay(yeuCau)) return traLoi(403);
  const khoa = docKhoa(yeuCau);
  if (!khoa) return traLoi(401);
  const repo = await goiGitHub(khoa, "GET", { duong: "" });
  if (repo?.status === 401) return traLoi(401, undefined, COOKIE_XOA);
  if (!repo?.ok) return traLoi(502);
  const { permissions } = (await repo.json()) as { permissions?: { push?: boolean } };
  if (!permissions?.push) return traLoi(403);

  const anh = await yeuCau.arrayBuffer();
  if (!anh.byteLength || anh.byteLength > KHOI_TOI_DA) return traLoi(400);
  const may = images();
  if (!may) return traLoi(503);
  try {
    const ra = await may
      .input(new Blob([anh]).stream())
      .transform({ segment: "foreground" })
      .output({ format: "image/png" });
    return new Response(ra.image(), { headers: { "content-type": "image/png", "cache-control": "no-store" } });
  } catch (e) {
    console.error("tach-nen", e instanceof Error ? e.message : e);
    return traLoi(503);
  }
}
