/** Máy chơi thử Giáp 4: đánh theo điểm chấm thử, mua khách nào làm điểm trung bình tăng nhiều nhất. */
import { chamThu, gacMan, nhanBo, luatBo, saoVan } from "../lib/giap4/cham-diem.ts";
import { DS_COMBO, type BoBaiId, type Bac, type Combo } from "../lib/giap4/du-lieu.ts";
import { KHACH, choTrong, nhomDu } from "../lib/giap4/khach.ts";
import { comboHay, giaDoiHang, giaThat, lam, laTheoId, mocHienTai, soLaDat, soLaTay, vanMoi, viSaoKhong, type HanhDong, type La, type Van } from "../lib/giap4/van-choi.ts";

const MASK = new Map<number, number[]>();
const mat = (n: number) => {
  let a = MASK.get(n);
  if (!a) {
    a = [];
    for (let m = 1; m < 1 << n; m++) {
      let c = 0;
      for (let x = m; x; x &= x - 1) c++;
      if (c <= 5) a.push(m);
    }
    MASK.set(n, a);
  }
  return a;
};

/** Đặt danh sách bộ thì máy chỉ đánh các bộ đó, để đo xem đánh bừa bộ nhỏ có qua màn được không. */
export const CHI_DANH: { bo?: Combo[] } = {};

/** Các cách đánh đáng thử: mỗi bộ lấy vài cách, rồi chấm thật. */
function cachDanh(v: Van, tay: La[], moi: number): La[][] {
  const luat = luatBo(v);
  const theo = new Map<Combo, La[][]>();
  const nam = gacMan(v) === 7;
  for (const m of mat(tay.length)) {
    const la = tay.filter((_, i) => m & (1 << i));
    if (nam && la.length < 5) continue;
    const { combo, an } = nhanBo(la, luat);
    if (CHI_DANH.bo && !nam && !CHI_DANH.bo.includes(combo)) continue;
    // Lá thừa chỉ đáng đánh kèm khi muốn đổi bài, nên chỉ thử bộ gọn hoặc đủ 5 lá.
    if (an.length !== la.length && la.length !== 5) continue;
    (theo.get(combo) ?? theo.set(combo, []).get(combo)!).push(la);
  }
  return DS_COMBO.flatMap((c) => {
    const ds = theo.get(c) ?? [];
    const b = Math.max(1, Math.floor(ds.length / moi));
    return ds.filter((_, i) => i % b === 0).slice(0, moi);
  });
}
/** Điểm cao nhất nếu chỉ được đánh các bộ này trên tay hiện tại. */
export function hayNhatVoi(v: Van, bo: Combo[]): number {
  const cu = CHI_DANH.bo;
  CHI_DANH.bo = bo;
  const { diem } = hayNhat(v);
  CHI_DANH.bo = cu;
  return Math.max(0, diem);
}
function hayNhat(v: Van, moi = 5) {
  let hay = { la: [] as number[], diem: -1, combo: "docHanh" as Combo };
  for (const la of cachDanh(v, v.tay.map((id) => laTheoId(v, id)), moi)) {
    const ids = la.map((l) => l.id);
    const k = chamThu(v, ids);
    if (k.diem > hay.diem) hay = { la: ids, diem: k.diem, combo: k.combo };
  }
  return hay;
}

/** Bỏ gì: gom theo con, theo màu, xem hướng nào gần thành bộ lớn hơn thì giữ. */
function laBo(v: Van): number[] {
  const tay = v.tay.map((id) => laTheoId(v, id));
  const dem = (f: (l: La) => unknown) => {
    const m = new Map<unknown, La[]>();
    for (const l of tay) m.set(f(l), [...(m.get(f(l)) ?? []), l]);
    return [...m.values()].sort((a, b) => b.length - a.length);
  };
  const con = dem((l) => l.so);
  const mau = dem((l) => l.hanh);
  const thich = comboHay(v);
  const giuMau = mau[0].length >= 4 || (mau[0].length === 3 && (["dongHanh", "thangLong"].includes(thich) || con[0].length < 2)) || (thich === "dongHanh" && mau[0].length >= 3);
  const giu = new Set((giuMau ? mau[0] : con.filter((n) => n.length >= 2).flat()).map((l) => l.id));
  return tay.filter((l) => !giu.has(l.id) && !(l.hoa === "sung")).slice(0, 5).map((l) => l.id);
}

/** Sức của bộ khách hiện tại: điểm trung bình của lần đánh tốt nhất trên vài tay bài mẫu. */
function suc(v: Van, mau = 5): number {
  let tong = 0;
  for (let i = 0; i < mau; i++) {
    const w = saoVan(v);
    let r = 1234567 * (i + 1);
    const ng = () => ((r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
    // Rút 11 lá rồi chọn, giống như đã đổi bài một lần.
    const ids = w.bo.map((l) => l.id);
    for (let j = 0; j < Math.min(11, ids.length); j++) {
      const k = j + Math.floor(ng() * (ids.length - j));
      [ids[j], ids[k]] = [ids[k], ids[j]];
    }
    Object.assign(w, { pha: "choi", man: i % 3 === 2 ? 2 : 0, gac: 0, lanThu: 1 + (i % 3), conDanh: 1 + (i % 4), conDoi: 1, comboDaDanh: [], tay: ids.slice(0, Math.min(11, soLaTay(v) + 3)), rut: ids.slice(11) });
    tong += Math.log(1 + hayNhat(w, 2).diem);
  }
  return tong / mau;
}
const NUOI = new Set(["thanh-giong", "banh-chung", "tre-dang-nga", "ke-chuyen", "trang-nguyen", "rua-vang", "bit-mat-bat-de", "nguu-lang", "chuc-nu", "dua-thuyen", "hung-vuong", "dieu-sao", "thuy-tinh", "my-chau", "tru-troi", "co-moi", "ong-troi"]);
const TIEN = new Set(["ong-dia", "trau-vang", "heo-dat", "co-tam", "ba-cho-vay", "chuot-vat"]);
const thuong = (v: Van, id: string) => (NUOI.has(id) ? 0.35 * (1 - v.chang / 9) : 0) + (TIEN.has(id) && v.chang < 3 ? 0.3 : 0);

function laPhep(v: Van, p: { loai: string; id: string; la: number[]; chon: number }): number[] {
  const la = p.la.map((id) => laTheoId(v, id));
  const theo = [...la].sort((a, b) => v.bo.filter((l) => l.so === b.so).length - v.bo.filter((l) => l.so === a.so).length);
  const lay = p.loai === "hoa" ? la.filter((l) => !l.hoa).slice(0, p.chon)
    : p.id === "hoa-vang" ? theo.reverse().filter((l) => !l.hoa).slice(0, 3)
    : p.id === "phan-than" ? [theo.find((l) => l.hoa) ?? theo[0]]
    : theo.slice(0, p.chon);
  return (lay.length ? lay : la.slice(0, 1)).map((l) => l.id);
}

export function buocMay(v: Van): HanhDong {
  const duoc = (h: HanhDong) => !viSaoKhong(v, h);
  switch (v.pha) {
    case "chonMan": return { t: "vaoMan" };
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const b = hayNhat(v);
      const can = mocHienTai(v) - v.diem;
      // Chưa đủ điểm qua màn thì chịu đánh bộ nhỏ hơn, nếu nhờ vậy mà gom đủ một nhóm Tam Hợp cho các lần sau.
      if (b.diem < can && v.conDanh > 1) for (const la of cachDanh(v, v.tay.map((id) => laTheoId(v, id)), 3)) {
        const k = chamThu(v, la.map((l) => l.id));
        const them = nhomDu([...(v.gom ?? []), ...la.filter((l) => k.anDiem.includes(l.id)).map((l) => l.so)]).length - nhomDu(v.gom).length;
        if (them > 0 && k.diem + b.diem * 0.7 * (v.conDanh - 1) * (2 ** them - 1) > b.diem) return { t: "danh", la: la.map((l) => l.id) };
      }
      if (b.diem < can && v.conDoi > 0 && (b.diem * v.conDanh < can * 1.6 || DS_COMBO.indexOf(b.combo) > 7)) {
        const bo = laBo(v);
        if (bo.length >= 2) return { t: "doi", la: bo };
      }
      // Đánh kèm lá thừa để thay bài, trừ khi bộ thích gọn.
      if (b.diem < can && b.la.length < 5) {
        const du = [...b.la, ...laBo(v).filter((id) => !b.la.includes(id))].slice(0, 5);
        if (chamThu(v, du).diem >= b.diem * 0.97) return { t: "danh", la: du };
      }
      return { t: "danh", la: b.la };
    }
    case "phep": {
      return { t: "lamPhep", la: laPhep(v, v.phep!) };
    }
    case "goi": {
      const g = v.goi!;
      const ds = [...g.mon.map((m) => ({ ma: m.ma, g: m.loai === "sach" ? (m.id === comboHay(v) ? 9 : 10 - DS_COMBO.indexOf(m.id) / 2) : m.loai === "hoa" ? { quynh: 6, lan: 6, phuong: 7, sung: 8, dao: 6, "huong-duong": 5, sen: 5 }[m.id as string] ?? 2 : m.loai === "khach" ? suc(saoThem(v, m.id, m.chat)) : 5 })), ...g.la.map((l) => ({ ma: l.id, g: l.hoa ? 2 : 1 }))].sort((a, b) => b.g - a.g);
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
      for (const m of c.mon) if (m.loai !== "khach" && !m.ban && v.loc >= 7 && (m.loai === "phep" || m.id === comboHay(v)) && duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      if (v.loc >= 9) for (const g of c.goi) if (duoc({ t: "muaGoi", ma: g.ma }) && !(g.id.startsWith("khach") && !choTrong(v)) && !g.id.startsWith("giap")) return { t: "muaGoi", ma: g.ma };
      if (v.loc - giaDoiHang(v) >= (choTrong(v) > 0 ? 7 : 22) && c.doiHang < 6) return { t: "doiHang" };
      return { t: "roiCho" };
    }
  }
  throw new Error("Ván đã xong");
}
function saoThem(v: Van, id: string, chat?: Van["khach"][number]["chat"]): Van {
  const w = saoVan(v);
  w.khach.push({ ma: -1, id, chat, tich: KHACH[id].tich0 ?? 0, gia: 5 });
  return w;
}

const BO_DE_THAY: Combo[] = ["docHanh", "capDoi", "songDoi", "boBa", "doanVien", "tuQuy", "nguQuy"];
/** Người mới: chỉ để ý các lá cùng con, còn lần đổi thì đổi lá lẻ, ra chợ mua khách đầu tiên đủ tiền, không tính toán gì thêm. */
export function buocMoi(v: Van): HanhDong {
  if (v.pha === "choi") {
    const cu = CHI_DANH.bo;
    CHI_DANH.bo = BO_DE_THAY;
    const b = hayNhat(v);
    CHI_DANH.bo = cu;
    const tay = v.tay.map((id) => laTheoId(v, id));
    const le = tay.filter((l) => tay.filter((x) => x.so === l.so).length < 2).slice(0, 5).map((l) => l.id);
    if (v.conDoi > 0 && le.length >= 2 && ["docHanh", "capDoi", "songDoi"].includes(b.combo) && b.diem < mocHienTai(v) - v.diem) return { t: "doi", la: le };
    return { t: "danh", la: b.la };
  }
  if (v.pha === "cho") {
    const m = v.cho!.mon.find((x) => x.loai === "khach" && !viSaoKhong(v, { t: "mua", ma: x.ma }));
    if (m) return { t: "mua", ma: m.ma };
    const g = v.cho!.goi.find((x) => !viSaoKhong(v, { t: "muaGoi", ma: x.ma }) && (x.id.startsWith("hoa") || x.id.startsWith("sach")));
    return g ? { t: "muaGoi", ma: g.ma } : { t: "roiCho" };
  }
  return buocMay(v);
}

export function choiHet(hat: number, boBai: BoBaiId = "giap-co", bac: Bac = 1, xem?: (truoc: Van, h: HanhDong, sau: Van) => void, buoc = buocMay): Van {
  let v = vanMoi(hat, boBai, bac);
  for (let i = 0; i < 3000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buoc(v);
    const r = lam(v, h);
    if (r.loi) throw new Error(`${h.t}: ${r.loi}`);
    xem?.(v, h, r.van);
    v = r.van;
  }
  return v;
}
