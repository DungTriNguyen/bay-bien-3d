import type { NgonNgu } from "@/domain/ngon-ngu";
import { MUC_NGUOI_BAN, type NguoiBan as ThongTin } from "@/domain/shop";
import { chuTheo } from "@/shared/config/chu-theo";

type Props = { nn: NgonNgu; nguoiBan: ThongTin; className?: string };

/** Tên, địa chỉ, mã số thuế của người bán. Mục nào chưa có thì nói là đang cập nhật. */
export function NguoiBan({ nn, nguoiBan, className = "" }: Props) {
  const t = chuTheo(nn).nguoiBan;
  return (
    <dl className={`grid gap-1 ${className}`}>
      {MUC_NGUOI_BAN.map((k) => (
        <div key={k} className="flex flex-wrap gap-x-2">
          <dt>{t[k]}:</dt>
          <dd>{nguoiBan[k] ?? t.dangCapNhat}</dd>
        </div>
      ))}
    </dl>
  );
}
