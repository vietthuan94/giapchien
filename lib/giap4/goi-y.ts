import { NHOM_NHI_HOP, NHOM_TAM_HOP, VAN, nhiHopVoi } from "./du-lieu.ts";
import { nhomDu } from "./khach.ts";

type LaCon = { id: number; so: number; up?: boolean };
/** Ký hiệu trên đầu lá: tròn là Nhị Hợp, tam giác là Tam Hợp. `mo` là đã đủ con nhưng chưa phải con nào cũng được tính. */
export type Dau = { loai: "nhi" | "tam"; nhom: number[]; mo?: boolean };

/**
 * Chỉ dựa vào lá người chơi đã bấm. Còn thiếu con thì ký hiệu nằm trên những lá thiếu đó.
 * Đã khớp một nhóm, hoặc đã chọn hết số lá cho phép, thì mọi lá còn lại tắt; ký hiệu chỉ còn trên các lá đang chọn.
 */
export function dauHop(tay: LaCon[], chon: number[], anDiem: Set<number>, gom: number[] = []): Map<number, Dau[]> {
  const ra = new Map<number, Dau[]>();
  const ngua = tay.filter((l) => !l.up);
  const dangChon = ngua.filter((l) => chon.includes(l.id));
  const co = new Set(dangChon.map((l) => l.so));
  const tinh = new Set(dangChon.filter((l) => anDiem.has(l.id)).map((l) => l.so));
  const xong = nhomDu(gom).map((i) => NHOM_TAM_HOP[i]);
  for (const l of ngua) {
    const ds: Dau[] = [];
    const chonRoi = chon.includes(l.id);
    const ban = nhiHopVoi(l.so);
    if (co.has(ban) && (chonRoi || !co.has(l.so))) {
      ds.push({ loai: "nhi", nhom: NHOM_NHI_HOP.find((n) => n.includes(l.so))!, mo: chonRoi && !(tinh.has(l.so) && tinh.has(ban)) });
    }
    const nhom = NHOM_TAM_HOP.find((n) => n.includes(l.so))!;
    if (!xong.includes(nhom)) {
      if (chonRoi) {
        if (nhom.every((c) => co.has(c) || gom.includes(c))) ds.push({ loai: "tam", nhom, mo: !nhom.every((c) => tinh.has(c) || gom.includes(c)) });
      } else if (!co.has(l.so) && !gom.includes(l.so) && nhom.some((c) => co.has(c))) ds.push({ loai: "tam", nhom });
    }
    if (ds.length) ra.set(l.id, ds);
  }
  if (chon.length >= VAN.chonToiDa || chon.some((id) => ra.has(id))) for (const id of ra.keys()) if (!chon.includes(id)) ra.delete(id);
  return ra;
}
