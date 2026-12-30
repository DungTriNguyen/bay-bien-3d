/** Trang nào được cho lên Google (ADR-002). Sitemap và thẻ robots cùng dùng một luật này. */
type MonGon = { slug: string; demo: boolean; dip: string[]; trangThai: "nhan-dat" | "sap-co" };

export const DU_MON = 3;

export const monLenGoogle = (m: Pick<MonGon, "demo">): boolean => !m.demo;

/** Nhóm cần đủ món thật đang nhận đặt, không tính món mẫu. */
export function dipLenGoogle(slug: string, mon: readonly MonGon[]): boolean {
  return mon.filter((m) => !m.demo && m.trangThai === "nhan-dat" && m.dip.includes(slug)).length >= DU_MON;
}

/** Kệ bày sẵn: mọi món trên kệ là món thật và đang nhận đặt. Giá kệ cộng từ các món đó, thiếu một món là giá sai. */
export const keLenGoogle = (ke: { mon: readonly Pick<MonGon, "demo" | "trangThai">[] }): boolean =>
  ke.mon.length > 0 && ke.mon.every((m) => !m.demo && m.trangThai === "nhan-dat");

/** Trang chủ và trang tất cả món: có ít nhất một món thật. */
export const trangChungLenGoogle = (mon: readonly Pick<MonGon, "demo">[]): boolean => mon.some(monLenGoogle);

/** Cách đặt, hỏi đáp, chính sách có nêu con số cam kết, nên còn phải chờ chủ shop chốt điều khoản. */
export const trangCamKetLenGoogle = (mon: readonly Pick<MonGon, "demo">[], khoan: { demo: boolean }): boolean =>
  trangChungLenGoogle(mon) && !khoan.demo;
