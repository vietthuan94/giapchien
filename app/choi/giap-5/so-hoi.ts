/** Sổ hội của Giáp 5: kỷ lục và những nhân vật đã mở, giữ trong máy người chơi qua mọi ván. */
import { DS_KHACH, SO_MO_SAN, THU_TU_MO, type KhachId } from "../../../lib/giap5/khach.ts";
import type { Van } from "../../../lib/giap5/kieu.ts";

export type So = {
  soVan: number; thang: number; xaNhat: number; anCao: number; nhieuHang: number;
  mo: number; // đã mở bao nhiêu người theo THU_TU_MO
  vuaMo: KhachId[]; // người mới mở ở ván vừa rồi
  gap: KhachId[]; // người đã từng mời lên chiếu
  ngay?: { ngay: string; hoi: number };
};
export const SO_TRONG: So = { soVan: 0, thang: 0, xaNhat: 0, anCao: 0, nhieuHang: 0, mo: SO_MO_SAN, vuaMo: [], gap: [] };

export const daMo = (s: So) => THU_TU_MO.slice(0, s.mo);
/** Ván nào xong cũng có người mới: 1 người, thêm 1 người cho mỗi 2 hội đã qua. */
const soMoThem = (soHoi: number) => 1 + Math.floor(soHoi / 2);

/** Ghi lại một thay đổi của ván. Trả về chính sổ cũ nếu không có gì mới. */
export function ghiSo(s: So, truoc: Van, sau: Van): So {
  const t = sau.thongKe;
  const xong = truoc.pha !== sau.pha && sau.nam === 0 && (sau.pha === "thua" || sau.pha === "thang");
  const mo = xong ? Math.min(DS_KHACH.length, s.mo + soMoThem(t.soHoi)) : s.mo;
  const moi: So = {
    soVan: s.soVan + (xong ? 1 : 0),
    thang: s.thang + (xong && sau.pha === "thang" ? 1 : 0),
    xaNhat: Math.max(s.xaNhat, t.soHoi),
    anCao: Math.max(s.anCao, t.anCao),
    nhieuHang: Math.max(s.nhieuHang, t.nhieuHang),
    mo,
    vuaMo: xong ? THU_TU_MO.slice(s.mo, mo) : s.vuaMo,
    gap: [...new Set([...s.gap, ...sau.khach.map((k) => k.id)])],
    ngay: sau.ngay ? { ngay: sau.ngay, hoi: Math.max(s.ngay?.ngay === sau.ngay ? s.ngay.hoi : 0, t.soHoi) } : s.ngay,
  };
  return JSON.stringify(moi) === JSON.stringify(s) ? s : moi;
}
