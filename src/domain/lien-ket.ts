import { chuanHoa, DAI_TOI_DA } from "./chu-khac";
import { gonLuaChon, kepSoLuong, type LuaChon, type MonGia } from "./gia";
import type { KieuKhac } from "./mon";

/** Lựa chọn của khách nằm trên link, web không lưu lên máy chủ. */
export function thamSo(chon: LuaChon): string {
  const p = new URLSearchParams();
  if (chuanHoa(chon.chu)) p.set("ten", chuanHoa(chon.chu));
  if (chuanHoa(chon.chu) && chon.kieu) p.set("kieu", chon.kieu);
  p.set("mau", chon.mau);
  if (chon.soLuong > 1) p.set("sl", String(chon.soLuong));
  return p.toString();
}

/** Trang món đọc được lựa chọn từ link nên không cần trang xem riêng. */
export function linkMon(slug: string, chon: LuaChon): string {
  return `/mon/${slug}?${thamSo(chon)}`;
}

/** Đọc lựa chọn từ link. Link do người khác gửi nên giá trị lạ thì bỏ, lấy giá trị đầu của món. */
export function docThamSo(tim: string, mon: Pick<MonGia, "khac"> & { mau: { id: string }[] }): LuaChon {
  const p = new URLSearchParams(tim);
  const ten = chuanHoa((p.get("ten") ?? "").slice(0, DAI_TOI_DA * 2)).slice(0, DAI_TOI_DA);
  return gonLuaChon(mon, {
    chu: ten,
    kieu: (p.get("kieu") ?? undefined) as KieuKhac | undefined,
    mau: mon.mau.find((m) => m.id === p.get("mau"))?.id ?? mon.mau[0]!.id,
    soLuong: kepSoLuong(Number(p.get("sl") ?? 1)),
  });
}
