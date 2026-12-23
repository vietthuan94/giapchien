import assert from "node:assert/strict";
import { test } from "node:test";
import { DS_LUAT, DS_MAU, SO, TAI, type Mau } from "../lib/giap3/du-lieu.ts";
import { DS_KHACH, DS_LE, DS_TICH, KHACH, LE, TICH, type LeId } from "../lib/giap3/khach.ts";
import { dungDuocQuat, gheCho, laTheoId, lam, laThayTruoc, luatNay, mocThang, ngoiDuoc, nguyCo, soCong, soQuat, vanMoi, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
import { choiVan } from "./may-choi-3.ts";

const lamDuoc = (v: Van, h: HanhDong) => {
  const r = lam(v, h);
  assert.equal(r.loi, undefined, `${h.t}: ${r.loi}`);
  return r;
};
/** Mở hội với lệ "đấu vật", lệ này chỉ có tác dụng lúc Chốt. */
const vaoHoi = (sua?: (v: Van) => void, le: LeId = "dau-vat") => {
  const v = vanMoi(5);
  v.leBay = [le];
  sua?.(v);
  return lamDuoc(v, { t: "vaoHoi", le }).van;
};
type Con = [number, Mau];
/** Màu khác nhau cho các ghế sát bên, để không dính Khí cùng màu. */
const KHAC: Con[] = Array.from({ length: 12 }, (_, i) => [i + 1, DS_MAU[((i % 4) + Math.floor(i / 4) * 2) % 5]]);
const khac = (...so: number[]) => so.map((x) => KHAC[x - 1]);
/** Cho cổng đứng đúng các lá này, các lá khác nằm trong xấp. */
const datCong = (v: Van, ids: number[]) => {
  const s = structuredClone(v);
  s.luot.xap = [...s.luot.xap, ...s.luot.cong].filter((x) => !ids.includes(x));
  s.luot.cong = ids;
  return s;
};
const tim = (v: Van, [so, mau]: Con) => v.bo.find((l) => l.so === so && l.mau === mau)!.id;
/** Cho từng con ngồi vào theo thứ tự. */
const cho = (v: Van, ...con: Con[]) => {
  let ket;
  for (const c of con) {
    const id = tim(v, c);
    const canh = v.bo.filter((l) => l.so !== c[0] && !Object.values(v.luot.ghe).includes(l.id) && gheCho(v, l)).slice(0, 1).map((l) => l.id);
    const r = lamDuoc(datCong(v, [id, ...canh]), { t: "ngoi", la: id });
    v = r.van;
    ket = r.ket;
  }
  return { v, ket: ket! };
};
const themKhach = (id: string, tich = KHACH[id].tich0 ?? 0) => (v: Van) => void v.khach.push({ ma: 900 + v.khach.length, id, tich, gia: 6 });

test("bộ bài 12 con × 5 màu, không có hai lá giống hệt nhau, cùng hạt thì cùng ván", () => {
  const v = vanMoi(1);
  assert.equal(new Set(v.bo.map((l) => `${l.so}.${l.mau}`)).size, 60);
  assert.deepEqual(vanMoi(1), v);
});

test("ngoài cổng không bao giờ có hai con trùng nhau, và luôn đủ chỗ", () => {
  for (let i = 0; i < 40; i++) {
    choiVan(i + 1, "moi", (_, __, s) => {
      if (s.pha !== "choi") return;
      assert.equal(new Set(s.luot.cong.map((id) => laTheoId(s, id).so)).size, s.luot.cong.length);
      assert.equal(s.luot.cong.length, soCong(s));
    });
  }
});

test("mỗi con ngồi vào cho Lực, Khí gốc rồi tới tài riêng", () => {
  const { v } = cho(vaoHoi(), ...khac(2, 3));
  assert.equal(v.luot.luc, 2 * SO.lucGoc + TAI.trau);
  assert.equal(v.luot.khi, 2 * SO.khiGoc + TAI.ho);
});

test("cùng màu ngồi sát nhau thêm Khí, chéo góc thì không", () => {
  assert.equal(cho(vaoHoi(), [1, "hoa"], [2, "hoa"], [6, "hoa"]).v.luot.khi, 3 + 2 * SO.khiKe);
  assert.equal(cho(vaoHoi(), [1, "hoa"], [6, "hoa"]).v.luot.khi, 2);
  assert.equal(cho(vaoHoi(themKhach("tho-nhuom")), [1, "hoa"], [2, "tho"]).v.luot.khi, 2 + SO.khiKe);
});

test("Thân làm y như con trước, Dậu cho con vào sau, Thìn đếm con vào trước, Tỵ lớn dần", () => {
  assert.equal(cho(vaoHoi(), ...khac(9)).v.luot.luc, SO.lucGoc);
  assert.equal(cho(vaoHoi(), ...khac(2, 9)).v.luot.luc, 2 * SO.lucGoc + 2 * TAI.trau);
  assert.equal(cho(vaoHoi(), ...khac(10, 1, 11)).v.luot.luc, 3 * SO.lucGoc + 2 * TAI.ga);
  assert.equal(cho(vaoHoi(), ...khac(1, 11, 5)).v.luot.khi, 3 + 2 * TAI.rong);
  assert.equal(cho(vaoHoi(), ...khac(6)).v.ran, TAI.ranLon);
});

test("ngồi kín hàng thì nhân Khí", () => {
  const { v, ket } = cho(vaoHoi(), ...khac(1, 2, 4, 3));
  assert.equal(v.luot.khi, (4 + TAI.ho) * SO.nhanHang);
  assert.equal(ket.buoc.at(-1)!.loai, "hang");
});

test("gọi một con thì con sát bên đổi loài khác, con ở xa đứng yên", () => {
  const v = vaoHoi();
  assert.ok(!v.luot.cong.some((id) => laTheoId(v, id).so === 7));
  const [a, b, c] = v.luot.cong;
  const so = (s: Van) => s.luot.cong.map((id) => laTheoId(s, id).so);
  const mep = lamDuoc(v, { t: "ngoi", la: a }).van;
  assert.equal(mep.luot.cong[2], c);
  assert.ok(!mep.luot.cong.includes(b) && !so(mep).slice(0, 2).some((x) => so(v).includes(x)));
  const giua = lamDuoc(v, { t: "ngoi", la: b }).van;
  assert.ok(![a, b, c].some((x) => giua.luot.cong.includes(x)));
});

/** Bốn con đã ngồi. Con `them` đứng ở mép cổng, hai chỗ kia là con trùng, và hai con sắp tới cũng là con trùng. */
const sapKet = (con: number[], them: number) => {
  const v = cho(vaoHoi(), ...khac(...con)).v;
  const con2 = (so: number) => v.bo.find((l) => l.so === so && !Object.values(v.luot.ghe).includes(l.id))!.id;
  const s = datCong(v, [con2(them), con2(con[0]), con2(con[1])]);
  const ke = [con2(con[2]), con2(con[3])];
  s.luot.xap = [...s.luot.xap.filter((x) => !ke.includes(x)), ...ke];
  return { s, them: con2(them) };
};

test("cổng kẹt toàn con trùng: còn Quạt thì chưa tan, hết Quạt thì tan, Tuất giữ nửa điểm", () => {
  for (const [con, giu] of [[[2, 3, 8, 1], false], [[2, 11, 8, 1], true]] as [number[], boolean][]) {
    const { s, them } = sapKet(con, 5);
    assert.equal(nguyCo(s, them), 0);
    const con1 = lamDuoc(s, { t: "ngoi", la: them });
    assert.equal(con1.ket!.loai, "ngoi");
    assert.equal(ngoiDuoc(con1.van).length, 0);
    lamDuoc(con1.van, { t: "chot" });
    s.quat = 0;
    const tan = lamDuoc(s, { t: "ngoi", la: them });
    assert.equal(tan.ket!.loai, "tan");
    const l = tan.ket!.giua!.luot;
    assert.equal(tan.ket!.diem, giu ? Math.ceil((l.luc * l.khi) / 2) : 0);
    assert.equal(tan.van.conLuot, SO.luot - 1);
  }
});

test("nguy cơ đúng bằng khả năng mọi con mới tới đều trùng, còn con vào được ở lại thì bằng 0", () => {
  const { s, them } = sapKet([2, 3, 8, 1], 5);
  s.quat = 0;
  // Không tính các loài đang ở cổng (2, 3, 5). Còn 9 loài × 5 lá trừ Tí, Mùi đang ngồi là 43 lá, trong đó 4 Tí và 4 Mùi là trùng.
  assert.ok(Math.abs(nguyCo(s, them) - 2 * (4 / 43) * (4 / 39)) < 1e-9);
  const coBan = datCong(s, [them, s.luot.cong[1], s.bo.find((l) => l.so === 9)!.id]);
  assert.equal(nguyCo(coBan, them), 0);
});

test("Ngọ đuổi con trùng và giữ con khác, Quạt chỉ đuổi con được chọn, Mão cho Quạt trong lượt", () => {
  const { s, them } = sapKet([2, 3, 8, 1], 7);
  const giu = s.bo.find((l) => l.so === 9)!.id;
  const g = datCong(s, [giu, them, s.luot.cong[1]]);
  const n = lamDuoc(g, { t: "ngoi", la: them }).van;
  assert.equal(n.luot.cong[0], giu);
  assert.ok(!n.luot.cong.includes(g.luot.cong[2]));
  const q = vaoHoi();
  const r = lamDuoc(q, { t: "quat", la: q.luot.cong[0] }).van;
  assert.ok(!r.luot.cong.includes(q.luot.cong[0]));
  assert.deepEqual(r.luot.cong.slice(1), q.luot.cong.slice(1));
  assert.equal(soQuat(r), SO.quat - 1);
  const m = cho(vaoHoi(), ...khac(4)).v;
  assert.equal(soQuat(m), SO.quat + 1);
  assert.equal(soQuat(lamDuoc(m, { t: "chot" }).van), SO.quat);
});

test("không lá nào biến mất trong lượt", () => {
  let v = vaoHoi();
  for (let i = 0; i < 5 && v.luot.thuTu.length === i; i++) {
    v = lamDuoc(v, { t: "ngoi", la: ngoiDuoc(v)[0] }).van;
    assert.equal(new Set([...v.luot.xap, ...v.luot.cong, ...Object.values(v.luot.ghe)]).size, v.bo.length);
  }
});

test("hoa Cúc trùng vẫn có ghế, Gió bấc khóa Quạt, Lê Lợi bỏ trở ngại, Tiên Tri thấy đúng con sẽ tới", () => {
  const v = structuredClone(cho(vaoHoi(), [1, "hoa"]).v);
  const l = v.bo.find((x) => x.so === 1 && x.mau === "kim")!;
  assert.equal(gheCho(v, l), undefined);
  l.hoa = "cuc";
  assert.equal(gheCho(v, l), 2);
  const gio = (x: Van) => { x.thang = 2; x.luat[0] = "gio"; };
  assert.equal(dungDuocQuat(vaoHoi(gio)), false);
  assert.equal(dungDuocQuat(vaoHoi((x) => { gio(x); themKhach("le-loi")(x); })), true);
  const tri = vaoHoi(themKhach("tien-tri"));
  const thay = laThayTruoc(tri)!;
  for (const la of tri.luot.cong) assert.ok(lamDuoc(tri, { t: "ngoi", la }).van.luot.cong.includes(thay.id));
});

test("lệ hội, nhân vật và tích xưa cộng lúc Chốt", () => {
  const diem = (v: Van) => lamDuoc(v, { t: "chot" }).ket!;
  const vat = cho(vaoHoi(), ...khac(2, 3)).v;
  assert.equal(diem(vat).diem, vat.luot.luc * vat.luot.khi * 2);
  const cuoi = cho(vaoHoi((v) => ["nguu-lang", "chuc-nu"].forEach((id) => themKhach(id)(v))), ...khac(2, 3)).v;
  const k = diem(cuoi);
  assert.ok(k.buoc.some((b) => b.tich === "cau-o"));
  const chep = cho(vaoHoi((v) => ["ly-thong", "cu-do"].forEach((id) => themKhach(id)(v))), ...khac(2, 3)).v;
  assert.equal(diem(chep).buoc.filter((b) => b.loai === "khach").length, 2);
});

test("mỗi tích xưa đều đủ người, mỗi lệ và nhân vật đều có mô tả", () => {
  assert.ok(DS_KHACH.length >= 80 && DS_TICH.length >= 12);
  for (const t of DS_TICH) for (const id of TICH[t].can) assert.ok(KHACH[id]);
  for (const le of DS_LE) assert.ok(LE[le].ngoi || LE[le].chot);
  for (const id of DS_KHACH) assert.ok(KHACH[id].ten && KHACH[id].mota);
});

test("mọi nhân vật ngồi chiếu đều chơi được, không ai làm hỏng số", () => {
  for (const id of DS_KHACH) {
    let v = vaoHoi((x) => { themKhach(id)(x); themKhach("cu-do")(x); });
    for (let i = 0; i < 40 && v.pha === "choi"; i++) {
      const con = ngoiDuoc(v);
      v = lamDuoc(v, con.length && v.luot.thuTu.length < 7 ? { t: "ngoi", la: con[0] } : { t: "chot" }).van;
      assert.ok(Number.isInteger(v.luot.khi) && Number.isInteger(v.luot.luc) && Number.isInteger(v.diem) && v.loc >= 0, id);
    }
    assert.notEqual(v.pha, "choi", id);
  }
});

test("nhiều ván chạy hết mà không kẹt, luật nào cũng gặp, thắng rồi sang được năm sau", () => {
  const luat = new Set<string>();
  let thang: Van | undefined;
  for (let i = 0; i < 90; i++) {
    const v = choiVan(i + 1, i % 3 ? "kha" : "bua", (_, __, s) => {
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
