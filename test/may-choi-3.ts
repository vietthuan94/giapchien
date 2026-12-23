/** Máy chơi thử Giáp 3, dùng để đo độ khó và dò lỗi luật. Máy không nhìn trộm con sắp tới cổng. */
import { cachVao, conGo, conGoi, conQuat, giaThat, laTheoId, lam, mocThang, vaoDuoc, vanMoi, viSaoKhong, type HanhDong, type Van } from "../lib/giap3/van-choi.ts";
import { DUONG } from "../lib/giap3/du-lieu.ts";
import { KHACH, banCungTich, type LeId } from "../lib/giap3/khach.ts";

/**
 * "bua": gọi bừa, gỡ bừa, mua bừa. "moi": người mới, thấy hàng đủ ngay thì lấy, còn lại chọn bừa.
 * "kha": tính các hàng sắp đủ và màu áo, gỡ con thừa để tìm con còn thiếu, để dành tiền có chừng mực.
 */
export type Kieu = "bua" | "moi" | "kha";

const diemChot = (v: Van) => (v.luot.thuTu.length ? lam(v, { t: "chot" }).ket!.diem : 0);

/** Sân này đáng giá bao nhiêu: điểm nếu Chốt ngay, nhân với tiềm năng của các hàng sắp đủ. */
function giaTri(v: Van): number {
  const con = conGoi(v) + conGo(v);
  let hy = 0;
  for (const d of DUONG) {
    const la = d.ghe.filter((x) => v.luot.ghe[x] !== undefined).map((x) => laTheoId(v, v.luot.ghe[x]).mau);
    const thieu = d.ghe.length - la.length;
    if (!la.length || !thieu || thieu > con || d.ghe.some((x) => v.gheGay.includes(x))) continue;
    const motMau = new Set(la).size === 1 && la.length > 1;
    hy += (d.loai === "ngang" ? 1.3 : 1) * (motMau ? 1.9 : 1) * (thieu === 1 ? 0.3 : thieu === 2 ? 0.08 : 0.03) * Math.min(1, con / (3 * thieu));
  }
  return (diemChot(v) + 40) * (1 + hy * 1.6) + 40 * v.loc;
}

/** Cách đi tốt nhất trong các bước thấy được: gọi một con, hoặc gỡ một con rồi gọi. */
function nuocKha(v: Van, rnd: () => number): HanhDong {
  const goi = (x: Van): [HanhDong, number][] => vaoDuoc(x).map((la) => {
    const the = cachVao(x, laTheoId(x, la))!.the;
    return [{ t: "ngoi", la } as HanhDong, giaTri(lam(x, { t: "ngoi", la }).van) * (the ? 0.93 : 1)];
  });
  const nay = giaTri(v);
  const ds = goi(v);
  if (conGo(v) && !conGoi(v)) {
    for (const ghe of v.luot.thuTu) {
      const sau = lam(v, { t: "go", ghe }).van;
      const tot = Math.max(0, ...goi(sau).map((x) => x[1]));
      if (tot) ds.push([{ t: "go", ghe }, tot * 0.97]);
    }
  }
  // Quạt thì được gì: đoán bằng cách bốc thử mấy lần trong các lá chưa tới cổng.
  if (conQuat(v)) {
    const tranh = v.luot.cong.map((id) => laTheoId(v, id).so);
    let tong = 0;
    for (let i = 0; i < 6; i++) {
      const x = structuredClone(v);
      const con = x.luot.xap.filter((id) => !tranh.includes(laTheoId(x, id).so));
      x.luot.cong = [];
      while (x.luot.cong.length < tranh.length && con.length) {
        const [id] = con.splice(Math.floor(rnd() * con.length), 1);
        if (!x.luot.cong.some((y) => laTheoId(x, y).so === laTheoId(x, id).so)) x.luot.cong.push(id);
      }
      x.luot.xap = [...v.luot.cong, ...x.luot.xap.filter((id) => !x.luot.cong.includes(id))];
      tong += Math.max(nay * 0.8, ...goi(x).map((y) => y[1]));
    }
    ds.push([{ t: "quat" }, (tong / 6) * 0.95]);
  }
  const tot = ds.sort((a, b) => b[1] - a[1])[0];
  // Còn lượt gỡ mà không dùng thì cũng mất, nên chịu kém đi một chút để đổi cổng tìm con khác.
  if (!tot || (!conGoi(v) && tot[1] < nay * 0.8)) return { t: "chot" };
  return tot[0];
}

export function buocMay(v: Van, kieu: Kieu, rnd: () => number): HanhDong {
  const boc = <T>(a: T[]) => a[Math.floor(rnd() * a.length)];
  switch (v.pha) {
    case "hoi": {
      if (kieu !== "kha") return { t: "vaoHoi", le: boc(v.leBay) };
      const hang: LeId[] = ["dong-vui", "keo-co", "ruoc-co", "danh-du", "rong-ran", "ao-dong", "bon-goc", "dau-vat"];
      return { t: "vaoHoi", le: [...v.leBay].sort((a, b) => hang.indexOf(a) - hang.indexOf(b))[0] };
    }
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const l = v.luot;
      if (l.thuTu.length && diemChot(v) >= mocThang(v) - v.diem) return { t: "chot" };
      if (kieu === "kha") return nuocKha(v, rnd);
      const duoc = vaoDuoc(v);
      const trong = duoc.filter((la) => !cachVao(v, laTheoId(v, la))!.the);
      if (kieu === "bua" && conQuat(v) && rnd() < 0.2) return { t: "quat" };
      if (kieu === "moi") {
        if (!trong.length && conGoi(v) && conQuat(v)) return { t: "quat" };
        const du = trong.find((la) => lam(v, { t: "ngoi", la }).van.luot.hang > l.hang);
        if (du !== undefined) return { t: "ngoi", la: du };
      }
      if (trong.length) return { t: "ngoi", la: boc(trong) };
      if (!conGo(v)) return { t: "chot" };
      if (kieu === "bua") return duoc.length && rnd() < 0.5 ? { t: "ngoi", la: boc(duoc) } : { t: "go", ghe: boc(l.thuTu) };
      const thua = l.thuTu.filter((ghe) => lam(v, { t: "go", ghe }).van.luot.hang === l.hang);
      return thua.length ? { t: "go", ghe: boc(thua) } : { t: "chot" };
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
