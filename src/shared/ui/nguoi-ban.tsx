import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { DS_MUC_NGUOI_BAN, nguoiBan } from "@/shared/config/nguoi-ban";

/** Tên, địa chỉ, mã số thuế của người bán. Mục nào chưa có thì nói là đang cập nhật. */
export function NguoiBan({ nn, className = "" }: { nn: NgonNgu; className?: string }) {
  const t = chuTheo(nn).nguoiBan;
  return (
    <dl className={`grid gap-1 ${className}`}>
      {DS_MUC_NGUOI_BAN.map((k) => (
        <div key={k} className="flex flex-wrap gap-x-2">
          <dt>{t[k]}:</dt>
          <dd>{nguoiBan[k] ?? t.dangCapNhat}</dd>
        </div>
      ))}
    </dl>
  );
}
