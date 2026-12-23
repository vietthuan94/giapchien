import test from "node:test";
import assert from "node:assert/strict";
import { chamDiem, type BoiCanh, type La } from "../lib/giap/cham-diem.ts";
import { giaThat, laTheoId, lam, mocDiem, mocMan, sangVanMoi, vanMoi, viSaoKhong, type Van } from "../lib/giap/van-choi.ts";
import { DS_NAP_AM, LA_NGU_HANH, NAP_AM, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG, THU_TU_COMBO, type ChucNangId, type Hanh, type HoaId, type NapAmId } from "../lib/giap/du-lieu.ts";
import { boTrenTay, goiYTiep } from "../lib/giap/goi-y.ts";
import { choiHet } from "./may-choi.ts";

let ke = 1;
const la = (so: number, hanh: Hanh, hoa?: HoaId): La => ({ id: ke++, so, hanh, cong: 0, hoa });
const khach = (id: ChucNangId, tich = 0) => ({ ma: ke++, id, tich, gia: 4 });
const bc = (x: Partial<BoiCanh> = {}): BoiCanh => ({ tay: [], khach: [], napAm: [], cap: {}, boss: [], dem: false, lanThu: 1, lanCuoi: false, comboDaDanh: [], ...x });
const cham = (bo: La[], x: Partial<BoiCanh> = {}) => {
  const k = chamDiem(bo, bc(x));
  return { luc: k.luc, khi: k.khi, diem: k.diem, giap: k.giap, hanh: k.hanh };
};

test("mỗi nhóm hợp xung phủ đúng 12 con, mỗi con một lần", () => {
  for (const n of [NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG]) assert.deepEqual(n.flat().sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test("điểm các bộ", () => {
  const d = (...b: [number, Hanh][]) => cham(b.map(([s, h]) => la(s, h)));
  assert.equal(d([1, "kim"], [2, "thuy"]).diem, 18);
  assert.equal(d([1, "kim"], [2, "kim"]).diem, 36);
  assert.equal(d([9, "kim"], [1, "moc"], [5, "tho"]).diem, 50);
  assert.equal(d([9, "kim"], [1, "kim"], [5, "kim"]).diem, 150);
  assert.equal(d([1, "hoa"], [7, "hoa"], [4, "kim"], [10, "moc"]).diem, 164);
  assert.equal(d([9, "kim"], [1, "kim"], [5, "kim"], [3, "moc"], [12, "tho"]).diem, 300);
});

test("5 lá khác hành không còn là combo", () => {
  const k = cham([la(9, "thuy"), la(1, "hoa"), la(5, "kim"), la(3, "moc"), la(12, "tho")]);
  assert.deepEqual([k.giap, k.hanh, k.diem], ["nhiTam", undefined, 100]);
  const vong = cham([la(1, "moc"), la(3, "hoa"), la(4, "tho"), la(9, "kim"), la(10, "thuy")]);
  assert.deepEqual([vong.giap, vong.hanh, vong.khi], ["docHanh", undefined, 1]);
});

test("5 lá cùng hành là Đồng Hành, hành nào cũng như nhau, tính kèm được combo con giáp", () => {
  const HANH_: Hanh[] = ["kim", "moc", "thuy", "hoa", "tho"];
  for (const h of HANH_) {
    const le = cham([1, 3, 4, 8, 11].map((s) => la(s, h)));
    assert.equal(le.hanh, "dongHanh", h);
    const co = cham([1, 3, 5, 9, 12].map((s) => la(s, h)));
    assert.deepEqual(co, { luc: 70 + 60 + 30, khi: 5, diem: 800, giap: "nhiTam", hanh: "dongHanh" });
  }
  assert.equal(cham([1, 3, 4, 6].map((s) => la(s, "kim"))).hanh, undefined);
  const cuc = [la(1, "kim"), la(3, "kim"), la(5, "kim"), la(6, "kim"), la(8, "moc", "cuc")];
  assert.equal(cham(cuc).hanh, "dongHanh");
  assert.equal(cham(cuc, { boss: [11] }).hanh, undefined, "boss Tuất tắt hoa");
});

test("cùng con vật: 2 đến 4 lá không thành combo, đủ 5 lá là Ngũ Quý", () => {
  const cung = (n: number) => (["kim", "moc", "thuy", "hoa", "tho"] as Hanh[]).slice(0, n).map((h) => la(7, h));
  assert.deepEqual([2, 3, 4].map((n) => cham(cung(n)).giap), ["docHanh", "docHanh", "docHanh"]);
  assert.deepEqual(cham(cung(5)), { luc: 100, khi: 10, diem: 1000, giap: "nguQuy", hanh: undefined });
  const than = cham([...cung(4), la(1, "kim")], { khach: [khach("hoa-than")], lanThu: 0 });
  assert.equal(than.giap, "nguQuy");
});

test("ván lưu từ trước có combo đã bỏ vẫn chơi tiếp được", () => {
  const cu = lam(vanMoi(5), { t: "vaoMan" }).van;
  const v = sangVanMoi({
    ...cu,
    cap: { bo_kim: 2, tuongSinh: 1, tuQuy: 3, nhiHop: 1 },
    soLan: { bo_kim: 2, nguHanh: 5, capDoi: 9, nhiHop: 1 },
    comboDaDanh: ["bo_hoa", "nguHanh", "boBa", "tamHop"],
  } as unknown as Van);
  assert.deepEqual(v.cap, { dongHanh: 2, nhiHop: 1 });
  assert.deepEqual(v.soLan, { dongHanh: 7, nhiHop: 1 });
  assert.deepEqual(v.comboDaDanh, ["dongHanh", "tamHop"]);
  assert.deepEqual(sangVanMoi(v), v);
  assert.equal(lam(v, { t: "danh", la: v.tay.slice(0, 5) }).loi, undefined);
});

test("combo nào cũng có đúng một lá ngũ hành nâng được", () => {
  const nang = Object.values(LA_NGU_HANH).flatMap((x) => x.nang);
  assert.deepEqual([...nang].sort(), [...THU_TU_COMBO].sort());
});

test("song nhị hợp: hai cặp cùng ăn điểm và thêm Khí", () => {
  const d = (b: [number, Hanh][], them = {}) => cham(b.map(([s, h]) => la(s, h)), them);
  // Đúng 4 lá người chơi báo lỗi: Thìn Thủy, Ngọ Hỏa, Mùi Hỏa, Dậu Mộc.
  const hai: [number, Hanh][] = [[5, "thuy"], [7, "hoa"], [8, "hoa"], [10, "moc"]];
  assert.deepEqual(d(hai), { luc: 45, khi: 3, diem: 135, giap: "songNhi", hanh: undefined });
  assert.equal(chamDiem(hai.map(([s, h]) => la(s, h)), bc()).anDiem.length, 4);
  // Hai cặp giống hệt nhau cũng được, nhưng 7, 7, 8 và 7, 7, 7, 8 thì chỉ có một cặp.
  assert.equal(d([[7, "kim"], [8, "kim"], [7, "moc"], [8, "moc"]]).giap, "songNhi");
  assert.equal(d([[7, "kim"], [7, "moc"], [8, "tho"]]).giap, "nhiHop");
  assert.notEqual(d([[7, "kim"], [7, "moc"], [7, "tho"], [8, "tho"]]).giap, "songNhi");
  // Lá thứ năm là lá thừa.
  const nam = chamDiem([...hai.map(([s, h]) => la(s, h)), la(1, "hoa")], bc());
  assert.deepEqual([nam.giap, nam.anDiem.length], ["songNhi", 4]);
  // Đi chung với Đồng Hành thì cộng Khí của cả hai.
  const cungThuy = d([[5, "thuy"], [7, "thuy"], [8, "thuy"], [10, "thuy"], [1, "thuy"]]);
  assert.deepEqual([cungThuy.giap, cungThuy.hanh, cungThuy.khi], ["songNhi", "dongHanh", 6]);
  // Hóa Thân thay được một lá còn thiếu.
  assert.equal(d([[5, "thuy"], [10, "hoa"], [8, "hoa"], [8, "moc"]], { khach: [khach("hoa-than")], lanThu: 0 }).giap, "songNhi");
  // Cùng cấp thì luôn hơn một cặp Nhị Hợp lẻ; nâng bằng lá Thủy.
  for (const cap of [0, 1, 5]) assert.equal(d(hai, { cap: { nhiHop: cap, songNhi: cap } }).giap, "songNhi");
  assert.ok(LA_NGU_HANH.thuy.nang.includes("songNhi"));
});

test("có bộ thì tính bộ, Độc Hành chỉ khi không ghép được gì", () => {
  // Đúng ca người chơi báo: Độc Hành cấp 2 và Đột Kích từng được 135, cao hơn Nhị Hợp 120.
  const hop = chamDiem([la(3, "kim"), la(12, "moc")], bc({ khach: [khach("dot-kich")], lanThu: 0, cap: { docHanh: 1 } }));
  assert.deepEqual([hop.giap, hop.diem], ["nhiHop", 120]);
  const nguoi = { khach: [khach("chu-cuoi"), khach("thach-sanh")], cap: { docHanh: 9 } };
  const xung = [la(1, "kim"), la(4, "moc"), la(7, "moc"), la(10, "kim")];
  assert.deepEqual([chamDiem(xung, bc(nguoi)).giap, chamDiem(xung, bc(nguoi)).diem], ["tuXung", 164]);
  assert.equal(chamDiem([la(1, "kim"), la(3, "moc")], bc(nguoi)).giap, "docHanh");
});

test("ghép được nhiều bộ thì lấy bộ đứng cao hơn, dù cấp bộ thấp cao hơn", () => {
  const cap = { nhiHop: 20 };
  assert.equal(cham([la(9, "kim"), la(1, "moc"), la(5, "tho"), la(2, "hoa")], { cap }).giap, "tamHop");
  assert.equal(cham([la(9, "kim"), la(1, "moc"), la(5, "tho"), la(3, "hoa"), la(12, "hoa")], { cap }).giap, "nhiTam");
  assert.equal(cham([la(9, "kim"), la(1, "moc"), la(5, "tho"), la(2, "hoa"), la(10, "hoa")]).giap, "songNhi");
  // Cùng một bộ mà ghép được nhiều cách thì chọn các lá cho nhiều điểm nhất.
  assert.equal(cham([la(7, "kim"), la(8, "hoa"), la(7, "hoa")]).khi, 2);
});

test("độc hành lấy lá lớn nhất, lá thừa không ăn điểm", () => {
  const k = cham([la(1, "kim"), la(12, "moc")]);
  assert.deepEqual([k.giap, k.luc, k.khi], ["docHanh", 17, 1]);
});

test("hoa trên lá", () => {
  assert.deepEqual(cham([la(12, "kim", "sen")]).luc, 37);
  assert.deepEqual(cham([la(12, "kim", "dao")]).khi, 3);
  assert.deepEqual(cham([la(12, "kim", "lan")]).luc, 29);
  assert.deepEqual(cham([la(1, "kim", "cuc"), la(2, "moc")]).khi, 2);
  assert.deepEqual(cham([la(12, "kim", "quynh")]).khi, 1);
  assert.deepEqual(cham([la(12, "kim", "quynh")], { dem: true }).khi, 2);
  assert.deepEqual(cham([la(12, "kim")], { tay: [la(1, "moc", "sung")] }).khi, 2);
});

test("lá chức năng", () => {
  const doi = () => [la(5, "kim"), la(10, "moc")];
  assert.equal(cham(doi(), { khach: [khach("rong-tien")] }).khi, 2);
  assert.equal(cham(doi(), { khach: [khach("dot-kich"), khach("rong-tien")], lanThu: 0 }).khi, 8);
  assert.equal(cham(doi(), { khach: [khach("dot-kich"), khach("ly-thong")], lanThu: 0 }).khi, 7);
  assert.equal(cham([la(5, "tho")], { khach: [khach("son-tinh"), khach("thuy-tinh", 10)] }).luc, 10 + 30 + 20);
  const than = cham([la(9, "kim"), la(1, "kim"), la(12, "kim")], { khach: [khach("hoa-than")], lanThu: 0 });
  assert.equal(than.giap, "tamHop");
});

test("boss và giải hạn", () => {
  assert.equal(cham([la(9, "kim"), la(1, "moc"), la(5, "tho")], { boss: [2] }).luc, 50, "có Tý nên giải được Sửu");
  assert.equal(cham([la(3, "kim"), la(7, "moc"), la(11, "tho")], { boss: [2] }).luc, 18 + 21);
  assert.equal(cham([la(12, "kim")], { boss: [7] }).diem, 9);
  assert.equal(cham([la(12, "kim")], { boss: [8] }).luc, 5);
  assert.equal(cham([la(12, "kim", "sen")], { boss: [11] }).luc, 17);
});

test("bộ bài có 60 lá, không trùng, và ván lưu được thành JSON", () => {
  const v = vanMoi(7);
  assert.equal(new Set(v.bo.map((l) => l.hanh + l.so)).size, 60);
  assert.deepEqual(lam(JSON.parse(JSON.stringify(v)), { t: "vaoMan" }).van.tay, lam(v, { t: "vaoMan" }).van.tay);
  assert.equal(v.bossVan.length, 8);
  assert.equal(v.bossVan[7].length, 2);
});

test("không làm được hành động sai luật", () => {
  let v = vanMoi(3);
  assert.ok(viSaoKhong(v, { t: "danh", la: [1] }));
  v = lam(v, { t: "vaoMan" }).van;
  assert.equal(v.tay.length, 9);
  assert.ok(viSaoKhong(v, { t: "danh", la: v.tay.slice(0, 6) }));
  assert.ok(viSaoKhong(v, { t: "danh", la: [] }));
  assert.ok(viSaoKhong(v, { t: "mua", ma: 1 }));
});

test("gắn hoa, xoay hành rồi trả lại hành cũ khi hết màn", () => {
  let v = lam(vanMoi(5), { t: "vaoMan" }).van;
  v.khach.push(khach("xoay-can-khon"));
  const id = v.tay[0];
  const cu = laTheoId(v, id).hanh;
  v = lam(v, { t: "xoay", la: id }).van;
  assert.notEqual(laTheoId(v, id).hanh, cu);
  assert.ok(viSaoKhong(v, { t: "xoay", la: id }), "mỗi lần đánh chỉ xoay một lần");
  v.diem = 9999;
  v = lam(v, { t: "danh", la: [v.tay[1]] }).van;
  assert.equal(v.pha, "tongKet");
  assert.equal(laTheoId(v, id).hanh, cu);
});

test("hoa mua về nằm trong túi, vào màn mới gắn lên lá trên tay", () => {
  let v = vanMoi(9);
  v.tui.push({ ma: 900, loai: "hoa", id: "sen" });
  assert.ok(viSaoKhong(v, { t: "dungTui", ma: 900, laGan: v.bo[0].id }), "chưa vào màn");
  v = lam(v, { t: "vaoMan" }).van;
  assert.ok(viSaoKhong(v, { t: "dungTui", ma: 900, laGan: v.rut[0] }), "lá không ở trên tay");
  v = lam(v, { t: "dungTui", ma: 900, laGan: v.tay[0] }).van;
  assert.equal(laTheoId(v, v.tay[0]).hoa, "sen");
  assert.equal(v.tui.length, 0);
  // Lấy hoa từ gói cũng vào túi, túi đầy thì không lấy được.
  v.pha = "goi";
  v.goi = { id: "goi-hoa", mon: [{ ma: 901, loai: "hoa", id: "dao", gia: 3 }], la: [], veLai: "cho" };
  const day = structuredClone(v);
  day.tui = [1, 2].map((ma) => ({ ma, loai: "hoa" as const, id: "mai" as const }));
  assert.ok(viSaoKhong(day, { t: "chonGoi", ma: 901 }));
  assert.deepEqual(lam(v, { t: "chonGoi", ma: 901 }).van.tui.map((d) => d.id), ["dao"]);
});

test("xếp lại lá trên chiếu", () => {
  const v = vanMoi(9);
  v.khach.push(khach("tien-tri"), khach("co-tam"), khach("ly-thong"));
  const [a, b, c] = v.khach.map((k) => k.ma);
  assert.deepEqual(lam(v, { t: "xepKhach", ma: [c, a, b] }).van.khach.map((k) => k.id), ["ly-thong", "tien-tri", "co-tam"]);
  assert.ok(viSaoKhong(v, { t: "xepKhach", ma: [a, b] }));
});

test("máy chơi nhiều ván không gặp lỗi, số lá luôn khớp", () => {
  const kiem = (v: Van) => {
    if (v.pha === "choi") assert.equal(new Set([...v.tay, ...v.rut, ...v.phe]).size, v.bo.length);
    assert.ok(v.loc >= 0 && Number.isFinite(v.diem));
    assert.ok(v.khach.length <= 6 && v.tui.length <= 3);
  };
  for (let h = 1; h <= 8; h++) {
    const c = choiHet(h * 77, (_, __, s) => kiem(s));
    assert.ok(c.pha === "thua" || c.pha === "thang");
  }
});

test("đi được trọn 24 màn tới lúc thắng", () => {
  let v = vanMoi(11);
  const man: string[] = [];
  while (v.pha !== "thang") {
    if (v.pha === "chonMan") {
      man.push(`${v.chang}.${v.man}`);
      v = lam(v, { t: "vaoMan" }).van;
      v.diem = mocDiem(v.chang, v.man);
    } else if (v.pha === "choi") v = lam(v, { t: "danh", la: [v.tay[0]] }).van;
    else if (v.pha === "tongKet") v = lam(v, { t: "nhanThuong" }).van;
    else {
      assert.ok(giaThat(v, 4, "chucNang") >= 1);
      v = lam(v, { t: "roiCho" }).van;
    }
  }
  assert.equal(new Set(man).size, 24);
});

test("30 nạp âm: mỗi hành 6, đủ 60 năm can chi, mỗi tác dụng dùng cho 1 đến 3 nạp âm", () => {
  const ds = DS_NAP_AM.map((id) => NAP_AM[id]);
  assert.equal(new Set(ds.map((n) => n.ten)).size, 30);
  assert.equal(new Set(ds.flatMap((n) => n.nam)).size, 60);
  for (const h of ["hoa", "kim", "tho", "thuy", "moc"]) assert.deepEqual(ds.filter((n) => n.hanh === h).flatMap((n) => n.con).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.deepEqual(NAP_AM["son-dau-hoa"].nam, ["Giáp Tuất", "Ất Hợi"]);
  assert.deepEqual(NAP_AM["dai-hai-thuy"].nam, ["Nhâm Tuất", "Quý Hợi"]);
  const dem = Map.groupBy(ds, (n) => n.tacDung);
  for (const [t, x] of dem) assert.ok(x.length <= 3, t);
});

test("nạp âm cộng Lực, Khí khi đánh", () => {
  const napAm = (...x: NapAmId[]) => ({ napAm: x });
  const doi = () => [la(9, "hoa"), la(6, "kim")];
  const goc = cham(doi());
  const hon = (x: Partial<BoiCanh>) => { const k = cham(doi(), x); return [k.luc - goc.luc, k.khi - goc.khi]; };
  assert.deepEqual(hon(napAm("lu-trung-hoa")), [0, 1]);
  assert.deepEqual(hon(napAm("kiem-phong-kim", "dai-lam-moc")), [10, 0]);
  assert.deepEqual(hon(napAm("son-ha-hoa", "tung-bach-moc")), [0, 2]);
  assert.deepEqual(hon(napAm("lo-bang-tho", "binh-dia-moc")), [40, 0]);
  assert.deepEqual(hon(napAm("phuc-dang-hoa", "tich-lich-hoa")), [0, 0]);
  assert.deepEqual(hon({ ...napAm("phuc-dang-hoa"), dem: true }), [0, 4]);
  assert.deepEqual(hon({ ...napAm("tich-lich-hoa"), lanCuoi: true }), [0, 5]);
  const nhan = cham([la(5, "kim"), la(10, "moc")], { ...napAm("lo-bang-tho", "phuc-dang-hoa"), dem: true, khach: [khach("rong-tien")] });
  assert.equal(nhan.khi, 10, "Khí của nạp âm được lá chức năng nhân lên");
});

test("nạp âm cùng tác dụng thì cộng dồn", () => {
  const goc = vanMoi(5);
  const v: Van = { ...goc, loc: 100, napAm: ["son-dau-hoa", "thien-thuong-hoa", "truong-luu-thuy", "dai-hai-thuy", "duong-lieu-moc", "hai-trung-kim", "sa-trung-kim", "oc-thuong-tho", "sa-trung-tho", "thoa-xuyen-kim", "bach-lap-kim", "tang-do-moc", "thach-luu-moc"] };
  assert.equal(giaThat(v, 16, "goi"), 9);
  assert.deepEqual([0, 1, 2].map((m) => mocMan(v, m)), [250, 380, 400]);
  let c = lam(v, { t: "vaoMan" }).van;
  assert.deepEqual([c.conDanh, c.conDoi, c.tay.length], [6, 4, 11]);
  c.diem = 9999;
  c = lam(c, { t: "danh", la: [c.tay[0]] }).van;
  assert.deepEqual([c.ketMan!.lai, c.ketMan!.napAm], [10, 4]);
  c = lam(c, { t: "nhanThuong" }).van;
  c = lam(c, { t: "muaGoi", ma: c.cho!.goi[0].ma }).van;
  assert.ok([3, 4].includes(c.goi!.mon.length + c.goi!.la.length));
});

test("ván lưu từ trước có bùa cũ thì đổi sang nạp âm cùng tác dụng", () => {
  const { napAm: _, ...goc } = vanMoi(5);
  const cu = {
    ...goc, pha: "cho", bua: ["trong-dong", "chieu-cap"], ketMan: { thuong: 3, danhDu: 0, lai: 0, tam: 0, cocCuu: false },
    cho: { mon: [], goi: [], bua: { id: "ong-heo" }, doiHang: 0, daMua: false }, chinh: { "bua/ong-heo": { gia: 5 } },
  } as unknown as Van;
  const v = sangVanMoi(cu);
  assert.deepEqual(v.napAm, ["son-dau-hoa", "thanh-dau-tho"]);
  assert.deepEqual(v.cho!.napAm, { id: "thoa-xuyen-kim" });
  assert.equal(v.ketMan!.napAm, 0);
  assert.ok(!("bua" in v) && !("bua" in v.cho!));
  assert.deepEqual(sangVanMoi(v), v);
  assert.equal(lam(v, { t: "roiCho" }).loi, undefined);
});

test("Lực, Khí gốc của combo không gồm lá bài, Khí cùng hành là bước riêng", () => {
  const k = chamDiem([la(1, "kim"), la(2, "kim")], bc());
  assert.deepEqual(k.buoc.map((b) => [b.loai, b.luc, b.khi]), [["combo", 15, 1], ["hanh", 15, 2], ["la", 16, 2], ["la", 18, 2]]);
  assert.equal(chamDiem([la(1, "kim"), la(2, "moc")], bc()).buoc.some((b) => b.loai === "hanh"), false);
});

test("gợi ý chỉ chỉ lá ghép trọn bộ với mọi lá đang chọn", () => {
  const [ty, suu, thin, than, ngo, dan] = [la(1, "kim"), la(2, "moc"), la(5, "tho"), la(9, "hoa"), la(7, "thuy"), la(3, "kim")];
  const ds = boTrenTay([ty, suu, thin, than, ngo, dan]);
  const y = (...c: La[]) => [...goiYTiep(ds, c.map((l) => l.id))].map(([id, g]) => [id, g.join()]).sort();
  // Ngọ xung Tý nhưng thiếu Mão, Dậu nên không hiện.
  assert.deepEqual(y(ty), [[suu.id, "nhi"], [thin.id, "tam"], [than.id, "tam"]]);
  assert.deepEqual(y(ty, thin), [[than.id, "tam"]]);
  assert.deepEqual(y(ty, dan), []);
  assert.deepEqual([...new Set(ds.map((b) => b.combo))].sort(), ["nhiHop", "tamHop"]);
});
