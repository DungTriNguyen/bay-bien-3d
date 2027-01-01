/** Kênh nhắn tin của shop. Tệp này chạy ở trình duyệt của khách nên không dùng zod. */
export const KENH = ["zalo", "messenger", "instagram", "telegram"] as const;
export type Kenh = (typeof KENH)[number];

/** Link mở khung chat của từng kênh. Chưa có thì là null, web vẫn soạn và chép lời nhắn. */
export type LinkKenh = Record<Kenh, string | null>;

const MAY_CHU: Record<Kenh, RegExp> = {
  zalo: /^(zalo\.me|zaloapp\.com)$/,
  messenger: /^m\.me$/,
  instagram: /^(www\.)?instagram\.com$|^ig\.me$/,
  telegram: /^t\.me$/,
};

/** Link đúng kênh, mở thẳng vào shop chứ không phải trang chủ của kênh. */
export function laLinkKenh(kenh: Kenh, link: string): boolean {
  if (!URL.canParse(link)) return false;
  const u = new URL(link);
  return u.protocol === "https:" && !u.port && !u.username && MAY_CHU[kenh].test(u.hostname) && u.pathname.length > 2;
}

const SO_ZALO = /^(?:\+?84|0)(\d{9})$/;
const TEN = /^@?([a-z0-9][a-z0-9._]{2,49})$/i;
const LINK_TEN: Record<Exclude<Kenh, "zalo">, string> = {
  messenger: "https://m.me/",
  instagram: "https://www.instagram.com/",
  telegram: "https://t.me/",
};

/** Trang Facebook đổi sang link Messenger. Link chia sẻ không có tên trang nên không đổi được. */
function tuFacebook(u: URL): string | null {
  if (!/(^|\.)(facebook|fb|messenger)\.com$/.test(u.hostname)) return null;
  const ten =
    u.pathname === "/profile.php" ? u.searchParams.get("id") : u.pathname.replace(/^\/t\//, "/").split("/")[1];
  return ten && TEN.test(ten) && !/^(share|groups|people|pages|watch)$/.test(ten) ? LINK_TEN.messenger + ten : null;
}

/** Đổi thứ chủ shop hay có sẵn, như số điện thoại, tên tài khoản hay link trang, thành link mở chat. Không hiểu thì trả null. */
export function chuanLink(kenh: Kenh, nhap: string): string | null {
  const chu = nhap.trim();
  if (kenh === "zalo") {
    const so = SO_ZALO.exec(chu.replace(/[\s.-]/g, ""));
    if (so) return `https://zalo.me/0${so[1]}`;
  } else {
    const ten = TEN.exec(chu);
    if (ten && !/\.(com|me|vn)$/i.test(chu)) return LINK_TEN[kenh] + ten[1];
  }
  const link = /^https?:\/\//i.test(chu) ? chu.replace(/^http:/i, "https:") : `https://${chu}`;
  if (!URL.canParse(link)) return null;
  const u = new URL(link);
  const facebook = kenh === "messenger" && tuFacebook(u);
  // Phần sau dấu hỏi chỉ là mã theo dõi của nút Chia sẻ.
  u.search = u.hash = "";
  const sach = facebook || u.href;
  return laLinkKenh(kenh, sach) ? sach : null;
}
