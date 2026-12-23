/** Máy chơi thử Giáp 6, dùng để đo độ khó và dò lỗi luật. Máy không nhìn trộm lá sắp rút. */
import { SO } from "../lib/giap6/du-lieu.ts";
import { KHACH } from "../lib/giap6/khach.ts";
import {
  bienCua, capCua, diDuoc, giaBanLai, giaDoiHang, laTheoId, lam, mocThang, noiDuoc, soDoanDay, tinhDoan, vanMoi, viSaoKhong,
  type Bien, type HanhDong, type La, type Van,
} from "../lib/giap6/van-choi.ts";

/**
 * "bua": đi bừa, mua bừa. "moi": người mới, luôn đi con gần nhất, bí mới về đích, có tiền là mua nhân vật.
 * "kha": thử trước nhiều cách đi rồi chọn cách điểm cao, chọn nhân vật hợp nhau.
 */
export type May = "bua" | "moi" | "kha";
type Boc = <T>(a: T[]) => T;

// ---------- Người mới ----------

function nuocMoi(v: Van): HanhDong {
  const duoc = v.tay.filter((id) => diDuoc(v, id)).sort((a, b) => laTheoId(v, a).so - laTheoId(v, b).so);
  if (duoc.length) return { t: "di", la: duoc[0] };
  if (v.conQuat && v.doan.length < 6) return { t: "quat", la: v.tay };
  return { t: "veDich" };
}

// ---------- Người biết tính ----------

/** Nước đi trong lúc nhẩm thử: con gần nhất, nhích sang con cùng màu nếu không xa hơn nhiều. */
function nhamThu(v: Van, b: Bien, dau: HanhDong, xap: La[], rnd: () => number): number {
  const theo = new Map(v.bo.map((l) => [l.id, l]));
  let tay = v.tay.map((id) => theo.get(id)!);
  let doan = v.doan.map((id) => theo.get(id)!);
  let { conDat, conQuat } = v;
  let diem = 0, soDoan = v.soDoan, cho = 0;
  const day = soDoanDay(v);
  const du = tay.length;
  const rut = (n: number) => { while (tay.length < n && cho < xap.length) tay.push(xap[cho++]); };
  const chot = () => {
    if (doan.length) diem += tinhDoan({ ...v, soDoan, conDat, conQuat }, doan).diem;
    soDoan++;
    doan = [];
    rut(du);
  };
  const di = (l: La) => {
    tay = tay.filter((x) => x !== l);
    doan.push(l);
    if (!(b.tai && l.so === 7)) conDat--;
    if (b.tai && l.so === 11) conQuat++;
    if (doan.length >= day || conDat <= 0) return chot();
    rut(du);
    if (b.tai && l.so === 10) rut(tay.length + 2);
  };
  if (dau.t === "di") di(theo.get(dau.la)!);
  else if (dau.t === "veDich") chot();
  else if (dau.t === "quat") { tay = tay.filter((l) => !dau.la.includes(l.id)); conQuat--; rut(du); }
  const moc = mocThang(v) - v.diem;
  // Đoàn dài cỡ này mà chỉ còn con xa thì thà về đích.
  const daiMuon = 5 + Math.floor(rnd() * 4);
  while (conDat > 0 && diem < moc) {
    const cuoi = doan.at(-1);
    const ds = tay.filter((l) => !cuoi || noiDuoc(b, cuoi.so, l.so));
    if (!ds.length) {
      if (conQuat > 0 && doan.length && doan.length < 8) { conQuat--; tay = []; rut(du); } else chot();
      continue;
    }
    const xa = (l: La) => (cuoi ? (l.so - cuoi.so + 12) % 12 || 12 : l.so) - (cuoi && cuoi.mau === l.mau ? 0.8 : 0) - (l.so === 7 ? 1.5 : 0);
    const l = ds.reduce((x, y) => (xa(y) < xa(x) ? y : x));
    if (cuoi && doan.length >= daiMuon && xa(l) > 3 && conDat >= 5) chot(); else di(l);
  }
  if (doan.length) chot();
  return Math.min(diem, moc) + Math.min(diem, moc * 3) * 0.05 + (diem >= moc ? conDat * moc * 0.01 : 0);
}

function nuocKha(v: Van, rnd: () => number): HanhDong {
  const b = bienCua(v);
  const duoc = v.tay.filter((id) => diDuoc(v, id, b));
  const cuoi = v.doan.length ? laTheoId(v, v.doan.at(-1)!).so : 0;
  // Chỉ cân nhắc 4 con gần nhất, cộng với Thìn và Tí nếu bay hay chui được.
  const gan = [...duoc].sort((x, y) => ((laTheoId(v, x).so - cuoi + 11) % 12) - ((laTheoId(v, y).so - cuoi + 11) % 12));
  const ds: HanhDong[] = [...new Set([...gan.slice(0, 4), ...gan.filter((id) => laTheoId(v, id).so === 5).slice(0, 1)])].map((la) => ({ t: "di", la }));
  if (v.doan.length) ds.push({ t: "veDich" });
  if (v.conQuat) {
    const bo = v.tay.filter((id) => !duoc.includes(id));
    if (bo.length) ds.push({ t: "quat", la: bo });
    const xa = v.tay.filter((id) => laTheoId(v, id).so > 7);
    if (!v.doan.length && xa.length) ds.push({ t: "quat", la: xa });
  }
  if (ds.length === 1) return ds[0];
  const dung = new Set([...v.tay, ...v.doan]);
  const con = v.xap.filter((id) => !dung.has(id)).map((id) => laTheoId(v, id));
  const tong = ds.map(() => 0);
  for (let i = 0; i < 14; i++) {
    const x = con.map((l) => [rnd(), l] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    ds.forEach((h, j) => (tong[j] += nhamThu(v, b, h, x, rnd)));
  }
  return ds[tong.indexOf(Math.max(...tong))];
}

/** Sức của chiếu: điểm trung bình của vài đoàn mẫu lấy từ bộ bài, tính theo log để nhân với cộng so được với nhau. */
function suc(v: Van): number {
  let r = 77;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x80000000);
  const x: Van = { ...v, pha: "choi", conDat: 4, conQuat: 1 };
  let t = 0;
  for (let i = 0; i < 24; i++) {
    const n = [4, 6, 7, 8, 9, 10][i % 6];
    const khac = new Map<number, La>();
    for (let j = 0; khac.size < n && j < 200; j++) { const l = v.bo[Math.floor(rnd() * v.bo.length)]; khac.set(l.so, l); }
    t += Math.log(Math.max(1, tinhDoan({ ...x, soDoan: i % 2, thang: i % 3 }, [...khac.values()].sort((p, q) => p.so - q.so)).diem));
  }
  return t / 24;
}
/** Nhân vật không cộng điểm ngay mà vẫn đáng mời, tính bằng log điểm. */
const GIA_TAY: Record<string, number> = {
  "tre-dang-nga": 0.25, "dua-thuyen": 0.45, "chuc-nu": 0.4, "nguu-lang": 0.3, "bit-mat-bat-de": 0.3, "banh-chung": 0.3, "thanh-giong": 0.5, "my-chau": 0.35, "trong-thuy": 0.1,
  "tien-dung": 0.25, "rua-vang": 0.15, "tieu-phu": 0.1, "trang-nguyen": 0.2, "chu-cuoi": 0.35, "tay-tran": 0.2, "cay-da": 0.4, "cau-khi": 0.5, "doi-dua": 0.45, "khi-bat-chuoc": 0.4,
  "dam-cuoi-chuot": 0.7, "xoay-can-khon": 0.6, "tru-troi": 2, "thach-sanh": 0.3, "ong-dia": 0.2, "trau-vang": 0.2, "coc-kien-troi": 0.3, "le-loi": 0.15, but: 0.15, cam: 0.15,
};
const giaTri = (v: Van, id: string, nay: number) => suc({ ...v, khach: [...v.khach, { ma: -1, id, tich: KHACH[id].tich0 ?? 0, gia: 0 }] }) - nay + (GIA_TAY[id] ?? 0) * (1 - v.thang / 14);

function muaKha(v: Van): HanhDong {
  const c = v.cho!;
  const nay = suc(v);
  type Chon = { h: HanhDong; d: number };
  const ds: Chon[] = [];
  for (const m of c.mon) {
    if (m.ban) continue;
    if (m.loai === "co") {
      ds.push({ h: { t: "mua", ma: m.ma }, d: suc({ ...v, cap: { ...v.cap, [m.con]: (v.cap[m.con] ?? 0) + 1 } }) - nay });
      continue;
    }
    if (v.khach.length < SO.choChieu) {
      ds.push({ h: { t: "mua", ma: m.ma }, d: giaTri(v, m.id, nay) + 0.05 });
      continue;
    }
    // Chiếu đầy: bán người kém nhất nếu người mới hơn hẳn.
    for (const k of v.khach) {
      const bot = { ...v, khach: v.khach.filter((x) => x !== k) };
      const sucBot = suc(bot);
      const loi = sucBot + giaTri(bot, m.id, sucBot) - nay - (GIA_TAY[k.id] ?? 0) * (1 - v.thang / 14);
      if (v.loc + giaBanLai(k.gia) >= m.gia && loi > 0.2) ds.push({ h: { t: "banKhach", ma: k.ma }, d: loi });
    }
  }
  for (const g of c.goi) ds.push({ h: { t: "muaGoi", ma: g.ma }, d: { "goi-co": 0.14, "goi-hoa": 0.13, "goi-nhuom": 0.07, "goi-tien": 0.05, "goi-moi": 0.08 }[g.id] });
  const mua = ds.filter((x) => !viSaoKhong(v, x.h)).sort((a, b) => b.d - a.d)[0];
  if (mua && (mua.d > 0.15 || (mua.d > 0.05 && v.loc >= 10))) return mua.h;
  return v.loc - giaDoiHang(v) >= (v.khach.length < SO.choChieu ? 6 : 13) && c.doiHang < 4 ? { t: "doiHang" } : { t: "roiCho" };
}

function moGoi(v: Van, may: May, boc: Boc): HanhDong {
  const g = v.goi!;
  const la = g.la.map((id) => laTheoId(v, id));
  const dem = (m: string) => v.bo.filter((l) => l.mau === m).length;
  if (g.co.length) return { t: "anCo", con: may === "kha" ? [...g.co].sort((a, b) => capCua(v, b) - capCua(v, a))[0] : boc(g.co) };
  if (g.id === "goi-hoa") {
    const thich = "quynh dao lan huong-duong sen cuc mai".split(" ");
    const trong = la.filter((l) => !l.hoa);
    return { t: "lamLa", hoa: may === "kha" ? [...g.hoa].sort((a, b) => thich.indexOf(a) - thich.indexOf(b))[0] : g.hoa[0], la: (trong.length > 1 ? trong : la).slice(0, 2).map((l) => l.id) };
  }
  if (g.id === "goi-moi") return { t: "lamLa", la: [([...la].sort((a, b) => Number(!!b.hoa) - Number(!!a.hoa) || Number(b.so === 5 || b.so === 7) - Number(a.so === 5 || a.so === 7))[0]).id] };
  if (g.id === "goi-nhuom") {
    const mau = [...g.mau].sort((a, b) => dem(b) - dem(a))[0];
    return { t: "lamLa", mau, la: la.filter((l) => l.mau !== mau).slice(0, 3).map((l) => l.id).concat(la.every((l) => l.mau === mau) ? [la[0].id] : []) };
  }
  return { t: "lamLa", la: [...la].sort((a, b) => Number(!!a.hoa) - Number(!!b.hoa) || Number([5, 7].includes(a.so)) - Number([5, 7].includes(b.so))).slice(0, 3).map((l) => l.id) };
}

export function buocMay(v: Van, may: May, rnd: () => number): HanhDong {
  const boc: Boc = (a) => a[Math.floor(rnd() * a.length)];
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
      if (may === "kha") return nuocKha(v, rnd);
      if (may === "moi") return nuocMoi(v);
      const duoc = v.tay.filter((id) => diDuoc(v, id));
      if (!duoc.length || (v.doan.length && rnd() < 0.12)) return { t: "veDich" };
      return v.conQuat && rnd() < 0.15 ? { t: "quat", la: v.tay.slice(0, 1 + Math.floor(rnd() * v.tay.length)) } : { t: "di", la: boc(duoc) };
    }
    case "cho": {
      if (may === "kha") return muaKha(v);
      const c = v.cho!;
      const duoc = (h: HanhDong) => !viSaoKhong(v, h);
      const khach = c.mon.filter((m) => m.loai === "khach").map((m): HanhDong => ({ t: "mua", ma: m.ma })).filter(duoc);
      if (may === "moi" && khach.length) return khach[0];
      const mua = [...c.mon.map((m): HanhDong => ({ t: "mua", ma: m.ma })), ...c.goi.map((g): HanhDong => ({ t: "muaGoi", ma: g.ma }))].filter(duoc);
      return mua.length ? boc(mua) : { t: "roiCho" };
    }
    case "goi": return moGoi(v, may, boc);
    default: throw new Error(v.pha);
  }
}

export function choiVan(hat: number, may: May, hop?: string[], xem?: (truoc: Van, h: HanhDong, sau: Van, ket?: ReturnType<typeof lam>["ket"]) => void): Van {
  let v = vanMoi(hat, (hat % 12) + 1, hop);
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
