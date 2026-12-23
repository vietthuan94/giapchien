import {
  BO_BAI, CHAT, COMBO, COMBO_KIN, DS_CHAT, DS_COMBO, DS_GOI, DS_HOA, DS_NAP_AM, DS_PHEP, DS_QUA, GAC, GAC_CUOI, GAC_THUONG, GIA_LE, GIA_NAP_AM, GOI, HANH,
  HOA_MOI_GOI, NAP_AM, NHOM_TAM_HOP, PHEP, QUA_LOC, RU_NHAU, SO_HOA, TI_LE_HANG, TI_LE_MON, VAN, tenChi,
  type Bac, type BoBaiId, type Chat, type Combo, type GoiId, type Hanh, type HoaId, type PhepId, type QuaId,
} from "./du-lieu.ts";
import type { TacDung } from "../giap/du-lieu.ts";
import { DS_KHACH, KHACH, banCungTich, choTrong, giaBan, giaKhach, nhomDu, tichCo, type KhachId } from "./khach.ts";
import { biTat, chamDiem, gacMan, ngau, saoVan, type KetQua } from "./cham-diem.ts";
import type { KhachNgoi, La, Mon, Pha, Van } from "./kieu.ts";

export type { KhachNgoi, La, Mon, Pha, Van };

// ---------- Ngẫu nhiên ----------

const chon = <T>(v: Van, a: readonly T[]): T => a[Math.floor(ngau(v) * a.length)];
function tron<T>(v: Van, a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(ngau(v) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function theoTiLe<K>(v: Van, ds: [K, number][]): K {
  let x = ngau(v) * ds.reduce((s, [, n]) => s + n, 0);
  for (const [k, n] of ds) if ((x -= n) < 0) return k;
  return ds[0][0];
}

// ---------- Đọc trạng thái ----------

export const congNapAm = (v: Van, t: TacDung) => v.napAm.reduce((s, id) => s + (NAP_AM[id].tacDung === t ? NAP_AM[id].so : 0), 0);
const coKhach = (v: Van, id: KhachId) => v.khach.some((k) => k.id === id && !biTat(v, k));
const congKhach = (v: Van, m: "tay" | "danh" | "doi") => v.khach.reduce((s, k) => s + (KHACH[k.id].them?.[m] ?? 0), 0);
export const soLaTay = (v: Van) => Math.max(3, VAN.tay + congNapAm(v, "tay") + congKhach(v, "tay") + (v.tiepSuc ? 1 : 0) - (gacMan(v) === 11 ? 1 : 0));
export const soLanDanh = (v: Van) => Math.max(1, VAN.lanDanh + congNapAm(v, "danh") + congKhach(v, "danh") + (v.tiepSuc ? 1 : 0) - (v.boBai === "chieu-rong" ? 1 : 0) - (gacMan(v) === 16 ? 1 : 0));
export const soLanDoi = (v: Van) =>
  gacMan(v) === 8 ? 0 : Math.max(0, VAN.lanDoi + congNapAm(v, "doi") + congKhach(v, "doi") + (v.tiepSuc ? 1 : 0) + (v.boBai === "giap-co" ? 1 : 0) - (v.bac >= 4 ? 1 : 0));

const lamTron = (n: number) => {
  const b = 10 ** Math.max(1, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / b) * b;
};
export function mocMan(v: Van, man: number): number {
  const c = v.chang;
  const goc = c < VAN.soChang ? VAN.moc[c] : VAN.moc[VAN.soChang - 1] * (2 + 0.4 * (c - VAN.soChang)) ** (c - VAN.soChang + 1);
  const bac = c < 1 ? 1 : v.bac >= 5 ? 1.5 : v.bac >= 3 ? 1.2 : 1;
  const gac = man === 2 && [2, 13].includes(v.gac) && !v.khach.some((k) => k.id === "le-loi") ? 1.5 : 1;
  return lamTron(goc * VAN.heSoMan[man] * bac * gac * (man === 2 ? 1 - congNapAm(v, "mocDem") / 100 : 1));
}
export const mocHienTai = (v: Van) => mocMan(v, v.man);
export const laTheoId = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;
export const tienLai = (v: Van) =>
  v.boBai === "ban-duong" ? 0 : Math.min(VAN.laiToiDa + congNapAm(v, "lai"), Math.floor(Math.max(0, v.loc) / VAN.laiMoi)) * (coKhach(v, "ba-cho-vay") ? 2 : 1);
export const giaDoiHang = (v: Van) => {
  const lan = v.cho?.doiHang ?? 0;
  const free = coKhach(v, "ba-ban-nuoc") ? 1 : 0;
  return lan < free ? 0 : Math.max(0, VAN.giaDoiHang + lan - free - congNapAm(v, "doiHang"));
};
export const giaBanLai = (k: { gia: number }) => giaBan(k.gia);
export function giaThat(v: Van, gia: number): number {
  if (gia === 0) return 0;
  return Math.max(1, Math.floor(gia * v.napAm.reduce((g, id) => (NAP_AM[id].tacDung === "giam" ? g * (1 - NAP_AM[id].so / 100) : g), 1)));
}
export const comboHay = (v: Van): Combo => (Object.entries(v.soLan) as [Combo, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "capDoi";
export const comboLo = (v: Van) => DS_COMBO.filter((c) => !COMBO_KIN.includes(c) || (v.soLan[c] ?? 0) > 0 || (v.cap[c] ?? 0) > 0);

// ---------- Mở ván ----------

export function vanMoi(hat: number, boBai: BoBaiId = "giap-co", bac: Bac = 1, ngay?: string): Van {
  const v: Van = {
    phienBan: 4, hat, rng: hat | 0, maKe: 1, boBai, bac, ngay, pha: "chonMan", chang: 0, man: 0, loc: VAN.loc + (boBai === "phu-quy" ? 10 : 0),
    bo: [], rut: [], tay: [], phe: [], khach: [], napAm: [], cap: {}, soLan: {}, gac: 1, gacCu: [], qua: ["li-xi", "li-xi"],
    diem: 0, conDanh: 0, conDoi: 0, lanThu: 0, daDoi: 0, comboDaDanh: [], lanCuoiAn: [], bao: { hanh: "hoa", con: 1, combo: "capDoi" },
    tiepSuc: false, mienPhi: false, choChat: false, dem: { sach: 0, phep: 0, danh: 0 }, thongKe: { bo: 0, diemCao: 0, soMan: 0, soDem: 0, tich: [] },
  };
  const them = (so: number, hanh: Hanh) => void v.bo.push({ id: v.maKe++, so, hanh, cong: 0 });
  const hanh: Hanh[] = boBai === "nuoc-lua" ? ["hoa", "thuy", "hoa", "thuy"] : HANH.slice();
  const soCon = boBai === "bat-quai" ? 8 : 12;
  for (const h of hanh) for (let n = 1; n <= soCon; n++) boBai === "loan-lac" ? them(1 + Math.floor(ngau(v) * 12), chon(v, HANH)) : them(n, h);
  if (boBai === "hoa-dang") for (const l of tron(v, [...v.bo]).slice(0, 15)) l.hoa = chon(v, DS_HOA);
  if (boBai === "ban-duong") for (let i = 0; i < 2; i++) themKhach(v, khachNgau(v, (id) => KHACH[id].hang === "thuong")!);
  vaoChang(v);
  return v;
}

function chonGac(v: Van) {
  const cuoi = (v.chang + 1) % VAN.soChang === 0;
  const bo = cuoi ? GAC_CUOI : GAC_THUONG;
  // Chặng đầu tránh những luật quá gắt với người mới.
  const dau = (g: number) => v.chang > 0 || ![2, 7, 8, 12].includes(g);
  let con = bo.filter((g) => !v.gacCu.includes(g) && dau(g));
  if (!con.length) con = bo.filter((g) => g !== v.gac);
  v.gac = chon(v, con);
  v.gacCu = [...v.gacCu, v.gac].slice(-10);
  v.hanhCam = v.gac === 5 ? chon(v, HANH) : undefined;
}
function vaoChang(v: Van) {
  chonGac(v);
  const a = chon(v, DS_QUA);
  v.qua = [a, chon(v, DS_QUA.filter((q) => q !== a))];
}

// ---------- Trong màn ----------

function rutBai(v: Van, n: number) {
  const up = gacMan(v) === 4;
  for (let i = 0; i < n && v.rut.length; i++) {
    const id = v.rut.pop()!;
    laTheoId(v, id).up = up;
    v.tay.push(id);
  }
}
const quet = (v: Van) => void (v.khach = v.khach.filter((k) => !k.mat));
const meHoac = (v: Van) => void (v.meHoac = gacMan(v) === 14 && v.khach.length ? chon(v, v.khach).ma : undefined);

function batDauMan(v: Van) {
  v.pha = "choi";
  Object.assign(v, { diem: 0, lanThu: 0, daDoi: 0, comboDaDanh: [], gom: [], phe: [], tay: [] });
  const thuong = DS_COMBO.filter((c) => ["capDoi", "songDoi", "boBa", "rongRan", "dongHanh", "doanVien", "docHanh"].includes(c));
  v.bao = { hanh: chon(v, HANH), con: chon(v, v.bo).so, combo: chon(v, thuong) };
  for (const k of [...v.khach]) if (!k.mat) KHACH[k.id].vaoMan?.(v, k);
  quet(v);
  v.conDanh = soLanDanh(v);
  v.conDoi = soLanDoi(v);
  tron(v, v.bo);
  const ids = v.bo.map((l) => l.id);
  const tay = soLaTay(v);
  const gao = ids.filter((id) => laTheoId(v, id).hoa === "gao").slice(0, tay);
  v.rut = [...ids.filter((id) => !gao.includes(id)), ...gao];
  rutBai(v, tay);
  for (const l of v.bo) {
    l.up = false; // Tay bài mở màn luôn ngửa.
    l.banDaVe = false;
  }
  meHoac(v);
}

function ketThucMan(v: Van, cocCuu: boolean) {
  for (const l of v.bo) {
    if (l.hanhGoc) l.hanh = l.hanhGoc;
    delete l.hanhGoc;
    l.up = false;
  }
  const dem = v.man === 2;
  v.pha = "tongKet";
  if (coKhach(v, "but")) {
    const l = v.bo.filter((x) => v.lanCuoiAn.includes(x.id) && !x.hoa);
    if (l.length) chon(v, l).hoa = chon(v, DS_HOA);
  }
  const dong: [string, number][] = [
    ["Thưởng qua màn", v.bac >= 2 && v.man === 0 ? 0 : VAN.thuongMan[v.man]],
    [`Còn dư ${v.conDanh} lần đánh`, v.conDanh],
    [`Tiền lãi, cứ ${VAN.laiMoi} Lộc để dành được 1`, tienLai(v)],
    ["Nạp âm thưởng thêm", congNapAm(v, "thuong")],
    ...v.khach.map((k): [string, number] => [KHACH[k.id].ten, KHACH[k.id].thuong?.(v, k) ?? 0]),
  ];
  v.ketMan = { dong: dong.filter(([, n], i) => n > 0 || i === 0), cocCuu };
  for (const k of [...v.khach]) KHACH[k.id].quaMan?.(v, k, () => ngau(v));
  if (dem && coKhach(v, "lieu-hanh")) {
    const ds = v.khach.filter((k) => k.id !== "lieu-hanh" && !k.mat);
    if (ds.length) v.khach.push({ ...chon(v, ds), ma: v.maKe++, chat: "via" });
  }
  if (cocCuu) v.khach.find((k) => k.id === "coc-kien-troi")!.mat = true;
  quet(v);
  v.tiepSuc = false;
  v.meHoac = undefined;
  v.thongKe.soMan++;
  if (dem) v.thongKe.soDem++;
  if (v.chang === VAN.soChang - 1 && dem) v.pha = "thang";
}

function danhBai(v: Van, ids: number[]): KetQua {
  const la = ids.map((id) => laTheoId(v, id));
  const g = gacMan(v);
  const kq = chamDiem(v, la);
  v.diem += kq.diem;
  v.conDanh--;
  v.lanThu++;
  v.dem.danh++;
  v.comboTruoc = kq.combo;
  if (!v.comboDaDanh.includes(kq.combo)) v.comboDaDanh.push(kq.combo);
  v.thongKe.bo++;
  if (kq.diem > v.thongKe.diemCao) Object.assign(v.thongKe, { diemCao: kq.diem, boCao: kq.combo });
  if (g === 12) v.loc = Math.max(0, v.loc - la.length);
  quet(v);
  const cu = nhomDu(v.gom);
  v.gom = [...new Set([...(v.gom ?? []), ...la.filter((l) => kq.anDiem.includes(l.id)).map((l) => l.so)])];
  const du = nhomDu(v.gom).filter((n) => !cu.includes(n));

  v.tay = v.tay.filter((id) => !ids.includes(id));
  if (kq.chay.length) v.bo = v.bo.filter((l) => !kq.chay.includes(l.id));
  for (const id of v.tay) laTheoId(v, id).up = false;
  for (const l of la) {
    l.up = false;
    if (kq.chay.includes(l.id)) continue;
    if (l.hoa === "ban" && !l.banDaVe) {
      l.banDaVe = true;
      v.tay.push(l.id);
    } else v.phe.push(l.id);
  }

  const moc = mocHienTai(v);
  if (v.diem >= moc) ketThucMan(v, false);
  else if (v.conDanh <= 0) {
    if (coKhach(v, "coc-kien-troi") && v.diem >= moc / 2) ketThucMan(v, true);
    else v.pha = "thua";
  } else {
    if (g === 1 && v.tay.length) {
      const mat = chon(v, v.tay);
      v.tay = v.tay.filter((id) => id !== mat);
      v.phe.push(mat);
    }
    if (g === 9) for (const id of tron(v, [...v.tay]).slice(0, 2)) {
      const l = laTheoId(v, id);
      l.hanhGoc ??= l.hanh;
      l.hanh = chon(v, HANH.filter((h) => h !== l.hanh));
    }
    for (const n of du) (v.tin ??= []).push(`Đủ Tam Hợp ${NHOM_TAM_HOP[n].map(tenChi).join(" ")}: từ lần đánh sau được ×${VAN.tamHop} Khí.`);
    rutBai(v, soLaTay(v) - v.tay.length);
    meHoac(v);
    // Ngọ đòi đủ 5 lá mà không còn đủ bài thì hết đường đi.
    if (!v.tay.length || (g === 7 && v.tay.length < 5)) v.pha = "thua";
  }
  return kq;
}

function doiBai(v: Van, ids: number[]) {
  const la = ids.map((id) => laTheoId(v, id));
  v.conDoi--;
  v.daDoi++;
  v.tay = v.tay.filter((id) => !ids.includes(id));
  v.phe.push(...ids);
  const them = la.filter((l) => l.hoa === "sim").length * SO_HOA.simRut;
  for (const k of [...v.khach]) if (!biTat(v, k)) KHACH[k.id].doi?.(v, k, la);
  quet(v);
  rutBai(v, soLaTay(v) - v.tay.length + them);
}

// ---------- Chợ ----------

const themKhach = (v: Van, id: KhachId, chat?: Chat, gia = giaKhach(id), ma = v.maKe++) => void v.khach.push({ ma, id, chat, gia, tich: KHACH[id].tich0 ?? 0 });

function khachNgau(v: Van, dung: (id: KhachId) => boolean = () => true): KhachId | undefined {
  const ban = banCungTich(v.khach);
  const ds = DS_KHACH.filter((id) => !KHACH[id].an && !v.khach.some((k) => k.id === id) && dung(id));
  if (!ds.length) return;
  const dem = { thuong: 0, quy: 0, hiem: 0, than: 0 };
  for (const id of ds) dem[KHACH[id].hang]++;
  return theoTiLe(v, ds.map((id) => [id, (TI_LE_HANG[KHACH[id].hang] / dem[KHACH[id].hang]) * (ban.has(id) ? RU_NHAU : 1)]));
}
function chatNgau(v: Van): Chat | undefined {
  let x = ngau(v) * 100;
  for (const c of DS_CHAT) if ((x -= CHAT[c].tiLe) < 0) return c;
}
function monKhach(v: Van, tranh: Mon[], chat = chatNgau(v)): Mon | undefined {
  const id = khachNgau(v, (k) => !tranh.some((m) => m.loai === "khach" && m.id === k));
  return id ? { ma: v.maKe++, loai: "khach", id, chat, gia: giaKhach(id) + (chat ? CHAT[chat].gia : 0) } : undefined;
}
const monSach = (v: Van, id: Combo): Mon => ({ ma: v.maKe++, loai: "sach", id, gia: GIA_LE.sach });
const monPhep = (v: Van, id: PhepId): Mon => ({ ma: v.maKe++, loai: "phep", id, gia: GIA_LE.phep });
const phepNgau = (v: Van, tranh: string[]) => theoTiLe(v, DS_PHEP.filter((p) => !tranh.includes(p)).map((p) => [p, PHEP[p].tiLe] as [PhepId, number]));

function bayMon(v: Van): Mon[] {
  const ra: Mon[] = [];
  if (v.choChat) {
    const m = monKhach(v, ra, chon(v, DS_CHAT));
    if (m) ra.push({ ...m, gia: m.loai === "khach" ? giaKhach(m.id) : m.gia });
    v.choChat = false;
  }
  while (ra.length < VAN.soMon) {
    const loai = ra.length === 0 ? "khach" : theoTiLe(v, Object.entries(TI_LE_MON) as [keyof typeof TI_LE_MON, number][]);
    const k = loai === "khach" ? monKhach(v, ra) : undefined;
    const co = ra.map((m) => m.id as string);
    if (k) ra.push(k);
    else if (loai === "phep") ra.push(monPhep(v, phepNgau(v, co)));
    else ra.push(monSach(v, chon(v, comboLo(v).filter((c) => !co.includes(c)))));
  }
  return ra;
}

function moCho(v: Van) {
  // Nạp âm bày suốt chặng, mua rồi thì ô để trống tới chặng sau.
  const cu = v.man === 0 ? undefined : v.cho?.napAm;
  const con = DS_NAP_AM.filter((id) => !v.napAm.includes(id));
  const goi: NonNullable<Van["cho"]>["goi"] = [];
  while (goi.length < VAN.soGoi) {
    const id = theoTiLe(v, DS_GOI.filter((g) => !goi.some((x) => x.id === g)).map((g) => [g, GOI[g].tiLe]));
    goi.push({ ma: v.maKe++, id, gia: GOI[id].gia });
  }
  v.pha = "cho";
  v.cho = { mon: bayMon(v), goi, napAm: cu ?? (con.length ? { id: chon(v, con) } : undefined), doiHang: 0, daMua: false };
  if (v.mienPhi) for (const m of v.cho.mon) m.gia = 0;
  v.mienPhi = false;
}

function moGoi(v: Van, id: GoiId) {
  const { loai, xem: goc, chon: lay } = GOI[id];
  const xem = goc + congNapAm(v, "goi");
  const g: NonNullable<Van["goi"]> = { id, mon: [], la: [], con: lay, veLai: v.pha };
  if (loai === "hoa") g.mon = tron(v, [...DS_HOA]).slice(0, xem).map((h) => ({ ma: v.maKe++, loai: "hoa", id: h, gia: 0 }));
  if (loai === "sach") {
    // Luôn có sách của bộ hay đánh nhất, để người chơi theo được một lối.
    const hay = comboHay(v);
    g.mon = tron(v, [hay, ...tron(v, comboLo(v).filter((c) => c !== hay)).slice(0, xem - 1)]).map((c) => monSach(v, c));
  }
  while (loai === "phep" && g.mon.length < xem) g.mon.push(monPhep(v, phepNgau(v, g.mon.map((m) => m.id))));
  while (loai === "khach" && g.mon.length < xem) {
    const m = monKhach(v, g.mon);
    if (!m) break;
    g.mon.push(m);
  }
  if (loai === "giap") for (let i = 0; i < xem; i++) {
    const l: La = { id: v.maKe++, so: chon(v, v.bo).so, hanh: chon(v, v.bo).hanh, cong: 0 };
    if (ngau(v) < (congNapAm(v, "tui") ? 1 : 0.55)) l.hoa = chon(v, DS_HOA);
    g.la.push(l);
  }
  if (loai === "hoa" || loai === "phep") {
    const la = bay8(v, (l) => loai === "phep" || !l.hoa).map((id) => laTheoId(v, id));
    g.tay = la.sort((a, b) => a.so - b.so || HANH.indexOf(a.hanh) - HANH.indexOf(b.hanh)).map((l) => l.id);
  }
  v.goi = g;
  v.pha = "goi";
}

const lenCap = (v: Van, c: Combo, n = 1) => void (v.cap[c] = (v.cap[c] ?? 0) + n);
function docSach(v: Van, c: Combo) {
  lenCap(v, c);
  v.dem.sach++;
  for (const k of v.khach) KHACH[k.id].dung?.(v, k, "sach");
}

/** Bày 8 lá ngẫu nhiên ra giữa để chọn, giống nhau cho hoa và phép. */
const bay8 = (v: Van, uuTien: (l: La) => boolean) => {
  const la = tron(v, [...v.bo]);
  return [...la.filter(uuTien), ...la.filter((l) => !uuTien(l))].slice(0, VAN.laPhep).map((l) => l.id);
};
function dungPhep(v: Van, id: PhepId) {
  v.dem.phep++;
  for (const k of v.khach) KHACH[k.id].dung?.(v, k, "phep");
  const p = PHEP[id];
  if (p.chon) {
    v.phep = { loai: "phep", id, la: bay8(v, (l) => !p.hanh || l.hanh !== p.hanh), chon: p.chon, veLai: v.pha };
    v.pha = "phep";
    return;
  }
  if (id === "than-tai") v.loc += Math.min(20, Math.max(0, v.loc));
  if (id === "moi-khach") themKhach(v, khachNgau(v)!, chatNgau(v));
  if (id === "trang-men") {
    const k = chon(v, v.khach.filter((x) => !x.chat));
    k.chat = chon(v, ["son-mai", "dat-vang", "kham-trai"] as Chat[]);
    k.gia += CHAT[k.chat].gia;
  }
  if (id === "khai-sang") for (const c of DS_COMBO) lenCap(v, c);
  if (id === "xin-loc") lenCap(v, comboHay(v), 2);
}
function lamPhep(v: Van, ids: number[]) {
  const p = v.phep!;
  const la = ids.map((id) => laTheoId(v, id));
  if (p.loai === "hoa") for (const l of la) l.hoa = p.id;
  else {
    const h = PHEP[p.id].hanh;
    if (h) for (const l of la) l.hanh = h;
    if (p.id === "dau-thai") for (const l of la) l.so = (l.so % 12) + 1;
    if (p.id === "phan-than") v.bo.push({ ...la[0], id: v.maKe++ });
    if (p.id === "hoa-vang") v.bo = v.bo.filter((l) => !ids.includes(l.id));
    if (p.id === "dong-loai") for (const l of la) l.so = la[0].so;
  }
  xongPhep(v);
}
function xongPhep(v: Van) {
  v.pha = v.phep!.veLai;
  v.phep = undefined;
  if (v.pha === "goi" && v.goi!.con <= 0) dongGoi(v);
}
function dongGoi(v: Van) {
  v.pha = v.goi!.veLai;
  v.goi = undefined;
}

function sangMan(v: Van) {
  v.ketMan = undefined;
  if (++v.man > 2) {
    v.man = 0;
    v.chang++;
    v.cho = undefined;
    vaoChang(v);
  }
  v.pha = "chonMan";
}

function traTien(v: Van, n: number) {
  v.loc -= n;
  if (n > 0) for (const k of v.khach) KHACH[k.id].tieu?.(v, k, n);
}

// ---------- Hành động ----------

export type HanhDong =
  | { t: "vaoMan" } | { t: "boQua" } | { t: "danh"; la: number[] } | { t: "doi"; la: number[] } | { t: "xepTay"; la: number[] }
  | { t: "nhanThuong" } | { t: "mua"; ma: number } | { t: "muaNapAm" } | { t: "muaGoi"; ma: number } | { t: "doiHang" } | { t: "roiCho" }
  | { t: "chonGoi"; ma: number; la?: number[] } | { t: "boGoi" } | { t: "lamPhep"; la: number[] } | { t: "boPhep" }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] } | { t: "choiTiep" };

/** Món này đặt lên tối đa mấy lá bài. Không có thì dùng ngay, không cần chọn lá. */
export const soLaDat = (m: Mon): number | undefined => (m.loai === "hoa" ? HOA_MOI_GOI : m.loai === "phep" ? PHEP[m.id].chon : undefined);
function vuongLa(v: Van, id: PhepId | HoaId, chon: number, ds: number[], la: number[]): string | undefined {
  if (la.length < 1) return "Chọn ít nhất 1 lá";
  if (la.length > chon) return `Chỉ đặt được lên ${chon} lá`;
  if (new Set(la).size !== la.length || la.some((x) => !ds.includes(x))) return "Không có lá này";
  if (id === "dong-loai" && la.length < 2) return "Chọn ít nhất 2 lá";
  if (id === "hoa-vang" && v.bo.length - la.length < 10) return "Bộ bài phải còn ít nhất 10 lá";
}
/** Vì sao phép hoặc khách này chưa dùng được, dùng chung cho chợ và gói. */
function vuongMon(v: Van, m: Mon): string | undefined {
  if (m.loai === "khach" && m.chat !== "via" && choTrong(v) < 1) return "Chiếu hết chỗ, bán bớt 1 khách";
  if (m.loai !== "phep") return;
  if (m.id === "moi-khach" && choTrong(v) < 1) return "Chiếu hết chỗ, bán bớt 1 khách";
  if (m.id === "trang-men" && !v.khach.some((k) => !k.chat)) return "Chưa có khách nào để tráng men";
}

/** Lý do không làm được, hoặc undefined nếu làm được. */
export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (...p: Pha[]) => (p.includes(v.pha) ? undefined : "Chưa làm được lúc này");
  const soLuong = (la: number[]) =>
    la.length < 1 ? "Chọn ít nhất 1 lá" : la.length > VAN.chonToiDa ? `Chọn tối đa ${VAN.chonToiDa} lá` : new Set(la).size !== la.length || la.some((x) => !v.tay.includes(x)) ? "Lá không còn trên tay" : undefined;
  switch (h.t) {
    case "vaoMan": return canPha("chonMan");
    case "boQua": return canPha("chonMan") ?? (v.man === 2 ? "Không bỏ qua được màn Đêm" : undefined);
    case "danh": return canPha("choi") ?? soLuong(h.la) ?? (gacMan(v) === 7 && h.la.length < 5 ? "Ngọ gác đêm bắt đánh đủ 5 lá" : undefined);
    case "doi": return canPha("choi") ?? (v.conDoi < 1 ? "Hết lần đổi" : soLuong(h.la));
    case "xepTay": return canPha("choi");
    case "nhanThuong": return canPha("tongKet");
    case "choiTiep": return canPha("thang");
    case "mua": {
      const m = v.cho?.mon.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!m || m.ban ? "Món này đã bán" : v.loc < giaThat(v, m.gia) ? "Không đủ Lộc" : vuongMon(v, m));
    }
    case "muaNapAm": return canPha("cho") ?? (!v.cho?.napAm || v.cho.napAm.ban ? "Nạp âm đã bán" : v.loc < giaThat(v, GIA_NAP_AM) ? "Không đủ Lộc" : undefined);
    case "muaGoi": {
      const g = v.cho?.goi.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!g || g.ban ? "Gói đã bán" : v.loc < giaThat(v, g.gia) ? "Không đủ Lộc" : undefined);
    }
    case "doiHang": return canPha("cho") ?? (v.loc < giaDoiHang(v) ? "Không đủ Lộc" : undefined);
    case "roiCho": return canPha("cho");
    case "boGoi": return canPha("goi");
    case "chonGoi": {
      const m = v.goi?.mon.find((x) => x.ma === h.ma);
      const dat = m && v.goi?.tay ? soLaDat(m) : undefined;
      return canPha("goi") ?? (m ? vuongMon(v, m) ?? (dat ? vuongLa(v, m.id as PhepId | HoaId, dat, v.goi!.tay!, h.la ?? []) : undefined) : v.goi!.la.some((l) => l.id === h.ma) ? undefined : "Không có lá này");
    }
    case "lamPhep":
      return canPha("phep") ?? vuongLa(v, v.phep!.id, v.phep!.chon, v.phep!.la, h.la);
    case "boPhep": return canPha("phep");
    case "banKhach": return v.pha === "thua" || v.pha === "thang" ? "Ván đã xong" : v.khach.some((k) => k.ma === h.ma) ? undefined : "Không có khách này";
    case "xepKhach": return h.ma.length === v.khach.length && v.khach.every((k) => h.ma.includes(k.ma)) ? undefined : "Không xếp được";
  }
}

const QUA_GOI: Partial<Record<QuaId, GoiId>> = { hoa: "hoa-lon", sach: "sach-lon", phep: "phep-lon", khach: "khach-lon" };

/** Làm một hành động, trả về ván mới. Đánh bài thì kèm kết quả chấm điểm để giao diện diễn lại từng bước. */
export function lam(cu: Van, h: HanhDong): { van: Van; ketQua?: KetQua; loi?: string } {
  const loi = viSaoKhong(cu, h);
  if (loi) return { van: cu, loi };
  const v = structuredClone(cu);
  v.tin = undefined;
  let ketQua: KetQua | undefined;
  switch (h.t) {
    case "vaoMan": batDauMan(v); break;
    case "boQua": {
      const q = v.qua[v.man];
      sangMan(v);
      if (q === "li-xi") v.loc += QUA_LOC;
      if (q === "mien-phi") v.mienPhi = true;
      if (q === "chat") v.choChat = true;
      if (q === "tiep-suc") v.tiepSuc = true;
      if (q === "luyen") lenCap(v, comboHay(v), 3);
      if (q === "doi-gac") chonGac(v);
      if (QUA_GOI[q]) moGoi(v, QUA_GOI[q]);
      break;
    }
    case "danh": ketQua = danhBai(v, h.la); break;
    case "doi": doiBai(v, h.la); break;
    case "xepTay": if (h.la.length === v.tay.length && h.la.every((x) => v.tay.includes(x))) v.tay = h.la; break;
    case "nhanThuong": v.loc += v.ketMan!.dong.reduce((s, [, n]) => s + n, 0); moCho(v); break;
    case "choiTiep": v.choiTiep = true; v.pha = "tongKet"; break;
    case "mua": {
      const m = v.cho!.mon.find((x) => x.ma === h.ma)!;
      traTien(v, giaThat(v, m.gia));
      m.ban = true;
      v.cho!.daMua = true;
      nhanMon(v, m);
      break;
    }
    case "muaNapAm":
      traTien(v, giaThat(v, GIA_NAP_AM));
      v.cho!.daMua = true;
      v.cho!.napAm!.ban = true;
      v.napAm.push(v.cho!.napAm!.id);
      break;
    case "muaGoi": {
      const g = v.cho!.goi.find((x) => x.ma === h.ma)!;
      traTien(v, giaThat(v, g.gia));
      v.cho!.daMua = true;
      g.ban = true;
      moGoi(v, g.id);
      break;
    }
    case "doiHang":
      traTien(v, giaDoiHang(v));
      v.cho!.doiHang++;
      v.cho!.mon = bayMon(v);
      for (const k of v.khach) if (k.id === "co-moi") k.tich += 2;
      break;
    case "roiCho":
      for (const k of v.khach) KHACH[k.id].roiCho?.(v, k, v.cho!.daMua);
      sangMan(v);
      break;
    case "chonGoi": {
      const g = v.goi!;
      const m = g.mon.find((x) => x.ma === h.ma);
      g.con--;
      g.mon = g.mon.filter((x) => x.ma !== h.ma);
      if (m) {
        nhanMon(v, m);
        // Gói Hoa, Gói Phép: lá đã chọn sẵn nên đặt lên luôn, không qua màn chọn lá.
        if (g.tay && v.phep) {
          v.phep.la = g.tay;
          lamPhep(v, h.la!);
          g.tay = g.tay.filter((id) => v.bo.some((l) => l.id === id));
        }
      }
      else {
        v.bo.push(g.la.find((l) => l.id === h.ma)!);
        g.la = g.la.filter((l) => l.id !== h.ma);
      }
      if (v.pha === "goi" && (g.con <= 0 || !(g.mon.length + g.la.length))) dongGoi(v);
      break;
    }
    case "boGoi": dongGoi(v); break;
    case "lamPhep": lamPhep(v, h.la); break;
    case "boPhep": xongPhep(v); break;
    case "banKhach": {
      const k = v.khach.find((x) => x.ma === h.ma)!;
      v.loc += giaBan(k.gia);
      v.khach = v.khach.filter((x) => x !== k);
      for (const x of v.khach) KHACH[x.id].ban?.(v, x);
      break;
    }
    case "xepKhach": v.khach = h.ma.map((ma) => v.khach.find((k) => k.ma === ma)!); break;
  }
  for (const t of tichCo(v.khach)) if (!v.thongKe.tich.includes(t)) v.thongKe.tich.push(t);
  return { van: v, ketQua };
}

function nhanMon(v: Van, m: Mon) {
  if (m.loai === "khach") themKhach(v, m.id, m.chat, m.gia || giaKhach(m.id), m.ma);
  else if (m.loai === "sach") docSach(v, m.id);
  else if (m.loai === "phep") dungPhep(v, m.id);
  else {
    v.phep = { loai: "hoa", id: m.id, la: bay8(v, (l) => !l.hoa), chon: HOA_MOI_GOI, veLai: v.pha };
    v.pha = "phep";
  }
}

export const tenGac = (v: Van) => GAC[v.gac].ten;
export { saoVan };
export type { HoaId };
