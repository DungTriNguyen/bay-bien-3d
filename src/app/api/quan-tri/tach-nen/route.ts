import { getCloudflareContext } from "@opennextjs/cloudflare";
import { KHOI_TOI_DA } from "@/domain/quan-tri";
import { chanNguoiLa, traLoi } from "../may-chu";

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
  const chan = await chanNguoiLa(yeuCau);
  if (chan) return chan;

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
