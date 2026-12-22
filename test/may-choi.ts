/** Máy chơi thử: đánh khá tham, mua đồ theo vài quy tắc đơn giản. Dùng để kiểm luật và cân mốc điểm. */
import { choChieu, lam, laTheoId, mocHienTai, vanMoi, viSaoKhong, xemTruoc, type HanhDong, type Van } from "../lib/giap/van-choi.ts";
import type { ChucNangId, HoaId } from "../lib/giap/du-lieu.ts";

function cacBo(tay: number[]): number[][] {
  const ra: number[][] = [];
  for (let m = 1; m < 1 << tay.length; m++) {
    const b = tay.filter((_, i) => m & (1 << i));
    if (b.length <= 5) ra.push(b);
  }
  return ra;
}

function boNhat(v: Van) {
  let hay = { la: [] as number[], diem: -1, an: [] as number[] };
  for (const la of cacBo(v.tay)) {
    const k = xemTruoc(v, la);
    if (k.diem > hay.diem) hay = { la, diem: k.diem, an: k.anDiem };
  }
  return hay;
}

/** Bỏ những lá ít hợp với hành đang nhiều nhất. */
function laBo(v: Van, giu: number[]): number[] {
  const dem: Record<string, number> = {};
  for (const id of v.tay) dem[laTheoId(v, id).hanh] = (dem[laTheoId(v, id).hanh] ?? 0) + 1;
  const quy = (id: number) => dem[laTheoId(v, id).hanh] * 2 + (giu.includes(id) ? 2 : 0) + (laTheoId(v, id).hoa ? 1.5 : 0);
  return [...v.tay].sort((a, b) => quy(a) - quy(b)).slice(0, 4).filter((id) => quy(id) < 8);
}

const THICH: Partial<Record<ChucNangId, number>> = {
  "rong-tien": 10, "thanh-giong": 9, "ly-thong": 7, "ong-tao": 7, "tho-ren": 7, "dam-cuoi-chuot": 7, "dot-kich": 6, "son-tinh": 6,
  "mai-an-tiem": 6, "tay-tran": 6, "tien-tri": 5, "hoa-than": 5, "thuy-tinh": 5, "coc-kien-troi": 4, "thach-sanh": 4, "co-tam": 4,
  "trang-quynh": 3, "ong-dia": 3, "chu-cuoi": 1,
};
const HOA_THICH: HoaId[] = ["dao", "quynh", "phuong", "huong-duong", "sen", "lan", "sung"];

export function buocMay(v: Van): HanhDong {
  // Hoa chỉ gắn được trong màn, lên lá đang có trên tay.
  const laGan = v.tay.map((id) => laTheoId(v, id)).filter((l) => !l.hoa && !l.up).sort((a, b) => b.so + b.cong - a.so - a.cong)[0]?.id;
  const duoc = (h: HanhDong) => !viSaoKhong(v, h);
  switch (v.pha) {
    case "chonMan": return { t: "vaoMan" };
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      for (const d of v.tui) if (duoc({ t: "dungTui", ma: d.ma, laGan })) return { t: "dungTui", ma: d.ma, laGan };
      const b = boNhat(v);
      const can = mocHienTai(v) - v.diem;
      if (b.diem < can && v.conDoi > 0 && b.diem * v.conDanh < can * 2.2) {
        const bo = laBo(v, b.an);
        if (bo.length) return { t: "doi", la: bo };
      }
      return { t: "danh", la: b.la };
    }
    case "goi": {
      const g = v.goi!;
      for (const m of g.mon) if (duoc({ t: "chonGoi", ma: m.ma })) return { t: "chonGoi", ma: m.ma };
      const l = g.la.find((x) => x.hoa) ?? g.la[0];
      return l ? { t: "chonGoi", ma: l.id } : { t: "boGoi" };
    }
    case "cho": {
      const c = v.cho!;
      for (const d of v.tui) if (duoc({ t: "dungTui", ma: d.ma })) return { t: "dungTui", ma: d.ma };
      for (const m of c.mon) {
        if (m.loai !== "chucNang" || m.ban) continue;
        const diem = THICH[m.id] ?? 0;
        if (v.khach.length >= choChieu(v)) {
          const kem = [...v.khach].sort((a, b) => (THICH[a.id] ?? 0) - (THICH[b.id] ?? 0))[0];
          if ((THICH[kem.id] ?? 0) + 1 < diem && v.loc >= m.gia) return { t: "banKhach", ma: kem.ma };
        } else if (diem >= 4 && duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      }
      if (v.loc >= 14 && duoc({ t: "muaNapAm" })) return { t: "muaNapAm" };
      for (const m of c.mon) {
        if (m.ban || m.loai === "chucNang" || v.loc < 5 || (m.loai === "hoa" && !HOA_THICH.includes(m.id))) continue;
        if (duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      }
      if (v.loc >= 7) for (const g of c.goi) {
        if (g.id === "goi-khach" && v.khach.length >= choChieu(v)) continue;
        if (duoc({ t: "muaGoi", ma: g.ma })) return { t: "muaGoi", ma: g.ma };
      }
      if (v.loc >= 16 && v.khach.length < choChieu(v)) return { t: "doiHang" };
      return { t: "roiCho" };
    }
  }
  throw new Error("Ván đã xong");
}

export function choiHet(hat: number, xem?: (truoc: Van, h: HanhDong, sau: Van) => void): Van {
  let v = vanMoi(hat);
  for (let i = 0; i < 3000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buocMay(v);
    const r = lam(v, h);
    if (r.loi) throw new Error(`${h.t}: ${r.loi}`);
    xem?.(v, h, r.van);
    v = r.van;
  }
  return v;
}
