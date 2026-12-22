import {
  BO_BAI, CHUC_NANG, COMBO, DS_CHUC_NANG, DS_HOA, DS_NAP_AM, DS_NGU_HANH, DS_QUA, GOI, HANH,
  LA_NGU_HANH, NAP_AM, NHOM_TU_XUNG, QUA_LOC, SO_CHUC_NANG, SO_HOA, TI_LE_GOI, TI_LE_HANG, TI_LE_HANG_LE, VAN, dangBat, giaMua, hanhSinhRa,
  type ChucNangId, type Combo, type GoiId, type Hanh, type HoaId, type NapAmId, type NguHanhId, type QuaId, type TacDung,
} from "./du-lieu.ts";
import { dangDung, type BanChinh } from "./chinh-sua.ts";
import { chamDiem, giaiDuoc, type BoiCanh, type KetQua, type KhachNgoi, type La } from "./cham-diem.ts";

export type Mon = { ma: number; gia: number; ban?: boolean } & (
  | { loai: "chucNang"; id: ChucNangId }
  | { loai: "nguHanh"; id: NguHanhId }
  | { loai: "hoa"; id: HoaId }
);
export type DoTrongTui = { ma: number; loai: "nguHanh"; id: NguHanhId } | { ma: number; loai: "hoa"; id: HoaId };
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type GoiMo = { id: GoiId; mon: Mon[]; la: La[]; veLai: Pha };
export type Pha = "chonMan" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";

export type Van = {
  phienBan: 1;
  /** Số liệu chủ game đã sửa, chép lại lúc mở ván để ván đang chơi không đổi số giữa chừng. */
  chinh?: BanChinh;
  hat: number;
  rng: number;
  maKe: number;
  boBai: string;
  pha: Pha;
  chang: number; // 0..7
  man: number; // 0 Sáng, 1 Chiều, 2 Đêm
  loc: number;
  bo: La[]; // toàn bộ bộ bài
  rut: number[]; // chồng rút, lấy từ cuối
  tay: number[];
  phe: number[];
  khach: KhachNgoi[];
  tui: DoTrongTui[];
  napAm: NapAmId[];
  cap: Partial<Record<Combo, number>>;
  soLan: Partial<Record<Combo, number>>;
  bossVan: number[][]; // boss của từng chặng
  hanhCam?: Hanh;
  qua: [QuaId, QuaId];
  diem: number;
  conDanh: number;
  conDoi: number;
  lanThu: number;
  comboDaDanh: Combo[];
  daXoay: boolean;
  themLuot: boolean;
  khachFree: boolean;
  cho?: { mon: Mon[]; goi: GoiBay[]; napAm?: { id: NapAmId; ban?: boolean }; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  ketMan?: { thuong: number; danhDu: number; lai: number; tam: number; napAm: number; cocCuu: boolean };
  thongKe: { bo: number; diemCao: number; boCao?: string; soMan: number };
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

/** Tổng con số của các nạp âm đã mua có cùng tác dụng. */
export const congNapAm = (v: Van, t: TacDung) => v.napAm.reduce((s, id) => s + (NAP_AM[id].tacDung === t ? NAP_AM[id].so : 0), 0);
const coKhach = (v: Van, k: ChucNangId) => v.khach.some((x) => x.id === k);
export const choChieu = (v: Van) => VAN.choChieu + congNapAm(v, "chieu");
export const choTui = (v: Van) => VAN.choTui + congNapAm(v, "tui");
export const soLaTay = (v: Van) => VAN.tay + congNapAm(v, "tay");
export const mocDiem = (chang: number, man: number) => Math.round((VAN.moc[chang] * VAN.heSoMan[man]) / 10) * 10;
/** Mốc của một màn trong chặng này, đã tính nạp âm giảm mốc màn Đêm. */
export const mocMan = (v: Van, man: number) => Math.round((mocDiem(v.chang, man) * (100 - (man === 2 ? congNapAm(v, "mocDem") : 0))) / 1000) * 10;
export const mocHienTai = (v: Van) => mocMan(v, v.man);
export const laTheoId = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;
export const bossChang = (v: Van) => v.bossVan[v.chang];
export const laDem = (v: Van) => v.man === 2;
export const tienLai = (v: Van) => Math.min(VAN.laiToiDa + congNapAm(v, "lai"), Math.floor(Math.max(0, v.loc) / VAN.laiMoi));
export const giaDoiHang = (v: Van) => Math.max(0, VAN.giaDoiHang + (v.cho?.doiHang ?? 0) - congNapAm(v, "doiHang"));
export const giaBanLai = (gia: number) => Math.max(1, Math.floor(gia / 2));
export const baLaSapRut = (v: Van) => (coKhach(v, "tien-tri") ? v.rut.slice(-SO_CHUC_NANG.tienTriXem).reverse().map((id) => laTheoId(v, id)) : []);

/** Giá thật phải trả, đã tính nạp âm giảm giá, Ông Địa và quà Khách quý. */
export function giaThat(v: Van, gia: number, loai: "chucNang" | "nguHanh" | "hoa" | "goi" | "napAm"): number {
  if (loai === "chucNang" && v.khachFree) return 0;
  let g = gia;
  for (const id of v.napAm) if (NAP_AM[id].tacDung === "giam") g *= 1 - NAP_AM[id].so / 100;
  if (coKhach(v, "ong-dia") && v.cho && !v.cho.daMua) g /= 2;
  return Math.max(1, Math.floor(g));
}

export function boiCanh(v: Van, danh: number[]): BoiCanh {
  return {
    tay: v.tay.filter((id) => !danh.includes(id)).map((id) => laTheoId(v, id)),
    khach: v.khach,
    napAm: v.napAm,
    cap: v.cap,
    boss: laDem(v) ? bossChang(v) : [],
    dem: laDem(v),
    lanThu: v.lanThu,
    lanCuoi: v.conDanh === 1,
    comboDaDanh: v.comboDaDanh,
    hanhCam: v.hanhCam,
  };
}

/** Các lá đánh ra luôn xếp theo thứ tự trên tay. */
export const xemTruoc = (v: Van, danh: number[]): KetQua =>
  chamDiem(v.tay.filter((id) => danh.includes(id)).map((id) => laTheoId(v, id)), boiCanh(v, danh));

// ---------- Mở ván ----------

export function vanMoi(hat: number, boBai = BO_BAI[0].id): Van {
  const bb = BO_BAI.find((b) => b.id === boBai)!;
  const v: Van = {
    phienBan: 1, chinh: dangDung(), hat, rng: hat | 0, maKe: 1, boBai, pha: "chonMan", chang: 0, man: 0, loc: VAN.loc,
    bo: [], rut: [], tay: [], phe: [], khach: [], tui: [], napAm: [], cap: {}, soLan: {}, bossVan: [], qua: ["loc", "loc"],
    diem: 0, conDanh: 0, conDoi: 0, lanThu: 0, comboDaDanh: [], daXoay: false, themLuot: false, khachFree: false,
    thongKe: { bo: 0, diemCao: 0, soMan: 0 },
  };
  for (const hanh of bb.hanh) for (const so of bb.con) v.bo.push({ id: v.maKe++, so, hanh, cong: 0 });
  const thuTu = tron(v, Array.from({ length: 12 }, (_, i) => i + 1));
  v.bossVan = thuTu.slice(0, VAN.soChang - 1).map((b) => [b]);
  // Chặng cuối là đêm Giao Thừa: hai con xung nhau cùng gác.
  const xung = NHOM_TU_XUNG.flatMap(([a, b, c, d]) => [[a, b], [c, d]]);
  v.bossVan.push(chon(v, xung));
  vaoChang(v);
  return v;
}

function vaoChang(v: Van) {
  v.qua = [chon(v, DS_QUA), chon(v, DS_QUA)];
  v.hanhCam = bossChang(v).includes(5) ? chon(v, HANH) : undefined;
}

/** 8 bùa trước đây, mỗi bùa thành nạp âm có cùng tác dụng. */
const BUA_CU: Record<string, NapAmId> = {
  "trong-dong": "son-dau-hoa", "quat-mo": "truong-luu-thuy", "chieu-cap": "thanh-dau-tho", "tay-nai": "dai-trach-tho",
  "don-ganh": "hai-trung-kim", "ong-heo": "thoa-xuyen-kim", "non-quai-thao": "dai-hai-thuy", "loa-phuong": "tuyen-trung-thuy",
};
type VanCu = Van & { bua?: string[]; cho?: { bua?: { id: string; ban?: boolean } } };

/** Ván lưu từ trước có thể mang bùa cũ hoặc cấp của combo đã bỏ. Cấp cao nhất của các combo ngũ hành cũ chuyển sang Đồng Hành. */
export function sangVanMoi({ bua, ...cu }: VanCu): Van {
  const laHanhCu = (c: string) => c.startsWith("bo_") || c === "nguHanh" || c === "tuongSinh";
  const con = (c: string): c is Combo => Object.hasOwn(COMBO, c);
  const gop = (bang: Partial<Record<Combo, number>>, ghep: (a: number, b: number) => number) => {
    const ra: Partial<Record<Combo, number>> = {};
    for (const [c, n] of Object.entries(bang)) {
      const moi = laHanhCu(c) ? "dongHanh" : c;
      if (con(moi)) ra[moi] = ghep(ra[moi] ?? 0, n);
    }
    return ra;
  };
  let cho = cu.cho;
  if (cho?.bua) {
    const { bua: b, ...con } = cho;
    cho = { ...con, napAm: { ...b, id: BUA_CU[b.id] } };
  }
  return {
    ...cu,
    ...(cho && { cho }),
    napAm: cu.napAm ?? (bua ?? []).map((b) => BUA_CU[b]),
    ...(cu.ketMan && { ketMan: { ...cu.ketMan, napAm: cu.ketMan.napAm ?? 0 } }),
    cap: gop(cu.cap, Math.max),
    soLan: gop(cu.soLan, (a, b) => a + b),
    comboDaDanh: [...new Set(cu.comboDaDanh.map((c) => (laHanhCu(c) ? "dongHanh" : c)).filter(con))],
  };
}

// ---------- Trong màn ----------

function rutBai(v: Van, n: number) {
  const up = laDem(v) && bossChang(v).includes(4);
  for (let i = 0; i < n && v.rut.length; i++) {
    const id = v.rut.pop()!;
    laTheoId(v, id).up = up;
    v.tay.push(id);
  }
}

function batDauMan(v: Van) {
  v.pha = "choi";
  v.diem = 0;
  v.lanThu = 0;
  v.comboDaDanh = [];
  v.daXoay = false;
  v.phe = [];
  v.tay = [];
  v.conDanh = VAN.lanDanh + congNapAm(v, "danh") + (v.themLuot ? 1 : 0);
  v.conDoi = VAN.lanDoi + congNapAm(v, "doi") + (v.themLuot ? 1 : 0) + (coKhach(v, "tay-tran") ? SO_CHUC_NANG.tayTranDoi : 0);
  v.themLuot = false;
  tron(v, v.bo);
  v.rut = v.bo.map((l) => l.id);
  const gao = v.rut.filter((id) => laTheoId(v, id).hoa === "gao").slice(0, soLaTay(v));
  v.rut = [...v.rut.filter((id) => !gao.includes(id)), ...gao];
  rutBai(v, soLaTay(v));
  for (const l of v.bo) {
    // Tay bài mở màn luôn ngửa, kể cả khi boss Mão gác.
    l.up = false;
    l.banDaVe = false;
  }
}

function doiHanh(l: La, h: Hanh) {
  l.hanhGoc ??= l.hanh;
  l.hanh = h;
}

function ketThucMan(v: Van, cocCuu: boolean) {
  for (const l of v.bo) {
    if (l.hanhGoc) l.hanh = l.hanhGoc;
    delete l.hanhGoc;
    l.up = false;
  }
  for (const k of v.khach) if (k.id === "thanh-giong") k.tich += SO_CHUC_NANG.giongKhi;
  if (cocCuu) v.khach = v.khach.filter((k) => k.id !== "coc-kien-troi");
  v.thongKe.soMan++;
  v.ketMan = {
    thuong: VAN.thuongMan[v.man],
    danhDu: v.conDanh,
    lai: tienLai(v),
    tam: coKhach(v, "co-tam") ? v.conDoi * SO_CHUC_NANG.tamLoc : 0,
    napAm: congNapAm(v, "thuong"),
    cocCuu,
  };
  v.pha = v.chang === VAN.soChang - 1 && v.man === 2 ? "thang" : "tongKet";
}

function danhBai(v: Van, ids: number[]): KetQua {
  const danh = v.tay.filter((id) => ids.includes(id));
  const kq = xemTruoc(v, danh);
  const la = danh.map((id) => laTheoId(v, id));
  const boss = laDem(v) ? bossChang(v).filter((b) => !giaiDuoc(b, la)) : [];
  const hoaTat = boss.includes(11);
  const anLa = la.filter((l) => kq.anDiem.includes(l.id));

  v.diem += kq.diem;
  v.conDanh--;
  v.lanThu++;
  v.daXoay = false;
  const combo = [kq.giap, kq.hanh].filter((c, i): c is Combo => !!c && !(i === 0 && c === "docHanh" && !!kq.hanh));
  for (const c of combo) {
    v.soLan[c] = (v.soLan[c] ?? 0) + 1;
    if (!v.comboDaDanh.includes(c)) v.comboDaDanh.push(c);
  }
  v.thongKe.bo++;
  if (kq.diem > v.thongKe.diemCao) {
    v.thongKe.diemCao = kq.diem;
    v.thongKe.boCao = combo.map((c) => COMBO[c].ten).join(" + ");
  }

  // Tác dụng sau khi ăn điểm
  if (boss.includes(12)) v.loc = Math.max(0, v.loc - danh.length);
  const khachChay = v.khach.filter((_, i) => !(i === 0 && boss.includes(3)));
  for (const l of anLa) {
    if (!hoaTat) {
      const lan = l.hoa === "lan" ? 2 : 1;
      if (l.hoa === "mai") v.loc += SO_HOA.maiLoc * lan;
      if (l.hoa === "huong-duong") l.cong += SO_HOA.huongDuong;
      if (l.hoa === "phuong") {
        l.phuongDaDung = (l.phuongDaDung ?? 0) + 1;
        if (l.phuongDaDung >= SO_HOA.phuongLan) {
          delete l.hoa;
          delete l.phuongDaDung;
        }
      }
    }
    for (const k of khachChay) {
      if (k.id === "mai-an-tiem" && l.hanh === "moc") l.cong++;
      if (k.id === "tho-ren" && l.hanh === "kim" && ngau(v) < 1 / 3) v.loc++;
    }
  }

  v.tay = v.tay.filter((id) => !danh.includes(id));
  for (const id of v.tay) laTheoId(v, id).up = false;
  for (const l of la) {
    l.up = false;
    if (l.hoa === "ban" && !hoaTat && !l.banDaVe) {
      l.banDaVe = true;
      v.tay.push(l.id);
    } else v.phe.push(l.id);
  }

  const moc = mocHienTai(v);
  if (v.diem >= moc) ketThucMan(v, false);
  else if (v.conDanh <= 0) {
    if (coKhach(v, "coc-kien-troi") && v.diem >= (moc * SO_CHUC_NANG.cocPhanTram) / 100) ketThucMan(v, true);
    else v.pha = "thua";
  } else {
    if (boss.includes(1) && v.tay.length) {
      const mat = chon(v, v.tay);
      v.tay = v.tay.filter((id) => id !== mat);
      v.phe.push(mat);
    }
    if (boss.includes(9)) for (const id of tron(v, [...v.tay]).slice(0, 2)) {
      const l = laTheoId(v, id);
      doiHanh(l, chon(v, HANH.filter((h) => h !== l.hanh)));
    }
    rutBai(v, soLaTay(v) - v.tay.length);
    if (!v.tay.length) v.pha = "thua";
  }
  return kq;
}

function doiBai(v: Van, ids: number[]) {
  const bo = v.tay.filter((id) => ids.includes(id));
  v.conDoi--;
  v.tay = v.tay.filter((id) => !bo.includes(id));
  let them = 0;
  const hoaTat = laDem(v) && bossChang(v).includes(11);
  for (const id of bo) {
    const l = laTheoId(v, id);
    if (l.hoa === "sim" && !hoaTat) them += SO_HOA.simRut;
    if (l.hanh === "thuy") for (const k of v.khach) if (k.id === "thuy-tinh") k.tich += SO_CHUC_NANG.thuyTinhLuc;
    v.phe.push(id);
  }
  rutBai(v, soLaTay(v) - v.tay.length + them);
}

// ---------- Chợ ----------

function khachNgau(v: Van, tranh: ChucNangId[]): ChucNangId | undefined {
  for (let i = 0; i < 20; i++) {
    const hang = theoTiLe(v, TI_LE_HANG);
    const ds = dangBat("chuc-nang", DS_CHUC_NANG).filter((k) => CHUC_NANG[k].hang === hang && !coKhach(v, k) && !tranh.includes(k));
    if (ds.length) return chon(v, ds);
  }
}
const monKhach = (v: Van, id: ChucNangId): Mon => ({ ma: v.maKe++, loai: "chucNang", id, gia: giaMua("chuc-nang", id) });
const monHanh = (v: Van, id: NguHanhId): Mon => ({ ma: v.maKe++, loai: "nguHanh", id, gia: giaMua("ngu-hanh", id) });
const monHoa = (v: Van, id: HoaId): Mon => ({ ma: v.maKe++, loai: "hoa", id, gia: giaMua("hoa", id) });

function bayMon(v: Van): Mon[] {
  const ra: Mon[] = [];
  while (ra.length < 3) {
    const loai = ra.length === 0 ? "chucNang" : theoTiLe(v, TI_LE_HANG_LE);
    const k = loai === "chucNang" && khachNgau(v, ra.flatMap((m) => (m.loai === "chucNang" ? [m.id] : [])));
    if (k) ra.push(monKhach(v, k));
    else if (loai === "hoa") ra.push(monHoa(v, chon(v, dangBat("hoa", DS_HOA))));
    else ra.push(monHanh(v, chon(v, dangBat("ngu-hanh", DS_NGU_HANH))));
  }
  return ra;
}

function moCho(v: Van) {
  const napAmCu = v.man === 0 ? undefined : v.cho?.napAm;
  const conNapAm = dangBat("nap-am", DS_NAP_AM).filter((id) => !v.napAm.includes(id));
  const goi: GoiBay[] = [];
  const tiLeGoi = Object.fromEntries(dangBat("goi", Object.keys(TI_LE_GOI) as GoiId[]).map((id) => [id, TI_LE_GOI[id]])) as Record<GoiId, number>;
  while (goi.length < 2) {
    const id = theoTiLe(v, tiLeGoi);
    goi.push({ ma: v.maKe++, id, gia: giaMua("goi", id) });
  }
  v.cho = {
    mon: bayMon(v),
    goi,
    napAm: napAmCu ?? (conNapAm.length ? { id: chon(v, conNapAm) } : undefined),
    doiHang: 0,
    daMua: false,
  };
  v.pha = "cho";
}

function moGoi(v: Van, id: GoiId) {
  const g: GoiMo = { id, mon: [], la: [], veLai: v.pha };
  const xem = GOI[id].xem + congNapAm(v, "goi");
  if (id === "goi-hoa") g.mon = tron(v, dangBat("hoa", DS_HOA)).slice(0, xem).map((h) => monHoa(v, h));
  if (id === "goi-hanh") g.mon = tron(v, dangBat("ngu-hanh", DS_NGU_HANH)).slice(0, xem).map((h) => monHanh(v, h));
  if (id === "goi-khach") {
    while (g.mon.length < xem) {
      const k = khachNgau(v, g.mon.flatMap((m) => (m.loai === "chucNang" ? [m.id] : [])));
      if (!k) break;
      g.mon.push(monKhach(v, k));
    }
  }
  if (id === "goi-giap") {
    for (let i = 0; i < xem; i++) {
      const l: La = { id: v.maKe++, so: 1 + Math.floor(ngau(v) * 12), hanh: chon(v, HANH), cong: 0 };
      if (ngau(v) < 0.5) l.hoa = chon(v, dangBat("hoa", DS_HOA));
      g.la.push(l);
    }
  }
  v.goi = g;
  v.pha = "goi";
}

function nangCap(v: Van, id: NguHanhId) {
  for (const c of LA_NGU_HANH[id].nang) v.cap[c] = (v.cap[c] ?? 0) + 1;
}
function ganHoa(l: La, h: HoaId) {
  l.hoa = h;
  delete l.phuongDaDung;
}

function sangMan(v: Van) {
  v.khachFree = false;
  v.ketMan = undefined;
  if (++v.man > 2) {
    v.man = 0;
    v.chang++;
    v.cho = undefined;
    vaoChang(v);
  }
  v.pha = "chonMan";
}

// ---------- Hành động ----------

export type HanhDong =
  | { t: "vaoMan" }
  | { t: "boQua" }
  | { t: "danh"; la: number[] }
  | { t: "doi"; la: number[] }
  | { t: "xoay"; la: number }
  | { t: "xepTay"; la: number[] }
  | { t: "nhanThuong" }
  | { t: "mua"; ma: number }
  | { t: "muaNapAm" }
  | { t: "muaGoi"; ma: number }
  | { t: "doiHang" }
  | { t: "roiCho" }
  | { t: "chonGoi"; ma: number }
  | { t: "boGoi" }
  | { t: "dungTui"; ma: number; laGan?: number }
  | { t: "banKhach"; ma: number }
  | { t: "banTui"; ma: number }
  | { t: "chuyenKhach"; ma: number; huong: -1 | 1 }
  | { t: "xepKhach"; ma: number[] };

/** Lý do không làm được, hoặc undefined nếu làm được. Giao diện dùng để khóa nút và báo cho người chơi. */
export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (...p: Pha[]) => (p.includes(v.pha) ? undefined : "Chưa làm được lúc này");
  const soLuong = (la: number[]) =>
    la.length < 1 ? "Chọn ít nhất 1 lá" : la.length > VAN.chonToiDa ? `Chọn tối đa ${VAN.chonToiDa} lá` : la.some((x) => !v.tay.includes(x)) ? "Lá không còn trên tay" : undefined;
  switch (h.t) {
    case "vaoMan": return canPha("chonMan");
    case "boQua": return canPha("chonMan") ?? (v.man === 2 ? "Không bỏ qua được boss" : undefined);
    case "danh": return canPha("choi") ?? soLuong(h.la);
    case "doi": return canPha("choi") ?? (v.conDoi < 1 ? "Hết lần đổi" : soLuong(h.la));
    case "xoay":
      return canPha("choi") ?? (!coKhach(v, "xoay-can-khon") ? "Chưa có Xoay Càn Khôn" : v.daXoay ? "Đã xoay, đánh xong mới xoay tiếp" : !v.tay.includes(h.la) ? "Chọn đúng 1 lá trên tay" : undefined);
    case "xepTay": return canPha("choi");
    case "nhanThuong": return canPha("tongKet");
    case "mua": {
      const m = v.cho?.mon.find((x) => x.ma === h.ma);
      if (!m || m.ban) return "Món này đã bán";
      if (v.loc < giaThat(v, m.gia, m.loai)) return "Không đủ Lộc";
      if (m.loai === "chucNang") return canPha("cho") ?? (v.khach.length >= choChieu(v) ? "Chiếu hết chỗ, bán bớt 1 lá" : undefined);
      return canPha("cho") ?? (v.tui.length >= choTui(v) ? "Túi đầy, dùng hoặc bán bớt 1 lá" : undefined);
    }
    case "muaNapAm":
      return canPha("cho") ?? (!v.cho?.napAm || v.cho.napAm.ban ? "Nạp âm đã bán" : v.loc < giaThat(v, giaMua("nap-am", v.cho!.napAm!.id), "napAm") ? "Không đủ Lộc" : undefined);
    case "muaGoi": {
      const g = v.cho?.goi.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!g || g.ban ? "Gói đã bán" : v.loc < giaThat(v, g.gia, "goi") ? "Không đủ Lộc" : undefined);
    }
    case "doiHang": return canPha("cho") ?? (v.loc < giaDoiHang(v) ? "Không đủ Lộc" : undefined);
    case "roiCho": return canPha("cho");
    case "boGoi": return canPha("goi");
    case "chonGoi": {
      if (v.pha !== "goi" || !v.goi) return "Chưa mở gói";
      const m = v.goi.mon.find((x) => x.ma === h.ma);
      if (!m) return v.goi.la.some((l) => l.id === h.ma) ? undefined : "Không có lá này";
      if (m.loai === "chucNang" && v.khach.length >= choChieu(v)) return "Chiếu hết chỗ, bán bớt 1 lá";
      if (m.loai === "hoa" && v.tui.length >= choTui(v)) return "Túi đầy, dùng hoặc bán bớt 1 lá";
      return;
    }
    case "dungTui": {
      const d = v.tui.find((x) => x.ma === h.ma);
      if (!d || v.pha === "thua" || v.pha === "thang") return "Không dùng được";
      if (d.loai === "nguHanh") return;
      return v.pha !== "choi" ? "Vào màn rồi mới gắn được hoa" : !v.tay.includes(h.laGan!) ? "Chọn đúng 1 lá trên tay" : undefined;
    }
    case "banKhach": case "chuyenKhach": return v.khach.some((k) => k.ma === h.ma) ? undefined : "Không có lá này";
    case "xepKhach": return h.ma.length === v.khach.length && v.khach.every((k) => h.ma.includes(k.ma)) ? undefined : "Không xếp được";
    case "banTui": return v.tui.some((k) => k.ma === h.ma) ? undefined : "Không có lá này";
  }
}

/** Làm một hành động, trả về ván mới. Đánh bài thì kèm kết quả chấm điểm để giao diện diễn lại từng bước. */
export function lam(cu: Van, h: HanhDong): { van: Van; ketQua?: KetQua; loi?: string } {
  const loi = viSaoKhong(cu, h);
  if (loi) return { van: cu, loi };
  const v = structuredClone(cu);
  let ketQua: KetQua | undefined;
  switch (h.t) {
    case "vaoMan": batDauMan(v); break;
    case "boQua": {
      const q = v.qua[v.man];
      sangMan(v);
      if (q === "loc") v.loc += QUA_LOC;
      if (q === "khach-free") v.khachFree = true;
      if (q === "them-danh") v.themLuot = true;
      if (q === "nang-combo") {
        const c = (Object.entries(v.soLan) as [Combo, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "nhiHop";
        v.cap[c] = (v.cap[c] ?? 0) + 2;
      }
      if (q === "goi-hoa" || q === "goi-hanh") moGoi(v, q);
      break;
    }
    case "danh": ketQua = danhBai(v, h.la); break;
    case "doi": doiBai(v, h.la); break;
    case "xoay": {
      const l = laTheoId(v, h.la);
      doiHanh(l, hanhSinhRa(l.hanh));
      v.daXoay = true;
      break;
    }
    case "xepTay": if (h.la.length === v.tay.length && h.la.every((x) => v.tay.includes(x))) v.tay = h.la; break;
    case "nhanThuong": {
      const k = v.ketMan!;
      v.loc += k.thuong + k.danhDu + k.lai + k.tam + k.napAm;
      moCho(v);
      break;
    }
    case "mua": {
      const m = v.cho!.mon.find((x) => x.ma === h.ma)!;
      const gia = giaThat(v, m.gia, m.loai);
      v.loc -= gia;
      m.ban = true;
      v.cho!.daMua = true;
      if (m.loai === "chucNang") v.khach.push({ ma: m.ma, id: m.id, tich: 0, gia: m.gia });
      else v.tui.push({ ma: m.ma, loai: m.loai, id: m.id } as DoTrongTui);
      break;
    }
    case "muaNapAm":
      v.loc -= giaThat(v, giaMua("nap-am", v.cho!.napAm!.id), "napAm");
      v.cho!.daMua = true;
      v.cho!.napAm!.ban = true;
      v.napAm.push(v.cho!.napAm!.id);
      break;
    case "muaGoi": {
      const g = v.cho!.goi.find((x) => x.ma === h.ma)!;
      v.loc -= giaThat(v, g.gia, "goi");
      v.cho!.daMua = true;
      g.ban = true;
      moGoi(v, g.id);
      break;
    }
    case "doiHang":
      v.loc -= giaDoiHang(v);
      v.cho!.doiHang++;
      v.cho!.mon = bayMon(v);
      break;
    case "roiCho": sangMan(v); break;
    case "chonGoi": {
      const g = v.goi!;
      const m = g.mon.find((x) => x.ma === h.ma);
      if (!m) v.bo.push(g.la.find((l) => l.id === h.ma)!);
      else if (m.loai === "chucNang") v.khach.push({ ma: m.ma, id: m.id, tich: 0, gia: m.gia });
      else if (m.loai === "nguHanh") nangCap(v, m.id);
      else v.tui.push({ ma: m.ma, loai: "hoa", id: m.id });
      v.pha = g.veLai;
      v.goi = undefined;
      break;
    }
    case "boGoi": v.pha = v.goi!.veLai; v.goi = undefined; break;
    case "dungTui": {
      const d = v.tui.find((x) => x.ma === h.ma)!;
      if (d.loai === "nguHanh") nangCap(v, d.id);
      else ganHoa(laTheoId(v, h.laGan!), d.id);
      v.tui = v.tui.filter((x) => x.ma !== h.ma);
      break;
    }
    case "banKhach": {
      const k = v.khach.find((x) => x.ma === h.ma)!;
      v.loc += giaBanLai(k.gia);
      v.khach = v.khach.filter((x) => x !== k);
      break;
    }
    case "banTui":
      v.loc += 1;
      v.tui = v.tui.filter((x) => x.ma !== h.ma);
      break;
    case "xepKhach": v.khach = h.ma.map((ma) => v.khach.find((k) => k.ma === ma)!); break;
    case "chuyenKhach": {
      const i = v.khach.findIndex((x) => x.ma === h.ma);
      const j = i + h.huong;
      if (j >= 0 && j < v.khach.length) [v.khach[i], v.khach[j]] = [v.khach[j], v.khach[i]];
      break;
    }
  }
  return { van: v, ketQua };
}
