import {
  CHON_TOI_DA, DUONG, DS_HOA, DS_LUAT, DS_MAU, GIA_CO, GOI, HANG_GHE, LUC_LA_MOI, SO, SO_CON, SO_HOA, SO_LA_BAY, TAI, TI_LE_GOI, TI_LE_MON,
  gheKe, hangCua, type GoiId, type Hoa3, type LoaiHang, type LuatId, type Mau,
} from "./du-lieu.ts";
import { DS_KHACH, DS_LE, KHACH, LE, TICH, TI_LE_HANG, banCungTich, giaBanLai, giaKhach, tichCo, type KhachId, type LeId, type S, type Them, type TichId } from "./khach.ts";
import type { GoiBay, Gop, Khach, La, Luot, Mon, Pha, Van, VuaRoi } from "./kieu.ts";

export { giaBanLai };
export type { GoiBay, GoiMo, Khach, La, Luot, Mon, Pha, Van, VuaRoi } from "./kieu.ts";

export type Buoc = {
  loai: "la" | "khach" | "hang" | "luat" | "le" | "tich"; ghe?: number[]; ma?: number; tich?: TichId;
  chu: string; luc: number; khi: number; hang: number; loc: number;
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
const themKhung = (v: Van, gi: "go" | "luot" | "cong" | "goi") => thuc(v).reduce((t, k) => { const vai = vaiCua(v, k); return t + ((vai && KHACH[vai.id].them?.[gi]) ?? 0); }, 0);

export const tienLai = (v: Van) => Math.min(SO.laiToiDa, Math.floor(Math.max(0, v.loc) / SO.laiMoi));
export const giaDoiHang = (v: Van) => (v.cho?.doiHang === 0 && v.khach.some((k) => k.id === "ba-ban-nuoc") ? 0 : SO.giaDoiHang + (v.cho?.doiHang ?? 0));
export const giaThat = (v: Van, gia: number) => (v.khach.some((k) => k.id === "ong-dia") && v.cho && !v.cho.daMua ? Math.max(1, Math.floor(gia / 2)) : gia);
export const soCong = (v: Van) => SO.cong + themKhung(v, "cong");
export const soLuot = (v: Van) => SO.luot + themKhung(v, "luot") - (luatNay(v) === "voi" ? 1 : 0);
const gopCua = (v: Van): Gop[] => v.luot.thuTu.map((g) => v.luot.gop[g]);
/** Số lần gỡ và số con còn gọi được trong lượt này. Ngọ không tốn lượt gọi, gỡ một con thì được gọi con khác. */
export const conGo = (v: Van) => (luatNay(v) === "gio" ? Math.max(0, 1 - v.luot.daGo) : Math.max(0, SO.go + themKhung(v, "go") + gopCua(v).reduce((t, g) => t + g.go, 0) - v.luot.daGo));
export const conGoi = (v: Van) => Math.max(0, SO.goi + themKhung(v, "goi") - gopCua(v).filter((g) => g.vai !== 7).length);
export const conQuat = (v: Van) => Math.max(0, SO.quat - (v.luot.daQuat ?? 0));
/** Tài mà con này sẽ trổ: Thân mượn tài của con ngồi ngay trước. */
const vaiLa = (v: Van, l: La): number => (l.so === 9 ? gopCua(v).at(-1)?.vai ?? 9 : l.so);

/** Ghế trống mà lá này sẽ ngồi, hoặc undefined nếu trùng. */
export function gheCho(v: Van, l: La): number | undefined {
  const trong = (so: number) => v.luot.ghe[so] === undefined && !v.gheGay.includes(so);
  if (trong(l.so)) return l.so;
  if (l.hoa !== "cuc" && !(l.so === 5 && demKhach(v, "hoa-than"))) return;
  // Ngồi nhờ: ghế nào làm đủ nhiều hàng nhất, rồi tới ghế có nhiều người cùng đường nhất.
  const loi = (so: number) => DUONG.filter((d) => d.ghe.includes(so)).reduce((t, d) => {
    const co = d.ghe.filter((x) => v.luot.ghe[x] !== undefined).length;
    return t + (co === d.ghe.length - 1 ? 100 : co);
  }, 0);
  return HANG_GHE.flat().filter(trong).sort((a, b) => loi(b) - loi(a) || a - b)[0];
}
/** Gọi con này thì chuyện gì xảy ra: ngồi vào ghế trống, thế chỗ con cũ (tốn 1 lần gỡ), hay không vào được. */
export function cachVao(v: Van, l: La): { ghe: number; the: boolean } | undefined {
  const ghe = gheCho(v, l);
  if (ghe !== undefined && (conGoi(v) > 0 || vaiLa(v, l) === 7)) return { ghe, the: false };
  if (v.luot.ghe[l.so] !== undefined && conGo(v) > 0) return { ghe: l.so, the: true };
}
/** Các con ngoài cổng còn vào được, kể cả bằng cách thế chỗ. */
export const vaoDuoc = (v: Van) => v.luot.cong.filter((id) => cachVao(v, laTheoId(v, id)));

const NHOM_MAU: Record<Mau, number> = { hoa: 0, tho: 0, kim: 1, moc: 2, thuy: 2 };
const cungMau = (v: Van, a: Mau, b: Mau) => a === b || (demKhach(v, "tho-nhuom") > 0 && NHOM_MAU[a] === NHOM_MAU[b]);
/** Các ghế sát bên đang có con cùng màu. */
export const keCungMau = (v: Van, ghe: number): number[] => {
  const la = v.luot.ghe[ghe];
  if (la === undefined) return [];
  return gheKe(ghe).filter((x) => v.luot.ghe[x] !== undefined && cungMau(v, laTheoId(v, v.luot.ghe[x]).mau, laTheoId(v, la).mau));
};

/** Các hàng đang đủ con, và mỗi hàng nhân bao nhiêu. */
export type HangDu = { loai: LoaiHang; ghe: number[]; nhan: number; motMau: boolean };
export function hangDu(v: Van): HangDu[] {
  const luat = luatNay(v);
  const ngang = Math.max(SO.nhanHang.ngang, ...thuc(v).map((k) => { const vai = vaiCua(v, k); return (vai && KHACH[vai.id].hangNgang) ?? 0; }));
  return DUONG.filter((d) => !(luat === "mua" && d.loai === "xeo") && d.ghe.every((x) => v.luot.ghe[x] !== undefined)).map((d) => {
    const mau = d.ghe.map((x) => laTheoId(v, v.luot.ghe[x]).mau);
    const motMau = luat !== "phai" && mau.every((m) => cungMau(v, m, mau[0]));
    return { ...d, motMau, nhan: (d.loai === "ngang" ? ngang : SO.nhanHang[d.loai]) * (motMau ? SO.nhanMotMau : 1) };
  });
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
  const hang = { doc: 0, xeo: 0, ngang: 0 };
  for (const d of hangDu(v)) hang[d.loai]++;
  return {
    v, la: ngoi.at(-1)!, ghe, ngoi, thu: ngoi.length, truoc: ngoi.at(-2), ke: ghe === undefined ? 0 : keCungMau(v, ghe).length,
    hang, soHang: hang.doc + hang.xeo + hang.ngang, conGo: conGo(v),
    dem, nhieuMau: Math.max(...so), soMau: so.filter(Boolean).length,
  };
}

// ---------- Mở ván ----------

const luotTrong = (): Luot => ({ xap: [], ghe: {}, thuTu: [], cong: [], gop: {}, daGo: 0, luc: 0, khi: 0, hang: 1 });

export function vanMoi(hat: number, ngay?: string): Van {
  const v: Van = {
    phienBan: 3, hat, rng: hat | 0, maKe: 1, ngay, pha: "hoi", nam: 0, thang: 0, loc: SO.loc,
    bo: [], cap: Array(SO_CON + 1).fill(0), ran: 0, khach: [], luat: [], gheGay: [], leBay: [],
    diem: 0, conLuot: SO.luot, daLuot: 0, luot: luotTrong(),
    thongKe: { soHoi: 0, luotCao: 0, nhieuHang: 0, tich: [] },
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
  for (const k of [...v.khach]) if (v.khach.includes(k)) KHACH[k.id].vaoHoi?.(v, k, () => ngau(v));
  v.conLuot = soLuot(v);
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

/** Quạt: cả cổng đi về cuối hàng, các loài khác tới thay. Bộ bài quá ít loài thì loài cũ mới được quay lại. */
function quat(v: Van) {
  const cu = v.luot.cong;
  duoi(v, cu);
  buCong(v, 0, cu.map((id) => laTheoId(v, id).so));
  buCong(v);
  v.luot.daQuat = (v.luot.daQuat ?? 0) + 1;
}

const soChu = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
/** Viết phần cộng thêm thành chữ. */
export const chuThem = (t: Them) =>
  [t.l && `+${soChu(t.l)} Lực`, t.k && `+${soChu(t.k)} Khí`, t.x && t.x !== 1 && `×${soChu(t.x)} Khí`, t.loc && `+${t.loc} Lộc`].filter(Boolean).join(", ");

const nhanKhi = (khi: number, t: Them) => Math.ceil(Number(((khi + (t.k ?? 0)) * (t.x ?? 1)).toFixed(4)));
/** Tính lại Lực, Khí, Hàng từ những con đang ngồi. Con nào bị gỡ thì phần nó góp cũng mất. */
function tinhSan(v: Van, boHang: string[] = []) {
  const l = v.luot;
  l.luc = 0;
  l.khi = 0;
  for (const t of gopCua(v).flatMap((g) => g.them)) {
    l.luc += t.l ?? 0;
    l.khi = nhanKhi(l.khi, t);
  }
  if (luatNay(v) !== "phai") l.khi += SO.khiKe * l.thuTu.reduce((n, g) => n + keCungMau(v, g).length, 0) / 2;
  l.hang = hangDu(v).filter((d) => !boHang.includes(d.ghe.join())).reduce((n, d) => n * d.nhan, 1);
}
const ghiBuoc = (v: Van, b: Omit<Buoc, "luc" | "khi" | "hang" | "loc">): Buoc => ({ ...b, luc: v.luot.luc, khi: v.luot.khi, hang: v.luot.hang, loc: v.loc });

/** Gỡ con ở ghế này ra, nó về cuối hàng chờ. */
function goRa(v: Van, ghe: number) {
  const l = v.luot;
  l.xap.unshift(l.ghe[ghe]);
  delete l.ghe[ghe];
  delete l.gop[ghe];
  l.thuTu = l.thuTu.filter((g) => g !== ghe);
  l.daGo++;
  for (const k of thuc(v)) KHACH[k.id].go?.(v, k);
}

function ngoiVao(v: Van, id: number): Buoc[] {
  const l = v.luot;
  const la = laTheoId(v, id);
  const { ghe, the } = cachVao(v, la)!;
  if (the) goRa(v, ghe);
  const congCu = [...l.cong];
  const cho = congCu.indexOf(id);
  const vai = vaiLa(v, la);
  const gaTruoc = gopCua(v).reduce((t, g) => t + g.ga, 0);
  const hangCu = hangDu(v).map((d) => d.ghe.join());
  const buoc: Buoc[] = [];

  l.cong.splice(cho, 1);
  l.ghe[ghe] = id;
  l.thuTu.push(ghe);
  const gop: Gop = (l.gop[ghe] = { them: [], vai, go: 0, ga: 0 });
  const s = nhinSan(v);
  const hangMoi = hangDu(v).filter((d) => !hangCu.includes(d.ghe.join()));
  const cap = luatNay(v) === "co" ? 0 : v.cap[la.so];
  const ghi = (nguon: Pick<Buoc, "loai" | "ghe" | "ma">, t: (Them & { chu?: string }) | undefined | false) => {
    const chu = t && (t.chu ?? chuThem(t));
    if (!t || !chu) return;
    gop.them.push({ l: t.l, k: t.k, x: t.x });
    v.loc += t.loc ?? 0;
    tinhSan(v, hangMoi.map((d) => d.ghe.join()));
    buoc.push(ghiBuoc(v, { ...nguon, chu }));
  };
  const nguon = { loai: "la" as const, ghe: [ghe] };

  // 1. Điểm ngồi vào, cùng hoa trên lá.
  ghi(nguon, {
    l: SO.lucGoc + cap * SO.capLuc + gaTruoc + la.cong + (la.hoa === "sen" ? SO_HOA.sen : 0),
    k: SO.khiGoc + cap * SO.capKhi + (la.hoa === "dao" ? SO_HOA.dao : 0),
    loc: la.hoa === "mai" ? SO_HOA.mai : 0,
  });

  // 2. Tài của con.
  const lap = (la.hoa === "lan" ? 2 : 1) + (la.so === 6 ? demKhach(v, "ran-lot-da") : la.so === 9 ? demKhach(v, "khi-bat-chuoc") : 0);
  for (let i = 0; i < lap; i++) {
    switch (vai) {
      case 1: ghi(nguon, { loc: TAI.chuot }); break;
      case 2: ghi(nguon, { l: TAI.trau }); break;
      case 3: ghi(nguon, { k: TAI.ho }); break;
      case 4: gop.go += TAI.meo; ghi(nguon, { chu: `+${TAI.meo} lần gỡ` }); break;
      case 5: ghi(nguon, { k: TAI.rong * (s.thu - 1) }); break;
      case 6: ghi(nguon, { l: TAI.ran + v.ran }); v.ran += TAI.ranLon; break;
      case 7: if (!i) ghi(nguon, { chu: "Không tốn lượt gọi" }); break;
      case 8: ghi(nguon, { l: TAI.de * (HANG_GHE[hangCua(ghe)].filter((x) => l.ghe[x] !== undefined).length - 1) }); break;
      case 10: gop.ga += TAI.ga; ghi(nguon, { chu: `Con sau +${gaTruoc + gop.ga} Lực` }); break;
      case 11: ghi(nguon, { l: TAI.cho * gheKe(ghe).filter((x) => l.ghe[x] !== undefined).length }); break;
      case 12: ghi(nguon, { l: TAI.heo * Math.max(0, v.loc) }); break;
    }
  }
  if (la.hoa === "huong-duong") la.cong += SO_HOA.huongDuong;

  // 3. Nhân vật và lệ hội giúp ngay khi có con ngồi vào.
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k);
    if (vk) ghi({ loai: "khach", ma: k.ma }, KHACH[vk.id].ngoi?.(s, vk));
  }
  if (v.le) ghi({ loai: "le" }, LE[v.le].ngoi?.(s, { ma: 0, id: "", tich: 0, gia: 0 }));
  if (la.hoa === "quynh" && s.thu >= SO_HOA.quynhTu) ghi(nguon, { x: SO_HOA.quynhNhan });
  for (const k of thuc(v)) KHACH[k.id].lon?.(s, k);

  // 4. Các hàng vừa đủ con.
  hangMoi.forEach((d, i) => {
    tinhSan(v, hangMoi.slice(i + 1).map((x) => x.ghe.join()));
    buoc.push(ghiBuoc(v, { loai: "hang", ghe: d.ghe, chu: `×${d.nhan} Hàng` }));
  });
  tinhSan(v);

  // 5. Con sát bên đổi thành con khác. Chỗ nào trống thì con mới đứng đúng chỗ đó.
  const doi = congCu.filter((_, i) => Math.abs(i - cho) === 1);
  duoi(v, doi);
  const tranh = congCu.map((x) => laTheoId(v, x).so);
  congCu.forEach((x, i) => {
    if (x === id || doi.includes(x)) buCong(v, i, tranh, 1);
  });
  return buoc;
}

/** Phần cộng lúc Chốt: nhân vật từ trái sang phải, rồi tích xưa, rồi lệ hội. Hàng nhân sau cùng. */
function tinhChot(v: Van): { buoc: Buoc[]; diem: number } {
  const l = v.luot;
  const buoc: Buoc[] = [];
  const s = nhinSan(v);
  const ghi = (nguon: Pick<Buoc, "loai" | "ma" | "tich">, t: Them | undefined | false) => {
    const chu = t && chuThem(t);
    if (!t || !chu) return;
    l.luc += t.l ?? 0;
    l.khi = nhanKhi(l.khi, t);
    v.loc += t.loc ?? 0;
    buoc.push(ghiBuoc(v, { ...nguon, chu }));
  };
  for (const k of thuc(v)) {
    const vk = vaiCua(v, k);
    if (vk) ghi({ loai: "khach", ma: k.ma }, KHACH[vk.id].chot?.(s, vk));
  }
  for (const t of tichCo(thuc(v))) ghi({ loai: "tich", tich: t }, TICH[t].them);
  if (v.le) ghi({ loai: "le" }, LE[v.le].chot?.(s, { ma: 0, id: "", tich: 0, gia: 0 }));
  let diem = l.luc * l.khi * l.hang;
  const luat = luatNay(v);
  if ((luat === "trong" && v.daLuot === 0) || (luat === "kho" && s.soHang < 2)) {
    diem = Math.ceil(diem / 2);
    buoc.push(ghiBuoc(v, { loai: "luat", chu: "Nửa điểm" }));
  }
  for (const k of thuc(v)) KHACH[k.id].sauChot?.(s, k);
  return { buoc, diem };
}

function hetLuot(v: Van, diem: number) {
  const soHang = hangDu(v).length;
  v.vuaRoi = { diem, soHang };
  v.diem += diem;
  v.conLuot--;
  v.daLuot++;
  v.thongKe.luotCao = Math.max(v.thongKe.luotCao, diem);
  v.thongKe.nhieuHang = Math.max(v.thongKe.nhieuHang, soHang);
  const moc = mocThang(v);
  if (v.diem >= moc) ketHoi(v, false);
  else if (v.conLuot > 0) moLuot(v);
  else if (v.khach.some((k) => k.id === "coc-kien-troi") && v.diem >= moc * 0.6) ketHoi(v, true);
  else v.pha = "thua";
}

function ketHoi(v: Van, cocCuu: boolean) {
  const khach = v.khach.reduce((t, k) => t + (KHACH[k.id].thuong?.(v, k, conGo(v)) ?? 0), 0);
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
  | { t: "vaoHoi"; le: LeId } | { t: "ngoi"; la: number } | { t: "go"; ghe: number } | { t: "quat" } | { t: "chot" } | { t: "nhanThuong" } | { t: "sangNam" }
  | { t: "mua"; ma: number } | { t: "muaGoi"; ma: number } | { t: "doiHang" } | { t: "roiCho" }
  | { t: "anCo"; so: number } | { t: "themLa"; la: number } | { t: "lamLa"; la: number[]; hoa?: Hoa3; mau?: Mau } | { t: "boGoi" }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] };

/** Kết quả để giao diện diễn lại: "ngoi" là vừa có con ngồi vào, "chot" là hết lượt. */
export type Ket = { loai: "ngoi" | "chot"; buoc: Buoc[]; diem: number };

export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (p: Pha) => (v.pha === p ? undefined : "Chưa làm được lúc này");
  const du = (gia: number) => (v.loc < giaThat(v, gia) ? "Không đủ Lộc" : undefined);
  switch (h.t) {
    case "vaoHoi": return canPha("hoi") ?? (v.leBay.includes(h.le) ? undefined : "Chọn một lệ hội trước đã");
    case "ngoi": {
      const loi = canPha("choi") ?? (v.luot.cong.includes(h.la) ? undefined : "Con này không ở ngoài cổng");
      if (loi) return loi;
      const la = laTheoId(v, h.la);
      return cachVao(v, la) ? undefined : gheCho(v, la) === undefined ? (v.gheGay.includes(la.so) ? "Ghế này bị gãy" : "Ghế này đã có con ngồi, mà hết lần gỡ") : `Đủ ${SO.goi} con rồi, gỡ bớt 1 con mới gọi thêm được`;
    }
    case "go": return canPha("choi") ?? (v.luot.ghe[h.ghe] === undefined ? "Ghế này đang trống" : conGo(v) < 1 ? "Hết lần gỡ" : undefined);
    case "quat": return canPha("choi") ?? (conQuat(v) < 1 ? "Hết lần quạt" : undefined);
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
    case "go": goRa(v, h.ghe); tinhSan(v); break;
    case "quat": quat(v); break;
    case "ngoi": ket = { loai: "ngoi", buoc: ngoiVao(v, h.la), diem: 0 }; break;
    case "chot": {
      const k = tinhChot(v);
      ket = { loai: "chot", ...k };
      hetLuot(v, k.diem);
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
