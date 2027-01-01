import { useCallback, useEffect, useState } from "react";
import type { ThongSoAnh } from "@/domain/mon";
import type { AnhMoi } from "./anh-may";

/** Ảnh đã chọn mà chưa đưa lên, cất trong trình duyệt để đóng trang mở lại vẫn còn. Máy không cho cất thì chỉ mất phần nhớ. */
const KHO = "anh";
type Cat = { blob: Blob; thongSo: ThongSoAnh };
export type AnhCho = Cat & { url: string };

const doi = <T>(yc: IDBRequest<T>): Promise<T> =>
  new Promise((xong, hong) => {
    yc.onsuccess = () => xong(yc.result);
    yc.onerror = () => hong(yc.error);
  });
async function mo(cach: IDBTransactionMode): Promise<IDBObjectStore> {
  const yc = indexedDB.open("p4-quan-tri", 1);
  yc.onupgradeneeded = () => yc.result.createObjectStore(KHO);
  return (await doi(yc)).transaction(KHO, cach).objectStore(KHO);
}
async function docHet(): Promise<Record<string, AnhCho>> {
  const kho = await mo("readonly");
  const [khoa, gt] = await Promise.all([doi(kho.getAllKeys()), doi(kho.getAll() as IDBRequest<Cat[]>)]);
  return Object.fromEntries(khoa.map((k, i) => [String(k), { ...gt[i]!, url: URL.createObjectURL(gt[i]!.blob) }]));
}

export function useKhoAnh() {
  /** null là chưa đọc xong. */
  const [ds, datDs] = useState<Record<string, AnhCho> | null>(null);
  useEffect(() => {
    void docHet().then(datDs, () => datDs({}));
  }, []);

  const them = useCallback(({ tep, blob, thongSo }: AnhMoi) => {
    datDs((cu) => ({ ...cu, [tep]: { blob, thongSo, url: URL.createObjectURL(blob) } }));
    void mo("readwrite").then(
      (kho) => doi(kho.put({ blob, thongSo }, tep)),
      () => {},
    );
  }, []);

  /** Bỏ những ảnh không còn chỗ nào dùng. */
  const don = useCallback((conDung: (tep: string) => boolean) => {
    void mo("readwrite").then(
      async (kho) => {
        for (const k of await doi(kho.getAllKeys())) if (!conDung(String(k))) kho.delete(k);
      },
      () => {},
    );
  }, []);
  return { ds, them, don };
}
