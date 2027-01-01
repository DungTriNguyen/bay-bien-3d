import { xetKhoa } from "@/domain/quan-tri";
import { COOKIE_XOA, cookieKhoa, docKhoa, goiGitHub, traLoi, tuWebNay } from "../may-chu";

/** Máy này đã vào chưa, và web đang chạy bản commit nào. Mỗi lần mở trang thì nhớ thêm 30 ngày. */
export async function GET(yeuCau: Request) {
  if (!tuWebNay(yeuCau)) return traLoi(403);
  const khoa = docKhoa(yeuCau);
  return traLoi(200, { vao: !!khoa, ban: process.env.BAN_WEB ?? "" }, khoa ? cookieKhoa(khoa) : undefined);
}

/** Vào: thử ghi một mẩu chữ vào GitHub. Mẩu này không nằm trong commit nào nên repo không đổi gì. */
export async function POST(yeuCau: Request) {
  if (!tuWebNay(yeuCau)) return traLoi(403);
  const khoa = (await yeuCau.text()).trim();
  const xet = xetKhoa(khoa);
  if (xet !== "duoc") return traLoi(400, { loi: xet });
  const kq = await goiGitHub(khoa, "POST", { duong: "git/blobs", than: '{"content":"kiem tra khoa","encoding":"utf-8"}' });
  if (kq?.status === 201) return traLoi(200, { vao: true }, cookieKhoa(khoa));
  if (kq?.status === 401) return traLoi(401, { loi: "sai" });
  if (kq?.status === 403 || kq?.status === 404) return traLoi(403, { loi: "khong-quyen" });
  return traLoi(502, { loi: "mang" });
}

export async function DELETE(yeuCau: Request) {
  return tuWebNay(yeuCau) ? traLoi(200, { vao: false }, COOKIE_XOA) : traLoi(403);
}
