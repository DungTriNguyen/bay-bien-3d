import sharp from "sharp";

/** Làm một ảnh thành các bề rộng, mỗi bề rộng hai định dạng: <ra>-<rộng>.avif và .webp. effort cao thì lâu hơn, nhẹ hơn một ít. */
export async function lamCo(goc: Buffer, co: readonly number[], ra: string, effort: number): Promise<void> {
  const anh = sharp(goc).rotate();
  await Promise.all(
    co.flatMap((c) => {
      const nho = anh.clone().resize({ width: c, withoutEnlargement: true });
      return [
        nho.clone().avif({ quality: 58, effort }).toFile(`${ra}-${c}.avif`),
        nho.clone().webp({ quality: 80, effort: 5 }).toFile(`${ra}-${c}.webp`),
      ];
    }),
  );
}

export const DUOI_ANH = ["avif", "webp"] as const;
