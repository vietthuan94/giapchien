import assert from "node:assert/strict";
import { test } from "node:test";
import { DS_LUAT, DS_MAU, DUONG, SO, TAI, type Mau } from "../lib/giap3/du-lieu.ts";
import { DS_KHACH, DS_LE, DS_TICH, KHACH, LE, TICH, type LeId } from "../lib/giap3/khach.ts";
import { cachVao, conGo, conGoi, conQuat, gheCho, laTheoId, lam, laThayTruoc, luatNay, mocThang, soCong, vaoDuoc, vanMoi, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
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

test("Thân làm y như con trước, Dậu cho con vào sau, Thìn đếm con vào trước, Tỵ lớn dần, Tuất đếm con sát bên", () => {
  assert.equal(cho(vaoHoi(), ...khac(9)).v.luot.luc, SO.lucGoc);
  assert.equal(cho(vaoHoi(), ...khac(2, 9)).v.luot.luc, 2 * SO.lucGoc + 2 * TAI.trau);
  assert.equal(cho(vaoHoi(), ...khac(10, 1, 4)).v.luot.luc, 3 * SO.lucGoc + 2 * TAI.ga);
  assert.equal(cho(vaoHoi(), ...khac(12, 11)).v.luot.luc, 2 * SO.lucGoc + 4 * TAI.heo + TAI.cho);
  assert.equal(cho(vaoHoi(), ...khac(1, 11, 5)).v.luot.khi, 3 + 2 * TAI.rong);
  assert.equal(cho(vaoHoi(), ...khac(6)).v.ran, TAI.ranLon);
});

test("hàng dọc, xéo nhân 2, hàng ngang nhân 3, cả hàng một màu nhân thêm 3", () => {
  assert.equal(DUONG.length, 11);
  const hang = (...con: Con[]) => cho(vaoHoi(), ...con).v.luot.hang;
  assert.equal(hang(...khac(1, 5)), 1);
  assert.equal(hang(...khac(1, 5, 9)), 2);
  assert.equal(hang(...khac(1, 6, 11)), 2);
  assert.equal(hang(...khac(3, 6, 9)), 2);
  assert.equal(hang(...khac(1, 2, 3, 4)), 3);
  assert.equal(hang([1, "hoa"], [5, "hoa"], [9, "hoa"]), 2 * SO.nhanMotMau);
  assert.equal(hang(...khac(1, 5, 9, 3, 7, 11, 6)), 16);
  const { v, ket } = cho(vaoHoi(), ...khac(1, 5, 9));
  assert.equal(ket.buoc.at(-1)!.loai, "hang");
  assert.equal(ket.buoc.at(-1)!.hang, 2);
  // Lệ đấu vật: từ 5 con trở xuống thì Khí nhân 3.
  assert.equal(lamDuoc(v, { t: "chot" }).ket!.diem, v.luot.luc * v.luot.khi * 3 * 2);
});

test("mưa dột bỏ hàng xéo, áo phai bỏ thưởng cùng màu, rồng tiên nhân hàng ngang 5", () => {
  const luat = (id: (typeof DS_LUAT)[number]) => (x: Van) => { x.thang = 2; x.luat[0] = id; };
  assert.equal(cho(vaoHoi(luat("mua")), ...khac(1, 6, 11)).v.luot.hang, 1);
  const phai = cho(vaoHoi(luat("phai")), [1, "hoa"], [5, "hoa"], [9, "hoa"]).v.luot;
  assert.equal(phai.hang, 2);
  assert.equal(cho(vaoHoi(themKhach("rong-tien")), ...khac(1, 2, 3, 4)).v.luot.hang, 5);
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

test("mỗi lượt gọi 7 con, gỡ 4 lần, gỡ rồi được gọi con khác", () => {
  let v = cho(vaoHoi(), ...khac(1, 2, 3, 5, 6, 8, 10)).v;
  assert.equal(conGoi(v), 0);
  const moi = v.bo.find((l) => l.so === 12)!.id;
  assert.ok(lam(datCong(v, [moi]), { t: "ngoi", la: moi }).loi);
  // Ngọ không tốn lượt gọi.
  const ngo = v.bo.find((l) => l.so === 7)!.id;
  const co = lamDuoc(datCong(v, [ngo]), { t: "ngoi", la: ngo }).van;
  assert.equal(co.luot.thuTu.length, 8);
  assert.equal(conGoi(lamDuoc(co, { t: "go", ghe: 7 }).van), 0);
  for (let i = SO.go; i > 0; i--) {
    assert.equal(conGo(v), i);
    v = lamDuoc(v, { t: "go", ghe: v.luot.thuTu[0] }).van;
  }
  assert.equal(conGoi(v), 4);
  assert.ok(lam(v, { t: "go", ghe: v.luot.thuTu[0] }).loi);
  assert.equal(conGo(lamDuoc(v, { t: "chot" }).van), SO.go);
});

test("gỡ con nào thì mất đúng phần con đó góp", () => {
  const truoc = cho(vaoHoi(), ...khac(1, 5)).v;
  const sau = lamDuoc(cho(truoc, ...khac(9)).v, { t: "go", ghe: 9 }).van;
  assert.deepEqual([sau.luot.luc, sau.luot.khi, sau.luot.hang], [truoc.luot.luc, truoc.luot.khi, 1]);
  const mao = cho(vaoHoi(), ...khac(4)).v;
  assert.equal(conGo(mao), SO.go + 1);
  assert.equal(conGo(lamDuoc(mao, { t: "go", ghe: 4 }).van), SO.go - 1);
});

test("con trùng vào thế chỗ con cũ, tốn 1 lần gỡ, không tốn lượt gọi", () => {
  const v = cho(vaoHoi(), [1, "hoa"], [5, "tho"]).v;
  const id = tim(v, [1, "tho"]);
  const s = datCong(v, [id]);
  assert.deepEqual(cachVao(s, laTheoId(s, id)), { ghe: 1, the: true });
  const r = lamDuoc(s, { t: "ngoi", la: id }).van;
  assert.equal(r.luot.ghe[1], id);
  assert.deepEqual([conGo(r), conGoi(r)], [SO.go - 1, conGoi(v)]);
  s.luot.daGo = 9;
  assert.ok(lam(s, { t: "ngoi", la: id }).loi);
});

test("quạt đổi cả 3 con ngoài cổng, mỗi lượt 2 lần, không đụng tới sân và lần gỡ", () => {
  let v = cho(vaoHoi(), ...khac(1, 5)).v;
  v = datCong(v, khac(1, 5, 9).map(([so]) => v.luot.xap.find((id) => laTheoId(v, id).so === so)!));
  for (let i = SO.quat; i > 0; i--) {
    assert.equal(conQuat(v), i);
    const sau = lamDuoc(v, { t: "quat" }).van;
    const loai = (x: Van) => x.luot.cong.map((id) => laTheoId(x, id).so);
    assert.equal(new Set([...loai(v), ...loai(sau)]).size, 6);
    assert.deepEqual([sau.luot.ghe, sau.luot.luc, sau.luot.khi, conGo(sau), conGoi(sau)], [v.luot.ghe, v.luot.luc, v.luot.khi, conGo(v), conGoi(v)]);
    assert.equal(new Set([...sau.luot.xap, ...sau.luot.cong, ...Object.values(sau.luot.ghe)]).size, v.bo.length);
    v = sau;
  }
  assert.ok(lam(v, { t: "quat" }).loi);
  assert.equal(conQuat(lamDuoc(v, { t: "chot" }).van), SO.quat);
  // Ván lưu từ trước khi có quạt vẫn chơi tiếp được.
  delete v.luot.daQuat;
  assert.equal(conQuat(lamDuoc(v, { t: "quat" }).van), SO.quat - 1);
});

test("không lá nào biến mất trong lượt", () => {
  let v = vaoHoi();
  for (let i = 0; i < 5 && v.luot.thuTu.length === i; i++) {
    v = lamDuoc(v, { t: "ngoi", la: vaoDuoc(v)[0] }).van;
    assert.equal(new Set([...v.luot.xap, ...v.luot.cong, ...Object.values(v.luot.ghe)]).size, v.bo.length);
  }
});

test("hoa Cúc trùng vẫn có ghế, Gió bấc chỉ cho gỡ 1 con, Lê Lợi bỏ trở ngại, Tiên Tri thấy đúng con sẽ tới", () => {
  const v = structuredClone(cho(vaoHoi(), [1, "hoa"]).v);
  const l = v.bo.find((x) => x.so === 1 && x.mau === "kim")!;
  assert.equal(gheCho(v, l), undefined);
  l.hoa = "cuc";
  assert.equal(gheCho(v, l), 2);
  const gio = (x: Van) => { x.thang = 2; x.luat[0] = "gio"; };
  assert.equal(conGo(vaoHoi(gio)), 1);
  assert.equal(conGo(vaoHoi((x) => { gio(x); themKhach("le-loi")(x); })), SO.go);
  const tri = vaoHoi(themKhach("tien-tri"));
  const thay = laThayTruoc(tri)!;
  for (const la of tri.luot.cong) assert.ok(lamDuoc(tri, { t: "ngoi", la }).van.luot.cong.includes(thay.id));
});

test("lệ hội, nhân vật và tích xưa cộng lúc Chốt", () => {
  const diem = (v: Van) => lamDuoc(v, { t: "chot" }).ket!;
  const vat = cho(vaoHoi(), ...khac(2, 3)).v;
  assert.equal(diem(vat).diem, vat.luot.luc * vat.luot.khi * 3);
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
    for (let i = 0; i < 90 && v.pha === "choi"; i++) {
      const con = vaoDuoc(v);
      v = lamDuoc(v, con.length && v.luot.thuTu.length < 7 ? { t: "ngoi", la: con[0] } : { t: "chot" }).van;
      assert.ok(Number.isInteger(v.luot.khi) && Number.isInteger(v.luot.luc) && Number.isInteger(v.diem) && v.loc >= 0, id);
    }
    assert.notEqual(v.pha, "choi", id);
  }
});

test("nhiều ván chạy hết mà không kẹt, luật nào cũng gặp, thắng rồi sang được năm sau", () => {
  const luat = new Set<string>();
  let thang: Van | undefined;
  for (let i = 0; i < 40; i++) {
    const v = choiVan(i + 1, i % 4 ? "kha" : "bua", (_, __, s) => {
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
