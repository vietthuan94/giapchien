import { COMBO, DS_COMBO, HANH, NAP_AM, SO_HOA, VAN, nhiHopVoi, so, type Combo, type Hanh } from "./du-lieu.ts";
import { KHACH, TICH, chep, nhomDu, tichCo, type S, type Them, type TichId } from "./khach.ts";
import type { KhachNgoi, La, Van } from "./kieu.ts";

/** Ngẫu nhiên có hạt giống, trạng thái nằm trong ván. */
export function ngau(v: Van): number {
  v.rng = (v.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(v.rng ^ (v.rng >>> 15), 1 | v.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export type Buoc = {
  loai: "combo" | "la" | "tay" | "napAm" | "khach" | "tich" | "tamHop" | "gac";
  ma?: number; // id lá, mã khách, hoặc số thứ tự nhóm Tam Hợp
  tich?: TichId;
  chu: string;
  nhan?: boolean; // bước nhân Khí
  luc: number;
  khi: number;
};
export type KetQua = { combo: Combo; anDiem: number[]; luc: number; khi: number; diem: number; buoc: Buoc[]; chay: number[]; loc: number };

// ---------- Nhận bộ ----------

type LuatBo = { bon?: boolean; nhay?: boolean; nhuom?: boolean; tatCa?: boolean };
export const luatBo = (v: Van): LuatBo => {
  const co = (id: string) => v.khach.some((k) => k.id === id && !biTat(v, k));
  return { bon: co("xoay-can-khon"), nhay: co("cau-khi"), nhuom: co("tho-nhuom"), tatCa: co("thach-sanh") };
};
const GAN: Partial<Record<Hanh, Hanh>> = { hoa: "tho", tho: "hoa", thuy: "moc", moc: "thuy" };
export const mangMau = (l: La, h: Hanh, nhuom?: boolean) => l.hoa === "cuc" || l.hanh === h || (!!nhuom && GAN[l.hanh] === h);

function rongRan(la: La[], can: number, nhay?: boolean): La[] | undefined {
  const co = new Map<number, La>();
  for (const l of la) if (!co.has(l.so)) co.set(l.so, l);
  if (co.size < can) return;
  let hay: La[] = [];
  for (const dau of co.keys()) {
    const day = [co.get(dau)!];
    for (let vt = dau, di = 0; ; ) {
      const buoc = [1, ...(nhay ? [2] : [])].find((b) => di + b < 12 && co.has(((vt - 1 + b) % 12) + 1));
      if (!buoc) break;
      di += buoc;
      vt = ((vt - 1 + buoc) % 12) + 1;
      day.push(co.get(vt)!);
    }
    if (day.length > hay.length) hay = day;
  }
  return hay.length >= can ? hay : undefined;
}

export type Bo = { combo: Combo; an: La[]; chua: Set<Combo> };
export function nhanBo(la: La[], luat: LuatBo = {}): Bo {
  const can = luat.bon ? 4 : 5;
  const nhom = new Map<number, La[]>();
  for (const l of la) nhom.set(l.so, [...(nhom.get(l.so) ?? []), l]);
  const [a = [], b = []] = [...nhom.values()].sort((x, y) => y.length - x.length);
  const co: Partial<Record<Combo, La[]>> = {};
  const hay = [...la].sort((x, y) => (y.hoa ? 1000 : 0) + y.cong - (x.hoa ? 1000 : 0) - x.cong)[0];
  co.docHanh = [hay];
  if (a.length >= 2) co.capDoi = a.slice(0, 2);
  if (a.length >= 2 && b.length >= 2) co.songDoi = [...a.slice(0, 2), ...b.slice(0, 2)];
  if (a.length >= 3) co.boBa = a.slice(0, 3);
  if (a.length >= 3 && b.length >= 2) co.doanVien = [...a, ...b];
  if (a.length >= 4) co.tuQuy = a.slice(0, 4);
  if (a.length >= 5) co.nguQuy = a;
  if (la.length >= can) {
    for (const h of HANH) {
      const m = la.filter((l) => mangMau(l, h, luat.nhuom));
      if (m.length >= can && m.length > (co.dongHanh?.length ?? 0)) co.dongHanh = m;
    }
    co.rongRan = rongRan(la, can, luat.nhay);
  }
  const gop = (x: La[], y: La[]) => [...new Set([...x, ...y])];
  if (co.dongHanh && co.rongRan) co.thangLong = gop(co.dongHanh, co.rongRan);
  if (co.dongHanh && co.doanVien) co.hoiLang = co.doanVien;
  if (co.dongHanh && co.nguQuy) co.nguLinh = co.nguQuy;
  const combo = DS_COMBO.find((c) => co[c])!;
  const an = luat.tatCa ? la : la.filter((l) => co[combo]!.includes(l));
  return { combo, an, chua: new Set(DS_COMBO.filter((c) => co[c])) };
}

// ---------- Người gác ----------

export const gacMan = (v: Van): number => (v.man === 2 && !v.khach.some((k) => k.id === "le-loi") ? v.gac : 0);

/** Khách không hoạt động vì người gác đêm. */
export function biTat(v: Van, k: KhachNgoi): boolean {
  if (v.pha !== "choi") return false;
  const g = gacMan(v);
  const i = v.khach.indexOf(k);
  return (g === 3 && i === 0) || (g === 17 && (i === 0 || i === v.khach.length - 1)) || (g === 14 && v.meHoac === k.ma);
}

/** Lực, Khí gốc của bộ theo cấp, chưa tính lá và khách. */
export function gocBo(v: Van, c: Combo): { luc: number; khi: number } {
  const cap = v.cap[c] ?? 0;
  const g = v.pha === "choi" ? gacMan(v) : 0;
  const nua = g === 15 || (g === 6 && v.comboDaDanh.includes(c)) ? 0.5 : 1;
  return { luc: Math.ceil((COMBO[c].luc + cap * COMBO[c].capLuc) * nua), khi: Math.max(1, Math.ceil((COMBO[c].khi + cap * COMBO[c].capKhi) * nua)) };
}

// ---------- Chấm điểm ----------

const tron = (n: number) => Math.round(n * 1000) / 1000;

/** Chấm một lần đánh. Thay đổi thẳng ván `v`: nuôi khách, cộng Lực vào lá, thêm Lộc. */
export function chamDiem(v: Van, danh: La[], ghi = true): KetQua {
  const g = gacMan(v);
  const luat = luatBo(v);
  const { combo, an, chua } = nhanBo(danh, luat);
  const ids = new Set(danh.map((l) => l.id));
  const theo = new Map(v.bo.map((l) => [l.id, l]));
  const r = () => ngau(v);
  const lanDau = v.lanThu === 0;
  const daDanh = v.comboDaDanh.includes(combo);
  v.soLan[combo] = (v.soLan[combo] ?? 0) + 1;
  const cam = (l: La) => g === 5 && mangMau(l, v.hanhCam!, luat.nhuom);
  const ngoi = v.khach.filter((k) => !biTat(v, k)).map((k) => ({ k, m: chep(v.khach, k, (x) => biTat(v, x)) }));
  const tinh = an.filter((l) => !cam(l));
  const coHop = (l: La) => tinh.some((m) => m.so === nhiHopVoi(l.so));
  const s: S = {
    v, danh, an: tinh, tay: v.tay.filter((id) => !ids.has(id)).map((id) => theo.get(id)!), combo, chua,
    dem: v.man === 2, dau: lanDau, cuoi: v.conDanh === 1, daDanh,
    la: (l, h) => mangMau(l, h, luat.nhuom),
    lan: (l) => 1 + (l.hoa === "lan" ? 1 : 0) + (coHop(l) ? VAN.nhiHop : 0) + ngoi.reduce((n, { m }) => n + ((m && KHACH[m.id].lap?.(l, s, m)) || 0), 0),
    xs: (p) => r() < p * (v.khach.some((k) => k.id === "lo-to") ? 2 : 1),
    ngau: r,
  };
  for (const { k } of ngoi) KHACH[k.id].truoc?.(s, k);

  let { luc, khi } = gocBo(v, combo);
  let loc = 0;
  const buoc: Buoc[] = [];
  if (ghi) buoc.push({ loai: "combo", chu: "", luc, khi });
  const them = (loai: Buoc["loai"], ma: number | undefined, t: Them | undefined | false, tich?: TichId, nhan = "") => {
    if (!t) return;
    const { l = 0, k = 0, x = 1, loc: tien = 0 } = t;
    if (!l && !k && x === 1 && !tien) return;
    luc = tron(luc + l);
    khi = tron((khi + k) * x);
    loc += tien;
    v.loc += tien;
    if (ghi) buoc.push({ loai, ma, tich, nhan: x !== 1, luc, khi, chu: [nhan, l && `+${so(l)} Lực`, k && `+${so(k)} Khí`, x !== 1 && `×${so(x)} Khí`, tien && `+${tien} Lộc`].filter(Boolean).join("|") });
  };

  for (const id of v.napAm) {
    const n = NAP_AM[id];
    if (n.tacDung === "lucDanh") them("napAm", undefined, { l: n.so });
    if (n.tacDung === "khiDem" && s.dem) them("napAm", undefined, { k: n.so });
    if (n.tacDung === "khiCuoi" && s.cuoi) them("napAm", undefined, { k: n.so });
  }

  // Từng lá được tính, theo thứ tự đánh ra
  const chay: number[] = [];
  for (const l of s.an) {
    const lan = s.lan(l);
    for (let i = 0; i < lan; i++) {
      const t: Them = { l: VAN.lucLa + l.cong, k: 0 };
      if (l.hoa === "sen") t.l! += SO_HOA.senLuc;
      if (l.hoa === "gao") t.l! += 15;
      if (l.hoa === "dao") t.k! += SO_HOA.daoKhi;
      if (l.hoa === "mai") t.loc = SO_HOA.maiLoc;
      if (l.hoa === "quynh" && s.dem) t.x = SO_HOA.quynhNhan;
      if (l.hoa === "phuong") t.x = SO_HOA.phuongNhan;
      for (const id of v.napAm) {
        const n = NAP_AM[id];
        if (n.tacDung === "lucHanh" && s.la(l, n.hanh)) t.l! += n.so;
        if ((n.tacDung === "khiHanh" && s.la(l, n.hanh)) || (n.tacDung === "khiCon" && n.con.includes(l.so))) t.k! += n.so;
      }
      them("la", l.id, t, undefined, i === 1 && coHop(l) ? "Nhị Hợp" : "");
      for (const { k, m } of ngoi) if (m) them("khach", k.ma, KHACH[m.id].la?.(l, s, m));
    }
    if (l.hoa === "huong-duong") l.cong += SO_HOA.huongDuong * lan;
    if (l.hoa === "phuong" && s.xs(SO_HOA.phuongRung)) chay.push(l.id);
  }

  // Lá còn giữ trên tay
  const lanTay = 1 + ngoi.filter(({ m }) => m?.id === "trong-com").length;
  for (const l of s.tay) {
    if (cam(l)) continue;
    for (let i = 0; i < lanTay; i++) {
      if (l.hoa === "sung") them("tay", l.id, { x: SO_HOA.sungNhan });
      for (const { m } of ngoi) if (m) them("tay", l.id, KHACH[m.id].tay?.(l, s, m));
    }
  }

  // Từng khách, từ trái sang phải
  for (const { k, m } of ngoi) {
    if (k.chat === "son-mai") them("khach", k.ma, { l: 50 });
    if (k.chat === "dat-vang") them("khach", k.ma, { k: 10 });
    if (m) them("khach", k.ma, KHACH[m.id].cuoi?.(s, m));
    if (k.chat === "kham-trai") them("khach", k.ma, { x: 1.5 });
  }
  for (const t of tichCo(ngoi.map(({ k }) => k))) them("tich", undefined, TICH[t].them, t);
  for (const n of nhomDu(v.gom)) them("tamHop", n, { x: VAN.tamHop });

  let diem = Math.floor(luc * khi);
  if (g === 10 && lanDau) {
    diem = Math.floor(diem / 2);
    if (ghi) buoc.push({ loai: "gac", chu: "Nửa điểm", luc, khi });
  }
  for (const { k } of ngoi) KHACH[k.id].sau?.(s, k);
  v.lanCuoiAn = s.an.map((l) => l.id);
  return { combo, anDiem: s.an.map((l) => l.id), luc, khi, diem, buoc, chay, loc };
}

/** Bản sao đủ nông để chấm thử mà không đụng ván thật. */
export const saoVan = (v: Van): Van => ({
  ...v, bo: v.bo.map((l) => ({ ...l })), khach: v.khach.map((k) => ({ ...k })), tay: [...v.tay], phe: [...v.phe], cap: { ...v.cap }, soLan: { ...v.soLan }, dem: { ...v.dem }, tin: undefined,
});
export function chamThu(v: Van, ids: number[]): KetQua {
  const w = saoVan(v);
  return chamDiem(w, ids.map((id) => w.bo.find((l) => l.id === id)!), false);
}


