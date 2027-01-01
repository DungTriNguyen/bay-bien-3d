import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Chạy sau next build. Ghi một dòng chú thích vào đầu các tệp JavaScript lớn nhất (React và Next.js), để Chrome 136
 * trở lên dịch sẵn chúng ở luồng phụ lúc đang tải, thay vì dịch ở luồng chính đúng lúc khách bắt đầu chạm vào trang.
 * Trình duyệt khác coi đó là chú thích thường. Lý do và số đo ở ADR-006. https://v8.dev/blog/explicit-compile-hints
 */
const DONG = "//# allFunctionsCalledOnLoad\n";
/** Chỉ tệp khung mới lớn cỡ này. Dịch sẵn cả tệp nhỏ thì tốn máy khách cho mã có khi không chạy tới. */
const TU = 100_000;
const THU_MUC = ".next/static/chunks";

const lon = readdirSync(THU_MUC, { recursive: true, encoding: "utf8" })
  .map((t) => join(THU_MUC, t))
  .filter((t) => t.endsWith(".js") && statSync(t).size > TU);
if (!lon.length)
  throw new Error(`Không thấy tệp nào trên ${TU} byte trong ${THU_MUC}, xem lại scripts/goi-y-bien-dich.ts`);
for (const t of lon) {
  const ma = readFileSync(t, "utf8");
  if (!ma.startsWith(DONG)) writeFileSync(t, DONG + ma);
}
console.log(`Gợi ý dịch sẵn cho ${lon.length} tệp.`);
