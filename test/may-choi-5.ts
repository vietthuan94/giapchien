/** Máy chơi thử Giáp 5. Ba tay chơi: `buocMay` biết tính, `buocMoi` như người mới, `buocBua` bấm bừa. */
import { chamDiem, luatNhom, saoVan } from "../lib/giap5/cham-diem.ts";
import type { Bac, BoBaiId } from "../lib/giap5/du-lieu.ts";
import { giup } from "../lib/giap5/doi-thu.ts";
import { KHACH, choTrong } from "../lib/giap5/khach.ts";
import { cacNhom } from "../lib/giap5/nhom.ts";
import { giaDoiHang, giaThat, lam, laTheoId, mocHienTai, nhomHay, soLaDat, tayDay, vanMoi, viSaoKhong, type HanhDong, type La, type Van } from "../lib/giap5/van-choi.ts";

/** Cách hạ của máy biết tính: "ngay" là có nhóm thì hạ liền, "gom" là đợi hai nhóm hoặc đầy tay. */
export const CACH: { ha: "ngay" | "gom" } = { ha: "gom" };

const tayCua = (v: Van) => v.tay.map((id) => laTheoId(v, id));
type KeHoach = { ha: number[][]; diem: number };
/** Hạ các nhóm nào, theo thứ tự nào thì được nhiều điểm nhất. */
function hayNhat(v: Van, sau = 3): KeHoach {
  let hay: KeHoach = { ha: [], diem: 0 };
  if (sau === 0) return hay;
  for (const { la } of cacNhom(tayCua(v), luatNhom(v))) {
    const ids = la.map((l) => l.id);
    const w = saoVan(v);
    const cua = ids.map((id) => laTheoId(w, id));
    const k = chamDiem(w, cua, false);
    w.tay = w.tay.filter((id) => !ids.includes(id));
    w.lien++;
    w.daHa.push({ loai: k.loai, sac: k.sac, con: cua.map((l) => l.so), hanh: cua.map((l) => l.hanh) });
    const tiep = w.tay.length > 1 ? hayNhat(w, sau - 1) : { ha: [], diem: 0 };
    if (k.diem + tiep.diem > hay.diem) hay = { ha: [ids, ...tiep.ha], diem: k.diem + tiep.diem };
  }
  return hay;
}
/** Tay này còn hứa hẹn bao nhiêu: đếm các lá đang chờ ghép. */
const trien = (la: La[]) => la.reduce((s, l, i) => s + giup(l, la.slice(0, i)) * 0.5 + (la.some((m, j) => j < i && m.hanh === l.hanh && giup(l, [m])) ? 0.5 : 0) + (la.some((m, j) => j < i && m.so === l.so) ? -0.4 : 0.2), 0);

function chonNhat(v: Van): HanhDong {
  const day = tayDay(v);
  const nen = Math.max(1, hayNhat(v, 2).diem);
  let hay: { h: HanhDong; g: number } | undefined;
  for (const id of v.ban) {
    if (id === null || laTheoId(v, id).up) continue;
    for (const tha of day ? v.tay : [undefined]) {
      const w = { ...v, tay: [...v.tay.filter((x) => x !== tha), id] };
      const g = hayNhat(w, 2).diem / nen + trien(tayCua(w)) * 0.35 + (v.doiThu.nham === id ? 0.1 : 0);
      if (!hay || g > hay.g) hay = { h: { t: "nhat", la: id, tha }, g };
    }
  }
  if (!hay) return { t: "nhat", la: v.ban.find((x) => x !== null)!, tha: day ? v.tay[0] : undefined };
  // Bàn không có lá nào giúp được thì xoay.
  const giupDuoc = v.ban.some((id) => id !== null && giup(laTheoId(v, id), tayCua(v)) >= 2);
  if (!giupDuoc && !viSaoKhong(v, { t: "xoay" })) return { t: "xoay" };
  return hay.h;
}

/** Sức của bộ khách hiện tại: điểm trung bình khi hạ hết vài tay bài mẫu. */
function suc(v: Van, mau = 6): number {
  let tong = 0;
  for (let i = 0; i < mau; i++) {
    let r = 1234567 * (i + 1);
    const ng = () => ((r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
    const w = saoVan(v);
    const ids = w.bo.map((l) => l.id);
    for (let j = 0; j < 9; j++) {
      const k = j + Math.floor(ng() * (ids.length - j));
      [ids[j], ids[k]] = [ids[k], ids[j]];
    }
    const da = Array.from({ length: i % 4 }, (_, j) => ({ loai: j % 2 ? ("tamHop" as const) : ("nhiHop" as const), sac: false, con: [1, 2], hanh: [w.bo[0].hanh, w.bo[1].hanh] }));
    Object.assign(w, { pha: "choi", man: i % 3 === 2 ? 2 : 0, gac: 0, daHa: da, lien: 0, conNhat: i % 5, conXoay: i % 2, tay: ids.slice(0, 9), rut: ids.slice(9, 40) });
    tong += Math.log(1 + hayNhat(w, 2).diem);
  }
  return tong / mau;
}
const NUOI = new Set(["thanh-giong", "banh-chung", "tre-dang-nga", "ke-chuyen", "trang-nguyen", "rua-vang", "bit-mat-bat-de", "nguu-lang", "chuc-nu", "dua-thuyen", "hung-vuong", "dieu-sao", "thuy-tinh", "my-chau", "tru-troi", "co-moi", "ong-troi", "dot-kich"]);
const TIEN = new Set(["ong-dia", "trau-vang", "heo-dat", "co-tam", "ba-cho-vay", "chuot-vat", "trang-trinh"]);
const thuong = (v: Van, id: string) => (NUOI.has(id) ? 0.35 * (1 - v.chang / 9) : 0) + (TIEN.has(id) && v.chang < 3 ? 0.3 : 0);
function saoThem(v: Van, id: string, chat?: Van["khach"][number]["chat"]): Van {
  const w = saoVan(v);
  w.khach.push({ ma: -1, id, chat, tich: KHACH[id].tich0 ?? 0, gia: 5 });
  return w;
}

function laPhep(v: Van, p: { loai: string; id: string; la: number[]; chon: number }): number[] {
  const la = p.la.map((id) => laTheoId(v, id));
  const lay = p.loai === "hoa" ? la.filter((l) => !l.hoa).slice(0, p.chon)
    : p.id === "hoa-vang" ? la.filter((l) => !l.hoa).slice(0, 3)
    : p.id === "phan-than" ? [la.find((l) => l.hoa) ?? la[0]]
    : la.slice(0, p.chon);
  return (lay.length ? lay : la.slice(0, 1)).map((l) => l.id);
}

export function buocMay(v: Van): HanhDong {
  const duoc = (h: HanhDong) => !viSaoKhong(v, h);
  switch (v.pha) {
    case "chonMan": return { t: "vaoMan" };
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const b = hayNhat(v);
      const het = v.conNhat < 1 || !v.ban.some((x) => x !== null);
      if (b.ha.length && (CACH.ha === "ngay" || het || b.diem >= mocHienTai(v) - v.diem || b.ha.length > 1 || tayDay(v) || v.lien > 0)) return { t: "ha", la: b.ha[0] };
      return chonNhat(v);
    }
    case "phep": return { t: "lamPhep", la: laPhep(v, v.phep!) };
    case "goi": {
      const g = v.goi!;
      const ds = [...g.mon.map((m) => ({ ma: m.ma, g: m.loai === "sach" ? (m.id === nhomHay(v) ? 9 : m.id === "da" ? 8 : 6) : m.loai === "hoa" ? { quynh: 6, lan: 6, phuong: 7, sung: 5, dao: 6, "huong-duong": 5, sen: 5 }[m.id as string] ?? 2 : m.loai === "khach" ? suc(saoThem(v, m.id, m.chat)) : 5 })), ...g.la.map((l) => ({ ma: l.id, g: l.hoa ? 2 : 1 }))].sort((a, b) => b.g - a.g);
      for (const d of ds) {
        const m = g.mon.find((x) => x.ma === d.ma);
        const chon = m && soLaDat(m);
        const h: HanhDong = { t: "chonGoi", ma: d.ma, la: m && chon ? laPhep(v, { loai: m.loai, id: m.id, la: g.tay!, chon }) : undefined };
        if (duoc(h)) return h;
      }
      return { t: "boGoi" };
    }
    case "cho": {
      const c = v.cho!;
      const nay = suc(v);
      let hay: { ma: number; them: number; ban?: number } | undefined;
      for (const m of c.mon) {
        if (m.ban || m.loai !== "khach" || v.loc < giaThat(v, m.gia)) continue;
        if (choTrong(v) > 0 || m.chat === "via") {
          const them = suc(saoThem(v, m.id, m.chat)) - nay + thuong(v, m.id) + 0.03;
          if (them > (hay?.them ?? 0.08)) hay = { ma: m.ma, them };
        } else for (const k of v.khach) {
          const w = saoThem(v, m.id, m.chat);
          w.khach = w.khach.filter((x) => x.ma !== k.ma);
          const them = suc(w) - nay + thuong(v, m.id) - thuong(v, k.id);
          if (them > (hay?.them ?? 0.2)) hay = { ma: m.ma, them, ban: k.ma };
        }
      }
      if (hay) return hay.ban ? { t: "banKhach", ma: hay.ban } : { t: "mua", ma: hay.ma };
      if (v.loc >= 14 && duoc({ t: "muaNapAm" })) return { t: "muaNapAm" };
      for (const m of c.mon) if (m.loai !== "khach" && !m.ban && v.loc >= 7 && duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      if (v.loc >= 9) for (const g of c.goi) if (duoc({ t: "muaGoi", ma: g.ma }) && !(g.id.startsWith("khach") && !choTrong(v)) && !g.id.startsWith("giap")) return { t: "muaGoi", ma: g.ma };
      if (v.loc - giaDoiHang(v) >= (choTrong(v) > 0 ? 7 : 22) && c.doiHang < 6) return { t: "doiHang" };
      return { t: "roiCho" };
    }
  }
  throw new Error("Ván đã xong");
}

/** Ra chợ mua khách đầu tiên đủ tiền, rồi tới gói, không tính toán. */
function choDeDai(v: Van): HanhDong {
  const m = v.cho!.mon.find((x) => x.loai === "khach" && !viSaoKhong(v, { t: "mua", ma: x.ma }));
  if (m) return { t: "mua", ma: m.ma };
  const g = v.cho!.goi.find((x) => !viSaoKhong(v, { t: "muaGoi", ma: x.ma }) && (x.id.startsWith("hoa") || x.id.startsWith("sach")));
  return g ? { t: "muaGoi", ma: g.ma } : { t: "roiCho" };
}
const bam = <T>(v: Van, a: T[], lech = 0): T => a[Math.abs(Math.imul(v.rng ^ (v.conNhat * 7919 + lech), 2654435761) >>> 3) % a.length];

/** Người mới: thấy hai, ba lá cùng dấu thì lấy rồi hạ ngay. Không để ý màu, không rình đối thủ, không gom để hạ liền tay. */
export function buocMoi(v: Van): HanhDong {
  if (v.pha === "cho") return choDeDai(v);
  if (v.pha !== "choi") return buocMay(v);
  const n = cacNhom(tayCua(v), luatNhom(v)).sort((a, b) => b.la.length - a.la.length)[0];
  if (n) return { t: "ha", la: n.la.map((l) => l.id) };
  const ban = v.ban.filter((x): x is number => x !== null);
  const la = ban.reduce((a, b) => (giup(laTheoId(v, b), tayCua(v)) > giup(laTheoId(v, a), tayCua(v)) ? b : a));
  return { t: "nhat", la, tha: tayDay(v) ? bam(v, v.tay) : undefined };
}
/** Bấm bừa: nhặt lá bất kỳ, tình cờ có nhóm thì hạ. */
export function buocBua(v: Van): HanhDong {
  if (v.pha !== "choi") return buocMoi(v);
  const ds = cacNhom(tayCua(v), luatNhom(v));
  if (ds.length) return { t: "ha", la: bam(v, ds).la.map((l) => l.id) };
  return { t: "nhat", la: bam(v, v.ban.filter((x): x is number => x !== null)), tha: tayDay(v) ? bam(v, v.tay, 1) : undefined };
}

export function choiHet(hat: number, boBai: BoBaiId = "giap-co", bac: Bac = 1, xem?: (truoc: Van, h: HanhDong, sau: Van) => void, buoc = buocMay): Van {
  let v = vanMoi(hat, boBai, bac);
  for (let i = 0; i < 6000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buoc(v);
    const r = lam(v, h);
    if (r.loi) throw new Error(`${h.t}: ${r.loi}`);
    xem?.(v, h, r.van);
    v = r.van;
  }
  if (v.pha !== "thua" && v.pha !== "thang") throw new Error("Ván không kết thúc");
  return v;
}
