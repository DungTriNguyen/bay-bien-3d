/** Repo chứa nội dung của web. Trang quản trị chỉ đọc và ghi đúng repo này (ADR-008). */
export const KHO_GITHUB = "DungTriNguyen/bay-bien-3d";

const [chu, repo] = KHO_GITHUB.split("/") as [string, string];
export const TEN_REPO = repo;

/** Mở trang tạo khóa của GitHub với tên, thời hạn và quyền đã điền sẵn. Chủ shop chỉ còn chọn repo. */
export const LINK_TAO_KHOA = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: "Quan tri web",
  description: "Sua noi dung web tu trang quan tri",
  target_name: chu,
  expires_in: "366",
  contents: "write",
})}`;

/** Nơi xem và xóa các khóa đã tạo, dùng khi mất máy. */
export const LINK_DS_KHOA = "https://github.com/settings/personal-access-tokens";
