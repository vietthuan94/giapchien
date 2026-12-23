import { comboHanh, ungVienGiap, type La } from "./cham-diem.ts";
import { NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG, type Combo } from "./du-lieu.ts";

export const NHOM = { nhi: NHOM_NHI_HOP, tam: NHOM_TAM_HOP, xung: NHOM_TU_XUNG };
export type LoaiNhom = keyof typeof NHOM;

/** Combo ghép từ những nhóm nào. Combo không có ở đây thì không có ký hiệu in trên lá. */
export const NHOM_CUA: Partial<Record<Combo, LoaiNhom[]>> = { nhiHop: ["nhi"], songNhi: ["nhi"], tamHop: ["tam"], tuXung: ["xung"], nhiTam: ["tam", "nhi"] };

export type Bo = { combo: Combo; la: La[] };

/** Mọi bộ ghép được từ các lá đang ngửa trên tay, không tính lá thừa và không tính Độc Hành. */
export function boTrenTay(tay: La[]): Bo[] {
  const ra: Bo[] = [];
  const ngua = tay.filter((l) => !l.up);
  const di = (tu: number, dang: La[]) => {
    if (dang.length > 1) {
      for (const u of ungVienGiap(dang, false)) if (u.giap !== "docHanh" && u.la.length === dang.length) ra.push({ combo: u.giap, la: dang });
      const h = comboHanh(dang, false);
      if (h) ra.push({ combo: h, la: dang });
    }
    if (dang.length < 5) for (let i = tu; i < ngua.length; i++) di(i + 1, [...dang, ngua[i]]);
  };
  di(0, []);
  return ra;
}

/**
 * Lá nào nên bấm tiếp, kèm ký hiệu của nhóm sẽ ghép. Chỉ tính bộ mà tay này ghép được trọn vẹn và dùng hết các lá đang chọn,
 * lấy các bộ thiếu ít lá nhất, nên chọn càng nhiều lá thì ký hiệu càng ít.
 */
export function goiYTiep(ds: Bo[], chon: number[]): Map<number, LoaiNhom[]> {
  const ra = new Map<number, LoaiNhom[]>();
  if (!chon.length) return ra;
  let dich = ds.filter((b) => NHOM_CUA[b.combo] && b.la.length > chon.length && chon.every((id) => b.la.some((l) => l.id === id)));
  if (chon.length === 1) dich = dich.filter((b) => b.combo !== "songNhi" && b.combo !== "nhiTam");
  else {
    const it = Math.min(...dich.map((b) => b.la.length));
    dich = dich.filter((b) => b.la.length === it);
  }
  for (const b of dich) {
    for (const l of b.la) {
      if (chon.includes(l.id)) continue;
      const cu = ra.get(l.id) ?? [];
      for (const g of NHOM_CUA[b.combo]!) {
        const nhom = NHOM[g].find((n) => n.includes(l.so))!;
        const du = nhom.every((so) => b.la.some((x) => x.so === so));
        if (du && !cu.includes(g)) cu.push(g);
      }
      ra.set(l.id, cu);
    }
  }
  return ra;
}
