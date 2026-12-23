import { dauHop } from "../lib/giap4/goi-y.ts";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { chamDiem, chamThu, gocBo, nhanBo } from "../lib/giap4/cham-diem.ts";
import { COMBO, DS_BO_BAI, DS_PHEP, NAP_AM, PHEP, VAN, type Combo, type Hanh } from "../lib/giap4/du-lieu.ts";
import { DS_KHACH, DS_TICH, KHACH, TICH, tichCo } from "../lib/giap4/khach.ts";
import { giaBanLai, lam, laTheoId, mocHienTai, vanMoi, viSaoKhong, type La, type Van } from "../lib/giap4/van-choi.ts";
import { choiHet } from "./may-choi-4.ts";

const H: Record<string, Hanh> = { h: "hoa", k: "kim", o: "tho", t: "thuy", m: "moc" };
/** "3h 4k" thành lá Hổ Hỏa và Mèo Kim. */
const la = (chu: string): La[] => chu.split(" ").map((x, i) => ({ id: 1000 + i, so: parseInt(x), hanh: H[x.at(-1)!], cong: 0 }));
const bo = (chu: string, luat = {}) => nhanBo(la(chu), luat).combo;

/** Ván đang ở giữa một màn, trên tay có đúng các lá này. */
function ban(danh: string, khach: string[] = [], giu = "", doi: Partial<Van> = {}): { v: Van; ids: number[] } {
  const v = lam(vanMoi(5), { t: "vaoMan" }).van;
  const d = la(danh);
  const g = giu ? la(giu).map((l) => ({ ...l, id: l.id + 100 })) : [];
  v.bo.push(...d, ...g);
  v.tay = [...d, ...g].map((l) => l.id);
  v.khach = khach.map((id, i) => ({ ma: 500 + i, id, tich: KHACH[id].tich0 ?? 0, gia: 6 }));
  Object.assign(v, { lanThu: 1, conDanh: 3, loc: 10 }, doi);
  return { v, ids: d.map((l) => l.id) };
}
const cham = (...a: Parameters<typeof ban>) => { const { v, ids } = ban(...a); return chamThu(v, ids); };

const DOI = COMBO.capDoi;

test("nhận đúng 12 bộ", () => {
  const ds: [string, Combo][] = [
    ["1h 3k 6m", "docHanh"], ["1h 1k 6m", "capDoi"], ["1h 1k 6m 6t 9o", "songDoi"], ["4h 4k 4m", "boBa"],
    ["11h 12k 1m 2t 3o", "rongRan"], ["1h 4h 6h 9h 11h", "dongHanh"], ["2h 2k 2m 7h 7t", "doanVien"], ["2h 2k 2m 2t", "tuQuy"],
    ["3h 4h 5h 6h 7h", "thangLong"], ["2h 2k 2m 2t 2o", "nguQuy"], ["2h 2h 2h 7h 7h", "hoiLang"], ["2h 2h 2h 2h 2h", "nguLinh"],
  ];
  for (const [chu, c] of ds) assert.equal(bo(chu), c, chu);
  assert.equal(bo("3h 4h 5k 6h"), "docHanh", "4 lá chưa thành Rồng Rắn");
  assert.equal(bo("3h 4h 5k 6h", { bon: true }), "rongRan");
  assert.equal(bo("1h 3k 4m 6t 7o"), "docHanh");
  assert.equal(bo("1h 3k 4m 6t 7o", { nhay: true }), "rongRan");
  assert.equal(bo("1h 4o 6h 9o 11h", { nhuom: true }), "dongHanh");
  const cuc = la("1h 4h 6h 9h 11k");
  cuc[4].hoa = "cuc";
  assert.equal(nhanBo(cuc).combo, "dongHanh");
});

test("điểm = (Lực gốc + 10 mỗi lá) × Khí, lá thừa không tính", () => {
  assert.equal(cham("1h 1k 6m").diem, (DOI.luc + 20) * DOI.khi);
  assert.equal(cham("2h 2k 2m 7h 7t").diem, (COMBO.doanVien.luc + 50) * COMBO.doanVien.khi);
  assert.equal(cham("1h 1k 6m", ["thach-sanh"]).diem, (DOI.luc + 30) * DOI.khi);
});

test("đánh toàn Cặp Đôi trần không qua nổi màn đầu, một bộ 5 lá hoặc vài bộ vừa thì qua", () => {
  const diem = (c: Combo, n: number) => (COMBO[c].luc + n * VAN.lucLa) * COMBO[c].khi;
  assert.ok(diem("capDoi", 2) * VAN.lanDanh < VAN.moc[0] / 4);
  for (const c of ["rongRan", "dongHanh", "doanVien"] as Combo[]) assert.ok(diem(c, 5) >= VAN.moc[0], c);
  assert.ok(diem("boBa", 3) + diem("songDoi", 4) >= VAN.moc[0], "người mới đánh một Bộ Ba và một Song Đôi là qua màn đầu");
});

test("thẻ nói 'mỗi lá' thì chạy riêng cho từng lá, kể cả lá được tính thêm lần nữa", () => {
  const khi = (c: Combo) => COMBO[c].khi;
  assert.equal(cham("5h 5t", ["rong-tien"]).khi, khi("capDoi") * 2 * 2, "hai Thìn là ×2 rồi ×2 nữa");
  assert.equal(cham("5h 5t 5m", ["rong-tien"]).khi, khi("boBa") * 8);
  assert.equal(cham("5h 3t 3m", ["rong-tien"]).khi, khi("capDoi"), "Thìn thừa không được tính thì không nhân");
  const { v, ids } = ban("5h 5t", ["rong-tien"]);
  const buoc = chamDiem(v, ids.map((id) => v.bo.find((l) => l.id === id)!)).buoc.filter((b) => b.loai === "khach");
  assert.deepEqual(buoc.map((b) => b.chu), ["×2 Khí", "×2 Khí"], "người chơi thấy hai lần nhân");
  assert.equal(cham("8h 8t", ["den-keo-quan", "bit-mat-bat-de"], "", { conDanh: 1 }).khi, khi("capDoi") + 2 * 4);
  assert.equal(cham("9h 3k 9m 3t", ["khi-bat-chuoc"]).luc, COMBO.songDoi.luc + 10 * (1 + 3 + 1 + 2), "3k đứng giữa hai Thân thì tính 3 lần");
});

test("Nhị Hợp: hai con hợp nhau cùng được tính thì mỗi lá tính thêm một lần", () => {
  const B = COMBO.songDoi;
  assert.equal(cham("1h 1k 3m 3t").diem, (B.luc + 40) * B.khi, "Tí với Dần không hợp");
  assert.equal(cham("1h 1k 2m 2t").diem, (B.luc + 80) * B.khi, "Tí với Sửu hợp");
  assert.equal(cham("1h 1k 2m").luc, DOI.luc + 20, "Sửu là lá thừa, không được tính thì không hợp");
  assert.equal(cham("5h 5t 10k 10m", ["rong-tien"]).khi, B.khi * 2 ** 4, "khách tính theo từng lá cũng chạy thêm lần nữa");
  const { v, ids } = ban("1h 1k 2m 2t");
  const chu = chamDiem(v, ids.map((id) => v.bo.find((l) => l.id === id)!)).buoc.filter((b) => b.loai === "la").map((b) => b.chu);
  assert.equal(chu.filter((c) => c === "Nhị Hợp|+10 Lực").length, 4);
});

test("Tam Hợp: gom đủ 3 con qua nhiều lần đánh thì các lần sau của màn được nhân Khí", () => {
  // Thân Tí Thìn, đánh lần lượt đôi Thân, đôi Tí, đôi Thìn
  const v = lam(vanMoi(5), { t: "vaoMan" }).van;
  const d = la("9h 9k 1h 1k 5h 5k 7h 7k");
  v.bo.push(...d);
  v.tay = d.map((l) => l.id);
  v.diem = -1e9;
  const danh = (w: Van, i: number) => lam(w, { t: "danh", la: d.slice(i, i + 2).map((l) => l.id) });
  const a = danh(v, 0);
  const b = danh(a.van, 2);
  assert.deepEqual([...b.van.gom!].sort(), [1, 9]);
  const c = danh(b.van, 4);
  assert.equal(c.ketQua!.khi, DOI.khi, "lần đánh vừa đủ nhóm thì chưa nhân");
  assert.match(c.van.tin!.join(), /Thân Tí Thìn/);
  const e = danh(c.van, 6);
  assert.equal(e.ketQua!.khi, DOI.khi * VAN.tamHop);
  assert.equal(e.ketQua!.buoc.at(-1)!.loai, "tamHop");
  assert.equal(cham("7h 7k", ["ba-nguyet"], "", { gom: [9, 1, 5] }).khi, DOI.khi * 4);
  assert.equal(cham("7h 7k", [], "", { gom: [9, 1, 5, 3, 7, 11] }).khi, DOI.khi * 4, "hai nhóm thì nhân hai lần");
  assert.equal(cham("7h 7k", [], "", { gom: undefined }).khi, DOI.khi, "ván lưu từ bản cũ vẫn chơi được");
  // Sang màn mới thì gom lại từ đầu
  let w = lam({ ...e.van, pha: "choi", tay: d.slice(0, 2).map((l) => l.id), diem: 1e9, conDanh: 1 }, { t: "danh", la: [d[0].id] }).van;
  for (const t of ["nhanThuong", "roiCho", "vaoMan"] as const) w = lam(w, { t }).van;
  assert.deepEqual(w.gom, []);
});

test("Giáp 4 không còn nhắc tới Tứ Hành Xung", () => {
  for (const f of ["lib/giap4/khach.ts", "lib/giap4/du-lieu.ts", "app/choi/giap-4/tro-choi.tsx"]) assert.doesNotMatch(readFileSync(f, "utf8"), /xung/i, f);
  assert.equal(cham("1h 3k 5m 7t 10o", ["thay-boi"]).khi, COMBO.docHanh.khi * 2);
  assert.equal(cham("1h 1k 5m 7t 10o", ["thay-boi"]).khi, DOI.khi);
});

test("khách tính từ trái sang phải, thứ tự đổi kết quả", () => {
  assert.equal(cham("1h 1k", ["cu-do", "loan-phuong"]).khi, (DOI.khi + 4) * 2);
  assert.equal(cham("1h 1k", ["loan-phuong", "cu-do"]).khi, DOI.khi * 2 + 4);
});

test("Lý Thông chép người bên phải, Hóa Thân chép người đầu chiếu, không lặp vô tận", () => {
  assert.equal(cham("1h 1k", ["ly-thong", "loan-phuong"]).khi, DOI.khi * 2 * 2);
  assert.equal(cham("1h 1k", ["loan-phuong", "hoa-than"]).khi, DOI.khi * 2 * 2);
  assert.equal(cham("1h 1k", ["hoa-than", "ly-thong", "hoa-than"]).khi, DOI.khi);
});

test("chép khách nuôi dần thì dùng chung số, không nuôi gấp đôi", () => {
  const { v, ids } = ban("1h 2h 3h 5k", ["ly-thong", "banh-chung"]);
  const k = chamDiem(v, ids.map((id) => laTheoId(v, id)));
  assert.equal(v.khach[1].tich, 10);
  assert.equal(k.luc, 5 + 10 + 10 + 10);
});

test("tính thêm lần: Cờ Lau, Khỉ Bắt Chước, hoa Lan", () => {
  assert.equal(cham("1h 1k", ["co-lau"]).luc, 10 + 30 + 10);
  assert.equal(cham("3h 9k 3m", ["khi-bat-chuoc"]).luc, 10 + 20 * 2);
  const { v, ids } = ban("1h 1k");
  laTheoId(v, ids[0]).hoa = "lan";
  assert.equal(chamThu(v, ids).luc, 10 + 30);
});

test("khách nhìn lá trên tay và khách đổi luật", () => {
  assert.equal(cham("1h 1k", ["meo-treo-cau"], "4h 4k 7m").khi, DOI.khi * 2.56);
  assert.equal(cham("1h 1k", ["trong-com", "meo-treo-cau"], "4h").khi, DOI.khi * 2.56);
  assert.equal(cham("1h 1k", ["to-tom"], "4h 7h").khi, DOI.khi * 3);
  assert.equal(cham("1h 1k", ["to-tom"], "4h 7k").khi, DOI.khi);
});

test("mọi tích xưa nhắc tới khách có thật, ngồi vừa chiếu, và được thưởng", () => {
  for (const t of DS_TICH) {
    for (const id of TICH[t].can) assert.ok(KHACH[id] && !KHACH[id].an, `${t}: ${id}`);
    assert.ok(tichCo(TICH[t].can.map((id) => ({ id }))).includes(t));
    const k = (() => { const { v, ids } = ban("1h 1k", TICH[t].can); return chamDiem(v, ids.map((id) => laTheoId(v, id))); })();
    assert.ok(k.buoc.some((b) => b.loai === "tich" && b.tich === t), t);
  }
});

test("từng khách chạy được qua đủ mọi lúc trong ván, trùng tên thì không có", () => {
  assert.equal(new Set(DS_KHACH.map((id) => KHACH[id].ten)).size, DS_KHACH.length);
  for (const id of DS_KHACH) {
    for (const danh of ["1h", "5h 5k", "3h 4h 5h 6h 7h", "9t 9m 2t 2k 8o"]) {
      const { v, ids } = ban(danh, [id, "cu-do"], "4k 11h 12t", { man: 2, gac: 6, diem: 0 });
      const k = lam(v, { t: "danh", la: ids });
      assert.equal(k.loi, undefined, id);
      assert.ok(Number.isFinite(k.ketQua!.diem) && k.ketQua!.diem > 0, `${id}: ${k.ketQua!.diem}`);
      const d = lam(v, { t: "doi", la: v.tay.slice(0, 1) });
      assert.equal(d.loi, undefined, id);
    }
    const { v, ids } = ban("5h 5k", [id, "cu-do"], "4k 11h 12t", { diem: 1e9 });
    let w = lam(v, { t: "danh", la: ids }).van;
    assert.equal(w.pha, "tongKet", id);
    w = lam(w, { t: "nhanThuong" }).van;
    assert.ok(Number.isFinite(w.loc), id);
    w = lam(lam(w, { t: "roiCho" }).van, { t: "vaoMan" }).van;
    assert.equal(w.pha, "choi", id);
    for (const k of w.khach) assert.ok(typeof (KHACH[k.id].dang?.(k, w) ?? "") === "string", id);
  }
});

test("khách không làm gì khi chấm điểm thì phải có tác dụng khác, không có thẻ rỗng", () => {
  // Những khách này có tác dụng viết ngay trong luật, không nằm trong móc.
  const trongLuat = ["thach-sanh", "trong-com", "coc-kien-troi", "but", "tho-nhuom", "cau-khi", "ba-cho-vay", "ba-ban-nuoc", "lo-to", "ly-thong", "hoa-than", "xoay-can-khon", "le-loi", "lieu-hanh"];
  for (const id of DS_KHACH) {
    const { ten, hang, mota, tam, tich0, dang, an, ...moc } = KHACH[id];
    assert.ok(Object.keys(moc).length > 0 || trongLuat.includes(id), id);
  }
});

test("khách có tác dụng nằm trong luật", () => {
  const { v, ids } = ban("5h 5k", ["coc-kien-troi"], "", { conDanh: 1, diem: VAN.moc[0] / 2 });
  const c = lam(v, { t: "danh", la: ids }).van;
  assert.equal(c.pha, "tongKet");
  assert.equal(c.khach.length, 0);
  const b = ban("5h 5k", ["but"], "", { diem: 1e6 });
  assert.equal(lam(b.v, { t: "danh", la: b.ids }).van.bo.filter((l) => l.hoa).length, 1);
  const g = ban("5h 5k", ["le-loi"], "", { man: 2, gac: 15 });
  assert.deepEqual(gocBo(g.v, "capDoi"), { luc: DOI.luc, khi: DOI.khi });
  const l = ban("5h 5k", ["cu-do", "lieu-hanh"], "", { man: 2, gac: 6, diem: 1e6 });
  assert.deepEqual(lam(l.v, { t: "danh", la: l.ids }).van.khach.map((k) => k.chat), [undefined, undefined, "via"]);
});

test("Cá Chép đủ 15 lá Thủy thì hóa rồng", () => {
  const { v, ids } = ban("1t 3t 5t 8t 10t", ["ca-chep"]);
  v.khach[0].tich = 10;
  assert.equal(lam(v, { t: "danh", la: ids }).van.khach[0].id, "ca-hoa-rong");
});

test("Khuôn Gỗ in thêm lá, Hoa Phượng cháy mất, bộ bài và tay luôn khớp nhau", () => {
  const a = ban("5h", ["khuon-go"], "4k", { lanThu: 0 });
  const n = a.v.bo.length;
  const s = lam(a.v, { t: "danh", la: a.ids }).van;
  assert.equal(s.bo.length, n + 1);
  assert.ok(s.tay.every((id) => laTheoId(s, id)));
  for (let hat = 0; hat < 30; hat++) {
    const { v, ids } = ban("5h 5k", [], "4k", { rng: hat });
    v.bo.find((l) => l.id === ids[0])!.hoa = "phuong";
    const w = lam(v, { t: "danh", la: ids }).van;
    assert.ok([...w.tay, ...w.phe, ...w.rut].every((id) => laTheoId(w, id)));
  }
});

test("người gác đêm", () => {
  const m = { man: 2 };
  assert.equal(cham("1h 1k", ["cu-do", "loan-phuong"], "", { ...m, gac: 3 }).khi, DOI.khi * 2, "Hổ khóa người đầu chiếu");
  assert.equal(cham("1h 1k", [], "", { ...m, gac: 5, hanhCam: "hoa" }).luc, DOI.luc + 10, "Rồng phong ấn màu Hỏa");
  assert.equal(cham("1h 1k", [], "", { ...m, gac: 10, lanThu: 0 }).diem, ((DOI.luc + 20) * DOI.khi) / 2, "Gà cho nửa điểm");
  const n = ban("1h 1k", [], "", { ...m, gac: 7 });
  assert.match(viSaoKhong(n.v, { t: "danh", la: n.ids })!, /đủ 5 lá/);
  assert.equal(viSaoKhong({ ...n.v, khach: [{ ma: 1, id: "le-loi", tich: 0, gia: 9 }] }, { t: "danh", la: n.ids }), undefined);
});

test("phép và hoa dùng ngay trên 8 lá, xong thì quay lại chợ", () => {
  const cho = () => {
    let { v } = ban("5h 5k", ["cu-do"], "", { diem: 1e6 });
    v = lam(lam(v, { t: "danh", la: v.tay }).van, { t: "nhanThuong" }).van;
    v.loc = 99;
    return v;
  };
  for (const id of DS_PHEP) {
    const v = cho();
    v.cho!.mon[0] = { ma: 9000, loai: "phep", id, gia: 3 };
    const r = lam(v, { t: "mua", ma: 9000 });
    assert.equal(r.loi, undefined, id);
    if (r.van.pha !== "phep") { assert.equal(r.van.pha, "cho", id); continue; }
    assert.equal(r.van.phep!.la.length, 8);
    const x = lam(r.van, { t: "lamPhep", la: r.van.phep!.la.slice(0, Math.min(r.van.phep!.chon, 3)) });
    assert.equal(x.loi, undefined, id);
    assert.equal(x.van.pha, "cho", id);
  }
  const v = cho();
  v.cho!.goi[0] = { ma: 9001, id: "hoa-lon", gia: 5 };
  let g = lam(v, { t: "muaGoi", ma: 9001 }).van;
  assert.equal(g.goi!.tay!.length, 8, "8 lá bày sẵn");
  assert.ok(lam(g, { t: "chonGoi", ma: g.goi!.mon[0].ma }).loi, "phải chọn lá trước");
  assert.ok(lam(g, { t: "chonGoi", ma: g.goi!.mon[0].ma, la: g.goi!.tay!.slice(0, 3) }).loi, "tối đa 2 lá");
  for (let i = 0; i < 2; i++) {
    const [hoa, la] = [g.goi!.mon[0], g.goi!.tay!.slice(i * 2, i * 2 + 2)];
    g = lam(g, { t: "chonGoi", ma: hoa.ma, la }).van;
    for (const id of la) assert.equal(g.bo.find((l) => l.id === id)!.hoa, hoa.id);
  }
  assert.equal(g.pha, "cho");
  assert.equal(g.bo.filter((l) => l.hoa).length, 4);
});

test("Gói Phép: đặt thẳng lên lá đã chọn, phép không cần lá thì dùng ngay", () => {
  let { v } = ban("5h 5k", ["cu-do"], "", { diem: 1e6 });
  v = lam(lam(v, { t: "danh", la: v.tay }).van, { t: "nhanThuong" }).van;
  v.loc = 99;
  v.cho!.goi[0] = { ma: 9001, id: "phep", gia: 4 };
  const mo = lam(v, { t: "muaGoi", ma: 9001 }).van;
  for (const id of DS_PHEP) {
    const g = structuredClone(mo);
    g.goi!.mon[0] = { ma: 9002, loai: "phep", id, gia: 0 };
    const can = PHEP[id].chon;
    const la = can ? g.goi!.tay!.slice(0, can) : undefined;
    const r = lam(g, { t: "chonGoi", ma: 9002, la });
    assert.equal(r.loi, undefined, id);
    assert.equal(r.van.pha, "cho", id);
    if (PHEP[id].hanh) for (const x of la!) assert.equal(r.van.bo.find((l) => l.id === x)!.hanh, PHEP[id].hanh);
  }
});

test("mỗi chặng một nạp âm, mua rồi thì ô để trống", () => {
  let { v } = ban("5h 5k", [], "", { diem: 1e6 });
  v = lam(lam(v, { t: "danh", la: v.tay }).van, { t: "nhanThuong" }).van;
  v.loc = 50;
  v = lam(v, { t: "muaNapAm" }).van;
  assert.equal(v.napAm.length, 1);
  v = lam(lam(v, { t: "roiCho" }).van, { t: "vaoMan" }).van;
  v.diem = 1e6;
  v = lam(lam(v, { t: "danh", la: v.tay.slice(0, 1) }).van, { t: "nhanThuong" }).van;
  assert.equal(v.cho!.napAm!.ban, true);
  for (const n of Object.values(NAP_AM)) assert.ok(!/undefined|NaN|ăn điểm/.test(n.mota), n.mota);
});

test("bán khách được nửa giá, Thằng Bờm lớn lên", () => {
  const { v } = ban("1h", ["thang-bom", "cu-do"]);
  const s = lam(v, { t: "banKhach", ma: 501 }).van;
  assert.equal(s.loc, 10 + giaBanLai(v.khach[1]));
  assert.equal(s.khach[0].tich, 4);
});

test("cùng hạt giống thì cùng ván, ván cũ không bị sửa", () => {
  const a = vanMoi(42);
  const chup = JSON.stringify(a);
  const b = lam(a, { t: "vaoMan" }).van;
  assert.equal(JSON.stringify(a), chup);
  assert.equal(JSON.stringify(lam(vanMoi(42), { t: "vaoMan" }).van), JSON.stringify(b));
});

test("máy chơi trọn ván với cả 8 bộ bài mà không kẹt", () => {
  for (const b of DS_BO_BAI) {
    const v = choiHet(77, b, 5);
    assert.ok(["thua", "thang"].includes(v.pha));
    assert.ok(mocHienTai(v) > 0);
  }
});

test("thắng rồi đi tiếp được sang chặng 9", () => {
  const { v, ids } = ban("5h 5k", [], "", { chang: 7, man: 2, gac: 13, diem: 1e9 });
  let w = lam(v, { t: "danh", la: ids }).van;
  assert.equal(w.pha, "thang");
  w = lam(lam(lam(w, { t: "choiTiep" }).van, { t: "nhanThuong" }).van, { t: "roiCho" }).van;
  assert.equal(w.chang, 8);
  assert.ok(mocHienTai(w) > 80000);
});

test("khách và phép nào chưa có tranh thì có hình mượn, và có prompt để vẽ", () => {
  const prompt = readFileSync("tranh/PROMPT-GIAP-4.md", "utf8");
  for (const [id, x] of [...Object.entries(KHACH), ...Object.entries(PHEP)]) {
    if (existsSync(`public/tranh/chuc-nang/${id}.png`)) continue;
    assert.ok(x.tam && ["webp", "png"].some((d) => existsSync(`public/${x.tam!.startsWith("con/") ? "" : "tranh/"}${x.tam}.${d}`)), `${id}: ${x.tam}`);
    assert.ok(prompt.includes(`giap-4/${id}.webp`), id);
  }
});

test("ký hiệu hợp nằm trên lá còn thiếu, đủ cặp thì chuyển sang lá đang chọn", () => {
  // Tí, Sửu, Sửu, Tí, Thìn, Thân
  const tay = [1, 2, 2, 1, 5, 9].map((so, id) => ({ id, so }));
  const xem = (chon: number[], an = chon, gom: number[] = []) =>
    Object.fromEntries([...dauHop(tay, chon, new Set(an), gom)].map(([id, ds]) => [id, ds.map((d) => d.loai + (d.mo ? "-mo" : "")).join(" ")]));
  assert.deepEqual(xem([]), {});
  assert.deepEqual(xem([0]), { 1: "nhi", 2: "nhi", 4: "tam", 5: "tam" });
  // Đủ Tí Sửu thì mọi lá còn lại tắt, kể cả tam giác. Lá đang chọn hiện ký hiệu, mờ khi chưa cùng được tính.
  assert.deepEqual(xem([0, 1], [1]), { 0: "nhi-mo", 1: "nhi-mo" });
  assert.deepEqual(xem([0, 1, 2, 3]), { 0: "nhi", 1: "nhi", 2: "nhi", 3: "nhi" });
  // Chọn đủ 5 lá mà không khớp gì thì cũng không nhắc lá thứ sáu.
  const sau = [1, 1, 1, 1, 1, 2].map((so, id) => ({ id, so }));
  assert.equal(dauHop(sau, [0, 1, 2, 3, 4], new Set()).size, 0);
  // Con đã gom từ lần đánh trước cũng kể vào Tam Hợp; nhóm đã đủ thì thôi nhắc.
  assert.deepEqual(xem([0], [0], [5]), { 1: "nhi", 2: "nhi", 5: "tam" });
  assert.deepEqual(xem([0, 5], [0, 5], [5]), { 0: "tam", 5: "tam" });
  assert.deepEqual(xem([0], [0], [1, 5, 9]), { 1: "nhi", 2: "nhi" });
});
