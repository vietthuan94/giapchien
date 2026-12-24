/**
 * Mọi thẻ khách và tích xưa của Giáp 5. Mỗi khách là một dòng dữ liệu kèm vài hàm nhỏ
 * (móc) được gọi đúng lúc. Thêm khách mới chỉ cần thêm một dòng vào KHACH.
 */
import { GIA_HANG, HANH, NAP_AM, TEN_HANH, VAN, so, tenChi, type Hang, type Hanh, type Nhom } from "./du-lieu.ts";
import type { KhachNgoi, La, Van } from "./kieu.ts";

/** Phần cộng thêm: l Lực, k Khí, x nhân Khí, loc Lộc. */
export type Them = { l?: number; k?: number; x?: number; loc?: number };

/** Những gì một khách nhìn thấy trong lúc chấm điểm một nhóm. */
export type S = {
  v: Van;
  nhom: La[]; // các lá hạ xuống, theo thứ tự đã chọn
  an: La[]; // các lá được tính, bớt lá bị phong ấn
  tay: La[]; // các lá còn giữ trên tay
  loai: Nhom;
  sac: boolean; // cả nhóm cùng màu
  thu: number; // nhóm thứ mấy của màn, từ 1
  lien: number; // nhóm thứ mấy trong lần hạ liền tay này, từ 1
  dem: boolean;
  cuoi: boolean; // đã hết lượt nhặt
  la: (l: La, h: Hanh) => boolean; // lá l có mang màu h không
  lan: (l: La) => number; // lá l được tính mấy lần
  xs: (p: number) => boolean; // thử vận may
  ngau: () => number;
};
/** Mã của khách, là khóa trong bảng KHACH. test/luat-5.test.ts kiểm mọi mã được nhắc tới đều có thật. */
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
  them?: { tay?: number; nhat?: number; xoay?: number };
  // Lúc chấm điểm. Bốn móc này chép được, không được tự đổi `tich`.
  la?: (l: La, s: S, k: K) => Tra;
  lap?: (l: La, s: S, k: K) => number;
  tay?: (l: La, s: S, k: K) => Tra;
  cuoi?: (s: S, k: K) => Tra;
  // Lúc khác. Được đổi `tich`, Lộc, bộ bài.
  truoc?: (s: S, k: K) => void;
  sau?: (s: S, k: K) => void;
  vaoMan?: (v: Van, k: K) => void;
  /** Vừa nhặt lá l. `gianh` là đúng lá đối thủ đang nhắm. */
  nhat?: (v: Van, k: K, l: La, gianh: boolean) => void;
  /** Vừa thả lá l về bàn. */
  tha?: (v: Van, k: K, l: La) => void;
  /** Vừa xoay bàn, các lá này bị quét đi. */
  xoay?: (v: Van, k: K, la: La[]) => void;
  quaMan?: (v: Van, k: K, ngau: () => number) => void;
  thuong?: (v: Van, k: K) => number;
  roiCho?: (v: Van, k: K, daMua: boolean) => void;
  dung?: (v: Van, k: K, loai: "sach" | "phep") => void;
  ban?: (v: Van, k: K) => void;
  tieu?: (v: Van, k: K, loc: number) => void;
  /** Không bao giờ ra chợ, chỉ có khi khách khác biến thành. */
  an?: true;
};

const mau = (h: Hanh, t: Them) => (l: La, s: S): Tra => s.la(l, h) && t;
const con = (n: number, t: Them) => (l: La): Tra => l.so === n && t;
const nhom = (n: Nhom, t: Them) => (s: S): Tra => s.loai === n && t;
/** Các lá trong nhóm không có hai lá nào cùng màu. */
const khacMau = (s: S) => new Set(s.nhom.map((l) => l.hanh)).size === s.nhom.length;
export const demHa = (v: Van, n: Nhom) => v.daHa.filter((d) => d.loai === n).length;
const cong = (k: K, n = 1) => void (k.tich += n);
const dangK = (k: K) => `+${so(k.tich)} Khí`;
const dangL = (k: K) => `+${so(k.tich)} Lực`;
const dangX = (k: K) => `×${so(k.tich)} Khí`;
const tru = (v: Van, k: K) => v.khach.filter((x) => x !== k);

/** Số chỗ trên chiếu. Khách mang chất Vía không chiếm chỗ. */
export const choChieu = (v: Van) => VAN.choChieu + (v.boBai === "chieu-rong" ? 1 : 0) + v.napAm.reduce((s, id) => s + (NAP_AM[id].tacDung === "chieu" ? NAP_AM[id].so : 0), 0);
export const choTrong = (v: Van) => Math.max(0, choChieu(v) - v.khach.filter((k) => k.chat !== "via").length);

export const KHACH: Record<KhachId, Khach> = {
  // ===== Thường: cộng thẳng =====
  "cu-do": { ten: "Cụ Đồ", hang: "thuong", tam: "nap-am/thien-thuong-hoa", mota: "Mỗi nhóm hạ: +4 Khí.", cuoi: () => ({ k: 4 }) },
  "to-he": { ten: "Tò He", hang: "thuong", tam: "con/12", mota: "Mỗi khách trên chiếu cho +2 Khí, kể cả thẻ này.", cuoi: (s) => ({ k: 2 * s.v.khach.length }), dang: (_, v) => `+${2 * v.khach.length} Khí` },
  "chong-chong": { ten: "Chong Chóng", hang: "thuong", tam: "hoa/huong-duong", mota: "Mỗi nhóm hạ cho từ +0 đến +14 Khí, may rủi.", cuoi: (s) => ({ k: Math.floor(s.ngau() * 15) }) },
  "dam-cuoi-chuot": { ten: "Đám Cưới Chuột", hang: "thuong", mota: "Nhị Hợp: +6 Khí.", cuoi: nhom("nhiHop", { k: 6 }) },
  "bap-benh": { ten: "Bập Bênh", hang: "thuong", tam: "nap-am/lo-bang-tho", mota: "Nhóm thứ hai, thứ tư, thứ sáu của màn: +11 Khí.", cuoi: (s) => s.thu % 2 === 0 && { k: 11 }, dang: (_, v) => (v.pha === "choi" && v.daHa.length % 2 === 1 ? "Nhóm tới +11 Khí" : "") },
  "kieng-ba-chan": { ten: "Kiềng Ba Chân", hang: "thuong", tam: "nap-am/lu-trung-hoa", mota: "Tam Hợp: +10 Khí.", cuoi: nhom("tamHop", { k: 10 }) },
  "len-may": { ten: "Lên Mây", hang: "thuong", tam: "con/6", mota: "Liền Tay, từ nhóm thứ hai: +12 Khí.", cuoi: (s) => s.lien > 1 && { k: 12 } },
  "bat-am": { ten: "Phường Bát Âm", hang: "thuong", tam: "con/9", mota: "Đồng Sắc: +15 Khí.", cuoi: (s) => s.sac && { k: 15 } },
  "doi-dua": { ten: "Đôi Đũa", hang: "thuong", tam: "nap-am/duong-lieu-moc", mota: "Nhị Hợp: +35 Lực.", cuoi: nhom("nhiHop", { l: 35 }) },
  "dinh-dong": { ten: "Đỉnh Đồng", hang: "thuong", tam: "nap-am/sa-trung-kim", mota: "Tam Hợp: +70 Lực.", cuoi: nhom("tamHop", { l: 70 }) },
  "thuyen-rong": { ten: "Thuyền Rồng", hang: "thuong", tam: "nap-am/truong-luu-thuy", mota: "Liền Tay, từ nhóm thứ hai: +90 Lực.", cuoi: (s) => s.lien > 1 && { l: 90 } },
  "chieu-coi": { ten: "Chiếu Cói", hang: "thuong", tam: "nap-am/dai-lam-moc", mota: "Đồng Sắc: +110 Lực.", cuoi: (s) => s.sac && { l: 110 } },
  // Năm nghề, năm màu
  "ong-tao": { ten: "Ông Táo", hang: "thuong", mota: "Mỗi lá Hỏa hạ xuống: +5 Khí.", la: mau("hoa", { k: 5 }) },
  "tho-gom": { ten: "Thợ Gốm", hang: "thuong", tam: "nap-am/bich-thuong-tho", mota: "Mỗi lá Thổ hạ xuống: +5 Khí.", la: mau("tho", { k: 5 }) },
  "tho-ren": { ten: "Thợ Rèn", hang: "thuong", mota: "Mỗi lá Kim hạ xuống: +5 Khí.", la: mau("kim", { k: 5 }) },
  "lai-do": { ten: "Lái Đò", hang: "thuong", tam: "nap-am/dai-khe-thuy", mota: "Mỗi lá Thủy hạ xuống: +5 Khí.", la: mau("thuy", { k: 5 }) },
  "mai-an-tiem": { ten: "Mai An Tiêm", hang: "thuong", mota: "Mỗi lá Mộc hạ xuống: +5 Khí.", la: mau("moc", { k: 5 }) },
  // Con giáp
  "chuot-vat": { ten: "Chuột Sa Chĩnh Gạo", hang: "thuong", tam: "con/1", mota: "Mỗi lá Tí hạ xuống: +2 Lộc.", la: con(1, { loc: 2 }) },
  "dau-co-nghiep": { ten: "Đầu Cơ Nghiệp", hang: "thuong", tam: "con/2", mota: "Mỗi lá Sửu hạ xuống: +60 Lực.", la: con(2, { l: 60 }) },
  "lon-am-duong": { ten: "Lợn Âm Dương", hang: "thuong", tam: "con/12", mota: "Mỗi lá Hợi hạ xuống: +20 Lực và +6 Khí.", la: con(12, { l: 20, k: 6 }) },
  "ngua-sat": { ten: "Ngựa Sắt", hang: "thuong", tam: "con/7", mota: "Mỗi lá Ngọ hạ xuống: +9 Khí.", la: con(7, { k: 9 }) },
  "cho-da": { ten: "Chó Đá Canh Cổng", hang: "thuong", tam: "con/11", mota: "Mỗi lá Tuất còn giữ trên tay: +8 Khí.", tay: con(11, { k: 8 }) },
  "ga-gay": { ten: "Gà Gọi Mặt Trời", hang: "thuong", tam: "con/10", mota: "Mỗi lá Dậu hạ xuống: +7 Khí. Ở màn Sáng thì +14 Khí.", la: (l, s) => l.so === 10 && { k: s.v.man === 0 ? 14 : 7 } },
  // Cách nhặt, cách hạ
  "chu-cuoi": { ten: "Chú Cuội", hang: "thuong", mota: "Hạ xong mà trên tay không còn lá nào: +15 Khí.", cuoi: (s) => !s.tay.length && { k: 15 } },
  "trang-quynh": { ten: "Trạng Quỳnh", hang: "thuong", mota: "Nhóm không có hai lá nào cùng màu: +5 Khí.", cuoi: (s) => khacMau(s) && { k: 5 } },
  "xien-bot": { ten: "Xiển Bột", hang: "thuong", tam: "nap-am/phuc-dang-hoa", mota: "Nhóm không có hai lá nào cùng màu: +35 Lực.", cuoi: (s) => khacMau(s) && { l: 35 } },
  "dot-kich": { ten: "Đột Kích", hang: "thuong", tich0: 0, mota: "Giành đúng lá đối thủ đang nhắm: thẻ này thêm +4 Khí tới hết màn.", vaoMan: (_, k) => void (k.tich = 0), nhat: (_, k, _l, gianh) => { if (gianh) cong(k, 4); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "tien-tri": { ten: "Tiên Tri", hang: "thuong", mota: "Cho xem trước 3 lá sắp ra bàn. Mỗi nhóm hạ: +3 Khí.", cuoi: () => ({ k: 3 }) },
  "thi-no": { ten: "Thị Nở", hang: "thuong", tam: "hoa/phuong", mota: "Khi đã hết lần xoay bàn: +9 Khí.", cuoi: (s) => s.v.conXoay === 0 && { k: 9 } },
  "chi-pheo": { ten: "Chí Phèo", hang: "thuong", tam: "nap-am/tich-lich-hoa", mota: "Trong túi không quá 4 Lộc: +10 Khí.", cuoi: (s) => s.v.loc <= 4 && { k: 10 } },
  "phu-ong": { ten: "Phú Ông", hang: "thuong", tam: "nap-am/sa-trung-kim", mota: "Mỗi Lộc đang có: +3 Lực.", cuoi: (s) => ({ l: 3 * s.v.loc }), dang: (_, v) => `+${3 * v.loc} Lực` },
  "bo-lua": { ten: "Bồ Lúa", hang: "thuong", tam: "nap-am/oc-thuong-tho", mota: "Mỗi lá còn trong chồng rút: +1 Lực.", cuoi: (s) => ({ l: s.v.rut.length }), dang: (_, v) => (v.pha === "choi" ? `+${v.rut.length} Lực` : "") },
  "ganh-hang-rong": { ten: "Gánh Hàng Rong", hang: "thuong", tam: "con/8", mota: "Mỗi lá còn giữ trên tay: +3 Khí.", cuoi: (s) => ({ k: 3 * s.tay.length }) },
  "mam-ngu-qua": { ten: "Mâm Ngũ Quả", hang: "thuong", tam: "nap-am/thach-luu-moc", mota: "Các lá đã hạ trong màn có đủ 5 màu: +12 Khí.", cuoi: (s) => { const m = new Set([...s.v.daHa.flatMap((d) => d.hanh), ...s.nhom.map((l) => l.hanh)]); return m.size >= 5 && { k: 12 }; }, dang: (_, v) => (v.pha === "choi" ? `${new Set(v.daHa.flatMap((d) => d.hanh)).size}/5 màu` : "") },
  "cay-neu": { ten: "Cây Nêu", hang: "thuong", tam: "nap-am/tung-bach-moc", mota: "Ở màn Đêm: +13 Khí.", cuoi: (s) => s.dem && { k: 13 } },
  "ca-chep": { ten: "Cá Chép", hang: "thuong", tam: "nap-am/gian-ha-thuy", tich0: 0, mota: "Mỗi lá Thủy hạ xuống: +25 Lực. Đủ 12 lá thì hóa rồng.", la: mau("thuy", { l: 25 }), dang: (k) => `${k.tich}/12 lá`,
    sau: (s, k) => { k.tich += s.an.filter((l) => s.la(l, "thuy")).length; if (k.tich >= 12) { k.id = "ca-hoa-rong"; k.tich = 0; (s.v.tin ??= []).push("Cá Chép đã vượt Vũ Môn, hóa thành rồng!"); } } },
  "ong-to": { ten: "Ông Tơ", hang: "thuong", tam: "nap-am/thoa-xuyen-kim", mota: "Mỗi Nhị Hợp đã hạ trước đó trong màn: +3 Khí.", cuoi: (s) => ({ k: 3 * demHa(s.v, "nhiHop") }), dang: (_, v) => (v.pha === "choi" ? `+${3 * demHa(v, "nhiHop")} Khí` : "") },
  "co-lau": { ten: "Cờ Lau Tập Trận", hang: "thuong", tam: "con/2", mota: "Lá chọn đầu tiên trong nhóm được tính thêm 2 lần.", lap: (l, s) => (s.an[0] === l ? 2 : 0) },
  // Nuôi dần
  "banh-chung": { ten: "Bánh Chưng", hang: "thuong", tam: "nap-am/thanh-dau-tho", tich0: 0, mota: "Hạ được nhóm thứ tư trong một màn: thẻ này thêm +40 Lực mãi mãi.", truoc: (s, k) => { if (s.thu === 4) cong(k, 40); }, cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "ke-chuyen": { ten: "Người Kể Chuyện", hang: "thuong", tam: "nap-am/phuc-dang-hoa", mota: "+1 Khí cho mỗi 2 nhóm cùng kiểu bạn đã hạ trong ván.", cuoi: (s) => ({ k: Math.floor((s.v.soLan[s.loai] ?? 0) / 2) }) },
  "tre-dang-nga": { ten: "Tre Đằng Ngà", hang: "thuong", tam: "nap-am/dai-lam-moc", tich0: 0, mota: "Mỗi nhóm hạ: +1 Khí. Mỗi lần xoay bàn: −2 Khí. Giữ mãi.", truoc: (_, k) => cong(k), xoay: (_, k) => void (k.tich = Math.max(0, k.tich - 2)), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "thay-cung": { ten: "Thầy Cúng", hang: "thuong", tam: "nap-am/bach-lap-kim", mota: "+2 Khí cho mỗi lá phép đã dùng trong ván.", cuoi: (s) => ({ k: 2 * s.v.dem.phep }), dang: (_, v) => `+${2 * v.dem.phep} Khí` },
  "thang-bom": { ten: "Thằng Bờm", hang: "thuong", tam: "con/8", tich0: 0, mota: "Mỗi lần bán một khách khác: thẻ này thêm +4 Khí mãi mãi.", ban: (_, k) => cong(k, 4), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  cam: { ten: "Cám", hang: "thuong", tam: "con/4", tich0: 0, mota: "Mỗi lần thả 1 lá về bàn: +5 Khí tới hết màn.", vaoMan: (_, k) => void (k.tich = 0), tha: (_, k) => cong(k, 5), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  // Ăn dần cho hết
  "che-troi": { ten: "Chè Trôi Nước", hang: "thuong", tam: "nap-am/tuyen-trung-thuy", tich0: 120, mota: "Bắt đầu với +120 Lực, mỗi nhóm hạ vơi 5. Hết thì rời chiếu.", cuoi: (_, k) => ({ l: k.tich }), dang: dangL, sau: (_, k) => { if ((k.tich -= 5) <= 0) k.mat = true; } },
  "keo-keo": { ten: "Kẹo Kéo", hang: "thuong", tam: "hoa/sim", tich0: 18, mota: "Bắt đầu với +18 Khí, mỗi màn vơi 2. Hết thì rời chiếu.", cuoi: (_, k) => ({ k: k.tich }), dang: dangK, quaMan: (_, k) => { if ((k.tich -= 2) <= 0) k.mat = true; } },
  // Lộc và tiện ích
  "ong-dia": { ten: "Ông Địa", hang: "thuong", mota: "Qua mỗi màn: +4 Lộc.", thuong: () => 4 },
  "co-tam": { ten: "Cô Tấm", hang: "thuong", mota: "Qua màn, mỗi lần xoay bàn chưa dùng cho +2 Lộc.", thuong: (v) => 2 * v.conXoay },
  "heo-dat": { ten: "Heo Đất", hang: "thuong", tam: "con/12", mota: "Qua mỗi màn, giá bán của thẻ này tăng 3 Lộc.", quaMan: (_, k) => void (k.gia += 6) },
  "trang-trinh": { ten: "Sấm Trạng Trình", hang: "thuong", tam: "nap-am/thien-ha-thuy", mota: "Mỗi màn báo trước một con giáp. Hạ nhóm có con đó: +4 Lộc.", cuoi: (s) => s.nhom.some((l) => l.so === s.v.bao.con) && { loc: 4 }, dang: (_, v) => tenChi(v.bao.con) },
  "ba-ban-nuoc": { ten: "Bà Bán Nước", hang: "thuong", tam: "nap-am/duong-lieu-moc", mota: "Lần đổi hàng đầu tiên trong mỗi phiên chợ không mất tiền." },
  "lai-buon": { ten: "Lái Buôn", hang: "thuong", tam: "con/7", mota: "+Khí bằng tổng giá bán của các khách khác.", cuoi: (s, k) => ({ k: tru(s.v, k).reduce((t, x) => t + giaBan(x.gia), 0) }), dang: (k, v) => `+${tru(v, k).reduce((t, x) => t + giaBan(x.gia), 0)} Khí` },
  "tay-tran": { ten: "Tẩy Trận", hang: "thuong", mota: "Thêm 1 lần xoay bàn mỗi màn. Mỗi nhóm hạ: +3 Khí.", them: { xoay: 1 }, cuoi: () => ({ k: 3 }) },
  "cay-da": { ten: "Cây Đa Đầu Làng", hang: "thuong", tam: "nap-am/dai-lam-moc", mota: "Cầm thêm được 1 lá trên tay. Mỗi nhóm hạ: +2 Khí.", them: { tay: 1 }, cuoi: () => ({ k: 2 }) },
  "lo-to": { ten: "Cô Lô Tô", hang: "thuong", tam: "hoa/dao", mota: "Mọi khả năng may rủi tăng gấp đôi." },
  // ===== Quý =====
  "son-tinh": { ten: "Sơn Tinh", hang: "quy", mota: "Mỗi lá Thổ hạ xuống: +30 Lực và +4 Khí.", la: mau("tho", { l: 30, k: 4 }) },
  "thuy-tinh": { ten: "Thủy Tinh", hang: "quy", tich0: 0, mota: "Mỗi lá Thủy bị quét khi xoay bàn: thẻ này thêm +2 Khí mãi mãi.", xoay: (_, k, la) => cong(k, 2 * la.filter((l) => l.hanh === "thuy").length), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "my-nuong": { ten: "Mỵ Nương", hang: "quy", tam: "nap-am/son-ha-hoa", mota: "Nhóm có cả lá Thổ và lá Thủy: ×3 Khí.", cuoi: (s) => s.an.some((l) => s.la(l, "tho") && s.an.some((m) => m !== l && s.la(m, "thuy"))) && { x: 3 } },
  "thach-sanh": { ten: "Thạch Sanh", hang: "quy", mota: "Đối thủ hạ nhóm thì điểm phải vượt không tăng nữa." },
  "dan-than": { ten: "Đàn Thần", hang: "quy", tam: "nap-am/phuc-dang-hoa", mota: "Hạ cùng kiểu với nhóm ngay trước: ×2 Khí.", cuoi: (s) => s.v.daHa.at(-1)?.loai === s.loai && { x: 2 } },
  "ba-nguyet": { ten: "Bà Nguyệt", hang: "quy", tam: "nap-am/thoa-xuyen-kim", mota: "Mỗi Nhị Hợp đã hạ trước đó trong màn: thêm ×0,4 Khí.", cuoi: (s) => ({ x: 1 + 0.4 * demHa(s.v, "nhiHop") }), dang: (_, v) => (v.pha === "choi" ? `×${so(1 + 0.4 * demHa(v, "nhiHop"))} Khí` : "") },
  "thay-boi": { ten: "Thầy Bói Xem Voi", hang: "quy", tam: "nap-am/kim-bach-kim", mota: "Tam Hợp có 3 màu khác nhau: ×2,5 Khí.", cuoi: (s) => s.loai === "tamHop" && s.nhom.length === 3 && khacMau(s) && { x: 2.5 } },
  "chi-hang": { ten: "Chị Hằng", hang: "quy", tam: "hoa/quynh", mota: "Ở màn Đêm: ×2 Khí.", cuoi: (s) => s.dem && { x: 2 } },
  "mua-lan": { ten: "Múa Lân", hang: "quy", tam: "con/3", mota: "Nhóm hạ sau khi đã hết lượt nhặt: ×3 Khí.", cuoi: (s) => s.cuoi && { x: 3 } },
  "trong-com": { ten: "Trống Cơm", hang: "quy", tam: "nap-am/lo-bang-tho", mota: "Lá còn giữ trên tay có tác dụng thêm 1 lần." },
  "den-keo-quan": { ten: "Đèn Kéo Quân", hang: "quy", tam: "nap-am/phuc-dang-hoa", mota: "Khi còn không quá 2 lượt nhặt, mọi lá hạ xuống được tính thêm 1 lần.", lap: (_, s) => (s.v.conNhat <= 2 ? 1 : 0) },
  "dan-bau": { ten: "Đàn Bầu", hang: "quy", tam: "nap-am/duong-lieu-moc", mota: "Hạ xong mà tay không còn lá nào: mọi lá trong nhóm được tính thêm 2 lần.", lap: (_, s) => (s.tay.length ? 0 : 2) },
  "chua-mot-cot": { ten: "Chùa Một Cột", hang: "quy", tam: "hoa/sen", mota: "Hạ xong mà trên tay còn đúng 1 lá: ×2 Khí.", cuoi: (s) => s.tay.length === 1 && { x: 2 } },
  "cong-chieng": { ten: "Cồng Chiêng", hang: "quy", tam: "nap-am/kiem-phong-kim", mota: "Từ nhóm thứ ba của màn: ×1,75 Khí.", cuoi: (s) => s.thu >= 3 && { x: 1.75 }, dang: (_, v) => (v.pha === "choi" && v.daHa.length < 3 ? `${v.daHa.length}/3 nhóm` : "") },
  "o-an-quan": { ten: "Ô Ăn Quan", hang: "quy", tam: "nap-am/dai-trach-tho", tich0: 0, mota: "Cứ 5 nhóm hạ thì nhóm thứ năm được ×4 Khí.", truoc: (_, k) => void (k.tich = (k.tich % 5) + 1), cuoi: (_, k) => k.tich === 5 && { x: 4 }, dang: (k) => (k.tich === 4 ? "Nhóm tới ×4!" : `${k.tich % 5}/5 nhóm`) },
  "dieu-sao": { ten: "Diều Sáo", hang: "quy", tam: "nap-am/tung-bach-moc", tich0: 1, mota: "Hạ khác kiểu nhóm ngay trước: thêm ×0,3 Khí. Trùng kiểu thì về ×1.", truoc: (s, k) => void (k.tich = s.v.daHa.length && s.v.daHa.at(-1)!.loai === s.loai ? 1 : k.tich + 0.3), cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "to-tom": { ten: "Tổ Tôm", hang: "quy", tam: "nap-am/bach-lap-kim", mota: "Có từ 2 lá còn giữ trên tay và tất cả cùng một màu: ×3 Khí.", cuoi: (s) => s.tay.length >= 2 && HANH.some((h) => s.tay.every((l) => s.la(l, h))) && { x: 3 } },
  "boi-kieu": { ten: "Bói Kiều", hang: "quy", tam: "hoa/lan", mota: "Mỗi màn ứng một màu. Mỗi lá màu đó hạ xuống: ×1,5 Khí.", la: (l, s) => s.la(l, s.v.bao.hanh) && { x: 1.5 }, dang: (_, v) => TEN_HANH[v.bao.hanh] },
  "thay-so": { ten: "Thầy Số Tử Vi", hang: "quy", tam: "nap-am/thien-ha-thuy", mota: "Mỗi màn ứng một con giáp. Nhặt được con đó: +3 Lộc.", nhat: (v, _, l) => { if (l.so === v.bao.con) v.loc += 3; }, dang: (_, v) => tenChi(v.bao.con) },
  "tranh-dong-ho": { ten: "Tranh Đông Hồ", hang: "quy", tam: "con/10", mota: "Lá chọn đầu tiên trong nhóm: ×1,6 Khí.", la: (l, s) => s.an[0] === l && { x: 1.6 } },
  "co-hang-hoa": { ten: "Cô Hàng Hoa", hang: "quy", tam: "goi/goi-hoa", mota: "Mỗi lá mang hoa hạ xuống: +20 Lực và +5 Khí.", la: (l) => !!l.hoa && { l: 20, k: 5 } },
  "vuon-thuong-uyen": { ten: "Vườn Thượng Uyển", hang: "quy", tam: "hoa/mai", mota: "Mỗi lá mang hoa trong cả bộ bài: thêm ×0,1 Khí.", cuoi: (s) => ({ x: 1 + s.v.bo.filter((l) => l.hoa).length / 10 }), dang: (_, v) => `×${so(1 + v.bo.filter((l) => l.hoa).length / 10)} Khí` },
  "thien-loi": { ten: "Thiên Lôi", hang: "quy", tam: "nap-am/tich-lich-hoa", mota: "Mỗi lá Kim hạ xuống có 1 phần 2 khả năng cho ×1,75 Khí.", la: (l, s) => s.la(l, "kim") && s.xs(1 / 2) && { x: 1.75 } },
  "ran-lot-da": { ten: "Rắn Lột Da", hang: "quy", tam: "con/6", mota: "Mỗi lá Tỵ hạ xuống được tính thêm 2 lần, mỗi lần +5 Khí.", lap: (l) => (l.so === 6 ? 2 : 0), la: con(6, { k: 5 }) },
  "khi-bat-chuoc": { ten: "Khỉ Bắt Chước", hang: "quy", tam: "con/9", mota: "Nhóm có Thân: các lá khác được tính thêm 2 lần.", lap: (l, s) => (l.so !== 9 && s.nhom.some((m) => m.so === 9) ? 2 : 0) },
  "bit-mat-bat-de": { ten: "Bịt Mắt Bắt Dê", hang: "quy", tam: "con/8", tich0: 0, mota: "Mỗi lá Mùi hạ xuống: thẻ này thêm +2 Khí mãi mãi.", truoc: (s, k) => cong(k, 2 * s.an.reduce((n, l) => n + (l.so === 8 ? s.lan(l) : 0), 0)), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "coc-kien-troi": { ten: "Cóc Kiện Trời", hang: "quy", mota: "Hết lượt mà đạt từ 50% điểm phải vượt thì vẫn qua màn, sau đó Cóc rời chiếu." },
  but: { ten: "Ông Bụt", hang: "quy", tam: "nap-am/thach-luu-moc", mota: "Qua màn, một lá trong nhóm hạ cuối cùng nở một hoa ngẫu nhiên." },
  "tho-nhuom": { ten: "Thợ Nhuộm", hang: "quy", tam: "hoa/sim", mota: "Hỏa và Thổ coi như cùng màu. Thủy và Mộc coi như cùng màu." },
  "cau-khi": { ten: "Cầu Khỉ", hang: "quy", tam: "nap-am/dai-khe-thuy", mota: "Hai lá cùng một con cũng hạ được như Nhị Hợp. Ví dụ Tí và Tí." },
  "my-chau": { ten: "Mỵ Châu", hang: "quy", tam: "con/10", mota: "Mỗi lá hạ xuống thêm +8 Lực mãi mãi, như rắc lông ngỗng.", truoc: (s) => s.an.forEach((l) => (l.cong += 8 * s.lan(l))) },
  "trong-thuy": { ten: "Trọng Thủy", hang: "quy", tam: "nap-am/kiem-phong-kim", tich0: 0, mota: "Vào màn, đuổi khách ngồi ngay bên phải và lấy gấp đôi giá bán của người đó làm Khí, giữ mãi.", 
    vaoMan: (v, k) => { const p = v.khach[v.khach.indexOf(k) + 1]; if (!p || p.mat) return; p.mat = true; cong(k, 2 * giaBan(p.gia)); (v.tin ??= []).push(`Trọng Thủy đã đuổi ${KHACH[p.id].ten}.`); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "chu-dong-tu": { ten: "Chử Đồng Tử", hang: "quy", tam: "nap-am/dai-khe-thuy", tich0: 0, mota: "Rời phiên chợ mà không mua gì: thêm +8 Khí mãi mãi.", roiCho: (_, k, daMua) => { if (!daMua) cong(k, 8); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "tien-dung": { ten: "Tiên Dung", hang: "quy", tam: "nap-am/truong-luu-thuy", tich0: 0, mota: "Mỗi Lộc tiêu ở chợ: thêm +2 Lực mãi mãi.", tieu: (_, k, n) => cong(k, 2 * n), cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "nguu-lang": { ten: "Ngưu Lang", hang: "quy", tam: "con/2", tich0: 0, mota: "Mỗi Nhị Hợp hạ xuống: thẻ này thêm +1 Khí mãi mãi.", truoc: (s, k) => { if (s.loai === "nhiHop") cong(k); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "chuc-nu": { ten: "Chức Nữ", hang: "quy", tam: "nap-am/thien-ha-thuy", tich0: 0, mota: "Mỗi nhóm Đồng Sắc hạ xuống: thẻ này thêm +4 Khí mãi mãi.", truoc: (s, k) => { if (s.sac) cong(k, 4); }, cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "dua-thuyen": { ten: "Đua Thuyền", hang: "quy", tam: "nap-am/truong-luu-thuy", tich0: 0, mota: "Mỗi nhóm hạ Liền Tay, từ nhóm thứ hai: thẻ này thêm +20 Lực mãi mãi.", truoc: (s, k) => { if (s.lien > 1) cong(k, 20); }, cuoi: (_, k) => ({ l: k.tich }), dang: dangL },
  "khong-lo": { ten: "Khổng Lồ Đúc Chuông", hang: "quy", tam: "nap-am/sa-trung-kim", mota: "Mỗi lá Kim còn giữ trên tay: ×1,4 Khí.", tay: (l, s) => s.la(l, "kim") && { x: 1.4 } },
  "trau-vang": { ten: "Trâu Vàng Hồ Tây", hang: "quy", tam: "con/2", tich0: 2, mota: "Qua mỗi màn: +2 Lộc. Mỗi màn Đêm vượt qua, số này tăng 2.", thuong: (_, k) => k.tich, quaMan: (v, k) => { if (v.man === 2) cong(k, 2); }, dang: (k) => `+${k.tich} Lộc` },
  "rua-vang": { ten: "Rùa Vàng", hang: "quy", tam: "nap-am/binh-dia-moc", tich0: 0, mota: "Qua màn, mỗi lượt nhặt còn dư: thẻ này thêm +1 Khí mãi mãi.", quaMan: (v, k) => cong(k, v.conNhat), cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "trang-nguyen": { ten: "Trạng Nguyên", hang: "quy", tam: "nap-am/kim-bach-kim", tich0: 1, mota: "Mỗi cuốn sách đọc xong: thêm ×0,2 Khí mãi mãi.", dung: (_, k, loai) => { if (loai === "sach") cong(k, 0.2); }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "tieu-phu": { ten: "Tiều Phu", hang: "quy", tam: "nap-am/tung-bach-moc", mota: "Lá đầu tiên thả ra trong mỗi màn mất hẳn khỏi bộ bài, bạn được 3 Lộc." },
  "thay-lang": { ten: "Thầy Lang", hang: "quy", tam: "hoa/cuc", mota: "Bộ bài cứ ít hơn 60 một lá: thêm +2 Khí.", cuoi: (s) => ({ k: 2 * Math.max(0, 60 - s.v.bo.length) }), dang: (_, v) => `+${2 * Math.max(0, 60 - v.bo.length)} Khí` },
  "he-cheo": { ten: "Hề Chèo", hang: "quy", tam: "con/9", mota: "Mỗi chỗ trống trên chiếu: thêm ×0,75 Khí.", cuoi: (s) => ({ x: 1 + 0.75 * choTrong(s.v) }), dang: (_, v) => `×${so(1 + 0.75 * choTrong(v))} Khí` },
  "keo-co": { ten: "Kéo Co", hang: "quy", tam: "con/2", mota: "Thêm 2 lượt nhặt mỗi màn.", them: { nhat: 2 } },
  "danh-du": { ten: "Đánh Đu", hang: "quy", tam: "hoa/dao", mota: "Cầm thêm được 2 lá trên tay, bớt 1 lần xoay bàn mỗi màn. Mỗi nhóm hạ: +5 Khí.", them: { tay: 2, xoay: -1 }, cuoi: () => ({ k: 5 }) },
  "pho-ganh": { ten: "Phở Gánh", hang: "quy", tam: "nap-am/lu-trung-hoa", tich0: 2.5, mota: "Bắt đầu với ×2,5 Khí, mỗi lá bạn nhặt làm vơi 0,02. Về ×1 thì rời chiếu.", nhat: (_, k) => { if ((k.tich -= 0.02) <= 1) k.mat = true; }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "ruou-can": { ten: "Rượu Cần", hang: "quy", tam: "nap-am/thanh-dau-tho", tich0: 15, mota: "Trong 15 nhóm hạ tới, mọi lá được tính thêm 1 lần. Hết thì rời chiếu.", lap: () => 1, sau: (_, k) => { if (--k.tich <= 0) k.mat = true; }, dang: (k) => `còn ${k.tich} nhóm` },
  "mua-roi-nuoc": { ten: "Múa Rối Nước", hang: "quy", tam: "nap-am/tuyen-trung-thuy", mota: "Mỗi lá Thủy còn giữ trên tay: +20 Lực và +5 Khí.", tay: (l, s) => s.la(l, "thuy") && { l: 20, k: 5 } },
  "ba-cho-vay": { ten: "Bà Hàng Xén", hang: "quy", tam: "nap-am/thoa-xuyen-kim", mota: "Tiền lãi mỗi màn tính gấp đôi." },
  "co-moi": { ten: "Cò Mồi", hang: "quy", tam: "nap-am/lo-bang-tho", tich0: 0, mota: "Mỗi lần đổi hàng trong chợ: thêm +2 Khí mãi mãi.", cuoi: (_, k) => ({ k: k.tich }), dang: dangK },
  "ho-tro": { ten: "Ông Đầu Rau", hang: "quy", tam: "nap-am/son-dau-hoa", mota: "Mỗi lá Hỏa còn giữ trên tay: +6 Khí. Không còn lá Hỏa nào: +40 Lực.", tay: (l, s) => s.la(l, "hoa") && { k: 6 }, cuoi: (s) => !s.tay.some((l) => s.la(l, "hoa")) && { l: 40 } },
  // ===== Hiếm =====
  "loan-phuong": { ten: "Loan Phượng", hang: "hiem", tam: "nap-am/thien-ha-thuy", mota: "Nhị Hợp: ×2 Khí.", cuoi: nhom("nhiHop", { x: 2 }) },
  "no-than": { ten: "Nỏ Thần", hang: "hiem", tam: "nap-am/kiem-phong-kim", mota: "Tam Hợp: ×2,5 Khí.", cuoi: nhom("tamHop", { x: 2.5 }) },
  "tu-tru": { ten: "Tứ Trụ", hang: "hiem", tam: "nap-am/oc-thuong-tho", mota: "Nhóm thứ tư của mỗi màn: ×4 Khí.", cuoi: (s) => s.thu === 4 && { x: 4 }, dang: (_, v) => (v.pha === "choi" && v.daHa.length === 3 ? "Nhóm tới ×4!" : "") },
  "rong-thoi-ly": { ten: "Rồng Thời Lý", hang: "hiem", tam: "con/5", mota: "Liền Tay, từ nhóm thứ hai: ×2,5 Khí.", cuoi: (s) => s.lien > 1 && { x: 2.5 } },
  "ngu-ho": { ten: "Ngũ Hổ", hang: "hiem", tam: "con/3", mota: "Đồng Sắc: ×3 Khí.", cuoi: (s) => s.sac && { x: 3 } },
  "rong-tien": { ten: "Con Rồng Cháu Tiên", hang: "hiem", mota: "Mỗi lá Thìn hạ xuống: ×2 Khí.", la: con(5, { x: 2 }) },
  "ong-ba-muoi": { ten: "Ông Ba Mươi", hang: "hiem", tam: "con/3", mota: "Mỗi lá Dần hạ xuống: ×2 Khí.", la: con(3, { x: 2 }) },
  "meo-treo-cau": { ten: "Con Mèo Trèo Cây Cau", hang: "hiem", tam: "con/4", mota: "Mỗi lá Mão còn giữ trên tay: ×1,75 Khí.", tay: con(4, { x: 1.75 }) },
  "ly-thong": { ten: "Lý Thông", hang: "hiem", mota: "Cướp công: chép tác dụng của khách ngồi ngay bên phải." },
  "hoa-than": { ten: "Hóa Thân", hang: "hiem", mota: "Chép tác dụng của khách ngồi đầu chiếu." },
  "xoay-can-khon": { ten: "Xoay Càn Khôn", hang: "hiem", mota: "Tam Hợp chỉ cần 2 trong 3 con." },
  "le-loi": { ten: "Gươm Thuận Thiên", hang: "hiem", tam: "nap-am/kiem-phong-kim", mota: "Luật của người gác đêm bị bỏ qua." },
  "thanh-giong": { ten: "Thánh Gióng", hang: "hiem", tich0: 1, mota: "Mỗi màn vượt qua, lớn thêm ×0,2 Khí.", quaMan: (_, k) => cong(k, 0.2), cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "lac-long-quan": { ten: "Lạc Long Quân", hang: "hiem", tam: "con/5", mota: "Mỗi lá Thủy hạ xuống: ×1,5 Khí.", la: mau("thuy", { x: 1.5 }) },
  "au-co": { ten: "Âu Cơ", hang: "hiem", tam: "hoa/ban", mota: "Mỗi lá Mộc hạ xuống: ×1,5 Khí.", la: mau("moc", { x: 1.5 }) },
  "vinh-quy": { ten: "Vinh Quy Bái Tổ", hang: "hiem", tam: "con/7", mota: "Mỗi khách hạng Quý trên chiếu: ×1,5 Khí.", cuoi: (s) => { const n = s.v.khach.filter((k) => KHACH[k.id].hang === "quy").length; return n > 0 && { x: 1.5 ** n }; }, dang: (_, v) => `×${so(1.5 ** v.khach.filter((k) => KHACH[k.id].hang === "quy").length)} Khí` },
  "khuon-go": { ten: "Khuôn Gỗ Đông Hồ", hang: "hiem", tam: "con/12", mota: "Nhóm đầu tiên của mỗi màn: lá chọn đầu tiên được chép thêm 1 lá y hệt vào bộ bài.", sau: (s) => { if (s.thu === 1) { const { id: _, up: _u, ...goc } = s.nhom[0]; const id = s.v.maKe++; s.v.bo.push({ ...goc, id }); s.v.phe.push(id); (s.v.tin ??= []).push(`Khuôn Gỗ in thêm một lá ${tenChi(goc.so)}.`); } } },
  "ca-hoa-rong": { ten: "Cá Chép Hóa Rồng", hang: "hiem", tam: "con/5", an: true, mota: "Mỗi nhóm hạ: ×3 Khí.", cuoi: () => ({ x: 3 }) },
  // ===== Thần =====
  "hung-vuong": { ten: "Vua Hùng", hang: "than", tam: "nap-am/thien-thuong-hoa", tich0: 2, mota: "×2 Khí. Mỗi màn Đêm vượt qua, lớn thêm ×1.", quaMan: (v, k) => { if (v.man === 2) cong(k); }, cuoi: (_, k) => ({ x: k.tich }), dang: dangX },
  "lieu-hanh": { ten: "Bà Chúa Liễu Hạnh", hang: "than", tam: "hoa/lan", mota: "Mỗi màn Đêm vượt qua, một khách ngẫu nhiên khác được chép thành Vía, không chiếm chỗ." },
  "tru-troi": { ten: "Thần Trụ Trời", hang: "than", tam: "nap-am/son-dau-hoa", tich0: 0, mota: "Cứ 12 lá bị quét khi xoay bàn: thêm ×0,5 Khí mãi mãi.", xoay: (_, k, la) => cong(k, la.length), cuoi: (_, k) => ({ x: 1 + Math.floor(k.tich / 12) / 2 }), dang: (k) => `×${so(1 + Math.floor(k.tich / 12) / 2)} Khí` },
  "ong-troi": { ten: "Ông Trời", hang: "than", tam: "nap-am/thien-thuong-hoa", mota: "Mỗi nhóm hạ xuống, kiểu nhóm đó lên 1 cấp trước khi tính.", truoc: (s) => void (s.v.cap[s.loai] = (s.v.cap[s.loai] ?? 0) + 1) },
  "than-lua": { ten: "Nữ Thần Lúa", hang: "than", tam: "nap-am/dai-lam-moc", mota: "Mỗi lá hạ xuống: ×1,4 Khí.", la: () => ({ x: 1.4 }) },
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
