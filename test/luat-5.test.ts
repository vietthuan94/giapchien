import assert from "node:assert/strict";
import { test } from "node:test";
import { chamThu } from "../lib/giap5/cham-diem.ts";
import { DS_BO_BAI, GAC, HE_SO, NAP_AM, NET, NHOM, VAN, type BoBaiId, type Hanh } from "../lib/giap5/du-lieu.ts";
import { laNham } from "../lib/giap5/doi-thu.ts";
import { dauHop } from "../lib/giap5/goi-y.ts";
import { DS_KHACH, DS_TICH, KHACH, TICH } from "../lib/giap5/khach.ts";
import { nhanNhom, type Luat } from "../lib/giap5/nhom.ts";
import { lam, laTheoId, mocHienTai, mocMan, vanMoi, viSaoKhong, type La, type Van } from "../lib/giap5/van-choi.ts";
import { choiHet } from "./may-choi-5.ts";

const H: Record<string, Hanh> = { h: "hoa", k: "kim", o: "tho", t: "thuy", m: "moc" };
/** "1k 2k" thành lá Tí Kim và Sửu Kim. */
const la = (chu: string, dau = 1000): La[] => (chu ? chu.split(" ") : []).map((x, i) => ({ id: dau + i, so: parseInt(x), hanh: H[x.at(-1)!], cong: 0 }));
const nhom = (chu: string, luat?: Luat) => {
  const n = nhanNhom(la(chu), luat);
  return n && `${n.loai}${n.sac ? " sac" : ""}`;
};

/** Ván đang ở màn Sáng đầu tiên: tay, bàn và bài đối thủ đúng như đã cho. */
function ban(tay: string, { giua = "4h 4k 4o 4t 4m 6h", dich = "", con = 8, khach = [] as string[], doi = {} as Partial<Van> } = {}): Van {
  const v = lam(vanMoi(5), { t: "vaoMan" }).van;
  const [t, g, d] = [la(tay, 1000), la(giua, 1100), la(dich, 1200)];
  v.bo.push(...t, ...g, ...d);
  v.tay = t.map((l) => l.id);
  v.ban = g.map((l) => l.id);
  v.doiThu = { con, tay: d.map((l) => l.id), daHa: 0, them: 0 };
  v.khach = khach.map((id, i) => ({ ma: 500 + i, id, tich: KHACH[id].tich0 ?? 0, gia: 6 }));
  Object.assign(v, doi);
  v.doiThu.nham = laNham(v);
  return v;
}
const lamDuoc = (...a: Parameters<typeof lam>) => {
  const r = lam(...a);
  assert.equal(r.loi, undefined);
  return r;
};

test("nhận đúng Nhị Hợp, Tam Hợp và Đồng Sắc", () => {
  for (const [chu, dung] of [
    ["1k 2h", "nhiHop"], ["7k 8k", "nhiHop sac"], ["3h 12h", "nhiHop sac"], ["4h 11k", "nhiHop"], ["5h 10k", "nhiHop"], ["6h 9k", "nhiHop"],
    ["1k 5h 9m", "tamHop"], ["3t 7t 11t", "tamHop sac"], ["2h 6h 10k", "tamHop"], ["4o 8o 12o", "tamHop sac"],
    ["1k 3k", undefined], ["1k 5k", undefined], ["1k 1h", undefined], ["1k 2h 5h", undefined], ["1k 1h 5h", undefined], ["1k", undefined],
  ] as const) assert.equal(nhom(chu), dung, chu);
  assert.equal(nhom("1k 5k", { haiTam: true }), "tamHop sac");
  assert.equal(nhom("1k 1h", { doi: true }), "nhiHop");
  assert.equal(nhom("1t 2m", { nhuom: true }), "nhiHop sac");
});

test("dấu trên lá: hiện lá hợp, khớp rồi thì tắt các lá khác", () => {
  const ds = la("1k 2h 5h 9m 3t");
  assert.deepEqual([...dauHop(ds, [1000]).keys()].sort(), [1001, 1002, 1003]);
  assert.deepEqual([...dauHop(ds, [1000, 1001]).keys()].sort(), [1000, 1001]);
});

test("điểm gốc, Đà, Đồng Sắc và Liền Tay", () => {
  const diem = (chu: string, doi: Partial<Van> = {}) => {
    const v = ban(chu, { doi });
    return chamThu(v, v.tay);
  };
  const nhi = diem("1k 2h"), tam = diem("1k 5h 9m");
  assert.equal(nhi.luc, NHOM.nhiHop.luc + 2 * VAN.lucLa);
  assert.equal(nhi.khi, NHOM.nhiHop.khi);
  assert.equal(tam.diem, (NHOM.tamHop.luc + 3 * VAN.lucLa) * NHOM.tamHop.khi);
  assert.equal(diem("1k 2k").khi, NHOM.nhiHop.khi * HE_SO.dongSac);
  const daHa: Van["daHa"] = [{ loai: "tamHop", sac: false, con: [1, 5, 9], hanh: ["kim", "hoa", "moc"] }];
  assert.equal(diem("1k 2h", { daHa }).khi, NHOM.nhiHop.khi + HE_SO.da);
  assert.equal(diem("1k 2h", { daHa, lien: 1 }).khi, (NHOM.nhiHop.khi + HE_SO.da) * 1.5);
  assert.equal(diem("1k 2h", { lien: 2 }).khi, NHOM.nhiHop.khi * 2);
});

test("nhặt lá: bớt lượt, bàn luôn đủ sáu lá, lá bị giành thì đối thủ đổi mục tiêu", () => {
  const v = ban("1k 3h");
  const nham = v.doiThu.nham!;
  assert.equal(nham, v.ban[0], "Mùi luôn nhặt lá đầu bàn");
  const { van, dich } = lamDuoc(v, { t: "nhat", la: nham });
  assert.ok(van.tay.includes(nham));
  assert.equal(van.conNhat, v.conNhat - 1);
  assert.equal(van.ban.filter((x) => x !== null).length, VAN.soO);
  assert.equal(dich!.nuoc.length, 1);
  assert.notEqual(dich!.nuoc[0].la, nham);
  const { dich: kia } = lamDuoc(v, { t: "nhat", la: v.ban[3]! });
  assert.equal(kia!.nuoc[0].la, nham, "không giành thì nó lấy đúng lá đã báo");
});

test("tay đầy thì phải thả một lá xuống bàn", () => {
  const v = ban("1k 1h 1m 3h 3k 3m");
  assert.ok(viSaoKhong(v, { t: "nhat", la: v.ban[2]! }));
  const { van, dich } = lamDuoc(v, { t: "nhat", la: v.ban[2]!, tha: 1000 });
  assert.equal(van.tay.length, 6);
  assert.ok(!van.tay.includes(1000));
  assert.equal(dich!.giua.ban[2], 1000, "lá thả nằm đúng ô vừa nhặt");
});

test("đối thủ đủ nhóm thì hạ và điểm phải vượt tăng", () => {
  const v = ban("1k 3h", { giua: "11h 4k 4o 4t 4m 6h", dich: "3m 7k" });
  const { van, dich } = lamDuoc(v, { t: "nhat", la: v.ban[1]! });
  assert.equal(dich!.nuoc[0].ha?.loai, "tamHop");
  assert.ok(mocHienTai(van) > mocMan(v, 0));
  assert.equal(van.doiThu.tay.length, 0);
  const w = ban("1k 3h", { giua: "11h 4k 4o 4t 4m 6h", dich: "3m 7k", khach: ["thach-sanh"] });
  assert.equal(mocHienTai(lamDuoc(w, { t: "nhat", la: w.ban[1]! }).van), mocMan(w, 0), "Thạch Sanh chặn");
});

test("hạ liền hai nhóm được Liền Tay, nhặt xong thì đếm lại", () => {
  const v = ban("1k 2h 3k 12m 5h");
  const a = lamDuoc(v, { t: "ha", la: [1000, 1001] }).van;
  assert.equal(a.lien, 1);
  const b = lamDuoc(a, { t: "ha", la: [1002, 1003] });
  assert.equal(b.ketQua!.lien, 2);
  assert.equal(b.van.daHa.length, 2);
  assert.ok(viSaoKhong(b.van, { t: "ha", la: [1004] }));
  assert.equal(lamDuoc(a, { t: "nhat", la: a.ban[0]! }).van.lien, 0);
});

test("xoay bàn đổi cả sáu lá, không tốn lượt nhặt và đối thủ không được đi", () => {
  const v = ban("1k 3h");
  const r = lamDuoc(v, { t: "xoay" });
  assert.equal(r.van.conXoay, v.conXoay - 1);
  assert.equal(r.van.conNhat, v.conNhat);
  assert.ok(r.van.ban.every((id) => id !== null && !v.ban.includes(id)));
  assert.deepEqual(r.van.doiThu.tay, v.doiThu.tay);
});

test("đủ điểm thì qua màn; hết lượt nhặt và hết nhóm thì thua, còn nhóm thì được hạ nốt", () => {
  assert.equal(lamDuoc(ban("1k 2h", { doi: { diem: 699 } }), { t: "ha", la: [1000, 1001] }).van.pha, "tongKet");
  const v = ban("1k 3h", { doi: { conNhat: 1 } });
  assert.equal(lamDuoc(v, { t: "nhat", la: v.ban[0]! }).van.pha, "thua");
  const w = ban("1k 2h", { doi: { conNhat: 1 } });
  const x = lamDuoc(w, { t: "nhat", la: w.ban[0]! }).van;
  assert.equal(x.pha, "choi");
  assert.equal(lamDuoc(x, { t: "ha", la: [1000, 1001] }).van.pha, "thua");
});

test("khách và tích xưa có đủ dữ liệu, chữ ngắn gọn", () => {
  assert.equal(DS_KHACH.length, 130);
  assert.equal(DS_TICH.length, 20);
  for (const t of DS_TICH) for (const id of TICH[t].can) assert.ok(KHACH[id], `${t}: ${id}`);
  for (const id of DS_KHACH) {
    assert.ok(KHACH[id].mota.length <= 110, `${id}: ${KHACH[id].mota.length} chữ`);
    assert.doesNotMatch(KHACH[id].mota, /lần đánh|Rồng Rắn|Đồng Hành|Bộ Ba|Song Đôi|đổi lá/, id);
  }
  for (let c = 1; c <= 12; c++) {
    assert.ok(NET[c], `nết của con ${c}`);
  }
  for (const g of Object.values(GAC)) assert.ok(NET[g.con]);
  for (const n of Object.values(NAP_AM)) assert.doesNotMatch(n.mota, /lượt đánh|lần đánh/, n.ten);
});

test("mỗi khách đều chấm điểm được, không ra số hỏng", () => {
  const daHa: Van["daHa"] = [{ loai: "nhiHop", sac: true, con: [7, 8], hanh: ["kim", "kim"] }];
  for (const id of DS_KHACH) for (const chu of ["1k 2k", "4h 8h 12h", "3t 7m 11o"]) {
    const v = ban(`${chu} 5k 6t`, { khach: [id], doi: { daHa, lien: 1 } });
    const ids = v.tay.slice(0, chu.split(" ").length);
    const k = chamThu(v, ids);
    assert.ok(Number.isFinite(k.diem) && k.diem > 0, id);
    const sau = lamDuoc(v, { t: "ha", la: ids }).van;
    if (sau.pha === "choi") lamDuoc(sau, { t: "nhat", la: sau.ban.find((x) => x !== null)! });
  }
});

test("lá không bao giờ mất hay nhân đôi giữa bàn, tay, chồng rút", () => {
  const kiem = (v: Van) => {
    if (v.pha !== "choi") return;
    const ds = [...v.rut, ...v.phe, ...v.tay, ...v.doiThu.tay, ...v.ban.filter((x): x is number => x !== null)];
    assert.equal(new Set(ds).size, ds.length);
    assert.deepEqual([...ds].sort((a, b) => a - b), v.bo.map((l) => l.id).sort((a, b) => a - b));
    assert.ok(v.doiThu.nham === undefined || v.ban.includes(v.doiThu.nham));
    assert.ok(v.tay.every((id) => laTheoId(v, id)));
  };
  for (const hat of [3, 44]) choiHet(hat, "giap-co", 1, (_, __, sau) => kiem(sau));
});

test("mọi bộ bài chơi được tới cùng", () => {
  DS_BO_BAI.forEach((b: BoBaiId, i) => choiHet(70 + i, b, i % 2 ? 5 : 1));
});

test("mọi luật gác đêm chơi được hết màn", () => {
  for (const g of Object.keys(GAC).map(Number)) {
    let v: Van = { ...vanMoi(9), man: 2, chang: 3, gac: g, hanhCam: "hoa" };
    v = lamDuoc(v, { t: "vaoMan" }).van;
    for (let i = 0; i < 20 && v.pha === "choi"; i++) {
      const o = v.ban.find((x) => x !== null)!;
      const tha = viSaoKhong(v, { t: "nhat", la: o }) ? v.tay[0] : undefined;
      v = lamDuoc(v, { t: "nhat", la: o, tha }).van;
      if (v.pha === "choi" && v.conNhat < 1) break;
    }
  }
});
