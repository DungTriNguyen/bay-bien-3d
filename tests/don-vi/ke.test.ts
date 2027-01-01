import { describe, expect, it } from "vitest";
import * as K from "@/domain/ke";
import { duongTheo } from "@/domain/ngon-ngu";

/** 12 món dự kiến ở mục 3 của kế hoạch. tiLe là ước lượng, thay bằng số đo ảnh thật. */
const CO: [string, number, number][] = [
  ["P4-01", 100, 0.9],
  ["P4-02", 110, 0.75],
  ["P4-03", 40, 4.5],
  ["P4-04", 70, 1.1],
  ["P4-05", 400, 0.72],
  ["P4-06", 80, 2.75],
  ["P4-07", 240, 0.5],
  ["P4-08", 100, 0.9],
  ["P4-09", 150, 1],
  ["P4-10", 180, 0.6],
  ["P4-11", 120, 0.9],
  ["P4-12", 60, 3.3],
];
const ban = (ma: string, caoMm: number, tiLe: number, khacDuoc = true): K.MonBan => ({
  ma,
  khacDuoc,
  mau: ["xam-da", "trang-nga"].map((id) => ({ id, caoMm, tiLe })),
});
const tu = K.taoTu(CO.map(([m, c, t]) => ban(m, c, t)));
const DT360: K.Khung = { rong: 360, cao: 532, hep: true };
const DT430: K.Khung = { rong: 430, cao: 640, hep: true };
const MT: K.Khung = { rong: 1440, cao: 732, hep: false };
const day = (ds: [string, string?][], k = DT360, dau: K.Ke = K.KE_TRONG) =>
  ds.reduce<K.Ke>((ke, [ma, khac]) => K.themMon(ke, { ma, mau: "xam-da", khac }, tu, k)!, dau);
const muoiTam = () => day(Array.from({ length: 18 }, (_, i): [string] => [CO[i % 12]![0]]));
const boId = (ke: K.Ke) => ({ ...ke, mon: ke.mon.map(({ ma, mau, tang, x, khac }) => ({ ma, mau, tang, x, khac })) });
const hang = (h: K.HinhKe, t: K.Tang) => h.mon.filter((m) => m.tang === t);
const thuTu = (ke: K.Ke) => ke.mon.map((m) => `${m.tang}${m.ma}`);

describe("link cả kệ", () => {
  const ke = { ...day([["P4-05", "An"], ["P4-03"], ["P4-05", "Trưởng Ẩn"]]), ten: "An Nhiên", tuong: "reu" as const };
  it("đổi ra link rồi mở lại giống hệt, mã khớp", () => {
    const d = K.docLinkKe(K.linkKe(ke).replace("/xem-ke", ""), tu)!;
    expect(boId(d.ke)).toEqual(boId(ke));
    expect(d).toMatchObject({ ma: K.maKe(ke), thieu: false, biBo: [] });
  });
  it("chỉ dùng ký tự mà app chat không cắt", () => {
    expect(K.ghiKe(ke)).toMatch(/^[A-Za-z0-9._-]+$/);
    expect(K.ghiKe(ke)).toMatch(/[A-Z0-9]$/);
  });
  it("tên gõ dấu rời hay dấu liền ra cùng link, cùng mã", () => {
    const roi = {
      ...ke,
      ten: ke.ten.normalize("NFD"),
      mon: ke.mon.map((m) => ({ ...m, khac: m.khac.normalize("NFD") })),
    };
    expect(roi.ten).not.toBe(ke.ten);
    expect(K.linkKe(roi)).toBe(K.linkKe(ke));
    expect(K.maKe(roi)).toBe(K.maKe(ke));
  });
  it("tên dấu rời không bị cắt cụt dấu ở chữ thứ 16", () => {
    expect(K.gonTen("Nguyễn Phượng".normalize("NFD"))).toBe("Nguyễn Phượng");
    expect([...K.gonTen("ẮẰẲẴẶẤẦẨẪẬẾỀỂỄỆỐỒỔ".normalize("NFD"))]).toHaveLength(16);
    expect(K.gonTen("An ❤<b>")).toBe("An b");
  });
  it("app chat gắn thêm tham số thì vẫn đọc được", () => {
    expect(K.docLinkKe(`?utm_source=zalo&k=${K.ghiKe(ke)}&fbclid=IwAR0`, tu)!.thieu).toBe(false);
  });
  it("link bị cắt ở bất kỳ chỗ nào cũng không ném lỗi, và báo là thiếu", () => {
    const s = K.ghiKe(ke);
    for (let i = 0; i < s.length; i++) {
      const d = K.docKe(s.slice(0, i), tu);
      if (d) expect(d.thieu, s.slice(0, i)).toBe(true);
    }
  });
  it("giá trị bậy thì bỏ, phần đúng vẫn giữ", () => {
    const d = K.docKe("1.tim.!!.99.xam-da.a100.-.05.<b>.a200.-.05.xam-da.c999.-.05.xam-da.b500.____.0000", tu)!;
    expect(d.ke.tuong).toBe("hong");
    expect(d.ke.ten).toBe("");
    expect(d.ke.mon).toMatchObject([{ ma: "P4-05", tang: 1, x: 500, khac: "" }]);
    expect(d.thieu).toBe(true);
    for (const x of [null, "", "2.hong.-", "%", "1", "."]) expect(() => K.docKe(x, tu)).not.toThrow();
    expect(K.docKe("2.hong.-.ABCD", tu)).toBeNull();
  });
  it("link dài hơn 18 món chỉ lấy 18 món đầu", () => {
    expect(K.docKe(`1.hong.-.${"05.xam-da.a100.-.".repeat(40)}0000`, tu)!.ke.mon).toHaveLength(18);
  });
  it("món hoặc màu nghỉ bán thì bỏ và nói rõ, mã vẫn là mã lúc gửi", () => {
    const it2 = K.taoTu([ban("P4-05", 400, 0.72, false)]);
    const d = K.docKe(K.ghiKe(ke), it2)!;
    expect(d.ke.mon.map((m) => [m.ma, m.khac])).toEqual([
      ["P4-05", ""],
      ["P4-05", ""],
    ]);
    expect(d.biBo.map((b) => b.vi).sort()).toEqual(["het-khac", "het-khac", "het-mon"]);
    expect(d).toMatchObject({ ma: K.maKe(ke), thieu: false });
    const hetMau = K.taoTu([{ ...ban("P4-05", 400, 0.72), mau: [] }, ban("P4-03", 40, 4.5)]);
    expect(K.docKe(K.ghiKe(ke), hetMau)!.biBo.map((b) => b.vi)).toEqual(["het-mau", "het-mau"]);
  });
  it("món tạm chưa nhận đặt thì kệ vẫn vẽ đủ, phần đặt được bỏ món đó và có mã mới", () => {
    const d = K.docKe(K.ghiKe(ke), tu)!;
    const con = new Map([...tu].filter(([ma]) => ma !== "P4-03"));
    const t = K.tachCho(d.ke, con);
    expect(d.biBo).toEqual([]);
    expect(d.ke.mon).toHaveLength(3);
    expect(t.cho).toEqual(["P4-03"]);
    expect(t.ke.mon.map((m) => m.ma)).toEqual(["P4-05", "P4-05"]);
    expect(K.maKe(t.ke)).not.toBe(d.ma);
    expect(K.tachCho(d.ke, tu)).toEqual({ ke: d.ke, cho: [] });
  });
  it("độ dài link", () => {
    const goc = (k: K.Ke) => `https://shop.example${duongTheo("en", K.linkKe(k))}`.length;
    const ten = { ...muoiTam(), ten: "Nguyễn Phượ" };
    const vua = { ...ten, mon: ten.mon.map((m, i) => (i % 3 ? m : { ...m, khac: "Nguyễn Phượng" })) };
    const nang = { ...ten, mon: ten.mon.map((m) => ({ ...m, mau: "trang-nga", khac: "Ắ".repeat(20) })) };
    console.log("độ dài", goc(ke), goc(ten), goc(vua), goc(nang));
    expect(goc(ten)).toBeLessThan(500);
    expect(goc(nang)).toBeLessThan(2000);
  });
});

describe("mã đối chiếu của kệ", () => {
  const ke = day([["P4-05"], ["P4-07"], ["P4-02"], ["P4-08"]]);
  it("có 4 ký tự, đổi món, màu, chữ, tầng, thứ tự, tường là đổi mã", () => {
    const m = K.maKe(ke);
    expect(m).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}$/);
    const sua = (x: Partial<K.MonKe>) => ({ ...ke, mon: ke.mon.map((y, i) => (i ? y : { ...y, ...x })) });
    for (const k of [
      sua({ ma: "P4-01" }),
      sua({ mau: "trang-nga" }),
      sua({ khac: "An" }),
      sua({ tang: 1 }),
      { ...ke, tuong: "man" as const },
      { ...ke, mon: [...ke.mon].reverse() },
    ])
      expect(K.maKe(k)).not.toBe(m);
  });
  it("nhích món mà không đổi thứ tự, hoặc đổi tên kệ, thì mã giữ nguyên", () => {
    const m = ke.mon[0]!;
    const v = K.xepHinh(ke, tu, DT360).mon.find((x) => x.id === m.id)!;
    expect(K.maKe(K.doiCho(ke, m.id, m.tang, v.giua - 3, tu, DT360))).toBe(K.maKe(ke));
    expect(K.maKe({ ...ke, ten: "Bơ" })).toBe(K.maKe(ke));
  });
});

describe("một kệ, nhiều cỡ màn hình", () => {
  it("luôn đúng hai tầng, cùng thứ tự, không món nào ra khỏi khung", () => {
    const ke = muoiTam();
    for (const k of [DT360, DT430, { rong: 768, cao: 640, hep: true }, { rong: 1024, cao: 700, hep: false }, MT]) {
      const h = K.xepHinh(ke, tu, k);
      expect(new Set(h.mon.map((m) => m.tang))).toEqual(new Set([0, 1]));
      expect(h.mon.map((m) => m.id)).toEqual(ke.mon.map((m) => m.id));
      for (const t of K.TANG) {
        const [a, b] = K.vungTang(k, t);
        const g = hang(h, t);
        g.forEach((m, i) => {
          expect(m.giua - m.rong / 2).toBeGreaterThanOrEqual(a - 0.5);
          expect(m.giua + m.rong / 2).toBeLessThanOrEqual(b + 0.5);
          if (i) expect(m.giua).toBeGreaterThan(g[i - 1]!.giua);
        });
      }
    }
  });
  it("18 món ở 360 px: thu nhỏ tới mức sàn, tâm hai món liền nhau cách ít nhất 24 px", () => {
    const h = K.xepHinh(muoiTam(), tu, DT360);
    const cach = K.TANG.flatMap((t) =>
      hang(h, t)
        .slice(1)
        .map((m, i) => m.giua - hang(h, t)[i]!.giua),
    );
    console.log(
      "360px",
      h.tiLe,
      K.TANG.map((t) => hang(h, t).length),
      "tâm cách ít nhất",
      Math.min(...cach),
      "món hẹp nhất",
      Math.min(...h.mon.map((m) => m.rong)),
    );
    expect(h.tiLe).toBe(K.THU_NHO);
    expect(Math.min(...cach)).toBeGreaterThanOrEqual(K.TAM_CACH - 0.01);
  });
  it("18 món giống nhau, món nào cũng rộng, vẫn không lệch thứ tự và không ra ngoài", () => {
    for (const ma of ["P4-06", "P4-03", "P4-08"]) {
      const h = K.xepHinh(day(Array.from({ length: 18 }, (): [string] => [ma])), tu, DT360);
      for (const t of K.TANG) {
        const g = hang(h, t);
        g.forEach((m, i) => i && expect(m.giua).toBeGreaterThan(g[i - 1]!.giua));
        expect(g[0]!.giua - g[0]!.rong / 2).toBeGreaterThanOrEqual(K.vungTang(DT360, t)[0] - 0.5);
      }
    }
  });
  it("kệ thưa thì phóng to cùng một mức, không chạm tầng trên, không đè nhau", () => {
    for (const k of [DT360, MT]) {
      const ke = day([["P4-02"], ["P4-04"], ["P4-08"]], k);
      const h = K.xepHinh(ke, tu, k);
      expect(h.tiLe).toBeGreaterThan(1.1);
      expect(h.tiLe).toBeLessThanOrEqual(K.PHONG_TO);
      const donVi = k.cao * (k.hep ? 0.025 : 0.041);
      for (const m of h.mon) expect(m.cao).toBeLessThanOrEqual(K.TANG_CAO * donVi + 0.01);
      for (const m of K.xepHinh(K.danDeu(ke, tu, k), tu, k).mon) {
        const [a, b] = K.vungTang(k, m.tang);
        expect(m.giua - m.rong / 2).toBeGreaterThanOrEqual(a - 0.5);
        expect(m.giua + m.rong / 2).toBeLessThanOrEqual(b + 0.5);
      }
    }
  });
  it("món đã cao gần đầy tầng thì không phóng, kệ trống không lỗi", () => {
    expect(K.xepHinh(day([["P4-05"]]), tu, DT360).tiLe).toBe(1);
    expect(K.xepHinh(K.KE_TRONG, tu, DT360).mon).toEqual([]);
  });
  it("ít món thì không thu nhỏ, không đè nhau", () => {
    const h = K.xepHinh(day([["P4-05"], ["P4-07"], ["P4-02"], ["P4-08"]]), tu, DT360);
    expect(h.tiLe).toBe(1);
    for (const t of K.TANG)
      hang(h, t).forEach(
        (m, i, g) => i && expect(m.giua - m.rong / 2).toBeGreaterThanOrEqual(g[i - 1]!.giua + g[i - 1]!.rong / 2 + 5.9),
      );
  });
  it("chỉ xem ở máy khác thì kệ và link không đổi", () => {
    const ke = muoiTam();
    const truoc = K.ghiKe(ke);
    K.xepHinh(ke, tu, MT);
    expect(K.ghiKe(ke)).toBe(truoc);
  });
  it("xếp trên máy tính, mở trên điện thoại, kéo một món thì các món kia giữ thứ tự", () => {
    const ke = day([["P4-05"], ["P4-07"], ["P4-02"], ["P4-08"], ["P4-01"], ["P4-04"]], MT);
    const tang0 = ke.mon.filter((m) => m.tang === 0);
    const keo = tang0[0]!;
    const sau = K.doiCho(ke, keo.id, 0, 9999, tu, DT360);
    expect(sau.mon.filter((m) => m.tang === 0).map((m) => m.id)).toEqual([...tang0.slice(1), keo].map((m) => m.id));
    expect(sau.mon.filter((m) => m.tang === 1)).toEqual(ke.mon.filter((m) => m.tang === 1));
  });
});

describe("thêm, dồn, bỏ món", () => {
  it("món đầu tiên đứng giữa tầng", () => {
    const [a, b] = K.vungTang(DT360, 0);
    const v = K.xepHinh(day([["P4-08"]]), tu, DT360).mon[0]!;
    expect(v.giua).toBeCloseTo((a + b) / 2, 0);
  });
  it("vào khe rộng nhất, các món kia đứng yên", () => {
    const mon = (id: number, tang: K.Tang, x: number): K.MonKe => ({
      id,
      ma: "P4-08",
      mau: "xam-da",
      tang,
      x,
      khac: "",
    });
    const ke = { ...K.KE_TRONG, mon: [mon(1, 0, 100), mon(2, 0, 900), mon(3, 1, 200), mon(4, 1, 500), mon(5, 1, 800)] };
    const sau = K.themMon(ke, { ma: "P4-08", mau: "xam-da" }, tu, DT360)!;
    expect(sau.mon.map((m) => m.id)).toEqual([1, 6, 2, 3, 4, 5]);
    expect(sau.mon.map((m) => m.x)).toEqual([100, 500, 900, 200, 500, 800]);
  });
  it("không khe nào vừa thì dồn cả tầng, thứ tự cũ giữ nguyên", () => {
    const truoc = day([["P4-06"], ["P4-06"], ["P4-01"], ["P4-01"]]);
    const sau = K.themMon(truoc, { ma: "P4-05", mau: "xam-da" }, tu, DT360)!;
    expect(sau.mon.filter((m) => m.id !== 5).map((m) => m.id)).toEqual(truoc.mon.map((m) => m.id));
  });
  it("cùng một món đặt nhiều lần là nhiều chỗ đứng, lời nhắn gộp thành một dòng", () => {
    const ke = day([["P4-08"], ["P4-08"], ["P4-08", "An"]]);
    expect(new Set(ke.mon.map((m) => m.id)).size).toBe(3);
    expect(K.gomDong(ke)).toHaveLength(2);
    expect(K.gomDong(ke).reduce((s, d) => s + d.soLuong, 0)).toBe(3);
    expect(K.boMon(ke, ke.mon[0]!.id).mon).toHaveLength(2);
  });
  it("món thứ 19, món lạ, màu lạ thì không nhận", () => {
    expect(K.themMon(muoiTam(), { ma: "P4-08", mau: "xam-da" }, tu, DT360)).toBeNull();
    expect(K.themMon(K.KE_TRONG, { ma: "P4-99", mau: "xam-da" }, tu, DT360)).toBeNull();
    expect(K.themMon(K.KE_TRONG, { ma: "P4-08", mau: "tim" }, tu, DT360)).toBeNull();
  });
  it("chia một dãy ra hai tầng gần bằng nhau, không mất món", () => {
    const ds = muoiTam().mon;
    const sau = K.chiaTang(ds, tu, DT360);
    expect(sau.map((m) => m.id).sort((a, b) => a - b)).toEqual(ds.map((m) => m.id).sort((a, b) => a - b));
    const so = sau.filter((m) => m.tang === 0).length;
    expect(Math.abs(so - 9)).toBeLessThanOrEqual(3);
    expect(thuTu({ ...K.KE_TRONG, mon: sau })[0]![0]).toBe("0");
  });
  it("đổi tầng bằng phím rồi đổi lại thì về đúng tầng cũ", () => {
    const ke = day([["P4-08"], ["P4-01"]]);
    const m = ke.mon[0]!;
    const v = K.xepHinh(ke, tu, DT360).mon.find((x) => x.id === m.id)!;
    const len = K.doiCho(ke, m.id, m.tang === 0 ? 1 : 0, v.giua, tu, DT360);
    expect(K.maKe(K.doiCho(len, m.id, m.tang, v.giua, tu, DT360))).toBe(K.maKe(ke));
  });
  it("dàn đều giữ tầng và thứ tự, dàn lần hai không đổi gì", () => {
    const ke = day([["P4-01"], ["P4-04"], ["P4-07"], ["P4-10"], ["P4-11"]]);
    const deu = K.danDeu(ke, tu, DT360);
    expect(thuTu(deu)).toEqual(thuTu(ke));
    expect(boId(K.danDeu(deu, tu, DT360))).toEqual(boId(deu));
  });
  it("nhích từng bước thì đi hết được cả tầng, vượt qua món đứng cạnh", () => {
    let ke = K.danDeu(
      {
        ...K.KE_TRONG,
        mon: ["P4-01", "P4-04", "P4-07"].map((ma, i) => ({
          id: i + 1,
          ma,
          mau: "xam-da",
          tang: 0,
          x: i * 400,
          khac: "",
        })),
      },
      tu,
      DT360,
    );
    for (let i = 0; i < 60; i++) ke = K.nhich(ke, 1, 20, tu, DT360);
    expect(ke.mon.map((m) => m.id)).toEqual([2, 3, 1]);
    for (let i = 0; i < 60; i++) ke = K.nhich(ke, 1, -20, tu, DT360);
    expect(ke.mon.map((m) => m.id)).toEqual([1, 2, 3]);
    expect(K.nhich(ke, 99, 20, tu, DT360)).toBe(ke);
  });
});

describe("màu ô tủ", () => {
  it("theo mã món, đi hết sáu màu rồi lặp lại", () => {
    const ma = (i: number) => `P4-${String(i).padStart(2, "0")}`;
    const sau = Array.from({ length: 6 }, (_, i) => K.tuongCuaMon(ma(i + 1)));
    expect(new Set(sau).size).toBe(6);
    expect(K.tuongCuaMon(ma(7))).toBe(sau[0]);
    expect(K.tuongCuaMon(ma(100))).toBe(sau[3]);
  });
});
