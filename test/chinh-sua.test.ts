import test from "node:test";
import assert from "node:assert/strict";
import { apDung, donBan, ghepSua, locSua, theGoc, theNay, type BanChinh } from "../lib/giap/chinh-sua.ts";
import { chamDiem, type BoiCanh, type La } from "../lib/giap/cham-diem.ts";
import { CHUC_NANG, COMBO, DS_HOA, GOI, HOA, LA_NGU_HANH, NAP_AM, giaMua } from "../lib/giap/du-lieu.ts";
import { lam, vanMoi, type Van } from "../lib/giap/van-choi.ts";

const day = (ma: string, x: object = {}) => ({ ...theGoc(ma)!, ...x });
const bc = (x: Partial<BoiCanh> = {}): BoiCanh => ({ tay: [], khach: [], napAm: [], cap: {}, boss: [], dem: false, lanThu: 1, lanCuoi: false, comboDaDanh: [], ...x });

test("chưa sửa gì thì câu mô tả đúng như số gốc", () => {
  apDung({});
  assert.equal(CHUC_NANG["tien-tri"].mota, "Luôn thấy trước 3 lá sắp rút. Mỗi lần đánh +1 Khí.");
  assert.equal(CHUC_NANG["rong-tien"].mota, "Bộ ăn điểm có Thìn hoặc Dậu thì nhân đôi Khí.");
  assert.equal(LA_NGU_HANH.kim.mota, "Nâng 1 cấp Tứ Hành Xung.");
  assert.equal(GOI["goi-khach"].mota, "Mở ra 2 lá chức năng, lấy 1.");
  assert.equal(NAP_AM["thoa-xuyen-kim"].mota, "Tiền lãi tối đa mỗi màn tăng thêm 5 Lộc.");
});

test("sửa số thì điểm, câu mô tả và giá cùng đổi, bỏ bản sửa thì về số gốc", () => {
  const la: La[] = [{ id: 1, so: 1, hanh: "kim", cong: 0 }];
  const khach = [{ ma: 9, id: "chu-cuoi" as const, tich: 0, gia: 4 }];
  const truoc = chamDiem(la, bc({ khach })).khi;
  apDung({ "chuc-nang/chu-cuoi": { ten: "Cuội", gia: 7, so: { cuoiKhi: 14 } }, "combo/docHanh": { ten: "Đơn Độc" }, "chuc-nang/tien-tri": { hang: "hiem" } });
  assert.equal(chamDiem(la, bc({ khach })).khi, truoc + 4);
  assert.equal(CHUC_NANG["chu-cuoi"].mota, "Đánh Đơn Độc (không ghép được bộ nào) thì +14 Khí.");
  assert.equal(giaMua("chuc-nang", "chu-cuoi"), 7);
  assert.equal(giaMua("chuc-nang", "tien-tri"), 8);
  apDung({});
  assert.equal(COMBO.docHanh.ten, "Độc Hành");
  assert.deepEqual(theNay("chuc-nang/chu-cuoi"), theGoc("chuc-nang/chu-cuoi"));
});

test("chỉ lưu phần khác số gốc, chặn giá trị sai", () => {
  const ma = "chuc-nang/trang-quynh";
  assert.deepEqual(locSua(ma, day(ma)), { sua: {} });
  assert.deepEqual(locSua(ma, day(ma, { hang: "quy", gia: 6 })), { sua: { hang: "quy" } });
  assert.deepEqual(locSua(ma, day(ma, { hang: "quy", gia: 4 })), { sua: { hang: "quy", gia: 4 } });
  for (const x of [{ ten: "  " }, { ten: "a".repeat(25) }, { gia: 0 }, { gia: 1.5 }, { gia: "4" }, { hang: "toString" }, { so: { quynhLuc: 20 } }, { so: { quynhLuc: -1, quynhKhi: 2 } }]) {
    assert.ok("loi" in locSua(ma, day(ma, x)), JSON.stringify(x));
  }
  assert.ok("loi" in locSua("khong-co/gi", {}));
});

test("bản lưu cũ có thẻ hay số lạ thì bỏ qua phần lạ", () => {
  assert.deepEqual(donBan({ "chuc-nang/da-xoa": { gia: 3 }, "combo/bo_kim": { so: { luc: 90 } }, "hoa/sen": { so: { senLuc: 30, cu: 1 } }, "hoa/dao": { gia: -5 } }), { "hoa/sen": { so: { senLuc: 30 } } });
  assert.deepEqual(donBan(null), {});
});

test("không cho tắt gần hết một loại", () => {
  let ban: BanChinh = {};
  const loi: string[] = [];
  for (const id of DS_HOA) {
    const kq = ghepSua(ban, `hoa/${id}`, { tat: true });
    if ("ban" in kq) ban = kq.ban;
    else loi.push(kq.loi);
  }
  assert.equal(Object.keys(ban).length, DS_HOA.length - 3);
  assert.equal(loi.length, 3);
});

test("thẻ đã tắt không ra ở chợ và gói, ván giữ số liệu lúc mở", () => {
  const tat: BanChinh = Object.fromEntries([...["sen", "dao", "mai", "lan"].map((x) => `hoa/${x}`), "chuc-nang/tien-tri", "nap-am/son-dau-hoa", "goi/goi-hoa"].map((ma) => [ma, { tat: true }]));
  apDung(tat);
  const v0 = vanMoi(5);
  assert.deepEqual(v0.chinh, tat);
  for (let hat = 1; hat <= 150; hat++) {
    let v: Van = { ...vanMoi(hat), loc: 999, pha: "tongKet", ketMan: { thuong: 3, danhDu: 0, lai: 0, tam: 0, napAm: 0, cocCuu: false } };
    v = lam(v, { t: "nhanThuong" }).van;
    assert.notEqual(v.cho!.napAm?.id, "son-dau-hoa");
    for (let i = 0; i < 4; i++) {
      for (const m of v.cho!.mon) assert.ok(!tat[`${{ chucNang: "chuc-nang", nguHanh: "ngu-hanh", hoa: "hoa" }[m.loai]}/${m.id}`]);
      assert.ok(v.cho!.goi.every((g) => g.id !== "goi-hoa"));
      v = lam(v, { t: "doiHang" }).van;
    }
  }
  apDung({});
  assert.ok(HOA.sen.ten);
});
