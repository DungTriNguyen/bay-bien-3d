import { useCallback, useState } from "react";
import type { TenTep } from "@/domain/quan-tri";
import type { LoiDua } from "@/shared/config/chu-quan-tri";
import { duaLen, loaiLoi } from "./goi";
import { docNho, ghiNho, KHOA_VUA_DUA } from "./nho";
import type { TrangThai } from "./thanh-dua";

/** Để ngoài thành phần vì React không cho gọi đồng hồ trong lúc vẽ. */
export const bayGio = () => Date.now();

type Viec = {
  tep: Partial<Record<TenTep, string>>;
  ma: Partial<Record<TenTep, string>>;
  /** Ảnh mới, theo đường dẫn trong repo. */
  anh?: Record<string, Blob>;
  /** Dòng đầu của lời ghi, rồi tên những chỗ đã sửa. */
  loiGhi: [dau: string, daSua: string];
  /** Có người sửa trước thì lấy bản mới về trước khi báo. */
  taiLai: () => Promise<unknown>;
};
/** GitHub nhận dài hơn, nhưng lịch sử chỉ cần đọc lướt là hiểu. */
const LOI_GHI_DAI = 900;

/** Phần chung của mọi biểu mẫu: tình trạng lần đưa lên gần nhất, kể cả lần trước khi đóng trang. */
export function useDua(khiHetHan: () => void) {
  const [trangThai, datTrangThai] = useState<TrangThai>(() => {
    const { ma, luc } = docNho(KHOA_VUA_DUA);
    return ma ? { loai: "cho", ma, luc: Number(luc) } : { loai: "yen" };
  });

  const hong = useCallback(
    (e: unknown) => {
      const loai = loaiLoi(e);
      if (loai === "het-han") return khiHetHan();
      datTrangThai({ loai: "loi", loi: loai === "khong-co" ? "hong" : (loai satisfies LoiDua) });
    },
    [khiHetHan],
  );

  /** Ghi lên GitHub, trả về mã commit. Chưa ghi được thì trả về null, câu báo đã nằm ở trangThai. */
  const dua = async ({ tep, ma: maLucDoc, anh, loiGhi: [dau, daSua], taiLai }: Viec): Promise<string | null> => {
    const luc = bayGio();
    datTrangThai({ loai: "dang" });
    try {
      const ma = await duaLen(tep, maLucDoc, `${dau}\n\n${daSua.slice(0, LOI_GHI_DAI)}`, anh);
      ghiNho(KHOA_VUA_DUA, { ma, luc: String(luc) });
      datTrangThai({ loai: "cho", ma, luc });
      return ma;
    } catch (e) {
      if (loaiLoi(e) === "xung-dot") await taiLai();
      hong(e);
      return null;
    }
  };
  return { trangThai, datTrangThai, hong, dua };
}
