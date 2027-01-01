import { docGoi, KHOI_TOI_DA, laGuiAnh, type Goi } from "@/domain/quan-tri";
import { COOKIE_XOA, docKhoa, goiGitHub, traLoi, tuWebNay } from "../../may-chu";

type NguCanh = { params: Promise<{ duong: string[] }> };

/** Ảnh đã được trình duyệt gói thành JSON base64. Gói này to nên chuyển nguyên, không đọc bên trong. */
async function docYeuCau(yeuCau: Request, duong: string): Promise<Goi | null> {
  if (!laGuiAnh(yeuCau.method, duong))
    return docGoi(yeuCau.method, duong, new URL(yeuCau.url).searchParams, await yeuCau.text());
  const than = await yeuCau.arrayBuffer();
  return than.byteLength <= KHOI_TOI_DA ? { duong, than } : null;
}

/** Chặng giữa trình duyệt và GitHub: gắn khóa, và chỉ chuyển những việc ghi trong domain/quan-tri.ts. */
async function chuyen(yeuCau: Request, { params }: NguCanh) {
  if (!tuWebNay(yeuCau)) return traLoi(403);
  const khoa = docKhoa(yeuCau);
  if (!khoa) return traLoi(401);
  const goi = await docYeuCau(yeuCau, (await params).duong.join("/"));
  if (!goi) return traLoi(400);
  const kq = await goiGitHub(khoa, yeuCau.method, goi);
  if (!kq) return traLoi(502);
  // Khóa hết hạn hoặc đã bị xóa trên GitHub thì quên luôn, lần sau trang hỏi khóa mới.
  if (kq.status === 401) return traLoi(401, undefined, COOKIE_XOA);
  return new Response(kq.body, {
    status: kq.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export { chuyen as GET, chuyen as PATCH, chuyen as POST };
