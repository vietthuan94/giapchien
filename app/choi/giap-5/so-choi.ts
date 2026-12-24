/** Sổ sưu tập: khách đã mời, tích đã gặp, bộ bài đã mở. Giữ trong máy người chơi qua mọi ván. */
import { BO_BAI, DS_BO_BAI, type Bac, type BoBaiId } from "../../../lib/giap5/du-lieu.ts";
import type { TichId } from "../../../lib/giap5/khach.ts";
import type { Van } from "../../../lib/giap5/van-choi.ts";

export type So = {
  soVan: number; thang: number; soDem: number; xaNhat: number; diemCao: number;
  gap: string[]; tich: TichId[];
  /** Bậc cao nhất đã thắng với từng bộ bài. */
  bacThang: Partial<Record<BoBaiId, Bac>>;
  ngay?: { ngay: string; man: number };
};
export const SO_TRONG: So = { soVan: 0, thang: 0, soDem: 0, xaNhat: 0, diemCao: 0, gap: [], tich: [], bacThang: {} };

export function ghiSo(s: So, truoc: Van, sau: Van): So {
  const t = sau.thongKe;
  const vuaXong = truoc.pha !== sau.pha && (sau.pha === "thang" || (sau.pha === "thua" && !sau.choiTiep));
  const vuaThang = truoc.pha !== sau.pha && sau.pha === "thang";
  const moi: So = {
    soVan: s.soVan + (vuaXong ? 1 : 0),
    thang: s.thang + (vuaThang ? 1 : 0),
    soDem: s.soDem + t.soDem - truoc.thongKe.soDem,
    xaNhat: Math.max(s.xaNhat, t.soMan),
    diemCao: Math.max(s.diemCao, t.diemCao),
    gap: [...new Set([...s.gap, ...sau.khach.map((k) => k.id)])],
    tich: [...new Set([...s.tich, ...(t.tich as TichId[])])],
    bacThang: vuaThang ? { ...s.bacThang, [sau.boBai]: Math.max(s.bacThang[sau.boBai] ?? 0, sau.bac) as Bac } : s.bacThang,
    ngay: sau.ngay ? { ngay: sau.ngay, man: Math.max(s.ngay?.ngay === sau.ngay ? s.ngay.man : 0, t.soMan) } : s.ngay,
  };
  return JSON.stringify(moi) === JSON.stringify(s) ? s : moi;
}

export const daMo = (s: So, b: BoBaiId) => s.soDem >= BO_BAI[b].mo;
/** Thắng một bậc bằng bộ nào cũng mở bậc kế tiếp cho mọi bộ. */
export const bacMo = (s: So) => Math.min(5, Math.max(0, ...DS_BO_BAI.map((b) => s.bacThang[b] ?? 0)) + 1) as Bac;
