/**
 * Nhân vật ngồi trên chiếu của Giáp 5. Tên và tranh lấy của Giáp 4, tác dụng viết riêng.
 * Luật viết thẻ: `mota` là một câu ngắn, một điều kiện, một kết quả. `gon` là chữ in ngay dưới thẻ.
 */
import { DS_MAU, TEN_MAU, GIA_KHACH, hangCua, type Kieu, type LoaiHang, type Mau } from "./du-lieu.ts";
import { KHACH as KHACH_4, type Them } from "../giap4/khach.ts";
import type { Hang } from "../giap4/du-lieu.ts";
import type { HangAn, Khach as K, La, Van } from "./kieu.ts";

export type { Them };
export type KhachId = string;
type Tra = Them | undefined | false;

/** Những gì nhân vật nhìn thấy trong một lần ăn điểm. */
export type S = {
  v: Van;
  hang: HangAn[]; // các hàng ăn cùng lúc
  la: La; ghe: number; // con vừa đặt xuống
  soCon: number; // số con đang ngồi trên sân
  dem: (k: Kieu) => number; // số hàng trúng kiểu này
  loai: (l: LoaiHang) => number; // số hàng dọc, xéo, ngang
  mau: (l: La, m: Mau) => boolean; // lá này có tính là màu đó không
  cac: La[]; // các con ăn điểm, mỗi con một lần
};
export type Khach = {
  ten: string; hang: Hang; tam?: string; mota: string; gon: string;
  tich0?: number;
  dang?: (k: K, v: Van) => string;
  them?: { dat?: number; quat?: number; tay?: number };
  // Lúc tính điểm, không được đổi `tich`.
  con?: (l: La, s: S, k: K, ghe: number) => Tra; // từng con ăn điểm
  an?: (s: S, k: K) => Tra; // cả lần ăn
  lap?: (l: La, s: S) => number; // con này ăn thêm mấy lần
  // Các móc dưới đây được đổi `tich`, Lộc và bộ bài.
  sauAn?: (s: S, k: K) => void;
  quat?: (v: Van, k: K) => void;
  vaoHoi?: (v: Van, k: K, ngau: () => number) => void;
  quaHoi?: (v: Van, k: K, ngau: () => number) => void;
  thuong?: (v: Van, k: K) => number; // Lộc lúc qua hội
  roiCho?: (v: Van, k: K) => void;
  tieu?: (v: Van, k: K, loc: number) => void;
  co?: (v: Van, k: K) => void; // một kiểu hàng lên cấp
  tien?: (v: Van, k: K, n: number) => void; // tiễn n lá khỏi bộ
};

const so = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const cong = (k: K, n = 1) => void (k.tich = Math.round((k.tich + n) * 100) / 100);
const mau = (m: Mau, t: Them) => (l: La, s: S): Tra => s.mau(l, m) && t;
const con = (n: number, t: Them) => (l: La): Tra => l.so === n && t;
const moi = (n: number, t: Them): Tra => n > 0 && { l: t.l && t.l * n, k: t.k && t.k * n, loc: t.loc && t.loc * n };
const nuoiK = { tich0: 0, an: (_: S, k: K): Tra => ({ k: k.tich }), dang: (k: K) => `+${so(k.tich)} Khí` };
const nuoiL = { tich0: 0, an: (_: S, k: K): Tra => ({ l: k.tich }), dang: (k: K) => `+${so(k.tich)} Lực` };
const nuoiX = { tich0: 1, an: (_: S, k: K): Tra => ({ x: k.tich }), dang: (k: K) => `×${so(k.tich)} Khí` };
const soHoa = (v: Van) => v.bo.filter((l) => l.hoa).length;
const hoiLon = (v: Van) => v.thang % 3 === 2;

type Rieng = Omit<Khach, "ten" | "hang" | "tam"> & { hang: Hang };
const RIENG: Record<KhachId, Rieng> = {
  // ===== Thường: cộng thẳng, đọc là hiểu =====
  "chieu-coi": { hang: "thuong", mota: "+40 Lực.", gon: "+40 Lực", an: () => ({ l: 40 }) },
  "cu-do": { hang: "thuong", mota: "+4 Khí.", gon: "+4 Khí", an: () => ({ k: 4 }) },
  "ong-tao": { hang: "thuong", mota: "Mỗi con Đỏ: +2 Khí.", gon: "Đỏ +2 Khí", con: mau("hoa", { k: 2 }) },
  "tho-gom": { hang: "thuong", mota: "Mỗi con Nâu: +2 Khí.", gon: "Nâu +2 Khí", con: mau("tho", { k: 2 }) },
  "tho-ren": { hang: "thuong", mota: "Mỗi con Vàng: +2 Khí.", gon: "Vàng +2 Khí", con: mau("kim", { k: 2 }) },
  "mai-an-tiem": { hang: "thuong", mota: "Mỗi con Lục: +2 Khí.", gon: "Lục +2 Khí", con: mau("moc", { k: 2 }) },
  "lai-do": { hang: "thuong", mota: "Mỗi con Lam: +2 Khí.", gon: "Lam +2 Khí", con: mau("thuy", { k: 2 }) },
  "bat-am": { hang: "thuong", mota: "Mỗi hàng Cùng Màu: +6 Khí.", gon: "Cùng Màu +6 Khí", an: (s) => moi(s.dem("mau"), { k: 6 }) },
  "len-may": { hang: "thuong", mota: "Mỗi hàng Liền Nhau: +6 Khí.", gon: "Liền Nhau +6 Khí", an: (s) => moi(s.dem("lien"), { k: 6 }) },
  "dam-cuoi-chuot": { hang: "thuong", mota: "Mỗi hàng Cùng Con: +15 Khí.", gon: "Cùng Con +15 Khí", an: (s) => moi(s.dem("con"), { k: 15 }) },
  "kieng-ba-chan": { hang: "thuong", mota: "Mỗi hàng dọc: +7 Khí.", gon: "Dọc +7 Khí", an: (s) => moi(s.loai("doc"), { k: 7 }) },
  "danh-du": { hang: "thuong", mota: "Mỗi hàng xéo: +7 Khí.", gon: "Xéo +7 Khí", an: (s) => moi(s.loai("xeo"), { k: 7 }) },
  "thuyen-rong": { hang: "thuong", mota: "Mỗi hàng ngang: +12 Khí.", gon: "Ngang +12 Khí", an: (s) => moi(s.loai("ngang"), { k: 12 }) },
  "to-he": { hang: "thuong", mota: "Mỗi nhân vật trên chiếu: +2 Khí.", gon: "Mỗi người +2 Khí", an: (s) => ({ k: 2 * s.v.khach.length }) },
  "trang-quynh": { hang: "thuong", mota: "Sân có tối đa 4 con: +8 Khí.", gon: "Sân ≤ 4: +8 Khí", an: (s) => s.soCon <= 4 && { k: 8 } },
  "dot-kich": { hang: "thuong", mota: "Lần ăn đầu tiên của hội: +12 Khí.", gon: "Lần đầu +12 Khí", an: (s) => s.v.soLanAn === 0 && { k: 12 } },
  "thi-no": { hang: "thuong", mota: "Đã hết lượt quạt: +8 Khí.", gon: "Hết quạt +8 Khí", an: (s) => s.v.conQuat === 0 && { k: 8 } },
  "tien-tri": { hang: "thuong", mota: "Mỗi lượt quạt còn: +30 Lực.", gon: "Mỗi quạt +30 Lực", an: (s) => moi(s.v.conQuat, { l: 30 }) },
  "chi-pheo": { hang: "thuong", mota: "Có tối đa 4 Lộc: +8 Khí.", gon: "≤ 4 Lộc: +8 Khí", an: (s) => s.v.loc <= 4 && { k: 8 } },
  "phu-ong": { hang: "thuong", mota: "Mỗi Lộc đang có: +4 Lực.", gon: "Mỗi Lộc +4 Lực", an: (s) => moi(Math.max(0, s.v.loc), { l: 4 }) },
  "dau-co-nghiep": { hang: "thuong", mota: "Mỗi con Sửu: +60 Lực.", gon: "Sửu +60 Lực", con: con(2, { l: 60 }) },
  "chuot-vat": { hang: "thuong", mota: "Mỗi con Tí: +2 Lộc.", gon: "Tí +2 Lộc", con: con(1, { loc: 2 }) },
  "ong-dia": { hang: "thuong", mota: "Qua hội: +3 Lộc.", gon: "Qua hội +3 Lộc", thuong: () => 3 },
  "co-tam": { hang: "thuong", mota: "Qua hội: mỗi lượt quạt còn cho 2 Lộc.", gon: "Quạt dư +2 Lộc", thuong: (v) => 2 * v.conQuat },
  "tay-tran": { hang: "thuong", mota: "Thêm 2 lượt quạt.", gon: "+2 quạt", them: { quat: 2 } },
  "chu-cuoi": { hang: "thuong", mota: "Thêm 2 lượt đặt.", gon: "+2 lượt đặt", them: { dat: 2 } },
  "ba-ban-nuoc": { hang: "thuong", mota: "Đổi hàng lần đầu ở mỗi chợ: không mất tiền.", gon: "Đổi hàng 0 Lộc" },
  cam: { hang: "thuong", mota: "Mỗi lần quạt: +4 Khí đến hết hội.", gon: "Quạt: +4 Khí", ...nuoiK, quat: (_, k) => cong(k, 4), vaoHoi: (_, k) => void (k.tich = 0) },
  "tre-dang-nga": { hang: "thuong", mota: "Mỗi lần ăn: thêm +1 Khí, giữ mãi.", gon: "Lớn dần", ...nuoiK, sauAn: (_, k) => cong(k) },
  "banh-chung": { hang: "thuong", mota: "Mỗi hàng ngang ăn được: thêm +40 Lực, giữ mãi.", gon: "Lớn: hàng ngang", ...nuoiL, sauAn: (s, k) => cong(k, 40 * s.loai("ngang")) },
  but: {
    hang: "thuong", mota: "Qua hội: một lá trong bộ nở hoa Đào.", gon: "Nở hoa",
    quaHoi: (v, _, ngau) => {
      const ds = v.bo.filter((l) => !l.hoa);
      if (ds.length) ds[Math.floor(ngau() * ds.length)].hoa = "dao";
    },
  },

  // ===== Quý: đổi cách chơi =====
  "tho-nhuom": { hang: "quy", mota: "Đỏ với Nâu là một màu, Lục với Lam là một màu.", gon: "Đỏ = Nâu, Lục = Lam" },
  "cau-khi": { hang: "quy", mota: "Hàng Liền Nhau được nhảy cách 1 con.", gon: "Liền Nhau cách 1" },
  "khi-bat-chuoc": { hang: "quy", mota: "Thân thay được mọi con giáp.", gon: "Thân = mọi con" },
  "hoa-than": { hang: "quy", mota: "Thìn thay được mọi màu.", gon: "Thìn = mọi màu" },
  "loan-phuong": { hang: "quy", mota: "Ăn từ 2 hàng một lúc: ×2 Khí.", gon: "2 hàng ×2 Khí", an: (s) => s.hang.length >= 2 && { x: 2 } },
  "cong-chieng": { hang: "quy", mota: "Sân có từ 8 con: ×2,5 Khí.", gon: "Sân ≥ 8: ×2,5 Khí", an: (s) => s.soCon >= 8 && { x: 2.5 } },
  "trong-com": { hang: "quy", mota: "Lượt ngay trước cũng ăn: ×3 Khí.", gon: "Ăn liền tay ×3 Khí", an: (s) => s.v.vuaAn && { x: 3 } },
  "o-an-quan": { hang: "quy", mota: "Lần ăn thứ ba của hội: ×4 Khí.", gon: "Lần 3: ×4 Khí", an: (s) => s.v.soLanAn === 2 && { x: 4 }, dang: (_, v) => (v.pha === "choi" ? (v.soLanAn === 2 ? "Lần tới ×4 Khí" : v.soLanAn > 2 ? "đã qua" : `đã ăn ${v.soLanAn}`) : "") },
  "mua-lan": { hang: "quy", mota: "Trong 3 lượt đặt cuối: ×2,5 Khí.", gon: "3 lượt cuối ×2,5 Khí", an: (s) => s.v.conDat < 3 && { x: 2.5 } },
  "my-nuong": { hang: "quy", mota: "Ăn có cả Nâu và Lam: ×2 Khí.", gon: "Nâu và Lam ×2 Khí", an: (s) => s.cac.some((l) => s.mau(l, "tho") && s.cac.some((m) => m !== l && s.mau(m, "thuy"))) && { x: 2 } },
  "son-tinh": { hang: "quy", mota: "Mỗi con ngồi hàng trên cùng: +4 Khí.", gon: "Hàng trên +4 Khí", con: (_, __, ___, g) => hangCua(g) === 0 && { k: 4 } },
  "thuy-tinh": { hang: "quy", mota: "Mỗi con ngồi hàng dưới cùng: +4 Khí.", gon: "Hàng dưới +4 Khí", con: (_, __, ___, g) => hangCua(g) === 2 && { k: 4 } },
  "ong-ba-muoi": { hang: "quy", mota: "Mỗi con Dần: ×2 Khí.", gon: "Dần ×2 Khí", con: con(3, { x: 2 }) },
  "ran-lot-da": { hang: "quy", mota: "Tỵ ăn điểm thêm 2 lần.", gon: "Tỵ thêm 2 lần", lap: (l) => (l.so === 6 ? 2 : 0) },
  "den-keo-quan": { hang: "quy", mota: "Con vừa đặt ăn điểm thêm 2 lần.", gon: "Con vừa đặt ×3 lần", lap: (l, s) => (l === s.la ? 2 : 0) },
  "thien-loi": { hang: "quy", mota: "Mỗi con Vàng: ×1,25 Khí.", gon: "Vàng ×1,25 Khí", con: mau("kim", { x: 1.25 }) },
  "boi-kieu": {
    hang: "quy", mota: "Mỗi hội một màu. Mỗi con màu đó: ×1,25 Khí.", gon: "Màu hội ×1,25 Khí", tich0: 0,
    vaoHoi: (_, k, ngau) => void (k.tich = Math.floor(ngau() * DS_MAU.length)), con: (l, s, k) => s.mau(l, DS_MAU[k.tich]) && { x: 1.25 }, dang: (k, v) => (v.pha === "choi" ? `Màu ${TEN_MAU[DS_MAU[k.tich]]}` : ""),
  },
  "chuc-nu": { hang: "quy", mota: "Mỗi hàng Cùng Màu ăn được: thêm +2 Khí, giữ mãi.", gon: "Lớn: Cùng Màu", ...nuoiK, sauAn: (s, k) => cong(k, 2 * s.dem("mau")) },
  "dua-thuyen": { hang: "quy", mota: "Mỗi hàng Liền Nhau ăn được: thêm +2 Khí, giữ mãi.", gon: "Lớn: Liền Nhau", ...nuoiK, sauAn: (s, k) => cong(k, 2 * s.dem("lien")) },
  "nguu-lang": { hang: "quy", mota: "Mỗi lần ăn 2 hàng: thêm +6 Khí, giữ mãi.", gon: "Lớn: 2 hàng", ...nuoiK, sauAn: (s, k) => { if (s.hang.length >= 2) cong(k, 6); } },
  "bit-mat-bat-de": { hang: "quy", mota: "Mỗi con Mùi ăn điểm: thêm +4 Khí, giữ mãi.", gon: "Lớn: Mùi", ...nuoiK, sauAn: (s, k) => cong(k, 4 * s.cac.filter((l) => l.so === 8).length) },
  "my-chau": { hang: "quy", mota: "Con nào ăn điểm thì mạnh thêm +15 Lực, giữ mãi.", gon: "Con ăn +15 Lực", sauAn: (s) => s.cac.forEach((l) => (l.cong += 15)) },
  "trau-vang": { hang: "quy", mota: "Mỗi lần ăn 2 hàng: +3 Lộc.", gon: "2 hàng +3 Lộc", an: (s) => s.hang.length >= 2 && { loc: 3 } },
  "thach-sanh": { hang: "quy", mota: "Mỗi lần ăn 2 hàng: thêm 1 lượt đặt.", gon: "2 hàng +1 lượt", sauAn: (s) => { if (s.hang.length >= 2) s.v.conDat++; } },
  "trang-nguyen": { hang: "quy", mota: "Mỗi phần cỗ: thêm ×0,2 Khí, giữ mãi.", gon: "Lớn: cỗ", ...nuoiX, co: (_, k) => cong(k, 0.2) },
  "tieu-phu": { hang: "quy", mota: "Mỗi lá bỏ khỏi bộ: thêm +4 Khí, giữ mãi.", gon: "Lớn: lá bỏ", ...nuoiK, tien: (_, k, n) => cong(k, 4 * n) },
  "rua-vang": { hang: "quy", mota: "Qua hội: mỗi lượt đặt dư, thêm +1 Khí, giữ mãi.", gon: "Lớn: lượt dư", ...nuoiK, quaHoi: (v, k) => cong(k, v.conDat) },
  "tien-dung": { hang: "quy", mota: "Mỗi Lộc tiêu ở chợ: thêm +4 Lực, giữ mãi.", gon: "Lớn: tiền tiêu", ...nuoiL, tieu: (_, k, n) => cong(k, 4 * n) },
  "chu-dong-tu": { hang: "quy", mota: "Rời chợ mà không mua gì: thêm +8 Khí, giữ mãi.", gon: "Không mua +8 Khí", ...nuoiK, roiCho: (v, k) => { if (!v.cho!.daMua) cong(k, 8); } },
  "trong-thuy": {
    hang: "quy", mota: "Vào hội: đuổi người bên phải, thêm +15 Khí, giữ mãi.", gon: "Đuổi người +15 Khí", ...nuoiK,
    vaoHoi: (v, k) => { if (v.khach.splice(v.khach.indexOf(k) + 1, 1).length) cong(k, 15); },
  },
  "co-hang-hoa": { hang: "quy", mota: "Mỗi con mang hoa: +6 Khí.", gon: "Có hoa +6 Khí", con: (l) => !!l.hoa && { k: 6 } },
  "vuon-thuong-uyen": { hang: "quy", mota: "Mỗi lá hoa trong bộ: thêm ×0,1 Khí.", gon: "Lớn: hoa", an: (s) => ({ x: 1 + soHoa(s.v) / 10 }), dang: (_, v) => `×${so(1 + soHoa(v) / 10)} Khí` },
  "chi-hang": { hang: "quy", mota: "Ở hội lớn: ×2,5 Khí.", gon: "Hội lớn ×2,5 Khí", an: (s) => hoiLon(s.v) && { x: 2.5 } },
  "cay-da": { hang: "quy", mota: "Cầm thêm 1 lá.", gon: "+1 lá trên tay", them: { tay: 1 } },
  "le-loi": { hang: "quy", mota: "Hội lớn không còn trở ngại.", gon: "Bỏ trở ngại" },
  "coc-kien-troi": { hang: "quy", mota: "Đạt 60% mốc vẫn qua hội, rồi Cóc rời chiếu.", gon: "Cứu 1 lần" },

  // ===== Hiếm: bẻ luật =====
  "ngu-ho": { hang: "hiem", mota: "Ăn có hàng Cùng Màu: ×3 Khí.", gon: "Cùng Màu ×3 Khí", an: (s) => s.dem("mau") > 0 && { x: 3 } },
  "rong-thoi-ly": { hang: "hiem", mota: "Ăn có hàng Liền Nhau: ×3 Khí.", gon: "Liền Nhau ×3 Khí", an: (s) => s.dem("lien") > 0 && { x: 3 } },
  "no-than": { hang: "hiem", mota: "Ăn có hàng Cùng Con: ×5 Khí.", gon: "Cùng Con ×5 Khí", an: (s) => s.dem("con") > 0 && { x: 5 } },
  "xoay-can-khon": { hang: "hiem", mota: "Hàng dọc ăn điểm hai lần.", gon: "Dọc ăn 2 lần" },
  "rong-tien": { hang: "hiem", mota: "Hàng ngang ăn điểm hai lần.", gon: "Ngang ăn 2 lần" },
  "khong-lo": { hang: "hiem", mota: "Hàng ngang được phép lạc 1 con.", gon: "Ngang lạc 1 con" },
  "ly-thong": { hang: "hiem", mota: "Làm y như người bên phải.", gon: "Chép bên phải" },
  "thanh-giong": { hang: "hiem", mota: "Qua mỗi hội: thêm ×0,3 Khí.", gon: "Lớn mỗi hội", ...nuoiX, quaHoi: (_, k) => cong(k, 0.3) },
  "hung-vuong": { hang: "than", mota: "×4 Khí.", gon: "×4 Khí", an: () => ({ x: 4 }) },
  "tru-troi": { hang: "than", mota: "Ăn xong, cả hàng vẫn ngồi lại.", gon: "Không rời sân" },
};

export const KHACH: Record<KhachId, Khach> = Object.fromEntries(Object.entries(RIENG).map(([id, r]) => [id, { ten: KHACH_4[id].ten, tam: KHACH_4[id].tam, ...r }]));
export const DS_KHACH = Object.keys(KHACH);
export const giaKhach = (id: KhachId) => GIA_KHACH[KHACH[id].hang];
export const giaBanLai = (gia: number) => Math.max(1, Math.floor(gia / 2));

/**
 * Nhân vật mở dần qua các ván, theo thứ tự này. Người chưa chơi lần nào chỉ gặp SO_MO_SAN người đầu.
 * Xen kẽ người hiền và người lạ, để ván nào kết thúc cũng có người mới đáng chờ.
 */
export const THU_TU_MO: KhachId[] = [
  // Có sẵn từ ván đầu: đọc là hiểu, cùng vài người đổi luật cho biết mùi.
  "cu-do", "chieu-coi", "ong-tao", "tho-gom", "tho-ren", "mai-an-tiem", "lai-do", "bat-am", "len-may", "kieng-ba-chan", "danh-du", "thuyen-rong",
  "dot-kich", "thi-no", "tien-tri", "ong-dia", "tay-tran", "chu-cuoi", "tre-dang-nga", "to-he", "phu-ong",
  "tho-nhuom", "loan-phuong", "son-tinh", "thuy-tinh", "chuc-nu", "dua-thuyen", "mua-lan", "my-chau", "coc-kien-troi", "thanh-giong", "ngu-ho",
  // Mở dần.
  "cau-khi", "trong-com", "dam-cuoi-chuot", "ong-ba-muoi", "xoay-can-khon", "co-tam", "khi-bat-chuoc", "chi-pheo", "my-nuong", "rong-thoi-ly", "cam", "thach-sanh",
  "hoa-than", "dau-co-nghiep", "ran-lot-da", "ly-thong", "banh-chung", "co-hang-hoa", "nguu-lang", "trang-quynh", "cong-chieng", "no-than", "chuot-vat", "trang-nguyen",
  "boi-kieu", "but", "vuon-thuong-uyen", "khong-lo", "ba-ban-nuoc", "tieu-phu", "trau-vang", "o-an-quan", "cay-da", "rong-tien", "thien-loi", "bit-mat-bat-de",
  "den-keo-quan", "rua-vang", "trong-thuy", "hung-vuong", "tien-dung", "chi-hang", "chu-dong-tu", "le-loi", "tru-troi",
];
export const SO_MO_SAN = 32;
