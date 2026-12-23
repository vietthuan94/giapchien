import { CHUC_NANG as CHUC_NANG_1, type ChucNangId } from "../giap/du-lieu.ts";
import {
  DS_HOA, DS_KHACH, DS_LUAT, GIA_CO, GIA_HANG, GOI, HANG_GHE, KHACH, SO, SO_CON, SO_HOA, SO_KHACH as S, SO_LA_BAY, TAI, TI_LE_GOI, TI_LE_HANG, TI_LE_MON,
  cotCua, hangCua, type GoiId, type Hoa3, type LuatId,
} from "./du-lieu.ts";

export type La = { id: number; so: number; hoa?: Hoa3; cong: number };
export type Khach = { ma: number; id: ChucNangId; tich: number; gia: number };
export type Mon = { ma: number; gia: number; ban?: boolean } & ({ loai: "khach"; id: ChucNangId } | { loai: "co"; so: number });
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type GoiMo = { id: GoiId; co: number[]; hoa: Hoa3[]; la: number[]; laMoi: La[] };
export type Pha = "hoi" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";

/** Một lượt gọi: từ lúc sân trống đến khi Chốt hoặc tan hội. `ghe[so]` là mã lá đang ngồi ghế của con số đó. */
export type Luot = {
  xap: number[];
  ghe: Record<number, number>; thuTu: number[]; // thuTu là các ghế theo thứ tự ngồi
  mo: number[]; // lá đang lật ra, chờ chọn
  luc: number; khi: number;
  phi: boolean; ga: number; giuNha: boolean; truoc?: number;
  meo: number; // Quạt của Mão, chỉ dùng trong lượt này
};
/** Chuyện vừa xảy ra ở lượt trước, để kể lại: lá sắp lật là gì, dừng có đúng lúc không. */
export type VuaRoi = { loai: "chot" | "tan" | "cuoi"; diem: number; keTiep: number[]; seTan: boolean; soCon: number };

export type Van = {
  phienBan: 1; hat: number; rng: number; maKe: number; ngay?: string;
  pha: Pha; nam: number; thang: number; loc: number;
  bo: La[]; cap: number[]; ran: number; khach: Khach[];
  luat: LuatId[]; gheGay: number[];
  diem: number; conLuot: number; daLuot: number; quat: number; cuoiDaDung: boolean;
  luot: Luot; vuaRoi?: VuaRoi;
  cho?: { mon: Mon[]; goi: GoiBay[]; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  ketHoi?: { thuong: number; du: number; lai: number; tam: number; to: number; cocCuu: boolean };
  thongKe: { soHoi: number; luotCao: number; dongNhat: number; kinHang: number; tan: number };
};

export type Buoc = { loai: "la" | "khach" | "hang" | "cot" | "tron" | "luat"; ghe?: number[]; ma?: number; chu: string; luc: number; khi: number; loc: number; quat: number };

// ---------- Ngẫu nhiên có hạt giống ----------

function ngau(v: Van): number {
  v.rng = (v.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(v.rng ^ (v.rng >>> 15), 1 | v.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const chon = <T>(v: Van, a: readonly T[]): T => a[Math.floor(ngau(v) * a.length)];
function tron<T>(v: Van, a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(ngau(v) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function theoTiLe<K extends string>(v: Van, t: Record<K, number>): K {
  const ds = Object.entries(t) as [K, number][];
  let x = ngau(v) * ds.reduce((s, [, n]) => s + n, 0);
  for (const [k, n] of ds) if ((x -= n) < 0) return k;
  return ds[0][0];
}

// ---------- Đọc trạng thái ----------

export const tenKhach = (id: ChucNangId) => CHUC_NANG_1[id].ten;
export const laTheoId = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;
export const hoiLon = (v: Van) => v.thang % 3 === 2;
export const luatNay = (v: Van): LuatId | undefined => (hoiLon(v) ? v.luat[Math.floor(v.thang / 3)] : undefined);
export const mocThang = (v: Van, thang = v.thang) => {
  const m = SO.moc[thang] * SO.nhanNam ** v.nam * 1.35 ** (v.nam * thang);
  return v.nam ? Number(m.toPrecision(2)) : m;
};
/** Nhân vật đang thức. Luật "im" làm nhân vật đầu chiếu ngủ quên. */
const thuc = (v: Van) => v.khach.filter((_, i) => !(i === 0 && luatNay(v) === "im"));
/** Lý Thông tính như nhân vật ngay bên trái, kể cả các tài không phải cộng điểm. */
const vaiCua = (v: Van, k: Khach): Khach | undefined => {
  let i = v.khach.indexOf(k);
  while (i >= 0 && v.khach[i].id === "ly-thong") i--;
  return i < 0 ? undefined : v.khach[i];
};
const soKhach = (v: Van, id: ChucNangId) => thuc(v).filter((k) => vaiCua(v, k)?.id === id).length;
export const tienLai = (v: Van) => Math.min(SO.laiToiDa, Math.floor(Math.max(0, v.loc) / SO.laiMoi));
export const giaDoiHang = (v: Van) => SO.giaDoiHang + (v.cho?.doiHang ?? 0);
export const giaBanLai = (gia: number) => Math.max(1, Math.floor(gia / 2));
export const giaThat = (v: Van, gia: number) => (v.khach.some((k) => k.id === "ong-dia") && v.cho && !v.cho.daMua ? Math.max(1, Math.floor(gia / 2)) : gia);
export const soLat = (v: Van) => SO.lat + (v.luot.phi ? 1 : 0);
/** Quạt đang có: Quạt của hội cộng Quạt Mão cho riêng lượt này. */
export const soQuat = (v: Van) => v.quat + v.luot.meo;
export const dungDuocQuat = (v: Van) => soQuat(v) > 0 && luatNay(v) !== "gio";

/** Ghế mà lá này sẽ ngồi, hoặc undefined nếu trùng. */
export function gheCho(v: Van, l: La): number | undefined {
  const trong = (so: number) => v.luot.ghe[so] === undefined && !v.gheGay.includes(so);
  if (trong(l.so)) return l.so;
  if (l.hoa !== "cuc" && !(l.so === 5 && soKhach(v, "hoa-than"))) return;
  // Ngồi nhờ: chọn hàng sắp kín nhất.
  const daNgoi = (so: number) => HANG_GHE[hangCua(so)].filter((x) => v.luot.ghe[x] !== undefined).length;
  return HANG_GHE.flat().filter(trong).sort((a, b) => daNgoi(b) - daNgoi(a) || a - b)[0];
}

/** Khả năng lần lật tới toàn lá trùng, từ 0 đến 1. */
export function nguyCo(v: Van): number {
  const ds = v.luot.xap;
  const trung = ds.filter((id) => gheCho(v, laTheoId(v, id)) === undefined).length;
  const n = Math.min(soLat(v), ds.length);
  let p = 1;
  for (let i = 0; i < n; i++) p *= Math.max(0, trung - i) / (ds.length - i);
  return n ? p : 1;
}
/** Tiên Tri thấy trước một lá. */
export const laThayTruoc = (v: Van): La | undefined =>
  (v.pha === "choi" && !v.luot.mo.length && soKhach(v, "tien-tri") && v.luot.xap.length >= soLat(v) ? laTheoId(v, v.luot.xap.at(-1)!) : undefined);

// ---------- Mở ván ----------

const luotTrong = (): Luot => ({ xap: [], ghe: {}, thuTu: [], mo: [], luc: 0, khi: 0, phi: false, ga: 0, giuNha: false, meo: 0 });

export function vanMoi(hat: number, ngay?: string): Van {
  const v: Van = {
    phienBan: 1, hat, rng: hat | 0, maKe: 1, ngay, pha: "hoi", nam: 0, thang: 0, loc: SO.loc,
    bo: [], cap: Array(SO_CON + 1).fill(0), ran: 0, khach: [], luat: [], gheGay: [],
    diem: 0, conLuot: SO.luot, daLuot: 0, quat: SO.quat, cuoiDaDung: false, luot: luotTrong(),
    thongKe: { soHoi: 0, luotCao: 0, dongNhat: 0, kinHang: 0, tan: 0 },
  };
  for (let so = 1; so <= SO_CON; so++) for (let i = 0; i < SO.banSao; i++) v.bo.push({ id: v.maKe++, so, cong: 0 });
  v.luat = tron(v, [...DS_LUAT]).slice(0, 4);
  vaoThang(v);
  return v;
}

function vaoThang(v: Van) {
  v.pha = "hoi";
  v.vuaRoi = undefined;
  v.diem = 0;
  v.gheGay = luatNay(v) === "ghe" ? [chon(v, HANG_GHE.flat())] : [];
}

function moLuot(v: Van) {
  const l = (v.luot = luotTrong());
  l.xap = tron(v, v.bo.map((x) => x.id));
  const gao = l.xap.filter((id) => laTheoId(v, id).hoa === "gao").slice(0, SO.lat);
  l.xap = [...l.xap.filter((id) => !gao.includes(id)), ...gao];
}

function batDauHoi(v: Van) {
  v.pha = "choi";
  v.diem = 0;
  v.daLuot = 0;
  v.cuoiDaDung = false;
  v.conLuot = SO.luot + soKhach(v, "thach-sanh") * S.sanhLuot - (luatNay(v) === "voi" ? 1 : 0);
  v.quat = SO.quat + soKhach(v, "tay-tran") * S.tayTranQuat;
  moLuot(v);
}

// ---------- Trong một lượt ----------

/** Lá không được chọn quay về xếp hàng, xấp trộn lại. */
function veXap(v: Van, ids: number[]) {
  v.luot.xap = tron(v, [...v.luot.xap, ...ids]);
}
function rutMo(v: Van) {
  const l = v.luot;
  const n = soLat(v);
  l.mo = l.xap.splice(-n).reverse();
}
const coCho = (v: Van) => v.luot.mo.some((id) => gheCho(v, laTheoId(v, id)) !== undefined);

function ngoiVao(v: Van, id: number): Buoc[] {
  const l = v.luot;
  const la = laTheoId(v, id);
  const ghe = gheCho(v, la)!;
  const buoc: Buoc[] = [];
  const ghi = (loai: Buoc["loai"], x: { luc?: number; khi?: number; nhan?: number; loc?: number; quat?: number; chu?: string; ghe?: number[]; ma?: number }) => {
    const { luc = 0, khi = 0, nhan = 1, loc = 0, quat = 0, chu } = x;
    if (!luc && !khi && !loc && !quat && nhan === 1 && !chu) return;
    l.luc += luc;
    l.khi = Math.round((l.khi + khi) * nhan);
    v.loc += loc;
    l.meo += quat;
    buoc.push({
      loai, ghe: x.ghe, ma: x.ma, luc: l.luc, khi: l.khi, loc: v.loc, quat: soQuat(v),
      chu: [chu, luc && `+${luc} Lực`, khi && `+${khi} Khí`, nhan !== 1 && `×${String(nhan).replace(".", ",")} Khí`, loc && `+${loc} Lộc`, quat && `+${quat} Quạt`].filter(Boolean).join(", "),
    });
  };

  veXap(v, l.mo.filter((x) => x !== id));
  l.mo = [];
  l.phi = false;
  l.ghe[ghe] = id;
  l.thuTu.push(ghe);
  const thu = l.thuTu.length;
  const cap = luatNay(v) === "co" ? 0 : v.cap[la.so];

  // 1. Điểm ngồi vào, cùng hoa trên lá.
  ghi("la", {
    ghe: [ghe],
    luc: SO.lucGoc + cap * SO.capLuc + l.ga + la.cong + (la.hoa === "sen" ? SO_HOA.sen : 0),
    khi: SO.khiGoc + cap * SO.capKhi + (la.hoa === "dao" ? SO_HOA.dao : 0),
    loc: la.hoa === "mai" ? SO_HOA.mai : 0,
  });

  // 2. Tài của con. Thân mượn tài của con ngồi ngay trước.
  const vai = la.so === 9 ? l.truoc : la.so;
  for (let i = 0; i < (la.hoa === "lan" ? 2 : 1); i++) {
    const g = { ghe: [ghe] };
    switch (vai) {
      case 1: ghi("la", { ...g, loc: TAI.chuot }); break;
      case 2: ghi("la", { ...g, luc: TAI.trau }); break;
      case 3: ghi("la", { ...g, khi: TAI.ho }); break;
      case 4: ghi("la", { ...g, quat: TAI.meo }); break;
      case 5: ghi("la", { ...g, khi: TAI.rong * (thu - 1) }); break;
      case 6: ghi("la", { ...g, luc: TAI.ran + v.ran }); v.ran += TAI.ranLon; break;
      case 7: l.phi = true; ghi("la", { ...g, chu: "Lật kế 3 lá" }); break;
      case 8: ghi("la", { ...g, luc: TAI.de * (HANG_GHE[hangCua(ghe)].filter((x) => l.ghe[x] !== undefined).length - 1) }); break;
      case 10: l.ga += TAI.ga; ghi("la", { ...g, chu: `Con sau +${l.ga} Lực` }); break;
      case 11: l.giuNha = true; ghi("la", { ...g, chu: "Giữ nhà" }); break;
      case 12: ghi("la", { ...g, luc: TAI.heo * Math.max(0, v.loc) }); break;
    }
  }
  l.truoc = vai;
  if (la.hoa === "huong-duong") la.cong += SO_HOA.huongDuong;

  // 3. Nhân vật giúp ngay khi có con ngồi vào.
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k)?.id;
    if (vk === "dam-cuoi-chuot" && la.so === 1) ghi("khach", { ma: k.ma, khi: S.chuotKhi });
    if (vk === "ong-tao" && thu >= S.taoTu) ghi("khach", { ma: k.ma, khi: S.taoKhi });
  }
  if (la.hoa === "quynh" && thu >= SO_HOA.quynhTu) ghi("la", { ghe: [ghe], nhan: SO_HOA.quynhNhan });

  // 4. Ngồi kín hàng, kín cột, đủ mười hai.
  const du = (ds: number[]) => ds.every((x) => l.ghe[x] !== undefined);
  const hang = HANG_GHE[hangCua(ghe)];
  if (du(hang) && !(luatNay(v) === "mua" && hangCua(ghe) === 1)) {
    v.thongKe.kinHang++;
    ghi("hang", { ghe: hang, nhan: soKhach(v, "rong-tien") ? S.rongNhan ** soKhach(v, "rong-tien") : SO.nhanHang });
    for (const k of thuc(v)) if (vaiCua(v, k)?.id === "tho-ren") ghi("khach", { ma: k.ma, luc: S.renLuc, loc: S.renLoc });
  }
  const cot = HANG_GHE.map((h) => h[cotCua(ghe)]);
  if (du(cot)) for (const k of thuc(v)) if (vaiCua(v, k)?.id === "xoay-can-khon") ghi("cot", { ghe: cot, ma: k.ma, nhan: S.cotNhan });
  if (thu === SO_CON) ghi("tron", { ghe: HANG_GHE.flat(), nhan: SO.nhanTron });
  return buoc;
}

/** Hết ghế trống thì không lật thêm được, chỉ còn Chốt. */
export const dayGhe = (v: Van) => v.luot.thuTu.length + v.gheGay.length >= SO_CON;

/** Nhân vật cộng điểm lúc Chốt, từ đầu chiếu đến cuối chiếu. */
function tinhChot(v: Van): { buoc: Buoc[]; diem: number } {
  const l = v.luot;
  let { luc, khi } = l;
  const buoc: Buoc[] = [];
  const ghi = (ma: number, dl: number, dk: number, nhan = 1) => {
    if (!dl && !dk && nhan === 1) return;
    luc += dl;
    khi = Math.round((khi + dk) * nhan);
    buoc.push({ loai: "khach", ma, luc, khi, loc: v.loc, quat: soQuat(v), chu: [dl && `+${dl} Lực`, dk && `+${dk} Khí`, nhan !== 1 && `×${nhan} Khí`].filter(Boolean).join(", ") });
  };
  const gap = v.khach.some((k) => k.id === "son-tinh") && v.khach.some((k) => k.id === "thuy-tinh") ? 2 : 1;
  const trongHang = (h: number) => HANG_GHE[h].filter((x) => l.ghe[x] !== undefined).length;
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k);
    switch (vk?.id) {
      case "dot-kich": if (v.daLuot === 0) ghi(k.ma, 0, S.dotKichKhi); break;
      case "mai-an-tiem": ghi(k.ma, vk.tich, 0); break;
      case "son-tinh": ghi(k.ma, trongHang(0) * S.sonTinhLuc * gap, 0); break;
      case "thuy-tinh": ghi(k.ma, trongHang(2) * S.thuyTinhLuc * gap, 0); break;
      case "thanh-giong": ghi(k.ma, 0, vk.tich); break;
      case "trang-quynh": if (l.thuTu.length <= S.quynhCon) ghi(k.ma, 0, 0, S.quynhNhan); break;
    }
  }
  let diem = luc * khi;
  const luat = luatNay(v);
  if ((luat === "trong" && v.daLuot === 0) || (luat === "kho" && l.thuTu.length < 6)) {
    diem = Math.ceil(diem / 2);
    buoc.push({ loai: "luat", chu: "Nửa điểm", luc, khi, loc: v.loc, quat: soQuat(v) });
  }
  return { buoc, diem };
}

function hetLuot(v: Van, loai: VuaRoi["loai"], diem: number) {
  const l = v.luot;
  const keTiep = loai === "chot" && !dayGhe(v) ? l.xap.slice(-soLat(v)).reverse() : [];
  v.vuaRoi = { loai, diem, keTiep, seTan: keTiep.length > 0 && keTiep.every((id) => gheCho(v, laTheoId(v, id)) === undefined), soCon: l.thuTu.length };
  v.diem += diem;
  v.conLuot--;
  v.daLuot++;
  v.thongKe.luotCao = Math.max(v.thongKe.luotCao, diem);
  v.thongKe.dongNhat = Math.max(v.thongKe.dongNhat, l.thuTu.length);
  const moc = mocThang(v);
  if (v.diem >= moc) ketHoi(v, false);
  else if (v.conLuot > 0) moLuot(v);
  else if (v.khach.some((k) => k.id === "coc-kien-troi") && v.diem >= (moc * S.cocPhanTram) / 100) ketHoi(v, true);
  else v.pha = "thua";
}

function ketHoi(v: Van, cocCuu: boolean) {
  for (const k of v.khach) if (k.id === "thanh-giong") k.tich += S.giongKhi;
  if (cocCuu) v.khach = v.khach.filter((k) => k.id !== "coc-kien-troi");
  v.thongKe.soHoi++;
  v.ketHoi = {
    thuong: SO.thuong[v.thang % 3], du: v.conLuot, lai: tienLai(v), tam: v.khach.some((k) => k.id === "co-tam") ? v.quat * S.tamLoc : 0,
    to: v.diem >= mocThang(v) * SO.gapHoiTo ? SO.thuongHoiTo : 0, cocCuu,
  };
  v.pha = v.thang === SO.soThang - 1 ? "thang" : "tongKet";
}

/** Lật ra toàn lá trùng mà không còn Quạt: tan hội. */
function tanHoi(v: Van): Ket {
  const lat = [...v.luot.mo];
  if (!v.cuoiDaDung && soKhach(v, "chu-cuoi")) {
    v.cuoiDaDung = true;
    const k = tinhChot(v);
    hetLuot(v, "cuoi", k.diem);
    return { loai: "cuoi", buoc: k.buoc, diem: k.diem, lat };
  }
  v.thongKe.tan++;
  const diem = v.luot.giuNha ? Math.ceil((v.luot.luc * v.luot.khi * TAI.choGiu) / 100) : 0;
  hetLuot(v, "tan", diem);
  return { loai: "tan", buoc: [], diem, lat };
}

// ---------- Chợ ----------

function khachMoi(v: Van, tranh: ChucNangId[]): ChucNangId | undefined {
  const con = DS_KHACH.filter((id) => !tranh.includes(id) && !v.khach.some((k) => k.id === id));
  if (!con.length) return;
  const hang = theoTiLe(v, TI_LE_HANG);
  const dung = con.filter((id) => KHACH[id].hang === hang);
  return chon(v, dung.length ? dung : con);
}
function bayMon(v: Van): Mon[] {
  const mon: Mon[] = [];
  for (let i = 0; i < 3; i++) {
    const daCo = mon.flatMap((m) => (m.loai === "khach" ? [m.id] : []));
    const id = i === 0 || theoTiLe(v, TI_LE_MON) === "khach" ? khachMoi(v, daCo) : undefined;
    if (id) mon.push({ ma: v.maKe++, loai: "khach", id, gia: GIA_HANG[KHACH[id].hang] });
    else mon.push({ ma: v.maKe++, loai: "co", gia: GIA_CO, so: chon(v, HANG_GHE.flat().filter((s) => !mon.some((m) => m.loai === "co" && m.so === s))) });
  }
  return mon;
}
function moCho(v: Van) {
  const goi: GoiBay[] = [];
  while (goi.length < 2) {
    const id = theoTiLe(v, TI_LE_GOI);
    if (goi.some((g) => g.id === id) || (id === "goi-tien" && v.bo.length <= SO.boToiThieu)) continue;
    goi.push({ ma: v.maKe++, id, gia: GOI[id].gia });
  }
  v.cho = { mon: bayMon(v), goi, doiHang: 0, daMua: false };
  v.pha = "cho";
}
function moGoi(v: Van, id: GoiId) {
  const bay = () => tron(v, v.bo.map((l) => l.id)).slice(0, SO_LA_BAY).sort((a, b) => laTheoId(v, a).so - laTheoId(v, b).so);
  const con = tron(v, HANG_GHE.flat()).slice(0, 3);
  v.goi = {
    id,
    co: id === "goi-co" ? con : [],
    hoa: id === "goi-hoa" ? tron(v, [...DS_HOA]).slice(0, 3) : [],
    la: id === "goi-hoa" || id === "goi-tien" ? bay() : [],
    laMoi: id === "goi-moi" ? con.map((so) => ({ id: v.maKe++, so, cong: 0, hoa: chon(v, DS_HOA) })) : [],
  };
  v.pha = "goi";
}
function dongGoi(v: Van) {
  v.goi = undefined;
  v.pha = "cho";
}

// ---------- Hành động ----------

export type HanhDong =
  | { t: "vaoHoi" } | { t: "lat" } | { t: "ngoi"; la: number } | { t: "quat" } | { t: "chot" } | { t: "nhanThuong" } | { t: "sangNam" }
  | { t: "mua"; ma: number } | { t: "muaGoi"; ma: number } | { t: "doiHang" } | { t: "roiCho" }
  | { t: "anCo"; so: number } | { t: "themLa"; la: number } | { t: "ganHoa"; hoa: Hoa3; la: number } | { t: "tienLa"; la: number } | { t: "boGoi" }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] };

/** Kết quả để giao diện diễn lại. "ngoi" là vừa có con ngồi vào, ba loại còn lại là hết lượt. `lat` là các lá làm tan hội. */
export type Ket = { loai: "ngoi" | "chot" | "tan" | "cuoi"; buoc: Buoc[]; diem: number; lat?: number[] };

export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (p: Pha) => (v.pha === p ? undefined : "Chưa làm được lúc này");
  const du = (gia: number) => (v.loc < giaThat(v, gia) ? "Không đủ Lộc" : undefined);
  switch (h.t) {
    case "vaoHoi": return canPha("hoi");
    case "lat": return canPha("choi") ?? (v.luot.mo.length ? "Chọn một lá trước đã" : dayGhe(v) ? "Đủ ghế rồi, bấm Chốt" : undefined);
    case "ngoi": return canPha("choi") ?? (!v.luot.mo.includes(h.la) ? "Lá này chưa lật" : gheCho(v, laTheoId(v, h.la)) === undefined ? "Ghế này đã có con ngồi" : undefined);
    case "quat": return canPha("choi") ?? (!v.luot.mo.length ? "Lật bài trước đã" : luatNay(v) === "gio" ? "Gió bấc, không quạt được" : soQuat(v) < 1 ? "Hết Quạt" : undefined);
    case "chot": return canPha("choi") ?? (v.luot.mo.length ? "Chọn một lá trước đã" : !v.luot.thuTu.length ? "Chưa có con nào vào hội" : undefined);
    case "nhanThuong": return canPha("tongKet");
    case "sangNam": return canPha("thang");
    case "mua": {
      const m = v.cho?.mon.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!m || m.ban ? "Món này đã bán" : du(m.gia) ?? (m.loai === "khach" && v.khach.length >= SO.choChieu ? "Chiếu hết chỗ, bán bớt 1 nhân vật" : undefined));
    }
    case "muaGoi": {
      const g = v.cho?.goi.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!g || g.ban ? "Gói đã bán" : du(g.gia));
    }
    case "doiHang": return canPha("cho") ?? (v.loc < giaDoiHang(v) ? "Không đủ Lộc" : undefined);
    case "roiCho": return canPha("cho");
    case "anCo": return canPha("goi") ?? (v.goi!.co.includes(h.so) ? undefined : "Không có phần này");
    case "themLa": return canPha("goi") ?? (v.goi!.laMoi.some((l) => l.id === h.la) ? undefined : "Không có lá này");
    case "ganHoa": return canPha("goi") ?? (!v.goi!.hoa.includes(h.hoa) ? "Chọn 1 bông hoa" : !v.goi!.la.includes(h.la) ? "Chọn 1 lá để gắn" : undefined);
    case "tienLa": return canPha("goi") ?? (v.goi!.id !== "goi-tien" || !v.goi!.la.includes(h.la) ? "Chọn 1 lá để tiễn" : undefined);
    case "boGoi": return canPha("goi");
    case "banKhach": return v.pha === "choi" && v.luot.thuTu.length ? "Hết lượt mới bán được" : v.khach.some((k) => k.ma === h.ma) ? undefined : "Không có lá này";
    case "xepKhach": return h.ma.length === v.khach.length && v.khach.every((k) => h.ma.includes(k.ma)) ? undefined : "Không xếp được";
  }
}

/** Làm một hành động, trả về ván mới. */
export function lam(cu: Van, h: HanhDong): { van: Van; ket?: Ket; loi?: string } {
  const loi = viSaoKhong(cu, h);
  if (loi) return { van: cu, loi };
  const v = structuredClone(cu);
  let ket: Ket | undefined;
  switch (h.t) {
    case "vaoHoi": batDauHoi(v); break;
    case "lat":
      rutMo(v);
      if (!coCho(v) && !dungDuocQuat(v)) ket = tanHoi(v);
      break;
    case "quat":
      if (v.luot.meo) v.luot.meo--;
      else v.quat--;
      veXap(v, v.luot.mo);
      rutMo(v);
      if (!coCho(v) && !dungDuocQuat(v)) ket = tanHoi(v);
      break;
    case "ngoi":
      ket = { loai: "ngoi", buoc: ngoiVao(v, h.la), diem: 0 };
      break;
    case "chot": {
      const k = tinhChot(v);
      ket = { loai: "chot", ...k };
      for (const x of v.khach) if (x.id === "mai-an-tiem") x.tich += S.tiemLon;
      hetLuot(v, "chot", k.diem);
      break;
    }
    case "nhanThuong": {
      const k = v.ketHoi!;
      v.loc += k.thuong + k.du + k.lai + k.tam + k.to;
      v.ketHoi = undefined;
      moCho(v);
      break;
    }
    case "sangNam": {
      const k = v.ketHoi!;
      v.loc += k.thuong + k.du + k.lai + k.tam + k.to;
      v.ketHoi = undefined;
      v.nam++;
      v.thang = -1;
      v.luat = tron(v, [...DS_LUAT]).slice(0, 4);
      moCho(v);
      break;
    }
    case "mua": {
      const m = v.cho!.mon.find((x) => x.ma === h.ma)!;
      v.loc -= giaThat(v, m.gia);
      m.ban = true;
      v.cho!.daMua = true;
      if (m.loai === "khach") v.khach.push({ ma: m.ma, id: m.id, tich: 0, gia: m.gia });
      else v.cap[m.so]++;
      break;
    }
    case "muaGoi": {
      const g = v.cho!.goi.find((x) => x.ma === h.ma)!;
      v.loc -= giaThat(v, g.gia);
      g.ban = true;
      v.cho!.daMua = true;
      moGoi(v, g.id);
      break;
    }
    case "doiHang":
      v.loc -= giaDoiHang(v);
      v.cho!.doiHang++;
      v.cho!.mon = bayMon(v);
      break;
    case "roiCho":
      v.cho = undefined;
      v.thang++;
      vaoThang(v);
      break;
    case "anCo": v.cap[h.so]++; dongGoi(v); break;
    case "themLa": v.bo.push(v.goi!.laMoi.find((l) => l.id === h.la)!); dongGoi(v); break;
    case "ganHoa": laTheoId(v, h.la).hoa = h.hoa; dongGoi(v); break;
    case "tienLa": v.bo = v.bo.filter((l) => l.id !== h.la); dongGoi(v); break;
    case "boGoi": dongGoi(v); break;
    case "banKhach": {
      const k = v.khach.find((x) => x.ma === h.ma)!;
      v.loc += giaBanLai(k.gia);
      v.khach = v.khach.filter((x) => x !== k);
      break;
    }
    case "xepKhach": v.khach = h.ma.map((ma) => v.khach.find((k) => k.ma === ma)!); break;
  }
  return { van: v, ket };
}
