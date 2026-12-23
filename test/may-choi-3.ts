/** Máy chơi thử Giáp 3, dùng để đo độ khó và dò lỗi luật. Máy không nhìn trộm con sắp tới cổng. */
import { gheCho, giaThat, laTheoId, lam, mocThang, ngoiDuoc, nguyCo, nhinSan, soQuat, vanMoi, viSaoKhong, dungDuocQuat, dayGhe, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
import { HANG_GHE } from "../lib/giap3/du-lieu.ts";
import { KHACH, LE, banCungTich, type LeId } from "../lib/giap3/khach.ts";

/**
 * "bua": gọi bừa, dừng bừa, mua bừa. "moi": người mới, chọn con bừa nhưng biết nhìn cổng để dừng.
 * "kha": tính trước hai con đang thấy ngoài cổng, chọn lệ hội hợp chiếu, để dành tiền có chừng mực.
 */
export type Kieu = "bua" | "moi" | "kha";

const diemChot = (v: Van) => (v.luot.thuTu.length ? lam(v, { t: "chot" }).ket!.diem : 0);

/** Sân này đáng giá bao nhiêu: điểm nếu Chốt ngay, cộng tiềm năng của hàng sắp kín và lệ hội. */
function giaTri(v: Van): number {
  const l = v.luot;
  const dem = HANG_GHE.map((h) => h.filter((x) => l.ghe[x] !== undefined).length);
  const som = Math.max(0, 1 - l.thuTu.length / 9);
  const s = nhinSan(v);
  const huong: Partial<Record<LeId, number>> = { "ruoc-co": s.soMau / 5, "ao-dong": s.nhieuMau / 4, "bon-goc": [1, 4, 9, 12].filter((x) => l.ghe[x] !== undefined).length / 4, "dong-vui": 0.3 };
  let nhan = 1 + 0.12 * dem.filter((n) => n === 3).length + 0.05 * dem.filter((n) => n === 2).length;
  nhan *= 1 + 0.35 * (huong[v.le!] ?? 0) * (LE[v.le!].chot?.(s, { ma: 0, id: "", tich: 0, gia: 0 }) ? 0 : 1);
  return (diemChot(v) + 60) * nhan * (1 + som * (l.ga / 60 + (l.giuNha ? 0.05 : 0))) + 40 * l.meo + 60 * v.loc;
}

function chonCon(v: Van): number {
  const ds = ngoiDuoc(v);
  if (ds.length === 1) return ds[0];
  const quy = (id: number) => {
    const a = lam(v, { t: "ngoi", la: id });
    if (a.ket!.giua) a.van = a.ket!.giua;
    const kep = [giaTri(a.van)];
    for (const x of ds) {
      if (x === id || !a.van.luot.cong.includes(x) || gheCho(a.van, laTheoId(a.van, x)) === undefined) continue;
      const b = lam(a.van, { t: "ngoi", la: x }).van;
      if (b.pha === "choi" && b.luot.thuTu.length) kep.push(giaTri(b));
    }
    // Để dành Ngọ tới khi cổng đã có con trùng.
    const trung = v.luot.cong.length - ds.length;
    return (Math.max(...kep) + 0.4 * kep[0] - (laTheoId(v, id).so === 7 && !trung ? 0.25 * kep[0] : 0)) * (1 - nguyCo(v, id));
  };
  return ds.map((id) => [id, quy(id)] as const).sort((a, b) => b[1] - a[1])[0][0];
}

function buocMay(v: Van, kieu: Kieu, rnd: () => number): HanhDong {
  const boc = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  switch (v.pha) {
    case "hoi": {
      if (kieu !== "kha") return { t: "vaoHoi", le: boc(v.leBay) };
      const hang: LeId[] = ["dong-vui", "ao-dong", "ruoc-co", "danh-du", "dau-vat", "rong-ran", "bon-goc", "keo-co"];
      return { t: "vaoHoi", le: [...v.leBay].sort((a, b) => hang.indexOf(a) - hang.indexOf(b))[0] };
    }
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const l = v.luot;
      const duoc = ngoiDuoc(v);
      const trung = l.cong.filter((id) => !duoc.includes(id));
      if (!l.thuTu.length) return { t: "ngoi", la: kieu === "kha" ? chonCon(v) : boc(duoc) };
      if (dayGhe(v)) return { t: "chot" };
      if (kieu === "bua") return rnd() < 0.15 ? { t: "chot" } : duoc.length ? { t: "ngoi", la: boc(duoc) } : { t: "quat", la: boc(l.cong) };
      const diem = l.luc * l.khi;
      const thieu = mocThang(v) - v.diem;
      if ((kieu === "kha" ? diemChot(v) : diem) >= thieu) return { t: "chot" };
      if (!duoc.length) return v.conLuot > 1 && soQuat(v) === 1 && l.thuTu.length > 6 ? { t: "chot" } : { t: "quat", la: trung[0] };
      if (kieu === "moi") {
        const la = boc(duoc);
        return nguyCo(v, la) > 0.35 ? { t: "chot" } : { t: "ngoi", la };
      }
      const la = chonCon(v);
      const p = nguyCo(v, la);
      if (v.conLuot > 1 && p) {
        const sau = lam(v, { t: "ngoi", la });
        const duocThem = sau.ket!.giua ? lam({ ...sau.ket!.giua, pha: "choi" }, { t: "chot" }).ket!.diem : diemChot(sau.van);
        const nay = diemChot(v);
        if ((1 - p) * duocThem * 1.15 + (l.giuNha ? p * nay * 0.5 : 0) < nay) return { t: "chot" };
      }
      return { t: "ngoi", la };
    }
    case "cho": {
      const c = v.cho!;
      if (kieu !== "kha") {
        const mua: HanhDong[] = [...c.mon.map((m) => ({ t: "mua", ma: m.ma }) as HanhDong), ...c.goi.map((g) => ({ t: "muaGoi", ma: g.ma }) as HanhDong)].filter((h) => !viSaoKhong(v, h));
        return mua.length ? boc(mua) : { t: "roiCho" };
      }
      const ban = banCungTich(v.khach);
      const tien = ["co-tam", "ong-dia", "ba-ban-nuoc", "heo-dat"];
      const quy = (id: string) => ({ thuong: 8, quy: 11, hiem: 14, than: 20 })[KHACH[id].hang] + (ban.has(id) ? 4 : 0) - (tien.includes(id) ? 6 : 0);
      const mua = [
        ...c.mon.map((m) => ({ h: { t: "mua", ma: m.ma } as HanhDong, diem: m.loai === "khach" ? quy(m.id) : 6 })),
        ...c.goi.map((g) => ({ h: { t: "muaGoi", ma: g.ma } as HanhDong, diem: g.id === "goi-co" ? 6 : g.id === "goi-hoa" ? 5 : 1 })),
      ].filter((x) => !viSaoKhong(v, x.h)).sort((a, b) => b.diem - a.diem);
      // Chiếu đầy mà gặp người hơn hẳn thì đổi.
      const kem = [...v.khach].sort((a, b) => quy(a.id) - quy(b.id))[0];
      const xin = c.mon.find((m) => !m.ban && m.loai === "khach" && v.khach.length === 5 && quy(m.id) > quy(kem.id) + 2 && v.loc >= giaThat(v, m.gia));
      if (xin) return { t: "banKhach", ma: kem.ma };
      if (mua[0] && mua[0].diem > 2) return mua[0].h;
      return v.loc > 14 && c.doiHang < 3 ? { t: "doiHang" } : { t: "roiCho" };
    }
    case "goi": {
      const g = v.goi!;
      const chuaHoa = g.la.filter((id) => !laTheoId(v, id).hoa);
      if (g.co.length) return { t: "anCo", so: [...g.co].sort((a, b) => v.cap[b] - v.cap[a])[0] };
      if (g.laMoi.length) return { t: "themLa", la: g.laMoi[0].id };
      if (g.id === "goi-hoa") {
        const thich = "dao sen lan cuc huong-duong mai quynh gao".split(" ");
        return { t: "lamLa", hoa: kieu === "kha" ? [...g.hoa].sort((a, b) => thich.indexOf(a) - thich.indexOf(b))[0] : g.hoa[0], la: (chuaHoa.length ? chuaHoa : g.la).slice(0, 2) };
      }
      return { t: "lamLa", mau: g.mau[0], la: g.la.slice(0, 3) };
    }
    default: throw new Error(v.pha);
  }
}

export function choiVan(hat: number, kieu: Kieu, xem?: (truoc: Van, h: HanhDong, sau: Van) => void): Van {
  let v = vanMoi(hat);
  let r = hat * 7919 + 13;
  const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x80000000);
  for (let i = 0; i < 5000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buocMay(v, kieu, rnd);
    const s = lam(v, h);
    if (s.loi) throw new Error(`${h.t}: ${s.loi}`);
    xem?.(v, h, s.van);
    v = s.van;
  }
  return v;
}
