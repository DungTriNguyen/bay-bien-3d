"use client";

import { useRef, useState, type ReactNode } from "react";
import type { ThongSoAnh } from "@/domain/mon";
import { chuMon } from "@/shared/config/chu-quan-tri-mon";
import { Anh } from "@/shared/ui/anh";
import { LoiAnh } from "./anh-may";
import { loaiLoi } from "./goi";

/** url: ảnh còn nằm trong máy, chưa chắc đã có trên web. */
export type AnhXem = { tep: string; thongSo: ThongSoAnh; url?: string };
export type TimAnh = (tep: string) => AnhXem | undefined;

type HinhProps = { anh?: AnhXem; sizes: string; className: string };

/** Ảnh trong trang quản trị, chỉ để nhận ra món vì cạnh đó luôn có chữ. */
export function Hinh({ anh, sizes, className }: HinhProps) {
  if (!anh) return <span aria-hidden="true" className={`${className} bg-o`} />;
  const { tep, thongSo, url } = anh;
  if (url) return <img src={url} alt="" width={thongSo.rong} height={thongSo.cao} className={className} />;
  return <Anh anh={{ ...thongSo, tep, ta: "", loai: "that" }} sizes={sizes} trangTri className={className} />;
}

type NutTepProps = {
  children: ReactNode;
  ten?: string;
  nhieu?: boolean;
  /** Chữ trên nút trong lúc đợi. */
  dang: string;
  khiChon: (tep: File) => Promise<void>;
  khiHetHan: () => void;
};

/** Nút chọn ảnh. Ghi rõ ba loại tệp thì iPhone tự đổi ảnh HEIC sang JPEG. */
export function NutTep({ children, ten, nhieu, dang, khiChon, khiHetHan }: NutTepProps) {
  const o = useRef<HTMLInputElement>(null);
  const [ban, datBan] = useState(false);
  const [loi, datLoi] = useState("");
  const chon = async (ds: File[]) => {
    datBan(true);
    datLoi("");
    try {
      for (const tep of ds) await khiChon(tep);
    } catch (e) {
      const loai = e instanceof LoiAnh ? e.loai : loaiLoi(e);
      if (loai === "het-han") return khiHetHan();
      datLoi(chuMon.anh.loi[loai in chuMon.anh.loi ? (loai as keyof typeof chuMon.anh.loi) : "mang"]);
    }
    datBan(false);
  };
  return (
    <div className="grid justify-items-start gap-2">
      <button
        type="button"
        className="nut nut-vien"
        aria-label={ban ? undefined : ten}
        disabled={ban}
        onClick={() => o.current?.click()}
      >
        {ban ? dang : children}
      </button>
      <input
        ref={o}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={nhieu}
        hidden
        onChange={(e) => {
          const ds = [...(e.target.files ?? [])];
          // Xóa để chọn lại đúng tệp đó vẫn chạy.
          e.target.value = "";
          if (ds.length) void chon(ds);
        }}
      />
      <p role="status" className="text-[.95rem] text-nhan empty:hidden">
        {loi}
      </p>
    </div>
  );
}
