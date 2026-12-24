import { cacNhom, nhanNhom, nhiCua, tamCua, type Luat } from "./nhom.ts";
import type { La } from "./kieu.ts";

/** Ký hiệu trên đầu lá: tròn là Nhị Hợp, tam giác là Tam Hợp. */
export type Dau = { loai: "nhi" | "tam"; nhom: number[] };

/**
 * Chỉ dựa vào lá người chơi đã bấm. Lá nào còn ghép thêm được với các lá đã bấm thì hiện dấu.
 * Các lá đã bấm vừa đúng một nhóm thì mọi lá còn lại tắt, dấu chỉ còn trên các lá đó.
 */
export function dauHop(la: La[], chon: number[], luat: Luat = {}): Map<number, Dau[]> {
  const ra = new Map<number, Dau[]>();
  const ngua = la.filter((l) => !l.up);
  const da = ngua.filter((l) => chon.includes(l.id));
  if (!da.length || da.length !== chon.length) return ra;
  const dau = (loai: "nhiHop" | "tamHop", so: number): Dau => (loai === "nhiHop" ? { loai: "nhi", nhom: nhiCua(so) } : { loai: "tam", nhom: tamCua(so) });
  const du = da.length > 1 ? nhanNhom(da, luat) : undefined;
  if (du) {
    for (const l of da) ra.set(l.id, [dau(du.loai, l.so)]);
    return ra;
  }
  const chungTam = da.every((l) => tamCua(l.so) === tamCua(da[0].so)) && new Set(da.map((l) => l.so)).size === da.length && da.length < 3;
  for (const l of ngua) {
    if (chon.includes(l.id)) continue;
    const ds: Dau[] = [];
    if (da.length === 1 && nhanNhom([da[0], l], luat)?.loai === "nhiHop") ds.push(dau("nhiHop", l.so));
    if (chungTam && tamCua(l.so) === tamCua(da[0].so) && !da.some((d) => d.so === l.so)) ds.push(dau("tamHop", l.so));
    if (ds.length) ra.set(l.id, ds);
  }
  return ra;
}

/** Trên tay đang có ít nhất một nhóm hạ được. */
export const coNhom = (la: La[], luat: Luat = {}) => cacNhom(la, luat).length > 0;
