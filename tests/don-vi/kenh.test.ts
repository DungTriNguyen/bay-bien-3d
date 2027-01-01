import { describe, expect, it } from "vitest";
import { chuanLink, laLinkKenh } from "@/domain/kenh";

describe("link các kênh nhắn tin", () => {
  it("đổi số điện thoại và tên tài khoản thành link mở chat", () => {
    for (const so of ["0912345678", "0912 345 678", "+84 912.345.678", "84912345678"])
      expect(chuanLink("zalo", so)).toBe("https://zalo.me/0912345678");
    expect(chuanLink("messenger", "ten.shop")).toBe("https://m.me/ten.shop");
    expect(chuanLink("instagram", "@ten_shop")).toBe("https://www.instagram.com/ten_shop");
    expect(chuanLink("telegram", " @ten_shop ")).toBe("https://t.me/ten_shop");
  });

  it("đổi link trang Facebook thành link Messenger", () => {
    for (const link of [
      "https://www.facebook.com/ten.shop",
      "facebook.com/ten.shop/",
      "https://m.facebook.com/ten.shop?mibextid=abc",
      "https://www.messenger.com/t/ten.shop",
      "http://m.me/ten.shop",
    ])
      expect(chuanLink("messenger", link)).toBe("https://m.me/ten.shop");
    expect(chuanLink("messenger", "https://www.facebook.com/profile.php?id=100012345")).toBe("https://m.me/100012345");
    expect(chuanLink("messenger", "https://www.facebook.com/share/1AbCdEf/")).toBeNull();
  });

  it("bỏ mã theo dõi trong link chia sẻ", () => {
    expect(chuanLink("instagram", "https://www.instagram.com/ten_shop?igsh=abc#x")).toBe(
      "https://www.instagram.com/ten_shop",
    );
  });

  it("giữ nguyên link đã đúng kênh", () => {
    for (const [kenh, link] of [
      ["zalo", "https://zalo.me/0912345678"],
      ["zalo", "https://zaloapp.com/qr/p/abc123"],
      ["instagram", "https://ig.me/m/ten_shop"],
      ["telegram", "https://t.me/ten_shop"],
    ] as const)
      expect(chuanLink(kenh, link)).toBe(link);
  });

  it("không nhận link sai kênh, link trống hay link chạy mã", () => {
    expect(chuanLink("zalo", "https://t.me/ten_shop")).toBeNull();
    expect(chuanLink("zalo", "12345")).toBeNull();
    expect(chuanLink("zalo", "https://zalo.me/")).toBeNull();
    expect(chuanLink("telegram", "javascript:alert(1)")).toBeNull();
    expect(chuanLink("instagram", "https://instagram.com.ke-gian.com/ten")).toBeNull();
    expect(chuanLink("messenger", "facebook.com")).toBeNull();
    expect(chuanLink("messenger", "")).toBeNull();
    expect(laLinkKenh("zalo", "http://zalo.me/0912345678")).toBe(false);
    expect(laLinkKenh("zalo", "https://a@zalo.me/0912345678")).toBe(false);
  });
});
