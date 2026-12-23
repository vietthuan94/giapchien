import assert from "node:assert/strict";
import { test } from "node:test";
import { DS_LUAT, SO, TAI } from "../lib/giap3/du-lieu.ts";
import { dungDuocQuat, gheCho, laTheoId, lam, laThayTruoc, luatNay, mocThang, nguyCo, soQuat, vanMoi, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
import { choiVan } from "./may-choi-3.ts";

const lamDuoc = (v: Van, h: HanhDong) => {
  const r = lam(v, h);
  assert.equal(r.loi, undefined, `${h.t}: ${r.loi}`);
  return r;
};
const vaoHoi = (sua?: (v: Van) => void) => {
  const v = vanMoi(5);
  sua?.(v);
  return lamDuoc(v, { t: "vaoHoi" }).van;
};
/** Xếp sẵn các con này lên đầu xấp rồi cho từng con ngồi vào. */
const cho = (v: Van, ...con: number[]) => {
  let ket;
  for (const so of con) {
    v = structuredClone(v);
    const l = v.bo.find((x) => x.so === so && v.luot.xap.includes(x.id))!;
    v.luot.xap = [...v.luot.xap.filter((x) => x !== l.id), l.id];
    v = lamDuoc(v, { t: "lat" }).van;
    const r = lamDuoc(v, { t: "ngoi", la: l.id });
    v = r.van;
    ket = r.ket;
  }
  return { v, ket: ket! };
};

test("bộ bài có 12 con, mỗi con ba lá, và cùng hạt thì cùng ván", () => {
  const v = vanMoi(1);
  assert.equal(v.bo.length, 36);
  assert.deepEqual(vanMoi(1), v);
});

test("mỗi con ngồi vào cho Lực, Khí gốc rồi tới tài riêng", () => {
  const { v } = cho(vaoHoi(), 2, 3);
  assert.equal(v.luot.luc, 2 * SO.lucGoc + TAI.trau);
  assert.equal(v.luot.khi, 2 * SO.khiGoc + TAI.ho);
});

test("Khỉ làm y như con ngồi trước, ngồi đầu tiên thì không có gì", () => {
  assert.equal(cho(vaoHoi(), 9).v.luot.luc, SO.lucGoc);
  assert.equal(cho(vaoHoi(), 2, 9).v.luot.luc, 2 * SO.lucGoc + 2 * TAI.trau);
});

test("Gà cho mọi con vào sau, Rồng đếm con vào trước, Rắn lớn dần", () => {
  assert.equal(cho(vaoHoi(), 10, 1, 11).v.luot.luc, 3 * SO.lucGoc + 2 * TAI.ga);
  assert.equal(cho(vaoHoi(), 1, 11, 5).v.luot.khi, 3 + 2 * TAI.rong);
  assert.equal(cho(vaoHoi(), 6).v.ran, TAI.ranLon);
});

test("ngồi kín hàng thì nhân Khí", () => {
  const { v, ket } = cho(vaoHoi(), 1, 2, 4, 3);
  assert.equal(v.luot.khi, (4 + TAI.ho) * SO.nhanHang);
  assert.equal(ket.buoc.at(-1)!.loai, "hang");
});

test("Mèo cho Quạt chỉ trong lượt này", () => {
  const { v } = cho(vaoHoi(), 4);
  assert.equal(soQuat(v), SO.quat + 1);
  assert.equal(soQuat(lamDuoc(v, { t: "chot" }).van), SO.quat);
});

test("lật toàn lá trùng: còn Quạt thì được quạt, hết Quạt thì tan, Chó giữ nửa điểm", () => {
  for (const [con, giu] of [[[2, 3], false], [[2, 11], true]] as [number[], boolean][]) {
    const v = structuredClone(cho(vaoHoi(), ...con).v);
    const trung = v.bo.filter((l) => l.so === 2 && v.luot.xap.includes(l.id)).map((l) => l.id);
    v.luot.xap = [...v.luot.xap.filter((x) => !trung.includes(x)), ...trung];
    const con1 = lamDuoc(v, { t: "lat" });
    assert.equal(con1.ket, undefined);
    assert.ok(con1.van.luot.mo.every((id) => gheCho(con1.van, laTheoId(con1.van, id)) === undefined));
    v.quat = 0;
    const tan = lamDuoc(v, { t: "lat" });
    assert.equal(tan.ket!.loai, "tan");
    assert.equal(tan.ket!.diem, giu ? Math.ceil((v.luot.luc * v.luot.khi) / 2) : 0);
    assert.equal(tan.van.conLuot, SO.luot - 1);
  }
});

test("lá không chọn quay về xấp, không lá nào biến mất", () => {
  let v = vaoHoi();
  for (let i = 0; i < 4; i++) {
    v = lamDuoc(v, { t: "lat" }).van;
    const la = v.luot.mo.find((id) => gheCho(v, laTheoId(v, id)));
    v = la === undefined ? lamDuoc(v, { t: "quat" }).van : lamDuoc(v, { t: "ngoi", la }).van;
    assert.equal(new Set([...v.luot.xap, ...v.luot.mo, ...Object.values(v.luot.ghe)]).size, v.bo.length);
  }
});

test("nguy cơ tính đúng khi lật 2 lá", () => {
  const { v } = cho(vaoHoi(), 1, 2, 3);
  assert.ok(Math.abs(nguyCo(v) - (6 / 33) * (5 / 32)) < 1e-9);
  assert.equal(nguyCo(vaoHoi()), 0);
});

test("hoa Cúc trùng vẫn có ghế, Gió bấc khóa Quạt, Tiên Tri thấy đúng lá sẽ lật", () => {
  const v = structuredClone(cho(vaoHoi(), 1).v);
  const l = v.bo.find((x) => x.so === 1 && v.luot.xap.includes(x.id))!;
  assert.equal(gheCho(v, l), undefined);
  l.hoa = "cuc";
  assert.equal(gheCho(v, l), 2);
  const gio = vaoHoi((x) => { x.thang = 2; x.luat[0] = "gio"; });
  assert.equal(luatNay(gio), "gio");
  assert.equal(dungDuocQuat(gio), false);
  const tri = vaoHoi((x) => x.khach.push({ ma: 999, id: "tien-tri", tich: 0, gia: 6 }));
  const thay = laThayTruoc(tri)!;
  assert.ok(lamDuoc(tri, { t: "lat" }).van.luot.mo.includes(thay.id));
});

test("nhiều ván chạy hết mà không kẹt, luật nào cũng gặp, thắng rồi sang được năm sau", () => {
  const luat = new Set<string>();
  let thang: Van | undefined;
  for (let i = 0; i < 150; i++) {
    const v = choiVan(i + 1, i % 2 ? "kha" : "moi", (_, __, s) => {
      if (luatNay(s)) luat.add(luatNay(s)!);
      assert.ok(s.loc >= 0 && Number.isFinite(s.luot.luc) && Number.isInteger(s.luot.khi));
    });
    assert.ok(v.pha === "thua" || v.pha === "thang");
    if (v.pha === "thang") thang = v;
  }
  assert.equal(luat.size, DS_LUAT.length);
  let v = lamDuoc(thang!, { t: "sangNam" }).van;
  v = lamDuoc(v, { t: "roiCho" }).van;
  assert.deepEqual([v.nam, v.thang, v.pha], [1, 0, "hoi"]);
  assert.ok(mocThang(v) > 0);
});
