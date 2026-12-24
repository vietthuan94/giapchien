import {
  CHAT, DICH_DE, DS_CHAT, DS_GOI, DS_HOA, DS_NAP_AM, DS_PHEP, DS_QUA, DS_SACH, GAC, GAC_CUOI, GAC_THUONG, GIA_LE, GIA_NAP_AM, GOI, HANH,
  HOA_MOI_GOI, NAP_AM, PHEP, QUA_LOC, RU_NHAU, TEN_HANH, TI_LE_HANG, TI_LE_MON, VAN, tenChi,
  type Bac, type BoBaiId, type Chat, type GoiId, type Hanh, type HoaId, type Nhom, type PhepId, type QuaId, type SachId,
} from "./du-lieu.ts";
import type { TacDung } from "../giap/du-lieu.ts";
import { DS_KHACH, KHACH, banCungTich, choTrong, giaBan, giaKhach, tichCo, type KhachId } from "./khach.ts";
import { biTat, chamDiem, gacMan, luatNhom, ngau, saoVan, tenNhom, type KetQua } from "./cham-diem.ts";
import { laNham, nhomCuaDich } from "./doi-thu.ts";
import { cacNhom, nhanNhom } from "./nhom.ts";
import type { KhachNgoi, La, Mon, NuocDi, Pha, Van } from "./kieu.ts";

export type { KhachNgoi, La, Mon, NuocDi, Pha, Van };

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
const congKhach = (v: Van, m: "tay" | "nhat" | "xoay") => v.khach.reduce((s, k) => s + (KHACH[k.id].them?.[m] ?? 0), 0);
/** Cầm được tối đa mấy lá. */
export const soLaTay = (v: Van) => Math.max(3, VAN.tay + congNapAm(v, "tay") + congKhach(v, "tay") + (v.tiepSuc ? 1 : 0) - (gacMan(v) === 11 ? 1 : 0));
const BOT_NHAT: Partial<Record<BoBaiId, number>> = { "nuoc-lua": 3, "nua-giap": 3, "chieu-rong": 2 };
export const soLanNhat = (v: Van) => Math.max(3, VAN.lanNhat + congNapAm(v, "danh") + congKhach(v, "nhat") + (v.tiepSuc ? 2 : 0) - (BOT_NHAT[v.boBai] ?? 0) - ([7, 16].includes(gacMan(v)) ? 3 : 0));
export const soLanXoay = (v: Van) =>
  gacMan(v) === 8 ? 0 : Math.max(0, VAN.lanXoay + congNapAm(v, "doi") + congKhach(v, "xoay") + (v.tiepSuc ? 1 : 0) + (v.boBai === "giap-co" ? 1 : 0) - (v.bac >= 4 ? 1 : 0));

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
/** Điểm phải vượt: điểm đối thủ có sẵn, cộng phần nó hạ thêm trong màn. */
export const mocHienTai = (v: Van) => mocMan(v, v.man) + v.doiThu.them;
export const tayDay = (v: Van) => v.tay.length >= soLaTay(v);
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
export const nhomHay = (v: Van): Nhom => ((v.soLan.tamHop ?? 0) > (v.soLan.nhiHop ?? 0) ? "tamHop" : "nhiHop");

// ---------- Mở ván ----------

export function vanMoi(hat: number, boBai: BoBaiId = "giap-co", bac: Bac = 1, ngay?: string): Van {
  const v: Van = {
    phienBan: 51, hat, rng: hat | 0, maKe: 1, boBai, bac, ngay, pha: "chonMan", chang: 0, man: 0, loc: VAN.loc + (boBai === "phu-quy" ? 10 : 0),
    bo: [], rut: [], ban: [], tay: [], phe: [], khach: [], napAm: [], cap: {}, soLan: {}, dich: [8, 11], gac: 1, gacCu: [], qua: ["li-xi", "li-xi"],
    diem: 0, conNhat: 0, conXoay: 0, doiThu: { con: 8, tay: [], daHa: 0, them: 0 }, daHa: [], lien: 0, daTha: 0, lanCuoiAn: [], bao: { hanh: "hoa", con: 1 },
    tiepSuc: false, mienPhi: false, choChat: false, dem: { sach: 0, phep: 0, ha: 0 }, thongKe: { bo: 0, diemCao: 0, soMan: 0, soDem: 0, tich: [] },
  };
  const them = (so: number, hanh: Hanh) => void v.bo.push({ id: v.maKe++, so, hanh, cong: 0 });
  const hanh: Hanh[] = boBai === "nuoc-lua" ? ["hoa", "thuy", "hoa", "thuy"] : HANH.slice();
  const con = boBai === "nua-giap" ? [1, 2, 5, 6, 9, 10] : Array.from({ length: 12 }, (_, i) => i + 1);
  for (const h of hanh) for (const n of con) boBai === "loan-lac" ? them(1 + Math.floor(ngau(v) * 12), chon(v, HANH)) : them(n, h);
  if (boBai === "hoa-dang") for (const l of tron(v, [...v.bo]).slice(0, 15)) l.hoa = chon(v, DS_HOA);
  if (boBai === "ban-duong") for (let i = 0; i < 2; i++) themKhach(v, khachNgau(v, (id) => KHACH[id].hang === "thuong")!);
  vaoChang(v);
  return v;
}

function chonGac(v: Van) {
  const cuoi = (v.chang + 1) % VAN.soChang === 0;
  const bo = cuoi ? GAC_CUOI : GAC_THUONG;
  // Chặng đầu tránh những luật quá gắt với người mới.
  const dau = (g: number) => v.chang > 0 || ![2, 5, 7, 8, 12].includes(g);
  let con = bo.filter((g) => !v.gacCu.includes(g) && dau(g));
  if (!con.length) con = bo.filter((g) => g !== v.gac);
  v.gac = chon(v, con);
  v.gacCu = [...v.gacCu, v.gac].slice(-10);
  v.hanhCam = v.gac === 5 ? chon(v, HANH) : undefined;
}
function vaoChang(v: Van) {
  const cu = v.dich as number[];
  chonGac(v);
  const con = (v.chang === 0 ? DICH_DE : GAC_THUONG).filter((c) => c !== GAC[v.gac].con && (v.chang === 0 || !cu.includes(c)));
  const [a1, a2] = tron(v, [...con]);
  v.dich = [a1, a2];
  const a = chon(v, DS_QUA);
  v.qua = [a, chon(v, DS_QUA.filter((q) => q !== a))];
}

// ---------- Trong màn ----------

/** Lấp các ô trống trên bàn. Hết chồng rút thì trộn lại các lá đã ra khỏi bàn. */
function lapBan(v: Van) {
  const up = gacMan(v) === 4;
  for (let i = 0; i < v.ban.length; i++) {
    if (v.ban[i] !== null) continue;
    if (!v.rut.length) v.rut = tron(v, v.phe.splice(0));
    const id = v.rut.pop();
    if (id === undefined) return;
    laTheoId(v, id).up = up && i >= v.ban.length - 2;
    v.ban[i] = id;
  }
}
const nham = (v: Van) => void (v.doiThu.nham = laNham(v));
const quet = (v: Van) => void (v.khach = v.khach.filter((k) => !k.mat));
const meHoac = (v: Van) => void (v.meHoac = gacMan(v) === 14 && v.khach.length ? chon(v, v.khach).ma : undefined);

/** Con giáp ngồi đối diện ở màn này. */
export const conDich = (v: Van, man = v.man) => (man === 2 ? GAC[v.gac].con : v.dich[man]);

function batDauMan(v: Van) {
  v.pha = "choi";
  Object.assign(v, { diem: 0, daHa: [], lien: 0, daTha: 0, nhatCuoi: undefined, phe: [], tay: [], ban: Array(VAN.soO).fill(null), doiThu: { con: conDich(v), tay: [], daHa: 0, them: 0 } });
  v.bao = { hanh: chon(v, HANH), con: chon(v, v.bo).so };
  for (const k of [...v.khach]) if (!k.mat) KHACH[k.id].vaoMan?.(v, k);
  quet(v);
  v.conNhat = soLanNhat(v);
  v.conXoay = soLanXoay(v);
  for (const l of v.bo) {
    l.up = false;
    l.banDaVe = false;
  }
  const ids = tron(v, v.bo.map((l) => l.id));
  const gao = ids.filter((id) => laTheoId(v, id).hoa === "gao").slice(0, soLaTay(v) - 1);
  v.rut = ids.filter((id) => !gao.includes(id));
  v.tay = gao;
  while (v.tay.length < VAN.tayDau && v.rut.length) v.tay.push(v.rut.pop()!);
  if (v.rut.length) v.doiThu.tay.push(v.rut.pop()!);
  lapBan(v);
  nham(v);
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
    [`Còn dư ${v.conNhat} lượt nhặt, cứ ${VAN.duNhat} lượt được 1`, Math.floor(v.conNhat / VAN.duNhat)],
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
  v.doiThu.nham = undefined;
  v.meHoac = undefined;
  v.thongKe.soMan++;
  if (dem) v.thongKe.soDem++;
  if (v.chang === VAN.soChang - 1 && dem) v.pha = "thang";
}

function haNhom(v: Van, ids: number[]): KetQua {
  const la = ids.map((id) => laTheoId(v, id));
  const g = gacMan(v);
  const kq = chamDiem(v, la);
  v.diem += kq.diem;
  v.lien++;
  v.dem.ha++;
  v.daHa.push({ loai: kq.loai, sac: kq.sac, con: la.map((l) => l.so), hanh: la.map((l) => l.hanh) });
  v.thongKe.bo++;
  if (kq.diem > v.thongKe.diemCao) Object.assign(v.thongKe, { diemCao: kq.diem, boCao: tenNhom(kq) });
  quet(v);

  v.tay = v.tay.filter((id) => !ids.includes(id));
  if (kq.chay.length) v.bo = v.bo.filter((l) => !kq.chay.includes(l.id));
  for (const l of la) {
    if (kq.chay.includes(l.id)) continue;
    if (l.hoa === "ban" && !l.banDaVe) {
      l.banDaVe = true;
      v.tay.push(l.id);
    } else v.phe.push(l.id);
  }
  if (v.diem >= mocHienTai(v)) {
    ketThucMan(v, false);
    return kq;
  }
  if (g === 9) for (const id of tron(v, [...v.tay]).slice(0, 2)) {
    const l = laTheoId(v, id);
    l.hanhGoc ??= l.hanh;
    l.hanh = chon(v, HANH.filter((h) => h !== l.hanh));
  }
  // Dần rình bài trên tay bạn, nên tay đổi thì nó cũng có thể nhắm lá khác.
  nham(v);
  xetHet(v);
  return kq;
}

/** Hết lượt nhặt mà trên tay không còn nhóm nào thì màn dừng ở đây. */
function xetHet(v: Van) {
  if (v.pha !== "choi" || (v.conNhat > 0 && v.ban.some((id) => id !== null))) return;
  if (cacNhom(v.tay.map((id) => laTheoId(v, id)), luatNhom(v)).length) return;
  if (coKhach(v, "coc-kien-troi") && v.diem >= mocHienTai(v) / 2) ketThucMan(v, true);
  else v.pha = "thua";
}

/** Đối thủ nhặt một lá, đủ nhóm thì hạ luôn. */
function dichDi(v: Van): NuocDi | undefined {
  const d = v.doiThu;
  const la = d.nham !== undefined && v.ban.includes(d.nham) ? d.nham : laNham(v);
  if (la === undefined) return;
  const o = v.ban.indexOf(la);
  v.ban[o] = null;
  laTheoId(v, la).up = false;
  d.tay.push(la);
  d.nham = undefined;
  const nuoc: NuocDi = { la, o };
  const n = nhomCuaDich(v);
  if (n) {
    const ids = n.la.map((l) => l.id);
    const them = coKhach(v, "thach-sanh") ? 0 : lamTron(mocMan(v, v.man) * VAN.dichHa[n.nhom.loai]);
    d.tay = d.tay.filter((id) => !ids.includes(id));
    v.phe.push(...ids);
    d.daHa++;
    d.them += them;
    nuoc.ha = { loai: n.nhom.loai, la: ids, them };
  }
  if (d.tay.length > VAN.dichTay) v.phe.push(d.tay.shift()!);
  return nuoc;
}

function nhatLa(v: Van, id: number, tha?: number): { giua: Van; nuoc: NuocDi[] } {
  const g = gacMan(v);
  const l = laTheoId(v, id);
  const o = v.ban.indexOf(id);
  const gianh = v.doiThu.nham === id;
  l.up = false;
  v.ban[o] = null;
  v.tay.push(id);
  if (tha !== undefined) {
    const t = laTheoId(v, tha);
    v.tay = v.tay.filter((x) => x !== tha);
    if (++v.daTha === 1 && coKhach(v, "tieu-phu") && v.bo.length > 10) {
      v.bo = v.bo.filter((x) => x !== t);
      v.loc += 3;
      (v.tin ??= []).push(`Tiều Phu đốn lá ${tenChi(t.so)} ${TEN_HANH[t.hanh]}, được 3 Lộc.`);
    } else v.ban[o] = tha;
    for (const k of [...v.khach]) if (!biTat(v, k)) KHACH[k.id].tha?.(v, k, t);
  }
  if (l.hoa !== "sim") v.conNhat--;
  v.nhatCuoi = id;
  v.lien = 0;
  for (const k of [...v.khach]) if (!biTat(v, k)) KHACH[k.id].nhat?.(v, k, l, gianh);
  quet(v);
  const giua = structuredClone(v);

  const nuoc: NuocDi[] = [];
  for (let i = 0; i < (g === 12 ? 2 : 1); i++) {
    const n = dichDi(v);
    if (n) nuoc.push(n);
  }
  if (g === 1 && l.hoa !== "sim" && (soLanNhat(v) - v.conNhat) % 3 === 0 && v.tay.length) {
    const mat = chon(v, v.tay);
    v.tay = v.tay.filter((x) => x !== mat);
    v.phe.push(mat);
    (v.tin ??= []).push(`Tí trộm mất lá ${tenChi(laTheoId(v, mat).so)} trên tay bạn.`);
  }
  lapBan(v);
  meHoac(v);
  nham(v);
  xetHet(v);
  return { giua, nuoc };
}

function xoayBan(v: Van) {
  const ids = v.ban.filter((id): id is number => id !== null);
  const la = ids.map((id) => laTheoId(v, id));
  v.conXoay--;
  v.ban.fill(null);
  for (const k of [...v.khach]) if (!biTat(v, k)) KHACH[k.id].xoay?.(v, k, la);
  quet(v);
  lapBan(v);
  // Trộn vào sau khi lấp, để lá vừa quét không quay lại ngay.
  for (const l of la) l.up = false;
  v.phe.push(...ids);
  if (v.ban.includes(null)) lapBan(v);
  nham(v);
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
const monSach = (v: Van, id: SachId): Mon => ({ ma: v.maKe++, loai: "sach", id, gia: GIA_LE.sach });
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
    else ra.push(monSach(v, chon(v, DS_SACH.filter((c) => !co.includes(c)))));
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
    // Luôn có sách của nhóm hay hạ nhất, để người chơi theo được một lối.
    const hay = nhomHay(v);
    g.mon = tron(v, [hay as SachId, ...tron(v, DS_SACH.filter((c) => c !== hay)).slice(0, xem - 1)]).map((c) => monSach(v, c));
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

const lenCap = (v: Van, c: SachId, n = 1) => void (v.cap[c] = (v.cap[c] ?? 0) + n);
function docSach(v: Van, c: SachId) {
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
  if (id === "khai-sang") for (const c of DS_SACH) lenCap(v, c);
  if (id === "xin-loc") lenCap(v, nhomHay(v), 2);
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
  | { t: "vaoMan" } | { t: "boQua" } | { t: "nhat"; la: number; tha?: number } | { t: "ha"; la: number[] } | { t: "xoay" } | { t: "xepTay"; la: number[] }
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
  switch (h.t) {
    case "vaoMan": return canPha("chonMan");
    case "boQua": return canPha("chonMan") ?? (v.man === 2 ? "Không bỏ qua được màn Đêm" : undefined);
    case "nhat":
      return canPha("choi") ?? (v.conNhat < 1 ? "Hết lượt nhặt" : !v.ban.includes(h.la) ? "Lá này không còn trên bàn" : h.tha !== undefined && !v.tay.includes(h.tha) ? "Lá không còn trên tay"
        : tayDay(v) && h.tha === undefined ? "Tay đã đầy, chọn 1 lá để thả về bàn" : !tayDay(v) && h.tha !== undefined ? "Tay còn chỗ, chưa cần thả lá" : undefined);
    case "ha":
      return canPha("choi") ?? (!h.la.length ? "Chọn các lá cùng dấu trên tay" : new Set(h.la).size !== h.la.length || h.la.some((x) => !v.tay.includes(x)) ? "Lá không còn trên tay"
        : !nhanNhom(h.la.map((x) => laTheoId(v, x)), luatNhom(v)) ? "Các lá này chưa thành nhóm" : undefined);
    case "xoay": return canPha("choi") ?? (v.conXoay < 1 ? "Hết lần xoay bàn" : v.conNhat < 1 ? "Hết lượt nhặt" : undefined);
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

/** Làm một hành động, trả về ván mới. Hạ nhóm thì kèm kết quả chấm điểm, nhặt lá thì kèm nước đi của đối thủ, để giao diện diễn lại. */
export function lam(cu: Van, h: HanhDong): { van: Van; ketQua?: KetQua; dich?: { giua: Van; nuoc: NuocDi[] }; loi?: string } {
  const loi = viSaoKhong(cu, h);
  if (loi) return { van: cu, loi };
  const v = structuredClone(cu);
  v.tin = undefined;
  let ketQua: KetQua | undefined;
  let dich: { giua: Van; nuoc: NuocDi[] } | undefined;
  switch (h.t) {
    case "vaoMan": batDauMan(v); break;
    case "boQua": {
      const q = v.qua[v.man];
      sangMan(v);
      if (q === "li-xi") v.loc += QUA_LOC;
      if (q === "mien-phi") v.mienPhi = true;
      if (q === "chat") v.choChat = true;
      if (q === "tiep-suc") v.tiepSuc = true;
      if (q === "luyen") lenCap(v, nhomHay(v), 3);
      if (q === "doi-gac") chonGac(v);
      if (QUA_GOI[q]) moGoi(v, QUA_GOI[q]);
      break;
    }
    case "nhat": dich = nhatLa(v, h.la, h.tha); break;
    case "ha": ketQua = haNhom(v, h.la); break;
    case "xoay": xoayBan(v); break;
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
  return { van: v, ketQua, dich };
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
