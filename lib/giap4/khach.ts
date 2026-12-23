/**
 * Mọi thẻ khách và tích xưa của Giáp 4. Mỗi khách là một dòng dữ liệu kèm vài hàm nhỏ
 * (móc) được gọi đúng lúc. Thêm khách mới chỉ cần thêm một dòng vào KHACH.
 */
import { COMBO, GIA_HANG, HANH, NAP_AM, NHOM_NHI_HOP, NHOM_TAM_HOP, TEN_HANH, VAN, so, tenChi, type Combo, type Hang, type Hanh } from "./du-lieu.ts";
import type { KhachNgoi, La, Van } from "./kieu.ts";

/** Phần cộng thêm: l Lực, k Khí, x nhân Khí, loc Lộc. */
export type Them = { l?: number; k?: number; x?: number; loc?: number };

/** Những gì một khách nhìn thấy trong lúc chấm điểm. */
export type S = {
  v: Van;
  danh: La[]; // các lá đánh ra, theo thứ tự đã chọn
  an: La[]; // các lá được tính
  tay: La[]; // các lá còn giữ trên tay
  combo: Combo;
  chua: Set<Combo>; // mọi bộ có trong các lá đánh ra
  dem: boolean;
  dau: boolean; // lần đánh đầu tiên của màn
  cuoi: boolean; // lần đánh cuối của màn
  daDanh: boolean; // bộ này đã đánh trong màn rồi
  la: (l: La, h: Hanh) => boolean; // lá l có mang màu h không
  lan: (l: La) => number; // lá l được tính mấy lần
  xs: (p: number) => boolean; // thử vận may
  ngau: () => number;
};
/** Mã của khách, là khóa trong bảng KHACH. test/luat-4.test.ts kiểm mọi mã được nhắc tới đều có thật. */
export type KhachId = string;
type K = KhachNgoi;
type Tra = Them | undefined | false;

export type Khach = {
  ten: string;
  hang: Hang;
  mota: string;
  /** Tranh mượn tạm trong lúc chưa có tranh riêng ở public/tranh/giap-4. Không ghi thì đã có tranh riêng ở chuc-nang. */
  tam?: string;
  tich0?: number;
  dang?: (k: K, v: Van) => string;
  /** Đổi khung của ván khi ngồi trên chiếu. */
  them?: { tay?: number; danh?: number; doi?: number };
  // Lúc chấm điểm. Bốn móc này chép được, không được tự đổi `tich`.
  la?: (l: La, s: S, k: K) => Tra;
  lap?: (l: La, s: S, k: K) => number;
  tay?: (l: La, s: S, k: K) => Tra;
  cuoi?: (s: S, k: K) => Tra;
  // Lúc khác. Được đổi `tich`, Lộc, bộ bài.
  truoc?: (s: S, k: K) => void;
  sau?: (s: S, k: K) => void;
  vaoMan?: (v: Van, k: K) => void;
  doi?: (v: Van, k: K, la: La[]) => void;
  quaMan?: (v: Van, k: K, ngau: () => number) => void;
  thuong?: (v: Van, k: K) => number;
  roiCho?: (v: Van, k: K, daMua: boolean) => void;
  dung?: (v: Van, k: K, loai: "sach" | "phep") => void;
  ban?: (v: Van, k: K) => void;
  tieu?: (v: Van, k: K, loc: number) => void;
  /** Không bao giờ ra chợ, chỉ có khi khách khác biến thành. */
  an?: true;
};

const co = (c: Combo, t: Them) => (s: S): Tra => s.chua.has(c) && t;
const mau = (h: Hanh, t: Them) => (l: La, s: S): Tra => s.la(l, h) && t;
const con = (n: number, t: Them) => (l: La): Tra => l.so === n && t;
const du = (an: La[], nhom: number[][]) => nhom.some((n) => n.every((x) => an.some((l) => l.so === x)));
const ke = (nhom: number[][]) => nhom.map((n) => n.map(tenChi).join(" ")).join(", ");
/** Các nhóm Tam Hợp đã gom đủ 3 con trong màn, là số thứ tự trong NHOM_TAM_HOP. */
export const nhomDu = (gom: number[] = []): number[] => NHOM_TAM_HOP.flatMap((n, i) => (n.every((c) => gom.includes(c)) ? [i] : []));
const cong = (k: K, n = 1) => void (k.tich += n);
const dangK = (k: K) => `+${so(k.tich)} Khí`;
const dangL = (k: K) => `+${so(k.tich)} Lực`;
const dangX = (k: K) => `×${so(k.tich)} Khí`;
const T = COMBO;
const tru = (v: Van, k: K) => v.khach.filter((x) => x !== k);

/** Số chỗ trên chiếu. Khách mang chất Vía không chiếm chỗ. */
export const choChieu = (v: Van) => VAN.choChieu + (v.boBai === "chieu-rong" ? 1 : 0) + v.napAm.reduce((s, id) => s + (NAP_AM[id].tacDung === "chieu" ? NAP_AM[id].so : 0), 0);
export const choTrong = (v: Van) => Math.max(0, choChieu(v) - v.khach.filter((k) => k.chat !== "via").length);

export const KHACH: Record<KhachId, Khach> = {
  // ===== Thường: cộng thẳng =====
  "cu-do": { ten: "Cụ Đồ", hang: "thuong", tam: "nap-am/thien-thuong-hoa", mota: "+4 Khí.", cuoi: () => ({ k: 4 }) },
  "to-he": { ten: "Tò He", hang: "thuong", tam: "con/12", mota: "Mỗi khách trên chiếu cho +3 Khí, kể cả thẻ này.", cuoi: (s) => ({ k: 3 * s.v.khach.length }), dang: (_, v) => `+${3 * v.khach.length} Khí` },
  "chong-chong": { ten: "Chong Chóng", hang: "thuong", tam: "hoa/huong-duong", mota: "Mỗi lần đánh cho từ +0 đến +16 Khí, may rủi.", cuoi: (s) => ({ k: Math.floor(s.ngau() * 17) }) },
  "dam-cuoi-chuot": { ten: "Đám Cưới Chuột", hang: "thuong", mota: `Bài đánh ra có ${T.capDoi.ten}: +5 Khí.`, cuoi: co("capDoi", { k: 5 }) },
  "bap-benh": { ten: "Bập Bênh", hang: "thuong", tam: "nap-am/lo-bang-tho", mota: `Bài đánh ra có ${T.songDoi.ten}: +12 Khí.`, cuoi: co("songDoi", { k: 12 }) },
  "kieng-ba-chan": { ten: "Kiềng Ba Chân", hang: "thuong", tam: "nap-am/lu-trung-hoa", mota: `Bài đánh ra có ${T.boBa.ten}: +13 Khí.`, cuoi: co("boBa", { k: 13 }) },
  "len-may": { ten: "Lên Mây", hang: "thuong", tam: "con/6", mota: `Bài đánh ra có ${T.rongRan.ten}: +14 Khí.`, cuoi: co("rongRan", { k: 14 }) },
  "bat-am": { ten: "Phường Bát Âm", hang: "thuong", tam: "con/9", mota: `Bài đánh ra có ${T.dongHanh.ten}: +12 Khí.`, cuoi: co("dongHanh", { k: 12 }) },
  "doi-dua": { ten: "Đôi Đũa", hang: "thuong", tam: "nap-am/duong-lieu-moc", mota: `Bài đánh ra có ${T.capDoi.ten}: +30 Lực.`, cuoi: co("capDoi", { l: 30 }) },
  "dinh-dong": { ten: "Đỉnh Đồng", hang: "thuong", tam: "nap-am/sa-trung-kim", mota: `Bài đánh ra có ${T.boBa.ten}: +100 Lực.`, cuoi: co("boBa", { l: 100 }) },
  "thuyen-rong": { ten: "Thuyền Rồng", hang: "thuong", tam: "nap-am/truong-luu-thuy", mota: `Bài đánh ra có ${T.rongRan.ten}: +100 Lực.`, cuoi: co("rongRan", { l: 100 }) },
  "chieu-coi": { ten: "Chiếu Cói", hang: "thuong", tam: "nap-am/dai-lam-moc", mota: `Bài đánh ra có ${T.dongHanh.ten}: +90 Lực.`, cuoi: co("dongHanh", { l: 90 }) },
  // Năm nghề, năm màu
  "ong-tao": { ten: "Ông Táo", hang: "thuong", mota: "Mỗi lá Hỏa được tính: +3 Khí.", la: mau("hoa", { k: 3 }) },
  "tho-gom": { ten: "Thợ Gốm", hang: "thuong", tam: "nap-am/bich-thuong-tho", mota: "Mỗi lá Thổ được tính: +3 Khí.", la: mau("tho", { k: 3 }) },
  "tho-ren": { ten: "Thợ Rèn", hang: "thuong", mota: "Mỗi lá Kim được tính: +3 Khí.", la: mau("kim", { k: 3 }) },
  "lai-do": { ten: "Lái Đò", hang: "thuong", tam: "nap-am/dai-khe-thuy", mota: "Mỗi lá Thủy được tính: +3 Khí.", la: mau("thuy", { k: 3 }) },
  "mai-an-tiem": { ten: "Mai An Tiêm", hang: "thuong", mota: "Mỗi lá Mộc được tính: +3 Khí.", la: mau("moc", { k: 3 }) },
  // Con giáp
  "chuot-vat": { ten: "Chuột Sa Chĩnh Gạo", hang: "thuong", tam: "con/1", mota: "Mỗi lá Tí được tính: +2 Lộc.", la: con(1, { loc: 2 }) },
  "dau-co-nghiep": { ten: "Đầu Cơ Nghiệp", hang: "thuong", tam: "con/2", mota: "Mỗi lá Sửu được tính: +60 Lực.", la: con(2, { l: 60 }) },
  "lon-am-duong": { ten: "Lợn Âm Dương", hang: "thuong", tam: "con/12", mota: "Mỗi lá Hợi được tính: +20 Lực và +5 Khí.", la: con(12, { l: 20, k: 5 }) },
  "ngua-sat": { ten: "Ngựa Sắt", hang: "thuong", tam: "con/7", mota: "Mỗi lá Ngọ được tính: +8 Khí.", la: con(7, { k: 8 }) },
  "cho-da": { ten: "Chó Đá Canh Cổng", hang: "thuong", tam: "con/11", mota: "Mỗi lá Tuất còn giữ trên tay: +8 Khí.", tay: con(11, { k: 8 }) },
  "ga-gay": { ten: "Gà Gọi Mặt Trời", hang: "thuong", tam: "con/10", mota: "Lần đánh đầu tiên của màn, mỗi lá Dậu được tính: +15 Khí.", la: (l, s) => s.dau && l.so === 10 && { k: 15 } },
  // Cách đánh
  "chu-cuoi": { ten: "Chú Cuội", hang: "thuong", mota: `Đánh ra ${T.docHanh.ten}: +10 Khí.`, cuoi: (s) => s.combo === "docHanh" && { k: 10 } },
  "trang-quynh": { ten: "Trạng Quỳnh", hang: "thuong", mota: "Đánh không quá 3 lá: +8 Khí.", cuoi: (s) => s.danh.length <= 3 && { k: 8 } },
  "xien-bot": { ten: "Xiển Bột", hang: "thuong", tam: "nap-am/phuc-dang-hoa", mota: "Đánh đúng 2 lá: +60 Lực.", cuoi: (s) => s.danh.length === 2 && { l: 60 } },
  "dot-kich": { ten: "Đột Kích", hang: "thuong", mota: "Lần đánh đầu tiên của màn: +9 Khí.", cuoi: (s) => s.dau && { k: 9 } },
  "tien-tri": { ten: "Tiên Tri", hang: "thuong", mota: "Mỗi lần đổi còn lại: +30 Lực.", cuoi: (s) => ({ l: 30 * s.v.conDoi }), dang: (_, v) => `+${30 * v.conDoi} Lực` },
  "thi-no": { ten: "Thị Nở", hang: "thuong", tam: "hoa/phuong", mota: "Khi đã hết lần đổi: +11 Khí.", cuoi: (s) => s.v.conDoi === 0 && { k: 11 } },
  "chi-pheo": { ten: "Chí Phèo", hang: "thuong", tam: "nap-am/tich-lich-hoa", mota: "Trong túi không quá 4 Lộc: +10 Khí.", cuoi: (s) => s.v.loc <= 4 && { k: 10 } },
  "phu-ong": { ten: "Phú Ông", hang: "thuong", tam: "nap-am/sa-trung-kim", mota: "Mỗi Lộc đang có: +2 Lực.", cuoi: (s) => ({ l: 2 * s.v.loc }), dang: (_, v) => `+${2 * v.loc} Lực` },
  "bo-lua": { ten: "Bồ Lúa", hang: "thuong", tam: "nap-am/oc-thuong-tho", mota: "Mỗi lá còn trong chồng rút: +2 Lực.", cuoi: (s) => ({ l: 2 * s.v.rut.length }), dang: (_, v) => (v.pha === "choi" ? `+${2 * v.rut.length} Lực` : "") },
  "ganh-hang-rong": { ten: "Gánh Hàng Rong", hang: "thuong", tam: "con/8", mota: "Mỗi lá còn giữ trên tay: +2 Khí.", cuoi: (s) => ({ k: 2 * s.tay.length }) },
  "mam-ngu-qua": { ten: "Mâm Ngũ Quả", hang: "thuong", tam: "nap-am/thach-luu-moc", mota: "Các lá được tính có đủ 5 màu: +20 Khí.", cuoi: (s) => HANH.every((h) => s.an.some((l) => s.la(l, h))) && s.an.length >= 5 && { k: 20 } },
  "cay-neu": { ten: "Cây Nêu", hang: "thuong", tam: "nap-am/tung-bach-moc", mota: "Ở màn Đêm: +14 Khí.", cuoi: (s) => s.dem && { k: 14 } },
  "ca-chep": { ten: "Cá Chép", hang: "thuong", tam: "nap-am/gian-ha-thuy", tich0: 0, mota: "Mỗi lá Thủy được tính: +20 Lực. Đủ 15 lá thì hóa rồng.", la: mau("thuy", { l: 20 }), dang: (k) => `${k.tich}/15 lá`,
    sau: (s, k) => { k.tich += s.an.filter((l) => s.la(l, "thuy")).length; if (k.tich >= 15) { k.id = "ca-hoa-rong"; k.tich = 0; (s.v.tin ??= []).push("Cá Chép đã vượt Vũ Môn, hóa thành rồng!"); } } },
  "ong-to": { ten: "Ông Tơ", hang: "thuong", tam: "nap-am/thoa-xuyen-kim", mota: `Các lá được tính có đôi Nhị Hợp: +50 Lực và +6 Khí. Các đôi: ${ke(NHOM_NHI_HOP)}.`, cuoi: (s) => du(s.an, NHOM_NHI_HOP) && { l: 50, k: 6 } },
  "co-lau": { ten: "Cờ Lau Tập Trận", hang: "thuong", tam: "con/2", mota: "Lá đầu tiên được tính thêm 2 lần nữa.", lap: (l, s) => (s.an[0] === l ? 2 : 0) },
  // Nuôi dần
  "banh-chung": { ten: "Bánh Chưng", hang: "thuong", tam: "nap-am/thanh-dau-tho", tich0: 0, mota: "Mỗi lần đánh đúng 4 lá, thẻ này lớn thêm +10 Lực mãi mãi.", truoc: (s, k) => { if (s.danh.length === 4) cong(k, 10); }, cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "ke-chuyen": { ten: "Người Kể Chuyện", hang: "thuong", tam: "nap-am/phuc-dang-hoa", mota: "+1 Khí cho mỗi lần bạn đã đánh bộ này trong ván.", cuoi: (s) => ({ k: s.v.soLan[s.combo] ?? 0 }) },
  "tre-dang-nga": { ten: "Tre Đằng Ngà", hang: "thuong", tam: "nap-am/dai-lam-moc", tich0: 0, mota: "Mỗi lần đánh +1 Khí, mỗi lần đổi −1 Khí, giữ mãi.", truoc: (_, k) => cong(k), doi: (_, k) => void (k.tich = Math.max(0, k.tich - 1)), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "thay-cung": { ten: "Thầy Cúng", hang: "thuong", tam: "nap-am/bach-lap-kim", mota: "+2 Khí cho mỗi lá phép đã dùng trong ván.", cuoi: (s) => ({ k: 2 * s.v.dem.phep }), dang: (_, v) => `+${2 * v.dem.phep} Khí` },
  "thang-bom": { ten: "Thằng Bờm", hang: "thuong", tam: "con/8", tich0: 0, mota: "Mỗi lần bán một khách khác: thẻ này thêm +4 Khí mãi mãi.", ban: (_, k) => cong(k, 4), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  cam: { ten: "Cám", hang: "thuong", tam: "con/4", tich0: 0, mota: "Mỗi lá bị đổi bỏ: +1 Khí, hết màn thì về 0.", vaoMan: (_, k) => void (k.tich = 0), doi: (_, k, la) => cong(k, la.length), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  // Ăn dần cho hết
  "che-troi": { ten: "Chè Trôi Nước", hang: "thuong", tam: "nap-am/tuyen-trung-thuy", tich0: 120, mota: "Bắt đầu với +120 Lực, mỗi lần đánh vơi 6. Hết thì rời chiếu.", cuoi: (_, k) => ({ l: k.tich }), dang: dangL, sau: (_, k) => { if ((k.tich -= 6) <= 0) k.mat = true; } },
  "keo-keo": { ten: "Kẹo Kéo", hang: "thuong", tam: "hoa/sim", tich0: 20, mota: "Bắt đầu với +20 Khí, mỗi màn vơi 3. Hết thì rời chiếu.", cuoi: (_, k) => ({ k: k.tich }), dang: dangK, quaMan: (_, k) => { if ((k.tich -= 3) <= 0) k.mat = true; } },
  // Lộc và tiện ích
  "ong-dia": { ten: "Ông Địa", hang: "thuong", mota: "Qua mỗi màn: +4 Lộc.", thuong: () => 4 },
  "co-tam": { ten: "Cô Tấm", hang: "thuong", mota: "Qua màn, mỗi lần đổi chưa dùng cho +2 Lộc.", thuong: (v) => 2 * v.conDoi },
  "heo-dat": { ten: "Heo Đất", hang: "thuong", tam: "con/12", mota: "Qua mỗi màn, giá bán của thẻ này tăng 3 Lộc.", quaMan: (_, k) => void (k.gia += 6) },
  "trang-trinh": { ten: "Sấm Trạng Trình", hang: "thuong", tam: "nap-am/thien-ha-thuy", mota: "Mỗi màn báo trước một bộ. Đánh đúng bộ đó: +4 Lộc.", cuoi: (s) => s.combo === s.v.bao.combo && { loc: 4 }, dang: (_, v) => COMBO[v.bao.combo].ten },
  "ba-ban-nuoc": { ten: "Bà Bán Nước", hang: "thuong", tam: "nap-am/duong-lieu-moc", mota: "Lần đổi hàng đầu tiên trong mỗi phiên chợ không mất tiền." },
  "lai-buon": { ten: "Lái Buôn", hang: "thuong", tam: "con/7", mota: "+Khí bằng tổng giá bán của các khách khác.", cuoi: (s, k) => ({ k: tru(s.v, k).reduce((t, x) => t + giaBan(x.gia), 0) }), dang: (k, v) => `+${tru(v, k).reduce((t, x) => t + giaBan(x.gia), 0)} Khí` },
  "tay-tran": { ten: "Tẩy Trận", hang: "thuong", mota: "Thêm 1 lần đổi mỗi màn. +3 Khí.", them: { doi: 1 }, cuoi: () => ({ k: 3 }) },
  "cay-da": { ten: "Cây Đa Đầu Làng", hang: "thuong", tam: "nap-am/dai-lam-moc", mota: "Cầm thêm 1 lá trên tay.", them: { tay: 1 } },
  "lo-to": { ten: "Cô Lô Tô", hang: "thuong", tam: "hoa/dao", mota: "Mọi khả năng may rủi tăng gấp đôi." },

  // ===== Quý =====
  "son-tinh": { ten: "Sơn Tinh", hang: "quy", mota: "Mỗi lá Thổ được tính: +30 Lực và +3 Khí.", la: mau("tho", { l: 30, k: 3 }) },
  "thuy-tinh": { ten: "Thủy Tinh", hang: "quy", tich0: 0, mota: "Mỗi lá Thủy bị đổi bỏ làm thẻ này thêm +2 Khí mãi mãi.", doi: (_, k, la) => cong(k, 2 * la.filter((l) => l.hanh === "thuy").length), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "my-nuong": { ten: "Mỵ Nương", hang: "quy", tam: "nap-am/son-ha-hoa", mota: "Các lá được tính có cả Thổ và Thủy: ×2 Khí.", cuoi: (s) => s.an.some((l) => s.la(l, "tho") && s.an.some((m) => m !== l && s.la(m, "thuy"))) && { x: 2 } },
  "thach-sanh": { ten: "Thạch Sanh", hang: "quy", mota: "Mọi lá đánh ra đều được tính, kể cả lá thừa." },
  "dan-than": { ten: "Đàn Thần", hang: "quy", tam: "nap-am/phuc-dang-hoa", mota: "Đánh lại bộ đã đánh trong màn này: ×2,5 Khí.", cuoi: (s) => s.daDanh && { x: 2.5 } },
  "ba-nguyet": { ten: "Bà Nguyệt", hang: "quy", tam: "nap-am/thoa-xuyen-kim", mota: "Mỗi nhóm Tam Hợp đã gom đủ trong màn: thêm ×2 Khí nữa.", cuoi: (s) => ({ x: 2 ** nhomDu(s.v.gom).length }), dang: (_, v) => (v.pha === "choi" ? `×${2 ** nhomDu(v.gom).length} Khí` : "") },
  "thay-boi": { ten: "Thầy Bói Xem Voi", hang: "quy", tam: "nap-am/kim-bach-kim", mota: "Đánh ra 5 lá là 5 con khác nhau: ×2 Khí.", cuoi: (s) => new Set(s.danh.map((l) => l.so)).size === 5 && { x: 2 } },
  "chi-hang": { ten: "Chị Hằng", hang: "quy", tam: "hoa/quynh", mota: "Ở màn Đêm: ×2 Khí.", cuoi: (s) => s.dem && { x: 2 } },
  "mua-lan": { ten: "Múa Lân", hang: "quy", tam: "con/3", mota: "Lần đánh cuối của màn: ×3 Khí.", cuoi: (s) => s.cuoi && { x: 3 } },
  "trong-com": { ten: "Trống Cơm", hang: "quy", tam: "nap-am/lo-bang-tho", mota: "Lá còn giữ trên tay có tác dụng thêm 1 lần.", },
  "den-keo-quan": { ten: "Đèn Kéo Quân", hang: "quy", tam: "nap-am/phuc-dang-hoa", mota: "Lần đánh cuối của màn, mọi lá được tính thêm 1 lần nữa.", lap: (_, s) => (s.cuoi ? 1 : 0) },
  "dan-bau": { ten: "Đàn Bầu", hang: "quy", tam: "nap-am/duong-lieu-moc", mota: "Chỉ có 1 lá được tính thì lá đó được tính thêm 4 lần nữa.", lap: (_, s) => (s.an.length === 1 ? 4 : 0) },
  "chua-mot-cot": { ten: "Chùa Một Cột", hang: "quy", tam: "hoa/sen", mota: "Đánh đúng 1 lá: ×3 Khí.", cuoi: (s) => s.danh.length === 1 && { x: 3 } },
  "cong-chieng": { ten: "Cồng Chiêng", hang: "quy", tam: "nap-am/kiem-phong-kim", mota: "Có từ 5 lá được tính: ×1,75 Khí.", cuoi: (s) => s.an.length >= 5 && { x: 1.75 } },
  "o-an-quan": { ten: "Ô Ăn Quan", hang: "quy", tam: "nap-am/dai-trach-tho", tich0: 0, mota: "Cứ 5 lần đánh thì lần thứ năm được ×4 Khí.", truoc: (_, k) => void (k.tich = (k.tich % 5) + 1), cuoi: (_, k) => k.tich === 5 && { x: 4 }, dang: (k) => (k.tich === 4 ? "Lần tới ×4!" : `${k.tich % 5}/5 lần`) },
  "dieu-sao": { ten: "Diều Sáo", hang: "quy", tam: "nap-am/tung-bach-moc", tich0: 1, mota: "Đánh bộ khác lần ngay trước: thêm ×0,25 Khí. Đánh trùng thì rơi về ×1.", truoc: (s, k) => void (k.tich = s.v.comboTruoc === s.combo ? 1 : k.tich + 0.25), cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "to-tom": { ten: "Tổ Tôm", hang: "quy", tam: "nap-am/bach-lap-kim", mota: "Có từ 2 lá còn giữ trên tay và tất cả cùng một màu: ×3 Khí.", cuoi: (s) => s.tay.length >= 2 && HANH.some((h) => s.tay.every((l) => s.la(l, h))) && { x: 3 } },
  "boi-kieu": { ten: "Bói Kiều", hang: "quy", tam: "hoa/lan", mota: "Mỗi màn ứng một màu. Mỗi lá màu đó được tính: ×1,4 Khí.", la: (l, s) => s.la(l, s.v.bao.hanh) && { x: 1.4 }, dang: (_, v) => TEN_HANH[v.bao.hanh] },
  "thay-so": { ten: "Thầy Số Tử Vi", hang: "quy", tam: "nap-am/thien-ha-thuy", mota: "Mỗi màn ứng một con giáp. Mỗi lá con đó bị đổi bỏ: +4 Lộc.", doi: (v, _, la) => void (v.loc += 4 * la.filter((l) => l.so === v.bao.con).length), dang: (_, v) => tenChi(v.bao.con) },
  "tranh-dong-ho": { ten: "Tranh Đông Hồ", hang: "quy", tam: "con/10", mota: "Lá đầu tiên được tính: ×1,6 Khí.", la: (l, s) => s.an[0] === l && { x: 1.6 } },
  "co-hang-hoa": { ten: "Cô Hàng Hoa", hang: "quy", tam: "goi/goi-hoa", mota: "Mỗi lá mang hoa được tính: +20 Lực và +4 Khí.", la: (l) => !!l.hoa && { l: 20, k: 4 } },
  "vuon-thuong-uyen": { ten: "Vườn Thượng Uyển", hang: "quy", tam: "hoa/mai", mota: "Mỗi lá mang hoa trong cả bộ bài: thêm ×0,1 Khí.", cuoi: (s) => ({ x: 1 + s.v.bo.filter((l) => l.hoa).length / 10 }), dang: (_, v) => `×${so(1 + v.bo.filter((l) => l.hoa).length / 10)} Khí` },
  "thien-loi": { ten: "Thiên Lôi", hang: "quy", tam: "nap-am/tich-lich-hoa", mota: "Mỗi lá Kim được tính có 1 phần 2 khả năng cho ×1,5 Khí.", la: (l, s) => s.la(l, "kim") && s.xs(1 / 2) && { x: 1.5 } },
  "ran-lot-da": { ten: "Rắn Lột Da", hang: "quy", tam: "con/6", mota: "Mỗi lá Tỵ được tính thêm 2 lần nữa, mỗi lần +4 Khí.", lap: (l) => (l.so === 6 ? 2 : 0), la: con(6, { k: 4 }) },
  "khi-bat-chuoc": { ten: "Khỉ Bắt Chước", hang: "quy", tam: "con/9", mota: "Mỗi lá Thân đánh ra làm các lá con khác đứng sát bên được tính thêm 1 lần nữa.", lap: (l, s) => { const i = s.danh.indexOf(l); return l.so === 9 ? 0 : [s.danh[i - 1], s.danh[i + 1]].filter((x) => x?.so === 9).length; } },
  "bit-mat-bat-de": { ten: "Bịt Mắt Bắt Dê", hang: "quy", tam: "con/8", tich0: 0, mota: "Mỗi lá Mùi được tính làm thẻ này thêm +2 Khí mãi mãi.", truoc: (s, k) => cong(k, 2 * s.an.reduce((n, l) => n + (l.so === 8 ? s.lan(l) : 0), 0)), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "coc-kien-troi": { ten: "Cóc Kiện Trời", hang: "quy", mota: "Hết lượt mà đạt từ 50% mốc thì vẫn qua màn, sau đó Cóc rời chiếu." },
  but: { ten: "Ông Bụt", hang: "quy", tam: "nap-am/thach-luu-moc", mota: "Qua màn, một lá vừa được tính ở lần đánh cuối nở một hoa ngẫu nhiên." },
  "tho-nhuom": { ten: "Thợ Nhuộm", hang: "quy", tam: "hoa/sim", mota: "Hỏa và Thổ coi như cùng màu. Thủy và Mộc coi như cùng màu." },
  "cau-khi": { ten: "Cầu Khỉ", hang: "quy", tam: "nap-am/dai-khe-thuy", mota: `${T.rongRan.ten} được phép nhảy cách 1 con. Ví dụ Tí, Dần, Mão, Tỵ, Ngọ.` },
  "my-chau": { ten: "Mỵ Châu", hang: "quy", tam: "con/10", mota: "Mỗi lá được tính thêm +5 Lực mãi mãi, như rắc lông ngỗng.", truoc: (s) => s.an.forEach((l) => (l.cong += 5 * s.lan(l))) },
  "trong-thuy": { ten: "Trọng Thủy", hang: "quy", tam: "nap-am/kiem-phong-kim", tich0: 0, mota: "Vào màn, đuổi khách ngồi ngay bên phải và lấy gấp đôi giá bán của người đó làm Khí, giữ mãi.",
    vaoMan: (v, k) => { const p = v.khach[v.khach.indexOf(k) + 1]; if (!p || p.mat) return; p.mat = true; cong(k, 2 * giaBan(p.gia)); (v.tin ??= []).push(`Trọng Thủy đã đuổi ${KHACH[p.id].ten}.`); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "chu-dong-tu": { ten: "Chử Đồng Tử", hang: "quy", tam: "nap-am/dai-khe-thuy", tich0: 0, mota: "Rời phiên chợ mà không mua gì: thêm +8 Khí mãi mãi.", roiCho: (_, k, daMua) => { if (!daMua) cong(k, 8); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "tien-dung": { ten: "Tiên Dung", hang: "quy", tam: "nap-am/truong-luu-thuy", tich0: 0, mota: "Mỗi Lộc tiêu ở chợ: thêm +2 Lực mãi mãi.", tieu: (_, k, n) => cong(k, 2 * n), cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "nguu-lang": { ten: "Ngưu Lang", hang: "quy", tam: "con/2", tich0: 0, mota: `Mỗi lần đánh ra có ${T.songDoi.ten}: thêm +3 Khí mãi mãi.`, truoc: (s, k) => { if (s.chua.has("songDoi")) cong(k, 3); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "chuc-nu": { ten: "Chức Nữ", hang: "quy", tam: "nap-am/thien-ha-thuy", tich0: 0, mota: `Mỗi lần đánh ra có ${T.dongHanh.ten}: thêm +4 Khí mãi mãi.`, truoc: (s, k) => { if (s.chua.has("dongHanh")) cong(k, 4); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "dua-thuyen": { ten: "Đua Thuyền", hang: "quy", tam: "nap-am/truong-luu-thuy", tich0: 0, mota: `Mỗi lần đánh ra có ${T.rongRan.ten}: thêm +30 Lực mãi mãi.`, truoc: (s, k) => { if (s.chua.has("rongRan")) cong(k, 30); }, cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "khong-lo": { ten: "Khổng Lồ Đúc Chuông", hang: "quy", tam: "nap-am/sa-trung-kim", mota: "Mỗi lá Kim còn giữ trên tay: ×1,3 Khí.", tay: (l, s) => s.la(l, "kim") && { x: 1.3 } },
  "trau-vang": { ten: "Trâu Vàng Hồ Tây", hang: "quy", tam: "con/2", tich0: 2, mota: "Qua mỗi màn: +2 Lộc. Mỗi màn Đêm vượt qua, số này tăng 2.", thuong: (_, k) => k.tich, quaMan: (v, k) => { if (v.man === 2) cong(k, 2); }, dang: (k) => `+${k.tich} Lộc` },
  "rua-vang": { ten: "Rùa Vàng", hang: "quy", tam: "nap-am/binh-dia-moc", tich0: 0, mota: "Qua màn, mỗi lần đánh còn dư làm thẻ này thêm +3 Khí mãi mãi.", quaMan: (v, k) => cong(k, 3 * v.conDanh), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "trang-nguyen": { ten: "Trạng Nguyên", hang: "quy", tam: "nap-am/kim-bach-kim", tich0: 1, mota: "Mỗi cuốn sách đọc xong: thêm ×0,15 Khí mãi mãi.", dung: (_, k, loai) => { if (loai === "sach") cong(k, 0.15); }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "tieu-phu": { ten: "Tiều Phu", hang: "quy", tam: "nap-am/tung-bach-moc", mota: "Lần đổi đầu tiên của màn mà chỉ bỏ 1 lá: lá đó mất hẳn khỏi bộ bài, bạn được 3 Lộc.", doi: (v, _, la) => { if (v.daDoi === 1 && la.length === 1) { v.bo = v.bo.filter((l) => l !== la[0]); v.phe = v.phe.filter((id) => id !== la[0].id); v.loc += 3; } } },
  "thay-lang": { ten: "Thầy Lang", hang: "quy", tam: "hoa/cuc", mota: "Bộ bài cứ ít hơn 60 một lá: thêm +2 Khí.", cuoi: (s) => ({ k: 2 * Math.max(0, 60 - s.v.bo.length) }), dang: (_, v) => `+${2 * Math.max(0, 60 - v.bo.length)} Khí` },
  "he-cheo": { ten: "Hề Chèo", hang: "quy", tam: "con/9", mota: "Mỗi chỗ trống trên chiếu: thêm ×0,75 Khí.", cuoi: (s) => ({ x: 1 + 0.75 * choTrong(s.v) }), dang: (_, v) => `×${so(1 + 0.75 * choTrong(v))} Khí` },
  "keo-co": { ten: "Kéo Co", hang: "quy", tam: "con/2", mota: "Thêm 1 lần đánh mỗi màn.", them: { danh: 1 } },
  "danh-du": { ten: "Đánh Đu", hang: "quy", tam: "hoa/dao", mota: "Cầm thêm 2 lá trên tay, bớt 1 lần đổi mỗi màn.", them: { tay: 2, doi: -1 } },
  "pho-ganh": { ten: "Phở Gánh", hang: "quy", tam: "nap-am/lu-trung-hoa", tich0: 2.5, mota: "Bắt đầu với ×2,5 Khí, mỗi lá bị đổi bỏ làm vơi 0,03. Về ×1 thì rời chiếu.", doi: (_, k, la) => { if ((k.tich -= 0.03 * la.length) <= 1) k.mat = true; }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "ruou-can": { ten: "Rượu Cần", hang: "quy", tam: "nap-am/thanh-dau-tho", tich0: 10, mota: "Trong 10 lần đánh tới, mọi lá được tính thêm 1 lần nữa. Hết thì rời chiếu.", lap: () => 1, sau: (_, k) => { if (--k.tich <= 0) k.mat = true; }, dang: (k) => `còn ${k.tich} lần` },
  "mua-roi-nuoc": { ten: "Múa Rối Nước", hang: "quy", tam: "nap-am/tuyen-trung-thuy", mota: "Mỗi lá Thủy còn giữ trên tay: +20 Lực và +4 Khí.", tay: (l, s) => s.la(l, "thuy") && { l: 20, k: 4 } },
  "ba-cho-vay": { ten: "Bà Hàng Xén", hang: "quy", tam: "nap-am/thoa-xuyen-kim", mota: "Tiền lãi mỗi màn tính gấp đôi." },
  "co-moi": { ten: "Cò Mồi", hang: "quy", tam: "nap-am/lo-bang-tho", tich0: 0, mota: "Mỗi lần đổi hàng trong chợ: thêm +2 Khí mãi mãi.", cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "ho-tro": { ten: "Ông Đầu Rau", hang: "quy", tam: "nap-am/son-dau-hoa", mota: "Mỗi lá Hỏa còn giữ trên tay: +5 Khí. Không còn lá Hỏa nào: +40 Lực.", tay: (l, s) => s.la(l, "hoa") && { k: 5 }, cuoi: (s) => !s.tay.some((l) => s.la(l, "hoa")) && { l: 40 } },

  // ===== Hiếm =====
  "loan-phuong": { ten: "Loan Phượng", hang: "hiem", tam: "nap-am/thien-ha-thuy", mota: `Bài đánh ra có ${T.capDoi.ten}: ×2 Khí.`, cuoi: co("capDoi", { x: 2 }) },
  "no-than": { ten: "Nỏ Thần", hang: "hiem", tam: "nap-am/kiem-phong-kim", mota: `Bài đánh ra có ${T.boBa.ten}: ×3 Khí.`, cuoi: co("boBa", { x: 3 }) },
  "tu-tru": { ten: "Tứ Trụ", hang: "hiem", tam: "nap-am/oc-thuong-tho", mota: `Bài đánh ra có ${T.tuQuy.ten}: ×4 Khí.`, cuoi: co("tuQuy", { x: 4 }) },
  "rong-thoi-ly": { ten: "Rồng Thời Lý", hang: "hiem", tam: "con/5", mota: `Bài đánh ra có ${T.rongRan.ten}: ×3 Khí.`, cuoi: co("rongRan", { x: 3 }) },
  "ngu-ho": { ten: "Ngũ Hổ", hang: "hiem", tam: "con/3", mota: `Bài đánh ra có ${T.dongHanh.ten}: ×2,5 Khí.`, cuoi: co("dongHanh", { x: 2.5 }) },
  "rong-tien": { ten: "Con Rồng Cháu Tiên", hang: "hiem", mota: "Mỗi lá Thìn được tính: ×2 Khí.", la: con(5, { x: 2 }) },
  "ong-ba-muoi": { ten: "Ông Ba Mươi", hang: "hiem", tam: "con/3", mota: "Mỗi lá Dần được tính: ×1,6 Khí.", la: con(3, { x: 1.6 }) },
  "meo-treo-cau": { ten: "Con Mèo Trèo Cây Cau", hang: "hiem", tam: "con/4", mota: "Mỗi lá Mão còn giữ trên tay: ×1,6 Khí.", tay: con(4, { x: 1.6 }) },
  "ly-thong": { ten: "Lý Thông", hang: "hiem", mota: "Cướp công: chép tác dụng của khách ngồi ngay bên phải." },
  "hoa-than": { ten: "Hóa Thân", hang: "hiem", mota: "Chép tác dụng của khách ngồi đầu chiếu." },
  "xoay-can-khon": { ten: "Xoay Càn Khôn", hang: "hiem", mota: `${T.dongHanh.ten} và ${T.rongRan.ten} chỉ cần 4 lá.` },
  "le-loi": { ten: "Gươm Thuận Thiên", hang: "hiem", tam: "nap-am/kiem-phong-kim", mota: "Luật của người gác đêm bị bỏ qua." },
  "thanh-giong": { ten: "Thánh Gióng", hang: "hiem", tich0: 1, mota: "Mỗi màn vượt qua, lớn thêm ×0,2 Khí.", quaMan: (_, k) => cong(k, 0.2), cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "lac-long-quan": { ten: "Lạc Long Quân", hang: "hiem", tam: "con/5", mota: "Mỗi lá Thủy được tính: ×1,25 Khí.", la: mau("thuy", { x: 1.25 }) },
  "au-co": { ten: "Âu Cơ", hang: "hiem", tam: "hoa/ban", mota: "Mỗi lá Mộc được tính: ×1,25 Khí.", la: mau("moc", { x: 1.25 }) },
  "vinh-quy": { ten: "Vinh Quy Bái Tổ", hang: "hiem", tam: "con/7", mota: "Mỗi khách hạng Quý trên chiếu: ×1,5 Khí.", cuoi: (s) => { const n = s.v.khach.filter((k) => KHACH[k.id].hang === "quy").length; return n > 0 && { x: 1.5 ** n }; }, dang: (_, v) => `×${so(1.5 ** v.khach.filter((k) => KHACH[k.id].hang === "quy").length)} Khí` },
  "khuon-go": { ten: "Khuôn Gỗ Đông Hồ", hang: "hiem", tam: "con/12", mota: "Lần đánh đầu tiên của màn mà chỉ có 1 lá: chép thêm một lá y hệt vào bộ bài.", sau: (s) => { if (s.dau && s.danh.length === 1) { const { id: _, up: _u, ...goc } = s.danh[0]; const id = s.v.maKe++; s.v.bo.push({ ...goc, id }); s.v.tay.push(id); (s.v.tin ??= []).push("Khuôn Gỗ in thêm một lá."); } } },
  "ca-hoa-rong": { ten: "Cá Chép Hóa Rồng", hang: "hiem", tam: "con/5", an: true, mota: "×3 Khí.", cuoi: () => ({ x: 3 }) },

  // ===== Thần =====
  "hung-vuong": { ten: "Vua Hùng", hang: "than", tam: "nap-am/thien-thuong-hoa", tich0: 2, mota: "×2 Khí. Mỗi màn Đêm vượt qua, lớn thêm ×1.", quaMan: (v, k) => { if (v.man === 2) cong(k); }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "lieu-hanh": { ten: "Bà Chúa Liễu Hạnh", hang: "than", tam: "hoa/lan", mota: "Mỗi màn Đêm vượt qua, một khách ngẫu nhiên khác được chép thành Vía, không chiếm chỗ." },
  "tru-troi": { ten: "Thần Trụ Trời", hang: "than", tam: "nap-am/son-dau-hoa", tich0: 0, mota: "Cứ 12 lá bị đổi bỏ: thêm ×0,5 Khí mãi mãi.", doi: (_, k, la) => cong(k, la.length), cuoi: (_, k) => ({ x: 1 + Math.floor(k.tich / 12) / 2 }), dang: (k) => `×${so(1 + Math.floor(k.tich / 12) / 2)} Khí` },
  "ong-troi": { ten: "Ông Trời", hang: "than", tam: "nap-am/thien-thuong-hoa", mota: "Mỗi lần đánh, bộ vừa đánh lên 1 cấp trước khi tính.", truoc: (s) => void (s.v.cap[s.combo] = (s.v.cap[s.combo] ?? 0) + 1) },
  "than-lua": { ten: "Nữ Thần Lúa", hang: "than", tam: "nap-am/dai-lam-moc", mota: "Mỗi lá được tính: ×1,3 Khí.", la: () => ({ x: 1.3 }) },
};
export const DS_KHACH = Object.keys(KHACH);
export const giaKhach = (id: KhachId) => GIA_HANG[KHACH[id].hang];
export const giaBan = (gia: number) => Math.max(1, Math.floor(gia / 2));

/** Hai khách này mượn tác dụng của người khác. Trả về người cho mượn, hoặc chính nó. */
export function chep(khach: K[], k: K, tat: (k: K) => boolean): K | undefined {
  let nay: K | undefined = k;
  const qua = new Set<K>();
  while (nay && (nay.id === "ly-thong" || nay.id === "hoa-than")) {
    if (qua.has(nay)) return;
    qua.add(nay);
    const ke: K | undefined = nay.id === "ly-thong" ? khach[khach.indexOf(nay) + 1] : khach[0];
    nay = ke && !tat(ke) ? ke : undefined;
  }
  return nay;
}

// ---------- Tích xưa: đủ nhân vật ngồi chung chiếu thì được thưởng ----------

export type TichId =
  | "ken-re" | "tieng-dan" | "cuop-cong" | "tam-cam" | "cung-trang" | "se-duyen" | "rong-tien" | "tien-tao" | "loa-thanh" | "phu-dong"
  | "bai-tu-nhien" | "chan-dam-cuoi" | "lang-vu-dai" | "cau-o" | "chuong-dong" | "hai-trang" | "ho-guom" | "kien-troi" | "quat-mo" | "tuan-ram";
export const TICH: Record<TichId, { ten: string; can: KhachId[]; them: Them; ke: string }> = {
  "ken-re": { ten: "Vua Hùng Kén Rể", can: ["son-tinh", "thuy-tinh", "my-nuong"], them: { x: 4 }, ke: "Núi cao thêm một trượng, nước dâng thêm một trượng, chỉ vì một nàng công chúa." },
  "tieng-dan": { ten: "Tiếng Đàn Kể Tội", can: ["thach-sanh", "dan-than"], them: { x: 2 }, ke: "Đàn kêu tích tịch tình tang, ai đem công chúa dưới hang trở về." },
  "cuop-cong": { ten: "Chằn Tinh Trong Miếu", can: ["thach-sanh", "ly-thong"], them: { l: 150 }, ke: "Lý Thông nhờ em kết nghĩa đi canh miếu thay, rồi nhận hết công lao." },
  "tam-cam": { ten: "Bống Bống Bang Bang", can: ["co-tam", "cam", "but"], them: { x: 4 }, ke: "Làm sao con khóc? Ông Bụt hiện lên từ trong cổ tích." },
  "cung-trang": { ten: "Cung Trăng", can: ["chu-cuoi", "chi-hang"], them: { x: 2 }, ke: "Cây đa bay lên trời, Chú Cuội bám rễ bay theo." },
  "se-duyen": { ten: "Sợi Chỉ Đỏ", can: ["ong-to", "ba-nguyet"], them: { x: 2 }, ke: "Ông Tơ xe chỉ, Bà Nguyệt buộc tay." },
  "rong-tien": { ten: "Bọc Trăm Trứng", can: ["lac-long-quan", "au-co"], them: { x: 3 }, ke: "Năm mươi người con theo cha xuống biển, năm mươi người theo mẹ lên non." },
  "tien-tao": { ten: "Tiễn Ông Táo", can: ["ong-tao", "ca-chep"], them: { k: 30 }, ke: "Hai mươi ba tháng Chạp, cá chép đưa ông Táo về trời." },
  "loa-thanh": { ten: "Bi Kịch Loa Thành", can: ["my-chau", "no-than"], them: { x: 2.5 }, ke: "Lông ngỗng rắc tới đâu, giặc theo tới đó." },
  "phu-dong": { ten: "Phù Đổng Thiên Vương", can: ["thanh-giong", "ngua-sat"], them: { x: 2.5 }, ke: "Ngựa sắt phun lửa, chú bé làng Gióng vươn vai thành tráng sĩ." },
  "bai-tu-nhien": { ten: "Bãi Tự Nhiên", can: ["chu-dong-tu", "tien-dung"], them: { x: 2.5 }, ke: "Nàng công chúa quây màn tắm đúng chỗ chàng trai nghèo vùi mình trong cát." },
  "chan-dam-cuoi": { ten: "Mèo Già Chặn Đám Cưới", can: ["dam-cuoi-chuot", "meo-treo-cau"], them: { k: 50 }, ke: "Muốn rước dâu êm xuôi thì họ nhà chuột phải biếu mèo chim và cá." },
  "lang-vu-dai": { ten: "Làng Vũ Đại", can: ["chi-pheo", "thi-no"], them: { x: 2 }, ke: "Bát cháo hành còn nóng, đêm trăng bên bờ chuối." },
  "cau-o": { ten: "Cầu Ô Thước", can: ["nguu-lang", "chuc-nu"], them: { x: 2.5 }, ke: "Mỗi năm một lần, mưa ngâu tháng Bảy." },
  "chuong-dong": { ten: "Tiếng Chuông Gọi Mẹ", can: ["khong-lo", "trau-vang"], them: { x: 2 }, ke: "Trâu vàng nghe tiếng chuông đồng, tưởng mẹ gọi, chạy tới giẫm thành Hồ Tây." },
  "hai-trang": { ten: "Hai Ông Trạng", can: ["trang-quynh", "xien-bot"], them: { x: 2 }, ke: "Trêu vua, ghẹo chúa, dân gian cười mãi." },
  "ho-guom": { ten: "Trả Gươm", can: ["le-loi", "rua-vang"], them: { x: 2.5 }, ke: "Rùa Vàng nổi lên đòi lại gươm thần, từ đó có hồ Hoàn Kiếm." },
  "kien-troi": { ten: "Con Cóc Là Cậu Ông Trời", can: ["coc-kien-troi", "thien-loi"], them: { x: 2 }, ke: "Hễ cóc nghiến răng là trời phải đổ mưa." },
  "quat-mo": { ten: "Ba Bò Chín Trâu", can: ["thang-bom", "phu-ong"], them: { k: 20, loc: 1 }, ke: "Phú ông xin đổi nắm xôi, Bờm cười." },
  "tuan-ram": { ten: "Đêm Trung Thu", can: ["mua-lan", "den-keo-quan"], them: { x: 2 }, ke: "Trống lân thùng thình, đèn kéo quân xoay suốt đêm rằm." },
};
export const DS_TICH = Object.keys(TICH) as TichId[];
export const tichCo = (ds: { id: KhachId }[]) => DS_TICH.filter((t) => TICH[t].can.every((id) => ds.some((k) => k.id === id)));
/** Người cùng tích với những khách đang ngồi mà chưa có mặt. */
export const banCungTich = (ds: { id: KhachId }[]) => new Set(DS_TICH.flatMap((t) => (TICH[t].can.some((id) => ds.some((k) => k.id === id)) ? TICH[t].can : [])));
