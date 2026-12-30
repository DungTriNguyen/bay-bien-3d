"use client";

import { MA_GIU_KE } from "./kho";

/** Trình duyệt chỉ chạy thẻ này lúc đọc HTML của máy chủ. Đi link trong web thì không cần, nên đổi type để React không nhắc. */
export function GiuKe() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: MA_GIU_KE }}
    />
  );
}
