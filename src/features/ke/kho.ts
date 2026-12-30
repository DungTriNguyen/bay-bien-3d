"use client";

import { useState, useSyncExternalStore } from "react";
import { docKe, ghiKe, type Ke, type TuKe } from "@/domain/ke";
import { taoKhoNho } from "@/shared/lib/kho-nho";

const KHOA = "p4-ke";

/** hoanTac: thông báo kèm nút Hoàn tác thì ở lại lâu hơn. so đổi mỗi lần báo, để hai câu giống nhau vẫn được đọc lại. */
export type CauBao = { chu: string; /** Chỉ đọc thành lời, không hiện. */ phu?: string; hoanTac?: boolean };
export type Bao = CauBao & { so: number };

export type TrangThai = {
  ke: Ke;
  /** Tăng khi cả kệ bị thay, để giao diện biết id món cũ không còn nghĩa. */
  dot: number;
  /** Kệ trước lần đổi gần nhất. Chỉ nhớ một bước. */
  truoc: { ke: Ke; dot: number } | null;
  bao: Bao | null;
  /** Số món trong kệ đã lưu mà nay không còn bán. */
  ngungBan: number;
  /** Trình duyệt chặn lưu, kệ chỉ còn tới khi đóng trang. */
  chanLuu: boolean;
  /** Bản máy chủ vẽ sẵn, chưa đọc máy khách. */
  may?: boolean;
};

/** null: chưa lưu lần nào. undefined: trình duyệt không cho đọc. */
function docMay(): string | null | undefined {
  try {
    return localStorage.getItem(KHOA);
  } catch {
    return undefined;
  }
}

/** Chuỗi đã đọc hoặc ghi gần nhất. Khác với chuỗi trong máy là một thẻ khác vừa sửa kệ. */
let daBiet: string | null | undefined;

const kho = taoKhoNho<TrangThai | null>(() => null);

function tuChuoi(tho: string | null | undefined, tu: TuKe, macDinh: Ke, dot: number): TrangThai {
  daBiet = tho;
  const doc = docKe(tho, tu);
  return {
    ke: doc?.ke ?? macDinh,
    dot,
    truoc: null,
    bao: null,
    ngungBan: doc?.biBo.filter((b) => b.vi !== "het-khac").length ?? 0,
    chanLuu: false,
  };
}

/** Đọc lại máy trước khi sửa, vì khách có thể đang mở kệ ở nhiều thẻ. */
function moiNhat(tu: TuKe, macDinh: Ke): TrangThai {
  const nay = kho.doc();
  const tho = docMay();
  if (!nay) return tuChuoi(tho, tu, macDinh, 1);
  return tho && tho !== daBiet ? tuChuoi(tho, tu, macDinh, nay.dot + 1) : nay;
}

function luu(ke: Ke): boolean {
  try {
    const tho = ghiKe(ke);
    localStorage.setItem(KHOA, tho);
    // Ghi xong mới nhớ. Nhớ trước mà ghi hỏng thì lần sửa sau tưởng bản cũ trong máy là của thẻ khác.
    daBiet = tho;
    return true;
  } catch {
    return false;
  }
}

let soBao = 0;
const taoBao = (cau: CauBao): Bao => ({ ...cau, so: ++soBao });

type CachSua = {
  /** Có thì lần đổi này hoàn tác được. Đổi tường, đổi tên thì không, để vẫn cứu được lần dọn trống trước đó. */
  nho?: boolean;
  /** Thay cả kệ. */
  thay?: boolean;
  /** Việc nhắm vào một món đang thấy. Thẻ khác vừa thay kệ thì bỏ, kẻo trúng nhầm món. */
  theoMon?: boolean;
  bao?: (cu: Ke, moi: Ke) => CauBao | null;
};

export type KhoKe = ReturnType<typeof taoKhoKe>;

/** Mọi thao tác lên kệ đang lưu. tu là danh sách món còn bán, chỉ trang có kệ mới có. */
export function taoKhoKe(tu: TuKe, macDinh: Ke) {
  // Đọc lần đầu thì chưa ghi vào kho, vì đang ở giữa lúc vẽ.
  let khoiDau: TrangThai | null = null;
  const lay = () => kho.doc() ?? (khoiDau ??= moiNhat(tu, macDinh));
  return {
    lay,
    nghe(goi: () => void) {
      const theKhac = (e: StorageEvent) => {
        if (e.key !== KHOA || !e.newValue || e.newValue === daBiet) return;
        kho.ghi(tuChuoi(e.newValue, tu, macDinh, lay().dot + 1));
      };
      const thoi = kho.nghe(goi);
      addEventListener("storage", theKhac);
      return () => {
        thoi();
        removeEventListener("storage", theKhac);
      };
    },
    /** Trả về kệ mới, hoặc null nếu không đổi gì. */
    sua(lam: (ke: Ke) => Ke | null, { nho = true, thay = false, theoMon = false, bao }: CachSua = {}): Ke | null {
      const thay0 = kho.doc();
      const nay = moiNhat(tu, macDinh);
      if (theoMon && thay0 && nay !== thay0) return (kho.ghi(nay), null);
      const moi = lam(nay.ke);
      if (!moi || moi === nay.ke) return null;
      const cau = bao?.(nay.ke, moi);
      const { ten, tuong } = moi;
      kho.ghi({
        ...nay,
        ke: moi,
        dot: nay.dot + (thay ? 1 : 0),
        truoc: nho
          ? { ke: nay.ke, dot: nay.dot }
          : nay.truoc && { ...nay.truoc, ke: { ...nay.truoc.ke, ten, tuong } },
        bao: cau ? taoBao(cau) : nho && nay.bao?.hoanTac ? null : nay.bao,
        ngungBan: 0,
        chanLuu: !luu(moi),
      });
      return moi;
    },
    hoanTac(chu: string): boolean {
      const nay = moiNhat(tu, macDinh);
      if (!nay.truoc) return false;
      kho.ghi({ ...nay, ...nay.truoc, truoc: null, bao: taoBao({ chu }), chanLuu: !luu(nay.truoc.ke) });
      return true;
    },
    bao(chu: string) {
      kho.ghi({ ...lay(), bao: taoBao({ chu }) });
    },
    tatBao(so: number) {
      const nay = lay();
      if (nay.bao?.so === so) kho.ghi({ ...nay, bao: null });
    },
  };
}

/** Lần vẽ đầu dùng kệ mặc định như máy chủ, rồi mới đổi sang kệ đã lưu. */
export function useKe(khoKe: KhoKe, macDinh: Ke): TrangThai {
  const [may] = useState<TrangThai>(() => ({
    ke: macDinh,
    dot: 0,
    truoc: null,
    bao: null,
    ngungBan: 0,
    chanLuu: false,
    may: true,
  }));
  return useSyncExternalStore(khoKe.nghe, khoKe.lay, () => may);
}

/* ---------- việc gửi từ trang khác ---------- */

/**
 * Trang món, trang kệ bày sẵn và trang xem kệ không có danh sách món để sửa kệ ngay, nên để việc ở đây rồi về
 * trang chủ. Cái kệ ở trang chủ nhận việc, làm xong thì xóa.
 */
export type Viec =
  | { loai: "them"; ma: string; mau: string; khac?: string }
  | { loai: "thay"; ke: Ke; chu: string; giuTen: boolean };

export const khoViec = taoKhoNho<Viec | null>(() => null);

/* ---------- gợi ý cách kéo ---------- */

const KHOA_DA_DOI = "p4-ke-da-doi";
export function nhoDaDoi(): void {
  try {
    localStorage.setItem(KHOA_DA_DOI, "1");
  } catch {
    // Không lưu được thì lần sau gợi ý hiện lại, không sao.
  }
}

export function daDoiBaoGio(): boolean {
  try {
    return Boolean(localStorage.getItem(KHOA_DA_DOI));
  } catch {
    return false;
  }
}

/**
 * Chạy ngay khi trang vừa đọc tới cái kệ, trước khi vẽ: khách có kệ riêng thì đổi màu tường và giấu kệ mặc định,
 * để không thấy hai cái kệ nối nhau. Mã chính không chạy được thì sau 5 giây hiện lại kệ mặc định.
 */
export const MA_GIU_KE = `(function(s,d){try{var l=localStorage,k=l.getItem("${KHOA}"),t=k&&k.split(".")[1];if(l.getItem("${KHOA_DA_DOI}"))s.setAttribute("data-quen","");if(!k)return;if(/^(hong|troi|bo|la|reu|man)$/.test(t))s.setAttribute("data-tuong",t);s.setAttribute("data-cho","");setTimeout(function(){s.removeAttribute("data-cho")},5e3)}catch(e){}})(document.currentScript.parentElement)`;
