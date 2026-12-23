/**
 * Nhân vật ngồi trên chiếu, lệ hội và tích xưa của Giáp 3. Tên, hạng, tranh lấy của Giáp 4, tác dụng viết riêng.
 * Mỗi dòng là dữ liệu kèm vài hàm nhỏ (móc) được gọi đúng lúc. Thêm nhân vật mới chỉ cần thêm một dòng.
 */
import { tenChi } from "../giap/du-lieu.ts";
import { GIA_HANG, type Hang } from "../giap4/du-lieu.ts";
import { KHACH as KHACH_4, TICH as TICH_4, type Them } from "../giap4/khach.ts";
import { DS_MAU, HANG_GHE, TEN_MAU, hangCua, type LoaiHang, type Mau } from "./du-lieu.ts";
import type { Khach as K, La, Van } from "./kieu.ts";

export type { Them };
export type KhachId = string;
type Tra = Them | undefined | false;

/** Những gì nhìn thấy khi một con vừa ngồi vào, hoặc lúc Chốt (khi đó `la`, `ghe` là con ngồi cuối). */
export type S = {
  v: Van; la: La; ghe: number; ngoi: La[]; // ngoi: các con đã ngồi, theo thứ tự
  thu: number; // con thứ mấy
  ke: number; // số con cùng màu ngồi sát bên
  hang: Record<LoaiHang, number>; soHang: number; // các hàng đang đủ con
  truoc?: La;
  dem: (m: Mau) => number;
  conGo: number; // số lần gỡ còn lại
  nhieuMau: number; // số con của màu đông nhất
  soMau: number;
};
export type Moc = {
  mota: string;
  ngoi?: (s: S, k: K) => Tra; // mỗi khi có con ngồi vào
  chot?: (s: S, k: K) => Tra; // lúc Chốt
};
export type Khach = Moc & {
  ten: string; hang: Hang; tam?: string;
  tich0?: number;
  dang?: (k: K, v: Van) => string;
  them?: { go?: number; luot?: number; cong?: number; goi?: number };
  hangNgang?: number; // hàng ngang nhân ngần này
  // Các móc dưới đây được đổi `tich`, Lộc và bộ bài.
  lon?: (s: S, k: K) => void; // ngay sau khi có con ngồi vào
  sauChot?: (s: S, k: K) => void;
  go?: (v: Van, k: K) => void; // mỗi lần gỡ một con
  vaoHoi?: (v: Van, k: K, ngau: () => number) => void;
  quaHoi?: (v: Van, k: K, ngau: () => number) => void;
  thuong?: (v: Van, k: K, conGo: number) => number; // Lộc lúc qua hội
  roiCho?: (v: Van, k: K) => void;
  tieu?: (v: Van, k: K, loc: number) => void;
  ban?: (v: Van, k: K) => void;
  co?: (v: Van, k: K) => void; // một con được lên cấp
  tien?: (v: Van, k: K, n: number) => void; // tiễn n lá khỏi bộ
};

const so = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const cong = (k: K, n = 1) => void (k.tich = Math.round((k.tich + n) * 100) / 100);
const mau = (m: Mau, t: Them) => (s: S): Tra => s.la.mau === m && t;
const con = (n: number, t: Them) => (s: S): Tra => s.la.so === n && t;
const nuoiK = { tich0: 0, chot: (_: S, k: K): Tra => ({ k: k.tich }), dang: (k: K) => `+${so(k.tich)} Khí` };
const nuoiL = { tich0: 0, chot: (_: S, k: K): Tra => ({ l: k.tich }), dang: (k: K) => `+${so(k.tich)} Lực` };
const nuoiX = { tich0: 1, chot: (_: S, k: K): Tra => ({ x: k.tich }), dang: (k: K) => `×${so(k.tich)} Khí` };
const hangDay = (s: S, h: number) => HANG_GHE[h].filter((x) => s.v.luot.ghe[x] !== undefined).length;
const coKhach = (v: Van, id: KhachId) => v.khach.some((k) => k.id === id);
export const lienNhau = (a: La | undefined, b: La, cach = 1) => {
  const d = a ? Math.abs(a.so - b.so) : 0;
  return d > 0 && Math.min(d, 12 - d) <= cach;
};
const noiDuoi = (s: S) => lienNhau(s.truoc, s.la, coKhach(s.v, "cau-khi") ? 2 : 1);
const nhieuLan = (n: number, x: number): Tra => n > 0 && { x: Math.round(x ** n * 100) / 100 };
const soHoa = (v: Van) => v.bo.filter((l) => l.hoa).length;

type Rieng = Omit<Khach, "ten" | "hang" | "tam"> & { hang?: Hang };
const RIENG: Record<KhachId, Rieng> = {
  // Màu áo
  "ong-tao": { mota: "Mỗi con Đỏ ngồi vào: +3 Khí.", ngoi: mau("hoa", { k: 3 }) },
  "tho-gom": { mota: "Mỗi con Nâu ngồi vào: +3 Khí.", ngoi: mau("tho", { k: 3 }) },
  "tho-ren": { mota: "Mỗi con Vàng ngồi vào: +3 Khí.", ngoi: mau("kim", { k: 3 }) },
  "mai-an-tiem": { mota: "Mỗi con Lục ngồi vào: +3 Khí.", ngoi: mau("moc", { k: 3 }) },
  "lai-do": { mota: "Mỗi con Lam ngồi vào: +3 Khí.", ngoi: mau("thuy", { k: 3 }) },
  "doi-dua": { mota: "Mỗi con cùng màu ngồi sát bên cho thêm +25 Lực.", ngoi: (s) => s.ke > 0 && { l: 25 * s.ke } },
  "chieu-coi": { mota: "Chốt khi có 4 con cùng màu: +100 Lực.", chot: (s) => s.nhieuMau >= 4 && { l: 100 } },
  "bat-am": { mota: "Chốt khi có 4 con cùng màu: +12 Khí.", chot: (s) => s.nhieuMau >= 4 && { k: 12 } },
  "ngu-ho": { mota: "Chốt khi có 5 con cùng màu: ×3 Khí.", chot: (s) => s.nhieuMau >= 5 && { x: 3 } },
  "mam-ngu-qua": { mota: "Chốt khi có đủ 5 màu: +15 Khí.", chot: (s) => s.soMau >= 5 && { k: 15 } },
  "my-nuong": { mota: "Chốt khi có từ 2 con Nâu và 2 con Lam: ×2 Khí.", chot: (s) => s.dem("tho") >= 2 && s.dem("thuy") >= 2 && { x: 2 } },
  "to-tom": { mota: "Chốt khi có từ 5 con mà không quá 2 màu: ×3 Khí.", chot: (s) => s.thu >= 5 && s.soMau <= 2 && { x: 3 } },
  "tho-nhuom": { mota: "Đỏ và Nâu coi như cùng màu khi ngồi cạnh nhau. Lục và Lam cũng vậy." },
  "loan-phuong": { mota: "Con ngồi vào có từ 2 con cùng màu sát bên: ×1,5 Khí.", ngoi: (s) => s.ke >= 2 && { x: 1.5 } },
  "chuc-nu": { mota: "Con ngồi vào có từ 2 con cùng màu sát bên: thẻ này thêm +2 Khí mãi mãi.", ...nuoiK, lon: (s, k) => { if (s.ke >= 2) cong(k, 2); } },
  "thien-loi": { mota: "Con Vàng ngồi vào cạnh con cùng màu: ×1,5 Khí.", ngoi: (s) => s.la.mau === "kim" && s.ke > 0 && { x: 1.5 } },
  "boi-kieu": {
    mota: "Mỗi hội ứng một màu. Mỗi con màu đó ngồi vào: ×1,25 Khí.", tich0: 0,
    vaoHoi: (_, k, ngau) => void (k.tich = Math.floor(ngau() * DS_MAU.length)), ngoi: (s, k) => s.la.mau === DS_MAU[k.tich] && { x: 1.25 }, dang: (k) => `Màu ${TEN_MAU[DS_MAU[k.tich]]}`,
  },

  // Từng con giáp
  "dam-cuoi-chuot": { mota: "Tí ngồi vào: +8 Khí.", ngoi: con(1, { k: 8 }) },
  "chuot-vat": { mota: "Tí ngồi vào: +2 Lộc.", ngoi: con(1, { loc: 2 }) },
  "dau-co-nghiep": { mota: "Sửu ngồi vào: +80 Lực.", ngoi: con(2, { l: 80 }) },
  "ong-ba-muoi": { mota: "Dần ngồi vào: ×1,75 Khí.", ngoi: con(3, { x: 1.75 }) },
  "meo-treo-cau": { mota: "Mão ngồi vào từ con thứ 5 trở đi: ×1,75 Khí.", ngoi: (s) => s.la.so === 4 && s.thu >= 5 && { x: 1.75 } },
  "rong-thoi-ly": { mota: "Thìn ngồi vào từ con thứ 6 trở đi: ×2 Khí.", ngoi: (s) => s.la.so === 5 && s.thu >= 6 && { x: 2 } },
  "hoa-than": { mota: "Thìn không bao giờ bị trùng: ghế Thìn có người thì ngồi ghế trống khác." },
  "ran-lot-da": { mota: "Tỵ trổ tài hai lần, nên lớn nhanh gấp đôi." },
  "ngua-sat": { mota: "Ngọ ngồi vào: +8 Khí.", ngoi: con(7, { k: 8 }) },
  "bit-mat-bat-de": { mota: "Mỗi lần Mùi ngồi vào: thẻ này thêm +2 Khí mãi mãi.", ...nuoiK, lon: (s, k) => { if (s.la.so === 8) cong(k, 2); } },
  "khi-bat-chuoc": { mota: "Thân bắt chước con trước hai lần." },
  "ga-gay": { mota: "Dậu là con đầu tiên của lượt: Chốt được +12 Khí.", chot: (s) => s.ngoi[0]?.so === 10 && { k: 12 } },
  "cho-da": { mota: "Tuất ngồi vào: +8 Khí.", ngoi: con(11, { k: 8 }) },
  "lon-am-duong": { mota: "Hợi ngồi vào: +20 Lực và +5 Khí.", ngoi: con(12, { l: 20, k: 5 }) },
  "len-may": { mota: "Con ngồi vào đứng liền trước hoặc liền sau con vừa ngồi trong mười hai con giáp: +4 Khí.", ngoi: (s) => noiDuoi(s) && { k: 4 } },
  "thuyen-rong": { mota: "Con ngồi vào đứng liền trước hoặc liền sau con vừa ngồi trong mười hai con giáp: +40 Lực.", ngoi: (s) => noiDuoi(s) && { l: 40 } },
  "dua-thuyen": { mota: "Con ngồi vào đứng liền trước hoặc liền sau con vừa ngồi trong mười hai con giáp: thẻ này thêm +1 Khí mãi mãi.", ...nuoiK, lon: (s, k) => { if (noiDuoi(s)) cong(k); } },
  "cau-khi": { mota: "Mọi thẻ cần hai con đứng liền nhau thì nhảy cách 1 con vẫn tính, ví dụ Tí rồi Dần. Bản thân cho +5 Khí.", chot: () => ({ k: 5 }) },

  // Chỗ ngồi
  "xoay-can-khon": { mota: "Chốt: mỗi hàng dọc đủ con cho ×1,5 Khí.", chot: (s) => nhieuLan(s.hang.doc, 1.5) },
  "kieng-ba-chan": { mota: "Chốt: mỗi hàng dọc đủ con cho +8 Khí.", chot: (s) => ({ k: 8 * s.hang.doc }) },
  "dinh-dong": { mota: "Chốt: mỗi hàng xéo đủ con cho +80 Lực.", chot: (s) => ({ l: 80 * s.hang.xeo }) },
  "rong-tien": { mota: "Hàng ngang đủ con thì nhân 5 thay vì 3.", hangNgang: 5 },
  "khong-lo": { mota: "Mỗi hàng ngang đủ con lúc Chốt: thẻ này thêm +5 Khí mãi mãi.", ...nuoiK, sauChot: (s, k) => cong(k, 5 * s.hang.ngang) },
  "banh-chung": { mota: "Mỗi hàng ngang đủ con lúc Chốt: thẻ này thêm +40 Lực mãi mãi.", ...nuoiL, sauChot: (s, k) => cong(k, 40 * s.hang.ngang) },
  "son-tinh": { mota: "Mỗi con đang ngồi hàng trên cùng: +30 Lực khi Chốt.", chot: (s) => ({ l: 30 * hangDay(s, 0) }) },
  "thuy-tinh": { mota: "Mỗi con đang ngồi hàng dưới cùng: +3 Khí khi Chốt.", chot: (s) => ({ k: 3 * hangDay(s, 2) }) },
  "nguu-lang": { mota: "Chốt khi hàng trên và hàng dưới đều có từ 2 con mà hàng giữa bỏ trống như sông Ngân: ×3 Khí.", chot: (s) => hangDay(s, 0) >= 2 && hangDay(s, 2) >= 2 && !hangDay(s, 1) && { x: 3 } },
  "tu-tru": { mota: "Chốt khi có người ngồi đủ 4 góc sân: ×3 Khí.", chot: (s) => [1, 4, 9, 12].every((x) => s.v.luot.ghe[x] !== undefined) && { x: 3 } },

  // Đông hay ít, sớm hay muộn
  "trang-quynh": { mota: "Chốt khi có từ 5 con trở xuống: ×2 Khí.", chot: (s) => s.thu <= 5 && { x: 2 } },
  "xien-bot": { mota: "Chốt khi có đúng 6 con: +120 Lực.", chot: (s) => s.thu === 6 && { l: 120 } },
  "cong-chieng": { mota: "Chốt khi có từ 3 hàng: ×2 Khí.", chot: (s) => s.soHang >= 3 && { x: 2 } },
  "o-an-quan": { mota: "Con thứ 5 ngồi vào: ×1,75 Khí.", ngoi: (s) => s.thu === 5 && { x: 1.75 } },
  "dot-kich": { mota: "Lượt đầu tiên của mỗi hội: +8 Khí.", chot: (s) => s.v.daLuot === 0 && { k: 8 } },
  "mua-lan": { mota: "Lượt cuối của hội: ×2 Khí.", chot: (s) => s.v.conLuot === 1 && { x: 2 } },
  "thach-sanh": { mota: "Thêm 1 lượt mỗi hội.", hang: "hiem", them: { luot: 1 } },
  "chu-cuoi": { mota: "Mỗi lượt gọi thêm được 1 con.", hang: "hiem", them: { goi: 1 } },
  "cay-da": { mota: "Cổng làng rộng thêm 1 chỗ: luôn có 4 con đứng chờ.", hang: "hiem", them: { cong: 1 } },
  "tien-tri": { mota: "Luôn thấy trước con sắp tới cổng.", hang: "quy" },

  // Gỡ con
  "tay-tran": { mota: "Mỗi lượt thêm 1 lần gỡ. +2 Khí.", them: { go: 1 }, chot: () => ({ k: 2 }) },
  "co-tam": { mota: "Qua hội, mỗi lần gỡ chưa dùng ở lượt cuối cho 1 Lộc.", thuong: (_, __, conGo) => conGo },
  cam: { mota: "Mỗi lần gỡ một con: thẻ này thêm +2 Khí. Sang hội mới thì về 0.", ...nuoiK, go: (_, k) => cong(k, 2), vaoHoi: (_, k) => void (k.tich = 0) },
  "thi-no": { mota: "Chốt khi đã hết lần gỡ: +9 Khí.", chot: (s) => s.conGo === 0 && { k: 9 } },

  // Tiền bạc
  "ong-dia": { mota: "Món đầu tiên mua trong mỗi phiên chợ giảm nửa giá." },
  "ba-ban-nuoc": { mota: "Lần đổi hàng đầu tiên trong mỗi phiên chợ không mất tiền." },
  "phu-ong": { mota: "Mỗi Lộc đang có: +4 Lực khi Chốt.", chot: (s) => ({ l: 4 * Math.max(0, s.v.loc) }) },
  "chi-pheo": { mota: "Trong túi không quá 4 Lộc: +10 Khí khi Chốt.", chot: (s) => s.v.loc <= 4 && { k: 10 } },
  "trau-vang": { mota: "Qua mỗi hội: +2 Lộc. Mỗi hội lớn vượt qua, số này tăng 1.", tich0: 2, thuong: (_, k) => k.tich, quaHoi: (v, k) => { if (v.thang % 3 === 2) cong(k); }, dang: (k) => `+${k.tich} Lộc` },
  "thang-bom": { mota: "Mỗi lần bán một nhân vật khác: thẻ này thêm +4 Khí mãi mãi.", ...nuoiK, ban: (_, k) => cong(k, 4) },
  "chu-dong-tu": { mota: "Rời phiên chợ mà không mua gì: thêm +7 Khí mãi mãi.", ...nuoiK, roiCho: (v, k) => { if (!v.cho!.daMua) cong(k, 7); } },
  "tien-dung": { mota: "Mỗi Lộc tiêu ở chợ: thêm +4 Lực mãi mãi.", ...nuoiL, tieu: (_, k, n) => cong(k, 4 * n) },
  "trong-thuy": {
    mota: "Mở hội thì đuổi nhân vật ngồi ngay bên phải, lấy gấp đôi giá bán của người đó làm Khí, giữ mãi.", ...nuoiK,
    vaoHoi: (v, k) => {
      const [bo] = v.khach.splice(v.khach.indexOf(k) + 1, 1);
      if (bo) cong(k, 2 * giaBanLai(bo.gia));
    },
  },

  // Lớn dần
  "thanh-giong": { mota: "Mỗi hội vượt qua, lớn thêm ×0,2 Khí.", ...nuoiX, hang: "hiem", quaHoi: (_, k) => cong(k, 0.2) },
  "rua-vang": { mota: "Qua hội, mỗi lượt còn dư làm thẻ này thêm +3 Khí mãi mãi.", ...nuoiK, quaHoi: (v, k) => cong(k, 3 * v.conLuot) },
  "trang-nguyen": { mota: "Mỗi lần đãi cỗ một con: thêm ×0,15 Khí mãi mãi.", ...nuoiX, co: (_, k) => cong(k, 0.15) },
  "tieu-phu": { mota: "Mỗi lá tiễn khỏi bộ bài: thêm +4 Khí mãi mãi.", ...nuoiK, tien: (_, k, n) => cong(k, 4 * n) },
  "tre-dang-nga": { mota: "Mỗi lần Chốt có từ 2 hàng: thẻ này thêm +2 Khí mãi mãi.", ...nuoiK, sauChot: (s, k) => { if (s.soHang >= 2) cong(k, 2); } },
  "my-chau": { mota: "Lá nào đã ngồi vào thì mạnh thêm +10 Lực đến hết ván, như rắc lông ngỗng.", lon: (s) => void (s.la.cong += 10) },
  "co-hang-hoa": { mota: "Mỗi lá mang hoa ngồi vào: +20 Lực và +4 Khí.", ngoi: (s) => !!s.la.hoa && { l: 20, k: 4 } },
  "vuon-thuong-uyen": { mota: "Mỗi lá mang hoa trong cả bộ bài: thêm ×0,1 Khí.", chot: (s) => ({ x: 1 + soHoa(s.v) / 10 }), dang: (_, v) => `×${so(1 + soHoa(v) / 10)} Khí` },
  but: {
    mota: "Qua hội, một con đang ngồi nở một bông hoa Đào.",
    quaHoi: (v, _, ngau) => {
      const ds = Object.values(v.luot.ghe).map((id) => v.bo.find((l) => l.id === id)!).filter((l) => !l.hoa);
      if (ds.length) ds[Math.floor(ngau() * ds.length)].hoa = "dao";
    },
  },
  "cu-do": { mota: "+4 Khí.", chot: () => ({ k: 4 }) },
  "to-he": { mota: "Mỗi nhân vật trên chiếu cho +2 Khí, kể cả thẻ này.", chot: (s) => ({ k: 2 * s.v.khach.length }) },

  // Đổi luật
  "coc-kien-troi": { mota: "Hết lượt mà đạt từ 60% mốc thì vẫn qua hội, sau đó Cóc rời chiếu." },
  "chi-hang": { mota: "Ở hội lớn: ×2 Khí.", chot: (s) => s.v.thang % 3 === 2 && { x: 2 } },
  "le-loi": { mota: "Trở ngại của hội lớn bị bỏ qua." },
  "ly-thong": { mota: "Cướp công: làm y như nhân vật ngồi ngay bên phải." },
  "hung-vuong": { mota: "×2 Khí. Mỗi hội lớn vượt qua, lớn thêm ×0,5.", ...nuoiX, tich0: 2, quaHoi: (v, k) => { if (v.thang % 3 === 2) cong(k, 0.5); } },
  "than-lua": { mota: "Mỗi con ngồi vào từ con thứ 4 trở đi: ×1,2 Khí.", ngoi: (s) => s.thu >= 4 && { x: 1.2 } },
};

export const KHACH: Record<KhachId, Khach> = Object.fromEntries(
  Object.entries(RIENG).map(([id, r]) => [id, { ten: KHACH_4[id].ten, tam: KHACH_4[id].tam, ...r, hang: r.hang ?? KHACH_4[id].hang }]),
);
export const DS_KHACH = Object.keys(KHACH);
export const TI_LE_HANG: Record<Hang, number> = { thuong: 58, quy: 30, hiem: 11, than: 1 };
export const giaKhach = (id: KhachId) => GIA_HANG[KHACH[id].hang] - 1;
export const giaBanLai = (gia: number) => Math.max(1, Math.floor(gia / 2));

// ---------- Tích xưa: đủ nhân vật của một truyện cùng ngồi chiếu thì Chốt được thưởng thêm ----------

export type TichId = keyof typeof TICH_4;
export const DS_TICH = (Object.keys(TICH_4) as TichId[]).filter((t) => TICH_4[t].can.every((id) => id in KHACH));
export const TICH = TICH_4;
export const tichCo = (ds: { id: KhachId }[]) => DS_TICH.filter((t) => TICH[t].can.every((id) => ds.some((k) => k.id === id)));
/** Người cùng tích với những nhân vật đang ngồi mà chưa có mặt. */
export const banCungTich = (ds: { id: KhachId }[]) =>
  new Set(DS_TICH.flatMap((t) => (TICH[t].can.some((id) => ds.some((k) => k.id === id)) ? TICH[t].can : [])));

// ---------- Lệ hội: mỗi tháng chọn 1 trong 3 điều để nhắm tới ----------

export type LeId = "ruoc-co" | "ao-dong" | "rong-ran" | "keo-co" | "dau-vat" | "dong-vui" | "bon-goc" | "danh-du";
/** `toi` là câu ngắn cho biết đang tới đâu, hiện ngay trên sân. */
export const LE: Record<LeId, Moc & { ten: string; toi?: (s: S) => string }> = {
  "ruoc-co": { ten: "Rước cờ ngũ sắc", mota: "Chốt khi có đủ 5 màu: ×2 Khí.", chot: (s) => s.soMau >= 5 && { x: 2 }, toi: (s) => `${s.soMau}/5 màu` },
  "ao-dong": { ten: "Hát quan họ", mota: "Chốt khi có 4 con cùng màu áo: ×2 Khí.", chot: (s) => s.nhieuMau >= 4 && { x: 2 }, toi: (s) => `${s.nhieuMau}/4 cùng màu` },
  "rong-ran": { ten: "Rồng rắn lên mây", mota: "Con ngồi vào đứng liền trước hoặc liền sau con vừa ngồi trong mười hai con giáp: +4 Khí.", ngoi: (s) => noiDuoi(s) && { k: 4 }, toi: (s) => (s.la ? `chờ ${tenChi(((s.la.so + 10) % 12) + 1)} hoặc ${tenChi((s.la.so % 12) + 1)}` : "") },
  "keo-co": { ten: "Kéo co", mota: "Chốt: mỗi hàng dọc đủ con cho ×1,5 Khí.", chot: (s) => nhieuLan(s.hang.doc, 1.5), toi: (s) => `${s.hang.doc} hàng dọc` },
  "dau-vat": { ten: "Đấu vật", mota: "Chốt khi có từ 5 con trở xuống: ×3 Khí.", chot: (s) => s.thu <= 5 && { x: 3 }, toi: (s) => `${s.thu}/5 con` },
  "dong-vui": { ten: "Đông như hội", mota: "Chốt khi có từ 3 hàng: ×2 Khí.", chot: (s) => s.soHang >= 3 && { x: 2 }, toi: (s) => `${s.soHang}/3 hàng` },
  "bon-goc": { ten: "Bốn góc sân đình", mota: "Chốt khi 4 ghế góc sân (Tí, Mão, Thân, Hợi) đều có người ngồi: ×2,5 Khí.", chot: (s) => gocDay(s) === 4 && { x: 2.5 }, toi: (s) => `${gocDay(s)}/4 góc` },
  "danh-du": { ten: "Đánh đu", mota: "Con ngồi vào khác hàng ngang với con vừa ngồi: +2 Khí.", ngoi: (s) => { const t = s.v.luot.thuTu.at(-2); return t !== undefined && hangCua(t) !== hangCua(s.ghe) && { k: 2 }; } },
};
const gocDay = (s: S) => [1, 4, 9, 12].filter((x) => s.v.luot.ghe[x] !== undefined).length;
export const DS_LE = Object.keys(LE) as LeId[];
