/**
 * Nhân vật ngồi trên chiếu của Giáp 6. Tên và tranh lấy của Giáp 4, tác dụng viết riêng.
 * Luật viết thẻ: `mota` là một câu ngắn, một điều kiện, một kết quả. `gon` là chữ in ngay dưới thẻ.
 */
import { DS_MAU, TEN_MAU, GIA_KHACH, type Mau } from "./du-lieu.ts";
import { KHACH as KHACH_4, type Them } from "../giap4/khach.ts";
import type { Hang } from "../giap4/du-lieu.ts";
import type { Khach as K, La, Van } from "./kieu.ts";

export type { Them };
export type KhachId = string;
type Tra = Them | undefined | false;

/** Những gì nhân vật nhìn thấy lúc một đoàn về đích. */
export type S = {
  v: Van;
  doan: La[]; // con dẫn đầu đứng trước
  capMau: number; // số con cùng màu với con đi ngay trước
  mau: (l: La, m: Mau) => boolean; // lá này có tính là màu đó không
};
export type Khach = {
  ten: string; hang: Hang; tam?: string; mota: string; gon: string;
  tich0?: number;
  dang?: (k: K, v: Van) => string;
  them?: { dat?: number; quat?: number; tay?: number };
  // Lúc tính điểm, không được đổi `tich`.
  con?: (l: La, s: S, k: K, i: number) => Tra; // từng con ăn điểm, `i` là chỗ đứng trong đoàn, đếm từ 0
  an?: (s: S, k: K) => Tra; // cả đoàn
  lap?: (l: La, s: S, i: number) => number; // con này ăn thêm mấy lần
  // Các móc dưới đây được đổi `tich`, Lộc và bộ bài.
  sauAn?: (s: S, k: K) => void;
  quat?: (v: Van, k: K) => void;
  vaoHoi?: (v: Van, k: K, ngau: () => number) => void;
  quaHoi?: (v: Van, k: K, ngau: () => number) => void;
  thuong?: (v: Van, k: K) => number; // Lộc lúc qua hội
  roiCho?: (v: Van, k: K) => void;
  tieu?: (v: Van, k: K, loc: number) => void;
  co?: (v: Van, k: K) => void; // một con giáp được cúng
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

const dem = (s: S, n: number) => s.doan.filter((l) => l.so === n).length;
/** Con này là con kế tiếp ngay sau con đi trước, như Tí rồi Sửu. */
const sat = (s: S, i: number) => i > 0 && s.doan[i].so === s.doan[i - 1].so + 1;

type Rieng = Omit<Khach, "ten" | "hang" | "tam"> & { hang: Hang };
const RIENG: Record<KhachId, Rieng> = {
  // ===== Thường: cộng thẳng, đọc là hiểu =====
  "chieu-coi": { hang: "thuong", mota: "+60 Lực.", gon: "+60 Lực", an: () => ({ l: 60 }) },
  "cu-do": { hang: "thuong", mota: "+12 Khí.", gon: "+12 Khí", an: () => ({ k: 12 }) },
  "ong-tao": { hang: "thuong", mota: "Mỗi con Đỏ: +7 Khí.", gon: "Đỏ +7 Khí", con: mau("hoa", { k: 7 }) },
  "tho-gom": { hang: "thuong", mota: "Mỗi con Nâu: +7 Khí.", gon: "Nâu +7 Khí", con: mau("tho", { k: 7 }) },
  "tho-ren": { hang: "thuong", mota: "Mỗi con Vàng: +7 Khí.", gon: "Vàng +7 Khí", con: mau("kim", { k: 7 }) },
  "mai-an-tiem": { hang: "thuong", mota: "Mỗi con Lục: +7 Khí.", gon: "Lục +7 Khí", con: mau("moc", { k: 7 }) },
  "lai-do": { hang: "thuong", mota: "Mỗi con Lam: +7 Khí.", gon: "Lam +7 Khí", con: mau("thuy", { k: 7 }) },
  "bat-am": { hang: "thuong", mota: "Mỗi con cùng màu với con trước: +6 Khí.", gon: "Cùng màu +6 Khí", an: (s) => moi(s.capMau, { k: 6 }) },
  "len-may": { hang: "thuong", mota: "Mỗi con đi sát con trước, như Tí rồi Sửu: +5 Khí.", gon: "Đi sát +5 Khí", con: (_, s, __, i) => sat(s, i) && { k: 5 } },
  "thuyen-rong": { hang: "thuong", mota: "Đoàn từ 7 con: +30 Khí.", gon: "7 con: +30 Khí", an: (s) => s.doan.length >= 7 && { k: 30 } },
  "danh-du": { hang: "thuong", mota: "Đoàn tối đa 4 con: +25 Khí.", gon: "≤ 4 con: +25 Khí", an: (s) => s.doan.length <= 4 && { k: 25 } },
  "to-he": { hang: "thuong", mota: "Mỗi nhân vật trên chiếu: +5 Khí.", gon: "Mỗi người +5 Khí", an: (s) => ({ k: 5 * s.v.khach.length }) },
  "dot-kich": { hang: "thuong", mota: "Đoàn đầu tiên của hội: +25 Khí.", gon: "Đoàn đầu +25 Khí", an: (s) => s.v.soDoan === 0 && { k: 25 } },
  "thi-no": { hang: "thuong", mota: "Đã hết lượt quạt: +20 Khí.", gon: "Hết quạt +20 Khí", an: (s) => s.v.conQuat === 0 && { k: 20 } },
  "tien-tri": { hang: "thuong", mota: "Mỗi lượt quạt còn: +40 Lực.", gon: "Mỗi quạt +40 Lực", an: (s) => moi(s.v.conQuat, { l: 40 }) },
  "chi-pheo": { hang: "thuong", mota: "Có tối đa 4 Lộc: +20 Khí.", gon: "≤ 4 Lộc: +20 Khí", an: (s) => s.v.loc <= 4 && { k: 20 } },
  "phu-ong": { hang: "thuong", mota: "Mỗi Lộc đang có: +6 Lực.", gon: "Mỗi Lộc +6 Lực", an: (s) => moi(Math.max(0, s.v.loc), { l: 6 }) },
  "dau-co-nghiep": { hang: "thuong", mota: "Mỗi con Sửu: +120 Lực.", gon: "Sửu +120 Lực", con: con(2, { l: 120 }) },
  "ngua-sat": { hang: "thuong", mota: "Mỗi con Ngọ: +25 Khí.", gon: "Ngọ +25 Khí", con: con(7, { k: 25 }) },
  "ga-gay": { hang: "thuong", mota: "Mỗi con Dậu: +25 Khí.", gon: "Dậu +25 Khí", con: con(10, { k: 25 }) },
  "cho-da": { hang: "thuong", mota: "Mỗi con Tuất: +25 Khí.", gon: "Tuất +25 Khí", con: con(11, { k: 25 }) },
  "heo-dat": { hang: "thuong", mota: "Mỗi con Hợi qua sông: +3 Lộc.", gon: "Hợi +3 Lộc", con: con(12, { loc: 3 }) },
  "chuot-vat": { hang: "thuong", mota: "Mỗi con Tí qua sông: +3 Lộc.", gon: "Tí +3 Lộc", con: con(1, { loc: 3 }) },
  "ong-dia": { hang: "thuong", mota: "Qua hội: +3 Lộc.", gon: "Qua hội +3 Lộc", thuong: () => 3 },
  "co-tam": { hang: "thuong", mota: "Qua hội: mỗi lượt quạt còn cho 2 Lộc.", gon: "Quạt dư +2 Lộc", thuong: (v) => 2 * v.conQuat },
  "tay-tran": { hang: "thuong", mota: "Thêm 2 lượt quạt.", gon: "+2 quạt", them: { quat: 2 } },
  "chu-cuoi": { hang: "thuong", mota: "Thêm 2 lượt đi.", gon: "+2 lượt đi", them: { dat: 2 } },
  "ba-ban-nuoc": { hang: "thuong", mota: "Đổi hàng lần đầu ở mỗi chợ: không mất tiền.", gon: "Đổi hàng 0 Lộc" },
  cam: { hang: "thuong", mota: "Mỗi lần quạt: +8 Khí đến hết hội.", gon: "Quạt: +8 Khí", ...nuoiK, quat: (_, k) => cong(k, 8), vaoHoi: (_, k) => void (k.tich = 0) },
  "tre-dang-nga": { hang: "thuong", mota: "Mỗi đoàn về đích: thêm +3 Khí, giữ mãi.", gon: "Lớn dần", ...nuoiK, sauAn: (_, k) => cong(k, 3) },
  "banh-chung": { hang: "thuong", mota: "Mỗi đoàn từ 7 con: thêm +40 Lực, giữ mãi.", gon: "Lớn: đoàn dài", ...nuoiL, sauAn: (s, k) => { if (s.doan.length >= 7) cong(k, 40); } },
  but: {
    hang: "thuong", mota: "Qua hội: một lá trong bộ nở hoa Đào.", gon: "Nở hoa",
    quaHoi: (v, _, ngau) => {
      const ds = v.bo.filter((l) => !l.hoa);
      if (ds.length) ds[Math.floor(ngau() * ds.length)].hoa = "dao";
    },
  },

  // ===== Quý: đổi cách chơi =====
  "tho-nhuom": { hang: "quy", mota: "Đỏ với Nâu là một màu, Lục với Lam là một màu.", gon: "Đỏ = Nâu, Lục = Lam" },
  "cau-khi": { hang: "quy", mota: "Con sau được lùi 1 bậc, như Ngọ rồi Tỵ.", gon: "Lùi được 1 con" },
  "doi-dua": { hang: "quy", mota: "Hai con giống nhau đi liền nhau được.", gon: "Đi đôi được" },
  "khi-bat-chuoc": { hang: "quy", mota: "Thân đi sau con nào cũng được.", gon: "Thân đi đâu cũng được" },
  "loan-phuong": { hang: "quy", mota: "Từ 3 con cùng màu với con trước: ×2 Khí.", gon: "3 cùng màu ×2 Khí", an: (s) => s.capMau >= 3 && { x: 2 } },
  "cong-chieng": { hang: "quy", mota: "Đoàn từ 8 con: ×2 Khí.", gon: "8 con: ×2 Khí", an: (s) => s.doan.length >= 8 && { x: 2 } },
  "trang-quynh": { hang: "quy", mota: "Đoàn tối đa 4 con: ×3 Khí.", gon: "≤ 4 con: ×3 Khí", an: (s) => s.doan.length <= 4 && { x: 3 } },
  "trong-com": { hang: "quy", mota: "Đoàn thứ hai của hội: ×2,5 Khí.", gon: "Đoàn 2: ×2,5 Khí", an: (s) => s.v.soDoan === 1 && { x: 2.5 } },
  "o-an-quan": { hang: "quy", mota: "Đoàn thứ ba của hội: ×4 Khí.", gon: "Đoàn 3: ×4 Khí", an: (s) => s.v.soDoan === 2 && { x: 4 } },
  "mua-lan": { hang: "quy", mota: "Đoàn về đích lúc hết lượt đi: ×2 Khí.", gon: "Hết lượt ×2 Khí", an: (s) => s.v.conDat <= 0 && { x: 2 } },
  "my-nuong": { hang: "quy", mota: "Đoàn có đủ 5 màu: ×2 Khí.", gon: "Đủ 5 màu ×2 Khí", an: (s) => DS_MAU.every((m) => s.doan.some((l) => s.mau(l, m))) && { x: 2 } },
  "meo-treo-cau": { hang: "quy", mota: "Đoàn có cả Tí và Mão: ×2 Khí.", gon: "Tí và Mão ×2 Khí", an: (s) => dem(s, 1) > 0 && dem(s, 4) > 0 && { x: 2 } },
  "son-tinh": { hang: "quy", mota: "Mỗi con từ Tí tới Tỵ: +6 Khí.", gon: "Tí tới Tỵ +6 Khí", con: (l) => l.so <= 6 && { k: 6 } },
  "thuy-tinh": { hang: "quy", mota: "Mỗi con từ Ngọ tới Hợi: +6 Khí.", gon: "Ngọ tới Hợi +6 Khí", con: (l) => l.so > 6 && { k: 6 } },
  "ong-ba-muoi": { hang: "quy", mota: "Mỗi con Dần: ×2 Khí.", gon: "Dần ×2 Khí", con: con(3, { x: 2 }) },
  "ran-lot-da": { hang: "quy", mota: "Tỵ ăn điểm thêm 2 lần.", gon: "Tỵ thêm 2 lần", lap: (l) => (l.so === 6 ? 2 : 0) },
  "den-keo-quan": { hang: "quy", mota: "Con về cuối ăn điểm thêm 2 lần.", gon: "Con cuối thêm 2 lần", lap: (_, s, i) => (i === s.doan.length - 1 ? 2 : 0) },
  "thien-loi": { hang: "quy", mota: "Mỗi con Vàng: ×1,2 Khí.", gon: "Vàng ×1,2 Khí", con: mau("kim", { x: 1.2 }) },
  "boi-kieu": {
    hang: "quy", mota: "Mỗi hội một màu. Mỗi con màu đó: ×1,25 Khí.", gon: "Màu hội ×1,25 Khí", tich0: 0,
    vaoHoi: (_, k, ngau) => void (k.tich = Math.floor(ngau() * DS_MAU.length)), con: (l, s, k) => s.mau(l, DS_MAU[k.tich]) && { x: 1.25 }, dang: (k, v) => (v.pha === "choi" ? `Màu ${TEN_MAU[DS_MAU[k.tich]]}` : ""),
  },
  "chuc-nu": { hang: "quy", mota: "Mỗi con cùng màu với con trước: thêm +2 Khí, giữ mãi.", gon: "Lớn: cùng màu", ...nuoiK, sauAn: (s, k) => cong(k, 2 * s.capMau) },
  "dua-thuyen": { hang: "quy", mota: "Mỗi đoàn từ 7 con: thêm +8 Khí, giữ mãi.", gon: "Lớn: đoàn dài", ...nuoiK, sauAn: (s, k) => { if (s.doan.length >= 7) cong(k, 8); } },
  "nguu-lang": { hang: "quy", mota: "Mỗi con Sửu qua sông: thêm +8 Khí, giữ mãi.", gon: "Lớn: Sửu", ...nuoiK, sauAn: (s, k) => cong(k, 8 * dem(s, 2)) },
  "bit-mat-bat-de": { hang: "quy", mota: "Mỗi con Mùi qua sông: thêm +8 Khí, giữ mãi.", gon: "Lớn: Mùi", ...nuoiK, sauAn: (s, k) => cong(k, 8 * dem(s, 8)) },
  "my-chau": { hang: "quy", mota: "Con nào qua sông thì mạnh thêm +15 Lực, giữ mãi.", gon: "Con đi +15 Lực", sauAn: (s) => s.doan.forEach((l) => (l.cong += 15)) },
  "trau-vang": { hang: "quy", mota: "Mỗi đoàn từ 7 con: +4 Lộc.", gon: "7 con: +4 Lộc", an: (s) => s.doan.length >= 7 && { loc: 4 } },
  "thach-sanh": { hang: "quy", mota: "Mỗi đoàn từ 7 con: thêm 2 lượt đi.", gon: "7 con: +2 lượt", sauAn: (s) => { if (s.doan.length >= 7) s.v.conDat += 2; } },
  "trang-nguyen": { hang: "quy", mota: "Mỗi lần cúng một con giáp: thêm ×0,2 Khí, giữ mãi.", gon: "Lớn: cúng", ...nuoiX, co: (_, k) => cong(k, 0.2) },
  "tieu-phu": { hang: "quy", mota: "Mỗi lá bỏ khỏi bộ: thêm +7 Khí, giữ mãi.", gon: "Lớn: lá bỏ", ...nuoiK, tien: (_, k, n) => cong(k, 7 * n) },
  "rua-vang": { hang: "quy", mota: "Qua hội: mỗi lượt đi dư, thêm +2 Khí, giữ mãi.", gon: "Lớn: lượt dư", ...nuoiK, quaHoi: (v, k) => cong(k, 2 * v.conDat) },
  "tien-dung": { hang: "quy", mota: "Mỗi Lộc tiêu ở chợ: thêm +5 Lực, giữ mãi.", gon: "Lớn: tiền tiêu", ...nuoiL, tieu: (_, k, n) => cong(k, 5 * n) },
  "chu-dong-tu": { hang: "quy", mota: "Rời chợ mà không mua gì: thêm +15 Khí, giữ mãi.", gon: "Không mua +15 Khí", ...nuoiK, roiCho: (v, k) => { if (!v.cho!.daMua) cong(k, 15); } },
  "trong-thuy": {
    hang: "quy", mota: "Vào hội: đuổi người bên phải, thêm +30 Khí, giữ mãi.", gon: "Đuổi người +30 Khí", ...nuoiK,
    vaoHoi: (v, k) => { if (v.khach.splice(v.khach.indexOf(k) + 1, 1).length) cong(k, 30); },
  },
  "co-hang-hoa": { hang: "quy", mota: "Mỗi con mang hoa: +12 Khí.", gon: "Có hoa +12 Khí", con: (l) => !!l.hoa && { k: 12 } },
  "vuon-thuong-uyen": { hang: "quy", mota: "Mỗi lá hoa trong bộ: thêm ×0,1 Khí.", gon: "Lớn: hoa", an: (s) => ({ x: 1 + soHoa(s.v) / 10 }), dang: (_, v) => `×${so(1 + soHoa(v) / 10)} Khí` },
  "chi-hang": { hang: "quy", mota: "Ở hội lớn: ×2,5 Khí.", gon: "Hội lớn ×2,5 Khí", an: (s) => hoiLon(s.v) && { x: 2.5 } },
  "cay-da": { hang: "quy", mota: "Cầm thêm 1 lá.", gon: "+1 lá trên tay", them: { tay: 1 } },
  "le-loi": { hang: "quy", mota: "Hội lớn không còn trở ngại.", gon: "Bỏ trở ngại" },
  "coc-kien-troi": { hang: "quy", mota: "Đạt 60% mốc vẫn qua hội, rồi Cóc rời chiếu.", gon: "Cứu 1 lần" },

  // ===== Hiếm: bẻ luật =====
  "dam-cuoi-chuot": { hang: "hiem", mota: "Tí chui được vào sau bất cứ con nào.", gon: "Tí chui đâu cũng lọt" },
  "xoay-can-khon": { hang: "hiem", mota: "Sau Dậu, Tuất, Hợi được đi tiếp từ Tí, Sửu, Dần.", gon: "Đi hết vòng lại Tí" },
  "ngu-ho": { hang: "hiem", mota: "Dần dẫn đầu đoàn: ×3 Khí.", gon: "Dần dẫn đầu ×3 Khí", an: (s) => s.doan[0].so === 3 && { x: 3 } },
  "rong-thoi-ly": { hang: "hiem", mota: "Mỗi con Thìn: ×2 Khí.", gon: "Thìn ×2 Khí", con: con(5, { x: 2 }) },
  "thay-so": { hang: "hiem", mota: "Mỗi con đúng tuổi bạn: ×2 Khí.", gon: "Tuổi bạn ×2 Khí", con: (l, s) => l.so === s.v.tuoi && { x: 2 } },
  "no-than": { hang: "hiem", mota: "Đoàn từ 9 con: ×4 Khí.", gon: "9 con: ×4 Khí", an: (s) => s.doan.length >= 9 && { x: 4 } },
  "rong-tien": { hang: "hiem", mota: "Cả đoàn từ 3 con cùng một màu: ×8 Khí.", gon: "Một màu ×8 Khí", an: (s) => s.doan.length >= 3 && DS_MAU.some((m) => s.doan.every((l) => s.mau(l, m))) && { x: 8 } },
  "ly-thong": { hang: "hiem", mota: "Làm y như người bên phải.", gon: "Chép bên phải" },
  "thanh-giong": { hang: "hiem", mota: "Qua mỗi hội: thêm ×0,3 Khí.", gon: "Lớn mỗi hội", ...nuoiX, quaHoi: (_, k) => cong(k, 0.3) },
  "hung-vuong": { hang: "than", mota: "×4 Khí.", gon: "×4 Khí", an: () => ({ x: 4 }) },
  "tru-troi": { hang: "than", mota: "Con nào đi trước, đi sau cũng được.", gon: "Khỏi cần thứ tự" },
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
  "cu-do", "chieu-coi", "ong-tao", "tho-gom", "tho-ren", "mai-an-tiem", "lai-do", "bat-am", "len-may", "thuyen-rong", "danh-du", "ngua-sat",
  "dau-co-nghiep", "dot-kich", "thi-no", "tien-tri", "ong-dia", "tay-tran", "chu-cuoi", "tre-dang-nga", "to-he",
  "cau-khi", "meo-treo-cau", "son-tinh", "thuy-tinh", "cong-chieng", "dua-thuyen", "mua-lan", "my-chau", "coc-kien-troi", "thanh-giong", "ngu-ho",
  // Mở dần.
  "rong-thoi-ly", "khi-bat-chuoc", "ga-gay", "ong-ba-muoi", "trong-com", "phu-ong", "xoay-can-khon", "tho-nhuom", "cho-da", "loan-phuong", "ran-lot-da", "thay-so",
  "doi-dua", "heo-dat", "chuc-nu", "thach-sanh", "ly-thong", "cam", "trang-quynh", "den-keo-quan", "co-tam", "co-hang-hoa", "nguu-lang", "dam-cuoi-chuot",
  "chi-pheo", "my-nuong", "trau-vang", "no-than", "banh-chung", "boi-kieu", "but", "vuon-thuong-uyen", "rong-tien", "chuot-vat", "trang-nguyen", "bit-mat-bat-de",
  "tieu-phu", "thien-loi", "o-an-quan", "cay-da", "ba-ban-nuoc", "rua-vang", "hung-vuong", "trong-thuy", "tien-dung", "chi-hang", "chu-dong-tu", "le-loi", "tru-troi",
];
export const SO_MO_SAN = 32;
