"use client";

import { lazy, type ComponentProps } from "react";
import type { ThuocDo } from "./thuoc-do";

const Ruot = lazy(async () => ({ default: (await import("./thuoc-do")).ThuocDo }));

/** Mã của thước đo nằm ở tệp riêng, chỉ tải khi vẽ tới. Đặt trong KhiToi để nó đợi khách cuộn gần tới. */
export function ThuocDoTre(p: ComponentProps<typeof ThuocDo>) {
  return <Ruot {...p} />;
}
