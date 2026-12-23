/** Máy chơi thử Giáp 2: xếp đoàn cao điểm nhất, đổi bài khi chưa đủ, mua đồ theo vài quy tắc đơn giản. */
import type { ChucNangId, HoaId } from "../lib/giap/du-lieu.ts";
import { SO } from "../lib/giap2/du-lieu.ts";
import { giaThat, laTheoId, lam, mocHienTai, moiDoan, vanMoi, viSaoKhong, xemDiem, type HanhDong, type Van } from "../lib/giap2/van-choi.ts";

function doanNhat(v: Van) {
  let hay = { la: [] as number[], diem: -1, dai: 0, noi: false };
  moiDoan(v, (la) => {
    const k = xemDiem(v, la);
    if (k.diem > hay.diem) hay = { la, diem: k.diem, dai: k.dai, noi: k.noi };
  });
  return hay;
}

const THICH: Record<ChucNangId, number> = {
  "rong-tien": 10, "thanh-giong": 10, "hoa-than": 8, "xoay-can-khon": 9, "ly-thong": 6, "dam-cuoi-chuot": 7, "tho-ren": 7, "ong-tao": 6, "son-tinh": 7,
  "mai-an-tiem": 7, "thach-sanh": 8, "tien-tri": 5, "tay-tran": 6, "dot-kich": 5, "thuy-tinh": 6, "chu-cuoi": 5, "coc-kien-troi": 5, "trang-quynh": 3, "co-tam": 2, "ong-dia": 2,
};
const HOA_THICH: HoaId[] = ["cuc", "lan", "phuong", "dao", "huong-duong", "sen", "quynh", "ban", "gao", "sung", "sim", "mai"];

export function buocMay(v: Van): HanhDong {
  const duoc = (h: HanhDong) => !viSaoKhong(v, h);
  switch (v.pha) {
    case "chonMan": return { t: "vaoMan" };
    case "tongKet": return { t: "nhanThuong" };
    case "choi": {
      const b = doanNhat(v);
      const can = mocHienTai(v) - v.diem;
      // Bỏ các lá không nằm trong đoàn tốt nhất, rút lá mới để nối dài hơn.
      const thua = v.tay.filter((id) => !b.la.includes(id) && !laTheoId(v, id).hoa).slice(0, SO.doiToiDa);
      if (v.conDoi > 0 && thua.length >= 2 && b.diem < can && (b.la.length < 5 || b.diem * v.conDanh < can)) return { t: "doi", la: thua };
      return { t: "danh", la: b.la };
    }
    case "goi": {
      const g = v.goi!;
      if (g.hoa.length) {
        const hoa = HOA_THICH.find((h) => g.hoa.includes(h))!;
        return { t: "ganHoa", hoa, la: g.la.find((id) => !laTheoId(v, id).hoa) ?? g.la[0] };
      }
      for (const m of g.mon) if (duoc({ t: "chonGoi", ma: m.ma })) return { t: "chonGoi", ma: m.ma };
      const l = [...g.laMoi].sort((a, b) => HOA_THICH.indexOf(a.hoa!) - HOA_THICH.indexOf(b.hoa!))[0];
      return l ? { t: "chonGoi", ma: l.id } : { t: "boGoi" };
    }
    case "cho": {
      const c = v.cho!;
      for (const m of c.mon) {
        if (m.loai !== "chucNang" || m.ban) continue;
        if (v.khach.length >= SO.choChieu) {
          const kem = [...v.khach].sort((a, b) => THICH[a.id] - THICH[b.id])[0];
          if (THICH[kem.id] + 1 < THICH[m.id] && v.loc >= giaThat(v, m.gia, "chucNang")) return { t: "banKhach", ma: kem.ma };
        } else if (THICH[m.id] >= 4 && duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      }
      if (v.loc >= 13 && duoc({ t: "muaNapAm" })) return { t: "muaNapAm" };
      for (const m of c.mon) if (m.loai === "nguHanh" && v.loc >= 5 && duoc({ t: "mua", ma: m.ma })) return { t: "mua", ma: m.ma };
      if (v.loc >= 7) for (const g of c.goi) {
        if (g.id === "goi-khach" && v.khach.length >= SO.choChieu) continue;
        if (duoc({ t: "muaGoi", ma: g.ma })) return { t: "muaGoi", ma: g.ma };
      }
      if (v.loc >= 15 && c.doiHang < 4) return { t: "doiHang" };
      return { t: "roiCho" };
    }
  }
  throw new Error("Ván đã xong");
}

export function choiHet(hat: number, xem?: (truoc: Van, h: HanhDong, sau: Van) => void): Van {
  let v = vanMoi(hat);
  for (let i = 0; i < 3000 && v.pha !== "thua" && v.pha !== "thang"; i++) {
    const h = buocMay(v);
    const r = lam(v, h);
    if (r.loi) throw new Error(`${h.t}: ${r.loi}`);
    xem?.(v, h, r.van);
    v = r.van;
  }
  return v;
}
