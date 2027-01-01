import { xetKhoa, type Goi } from "@/domain/quan-tri";
import { KHO_GITHUB } from "@/shared/config/quan-tri";

/** Phần máy chủ của trang quản trị: giữ khóa trong cookie và gọi GitHub (ADR-008). Không ghi khóa ra nhật ký. */
const TEN = "khoa-quan-tri";
const LUAT = "Path=/api/quan-tri; HttpOnly; Secure; SameSite=Strict";
const BA_MUOI_NGAY = 30 * 86_400;

export const cookieKhoa = (khoa: string) => `${TEN}=${khoa}; Max-Age=${BA_MUOI_NGAY}; ${LUAT}`;
export const COOKIE_XOA = `${TEN}=; Max-Age=0; ${LUAT}`;

export function docKhoa(yeuCau: Request): string | null {
  const o = yeuCau.headers
    .get("cookie")
    ?.split("; ")
    .find((c) => c.startsWith(`${TEN}=`));
  const khoa = o?.slice(TEN.length + 1) ?? "";
  return xetKhoa(khoa) === "duoc" ? khoa : null;
}

/** Trang khác, kể cả trang mở từ link lạ, không gọi được vào đây. */
export const tuWebNay = (yeuCau: Request) => yeuCau.headers.get("sec-fetch-site") === "same-origin";

export const traLoi = (ma: number, noiDung?: object, cookie?: string) =>
  new Response(noiDung ? JSON.stringify(noiDung) : null, {
    status: ma,
    headers: {
      "cache-control": "no-store",
      ...(noiDung && { "content-type": "application/json" }),
      ...(cookie && { "set-cookie": cookie }),
    },
  });

/** duong trống là hỏi chính repo. Không tới được GitHub thì trả null. */
export async function goiGitHub(khoa: string, cach: string, { duong, than }: Goi): Promise<Response | null> {
  try {
    return await fetch(`https://api.github.com/repos/${KHO_GITHUB}${duong && `/${duong}`}`, {
      method: cach,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${khoa}`,
        "user-agent": "shelf-3d-quan-tri",
        "x-github-api-version": "2022-11-28",
        ...(than && { "content-type": "application/json" }),
      },
      body: than,
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return null;
  }
}

/** Việc chỉ người ghi được repo mới làm được. Trả về câu từ chối, hoặc null là cho qua. */
export async function chanNguoiLa(yeuCau: Request): Promise<Response | null> {
  if (!tuWebNay(yeuCau)) return traLoi(403);
  const khoa = docKhoa(yeuCau);
  if (!khoa) return traLoi(401);
  const repo = await goiGitHub(khoa, "GET", { duong: "" });
  if (repo?.status === 401) return traLoi(401, undefined, COOKIE_XOA);
  if (!repo?.ok) return traLoi(502);
  const { permissions } = (await repo.json()) as { permissions?: { push?: boolean } };
  return permissions?.push ? null : traLoi(403);
}
