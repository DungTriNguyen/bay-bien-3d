import { describe, expect, it } from "vitest";
import { docGoi, laGuiAnh, vietJson, xetKhoa } from "@/domain/quan-tri";

const A = "a".repeat(40);
const goi = (cach: string, duong: string, than: unknown = "") => {
  const [d, hoi] = duong.split("?");
  return docGoi(cach, d!, new URLSearchParams(hoi), typeof than === "string" ? than : JSON.stringify(than));
};
const tep = (path: string) => ({ path, mode: "100644", type: "blob", content: "{}" });

describe("lời gọi GitHub mà trang quản trị được phép làm", () => {
  it("đọc nhánh main, tệp nội dung và lịch sử của nó", () => {
    expect(goi("GET", "git/ref/heads/main")).toEqual({ duong: "git/ref/heads/main" });
    expect(goi("GET", `git/commits/${A}`)).toEqual({ duong: `git/commits/${A}` });
    expect(goi("GET", `compare/${A}...${A}`)).toEqual({ duong: `compare/${A}...${A}` });
    expect(goi("GET", `contents/src/content/en/hoi-dap.json?ref=${A}`)).toEqual({
      duong: `contents/src/content/en/hoi-dap.json?ref=${A}`,
    });
    expect(goi("GET", "commits?sha=main&path=src/content/shop.json&per_page=10")).toEqual({
      duong: "commits?sha=main&path=src%2Fcontent%2Fshop.json&per_page=10",
    });
  });

  it("không đọc chỗ khác, không nhận tham số lạ", () => {
    for (const d of [
      "",
      "git/ref/heads/nhanh-khac",
      `contents/package.json?ref=${A}`,
      `contents/src/content/../../package.json?ref=${A}`,
      "contents/src/content/shop.json",
      `contents/src/content/shop.json?ref=${A}&x=1`,
      "commits?sha=main&path=.github/workflows/a.yml&per_page=10",
      "../../../user",
      "compare/main...nhanh-khac",
      "actions/secrets",
    ])
      expect(goi("GET", d), d).toBeNull();
  });

  it("ghi được tệp nội dung, không ghi được code và không xóa được tệp", () => {
    const cay = (...tree: unknown[]) => goi("POST", "git/trees", { base_tree: A, tree });
    expect(cay(tep("src/content/shop.json"))).not.toBeNull();
    for (const x of [
      tep("src/app/globals.css"),
      tep("package.json"),
      tep("src/content/../app/page.tsx"),
      { ...tep("src/content/shop.json"), sha: null },
      { path: "src/content/shop.json", mode: "100644", type: "blob", sha: null },
      { ...tep("src/content/shop.json"), mode: "120000" },
    ])
      expect(cay(tep("src/content/shop.json"), x), JSON.stringify(x)).toBeNull();
    expect(goi("POST", "git/trees", { tree: [tep("src/content/shop.json")] })).toBeNull();
  });

  it("trỏ được tới khối ảnh, nhưng chỉ ở thư mục ảnh tải lên và đúng kiểu tên", () => {
    const anh = (path: string, them: object = { sha: A }) => ({ path, mode: "100644", type: "blob", ...them });
    const cay = (x: unknown) => goi("POST", "git/trees", { base_tree: A, tree: [x] });
    expect(cay(anh("anh-shop/chau-cay-1a2b.s1a2b3c4d.jpg"))).not.toBeNull();
    expect(cay(anh("anh-shop/ke-chau-cay-xam-da-1a2b.s1a2b3c4d.png"))).not.toBeNull();
    for (const x of [
      anh("anh-shop/chau-cay-1a2b.1a2b3c4d.jpg"),
      anh("anh-shop/chau.s1a2b3c4d.svg"),
      anh("anh-shop/../src/app/a.s1a2b3c4d.jpg"),
      anh("public/anh/chau.s1a2b3c4d.jpg"),
      anh("src/content/mon.json"),
      anh("anh-shop/chau.s1a2b3c4d.jpg", { sha: null }),
      anh("anh-shop/chau.s1a2b3c4d.jpg", { content: "chữ" }),
    ])
      expect(cay(x), JSON.stringify(x)).toBeNull();
    expect([laGuiAnh("POST", "git/blobs"), laGuiAnh("GET", "git/blobs")]).toEqual([true, false]);
  });

  it("chỉ nối thêm vào main, không ép ghi đè lịch sử", () => {
    expect(goi("PATCH", "git/refs/heads/main", { sha: A, force: false })).not.toBeNull();
    expect(goi("PATCH", "git/refs/heads/main", { sha: A, force: true })).toBeNull();
    expect(goi("PATCH", "git/refs/heads/main", { sha: A })).toBeNull();
    expect(goi("PATCH", "git/refs/heads/khac", { sha: A, force: false })).toBeNull();
    expect(goi("POST", "git/commits", { message: "sửa link", tree: A, parents: [A] })).not.toBeNull();
    expect(goi("POST", "git/commits", { message: "sửa link", tree: A, parents: [] })).toBeNull();
    expect(goi("DELETE", "git/refs/heads/main")).toBeNull();
    expect(goi("POST", "git/trees", "{")).toBeNull();
  });
});

it("nhận khóa chỉ mở một repo, từ chối khóa loại cũ", () => {
  expect(xetKhoa(`github_pat_${"A1_".repeat(20)}`)).toBe("duoc");
  expect(xetKhoa(`ghp_${"a".repeat(36)}`)).toBe("loai-cu");
  for (const x of ["", "mat-khau", `github_pat_${"a".repeat(30)}\n`, `github_pat_a; Path=/`])
    expect(xetKhoa(x)).toBe("sai");
});

it("viết JSON giống Prettier: mảng số trên một dòng, mảng dài và khối thì xuống dòng", () => {
  const dai = ["a".repeat(70), "b".repeat(70)];
  expect(vietJson({ so: [1, 3], trong: [], dai, khoi: [{ a: null }] })).toBe(
    `{\n  "so": [1, 3],\n  "trong": [],\n  "dai": [\n    "${dai[0]}",\n    "${dai[1]}"\n  ],\n  "khoi": [\n    {\n      "a": null\n    }\n  ]\n}\n`,
  );
});
