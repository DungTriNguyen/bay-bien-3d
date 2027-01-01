import { useId, type ReactNode } from "react";
import { chuQuanTri } from "@/shared/config/chu-quan-tri";

/** Các mảnh dùng chung của biểu mẫu quản trị. */
export function Muc({ de, ta, children }: { de: string; ta: string; children: ReactNode }) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="mt-12 grid gap-x-[5vw] gap-y-6 border-t border-vien pt-7 lg:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]"
    >
      <div>
        <h2 id={id} className="text-[clamp(1.75rem,2.7vw,2.5rem)]">
          {de}
        </h2>
        <p className="mt-3 max-w-[44ch] text-phu">{ta}</p>
      </div>
      <div className="grid max-w-[60ch] content-start gap-6">{children}</div>
    </section>
  );
}

type DongProps = {
  o: string;
  ten: string;
  loi?: string;
  ta?: string;
  children: ReactNode;
  /** Phần đi kèm ô này, đứng dưới câu giải thích. */
  duoi?: ReactNode;
};

/** Một ô có tên ở trên, câu giải thích hoặc câu báo sai ở dưới. Ô bên trong lấy id là o-<mã ô>. */
export function Dong({ o, ten, loi, ta, children, duoi }: DongProps) {
  return (
    <div className="grid gap-2">
      <label htmlFor={`o-${o}`} className="text-[.95rem] font-semibold">
        {ten}
      </label>
      {children}
      <LoiO id={`ta-${o}`} ta={ta}>
        {loi}
      </LoiO>
      {duoi}
    </div>
  );
}

/** Câu báo sai thay cho câu giải thích, để ô không bị đẩy xuống khi báo. */
export const LoiO = ({ id, ta, children }: { id: string; ta?: string; children?: string }) => (
  <p id={id} className={`text-[.95rem] empty:hidden ${children ? "text-nhan" : "text-phu"}`}>
    {children ?? ta}
  </p>
);

type NhomOProps = { o: string; ten: string; anTen?: boolean; loi?: string; children: ReactNode };

/** Nhóm nút chọn. Nhận con trỏ được, để lúc báo sai thì đưa chủ shop tới đúng chỗ. */
export function NhomO({ o, ten, anTen, loi, children }: NhomOProps) {
  return (
    <fieldset id={`o-${o}`} tabIndex={-1} aria-describedby={`ta-${o}`} className="grid gap-2 outline-offset-8">
      <legend className={anTen ? "sr-only" : "mb-1 text-[.95rem] font-semibold"}>{ten}</legend>
      {children}
      <LoiO id={`ta-${o}`}>{loi}</LoiO>
    </fieldset>
  );
}

/** Lúc nội dung chưa về. Không lấy được thì cho thử lại. */
export function DangMo({ de, loi, thuLai }: { de: string; loi?: string; thuLai: () => void }) {
  return (
    <div className="grid min-h-[50svh] content-start justify-items-start gap-5 pb-24">
      <h1>{de}</h1>
      {loi ? (
        <>
          <p role="alert">{loi}</p>
          <button type="button" className="nut nut-chinh" onClick={thuLai}>
            {chuQuanTri.thuLai}
          </button>
        </>
      ) : (
        <p role="status" className="text-phu">
          {chuQuanTri.dangMo}
        </p>
      )}
    </div>
  );
}
