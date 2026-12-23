import assert from "node:assert/strict";
import { test } from "node:test";
import { ghiSo, SO_TRONG } from "../app/choi/giap-5/so-hoi.ts";
import { CHO_THEO_MUA, DS_LUAT, SO, type LuatId, type Mau } from "../lib/giap5/du-lieu.ts";
import { DS_KHACH, KHACH, SO_MO_SAN, THU_TU_MO, type KhachId } from "../lib/giap5/khach.ts";
import { gheHong, kieuHang, lam, mocThang, soDat, soQuat, soTay, vanMoi, type HanhDong, type La, type Van } from "../lib/giap5/van-choi.ts";
import { choiVan } from "./may-choi-5.ts";

const lamDuoc = (v: Van, h: HanhDong) => {
  const r = lam(v, h);
  assert.equal(r.loi, undefined, `${h.t}: ${r.loi}`);
  return r;
};
const moiKhach = (v: Van, ...ids: KhachId[]) => v.khach.push(...ids.map((id, i) => ({ ma: 900 + i, id, tich: KHACH[id].tich0 ?? 0, gia: 4 })));
const vaoHoi = (sua?: (v: Van) => void) => {
  const v = vanMoi(5);
  sua?.(v);
  return lamDuoc(v, { t: "vaoHoi" }).van;
};
/** Vào hội lớn đầu tiên với đúng trở ngại này. */
const hoiLon = (luat: LuatId, sua?: (v: Van) => void) =>
  vaoHoi((v) => { v.thang = 2; v.luat = [luat, "gio", "mua", "voi"]; if (luat === "ghe") v.gheGay = [1, 2]; if (luat === "phai") v.mauPhai = "hoa"; sua?.(v); });
type Con = [number, Mau];
const idCua = (v: Van, [so, mau]: Con) => v.bo.find((l) => l.so === so && l.mau === mau)!.id;
/** Xếp sẵn vài con trên sân, rồi đặt con cuối. Con cuối được đưa vào tay trước. */
const datThu = (v: Van, san: Record<number, Con>, con: Con, ghe: number) => {
  const s = structuredClone(v);
  s.ghe = Object.fromEntries(Object.entries(san).map(([g, c]) => [g, idCua(s, c)]));
  const id = idCua(s, con);
  if (!s.tay.includes(id)) s.tay[0] = id;
  return lamDuoc(s, { t: "dat", la: id, ghe });
};
const la = (...ds: Con[]): La[] => ds.map(([so, mau], i) => ({ id: i, so, mau, cong: 0 }));
const kieu = (ds: Con[], ...ids: KhachId[]) => kieuHang(vaoHoi((v) => moiKhach(v, ...ids)), la(...ds));

test("ba kiểu hàng, đứng lộn xộn cũng được, sau Hợi tới Tí", () => {
  assert.deepEqual(kieu([[1, "hoa"], [5, "hoa"], [9, "hoa"]]), ["mau"]);
  assert.deepEqual(kieu([[4, "hoa"], [2, "kim"], [3, "moc"]]), ["lien"]);
  assert.deepEqual(kieu([[1, "hoa"], [11, "kim"], [12, "moc"]]), ["lien"]);
  assert.deepEqual(kieu([[7, "hoa"], [7, "kim"], [7, "moc"]]), ["con"]);
  assert.deepEqual(kieu([[1, "hoa"], [2, "hoa"], [3, "hoa"], [4, "hoa"]]), ["mau", "lien"]);
  assert.deepEqual(kieu([[1, "hoa"], [2, "kim"], [4, "moc"]]), []);
  assert.deepEqual(kieu([[1, "hoa"], [1, "kim"], [2, "moc"]]), []);
});

test("nhân vật đổi luật nhận hàng", () => {
  assert.deepEqual(kieu([[1, "hoa"], [5, "tho"], [9, "hoa"]], "tho-nhuom"), ["mau"]);
  assert.deepEqual(kieu([[1, "hoa"], [3, "kim"], [5, "moc"]], "cau-khi"), ["lien"]);
  assert.deepEqual(kieu([[7, "hoa"], [9, "kim"], [7, "moc"]], "khi-bat-chuoc"), ["con"]);
  assert.deepEqual(kieu([[1, "hoa"], [5, "kim"], [9, "hoa"]], "hoa-than"), ["mau"]);
  assert.deepEqual(kieu([[1, "hoa"], [6, "hoa"], [9, "hoa"], [3, "kim"]], "khong-lo"), ["mau"]);
});

test("hàng đúng kiểu ăn điểm rồi rời sân, hàng sai kiểu ở lại", () => {
  const v = vaoHoi();
  const an = datThu(v, { 1: [1, "hoa"], 5: [5, "hoa"], 12: [2, "kim"] }, [9, "hoa"], 9);
  assert.equal(an.ket!.diem, 30 * 3);
  assert.deepEqual(Object.keys(an.van.ghe), ["12"]);
  assert.equal(an.van.conDat, SO.dat - 1);
  assert.equal(an.van.tay.length, SO.tay);
  const sai = datThu(v, { 1: [1, "hoa"], 5: [5, "kim"] }, [9, "hoa"], 9);
  assert.equal(sai.ket!.diem, 0);
  assert.deepEqual(Object.keys(sai.van.ghe), ["1", "5", "9"]);
});

test("ăn hai hàng một lần thì cộng Lực và Khí trước rồi mới nhân", () => {
  // Cột 1 và hàng ngang đầu cùng Đỏ, chung ghế 1: 7 con được tính, 3 + 7 Khí.
  const r = datThu(vaoHoi(), { 5: [3, "hoa"], 9: [6, "hoa"], 2: [8, "hoa"], 3: [10, "hoa"], 4: [12, "hoa"] }, [1, "hoa"], 1);
  assert.equal(r.ket!.hang.length, 2);
  assert.equal(r.ket!.diem, 70 * 10);
  assert.equal(r.ket!.phao, true);
  assert.equal(r.van.pha, "tongKet");
  assert.equal(r.van.ketHoi!.phao, SO.thuongPhao);
  assert.deepEqual(r.van.ghe, {});
});

test("hàng trúng hai kiểu thì cộng Khí rồi nhân đôi, cấp cỗ cộng thêm", () => {
  assert.equal(datThu(vaoHoi(), { 1: [1, "hoa"], 5: [2, "hoa"] }, [3, "hoa"], 9).ket!.diem, 30 * 12);
  assert.equal(datThu(vaoHoi((v) => { v.cap.mau = 2; }), { 1: [1, "hoa"], 5: [5, "hoa"] }, [9, "hoa"], 9).ket!.diem, (30 + 20) * (3 + 4));
});

test("đặt đè thì con mới thay con cũ, quạt đổi đúng lá đã chọn", () => {
  const v = vaoHoi();
  const [a, b] = v.tay;
  const v1 = lamDuoc(v, { t: "dat", la: a, ghe: 6 }).van;
  const v2 = lamDuoc(v1, { t: "dat", la: b, ghe: 6 }).van;
  assert.deepEqual(v2.ghe, { 6: b });
  assert.equal(v2.conDat, SO.dat - 2);
  const bo = v2.tay.slice(0, 2);
  const v3 = lamDuoc(v2, { t: "quat", la: bo }).van;
  assert.equal(v3.tay.length, SO.tay);
  assert.ok(bo.every((id) => !v3.tay.includes(id)));
  assert.equal(v3.conDat, v2.conDat);
  assert.equal(v3.conQuat, SO.quat - 1);
  assert.ok(lam(v3, { t: "dat", la: a, ghe: 1 }).loi);
});

test("hết lượt mà thiếu điểm là thua", () => {
  const v = vaoHoi();
  v.conDat = 1;
  assert.equal(lamDuoc(v, { t: "dat", la: v.tay[0], ghe: 1 }).van.pha, "thua");
});

test("trở ngại của hội lớn có tác dụng, Gươm Thuận Thiên bỏ qua hết", () => {
  assert.equal(soQuat(hoiLon("gio")), 0);
  assert.equal(soDat(hoiLon("voi")), SO.dat - 2);
  assert.equal(soTay(hoiLon("chat")), SO.tay - 1);
  assert.deepEqual(gheHong(hoiLon("ghe")), [1, 2]);
  assert.ok(lam(hoiLon("ghe"), { t: "dat", la: hoiLon("ghe").tay[0], ghe: 1 }).loi);
  const cot: Record<number, Con> = { 1: [1, "hoa"], 5: [5, "hoa"] };
  assert.equal(datThu(hoiLon("trong"), cot, [9, "hoa"], 9).ket!.diem, 45);
  assert.equal(datThu(hoiLon("phai"), cot, [9, "hoa"], 9).ket!.diem, 0);
  assert.equal(datThu(hoiLon("co", (v) => { v.cap.mau = 3; }), cot, [9, "hoa"], 9).ket!.diem, 90);
  assert.equal(datThu(hoiLon("mua"), { 1: [1, "hoa"], 6: [5, "hoa"] }, [9, "hoa"], 11).ket!.hang.length, 0);
  assert.equal(soQuat(hoiLon("gio", (v) => moiKhach(v, "le-loi"))), SO.quat);
  assert.equal(DS_LUAT.length, 9);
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
    const v = vanMoi(hat, THU_TU_MO.slice(0, SO_MO_SAN));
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
  const v = vanMoi(1);
  const moc = [0, 1].flatMap((nam) => SO.moc.map((_, t) => mocThang({ ...v, nam }, t)));
  assert.ok(moc.slice(1, 12).every((m, i) => m > moc[i]));
  assert.ok(moc.slice(13).every((m, i) => m > moc[i + 12]));
});

test("máy chơi hết ván không lỗi, sân, tay và chồng bài không bao giờ trùng lá", () => {
  for (const may of ["bua", "moi", "kha"] as const)
    for (let hat = 1; hat <= (may === "kha" ? 3 : 12); hat++) {
      const v = choiVan(hat, may, undefined, (_, h, sau) => {
        const ds = [...sau.tay, ...Object.values(sau.ghe), ...(sau.pha === "choi" ? sau.xap : [])];
        assert.equal(new Set(ds).size, ds.length, `hạt ${hat}, ${h.t}`);
        assert.ok(Number.isFinite(sau.diem) && sau.loc >= 0 && sau.khach.length <= SO.choChieu, `hạt ${hat}, ${h.t}`);
      });
      assert.ok(v.pha === "thua" || v.pha === "thang");
    }
});

test("nhân vật nào cũng chơi được, kể cả khi ngồi cạnh Lý Thông", () => {
  for (const id of DS_KHACH) {
    let v = vaoHoi((x) => moiKhach(x, "ly-thong", id));
    v = datThu(v, { 1: [1, "hoa"], 5: [2, "hoa"] }, [3, "hoa"], 9).van;
    assert.ok(Number.isFinite(v.diem) && v.diem > 0, id);
  }
});
