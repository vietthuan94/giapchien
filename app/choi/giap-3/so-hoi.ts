/** Sổ hội: kỷ lục và những nhân vật đã gặp, giữ trong máy người chơi qua mọi ván. */
import type { KhachId, TichId } from "../../../lib/giap3/khach.ts";
import type { Van } from "../../../lib/giap3/kieu.ts";

export type So = { soVan: number; thang: number; xaNhat: number; luotCao: number; nhieuHang: number; gap: KhachId[]; tich: TichId[]; ngay?: { ngay: string; hoi: number } };
export const SO_TRONG: So = { soVan: 0, thang: 0, xaNhat: 0, luotCao: 0, nhieuHang: 0, gap: [], tich: [] };

/** Ghi lại một thay đổi của ván. Trả về chính sổ cũ nếu không có gì mới. */
export function ghiSo(s: So, truoc: Van, sau: Van): So {
  const t = sau.thongKe;
  const hetVan = truoc.pha !== sau.pha && sau.pha === "thua";
  const xongNam = truoc.pha !== sau.pha && sau.pha === "thang";
  const moi: So = {
    soVan: s.soVan + ((hetVan && sau.nam === 0) || (xongNam && sau.nam === 0) ? 1 : 0),
    thang: s.thang + (xongNam && sau.nam === 0 ? 1 : 0),
    xaNhat: Math.max(s.xaNhat, t.soHoi),
    luotCao: Math.max(s.luotCao, t.luotCao),
    nhieuHang: Math.max(s.nhieuHang, t.nhieuHang),
    gap: [...new Set([...s.gap, ...sau.khach.map((k) => k.id)])],
    tich: [...new Set([...s.tich, ...t.tich])],
    ngay: sau.ngay ? { ngay: sau.ngay, hoi: Math.max(s.ngay?.ngay === sau.ngay ? s.ngay.hoi : 0, t.soHoi) } : s.ngay,
  };
  return JSON.stringify(moi) === JSON.stringify(s) ? s : moi;
}

/** Ngày theo giờ Việt Nam, để mọi người cùng chơi một ván trong ngày. */
export const homNay = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
export const hatNgay = (ngay: string) => Number(ngay.replaceAll("-", "")) * 31 + 7;
