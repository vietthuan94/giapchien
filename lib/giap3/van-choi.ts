import {
  CHON_TOI_DA, DS_HOA, DS_LUAT, DS_MAU, GIA_CO, GOI, HANG_GHE, LUC_LA_MOI, SO, SO_CON, SO_HOA, SO_LA_BAY, TAI, TI_LE_GOI, TI_LE_MON,
  cotCua, gheKe, hangCua, type GoiId, type Hoa3, type LuatId, type Mau,
} from "./du-lieu.ts";
import { DS_KHACH, DS_LE, KHACH, LE, TICH, TI_LE_HANG, banCungTich, giaBanLai, giaKhach, tichCo, type KhachId, type LeId, type S, type Them, type TichId } from "./khach.ts";
import type { GoiBay, Khach, La, Luot, Mon, Pha, Van, VuaRoi } from "./kieu.ts";

export { giaBanLai };
export type { GoiBay, GoiMo, Khach, La, Luot, Mon, Pha, Van, VuaRoi } from "./kieu.ts";

export type Buoc = {
  loai: "la" | "khach" | "hang" | "tron" | "luat" | "le" | "tich"; ghe?: number[]; ma?: number; tich?: TichId;
  chu: string; luc: number; khi: number; loc: number; quat: number;
};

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
/** Trở ngại đang có tác dụng. Gươm Thuận Thiên của Lê Lợi bỏ qua mọi trở ngại. */
export const luatNay = (v: Van): LuatId | undefined => (hoiLon(v) && !v.khach.some((k) => k.id === "le-loi") ? v.luat[Math.floor(v.thang / 3)] : undefined);
export const mocThang = (v: Van, thang = v.thang) => {
  const m = SO.moc[thang] * SO.nhanNam ** v.nam * 1.35 ** (v.nam * thang);
  return v.nam ? Number(m.toPrecision(2)) : m;
};
/** Nhân vật đang thức. Luật "im" làm nhân vật đầu chiếu ngủ quên. */
const thuc = (v: Van) => v.khach.filter((_, i) => !(i === 0 && luatNay(v) === "im"));
/** Lý Thông tính như nhân vật ngay bên phải, kể cả các tài không phải cộng điểm. */
export const vaiCua = (v: Van, k: Khach): Khach | undefined => {
  let i = v.khach.indexOf(k);
  while (v.khach[i]?.id === "ly-thong") i++;
  return v.khach[i];
};
const demKhach = (v: Van, id: KhachId) => thuc(v).filter((k) => vaiCua(v, k)?.id === id).length;
const themKhung = (v: Van, gi: "quat" | "luot" | "cong") => thuc(v).reduce((t, k) => { const vai = vaiCua(v, k); return t + ((vai && KHACH[vai.id].them?.[gi]) ?? 0); }, 0);

export const tienLai = (v: Van) => Math.min(SO.laiToiDa, Math.floor(Math.max(0, v.loc) / SO.laiMoi));
export const giaDoiHang = (v: Van) => (v.cho?.doiHang === 0 && v.khach.some((k) => k.id === "ba-ban-nuoc") ? 0 : SO.giaDoiHang + (v.cho?.doiHang ?? 0));
export const giaThat = (v: Van, gia: number) => (v.khach.some((k) => k.id === "ong-dia") && v.cho && !v.cho.daMua ? Math.max(1, Math.floor(gia / 2)) : gia);
export const soCong = (v: Van) => SO.cong + themKhung(v, "cong");
export const soLuot = (v: Van) => SO.luot + themKhung(v, "luot") - (luatNay(v) === "voi" ? 1 : 0);
/** Quạt đang có: Quạt của hội cộng Quạt Mão cho riêng lượt này. */
export const soQuat = (v: Van) => v.quat + v.luot.meo;
export const dungDuocQuat = (v: Van) => soQuat(v) > 0 && luatNay(v) !== "gio";

/** Ghế mà lá này sẽ ngồi, hoặc undefined nếu trùng. */
export function gheCho(v: Van, l: La): number | undefined {
  const trong = (so: number) => v.luot.ghe[so] === undefined && !v.gheGay.includes(so);
  if (trong(l.so)) return l.so;
  if (l.hoa !== "cuc" && !(l.so === 5 && demKhach(v, "hoa-than"))) return;
  // Ngồi nhờ: chọn hàng sắp kín nhất.
  const daNgoi = (so: number) => HANG_GHE[hangCua(so)].filter((x) => v.luot.ghe[x] !== undefined).length;
  return HANG_GHE.flat().filter(trong).sort((a, b) => daNgoi(b) - daNgoi(a) || a - b)[0];
}
/** Các con ngoài cổng còn ghế để vào. */
export const ngoiDuoc = (v: Van) => v.luot.cong.filter((id) => gheCho(v, laTheoId(v, id)) !== undefined);

const NHOM_MAU: Record<Mau, number> = { hoa: 0, tho: 0, kim: 1, moc: 2, thuy: 2 };
const cungMau = (v: Van, a: Mau, b: Mau) => a === b || (demKhach(v, "tho-nhuom") > 0 && NHOM_MAU[a] === NHOM_MAU[b]);
/** Các ghế sát bên đang có con cùng màu. */
export const keCungMau = (v: Van, ghe: number): number[] => {
  const la = v.luot.ghe[ghe];
  if (la === undefined) return [];
  return gheKe(ghe).filter((x) => v.luot.ghe[x] !== undefined && cungMau(v, laTheoId(v, v.luot.ghe[x]).mau, laTheoId(v, la).mau));
};

/**
 * Các con phải đổi khi con ở chỗ `cho` vừa vào ghế: hai con đứng sát bên. Riêng Ngọ thì con trùng đi, con khác ở lại.
 * Gọi hàm này sau khi con đó đã ngồi, với `cong` là cổng lúc nó còn đứng chờ.
 */
const phaiDoi = (v: Van, cong: number[], cho: number, vai?: number) =>
  cong.filter((id, i) => i !== cho && (vai === 7 ? gheCho(v, laTheoId(v, id)) === undefined : Math.abs(i - cho) === 1));

/** Khả năng tan hội nếu gọi con này, từ 0 đến 1. Còn một con vào được ở lại, hoặc còn Quạt, thì chưa thể tan. */
export function nguyCo(v: Van, id: number): number {
  const la = laTheoId(v, id);
  const ghe = gheCho(v, la);
  const vai = la.so === 9 ? v.luot.truoc : la.so;
  if (v.pha !== "choi" || ghe === undefined || dungDuocQuat(v) || (vai === 4 && luatNay(v) !== "gio")) return 0;
  const s: Van = { ...v, luot: { ...v.luot, ghe: { ...v.luot.ghe, [ghe]: id }, thuTu: [...v.luot.thuTu, ghe] } };
  if (dayGhe(s)) return 0;
  const cong = v.luot.cong;
  const doi = phaiDoi(s, cong, cong.indexOf(id), vai);
  if (cong.some((x) => x !== id && !doi.includes(x) && gheCho(s, laTheoId(s, x)) !== undefined)) return 0;
  const ngoaiCong = cong.map((x) => laTheoId(v, x).so);
  const ds = v.luot.xap.map((x) => laTheoId(v, x)).filter((l) => !ngoaiCong.includes(l.so));
  const nhom = [...new Set(ds.map((l) => l.so))].map((so) => {
    const ls = ds.filter((l) => l.so === so);
    return { so, tong: ls.length, trung: ls.filter((l) => gheCho(s, l) === undefined).length };
  });
  /** Khả năng `n` con tới cổng, mỗi con một loài, đều là con trùng. */
  const p = (n: number, bo: number[]): number => {
    const conLai = nhom.filter((x) => !bo.includes(x.so));
    const tong = conLai.reduce((t, x) => t + x.tong, 0);
    if (!n || !tong) return 1;
    return conLai.reduce((t, x) => (x.trung ? t + (x.trung / tong) * p(n - 1, [...bo, x.so]) : t), 0);
  };
  return p(doi.length + 1, []);
}
/** Lá kế tiếp sẽ tới cổng: không bao giờ trùng loài với con đang đứng chờ. */
const viTriKe = (v: Van, tranh: number[]) => v.luot.xap.findLastIndex((id) => !tranh.includes(laTheoId(v, id).so));
/** Tiên Tri thấy trước con sắp tới cổng. */
export const laThayTruoc = (v: Van): La | undefined => {
  if (v.pha !== "choi" || !demKhach(v, "tien-tri")) return;
  const i = viTriKe(v, v.luot.cong.map((id) => laTheoId(v, id).so));
  return i < 0 ? undefined : laTheoId(v, v.luot.xap[i]);
};

/** Nhìn sân hội cho các móc của nhân vật và lệ hội. */
export function nhinSan(v: Van): S {
  const l = v.luot;
  const ngoi = l.thuTu.map((g) => laTheoId(v, l.ghe[g]));
  const ghe = l.thuTu.at(-1)!;
  const dem = (m: Mau) => ngoi.filter((x) => x.mau === m).length;
  const so = DS_MAU.map(dem);
  const kin = (ds: number[]) => ghe !== undefined && ds.every((x) => l.ghe[x] !== undefined);
  return {
    v, la: ngoi.at(-1)!, ghe, ngoi, thu: ngoi.length, truoc: ngoi.at(-2), ke: keCungMau(v, ghe).length,
    kinHang: kin(HANG_GHE[hangCua(ghe ?? 1)]), kinCot: kin(HANG_GHE.map((h) => h[cotCua(ghe ?? 1)])),
    dem, nhieuMau: Math.max(...so), soMau: so.filter(Boolean).length,
  };
}

// ---------- Mở ván ----------

const luotTrong = (): Luot => ({ xap: [], ghe: {}, thuTu: [], cong: [], luc: 0, khi: 0, ga: 0, giuNha: false, meo: 0 });

export function vanMoi(hat: number, ngay?: string): Van {
  const v: Van = {
    phienBan: 2, hat, rng: hat | 0, maKe: 1, ngay, pha: "hoi", nam: 0, thang: 0, loc: SO.loc,
    bo: [], cap: Array(SO_CON + 1).fill(0), ran: 0, khach: [], luat: [], gheGay: [], leBay: [],
    diem: 0, conLuot: SO.luot, daLuot: 0, quat: SO.quat, cuoiDaDung: false, luot: luotTrong(),
    thongKe: { soHoi: 0, luotCao: 0, dongNhat: 0, kinHang: 0, tan: 0, tich: [] },
  };
  for (let so = 1; so <= SO_CON; so++) for (const mau of DS_MAU) v.bo.push({ id: v.maKe++, so, mau, cong: 0 });
  v.luat = tron(v, [...DS_LUAT]).slice(0, 4);
  vaoThang(v);
  return v;
}

function vaoThang(v: Van) {
  const cu = v.le;
  v.pha = "hoi";
  v.vuaRoi = undefined;
  v.diem = 0;
  v.le = undefined;
  v.leBay = tron(v, DS_LE.filter((x) => x !== cu)).slice(0, 3);
  v.gheGay = luatNay(v) === "ghe" ? [chon(v, HANG_GHE.flat())] : [];
}

function moLuot(v: Van) {
  const l = (v.luot = luotTrong());
  l.xap = tron(v, v.bo.map((x) => x.id));
  const gao = l.xap.filter((id) => laTheoId(v, id).hoa === "gao");
  l.xap = [...l.xap.filter((id) => !gao.includes(id)), ...gao];
  buCong(v);
}

function batDauHoi(v: Van, le: LeId) {
  v.pha = "choi";
  v.le = le;
  v.diem = 0;
  v.daLuot = 0;
  v.cuoiDaDung = false;
  for (const k of [...v.khach]) if (v.khach.includes(k)) KHACH[k.id].vaoHoi?.(v, k, () => ngau(v));
  v.conLuot = soLuot(v);
  v.quat = SO.quat + themKhung(v, "quat");
  moLuot(v);
}

// ---------- Trong một lượt ----------

/** Cho con khác tới cổng cho đủ chỗ. `cho` là chỗ vừa trống, để các con còn lại đứng yên. `tranh` là loài không được tới. */
function buCong(v: Van, cho = v.luot.cong.length, tranh: number[] = [], toiDa = Infinity) {
  const l = v.luot;
  while (l.cong.length < soCong(v) && toiDa-- > 0) {
    const i = viTriKe(v, [...tranh, ...l.cong.map((id) => laTheoId(v, id).so)]);
    if (i < 0) return;
    l.cong.splice(cho++, 0, ...l.xap.splice(i, 1));
  }
}
/** Con bị đuổi khỏi cổng đi về cuối hàng. */
function duoi(v: Van, ids: number[]) {
  v.luot.cong = v.luot.cong.filter((id) => !ids.includes(id));
  v.luot.xap.unshift(...ids);
}
const ketCong = (v: Van) => !ngoiDuoc(v).length && !dungDuocQuat(v) && !dayGhe(v);

const soChu = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
/** Viết phần cộng thêm thành chữ. */
export const chuThem = (t: Them & { quat?: number }) =>
  [t.l && `+${soChu(t.l)} Lực`, t.k && `+${soChu(t.k)} Khí`, t.x && t.x !== 1 && `×${soChu(t.x)} Khí`, t.loc && `+${t.loc} Lộc`, t.quat && `+${t.quat} Quạt`].filter(Boolean).join(", ");

/** Cộng dồn từng bước, ghi lại để giao diện diễn. */
function soGhi(v: Van, buoc: Buoc[]) {
  return (nguon: Pick<Buoc, "loai" | "ghe" | "ma" | "tich">, t: (Them & { quat?: number; chu?: string }) | undefined | false) => {
    if (!t) return;
    const chu = t.chu ?? chuThem(t);
    if (!chu) return;
    const l = v.luot;
    l.luc += t.l ?? 0;
    l.khi = Math.ceil(Number(((l.khi + (t.k ?? 0)) * (t.x ?? 1)).toFixed(4)));
    l.meo += t.quat ?? 0;
    v.loc += t.loc ?? 0;
    buoc.push({ ...nguon, chu, luc: l.luc, khi: l.khi, loc: v.loc, quat: soQuat(v) });
  };
}

function ngoiVao(v: Van, id: number): Buoc[] {
  const l = v.luot;
  const la = laTheoId(v, id);
  const ghe = gheCho(v, la)!;
  const congCu = [...l.cong];
  const cho = congCu.indexOf(id);
  const buoc: Buoc[] = [];
  const ghi = soGhi(v, buoc);
  const nguon = { loai: "la" as const, ghe: [ghe] };

  l.cong.splice(cho, 1);
  l.ghe[ghe] = id;
  l.thuTu.push(ghe);
  const s = nhinSan(v);
  const cap = luatNay(v) === "co" ? 0 : v.cap[la.so];

  // 1. Điểm ngồi vào, cùng hoa trên lá.
  ghi(nguon, {
    l: SO.lucGoc + cap * SO.capLuc + l.ga + la.cong + (la.hoa === "sen" ? SO_HOA.sen : 0),
    k: SO.khiGoc + cap * SO.capKhi + (la.hoa === "dao" ? SO_HOA.dao : 0),
    loc: la.hoa === "mai" ? SO_HOA.mai : 0,
  });

  // 2. Cùng màu ngồi sát bên.
  const ke = keCungMau(v, ghe);
  if (ke.length && luatNay(v) !== "phai") ghi({ loai: "la", ghe: [ghe, ...ke] }, { k: SO.khiKe * ke.length });

  // 3. Tài của con. Thân mượn tài của con ngồi ngay trước.
  const vai = la.so === 9 ? l.truoc : la.so;
  const lap = (la.hoa === "lan" ? 2 : 1) + (la.so === 6 ? demKhach(v, "ran-lot-da") : la.so === 9 ? demKhach(v, "khi-bat-chuoc") : 0);
  for (let i = 0; i < lap; i++) {
    switch (vai) {
      case 1: ghi(nguon, { loc: TAI.chuot }); break;
      case 2: ghi(nguon, { l: TAI.trau }); break;
      case 3: ghi(nguon, { k: TAI.ho }); break;
      case 4: ghi(nguon, { quat: TAI.meo }); break;
      case 5: ghi(nguon, { k: TAI.rong * (s.thu - 1) }); break;
      case 6: ghi(nguon, { l: TAI.ran + v.ran }); v.ran += TAI.ranLon; break;
      case 7: {
        if (i) break;
        const trung = phaiDoi(v, congCu, cho, 7).length;
        ghi(nguon, { chu: trung ? `Đuổi ${trung} con trùng` : "Giữ nguyên cổng" });
        break;
      }
      case 8: ghi(nguon, { l: TAI.de * (HANG_GHE[hangCua(ghe)].filter((x) => l.ghe[x] !== undefined).length - 1) }); break;
      case 10: l.ga += TAI.ga; ghi(nguon, { chu: `Con sau +${l.ga} Lực` }); break;
      case 11: if (!l.giuNha) ghi(nguon, { chu: "Giữ nhà" }); l.giuNha = true; break;
      case 12: ghi(nguon, { l: TAI.heo * Math.max(0, v.loc) }); break;
    }
  }
  l.truoc = vai;
  if (la.hoa === "huong-duong") la.cong += SO_HOA.huongDuong;

  // 4. Nhân vật và lệ hội giúp ngay khi có con ngồi vào.
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k);
    if (vk) ghi({ loai: "khach", ma: k.ma }, KHACH[vk.id].ngoi?.(s, vk));
  }
  if (v.le) ghi({ loai: "le" }, LE[v.le].ngoi?.(s, { ma: 0, id: "", tich: 0, gia: 0 }));
  if (la.hoa === "quynh" && s.thu >= SO_HOA.quynhTu) ghi(nguon, { x: SO_HOA.quynhNhan });

  // 5. Ngồi kín hàng, đủ mười hai.
  if (s.kinHang) {
    v.thongKe.kinHang++;
    const nhieu = demKhach(v, "rong-tien");
    if (!(luatNay(v) === "mua" && hangCua(ghe) === 1)) ghi({ loai: "hang", ghe: HANG_GHE[hangCua(ghe)] }, { x: nhieu ? 3 ** nhieu : SO.nhanHang });
  }
  if (s.thu === SO_CON) ghi({ loai: "tron", ghe: HANG_GHE.flat() }, { x: SO.nhanTron });
  for (const k of thuc(v)) KHACH[k.id].lon?.(s, k);

  // 6. Con sát bên đổi thành con khác. Chỗ nào trống thì con mới đứng đúng chỗ đó.
  const doi = phaiDoi(v, congCu, cho, vai);
  duoi(v, doi);
  const tranh = congCu.map((x) => laTheoId(v, x).so);
  congCu.forEach((x, i) => {
    if (x === id || doi.includes(x)) buCong(v, i, tranh, 1);
  });
  return buoc;
}

/** Hết ghế trống thì không gọi thêm được, chỉ còn Chốt. */
export const dayGhe = (v: Van) => v.luot.thuTu.length + v.gheGay.length >= SO_CON;

/** Phần cộng lúc Chốt: nhân vật từ trái sang phải, rồi tích xưa, rồi lệ hội. */
function tinhChot(v: Van): { buoc: Buoc[]; diem: number } {
  const buoc: Buoc[] = [];
  const ghi = soGhi(v, buoc);
  const s = nhinSan(v);
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k);
    if (vk) ghi({ loai: "khach", ma: k.ma }, KHACH[vk.id].chot?.(s, vk));
  }
  for (const t of tichCo(thuc(v))) ghi({ loai: "tich", tich: t }, TICH[t].them);
  if (v.le) ghi({ loai: "le" }, LE[v.le].chot?.(s, { ma: 0, id: "", tich: 0, gia: 0 }));
  const l = v.luot;
  let diem = l.luc * l.khi;
  const luat = luatNay(v);
  if ((luat === "trong" && v.daLuot === 0) || (luat === "kho" && s.thu < 6)) {
    diem = Math.ceil(diem / 2);
    buoc.push({ loai: "luat", chu: "Nửa điểm", luc: l.luc, khi: l.khi, loc: v.loc, quat: soQuat(v) });
  }
  for (const k of thuc(v)) KHACH[k.id].sauChot?.(s, k);
  return { buoc, diem };
}

function hetLuot(v: Van, loai: VuaRoi["loai"], diem: number) {
  const soCon = v.luot.thuTu.length;
  v.vuaRoi = { loai, diem, soCon };
  v.diem += diem;
  v.conLuot--;
  v.daLuot++;
  v.thongKe.luotCao = Math.max(v.thongKe.luotCao, diem);
  v.thongKe.dongNhat = Math.max(v.thongKe.dongNhat, soCon);
  const moc = mocThang(v);
  if (v.diem >= moc) ketHoi(v, false);
  else if (v.conLuot > 0) moLuot(v);
  else if (v.khach.some((k) => k.id === "coc-kien-troi") && v.diem >= moc * 0.6) ketHoi(v, true);
  else v.pha = "thua";
}

function ketHoi(v: Van, cocCuu: boolean) {
  const khach = v.khach.reduce((t, k) => t + (KHACH[k.id].thuong?.(v, k) ?? 0), 0);
  for (const k of v.khach) KHACH[k.id].quaHoi?.(v, k, () => ngau(v));
  if (cocCuu) v.khach = v.khach.filter((k) => k.id !== "coc-kien-troi");
  v.thongKe.soHoi++;
  v.ketHoi = { thuong: SO.thuong[v.thang % 3], du: v.conLuot, lai: tienLai(v), khach, to: v.diem >= mocThang(v) * SO.gapHoiTo ? SO.thuongHoiTo : 0, cocCuu };
  v.pha = v.thang === SO.soThang - 1 ? "thang" : "tongKet";
}
const nhanThuong = (v: Van) => {
  const k = v.ketHoi!;
  v.loc += k.thuong + k.du + k.lai + k.khach + k.to;
  v.ketHoi = undefined;
};

/** Ngoài cổng toàn con trùng mà không còn Quạt: tan hội. */
function tanHoi(v: Van, truoc: Buoc[]): Ket {
  const giua = structuredClone(v);
  if (!v.cuoiDaDung && demKhach(v, "chu-cuoi")) {
    v.cuoiDaDung = true;
    const k = tinhChot(v);
    hetLuot(v, "cuoi", k.diem);
    return { loai: "cuoi", buoc: [...truoc, ...k.buoc], diem: k.diem, giua };
  }
  v.thongKe.tan++;
  for (const k of v.khach) KHACH[k.id].tan?.(v, k);
  const diem = v.luot.giuNha ? Math.ceil((v.luot.luc * v.luot.khi * TAI.choGiu) / 100) : 0;
  hetLuot(v, "tan", diem);
  return { loai: "tan", buoc: truoc, diem, giua };
}

// ---------- Chợ ----------

/** Người cùng tích với nhân vật đang ngồi được ưu tiên ghé chợ. */
function khachMoi(v: Van, tranh: KhachId[]): KhachId | undefined {
  const con = DS_KHACH.filter((id) => !tranh.includes(id) && !v.khach.some((k) => k.id === id));
  if (!con.length) return;
  const ban = con.filter((id) => banCungTich(v.khach).has(id) && KHACH[id].hang !== "than");
  if (ban.length && ngau(v) < 0.14) return chon(v, ban);
  const hang = theoTiLe(v, TI_LE_HANG);
  const dung = con.filter((id) => KHACH[id].hang === hang);
  return chon(v, dung.length ? dung : con);
}
function bayMon(v: Van): Mon[] {
  const mon: Mon[] = [];
  for (let i = 0; i < 3; i++) {
    const daCo = mon.flatMap((m) => (m.loai === "khach" ? [m.id] : []));
    const id = i === 0 || theoTiLe(v, TI_LE_MON) === "khach" ? khachMoi(v, daCo) : undefined;
    if (id) mon.push({ ma: v.maKe++, loai: "khach", id, gia: giaKhach(id) });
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
  const con = tron(v, HANG_GHE.flat()).slice(0, 3);
  v.goi = {
    id,
    co: id === "goi-co" ? con : [],
    hoa: id === "goi-hoa" ? tron(v, [...DS_HOA]).slice(0, 3) : [],
    mau: id === "goi-nhuom" ? tron(v, [...DS_MAU]).slice(0, 3) : [],
    la: CHON_TOI_DA[id] ? tron(v, v.bo.map((l) => l.id)).slice(0, SO_LA_BAY).sort((a, b) => laTheoId(v, a).so - laTheoId(v, b).so) : [],
    laMoi: id === "goi-moi" ? con.map((so) => ({ id: v.maKe++, so, mau: chon(v, DS_MAU), cong: LUC_LA_MOI, hoa: chon(v, DS_HOA) })) : [],
  };
  v.pha = "goi";
}
function dongGoi(v: Van) {
  v.goi = undefined;
  v.pha = "cho";
}
const lenCap = (v: Van, so: number) => {
  v.cap[so]++;
  for (const k of v.khach) KHACH[k.id].co?.(v, k);
};
const tieu = (v: Van, loc: number) => {
  v.loc -= loc;
  for (const k of v.khach) KHACH[k.id].tieu?.(v, k, loc);
};

// ---------- Hành động ----------

export type HanhDong =
  | { t: "vaoHoi"; le: LeId } | { t: "ngoi"; la: number } | { t: "quat"; la: number } | { t: "chot" } | { t: "nhanThuong" } | { t: "sangNam" }
  | { t: "mua"; ma: number } | { t: "muaGoi"; ma: number } | { t: "doiHang" } | { t: "roiCho" }
  | { t: "anCo"; so: number } | { t: "themLa"; la: number } | { t: "lamLa"; la: number[]; hoa?: Hoa3; mau?: Mau } | { t: "boGoi" }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] };

/**
 * Kết quả để giao diện diễn lại. "ngoi" là vừa có con ngồi vào, ba loại còn lại là hết lượt.
 * `giua` là sân lúc cổng kẹt, để người chơi thấy vì sao tan hội.
 */
export type Ket = { loai: "ngoi" | "chot" | "tan" | "cuoi"; buoc: Buoc[]; diem: number; giua?: Van };

export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (p: Pha) => (v.pha === p ? undefined : "Chưa làm được lúc này");
  const du = (gia: number) => (v.loc < giaThat(v, gia) ? "Không đủ Lộc" : undefined);
  switch (h.t) {
    case "vaoHoi": return canPha("hoi") ?? (v.leBay.includes(h.le) ? undefined : "Chọn một lệ hội trước đã");
    case "ngoi": return canPha("choi") ?? (!v.luot.cong.includes(h.la) ? "Con này không ở ngoài cổng" : gheCho(v, laTheoId(v, h.la)) === undefined ? "Ghế này đã có con ngồi" : undefined);
    case "quat": return canPha("choi") ?? (luatNay(v) === "gio" ? "Gió bấc, không quạt được" : soQuat(v) < 1 ? "Hết Quạt" : !v.luot.cong.includes(h.la) ? "Con này không ở ngoài cổng" : undefined);
    case "chot": return canPha("choi") ?? (!v.luot.thuTu.length ? "Chưa có con nào vào hội" : undefined);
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
    case "lamLa": {
      const g = v.goi;
      const toiDa = (g && CHON_TOI_DA[g.id]) ?? 0;
      return canPha("goi") ?? (g!.id === "goi-hoa" && !(h.hoa && g!.hoa.includes(h.hoa)) ? "Chọn 1 bông hoa" : g!.id === "goi-nhuom" && !(h.mau && g!.mau.includes(h.mau)) ? "Chọn 1 màu"
        : !h.la.length || h.la.length > toiDa || new Set(h.la).size < h.la.length || h.la.some((id) => !g!.la.includes(id)) ? `Chọn từ 1 tới ${toiDa} lá` : undefined);
    }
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
    case "vaoHoi": batDauHoi(v, h.le); break;
    case "quat": {
      if (v.luot.meo) v.luot.meo--;
      else v.quat--;
      const cho = v.luot.cong.indexOf(h.la);
      duoi(v, [h.la]);
      buCong(v, cho, [laTheoId(v, h.la).so]);
      for (const k of thuc(v)) KHACH[k.id].quat?.(v, k);
      if (ketCong(v)) ket = tanHoi(v, []);
      break;
    }
    case "ngoi": {
      const buoc = ngoiVao(v, h.la);
      ket = ketCong(v) ? tanHoi(v, buoc) : { loai: "ngoi", buoc, diem: 0 };
      break;
    }
    case "chot": {
      const k = tinhChot(v);
      ket = { loai: "chot", ...k };
      hetLuot(v, "chot", k.diem);
      break;
    }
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
      tieu(v, giaThat(v, m.gia));
      m.ban = true;
      v.cho!.daMua = true;
      if (m.loai === "khach") {
        v.khach.push({ ma: m.ma, id: m.id, tich: KHACH[m.id].tich0 ?? 0, gia: m.gia });
        for (const t of tichCo(v.khach)) if (!v.thongKe.tich.includes(t)) v.thongKe.tich.push(t);
      } else lenCap(v, m.so);
      break;
    }
    case "muaGoi": {
      const g = v.cho!.goi.find((x) => x.ma === h.ma)!;
      tieu(v, giaThat(v, g.gia));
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
    case "anCo": lenCap(v, h.so); dongGoi(v); break;
    case "themLa": v.bo.push(v.goi!.laMoi.find((l) => l.id === h.la)!); dongGoi(v); break;
    case "lamLa":
      if (v.goi!.id === "goi-tien") {
        v.bo = v.bo.filter((l) => !h.la.includes(l.id));
        for (const k of v.khach) KHACH[k.id].tien?.(v, k, h.la.length);
      } else for (const id of h.la) Object.assign(laTheoId(v, id), v.goi!.id === "goi-hoa" ? { hoa: h.hoa } : { mau: h.mau });
      dongGoi(v);
      break;
    case "boGoi": dongGoi(v); break;
    case "banKhach": {
      const k = v.khach.find((x) => x.ma === h.ma)!;
      v.loc += giaBanLai(k.gia);
      v.khach = v.khach.filter((x) => x !== k);
      for (const x of v.khach) KHACH[x.id].ban?.(v, x);
      break;
    }
    case "xepKhach": v.khach = h.ma.map((ma) => v.khach.find((k) => k.ma === ma)!); break;
  }
  return { van: v, ket };
}
