import { HE_SO, NAP_AM, NHOM, SO_HOA, VAN, so, type Nhom } from "./du-lieu.ts";
import { KHACH, TICH, chep, tichCo, type S, type Them, type TichId } from "./khach.ts";
import { mangMau, nhanNhom, type Luat } from "./nhom.ts";
import type { KhachNgoi, La, Van } from "./kieu.ts";

/** Ngẫu nhiên có hạt giống, trạng thái nằm trong ván. */
export function ngau(v: Van): number {
  v.rng = (v.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(v.rng ^ (v.rng >>> 15), 1 | v.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export type Buoc = {
  loai: "nhom" | "la" | "tay" | "napAm" | "khach" | "tich" | "dongSac" | "lienTay" | "gac";
  ma?: number; // id lá hoặc mã khách
  tich?: TichId;
  chu: string;
  nhan?: boolean; // bước nhân Khí
  luc: number;
  khi: number;
};
export type KetQua = { loai: Nhom; sac: boolean; lien: number; anDiem: number[]; luc: number; khi: number; diem: number; buoc: Buoc[]; chay: number[]; loc: number };
export const tenNhom = (n: { loai: Nhom; sac: boolean }) => `${NHOM[n.loai].ten}${n.sac ? " Đồng Sắc" : ""}`;

export const luatNhom = (v: Van): Luat => {
  const co = (id: string) => v.khach.some((k) => k.id === id && !biTat(v, k));
  return { doi: co("cau-khi"), haiTam: co("xoay-can-khon"), nhuom: co("tho-nhuom") };
};

// ---------- Người gác ----------

export const gacMan = (v: Van): number => (v.man === 2 && !v.khach.some((k) => k.id === "le-loi") ? v.gac : 0);

/** Khách không hoạt động vì người gác đêm. */
export function biTat(v: Van, k: KhachNgoi): boolean {
  if (v.pha !== "choi") return false;
  const g = gacMan(v);
  const i = v.khach.indexOf(k);
  return (g === 3 && i === 0) || (g === 17 && (i === 0 || i === v.khach.length - 1)) || (g === 14 && v.meHoac === k.ma);
}

/** Khí mà mỗi nhóm đã hạ thêm cho nhóm sau. */
export const daMoiNhom = (v: Van) => HE_SO.da + HE_SO.capDa * (v.cap.da ?? 0);
export const heDongSac = (v: Van) => HE_SO.dongSac + HE_SO.capDongSac * (v.cap.dongSac ?? 0);
/** Hệ số của nhóm thứ `lien` trong một lần hạ liền tay. Nhóm đầu là 1. */
export const heLienTay = (v: Van, lien: number) => 1 + (lien - 1) * (HE_SO.lienTay + HE_SO.capLienTay * (v.cap.lienTay ?? 0));

/** Lực, Khí gốc của nhóm theo cấp, cộng Đà. Chưa tính lá và khách. */
export function gocNhom(v: Van, n: Nhom): { luc: number; khi: number } {
  const cap = v.cap[n] ?? 0;
  const nua = v.pha === "choi" && gacMan(v) === 15 ? 0.5 : 1;
  const da = v.pha === "choi" ? daMoiNhom(v) * v.daHa.length : 0;
  return { luc: Math.ceil((NHOM[n].luc + cap * NHOM[n].capLuc) * nua), khi: Math.max(1, Math.ceil((NHOM[n].khi + cap * NHOM[n].capKhi) * nua)) + da };
}

// ---------- Chấm điểm ----------

const tron = (n: number) => Math.round(n * 1000) / 1000;

/** Chấm một nhóm hạ xuống. Thay đổi thẳng ván `v`: nuôi khách, cộng Lực vào lá, thêm Lộc. */
export function chamDiem(v: Van, ha: La[], ghi = true): KetQua {
  const g = gacMan(v);
  const luat = luatNhom(v);
  const { loai, sac } = nhanNhom(ha, luat)!;
  const ids = new Set(ha.map((l) => l.id));
  const theo = new Map(v.bo.map((l) => [l.id, l]));
  const r = () => ngau(v);
  const lien = v.lien + 1;
  const truoc = v.daHa.at(-1);
  v.soLan[loai] = (v.soLan[loai] ?? 0) + 1;
  const cam = (l: La) => g === 5 && mangMau(l, v.hanhCam!, luat.nhuom);
  const ngoi = v.khach.filter((k) => !biTat(v, k)).map((k) => ({ k, m: chep(v.khach, k, (x) => biTat(v, x)) }));
  const s: S = {
    v, nhom: ha, an: ha.filter((l) => !cam(l)), tay: v.tay.filter((id) => !ids.has(id)).map((id) => theo.get(id)!), loai, sac,
    thu: v.daHa.length + 1, lien, dem: v.man === 2, cuoi: v.conNhat <= 0,
    la: (l, h) => mangMau(l, h, luat.nhuom),
    lan: (l) => 1 + (l.hoa === "lan" ? 1 : 0) + ngoi.reduce((n, { m }) => n + ((m && KHACH[m.id].lap?.(l, s, m)) || 0), 0),
    xs: (p) => r() < p * (v.khach.some((k) => k.id === "lo-to") ? 2 : 1),
    ngau: r,
  };
  for (const { k } of ngoi) KHACH[k.id].truoc?.(s, k);

  let { luc, khi } = gocNhom(v, loai);
  let loc = 0;
  const buoc: Buoc[] = [];
  if (ghi) buoc.push({ loai: "nhom", chu: "", luc, khi });
  const them = (tu: Buoc["loai"], ma: number | undefined, t: Them | undefined | false, tich?: TichId) => {
    if (!t) return;
    const { l = 0, k = 0, x = 1, loc: tien = 0 } = t;
    if (!l && !k && x === 1 && !tien) return;
    luc = tron(luc + l);
    khi = tron((khi + k) * x);
    loc += tien;
    v.loc += tien;
    if (ghi) buoc.push({ loai: tu, ma, tich, nhan: x !== 1, luc, khi, chu: [l && `+${so(l)} Lực`, k && `+${so(k)} Khí`, x !== 1 && `×${so(x)} Khí`, tien && `+${tien} Lộc`].filter(Boolean).join("|") });
  };

  for (const id of v.napAm) {
    const n = NAP_AM[id];
    if (n.tacDung === "lucDanh") them("napAm", undefined, { l: n.so });
    if (n.tacDung === "khiDem" && s.dem) them("napAm", undefined, { k: n.so });
    if (n.tacDung === "khiCuoi" && s.cuoi) them("napAm", undefined, { k: n.so });
  }

  // Từng lá được tính, theo thứ tự đã chọn
  const chay: number[] = [];
  for (const l of s.an) {
    const lan = s.lan(l);
    for (let i = 0; i < lan; i++) {
      const t: Them = { l: VAN.lucLa + l.cong, k: 0 };
      if (l.hoa === "sen") t.l! += SO_HOA.senLuc;
      if (l.hoa === "gao") t.l! += SO_HOA.gaoLuc;
      if (l.hoa === "dao") t.k! += SO_HOA.daoKhi;
      if (l.hoa === "mai") t.loc = SO_HOA.maiLoc;
      if (l.hoa === "quynh" && s.dem) t.x = SO_HOA.quynhNhan;
      if (l.hoa === "phuong") t.x = SO_HOA.phuongNhan;
      for (const id of v.napAm) {
        const n = NAP_AM[id];
        if (n.tacDung === "lucHanh" && s.la(l, n.hanh)) t.l! += n.so;
        if ((n.tacDung === "khiHanh" && s.la(l, n.hanh)) || (n.tacDung === "khiCon" && n.con.includes(l.so))) t.k! += n.so;
      }
      them("la", l.id, t);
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

  // Đồng Sắc và Liền Tay nhân trước khách
  if (sac) them("dongSac", undefined, { x: heDongSac(v) });
  if (lien > 1) them("lienTay", undefined, { x: heLienTay(v, lien) });

  // Từng khách, từ trái sang phải
  for (const { k, m } of ngoi) {
    if (k.chat === "son-mai") them("khach", k.ma, { l: 50 });
    if (k.chat === "dat-vang") them("khach", k.ma, { k: 10 });
    if (m) them("khach", k.ma, KHACH[m.id].cuoi?.(s, m));
    if (k.chat === "kham-trai") them("khach", k.ma, { x: 1.5 });
  }
  for (const t of tichCo(ngoi.map(({ k }) => k))) them("tich", undefined, TICH[t].them, t);

  let diem = Math.floor(luc * khi);
  if ((g === 10 && !truoc) || (g === 6 && truoc?.loai === loai)) {
    diem = Math.floor(diem / 2);
    if (ghi) buoc.push({ loai: "gac", chu: "Nửa điểm", luc, khi });
  }
  for (const { k } of ngoi) KHACH[k.id].sau?.(s, k);
  v.lanCuoiAn = s.an.map((l) => l.id);
  return { loai, sac, lien, anDiem: s.an.map((l) => l.id), luc, khi, diem, buoc, chay, loc };
}

/** Bản sao đủ nông để chấm thử mà không đụng ván thật. */
export const saoVan = (v: Van): Van => ({
  ...v, bo: v.bo.map((l) => ({ ...l })), khach: v.khach.map((k) => ({ ...k })), tay: [...v.tay], phe: [...v.phe], ban: [...v.ban], daHa: [...v.daHa], doiThu: { ...v.doiThu, tay: [...v.doiThu.tay] }, cap: { ...v.cap }, soLan: { ...v.soLan }, dem: { ...v.dem }, tin: undefined,
});
export function chamThu(v: Van, ids: number[]): KetQua {
  const w = saoVan(v);
  return chamDiem(w, ids.map((id) => w.bo.find((l) => l.id === id)!), false);
}


