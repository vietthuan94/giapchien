import assert from "node:assert/strict";
import { test } from "node:test";
import { ghiSo, SO_TRONG } from "../app/choi/giap-6/so-hoi.ts";
import { CHO_THEO_MUA, DOAN_BE_NHO, DS_LUAT, SO, SO_TAI, TAI, type LuatId, type Mau } from "../lib/giap6/du-lieu.ts";
import { DS_KHACH, KHACH, SO_MO_SAN, THU_TU_MO, type KhachId } from "../lib/giap6/khach.ts";
import { lam, laTheoId, mocThang, soDat, soQuat, soTay, vanMoi, type HanhDong, type Van } from "../lib/giap6/van-choi.ts";
import { choiVan } from "./may-choi-6.ts";

const lamDuoc = (v: Van, h: HanhDong) => {
  const r = lam(v, h);
  assert.equal(r.loi, undefined, `${h.t}: ${r.loi}`);
  return r;
};
const moiKhach = (v: Van, ...ids: KhachId[]) => v.khach.push(...ids.map((id, i) => ({ ma: 900 + i, id, tich: KHACH[id].tich0 ?? 0, gia: 4 })));
/** Tuổi Hợi, để các con thử ở dưới không được cộng thêm. */
const vaoHoi = (sua?: (v: Van) => void) => {
  const v = vanMoi(5, 12);
  sua?.(v);
  return lamDuoc(v, { t: "vaoHoi" }).van;
};
const hoiLon = (luat: LuatId, sua?: (v: Van) => void) =>
  vaoHoi((v) => { v.thang = 2; v.luat = [luat, "gio", "mua", "voi"]; if (luat === "phai") v.mauPhai = "hoa"; sua?.(v); });
type Con = [number, Mau?];
const MAU5: Mau[] = ["hoa", "thuy", "kim", "moc", "tho"];
/** Cho các con này đi lần lượt. Không ghi màu thì mỗi con một màu khác con trước. */
const diHet = (v0: Van, ...ds: (Con | number)[]) => {
  let v = v0;
  ds.forEach((c, i) => {
    const [so, mau = MAU5[i % 5]] = typeof c === "number" ? [c] : c;
    v = structuredClone(v);
    const id = v.bo.find((l) => l.so === so && l.mau === mau && !v.doan.includes(l.id))!.id;
    v.xap = v.xap.filter((x) => x !== id);
    if (!v.tay.includes(id)) v.tay[0] = id;
    v = lamDuoc(v, { t: "di", la: id }).van;
  });
  return v;
};
const diem = (v: Van, ...ds: (Con | number)[]) => lamDuoc(diHet(v, ...ds), { t: "veDich" }).ket!.diem;
const diSau = (v0: Van, truoc: number, sau: number) => {
  const v = structuredClone(v0);
  v.doan = [v.bo.find((l) => l.so === truoc)!.id];
  const la = v.bo.filter((l) => l.so === sau).at(-1)!.id;
  v.tay = [la];
  return !lam(v, { t: "di", la }).loi;
};

test("con sau phải đứng sau con trước, nhảy cóc được", () => {
  const v = vaoHoi();
  assert.ok(diSau(v, 1, 2));
  assert.ok(diSau(v, 1, 9));
  assert.ok(!diSau(v, 7, 4));
  assert.ok(!diSau(v, 7, 7));
  assert.ok(!diSau(v, 12, 1));
  assert.match(lam({ ...v, doan: [v.bo.find((l) => l.so === 7)!.id], tay: [v.bo.find((l) => l.so === 4)!.id] }, { t: "di", la: v.bo.find((l) => l.so === 4)!.id }).loi!, /Mão không đi sau Ngọ/);
});

test("con thứ mấy cho bấy nhiêu Khí, cùng màu với con trước thì thêm", () => {
  assert.equal(diem(vaoHoi(), 7), 10 * 1);
  assert.equal(diem(vaoHoi(), 7, 8, 10), 30 * 6);
  assert.equal(diem(vaoHoi(), [7, "hoa"], [8, "hoa"], [10, "thuy"]), 30 * (6 + SO.khiMau));
});

test("mỗi con giáp có một tài, làm đúng như chữ trên lá", () => {
  const v = vaoHoi();
  assert.equal(Object.keys(TAI).length, 12);
  assert.equal(diem(v, 1), 10 * (1 + SO_TAI.ti));
  assert.equal(diem(v, 2), (10 + SO_TAI.suu) * 1);
  assert.equal(diem(v, 3), (10 + SO_TAI.dan) * 1);
  assert.equal(diem(v, 7, 8), 20 * 3);
  assert.equal(diem(v, 1, 3, 4), 30 * (6 + SO_TAI.ti + SO_TAI.mao));
  assert.equal(diem(v, 4), 10);
  assert.ok(diSau(v, 10, 5), "Thìn bay");
  assert.equal(diem(v, [6, "hoa"], [7, "kim"]), 20 * (3 + SO.khiMau));
  assert.equal(diHet(v, 7).conDat, v.conDat, "Ngọ không tốn lượt");
  assert.ok(diSau(v, 8, 8), "Mùi đi đàn");
  assert.equal(diem(v, 8, 9), 30 * (1 + 2 + 1), "Thân nhại con trước");
  assert.equal(diHet(v, 10).tay.length, SO.tay + SO_TAI.dau);
  assert.equal(diHet(v, 11).conQuat, v.conQuat + 1);
  assert.equal(diHet(v, 12).loc, v.loc + SO_TAI.hoi);
});

test("tuổi của người chơi và phần cúng làm con đó mạnh thêm", () => {
  assert.equal(diem(vaoHoi((v) => { v.tuoi = 7; }), 7), (10 + SO.capLuc) * (1 + SO.capKhi));
  assert.equal(diem(vaoHoi((v) => { v.tuoi = 7; v.cap[7] = 1; }), 7), (10 + 2 * SO.capLuc) * (1 + 2 * SO.capKhi));
});

test("nhân vật bẻ luật thứ tự", () => {
  const co = (id: KhachId) => vaoHoi((v) => moiKhach(v, id));
  assert.ok(diSau(co("cau-khi"), 7, 6) && !diSau(co("cau-khi"), 7, 4));
  assert.ok(diSau(co("doi-dua"), 7, 7));
  assert.ok(diSau(co("khi-bat-chuoc"), 11, 9));
  assert.ok(diSau(co("dam-cuoi-chuot"), 8, 1));
  assert.ok(diSau(co("xoay-can-khon"), 12, 1) && !diSau(co("xoay-can-khon"), 9, 1) && !diSau(co("xoay-can-khon"), 12, 4));
  assert.ok(diSau(co("tru-troi"), 9, 2));
  assert.equal(diem(co("tho-nhuom"), [7, "hoa"], [8, "tho"]), 20 * (3 + SO.khiMau));
});

test("về đích thì đoàn rời sông, mở đoàn mới từ con nào cũng được", () => {
  const v = diHet(vaoHoi(), 10);
  const r = lamDuoc(v, { t: "veDich" });
  assert.deepEqual(r.van.doan, []);
  assert.equal(r.van.soDoan, 1);
  assert.equal(r.van.pha, "choi");
  assert.equal(diHet(r.van, 2).doan.length, 1);
  assert.ok(lam(r.van, { t: "veDich" }).loi);
});

test("hết lượt thì đoàn tự về đích, còn Ngọ đi được thì chờ", () => {
  const v = vaoHoi();
  v.conDat = 1;
  v.tay = [4, 2, 2, 3].map((so, i) => v.bo.filter((l) => l.so === so)[i].id);
  const r = lam(v, { t: "di", la: v.tay[0] });
  assert.equal(r.van.pha, "thua");
  assert.equal(r.ket!.doan.length, 1);
  v.tay[1] = v.bo.find((l) => l.so === 7)!.id;
  const cho = lamDuoc(v, { t: "di", la: v.tay[0] });
  assert.equal(cho.ket, undefined);
  assert.equal(lamDuoc(cho.van, { t: "di", la: v.tay[1] }).ket!.doan.length, 2);
});

test("một đoàn vượt cả mốc thì qua hội và nổ pháo", () => {
  const v = vaoHoi((x) => moiKhach(x, "hung-vuong", "hung-vuong"));
  const r = lamDuoc(diHet(v, 1, 2, 3, 4, 7), { t: "veDich" });
  assert.ok(r.ket!.phao && r.ket!.diem >= mocThang(v));
  assert.equal(r.van.pha, "tongKet");
  assert.equal(r.van.ketHoi!.phao, SO.thuongPhao);
});

test("quạt đổi đúng lá đã chọn, không tốn lượt đi", () => {
  const v = vaoHoi();
  const bo = v.tay.slice(0, 2);
  const s = lamDuoc(v, { t: "quat", la: bo }).van;
  assert.equal(s.tay.length, SO.tay);
  assert.ok(bo.every((id) => !s.tay.includes(id)));
  assert.equal(s.conDat, v.conDat);
  assert.equal(s.conQuat, SO.quat - 1);
});

test("trở ngại của hội lớn có tác dụng, Gươm Thuận Thiên bỏ qua hết", () => {
  assert.equal(DS_LUAT.length, 9);
  assert.equal(soQuat(hoiLon("gio")), 0);
  assert.equal(soDat(hoiLon("voi")), SO.dat - 2);
  assert.equal(soTay(hoiLon("chat")), SO.tay - 1);
  assert.equal(diem(hoiLon("trong"), 7, 8), 30);
  assert.equal(diem(hoiLon("phai"), [7, "hoa"], [8, "kim"]), 10 * 2);
  assert.equal(diem(hoiLon("mua"), [7, "hoa"], [8, "hoa"]), 20 * 3);
  assert.equal(diem(hoiLon("met"), 1), 10);
  assert.ok(!diSau(hoiLon("met"), 10, 5));
  const be = diHet(hoiLon("cau"), 1, 2, 3, 4, 8, 9);
  assert.equal(be.doan.length, 0, `bè chỉ chở ${DOAN_BE_NHO} con`);
  assert.equal(soQuat(hoiLon("gio", (v) => moiKhach(v, "le-loi"))), SO.quat);
});

test("danh sách mở dần có đủ mọi nhân vật, chữ trên thẻ ngắn", () => {
  assert.deepEqual([...THU_TU_MO].sort(), [...DS_KHACH].sort());
  assert.ok(THU_TU_MO.slice(0, SO_MO_SAN).filter((id) => KHACH[id].hang === "thuong").length >= 15);
  for (const id of DS_KHACH) {
    assert.ok(KHACH[id].ten && KHACH[id].mota, id);
    assert.ok(KHACH[id].mota.length <= 70, `${id}: ${KHACH[id].mota}`);
  }
});

test("ba tháng đầu mỗi lần bày chợ chỉ có một nhân vật", () => {
  assert.deepEqual(CHO_THEO_MUA[0].them, [0, 0]);
  for (let hat = 1; hat <= 40; hat++) {
    const v = vanMoi(hat, 1, THU_TU_MO.slice(0, SO_MO_SAN));
    v.pha = "tongKet";
    v.ketHoi = { thuong: 3, du: 0, lai: 0, khach: 0, phao: 0, cocCuu: false };
    const cho = lamDuoc(v, { t: "nhanThuong" }).van.cho!;
    assert.equal(cho.mon.filter((m) => m.loai === "khach").length, 1);
    assert.equal(cho.mon.length, 3);
  }
});

test("chơi xong một ván là mở thêm người, càng xa càng nhiều", () => {
  const v = vaoHoi();
  v.thongKe.soHoi = 4;
  const so = ghiSo(SO_TRONG, v, { ...v, pha: "thua" });
  assert.equal(so.mo, SO_MO_SAN + 3);
  assert.deepEqual(so.vuaMo, THU_TU_MO.slice(SO_MO_SAN, SO_MO_SAN + 3));
});

test("cùng một hạt thì ra cùng một ván, mốc tăng dần qua cả năm sau", () => {
  assert.deepEqual(vaoHoi(), vaoHoi());
  const v = vanMoi(1, 1);
  const moc = [0, 1].flatMap((nam) => SO.moc.map((_, t) => mocThang({ ...v, nam }, t)));
  assert.ok(moc.slice(1, 12).every((m, i) => m > moc[i]));
  assert.ok(moc.slice(13).every((m, i) => m > moc[i + 12]));
});

test("máy chơi hết ván không lỗi, tay, đoàn và chồng bài không bao giờ trùng lá", () => {
  for (const may of ["bua", "moi", "kha"] as const)
    for (let hat = 1; hat <= (may === "kha" ? 3 : 30); hat++) {
      const v = choiVan(hat, may, undefined, (_, h, sau) => {
        const ds = [...sau.tay, ...sau.doan, ...(sau.pha === "choi" ? sau.xap : [])];
        assert.equal(new Set(ds).size, ds.length, `hạt ${hat}, ${h.t}`);
        assert.ok(sau.pha !== "choi" || sau.tay.length > 0, `hạt ${hat}, hết bài trên tay`);
        assert.ok(Number.isFinite(sau.diem) && sau.loc >= 0 && sau.khach.length <= SO.choChieu, `hạt ${hat}, ${h.t}`);
      });
      assert.ok(v.pha === "thua" || v.pha === "thang");
    }
});

test("nhân vật nào cũng chơi được, kể cả khi ngồi cạnh Lý Thông", () => {
  for (const id of DS_KHACH) {
    const v = diHet(vaoHoi((x) => moiKhach(x, "ly-thong", id)), 1, 2, 3);
    const r = lamDuoc(v, { t: "veDich" });
    assert.ok(Number.isFinite(r.ket!.diem) && r.ket!.diem > 0, id);
    assert.equal(laTheoId(r.van, v.doan[0]).so, 1);
  }
});
