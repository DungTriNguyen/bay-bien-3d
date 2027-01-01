"use client";

import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const khongDoi = () => () => {};
/** Còn cách màn hình chừng này thì bắt đầu chạy, để khách cuộn tới nơi là bấm được ngay. */
const TRUOC = "900px 0px";
const BAM_DUOC = "a[href], button, input";

/**
 * Phần nằm dưới màn hình đầu: máy chủ vẽ sẵn đủ chữ, hình và link, còn mã thì đợi khách cuộn gần tới mới chạy.
 * Nhờ vậy lúc mở trang máy chỉ phải lo cái kệ. Chuyển từ trang khác sang thì không có gì vẽ sẵn nên chạy luôn.
 *
 * Không dùng Suspense để hoãn: phần lớn hơn 12 KB thì React chép nó xuống cuối trang rồi dùng mã đưa lên, tắt
 * JavaScript là mất. Ở đây React được dặn để yên HTML của máy chủ, tới lúc cần thì vẽ lại đúng chỗ đó.
 */
export function KhiToi({ children }: { children: ReactNode }) {
  const vuaMoTrang = useSyncExternalStore(
    khongDoi,
    () => false,
    () => typeof window !== "undefined",
  );
  const [dungYen, datDungYen] = useState(vuaMoTrang);
  const o = useRef<HTMLDivElement>(null);
  /** Nút hay link khách vừa chạm tới trước khi mã chạy, để làm tiếp việc đó sau khi vẽ lại. */
  const dang = useRef<{ thu: number; bam: boolean } | null>(null);

  useEffect(() => {
    const goc = o.current;
    if (!dungYen || !goc) return;
    const chay = () => startTransition(() => datDungYen(false));
    const ghi = (e: Event, bam: boolean) => {
      const nut = (e.target as Element).closest(BAM_DUOC);
      const thu = nut ? [...goc.querySelectorAll(BAM_DUOC)].indexOf(nut) : -1;
      if (thu >= 0) dang.current = { thu, bam: bam && nut!.tagName === "BUTTON" };
      chay();
    };
    const toi = (e: Event) => ghi(e, false);
    const bam = (e: Event) => ghi(e, true);
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && chay(), { rootMargin: TRUOC });
    io.observe(goc);
    goc.addEventListener("focusin", toi);
    goc.addEventListener("click", bam);
    return () => {
      io.disconnect();
      goc.removeEventListener("focusin", toi);
      goc.removeEventListener("click", bam);
    };
  }, [dungYen]);

  useLayoutEffect(() => {
    const viec = dang.current;
    if (dungYen || !viec) return;
    dang.current = null;
    const nut = o.current?.querySelectorAll<HTMLElement>(BAM_DUOC)[viec.thu];
    nut?.focus({ preventScroll: true });
    if (viec.bam) nut?.click();
  }, [dungYen]);

  if (dungYen) return <div key="yen" ref={o} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
  return (
    <div key="chay" ref={o}>
      {children}
    </div>
  );
}
