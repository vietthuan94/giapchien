/** Máy chơi thử Giáp 3, dùng để đo độ khó và dò lỗi luật. */
import { gheCho, giaThat, laTheoId, lam, mocThang, nguyCo, vanMoi, viSaoKhong, dungDuocQuat, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
import { HANG_GHE, KHACH, hangCua } from "../lib/giap3/du-lieu.ts";

/**
 * "moi": người mới, chọn lá bừa, dừng khi nguy cơ quá 30%, mua món đầu tiên mua được.
 * "kha": chọn lá cho điểm cao nhất, cân được mất trước khi lật, để dành tiền có chừng mực.
 */
export type Kieu = "moi" | "kha";

function buocMay(v: Van, kieu: Kieu, rnd: () => number): HanhDong {
  switch (v.pha) {
    case "hoi": return { t: "vaoHoi" };
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const l = v.luot;
      if (l.mo.length) {
        const ds = l.mo.filter((id) => gheCho(v, laTheoId(v, id)) !== undefined);
        if (!ds.length) return { t: "quat" };
        if (kieu === "moi") return { t: "ngoi", la: ds[Math.floor(rnd() * ds.length)] };
        const quy = (id: number) => {
          const s = lam(v, { t: "ngoi", la: id }).van;
          const ghe = gheCho(v, laTheoId(v, id))!;
          const hang = HANG_GHE[hangCua(ghe)].filter((x) => l.ghe[x] !== undefined).length;
          const som = 1 - l.thuTu.length / 12;
          const so = laTheoId(v, id).so;
          const rieng = so === 10 ? 60 * som : so === 11 ? 50 * som : so === 4 ? 70 : so === 7 ? 50 * som : so === 1 ? 45 : so === 6 ? 25 : 0;
          return (s.luot.luc + 25 + rieng) * (s.luot.khi + 2) * (1 + hang * 0.09);
        };
        return { t: "ngoi", la: ds.sort((a, b) => quy(b) - quy(a))[0] };
      }
      if (!l.thuTu.length) return { t: "lat" };
      if (viSaoKhong(v, { t: "lat" })) return { t: "chot" };
      const p = nguyCo(v);
      const diem = l.luc * l.khi;
      const thieu = mocThang(v) - v.diem;
      if (kieu === "moi") return { t: p > (dungDuocQuat(v) ? 0.5 : 0.25) ? "chot" : "lat" };
      if (diem >= thieu) return { t: "chot" };
      if (v.conLuot === 1) return { t: "lat" };
      const pThat = dungDuocQuat(v) ? p * p * 0.8 : p;
      const sapKin = HANG_GHE.some((h) => h.filter((x) => l.ghe[x] !== undefined).length === 3);
      const tang = (1 + 30 / (l.luc + 1)) * (1 + 3 / (l.khi + 1)) * (sapKin ? 1.3 : 1.08);
      return { t: (1 - pThat) * tang + pThat * (l.giuNha ? 0.5 : 0) > 1 ? "lat" : "chot" };
    }
    case "cho": {
      const c = v.cho!;
      const mua: { h: HanhDong; diem: number }[] = [
        ...c.mon.map((m) => ({ h: { t: "mua", ma: m.ma } as HanhDong, diem: m.loai === "khach" ? 10 + (KHACH[m.id].hang === "hiem" ? 5 : KHACH[m.id].hang === "quy" ? 1 : 0) - (["co-tam", "ong-dia"].includes(m.id) ? 6 : 0) : 6 })),
        ...c.goi.map((g) => ({ h: { t: "muaGoi", ma: g.ma } as HanhDong, diem: g.id === "goi-moi" ? 1 : 5.5 })),
      ].filter((x) => !viSaoKhong(v, x.h));
      if (kieu === "moi") return mua.length ? mua[Math.floor(rnd() * mua.length)].h : { t: "roiCho" };
      mua.sort((a, b) => b.diem - a.diem);
      if (mua[0] && mua[0].diem > 2) return mua[0].h;
      return v.loc > 14 && c.doiHang < 3 ? { t: "doiHang" } : { t: "roiCho" };
    }
    case "goi": {
      const g = v.goi!;
      const dem = (so: number) => v.bo.filter((l) => l.so === so).length;
      if (g.co.length) return { t: "anCo", so: [...g.co].sort((a, b) => v.cap[b] - v.cap[a])[0] };
      if (g.laMoi.length) return kieu === "moi" ? { t: "themLa", la: g.laMoi[0].id } : { t: "boGoi" };
      if (g.id === "goi-tien") return { t: "tienLa", la: [...g.la].sort((a, b) => dem(laTheoId(v, b).so) - dem(laTheoId(v, a).so))[0] };
      const hoa = kieu === "moi" ? g.hoa[0] : [...g.hoa].sort((a, b) => "cuc dao sen lan huong-duong mai quynh gao".split(" ").indexOf(a) - "cuc dao sen lan huong-duong mai quynh gao".split(" ").indexOf(b))[0];
      return { t: "ganHoa", hoa, la: g.la.find((id) => !laTheoId(v, id).hoa) ?? g.la[0] };
    }
    default: throw new Error(v.pha);
  }
}

export function choiVan(hat: number, kieu: Kieu, xem?: (truoc: Van, h: HanhDong, sau: Van) => void): Van {
  let v = vanMoi(hat);
  let r = hat * 7919 + 13;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < 5000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buocMay(v, kieu, rnd);
    const s = lam(v, h);
    if (s.loi) throw new Error(`${h.t}: ${s.loi}`);
    xem?.(v, h, s.van);
    v = s.van;
  }
  return v;
}
