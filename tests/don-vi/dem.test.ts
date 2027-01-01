import { describe, expect, it } from "vitest";
import { docSuKien } from "@/domain/dem";

const doc = (v: unknown) => docSuKien(JSON.stringify(v));

describe("đếm lượt xem và lượt nhắn", () => {
  it("nhận lượt xem, lượt mở hộp nhắn và lượt gửi", () => {
    expect(doc({ viec: "xem", trang: "/" })).toEqual({ viec: "xem", trang: "/", kenh: "" });
    expect(doc({ viec: "nhan", trang: "/en/mon" })).toEqual({ viec: "nhan", trang: "/en/mon", kenh: "" });
    expect(doc({ viec: "gui", trang: "/ke/phong-khach", kenh: "zalo" })).toEqual({
      viec: "gui",
      trang: "/ke/phong-khach",
      kenh: "zalo",
    });
  });

  it("không nhận phần sau dấu hỏi, vì link kệ có tên khách", () => {
    expect(doc({ viec: "xem", trang: "/xem-ke?k=1.hong.QW4.04" })).toBeNull();
    expect(doc({ viec: "xem", trang: "/xem-ke#An" })).toBeNull();
  });

  it("bỏ mọi thứ gửi kèm ngoài ba ô đã định", () => {
    expect(doc({ viec: "xem", trang: "/", ten: "An Nhiên", loi: "Nhắn shop" })).toEqual({
      viec: "xem",
      trang: "/",
      kenh: "",
    });
  });

  it("không nhận việc lạ, chữ tự do, tệp hỏng hay quá dài", () => {
    expect(doc({ viec: "mua", trang: "/" })).toBeNull();
    expect(doc({ viec: "gui", trang: "/", kenh: "Nguyễn An" })).toBeNull();
    expect(doc({ viec: "xem", trang: "/" + "a".repeat(200) })).toBeNull();
    expect(doc({ viec: "xem" })).toBeNull();
    expect(doc(null)).toBeNull();
    expect(docSuKien("{")).toBeNull();
  });
});
