/** Máy chơi thử Giáp 5, dùng để đo độ khó và dò lỗi luật. Máy không nhìn trộm lá sắp rút. */
import { DS_KIEU, DS_MAU, DUONG, GHE, SO, type Kieu, type LoaiHang } from "../lib/giap5/du-lieu.ts";
import { KHACH } from "../lib/giap5/khach.ts";
import {
  DAY, bienCua, capCua, giaBanLai, giaDoiHang, gheHong, laMau, laTheoId, lam, luatNay, mocThang, soKieu, tinhAn, vanMoi, viSaoKhong,
  type Bien, type HanhDong, type La, type Van,
} from "../lib/giap5/van-choi.ts";

/**
 * "bua": đặt bừa, mua bừa. "moi": người mới, thấy ăn được thì ăn, còn lại đặt cạnh con cùng màu, có tiền là mua.
 * "kha": tính xác suất từng hàng, chờ ăn đôi khi đáng, chọn nhân vật hợp nhau.
 */
export type May = "bua" | "moi" | "kha";

// ---------- Ước lượng sức của chiếu ----------

const KHAC_MAU = ["hoa", "thuy", "kim", "moc"] as const;
/** Điểm của một lần ăn kiểu mẫu, dùng để so chiếu có người này với chiếu không có. */
function diemMau(v: Van, kieu: Kieu, loai: LoaiHang, hai: boolean): number {
  const x = structuredClone(v);
  x.pha = "choi";
  x.bo = [];
  x.ghe = {};
  x.soLanAn = 1;
  x.vuaAn = false;
  x.conDat = 6;
  x.conQuat = 1;
  let tong = 0;
  const hang = [DUONG.find((d) => d.loai === loai)!, ...(hai ? [DUONG.find((d) => d.loai === (loai === "doc" ? "ngang" : "doc") && d.ghe.includes(1))!] : [])];
  const cac = [...new Set(hang.flatMap((h) => h.ghe))];
  for (let i = 0; i < 5; i++) {
    x.bo = cac.map((g, j) => ({ id: j + 1, cong: 5, so: kieu === "con" ? ((i * 5) % 12) + 1 : ((i * 2 + j) % 12) + 1, mau: kieu === "mau" ? DS_MAU[i] : KHAC_MAU[(i + j) % 4] }));
    x.ghe = Object.fromEntries(cac.map((g, j) => [g, j + 1]));
    tong += tinhAn(x, hang.map((h) => ({ ...h, kieu: [kieu] })), cac.at(-1)!).diem;
  }
  return tong / 5;
}
const LOAI: LoaiHang[] = ["doc", "xeo", "ngang"];
/** Tỉ số giữa điểm thật và điểm gốc, theo kiểu và loại hàng. */
type Suc = Record<string, number>;
function suc(v: Van): Suc {
  const s: Suc = {};
  for (const k of DS_KIEU) for (const l of LOAI) {
    const n = l === "ngang" ? 4 : 3;
    const g = soKieu(k, n, capCua(v, k));
    s[k + l] = diemMau(v, k, l, false) / ((g.luc + n * SO.lucCon) * g.khi);
  }
  return s;
}
/** Sức chung của chiếu: trung bình các kiểu ăn hay gặp. */
function sucChung(v: Van): number {
  let t = 0;
  for (const [k, w] of [["mau", 1], ["lien", 1], ["con", 0.15]] as [Kieu, number][])
    for (const [l, u] of [["doc", 1], ["xeo", 0.9], ["ngang", 0.5]] as [LoaiHang, number][]) t += w * u * (Math.log(diemMau(v, k, l, false)) + Math.log(diemMau(v, k, l, true)));
  return t / 10.32;
}
/** Người không cộng điểm trực tiếp thì cho giá tay, tính theo log của số lần điểm tăng. */
const GIA_TAY: Record<string, number> = {
  "tho-nhuom": 0.75, "cau-khi": 0.7, "khi-bat-chuoc": 0.4, "hoa-than": 0.4, "khong-lo": 0.35, "tay-tran": 0.25, "chu-cuoi": 0.3, "cay-da": 0.35, "thach-sanh": 0.3, "tru-troi": 1.6,
  "thanh-giong": 0.8, "tre-dang-nga": 0.55, "chuc-nu": 0.6, "dua-thuyen": 0.6, "nguu-lang": 0.4, "my-chau": 0.4, "ong-dia": 0.25, "trang-nguyen": 0.4, "coc-kien-troi": 0.2, "trong-com": 0.25, "o-an-quan": 0.3, "mua-lan": 0.35,
  "xoay-can-khon": 0, "loan-phuong": 0.1, "rua-vang": 0.3, "le-loi": 0.1, "cam": 0.3, "tien-dung": 0.35, "chi-hang": 0.15, "but": 0.2, "banh-chung": 0.25,
};
function giaTriKhach(v: Van, id: string): number {
  const co = structuredClone(v);
  co.khach.push({ ma: -1, id, tich: KHACH[id].tich0 ?? 0, gia: 4 });
  // Người nhân Khí thì để bên phải.
  return sucChung(co) - sucChung(v) + (GIA_TAY[id] ?? 0);
}

// ---------- Nhìn sân ----------

type NhinHang = { ghe: number[]; loai: LoaiHang; thieu: number[]; mau: number; lien: number; con: number; n: number };
const bit = (n: number) => 1 << n;
function nhin(b: Bien, la: Record<number, La>, hong: number[], boXeo: boolean): NhinHang[] {
  const kq: NhinHang[] = [];
  for (const d of DUONG) {
    if (boXeo && d.loai === "xeo") continue;
    const co: La[] = [], thieu: number[] = [];
    for (const g of d.ghe) la[g] ? co.push(la[g]) : thieu.push(g);
    if (!co.length || !thieu.length || thieu.some((g) => hong.includes(g))) continue;
    let mau = 0, lien = 0;
    DS_MAU.forEach((m, i) => { if (co.every((l) => laMau(b, l, m))) mau |= bit(i); });
    const ro = co.filter((l) => !(b.than && l.so === 9)).map((l) => l.so);
    const khac = new Set(ro);
    if (khac.size === ro.length) for (const day of DAY[`${d.ghe.length}${b.cach}`]) if (ro.every((x) => day.has(x))) for (const x of day) if (!khac.has(x)) lien |= bit(x);
    kq.push({ ...d, n: d.ghe.length, thieu, mau, lien, con: khac.size > 1 ? 0 : khac.size ? bit(ro[0]) : 0x1ffe });
  }
  return kq;
}
const hopMau = (b: Bien, l: La, m: number) => DS_MAU.some((x, i) => m & bit(i) && laMau(b, l, x));
const kieuVoi = (b: Bien, h: NhinHang, l: La): Kieu[] => {
  const k: Kieu[] = [];
  const than = b.than && l.so === 9;
  if (h.mau && hopMau(b, l, h.mau)) k.push("mau");
  if (h.lien && (than || h.lien & bit(l.so))) k.push("lien");
  if (h.con && (than || h.con & bit(l.so))) k.push("con");
  return k;
};
const HE = 0.5;
type Canh = { v: Van; b: Bien; s: Suc; chua: La[]; moc: number };
const uocDiem = (c: Canh, hang: { h: NhinHang; k: Kieu[] }[]) => {
  let luc = 0, khi = 0, ti = 0;
  for (const { h, k } of hang) {
    const g = k.map((x) => soKieu(x, h.n, capCua(c.v, x)));
    luc += h.n * SO.lucCon + g.reduce((t, x) => t + x.luc, 0);
    khi += g.reduce((t, x) => t + x.khi, 0) * (k.length > 1 ? SO.haiKieu : 1);
    ti += c.s[k[0] + h.loai] / hang.length;
  }
  return luc * khi * ti;
};
/** Tiềm năng của sân: mỗi ghế trống còn thiếu một con thì được bao nhiêu, cộng các hàng thiếu hai con. */
function tiemNang(c: Canh, la: Record<number, La>, tay: La[], con: number): number {
  if (con <= 0) return 0;
  const hang = nhin(c.b, la, gheHong(c.v), luatNay(c.v) === "mua");
  const mot = new Map<number, NhinHang[]>();
  let tong = 0;
  for (const h of hang) {
    if (h.thieu.length === 1) mot.set(h.thieu[0], [...(mot.get(h.thieu[0]) ?? []), h]);
    else {
      const w = h.thieu.length === 2 ? 0.16 : 0.03;
      if (h.thieu.length > con) continue;
      const cho = tay.filter((l) => kieuVoi(c.b, h, l).length).length;
      for (const [k, r] of [["mau", h.mau ? 1 : 0], ["lien", h.lien ? 0.8 : 0], ["con", h.con ? 0.12 : 0]] as [Kieu, number][]) if (r) tong += w * r * (0.6 + 0.5 * cho) * uocDiem(c, [{ h, k: [k] }]);
    }
  }
  const N = Math.max(1, c.chua.length);
  const luot = Math.min(con, 4);
  const moi: number[] = [];
  for (const hs of mot.values()) {
    const diem = (l: La) => {
      const an = hs.flatMap((h) => { const k = kieuVoi(c.b, h, l); return k.length ? [{ h, k }] : []; });
      return an.length ? Math.min(uocDiem(c, an), c.moc * 1.3) : 0;
    };
    const san = Math.max(0, ...tay.map(diem));
    let cho = 0;
    for (const l of c.chua) cho += Math.max(0, diem(l) - san * 0.9);
    moi.push(0.88 * san + (cho * luot * 0.8) / N);
  }
  moi.sort((a, b) => b - a).forEach((x, i) => (tong += x * [1, 0.8, 0.6, 0.4][Math.min(3, i)]));
  return tong;
}

function nuocKha(v: Van): HanhDong {
  const tay = v.tay.map((id) => laTheoId(v, id));
  const an = new Set([...v.tay, ...Object.values(v.ghe)]);
  const c: Canh = { v, b: bienCua(v), s: suc(v), chua: v.xap.map((id) => laTheoId(v, id)).filter((l) => !an.has(l.id)), moc: mocThang(v) - v.diem };
  const la: Record<number, La> = Object.fromEntries(Object.entries(v.ghe).map(([g, id]) => [g, laTheoId(v, id)]));
  const hong = gheHong(v);
  let tot: { h: HanhDong; d: number } = { h: { t: "dat", la: v.tay[0], ghe: 1 }, d: -1 };
  for (const l of tay) {
    const con = tay.filter((x) => x !== l);
    for (const g of GHE) {
      if (hong.includes(g)) continue;
      const moi = { ...la, [g]: l };
      const kin = DUONG.some((d) => d.ghe.includes(g) && d.ghe.every((x) => moi[x]));
      let d = 0;
      let sau = moi;
      if (kin) {
        const r = lam(v, { t: "dat", la: l.id, ghe: g });
        if (r.ket!.diem >= c.moc) return { t: "dat", la: l.id, ghe: g };
        d = r.ket!.diem;
        if (r.ket!.hang.length) sau = Object.fromEntries(Object.entries(r.van.ghe).map(([o, id]) => [o, laTheoId(v, id)]));
      }
      d += HE * tiemNang(c, sau, con, v.conDat - 1);
      if (d > tot.d) tot = { h: { t: "dat", la: l.id, ghe: g }, d };
    }
  }
  // Quạt khi tay không có gì hợp sân. Giữ lại những lá đang hợp với một hàng thiếu một con.
  if (v.conQuat) {
    const hang = nhin(c.b, la, hong, luatNay(v) === "mua").filter((h) => h.thieu.length <= 1);
    if (hang.length) {
      const bo = tay.filter((l) => !hang.some((h) => kieuVoi(c.b, h, l).length));
      if (bo.length === tay.length || (bo.length >= 4 && v.conDat <= 4)) return { t: "quat", la: bo.map((l) => l.id) };
    } else if (!Object.keys(v.ghe).length) {
      const dem = (l: La) => tay.filter((x) => x !== l && (x.mau === l.mau || Math.min(Math.abs(x.so - l.so), 12 - Math.abs(x.so - l.so)) <= 2)).length;
      const bo = tay.filter((l) => dem(l) === 0);
      if (bo.length >= 3 && v.conQuat > 1) return { t: "quat", la: bo.map((l) => l.id) };
    }
  }
  return tot.h;
}

function nuocMoi(v: Van, boc: <T>(a: T[]) => T): HanhDong {
  const trong = GHE.filter((g) => v.ghe[g] === undefined && !gheHong(v).includes(g));
  let an: { h: HanhDong; d: number } | undefined;
  const hop: HanhDong[] = [];
  for (const id of v.tay) {
    const l = laTheoId(v, id);
    for (const ghe of trong) {
      const h: HanhDong = { t: "dat", la: id, ghe };
      const cung = DUONG.filter((d) => d.ghe.includes(ghe));
      if (cung.some((d) => d.ghe.every((g) => g === ghe || v.ghe[g] !== undefined))) {
        const d = lam(v, h).ket!.diem;
        if (d > (an?.d ?? 0)) an = { h, d };
      }
      if (cung.some((d) => { const ds = d.ghe.flatMap((g) => (v.ghe[g] === undefined ? [] : [laTheoId(v, v.ghe[g])])); return ds.length && ds.every((x) => x.mau === l.mau); })) hop.push(h);
    }
  }
  if (an) return an.h;
  if (hop.length) return boc(hop);
  if (v.conQuat && Object.keys(v.ghe).length >= 2) return { t: "quat", la: [...v.tay] };
  return { t: "dat", la: boc(v.tay), ghe: boc(trong.length ? trong : GHE.filter((g) => !gheHong(v).includes(g))) };
}

export function buocMay(v: Van, may: May, rnd: () => number): HanhDong {
  const boc = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  switch (v.pha) {
    case "hoi": {
      if (may === "bua") return { t: "vaoHoi" };
      // Người nhân Khí ngồi sau người cộng Khí.
      const cuoi = (id: string) => (/×/.test(KHACH[id].gon + KHACH[id].mota) ? 1 : id === "ly-thong" ? 0.5 : 0);
      const ma = [...v.khach].sort((a, b) => cuoi(a.id) - cuoi(b.id)).map((k) => k.ma);
      return ma.join() === v.khach.map((k) => k.ma).join() ? { t: "vaoHoi" } : { t: "xepKhach", ma };
    }
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      if (may === "kha") return nuocKha(v);
      if (may === "moi") return nuocMoi(v, boc);
      if (v.conQuat && rnd() < 0.15) return { t: "quat", la: v.tay.slice(0, 1 + Math.floor(rnd() * v.tay.length)) };
      const trong = GHE.filter((g) => v.ghe[g] === undefined && !gheHong(v).includes(g));
      return { t: "dat", la: boc(v.tay), ghe: boc(trong.length ? trong : GHE.filter((g) => !gheHong(v).includes(g))) };
    }
    case "cho": {
      const c = v.cho!;
      if (may !== "kha") {
        const khach = c.mon.filter((m) => m.loai === "khach").map((m) => ({ t: "mua", ma: m.ma }) as HanhDong).filter((h) => !viSaoKhong(v, h));
        if (may === "moi" && khach.length) return khach[0];
        const mua: HanhDong[] = [...c.mon.map((m) => ({ t: "mua", ma: m.ma }) as HanhDong), ...c.goi.map((g) => ({ t: "muaGoi", ma: g.ma }) as HanhDong)].filter((h) => !viSaoKhong(v, h));
        return mua.length ? boc(mua) : { t: "roiCho" };
      }
      const nay = sucChung(v);
      type Chon = { h: HanhDong; d: number };
      const ds: Chon[] = [];
      for (const m of c.mon) {
        if (m.ban || v.loc + 20 < m.gia) continue;
        if (m.loai === "khach") {
          const g = giaTriKhach(v, m.id);
          if (v.khach.length < SO.choChieu) ds.push({ h: { t: "mua", ma: m.ma }, d: g });
          else {
            // Chiếu đầy: bán người kém nhất nếu người mới hơn hẳn.
            let tot: Chon | undefined;
            for (const k of v.khach) {
              const bot = { ...v, khach: v.khach.filter((x) => x !== k) };
              const loi = sucChung(bot) + giaTriKhach(bot, m.id) - nay - (k.tich ? 0 : GIA_TAY[k.id] ?? 0);
              if (v.loc + giaBanLai(k.gia) >= m.gia && loi > 0.3 && loi > (tot?.d ?? 0)) tot = { h: { t: "banKhach", ma: k.ma }, d: loi };
            }
            if (tot) ds.push(tot);
          }
        } else ds.push({ h: { t: "mua", ma: m.ma }, d: sucChung({ ...v, cap: { ...v.cap, [m.kieu]: v.cap[m.kieu] + 1 } }) - nay });
      }
      for (const g of c.goi) ds.push({ h: { t: "muaGoi", ma: g.ma }, d: { "goi-co": 0.16, "goi-hoa": 0.12, "goi-nhuom": 0.1, "goi-tien": 0.08, "goi-moi": 0.05 }[g.id] });
      const mua = ds.filter((x) => !viSaoKhong(v, x.h)).sort((a, b) => b.d - a.d)[0];
      if (mua && (mua.d > 0.2 || (mua.d > 0.09 && v.loc >= 10))) return mua.h;
      const muon = v.khach.length < SO.choChieu ? 6 : 13;
      return v.loc - giaDoiHang(v) >= muon && c.doiHang < 4 ? { t: "doiHang" } : { t: "roiCho" };
    }
    case "goi": {
      const g = v.goi!;
      const la = g.la.map((id) => laTheoId(v, id));
      const dem = (m: string) => v.bo.filter((l) => l.mau === m).length;
      if (g.co.length) return { t: "anCo", kieu: may === "kha" ? [...g.co].sort((a, b) => v.cap[b] - v.cap[a] || (a === "con" ? 1 : b === "con" ? -1 : 0))[0] : boc(g.co) };
      if (g.id === "goi-hoa") {
        const thich = "dao huong-duong cuc quynh lan sen mai".split(" ");
        const trong = la.filter((l) => !l.hoa);
        return { t: "lamLa", hoa: may === "kha" ? [...g.hoa].sort((a, b) => thich.indexOf(a) - thich.indexOf(b))[0] : g.hoa[0], la: (trong.length > 1 ? trong : la).slice(0, 2).map((l) => l.id) };
      }
      if (g.id === "goi-moi") return { t: "lamLa", la: [([...la].sort((a, b) => Number(!!b.hoa) - Number(!!a.hoa) || dem(b.mau) - dem(a.mau))[0]).id] };
      if (g.id === "goi-nhuom") {
        const mau = [...g.mau].sort((a, b) => dem(b) - dem(a))[0];
        return { t: "lamLa", mau, la: la.filter((l) => l.mau !== mau).sort((a, b) => dem(a.mau) - dem(b.mau)).slice(0, 3).map((l) => l.id).concat(la.every((l) => l.mau === mau) ? [la[0].id] : []) };
      }
      return { t: "lamLa", la: [...la].sort((a, b) => Number(!!a.hoa) - Number(!!b.hoa) || dem(a.mau) - dem(b.mau)).slice(0, 3).map((l) => l.id) };
    }
    default: throw new Error(v.pha);
  }
}

export function choiVan(hat: number, may: May, hop?: string[], xem?: (truoc: Van, h: HanhDong, sau: Van, ket?: ReturnType<typeof lam>["ket"]) => void): Van {
  let v = vanMoi(hat, hop);
  let r = hat * 7919 + 13;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x80000000);
  for (let i = 0; i < 5000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buocMay(v, may, rnd);
    const s = lam(v, h);
    if (s.loi) throw new Error(`${h.t}: ${s.loi}`);
    xem?.(v, h, s.van, s.ket);
    v = s.van;
  }
  return v;
}
