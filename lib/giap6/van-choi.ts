/** Luật và diễn biến ván Giáp 6. Hàm `lam` nhận ván cũ và một hành động, trả về ván mới, không đụng tới ván cũ. */
import {
  CHON_TOI_DA, CHO_THEO_MUA, CON, DOAN_BE_NHO, DS_HOA, DS_LUAT, DS_MAU, GIA_CO, GOI, SO, SO_CON_BAY, SO_HOA, SO_LA_BAY, SO_TAI, THEM_BAN, TI_LE_GOI,
  type GoiId, type Hoa6, type LuatId, type Mau,
} from "./du-lieu.ts";
import { tenChi } from "../giap/du-lieu.ts";
import { DS_KHACH, KHACH, giaBanLai, giaKhach, type KhachId, type S, type Them } from "./khach.ts";
import type { GoiBay, Khach, La, Mon, Pha, Van } from "./kieu.ts";

export { giaBanLai };
export type { GoiBay, GoiMo, Khach, La, Mon, Pha, Van } from "./kieu.ts";

/** Một bước cộng điểm để giao diện diễn lại. `o` là chỗ đứng của con đang ăn điểm, `luc`, `khi` là số sau bước này. */
export type Buoc = { loai: "la" | "mau" | "tai" | "khach" | "luat"; o?: number; ma?: number; chu: string; luc: number; khi: number; loc: number };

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

export const laTheoId = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;
export const hoiLon = (v: Van) => v.thang % 3 === 2;
/** Trở ngại đang có tác dụng. Gươm Thuận Thiên bỏ qua mọi trở ngại. */
export const luatNay = (v: Van): LuatId | undefined => (hoiLon(v) && !v.khach.some((k) => k.id === "le-loi") ? v.luat[Math.floor(v.thang / 3)] : undefined);
export const mocThang = (v: Van, thang = v.thang) => {
  const m = SO.moc[thang] * SO.nhanNam ** v.nam * 1.35 ** (v.nam * thang);
  return v.nam ? Number(m.toPrecision(2)) : m;
};
/** Nhân vật đang thức. Trở ngại "im" làm nhân vật đầu chiếu ngủ quên. */
const thuc = (v: Van) => (luatNay(v) === "im" ? v.khach.slice(1) : v.khach);
/** Lý Thông tính như nhân vật ngay bên phải. */
export const vaiCua = (v: Van, k: Khach): Khach | undefined => {
  let i = v.khach.indexOf(k);
  while (v.khach[i]?.id === "ly-thong") i++;
  return v.khach[i];
};
const vaiThuc = (v: Van) => thuc(v).flatMap((k) => { const vai = vaiCua(v, k); return vai ? [{ k, vai }] : []; });
const coVai = (v: Van, id: KhachId) => vaiThuc(v).some((x) => x.vai.id === id);
const themKhung = (v: Van, gi: "dat" | "quat" | "tay") => vaiThuc(v).reduce((t, { vai }) => t + (KHACH[vai.id].them?.[gi] ?? 0), 0);

export const tienLai = (v: Van) => Math.min(SO.laiToiDa, Math.floor(Math.max(0, v.loc) / SO.laiMoi));
export const giaDoiHang = (v: Van) => (v.cho?.doiHang === 0 && v.khach.some((k) => k.id === "ba-ban-nuoc") ? 0 : SO.giaDoiHang + (v.cho?.doiHang ?? 0));
export const soDat = (v: Van) => SO.dat + themKhung(v, "dat") - (luatNay(v) === "voi" ? 2 : 0);
export const soQuat = (v: Van) => (luatNay(v) === "gio" ? 0 : SO.quat + themKhung(v, "quat"));
export const soTay = (v: Van) => SO.tay + themKhung(v, "tay") - (luatNay(v) === "chat" ? 1 : 0);
export const soDoanDay = (v: Van) => (luatNay(v) === "cau" ? DOAN_BE_NHO : SO.doanDay);
/** Con giáp này mạnh thêm mấy cấp: tuổi của người chơi tính sẵn một cấp. */
export const capCua = (v: Van, con: number) => (v.cap[con] ?? 0) + (con === v.tuoi ? 1 : 0);
/** Tài của con giáp có dùng được không. */
export const coTai = (v: Van) => luatNay(v) !== "met";

// ---------- Thứ tự qua sông ----------

/** Các cách đổi luật đang có trên chiếu. */
export type Bien = { tai: boolean; lui: boolean; doi: boolean; than: boolean; ti: boolean; vong: boolean; tuDo: boolean; nhuom: boolean };
export const bienCua = (v: Van): Bien => {
  const vai = new Set(vaiThuc(v).map((x) => x.vai.id));
  return {
    tai: coTai(v), lui: vai.has("cau-khi"), doi: vai.has("doi-dua"), than: vai.has("khi-bat-chuoc"), ti: vai.has("dam-cuoi-chuot"),
    vong: vai.has("xoay-can-khon"), tuDo: vai.has("tru-troi"), nhuom: vai.has("tho-nhuom"),
  };
};
/** Con `sau` có được đi ngay sau con `truoc` không. */
export const noiDuoc = (b: Bien, truoc: number, sau: number) =>
  sau > truoc || b.tuDo || (b.tai && (sau === 5 || (sau === 8 && truoc === 8))) || (b.lui && sau === truoc - 1) || (b.doi && sau === truoc)
  || (b.than && sau === 9) || (b.ti && sau === 1) || (b.vong && truoc >= 10 && sau <= 3);
const tonLuot = (v: Van, la: La) => !(la.so === 7 && coTai(v));
/** Hết lượt thì chỉ còn Ngọ đi được, vì không tốn lượt. */
const conLuot = (v: Van, la: La) => v.conDat > 0 || !tonLuot(v, la);
export const diDuoc = (v: Van, id: number, b = bienCua(v)) =>
  conLuot(v, laTheoId(v, id)) && (!v.doan.length || noiDuoc(b, laTheoId(v, v.doan.at(-1)!).so, laTheoId(v, id).so));

const NHOM_MAU: Record<Mau, number> = { hoa: 0, tho: 0, kim: 1, moc: 2, thuy: 2 };
export const laMau = (b: Bien, l: La, m: Mau) => l.hoa === "cuc" || (b.tai && l.so === 6) || l.mau === m || (b.nhuom && NHOM_MAU[l.mau] === NHOM_MAU[m]);
export const cungMau = (b: Bien, x: La, y: La) => laMau(b, x, y.mau) || laMau(b, y, x.mau);

// ---------- Mở ván ----------

export function vanMoi(hat: number, tuoi: number, hop: KhachId[] = DS_KHACH, ngay?: string): Van {
  const v: Van = {
    phienBan: 1, hat, rng: hat | 0, maKe: 1, ngay, tuoi, pha: "hoi", nam: 0, thang: 0, loc: SO.loc,
    bo: [], cap: {}, khach: [], hop, luat: [],
    diem: 0, conDat: 0, conQuat: 0, soDoan: 0, tay: [], xap: [], doan: [],
    thongKe: { soHoi: 0, anCao: 0, doanDai: 0 },
  };
  for (const so of CON) for (const mau of DS_MAU) v.bo.push({ id: v.maKe++, so, mau, cong: 0 });
  v.luat = tron(v, [...DS_LUAT]).slice(0, 4);
  vaoThang(v);
  return v;
}

function vaoThang(v: Van) {
  v.pha = "hoi";
  v.diem = 0;
  v.doan = [];
  v.tay = [];
  v.phao = false;
  // Chọn sẵn màu phai theo luật gốc, để có Gươm Thuận Thiên hay không thì ván cũng ra như nhau.
  const luat = hoiLon(v) ? v.luat[Math.floor(v.thang / 3)] : undefined;
  v.mauPhai = luat === "phai" ? chon(v, DS_MAU) : undefined;
}

function rut(v: Van, them = 0) {
  const du = Math.max(soTay(v), v.tay.length) + them;
  while (v.tay.length < du) {
    if (!v.xap.length) {
      const dung = new Set([...v.tay, ...v.doan]);
      v.xap = tron(v, v.bo.map((l) => l.id).filter((id) => !dung.has(id)));
      if (!v.xap.length) return;
    }
    v.tay.push(v.xap.pop()!);
  }
}

function batDauHoi(v: Van) {
  v.pha = "choi";
  for (const k of [...v.khach]) if (v.khach.includes(k)) KHACH[k.id].vaoHoi?.(v, k, () => ngau(v));
  v.conDat = soDat(v);
  v.conQuat = soQuat(v);
  v.soDoan = 0;
  v.xap = tron(v, v.bo.map((l) => l.id));
  rut(v);
}

// ---------- Đi và về đích ----------

const VIET_SO = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const soChu = (n: number) => VIET_SO.format(n);
/** Viết phần cộng thêm thành chữ. */
export const chuThem = (t: Them) =>
  [t.l && `+${soChu(t.l)} Lực`, t.k && `+${soChu(t.k)} Khí`, t.x && t.x !== 1 && `×${soChu(t.x)} Khí`, t.loc && `+${t.loc} Lộc`].filter(Boolean).join(", ");
const nhanKhi = (khi: number, t: Them) => Math.ceil(Number(((khi + (t.k ?? 0)) * (t.x ?? 1)).toFixed(4)));

/** Phần tài cộng điểm của một con lúc về đích. Các tài khác có tác dụng ngay lúc bước xuống sông. */
function taiCua(doan: La[], i: number): Them | undefined {
  switch (doan[i].so) {
    case 1: return { k: SO_TAI.ti };
    case 2: return { l: SO_TAI.suu };
    case 3: return i === 0 ? { l: SO_TAI.dan } : undefined;
    case 4: return doan.some((l) => l.so === 1) ? { k: SO_TAI.mao } : undefined;
  }
}

/** Tính điểm một đoàn: từng con từ đầu tới cuối, rồi nhân vật từ trái sang phải. Có cộng Lộc vào `v`. */
export function tinhDoan(v: Van, doan = v.doan.map((id) => laTheoId(v, id))): { buoc: Buoc[]; diem: number; s: S } {
  const b = bienCua(v);
  const ds = vaiThuc(v);
  const cung = doan.map((l, i) => i > 0 && cungMau(b, doan[i - 1], l));
  const s: S = { v, doan, capMau: cung.filter(Boolean).length, mau: (l, m) => laMau(b, l, m) };
  const buoc: Buoc[] = [];
  let luc = 0, khi = 0;
  const ghi = (nguon: Pick<Buoc, "loai" | "o" | "ma">, t: Them | undefined | false) => {
    const chu = t && chuThem(t);
    if (!t || !chu) return;
    luc += t.l ?? 0;
    khi = nhanKhi(khi, t);
    v.loc += t.loc ?? 0;
    buoc.push({ ...nguon, chu, luc, khi, loc: v.loc });
  };
  const phai = luatNay(v) === "phai" ? v.mauPhai : undefined;
  const mauThem = luatNay(v) !== "mua";
  const anDiem = (i: number) => {
    const la = doan[i];
    if (la.mau === phai) return;
    const cap = capCua(v, la.so);
    const lap = 1 + (la.hoa === "lan" ? 1 : 0) + ds.reduce((t, { vai }) => t + (KHACH[vai.id].lap?.(la, s, i) ?? 0), 0);
    for (let n = 0; n < lap; n++) {
      ghi({ loai: "la", o: i }, {
        l: SO.lucCon + la.cong + cap * SO.capLuc + (la.hoa === "sen" ? SO_HOA.sen : 0), k: i + 1 + cap * SO.capKhi + (la.hoa === "dao" ? SO_HOA.dao : 0),
        x: la.hoa === "quynh" ? SO_HOA.quynh : 1, loc: la.hoa === "mai" ? SO_HOA.mai : 0,
      });
      if (cung[i] && mauThem) ghi({ loai: "mau", o: i }, { k: SO.khiMau });
      if (b.tai) ghi({ loai: "tai", o: i }, taiCua(doan, i));
      for (const { k, vai } of ds) ghi({ loai: "khach", ma: k.ma, o: i }, KHACH[vai.id].con?.(la, s, vai, i));
    }
  };
  doan.forEach((la, i) => {
    anDiem(i);
    if (b.tai && la.so === 9 && i > 0 && doan[i - 1].so !== 9) anDiem(i - 1);
  });
  for (const { k, vai } of ds) ghi({ loai: "khach", ma: k.ma }, KHACH[vai.id].an?.(s, vai));
  let diem = luc * khi;
  if (luatNay(v) === "trong" && v.soDoan === 0) {
    diem = Math.ceil(diem / 2);
    buoc.push({ loai: "luat", chu: "Nửa điểm", luc, khi, loc: v.loc });
  }
  return { buoc, diem, s };
}

/** Một đoàn vừa về đích, để giao diện diễn lại. */
export type Ket = { buoc: Buoc[]; diem: number; doan: number[]; phao: boolean };

function di(v: Van, id: number): Ket | undefined {
  const la = laTheoId(v, id);
  v.tay = v.tay.filter((x) => x !== id);
  v.doan.push(id);
  if (tonLuot(v, la)) v.conDat--;
  const tai = coTai(v) ? la.so : 0;
  if (tai === 11) v.conQuat += SO_TAI.tuat;
  if (tai === 12) v.loc += SO_TAI.hoi;
  // Hết lượt thì đoàn tự về đích, trừ khi trên tay còn Ngọ đi được mà không tốn lượt.
  const het = v.conDat <= 0 && !v.tay.some((x) => !tonLuot(v, laTheoId(v, x)) && diDuoc(v, x));
  if (het || v.doan.length >= soDoanDay(v)) return veDich(v);
  if (v.conDat > 0) rut(v);
  if (tai === 10) rut(v, SO_TAI.dau);
}

function veDich(v: Van): Ket {
  const { buoc, diem, s } = tinhDoan(v);
  const ket: Ket = { buoc, diem, doan: [...v.doan], phao: diem >= mocThang(v) };
  v.diem += diem;
  if (ket.phao) v.phao = true;
  for (const k of thuc(v)) KHACH[k.id].sauAn?.(s, k);
  v.soDoan++;
  v.thongKe.anCao = Math.max(v.thongKe.anCao, diem);
  v.thongKe.doanDai = Math.max(v.thongKe.doanDai, v.doan.length);
  v.tay.push(...v.doan.filter((id) => laTheoId(v, id).hoa === "huong-duong"));
  v.doan = [];
  const moc = mocThang(v);
  if (v.diem >= moc) ketHoi(v, false);
  else if (v.conDat > 0) rut(v);
  else if (v.khach.some((k) => k.id === "coc-kien-troi") && v.diem >= moc * 0.6) ketHoi(v, true);
  else v.pha = "thua";
  return ket;
}

function ketHoi(v: Van, cocCuu: boolean) {
  const khach = v.khach.reduce((t, k) => t + (KHACH[k.id].thuong?.(v, k) ?? 0), 0);
  for (const k of v.khach) KHACH[k.id].quaHoi?.(v, k, () => ngau(v));
  if (cocCuu) v.khach = v.khach.filter((k) => k.id !== "coc-kien-troi");
  v.thongKe.soHoi++;
  v.ketHoi = { thuong: SO.thuong[v.thang % 3], du: Math.floor(v.conDat / SO.duMoiLoc), lai: tienLai(v), khach, phao: v.phao ? SO.thuongPhao : 0, cocCuu };
  v.pha = v.thang === SO.soThang - 1 ? "thang" : "tongKet";
}
const nhanThuong = (v: Van) => {
  const k = v.ketHoi!;
  v.loc += k.thuong + k.du + k.lai + k.khach + k.phao;
  v.ketHoi = undefined;
};

// ---------- Chợ ----------

const muaCua = (v: Van) => CHO_THEO_MUA[v.nam ? 3 : Math.floor(Math.max(0, v.thang) / 3)];
function khachMoi(v: Van, tranh: KhachId[]): KhachId | undefined {
  const con = v.hop.filter((id) => !tranh.includes(id) && !v.khach.some((k) => k.id === id));
  if (!con.length) return;
  const hang = theoTiLe(v, muaCua(v).hang);
  // Hạng này không còn ai thì lấy người thường, hết người thường mới lấy ai cũng được.
  const ds = [hang, "thuong"].map((x) => con.filter((id) => KHACH[id].hang === x)).find((x) => x.length) ?? con;
  return chon(v, ds);
}
function bayMon(v: Van): Mon[] {
  const { them } = muaCua(v);
  const mon: Mon[] = [];
  const co = tron(v, [...CON]);
  for (let i = 0; i < 3; i++) {
    const daCo = mon.flatMap((m) => (m.loai === "khach" ? [m.id] : []));
    const id = i === 0 || ngau(v) < them[i - 1] ? khachMoi(v, daCo) : undefined;
    mon.push(id ? { ma: v.maKe++, loai: "khach", id, gia: giaKhach(id) } : { ma: v.maKe++, loai: "co", gia: GIA_CO, con: co.pop()! });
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
  v.goi = {
    id,
    co: id === "goi-co" ? tron(v, [...CON]).slice(0, SO_CON_BAY).sort((a, b) => a - b) : [],
    hoa: id === "goi-hoa" ? tron(v, [...DS_HOA]).slice(0, 3) : [],
    mau: id === "goi-nhuom" ? tron(v, [...DS_MAU]).slice(0, 3) : [],
    la: CHON_TOI_DA[id] ? tron(v, v.bo.map((l) => l.id)).slice(0, SO_LA_BAY).sort((a, b) => laTheoId(v, a).so - laTheoId(v, b).so) : [],
  };
  v.pha = "goi";
}
function dongGoi(v: Van) {
  v.goi = undefined;
  v.pha = "cho";
}
const lenCap = (v: Van, con: number) => {
  v.cap[con] = (v.cap[con] ?? 0) + 1;
  for (const k of v.khach) KHACH[k.id].co?.(v, k);
};
const tieu = (v: Van, loc: number) => {
  v.loc -= loc;
  for (const k of v.khach) KHACH[k.id].tieu?.(v, k, loc);
};

// ---------- Hành động ----------

export type HanhDong =
  | { t: "vaoHoi" } | { t: "di"; la: number } | { t: "veDich" } | { t: "quat"; la: number[] } | { t: "nhanThuong" } | { t: "sangNam" }
  | { t: "mua"; ma: number } | { t: "muaGoi"; ma: number } | { t: "doiHang" } | { t: "roiCho" }
  | { t: "anCo"; con: number } | { t: "lamLa"; la: number[]; hoa?: Hoa6; mau?: Mau } | { t: "boGoi" }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] };

export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (p: Pha) => (v.pha === p ? undefined : "Chưa làm được lúc này");
  const du = (gia: number) => (v.loc < gia ? "Không đủ Lộc" : undefined);
  switch (h.t) {
    case "vaoHoi": return canPha("hoi");
    case "di": return canPha("choi") ?? (!v.tay.includes(h.la) ? "Lá này không có trên tay" : diDuoc(v, h.la) ? undefined : !conLuot(v, laTheoId(v, h.la)) ? "Hết lượt, chỉ còn Ngọ đi được" : `${tenChi(laTheoId(v, h.la).so)} không đi sau ${tenChi(laTheoId(v, v.doan.at(-1)!).so)} được`);
    case "veDich": return canPha("choi") ?? (v.doan.length ? undefined : "Chưa có con nào qua sông");
    case "quat": return canPha("choi") ?? (v.conQuat < 1 ? "Hết lượt quạt" : !h.la.length || new Set(h.la).size < h.la.length || h.la.some((id) => !v.tay.includes(id)) ? "Chọn lá muốn đổi" : undefined);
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
    case "doiHang": return canPha("cho") ?? du(giaDoiHang(v));
    case "roiCho": return canPha("cho");
    case "anCo": return canPha("goi") ?? (v.goi!.co.includes(h.con) ? undefined : "Không có phần này");
    case "lamLa": {
      const g = v.goi;
      const toiDa = (g && CHON_TOI_DA[g.id]) ?? 0;
      return canPha("goi") ?? (g!.id === "goi-hoa" && !(h.hoa && g!.hoa.includes(h.hoa)) ? "Chọn 1 bông hoa" : g!.id === "goi-nhuom" && !(h.mau && g!.mau.includes(h.mau)) ? "Chọn 1 màu"
        : !h.la.length || h.la.length > toiDa || new Set(h.la).size < h.la.length || h.la.some((id) => !g!.la.includes(id)) ? `Chọn từ 1 tới ${toiDa} lá` : undefined);
    }
    case "boGoi": return canPha("goi");
    case "banKhach": return v.khach.some((k) => k.ma === h.ma) ? undefined : "Không có lá này";
    case "xepKhach": return h.ma.length === v.khach.length && v.khach.every((k) => h.ma.includes(k.ma)) ? undefined : "Không xếp được";
  }
}

export function lam(cu: Van, h: HanhDong): { van: Van; ket?: Ket; loi?: string } {
  const loi = viSaoKhong(cu, h);
  if (loi) return { van: cu, loi };
  const v = structuredClone(cu);
  let ket: Ket | undefined;
  switch (h.t) {
    case "vaoHoi": batDauHoi(v); break;
    case "di": ket = di(v, h.la); break;
    case "veDich": ket = veDich(v); break;
    case "quat":
      v.tay = v.tay.filter((id) => !h.la.includes(id));
      v.conQuat--;
      for (const k of v.khach) KHACH[k.id].quat?.(v, k);
      rut(v);
      break;
    case "nhanThuong":
      nhanThuong(v);
      moCho(v);
      break;
    case "sangNam":
      nhanThuong(v);
      v.nam++;
      v.thang = -1;
      v.luat = tron(v, [...DS_LUAT]).slice(0, 4);
      moCho(v);
      break;
    case "mua": {
      const m = v.cho!.mon.find((x) => x.ma === h.ma)!;
      tieu(v, m.gia);
      m.ban = true;
      v.cho!.daMua = true;
      if (m.loai === "khach") v.khach.push({ ma: m.ma, id: m.id, tich: KHACH[m.id].tich0 ?? 0, gia: m.gia });
      else lenCap(v, m.con);
      break;
    }
    case "muaGoi": {
      const g = v.cho!.goi.find((x) => x.ma === h.ma)!;
      tieu(v, g.gia);
      g.ban = true;
      v.cho!.daMua = true;
      moGoi(v, g.id);
      break;
    }
    case "doiHang":
      tieu(v, giaDoiHang(v));
      v.cho!.doiHang++;
      v.cho!.mon = bayMon(v);
      break;
    case "roiCho":
      for (const k of v.khach) KHACH[k.id].roiCho?.(v, k);
      v.cho = undefined;
      v.thang++;
      vaoThang(v);
      break;
    case "anCo": lenCap(v, h.con); dongGoi(v); break;
    case "lamLa": {
      const g = v.goi!.id;
      if (g === "goi-tien") {
        v.bo = v.bo.filter((l) => !h.la.includes(l.id));
        for (const k of v.khach) KHACH[k.id].tien?.(v, k, h.la.length);
      } else if (g === "goi-moi") for (let i = 0; i < THEM_BAN; i++) v.bo.push({ ...laTheoId(v, h.la[0]), id: v.maKe++ });
      else for (const id of h.la) Object.assign(laTheoId(v, id), g === "goi-hoa" ? { hoa: h.hoa } : { mau: h.mau });
      dongGoi(v);
      break;
    }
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
