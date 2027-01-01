import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { getKho } from "@/data";
import { laChuViet } from "@/domain/ngon-ngu";
import { TEP, TEP_GHI, vietJson } from "@/domain/quan-tri";
import { cacChu } from "../mau/cac-chu";

/**
 * Bài duy nhất đọc hàng thật trong src/content. Chỉ hỏi dữ liệu có hợp lệ không, không nhắc tên món nào.
 * Đỏ ở đây là dữ liệu đang sai hoặc thiếu, đọc câu lỗi rồi sửa trong src/content, đừng sửa bài thử.
 */
it("hàng thật qua hết phần kiểm, hai ngôn ngữ cùng số liệu, bản tiếng Anh không sót tiếng Việt", async () => {
  const [vi, en] = [getKho("vi"), getKho("en")];
  const so = async (k: typeof vi) => ({
    mon: (await k.dsMon()).map((m) => [m.slug, m.ma, m.gia, m.giaTu, m.soNgay, m.soDo, m.demo]),
    ke: (await k.dsKe()).map((x) => [x.slug, x.gia, x.ke]),
    nhom: (await k.dsDip()).map((d) => [d.slug, d.soMon]),
  });
  expect(await so(en)).toEqual(await so(vi));

  const chu = async (k: typeof vi) => ({
    mon: await k.dsMon(),
    ke: await k.dsKe(),
    nhom: await k.dsDip(),
    hoi: await k.hoiDap(),
    chinhSach: await k.dsChinhSach(),
    nguonAnh: await k.nguonAnh(),
  });
  expect(JSON.stringify(await chu(vi))).not.toMatch(/\{\w+\}/);
  const sot = cacChu(await chu(en), /\.(goiY$|tacGia|thietKe|nguoiChup)/).filter(([, x]) => laChuViet(x));
  expect(sot).toEqual([]);
});

it("tệp mà trang quản trị ghi đang đúng kiểu viết của trang, nên lịch sử chỉ hiện dòng đã đổi", () => {
  for (const ten of Object.values(TEP_GHI).flat()) {
    const tep = TEP[ten];
    const chu = readFileSync(tep, "utf8").replaceAll("\r\n", "\n");
    expect(vietJson(JSON.parse(chu)), tep).toBe(chu);
  }
});
