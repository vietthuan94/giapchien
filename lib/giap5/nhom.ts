import { HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, nhiHopVoi, type Hanh, type Nhom } from "./du-lieu.ts";
import type { La } from "./kieu.ts";

/** Những luật ghép nhóm mà khách bẻ cong được. */
export type Luat = { doi?: boolean; haiTam?: boolean; nhuom?: boolean };
export type NhomBai = { loai: Nhom; sac: boolean };

const GAN: Partial<Record<Hanh, Hanh>> = { hoa: "tho", tho: "hoa", thuy: "moc", moc: "thuy" };
export const mangMau = (l: Pick<La, "hoa" | "hanh">, h: Hanh, nhuom?: boolean) => l.hoa === "cuc" || l.hanh === h || (!!nhuom && GAN[l.hanh] === h);
export const tamCua = (so: number) => NHOM_TAM_HOP.find((n) => n.includes(so))!;
export const nhiCua = (so: number) => NHOM_NHI_HOP.find((n) => n.includes(so))!;

/** Các lá này có đúng là một nhóm không. Thừa một lá cũng không được. */
export function nhanNhom(la: La[], luat: Luat = {}): NhomBai | undefined {
  const con = new Set(la.map((l) => l.so));
  const khac = con.size === la.length;
  const chungTam = la.every((l) => tamCua(l.so) === tamCua(la[0].so));
  let loai: Nhom | undefined;
  if (la.length === 2 && (la[1].so === nhiHopVoi(la[0].so) || (luat.doi && !khac))) loai = "nhiHop";
  else if (khac && chungTam && la.length === 3) loai = "tamHop";
  else if (khac && chungTam && la.length === 2 && luat.haiTam) loai = "tamHop";
  return loai && { loai, sac: HANH.some((h) => la.every((l) => mangMau(l, h, luat.nhuom))) };
}

/** Mọi nhóm hạ được từ các lá này. */
export function cacNhom(la: La[], luat: Luat = {}): { la: La[]; nhom: NhomBai }[] {
  const ra: { la: La[]; nhom: NhomBai }[] = [];
  const thu = (ds: La[]) => {
    const nhom = nhanNhom(ds, luat);
    if (nhom) ra.push({ la: ds, nhom });
  };
  for (let i = 0; i < la.length; i++) for (let j = i + 1; j < la.length; j++) {
    thu([la[i], la[j]]);
    if (la[i].so !== la[j].so && tamCua(la[i].so) === tamCua(la[j].so)) for (let k = j + 1; k < la.length; k++) thu([la[i], la[j], la[k]]);
  }
  return ra;
}
