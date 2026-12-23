import {
  CHUC_NANG as CHUC_NANG_1, HANH, NHOM_TU_XUNG, TEN_HANH, VONG_SINH, hanhSinhRa,
  type ChucNangId, type GoiId, type Hanh, type HoaId, type NapAmId, type NguHanhId,
} from "../giap/du-lieu.ts";
import {
  CHUC_NANG, DS_CHUC_NANG, DS_HOA, DS_NAP_AM, DS_NGU_HANH, DS_QUA, GIA_HANG, GIA_NAP_AM, GIA_NGU_HANH, GOI, NAP_AM, QUA_LOC, SO, SO_CHUC_NANG as S,
  SO_CON, SO_HOA, SO_LA_GAN_HOA, TI_LE_GOI, TI_LE_HANG, TI_LE_MON, dauCua, type QuaId, type TacDung,
} from "./du-lieu.ts";

export type La = { id: number; so: number; hanh: Hanh; cong: number; hoa?: HoaId; phuongDaDung?: number; hanhGoc?: Hanh; banDaVe?: boolean };
export type KhachNgoi = { ma: number; id: ChucNangId; tich: number; gia: number };
export type Mon = { ma: number; gia: number; ban?: boolean } & ({ loai: "chucNang"; id: ChucNangId } | { loai: "nguHanh"; id: NguHanhId });
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
/** Gói hoa bày `hoa` và `la` trong bộ để gắn. Gói con giáp bày `laMoi` chưa có trong bộ. */
export type GoiMo = { id: GoiId; mon: Mon[]; hoa: HoaId[]; la: number[]; laMoi: La[]; veLai: Pha };
export type Pha = "chonMan" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";
/** Đoàn đang đi trên bàn. `dai` là số lá được tính, `la` là các lá đã đi theo thứ tự. */
export type Doan = { dai: number; la: number[] };

export type Van = {
  phienBan: 1;
  hat: number; rng: number; maKe: number;
  pha: Pha; chang: number; man: number; loc: number;
  bo: La[]; rut: number[]; tay: number[]; phe: number[];
  doan: Doan;
  khach: KhachNgoi[]; napAm: NapAmId[];
  capHanh: Record<Hanh, number>; capDoan: number; soHanh: Record<Hanh, number>;
  bossVan: number[][]; hanhCam?: Hanh; qua: [QuaId, QuaId];
  diem: number; conDanh: number; conDoi: number; lanThu: number;
  themLuot: boolean; khachFree: boolean;
  cho?: { mon: Mon[]; goi: GoiBay[]; napAm?: { id: NapAmId; ban?: boolean }; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  ketMan?: { thuong: number; danhDu: number; lai: number; tam: number; napAm: number; cocCuu: boolean };
  thongKe: { luot: number; diemCao: number; doanDai: number; soMan: number };
};

export type Buoc = { loai: "doan" | "la" | "tay" | "napAm" | "khach" | "vong" | "boss"; ma?: number; nap?: NapAmId; chu: string; luc: number; khi: number };
export type KetQua = {
  noi: boolean; // có nối tiếp đoàn của lượt trước
  dai: number; // độ dài đoàn sau lượt này
  vong: number; // số vòng khép lại trong lượt này
  doi: number; // số đôi bạn
  luc: number; khi: number; diem: number;
  buoc: Buoc[];
  giaiHan: number[];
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

export const congNapAm = (v: Van, t: TacDung) => v.napAm.reduce((s, id) => s + (NAP_AM[id].tacDung === t ? NAP_AM[id].so : 0), 0);
const coKhach = (v: Van, k: ChucNangId) => v.khach.some((x) => x.id === k);
export const laTheoId = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;
export const laDem = (v: Van) => v.man === 2;
export const bossChang = (v: Van) => v.bossVan[v.chang];
export const mocMan = (v: Van, man: number) =>
  Math.round((SO.moc[v.chang] * SO.heSoMan[man] * (100 - (man === 2 ? Math.min(60, congNapAm(v, "mocDem")) : 0))) / 1000) * 10;
export const mocHienTai = (v: Van) => mocMan(v, v.man);
export const tienLai = (v: Van) => Math.min(SO.laiToiDa + congNapAm(v, "lai"), Math.floor(Math.max(0, v.loc) / SO.laiMoi));
export const giaDoiHang = (v: Van) => Math.max(0, SO.giaDoiHang + (v.cho?.doiHang ?? 0) - congNapAm(v, "doiHang"));
export const giaBanLai = (gia: number) => Math.max(1, Math.floor(gia / 2));
export const baLaSapRut = (v: Van) => (coKhach(v, "tien-tri") ? v.rut.slice(-S.tienTriXem).reverse().map((id) => laTheoId(v, id)) : []);

export function giaThat(v: Van, gia: number, loai: "chucNang" | "nguHanh" | "goi" | "napAm"): number {
  if (loai === "chucNang" && v.khachFree) return 0;
  let g = gia;
  for (const id of v.napAm) if (NAP_AM[id].tacDung === "giam") g *= 1 - NAP_AM[id].so / 100;
  if (coKhach(v, "ong-dia") && v.cho && !v.cho.daMua) g /= 2;
  return Math.max(1, Math.floor(g));
}

/** Boss còn hiệu lực với các lá này. Có lá mang dấu của con gác thì lượt đó được tha. */
export const bossCon = (v: Van, la: La[]) => (laDem(v) ? bossChang(v).filter((b) => !la.some((l) => dauCua(l.so) === dauCua(b))) : []);
const soLaTay = (v: Van, boss: number[]) => SO.tay + congNapAm(v, "tay") + (coKhach(v, "thach-sanh") ? S.sanhTay : 0) - (boss.includes(4) ? 1 : 0);

// ---------- Nối đoàn ----------

/** Hoa Cúc, hoặc lá Rồng khi có Hóa Thân Linh Thú: nối được với mọi lá. */
export const noiMoiLa = (v: Van, l: La) => (l.hoa === "cuc" && !bossCon(v, [l]).includes(11)) || (l.so === 5 && coKhach(v, "hoa-than"));

type Noi = { noi: boolean; loi?: string };

/**
 * Xem các lá theo thứ tự này có thành đoàn không, và có nối tiếp được đoàn trên bàn không.
 * Lá sau phải là hành mà lá trước sinh ra.
 */
export function xetDoan(v: Van, ids: number[]): Noi {
  const la = ids.map((id) => laTheoId(v, id));
  const boss = bossCon(v, la);
  const khach = v.khach.filter((_, i) => !(i === 0 && boss.includes(3))).map((k) => k.id);
  const tuDo = (l: La) => (l.hoa === "cuc" && !boss.includes(11)) || (l.so === 5 && khach.includes("hoa-than"));
  let duCungHanh = khach.includes("xoay-can-khon") ? 1 : 0;
  const noi = (a: La, b: La) => tuDo(a) || tuDo(b) || hanhSinhRa(a.hanh) === b.hanh || (a.hanh === b.hanh && duCungHanh-- > 0);
  for (let i = 1; i < la.length; i++) {
    if (!noi(la[i - 1], la[i])) return { noi: false, loi: `Sau ${TEN_HANH[la[i - 1].hanh]} phải là ${TEN_HANH[hanhSinhRa(la[i - 1].hanh)]}` };
  }
  if (la.length > SO.danhToiDa) return { noi: false, loi: `Mỗi lượt đánh tối đa ${SO.danhToiDa} lá` };
  if (boss.includes(2) && la.length > 4) return { noi: false, loi: "Boss Sửu: tối đa 4 lá mỗi lượt" };
  const duoi = v.doan.la.at(-1);
  duCungHanh = Math.max(0, duCungHanh);
  return { noi: !!la.length && duoi !== undefined && !boss.includes(6) && noi(laTheoId(v, duoi), la[0]) };
}

/** Thêm một lá vào đoàn đang xếp: ưu tiên nối vào cuối, không được thì đứng lên đầu. Trả về đoàn mới. */
export function themLa(v: Van, ids: number[], id: number): number[] | undefined {
  const cuoi = [...ids, id];
  if (!xetDoan(v, cuoi).loi) return cuoi;
  if (xetDoan(v, ids).noi) return;
  const dau = [id, ...ids];
  return xetDoan(v, dau).loi ? undefined : dau;
}

/** Duyệt mọi đoàn xếp được từ tay bài. Có trần số lần để nhiều Hoa Cúc cũng không làm treo máy. */
export function moiDoan(v: Van, thay: (ids: number[]) => void) {
  let con = 4000;
  const di = (ids: number[]) => {
    if (con-- < 0) return;
    if (ids.length) thay(ids);
    for (const id of v.tay) if (!ids.includes(id) && !xetDoan(v, [...ids, id]).loi) di([...ids, id]);
  };
  di([]);
}
/** Đoàn dài nhất có chứa các lá đã chọn, ưu tiên khép vòng. */
export function goiYDoan(v: Van, da: number[]): number[] {
  let hay: number[] = [];
  let cao = -1;
  moiDoan(v, (ids) => {
    if (!da.every((id) => ids.includes(id))) return;
    const k = gocLuot(v, ids);
    const quy = k.dai + k.vong * 3;
    if (quy > cao) [hay, cao] = [ids, quy];
  });
  return hay;
}

// ---------- Chấm điểm ----------

export const capHanh = (v: Van, h: Hanh) => v.capHanh[h];
/** Lực và Khí gốc của lượt, hiện trước khi đánh. Phần cộng thêm chỉ lộ ra lúc chấm điểm. */
export function gocLuot(v: Van, ids: number[]) {
  const la = ids.map((id) => laTheoId(v, id));
  const boss = bossCon(v, la);
  const { noi } = xetDoan(v, ids);
  const khach = v.khach.filter((_, i) => !(i === 0 && boss.includes(3)));
  const truoc = noi ? v.doan.dai : khach.some((k) => k.id === "chu-cuoi") ? Math.floor(v.doan.dai / 2) : 0;
  const them = la.reduce((s, l) => s + (l.hoa === "lan" && !boss.includes(11) ? 2 : 1), 0);
  const dai = truoc + them;
  return {
    noi, dai, vong: Math.floor(dai / SO.vong) - Math.floor(truoc / SO.vong),
    luc: SO.lucLuot + v.capDoan * SO.capDoanLuc,
    khi: boss.includes(10) && v.lanThu === 0 ? 1 : dai + v.capDoan * SO.capDoanKhi,
  };
}

/** Chấm điểm một đoàn hợp lệ, không đổi trạng thái gì. */
export function xemDiem(v: Van, ids: number[]): KetQua {
  const la = ids.map((id) => laTheoId(v, id));
  const boss = bossCon(v, la);
  const co = (b: number) => boss.includes(b);
  const goc = gocLuot(v, ids);
  const buoc: Buoc[] = [];
  let { luc, khi } = goc;
  const them = (loai: Buoc["loai"], ma: number | undefined, dl: number, dk: number, nap?: NapAmId, dau?: string) => {
    if (!dl && !dk) return;
    luc += dl;
    khi += dk;
    buoc.push({ loai, ma, nap, luc, khi, chu: [dau, dl && `+${dl} Lực`, dk && `+${dk} Khí`].filter(Boolean).join(", ") });
  };
  buoc.push({ loai: "doan", chu: "", luc, khi });

  // 1. Từng lá theo thứ tự đi trong đoàn. Lá thứ hai của một đôi bạn mang thưởng của đôi.
  const dem = new Map<number, number>();
  let doi = 0;
  for (const l of la) {
    const hoa = co(11) ? undefined : l.hoa;
    for (let k = 0; k < (hoa === "lan" ? 2 : 1); k++) {
      let dl = co(5) && l.hanh === v.hanhCam ? 0 : SO.lucLa + l.cong + (co(8) ? 0 : v.capHanh[l.hanh] * SO.capHanhLuc);
      let dk = 0;
      if (hoa === "sen") dl += SO_HOA.senLuc;
      if (hoa === "phuong") dl += SO_HOA.phuongLuc;
      if (hoa === "dao") dk += SO_HOA.daoKhi;
      if (hoa === "quynh" && laDem(v)) dk += SO_HOA.quynhKhi;
      them("la", l.id, dl, dk);
    }
    const n = (dem.get(dauCua(l.so)) ?? 0) + 1;
    dem.set(dauCua(l.so), n);
    if (n % 2 === 0 && !co(8)) {
      doi++;
      them("la", l.id, SO.lucDoi + congNapAm(v, "lucDoi"), 0, undefined, "Đôi bạn");
    }
  }

  // 2. Lá còn giữ trên tay
  const tay = v.tay.filter((id) => !ids.includes(id)).map((id) => laTheoId(v, id));
  if (!co(11)) for (const l of tay) if (l.hoa === "sung") them("tay", l.id, 0, SO_HOA.sungKhi);

  // 3. Nạp âm
  const demHanh = (h: Hanh) => la.filter((l) => l.hanh === h).length;
  for (const id of v.napAm) {
    const { tacDung, hanh, con, so } = NAP_AM[id];
    let dl = 0;
    let dk = 0;
    switch (tacDung) {
      case "lucHanh": dl = so * demHanh(hanh); break;
      case "khiHanh": dk = so * demHanh(hanh); break;
      case "khiCon": dk = so * la.filter((l) => con.includes(l.so)).length; break;
      case "lucDanh": dl = so; break;
      case "khiDem": if (laDem(v)) dk = so; break;
      case "khiCuoi": if (v.conDanh === 1) dk = so; break;
      case "lucVong": if (goc.vong) dl = so; break;
    }
    them("napAm", undefined, dl, dk, id);
  }

  // 4. Lá chức năng, từ đầu chiếu đến cuối chiếu
  const gap = coKhach(v, "son-tinh") && coKhach(v, "thuy-tinh") ? 2 : 1;
  let truoc = [0, 0];
  v.khach.forEach((k, i) => {
    let dl = 0;
    let dk = 0;
    if (!(co(3) && i === 0)) {
      switch (k.id) {
        case "tien-tri": dk = S.tienTriKhi; break;
        case "dot-kich": if (v.lanThu === 0) dk = S.dotKichKhi; break;
        case "dam-cuoi-chuot": dk = doi * S.chuotKhi; break;
        case "trang-quynh": if (la.length === 3) [dl, dk] = [S.quynhLuc, S.quynhKhi]; break;
        case "ong-tao": dk = tay.filter((l) => l.hanh === "hoa").length * S.taoKhi; break;
        case "son-tinh": dl = demHanh("tho") * S.sonTinhLuc * gap; break;
        case "thuy-tinh": dl = k.tich * gap; break;
        case "tho-ren": dk = demHanh("kim") * S.renKhi; break;
        case "thanh-giong": dk = k.tich; break;
        case "ly-thong": [dl, dk] = truoc; break;
      }
    }
    truoc = [dl, dk];
    them("khach", k.ma, dl, dk);
  });

  // 5. Trọn vòng để cuối cùng, nhân cả Khí vừa cộng.
  if (goc.vong) {
    const nhan = (v.khach.some((k, i) => k.id === "rong-tien" && !(co(3) && i === 0)) ? S.rongNhan : SO.nhanVong) ** goc.vong;
    khi *= nhan;
    buoc.push({ loai: "vong", chu: `×${nhan} Khí`, luc, khi });
  }
  let diem = luc * khi;
  if (co(7) && la.length < 4) {
    diem = Math.ceil(diem / 2);
    buoc.push({ loai: "boss", chu: "Nửa điểm", luc, khi });
  }
  return { noi: goc.noi, dai: goc.dai, vong: goc.vong, doi, luc, khi, diem, buoc, giaiHan: laDem(v) ? bossChang(v).filter((b) => !co(b)) : [] };
}

// ---------- Mở ván ----------

const theoHanh = (n: number) => Object.fromEntries(HANH.map((h) => [h, n])) as Record<Hanh, number>;

export function vanMoi(hat: number): Van {
  const v: Van = {
    phienBan: 1, hat, rng: hat | 0, maKe: 1, pha: "chonMan", chang: 0, man: 0, loc: SO.loc,
    bo: [], rut: [], tay: [], phe: [], doan: { dai: 0, la: [] }, khach: [], napAm: [], capHanh: theoHanh(0), capDoan: 0, soHanh: theoHanh(0),
    bossVan: [], qua: ["loc", "loc"], diem: 0, conDanh: 0, conDoi: 0, lanThu: 0, themLuot: false, khachFree: false,
    thongKe: { luot: 0, diemCao: 0, doanDai: 0, soMan: 0 },
  };
  for (const hanh of HANH) for (let so = 1; so <= SO_CON; so++) v.bo.push({ id: v.maKe++, so, hanh, cong: 0 });
  const thuTu = tron(v, Array.from({ length: SO_CON }, (_, i) => i + 1));
  v.bossVan = thuTu.slice(0, SO.soChang - 1).map((b) => [b]);
  v.bossVan.push(chon(v, NHOM_TU_XUNG.flatMap(([a, b, c, d]) => [[a, b], [c, d]])));
  vaoChang(v);
  return v;
}

function vaoChang(v: Van) {
  v.qua = [chon(v, DS_QUA), chon(v, DS_QUA)];
  v.hanhCam = bossChang(v).includes(5) ? chon(v, HANH) : undefined;
}

// ---------- Trong màn ----------

function rutBai(v: Van, n: number) {
  for (let i = 0; i < n && v.rut.length; i++) v.tay.push(v.rut.pop()!);
}

function batDauMan(v: Van) {
  Object.assign(v, { pha: "choi", diem: 0, lanThu: 0, phe: [], tay: [], doan: { dai: 0, la: [] } });
  const them = v.themLuot ? 1 : 0;
  v.conDanh = SO.lanDanh + congNapAm(v, "danh") + them;
  v.conDoi = SO.lanDoi + congNapAm(v, "doi") + them + (coKhach(v, "tay-tran") ? S.tayTranDoi : 0);
  v.themLuot = false;
  for (const l of v.bo) l.banDaVe = false;
  v.rut = tron(v, v.bo.map((l) => l.id));
  const n = soLaTay(v, bossCon(v, []));
  const gao = v.rut.filter((id) => laTheoId(v, id).hoa === "gao").slice(0, n);
  v.rut = [...v.rut.filter((id) => !gao.includes(id)), ...gao];
  rutBai(v, n);
}

function ketThucMan(v: Van, cocCuu: boolean) {
  for (const l of v.bo) {
    if (l.hanhGoc) l.hanh = l.hanhGoc;
    delete l.hanhGoc;
  }
  for (const k of v.khach) if (k.id === "thanh-giong") k.tich += S.giongKhi;
  if (cocCuu) v.khach = v.khach.filter((k) => k.id !== "coc-kien-troi");
  v.thongKe.soMan++;
  v.ketMan = {
    thuong: SO.thuongMan[v.man], danhDu: v.conDanh, lai: tienLai(v), tam: coKhach(v, "co-tam") ? v.conDoi * S.tamLoc : 0,
    napAm: congNapAm(v, "thuong"), cocCuu,
  };
  v.pha = v.chang === SO.soChang - 1 && v.man === 2 ? "thang" : "tongKet";
}

function danhBai(v: Van, ids: number[]): KetQua {
  const kq = xemDiem(v, ids);
  const la = ids.map((id) => laTheoId(v, id));
  const boss = bossCon(v, la);
  const hoaTat = boss.includes(11);
  const khachChay = v.khach.filter((_, i) => !(i === 0 && boss.includes(3))).map((k) => k.id);

  v.diem += kq.diem;
  v.conDanh--;
  v.lanThu++;
  v.doan = { dai: kq.dai, la: kq.noi ? [...v.doan.la, ...ids] : [...ids] };
  v.thongKe.luot++;
  v.thongKe.diemCao = Math.max(v.thongKe.diemCao, kq.diem);
  v.thongKe.doanDai = Math.max(v.thongKe.doanDai, kq.dai);

  if (boss.includes(12)) v.loc = Math.max(0, v.loc - la.length);
  for (const l of la) {
    v.soHanh[l.hanh]++;
    if (!hoaTat) {
      if (l.hoa === "mai") v.loc += SO_HOA.maiLoc;
      if (l.hoa === "huong-duong") l.cong += SO_HOA.huongDuong;
      if (l.hoa === "phuong" && (l.phuongDaDung = (l.phuongDaDung ?? 0) + 1) >= SO_HOA.phuongLan) {
        delete l.hoa;
        delete l.phuongDaDung;
      }
    }
    if (khachChay.includes("mai-an-tiem") && l.hanh === "moc") l.cong += S.tiemLuc;
    if (khachChay.includes("tho-ren") && l.hanh === "kim" && ngau(v) < 1 / 3) v.loc++;
  }

  v.tay = v.tay.filter((id) => !ids.includes(id));
  for (const l of la) {
    if (l.hoa === "ban" && !hoaTat && !l.banDaVe) {
      l.banDaVe = true;
      v.tay.push(l.id);
    } else v.phe.push(l.id);
  }

  const moc = mocHienTai(v);
  if (v.diem >= moc) ketThucMan(v, false);
  else if (v.conDanh <= 0) {
    if (coKhach(v, "coc-kien-troi") && v.diem >= (moc * S.cocPhanTram) / 100) ketThucMan(v, true);
    else v.pha = "thua";
  } else {
    if (boss.includes(1) && v.tay.length) {
      const mat = chon(v, v.tay);
      v.tay = v.tay.filter((id) => id !== mat);
      v.phe.push(mat);
    }
    if (boss.includes(9)) for (const id of tron(v, [...v.tay]).slice(0, 2)) {
      const l = laTheoId(v, id);
      l.hanhGoc ??= l.hanh;
      l.hanh = chon(v, HANH.filter((h) => h !== l.hanh));
    }
    rutBai(v, soLaTay(v, boss) - v.tay.length);
    if (!v.tay.length) v.pha = "thua";
  }
  return kq;
}

function doiBai(v: Van, ids: number[]) {
  v.conDoi--;
  v.tay = v.tay.filter((id) => !ids.includes(id));
  let them = 0;
  const boss = bossCon(v, []);
  for (const id of ids) {
    const l = laTheoId(v, id);
    if (l.hoa === "sim" && !boss.includes(11)) them += SO_HOA.simRut;
    if (l.hanh === "thuy") for (const k of v.khach) if (k.id === "thuy-tinh") k.tich += S.thuyTinhLuc;
    v.phe.push(id);
  }
  // Đang cầm nhiều hơn mức thường (Hoa Sim, Hoa Ban) thì đổi bao nhiêu rút lại tối đa bấy nhiêu.
  rutBai(v, Math.max(0, soLaTay(v, boss) - v.tay.length) + them);
}

// ---------- Chợ ----------

function khachNgau(v: Van, tranh: ChucNangId[]): ChucNangId | undefined {
  for (let i = 0; i < 20; i++) {
    const hang = theoTiLe(v, TI_LE_HANG);
    const ds = DS_CHUC_NANG.filter((k) => CHUC_NANG[k].hang === hang && !coKhach(v, k) && !tranh.includes(k));
    if (ds.length) return chon(v, ds);
  }
}
const monKhach = (v: Van, id: ChucNangId): Mon => ({ ma: v.maKe++, loai: "chucNang", id, gia: GIA_HANG[CHUC_NANG[id].hang] });
const monHanh = (v: Van, id: NguHanhId): Mon => ({ ma: v.maKe++, loai: "nguHanh", id, gia: GIA_NGU_HANH });
const idKhach = (ds: Mon[]) => ds.flatMap((m) => (m.loai === "chucNang" ? [m.id] : []));

function bayMon(v: Van): Mon[] {
  const ra: Mon[] = [];
  while (ra.length < 3) {
    const k = (ra.length === 0 || theoTiLe(v, TI_LE_MON) === "chucNang") && khachNgau(v, idKhach(ra));
    const daCo = ra.map((m) => m.id);
    ra.push(k ? monKhach(v, k) : monHanh(v, chon(v, DS_NGU_HANH.filter((id) => !daCo.includes(id)))));
  }
  return ra;
}

function moCho(v: Van) {
  const napAmCu = v.man === 0 ? undefined : v.cho?.napAm;
  const con = DS_NAP_AM.filter((id) => !v.napAm.includes(id));
  const goi: GoiBay[] = [];
  while (goi.length < 2) {
    const id = theoTiLe(v, TI_LE_GOI);
    if (!goi.some((g) => g.id === id)) goi.push({ ma: v.maKe++, id, gia: GOI[id].gia });
  }
  v.cho = { mon: bayMon(v), goi, napAm: napAmCu ?? { id: chon(v, con) }, doiHang: 0, daMua: false };
  v.pha = "cho";
}

function moGoi(v: Van, id: GoiId) {
  const g: GoiMo = { id, mon: [], hoa: [], la: [], laMoi: [], veLai: v.pha };
  const xem = GOI[id].xem + congNapAm(v, "goi");
  if (id === "goi-hoa") {
    g.hoa = tron(v, [...DS_HOA]).slice(0, xem);
    g.la = tron(v, v.bo.map((l) => l.id)).slice(0, SO_LA_GAN_HOA);
  }
  if (id === "goi-hanh") g.mon = tron(v, [...DS_NGU_HANH]).slice(0, xem).map((h) => monHanh(v, h));
  if (id === "goi-khach") {
    while (g.mon.length < xem) {
      const k = khachNgau(v, idKhach(g.mon));
      if (!k) break;
      g.mon.push(monKhach(v, k));
    }
  }
  if (id === "goi-giap") {
    for (let i = 0; i < xem; i++) g.laMoi.push({ id: v.maKe++, so: 1 + Math.floor(ngau(v) * SO_CON), hanh: chon(v, HANH), cong: 0, hoa: chon(v, DS_HOA) });
  }
  v.goi = g;
  v.pha = "goi";
}

function dungNguHanh(v: Van, id: NguHanhId) {
  if (id === "thai-cuc") v.capDoan++;
  else v.capHanh[id]++;
}

function dongGoi(v: Van) {
  v.pha = v.goi!.veLai;
  v.goi = undefined;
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
  | { t: "vaoMan" } | { t: "boQua" } | { t: "nhanThuong" } | { t: "doiHang" } | { t: "roiCho" } | { t: "boGoi" } | { t: "muaNapAm" }
  | { t: "danh"; la: number[] } | { t: "doi"; la: number[] } | { t: "xepTay"; la: number[] }
  | { t: "mua"; ma: number } | { t: "muaGoi"; ma: number } | { t: "chonGoi"; ma: number } | { t: "ganHoa"; hoa: HoaId; la: number }
  | { t: "banKhach"; ma: number } | { t: "xepKhach"; ma: number[] };

const cungBo = (a: number[], b: number[]) => a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));

/** Lý do không làm được, hoặc undefined nếu làm được. */
export function viSaoKhong(v: Van, h: HanhDong): string | undefined {
  const canPha = (p: Pha) => (v.pha === p ? undefined : "Chưa làm được lúc này");
  const laTay = (la: number[]) => (!la.length ? "Chọn ít nhất 1 lá" : new Set(la).size !== la.length || la.some((x) => !v.tay.includes(x)) ? "Lá không còn trên tay" : undefined);
  const hetCho = v.khach.length >= SO.choChieu ? "Chiếu hết chỗ, bán bớt 1 lá" : undefined;
  const du = (gia: number) => (v.loc < gia ? "Không đủ Lộc" : undefined);
  switch (h.t) {
    case "vaoMan": return canPha("chonMan");
    case "boQua": return canPha("chonMan") ?? (v.man === 2 ? "Không bỏ qua được boss" : undefined);
    case "danh": return canPha("choi") ?? laTay(h.la) ?? xetDoan(v, h.la).loi;
    case "doi": return canPha("choi") ?? (v.conDoi < 1 ? "Hết lần đổi" : h.la.length > SO.doiToiDa ? `Đổi tối đa ${SO.doiToiDa} lá` : laTay(h.la));
    case "xepTay": return canPha("choi") ?? (cungBo(h.la, v.tay) ? undefined : "Không xếp được");
    case "nhanThuong": return canPha("tongKet");
    case "mua": {
      const m = v.cho?.mon.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!m || m.ban ? "Món này đã bán" : du(giaThat(v, m.gia, m.loai)) ?? (m.loai === "chucNang" ? hetCho : undefined));
    }
    case "muaNapAm": return canPha("cho") ?? (!v.cho?.napAm || v.cho.napAm.ban ? "Nạp âm đã bán" : du(giaThat(v, GIA_NAP_AM, "napAm")));
    case "muaGoi": {
      const g = v.cho?.goi.find((x) => x.ma === h.ma);
      return canPha("cho") ?? (!g || g.ban ? "Gói đã bán" : du(giaThat(v, g.gia, "goi")));
    }
    case "doiHang": return canPha("cho") ?? du(giaDoiHang(v));
    case "roiCho": return canPha("cho");
    case "boGoi": return canPha("goi");
    case "chonGoi": {
      const m = v.goi?.mon.find((x) => x.ma === h.ma);
      return canPha("goi") ?? (m ? (m.loai === "chucNang" ? hetCho : undefined) : v.goi!.laMoi.some((l) => l.id === h.ma) ? undefined : "Không có lá này");
    }
    case "ganHoa": return canPha("goi") ?? (!v.goi!.hoa.includes(h.hoa) ? "Chọn 1 bông hoa" : !v.goi!.la.includes(h.la) ? "Chọn 1 lá để gắn" : undefined);
    case "banKhach": return v.khach.some((k) => k.ma === h.ma) ? undefined : "Không có lá này";
    case "xepKhach": return cungBo(h.ma, v.khach.map((k) => k.ma)) ? undefined : "Không xếp được";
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
      if (q === "nang-hanh") v.capHanh[[...VONG_SINH].sort((a, b) => v.soHanh[b] - v.soHanh[a])[0]] += 2;
      if (q === "goi-hoa" || q === "goi-hanh") moGoi(v, q);
      break;
    }
    case "danh": ketQua = danhBai(v, h.la); break;
    case "doi": doiBai(v, h.la); break;
    case "xepTay": v.tay = h.la; break;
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
      else dungNguHanh(v, m.id);
      break;
    }
    case "muaNapAm":
      v.loc -= giaThat(v, GIA_NAP_AM, "napAm");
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
      const m = v.goi!.mon.find((x) => x.ma === h.ma);
      if (!m) v.bo.push(v.goi!.laMoi.find((l) => l.id === h.ma)!);
      else if (m.loai === "chucNang") v.khach.push({ ma: m.ma, id: m.id, tich: 0, gia: m.gia });
      else dungNguHanh(v, m.id);
      dongGoi(v);
      break;
    }
    case "ganHoa": {
      const l = laTheoId(v, h.la);
      l.hoa = h.hoa;
      delete l.phuongDaDung;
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
  return { van: v, ketQua };
}

export const tenKhach = (id: ChucNangId) => CHUC_NANG_1[id].ten;
