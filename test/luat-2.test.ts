import test from "node:test";
import assert from "node:assert/strict";
import type { ChucNangId, Hanh, HoaId } from "../lib/giap/du-lieu.ts";
import { DS_NAP_AM, SO, dauCua } from "../lib/giap2/du-lieu.ts";
import { goiYDoan, laTheoId, lam, mocHienTai, themLa, vanMoi, viSaoKhong, xemDiem, xetDoan, type La, type Van } from "../lib/giap2/van-choi.ts";
import { choiHet } from "./may-choi-2.ts";

/** Ván đang chơi với đúng các lá cho trước trên tay. */
function tay(ds: [number, Hanh, HoaId?][], khach: ChucNangId[] = [], boss: number[] = []): Van {
  const v = lam(vanMoi(7), { t: "vaoMan" }).van;
  const la: La[] = ds.map(([so, hanh, hoa], i) => ({ id: 900 + i, so, hanh, hoa, cong: 0 }));
  v.bo.push(...la);
  v.tay = la.map((l) => l.id);
  v.khach = khach.map((id, i) => ({ ma: 500 + i, id, tich: 0, gia: 4 }));
  v.lanThu = 1;
  if (boss.length) {
    v.man = 2;
    v.bossVan[0] = boss;
  }
  return v;
}
const id = (...i: number[]) => i.map((x) => 900 + x);
const VONG: [number, Hanh][] = [[1, "moc"], [3, "hoa"], [4, "tho"], [5, "kim"], [6, "thuy"]];

test("lá sau phải là hành lá trước sinh ra, hết Thủy quay lại Mộc", () => {
  const v = tay([...VONG, [7, "moc"]]);
  assert.equal(xetDoan(v, id(0, 1, 2, 3, 4)).loi, undefined);
  assert.equal(xetDoan(v, id(4, 5)).loi, undefined);
  assert.ok(xetDoan(v, id(1, 0)).loi);
  assert.ok(viSaoKhong(v, { t: "danh", la: id(0, 2) }));
  assert.ok(viSaoKhong(v, { t: "danh", la: id(0, 1, 2, 3, 4, 5) }), "tối đa 5 lá");
  assert.deepEqual(themLa(v, id(1), 900), id(0, 1), "không nối được vào cuối thì đứng lên đầu");
  assert.equal(themLa(v, id(1), 903), undefined);
  assert.equal(goiYDoan(v, []).length, 5);
});

test("điểm: Lực × số lá cả đoàn, trọn vòng nhân đôi, đôi bạn thêm Lực", () => {
  const v = tay(VONG);
  const d = (...i: number[]) => { const k = xemDiem(v, id(...i)); return [k.luc, k.khi, k.diem]; };
  assert.deepEqual(d(0), [30, 1, 30]);
  assert.deepEqual(d(0, 1, 2), [50, 3, 150]);
  assert.deepEqual(d(0, 1, 2, 3, 4), [70, 10, 700]);
  assert.equal(xemDiem(tay([[1, "moc"], [2, "hoa"]]), id(0, 1)).luc, 60, "Chuột và Trâu là đôi bạn");
  assert.equal(xemDiem(tay([[1, "moc"], [1, "hoa"]]), id(0, 1)).doi, 1, "cùng con cũng cùng dấu");
});

test("ví dụ trong Cách chơi được đúng 1.800 điểm, nối tiếp thì đoàn dài thêm, đứt thì đếm lại", () => {
  const v = tay([[1, "moc"], [2, "hoa"], [4, "tho"], [5, "kim"], [6, "thuy"], [7, "hoa"]]);
  v.bo.push({ id: 800, so: 9, hanh: "thuy", cong: 0 });
  v.doan = { dai: 5, la: [800] };
  assert.equal(xemDiem(v, id(0, 1, 2, 3, 4)).diem, 1800);
  assert.deepEqual([xemDiem(v, id(5)).noi, xemDiem(v, id(5)).dai], [false, 1]);
  v.khach = [{ ma: 1, id: "chu-cuoi", tich: 0, gia: 4 }];
  assert.equal(xemDiem(v, id(5)).dai, 3, "Chú Cuội giữ một nửa");
});

test("Hoa Cúc, Hóa Thân và Xoay Càn Khôn nới luật nối", () => {
  assert.equal(xetDoan(tay([[1, "moc"], [3, "moc", "cuc"], [4, "kim"]]), id(0, 1, 2)).loi, undefined);
  assert.equal(xetDoan(tay([[1, "moc"], [5, "kim"]], ["hoa-than"]), id(0, 1)).loi, undefined);
  const xoay = tay([[1, "moc"], [3, "moc"], [4, "moc"]], ["xoay-can-khon"]);
  assert.equal(xetDoan(xoay, id(0, 1)).loi, undefined);
  assert.ok(xetDoan(xoay, id(0, 1, 2)).loi, "mỗi lượt chỉ một chỗ");
  assert.equal(xemDiem(tay([[1, "moc", "lan"]]), id(0)).dai, 2, "Hoa Lan tính hai lá");
});

test("lá chức năng cộng trước, trọn vòng nhân sau cùng", () => {
  assert.equal(xemDiem(tay(VONG, ["tien-tri"]), id(0, 1, 2, 3, 4)).khi, (5 + 2) * 2);
  assert.equal(xemDiem(tay(VONG, ["rong-tien"]), id(0, 1, 2, 3, 4)).khi, 15);
  assert.equal(xemDiem(tay([[1, "moc"], [2, "hoa"]], ["dam-cuoi-chuot", "ly-thong"]), id(0, 1)).khi, 2 + 4 + 4);
});

test("boss: có lá cùng dấu thì được tha", () => {
  assert.ok(xetDoan(tay(VONG, [], [2]), id(1, 2, 3, 4)).loi === undefined);
  assert.ok(xetDoan(tay([[3, "moc"], ...VONG.slice(1)], [], [2]), id(0, 1, 2, 3, 4)).loi, "Sửu: tối đa 4 lá");
  assert.equal(xetDoan(tay(VONG, [], [2]), id(0, 1, 2, 3, 4)).loi, undefined, "có Chuột nên được tha");
  assert.equal(xemDiem(tay([[1, "moc"]], [], [7]), id(0)).diem, 15);
  assert.equal(dauCua(2), 1);
});

test("mở gói hoa bày 8 lá trong bộ và gắn ngay", () => {
  let v = vanMoi(3);
  Object.assign(v, { pha: "cho", loc: 50, cho: { mon: [], goi: [{ ma: 990, id: "goi-hoa", gia: 4 }], doiHang: 0, daMua: false } });
  v = lam(v, { t: "muaGoi", ma: 990 }).van;
  assert.deepEqual([v.goi!.hoa.length, v.goi!.la.length], [3, 8]);
  const [hoa, la] = [v.goi!.hoa[1], v.goi!.la[4]];
  assert.ok(viSaoKhong(v, { t: "ganHoa", hoa, la: -1 }));
  v = lam(v, { t: "ganHoa", hoa, la }).van;
  assert.equal(laTheoId(v, la).hoa, hoa);
  assert.equal(v.pha, "cho");
});

test("mỗi chặng một nạp âm, mua rồi thì chỗ đó trống tới chặng sau", () => {
  let v = lam(vanMoi(4), { t: "vaoMan" }).van;
  const qua = () => {
    if (v.pha === "chonMan") v = lam(v, { t: "vaoMan" }).van;
    v.diem = mocHienTai(v);
    v = lam(lam(v, { t: "danh", la: [v.tay[0]] }).van, { t: "nhanThuong" }).van;
  };
  qua();
  v.loc = 50;
  v = lam(v, { t: "muaNapAm" }).van;
  assert.equal(v.napAm.length, 1);
  v = lam(v, { t: "doiHang" }).van;
  assert.ok(v.cho!.napAm!.ban);
  for (let i = 0; i < 2; i++) {
    v = lam(v, { t: "roiCho" }).van;
    qua();
    assert.ok(viSaoKhong(v, { t: "muaNapAm" }), "cùng chặng thì vẫn trống");
  }
  v = lam(v, { t: "roiCho" }).van;
  qua();
  assert.equal(v.cho!.napAm!.ban, undefined);
  assert.equal(DS_NAP_AM.length, 30);
});

test("máy chơi nhiều ván không gặp lỗi, số lá luôn khớp, lưu được thành JSON", () => {
  for (let h = 1; h <= 4; h++) {
    const c = choiHet(h * 77, (_, __, s) => {
      if (s.pha === "choi") assert.equal(new Set([...s.tay, ...s.rut, ...s.phe]).size, s.bo.length);
      assert.ok(s.loc >= 0 && Number.isFinite(s.diem) && s.khach.length <= SO.choChieu);
    });
    assert.ok(c.pha === "thua" || c.pha === "thang");
    assert.deepEqual(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(structuredClone(c))));
  }
});
