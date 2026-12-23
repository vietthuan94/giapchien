/**
 * Số liệu của Giáp 4, trừ thẻ khách (xem khach.ts). Muốn chỉnh độ khó, giá, sức mạnh
 * của bộ, hoa, phép, người gác thì chỉ cần sửa file này.
 */
import {
  CON_GIAP, HANH, NAP_AM as NAP_AM_1, NHOM_NHI_HOP, NHOM_TAM_HOP, TAC_DUNG, TEN_HANH, nhiHopVoi, tenChi,
  type Hanh, type HoaId, type NapAm, type NapAmId, type TacDung,
} from "../giap/du-lieu.ts";

export { CON_GIAP, HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, TEN_HANH, nhiHopVoi, tenChi, type Hanh, type HoaId, type NapAmId };

export const so = (n: number) => (n >= 1e12 ? n.toExponential(2).replace(".", ",").replace("e+", "e") : n.toLocaleString("vi-VN", { maximumFractionDigits: n < 1000 ? 2 : 0 }));

// ---------- Bộ (combo) ----------

export type Combo =
  | "docHanh" | "capDoi" | "songDoi" | "boBa" | "rongRan" | "dongHanh" | "doanVien" | "tuQuy" | "thangLong" | "nguQuy" | "hoiLang" | "nguLinh";

/** Từ cao xuống thấp. Bài đánh ra tính theo bộ đứng cao nhất mà nó có. */
export const COMBO: Record<Combo, { ten: string; luc: number; khi: number; capLuc: number; capKhi: number; mota: string; mau: [number, Hanh][] }> = {
  nguLinh: { ten: "Ngũ Linh", luc: 360, khi: 18, capLuc: 75, capKhi: 4, mota: "5 lá giống hệt nhau, cả con lẫn màu", mau: [[5, "kim"], [5, "kim"], [5, "kim"], [5, "kim"], [5, "kim"]] },
  hoiLang: { ten: "Hội Làng", luc: 320, khi: 16, capLuc: 65, capKhi: 4, mota: "Đoàn Viên mà cả 5 lá cùng màu", mau: [[9, "moc"], [9, "moc"], [9, "moc"], [12, "moc"], [12, "moc"]] },
  nguQuy: { ten: "Ngũ Quý", luc: 280, khi: 13, capLuc: 60, capKhi: 4, mota: "5 lá cùng một con", mau: [[3, "hoa"], [3, "kim"], [3, "tho"], [3, "thuy"], [3, "moc"]] },
  thangLong: { ten: "Thăng Long", luc: 260, khi: 12, capLuc: 65, capKhi: 4, mota: "Rồng Rắn mà cả 5 lá cùng màu", mau: [[3, "hoa"], [4, "hoa"], [5, "hoa"], [6, "hoa"], [7, "hoa"]] },
  tuQuy: { ten: "Tứ Quý", luc: 150, khi: 8, capLuc: 50, capKhi: 3, mota: "4 lá cùng một con", mau: [[7, "hoa"], [7, "kim"], [7, "thuy"], [7, "moc"]] },
  doanVien: { ten: "Đoàn Viên", luc: 130, khi: 7, capLuc: 45, capKhi: 2, mota: "3 lá cùng con và 2 lá cùng con khác", mau: [[12, "hoa"], [12, "kim"], [12, "moc"], [2, "tho"], [2, "thuy"]] },
  dongHanh: { ten: "Đồng Hành", luc: 120, khi: 6, capLuc: 40, capKhi: 2, mota: "5 lá cùng màu", mau: [[1, "thuy"], [4, "thuy"], [8, "thuy"], [9, "thuy"], [11, "thuy"]] },
  rongRan: { ten: "Rồng Rắn", luc: 120, khi: 6, capLuc: 50, capKhi: 3, mota: "5 con đứng liền nhau theo thứ tự 12 con giáp, hết Hợi quay lại Tí", mau: [[11, "kim"], [12, "moc"], [1, "hoa"], [2, "thuy"], [3, "tho"]] },
  boBa: { ten: "Bộ Ba", luc: 60, khi: 4, capLuc: 25, capKhi: 2, mota: "3 lá cùng một con", mau: [[10, "hoa"], [10, "kim"], [10, "thuy"]] },
  songDoi: { ten: "Song Đôi", luc: 40, khi: 3, capLuc: 20, capKhi: 1, mota: "2 cặp, mỗi cặp cùng một con", mau: [[4, "hoa"], [4, "thuy"], [8, "kim"], [8, "moc"]] },
  capDoi: { ten: "Cặp Đôi", luc: 10, khi: 1, capLuc: 10, capKhi: 1, mota: "2 lá cùng một con", mau: [[1, "hoa"], [1, "moc"]] },
  docHanh: { ten: "Độc Hành", luc: 5, khi: 1, capLuc: 5, capKhi: 1, mota: "Không thành bộ nào, chỉ 1 lá được tính", mau: [[6, "tho"]] },
};
export const DS_COMBO = Object.keys(COMBO) as Combo[];
/** Các bộ hiếm, chỉ hiện trong bảng và chỉ bán sách sau khi đã đánh ra một lần. */
export const COMBO_KIN: Combo[] = ["hoiLang", "nguLinh"];

// ---------- Khung một ván ----------

export const VAN = {
  soChang: 8, tay: 8, chonToiDa: 5, lanDanh: 4, lanDoi: 3, loc: 4, choChieu: 5,
  /** Lực của một lá con giáp khi được tính. Con nào cũng như nhau. */
  lucLa: 10,
  /** Hai con Nhị Hợp cùng được tính trong một lần đánh thì mỗi lá của chúng được tính thêm ngần này lần. */
  nhiHop: 1,
  /** Gom đủ 3 con của một nhóm Tam Hợp trong màn thì các lần đánh sau nhân Khí ngần này, mỗi nhóm một lần. */
  tamHop: 2,
  moc: [500, 2200, 7200, 17000, 36000, 72000, 132000, 220000],
  heSoMan: [1, 1.5, 2],
  thuongMan: [3, 4, 5],
  laiMoi: 5, laiToiDa: 5,
  giaDoiHang: 4,
  soMon: 3, soGoi: 2,
  laPhep: 8,
};
export const TEN_MAN = ["Sáng", "Chiều", "Đêm"];

export type Bac = 1 | 2 | 3 | 4 | 5;
export const BAC: Record<Bac, { ten: string; mota: string }> = {
  1: { ten: "Dạo hội", mota: "Luật thường." },
  2: { ten: "Đường xa", mota: "Màn Sáng không thưởng Lộc." },
  3: { ten: "Leo dốc", mota: "Từ chặng 2, mốc điểm cao hơn 20%." },
  4: { ten: "Gió ngược", mota: "Bớt 1 lần đổi mỗi màn." },
  5: { ten: "Lên trời", mota: "Từ chặng 2, mốc điểm cao hơn 50%." },
};
export const DS_BAC = [1, 2, 3, 4, 5] as Bac[];

export type BoBaiId = "giap-co" | "phu-quy" | "nuoc-lua" | "bat-quai" | "chieu-rong" | "hoa-dang" | "ban-duong" | "loan-lac";
/** `mo`: cần qua ngần này màn Đêm, cộng dồn mọi ván, để mở bộ bài. */
export const BO_BAI: Record<BoBaiId, { ten: string; mota: string; mo: number; con: number; hanh: Hanh }> = {
  "giap-co": { ten: "Giáp Cổ", mota: "Đủ 60 lá. Thêm 1 lần đổi mỗi màn.", mo: 0, con: 5, hanh: "hoa" },
  "phu-quy": { ten: "Phú Quý", mota: "Đủ 60 lá. Vào ván có thêm 10 Lộc.", mo: 0, con: 12, hanh: "kim" },
  "nuoc-lua": { ten: "Nước Lửa", mota: "48 lá, chỉ có Hỏa và Thủy. Đồng Hành ra liên tục.", mo: 2, con: 9, hanh: "thuy" },
  "bat-quai": { ten: "Bát Quái", mota: "40 lá, chỉ có 8 con từ Tí đến Mùi. Dễ gom lá cùng con nhưng thiếu con để gom Tam Hợp.", mo: 5, con: 3, hanh: "tho" },
  "chieu-rong": { ten: "Chiếu Rộng", mota: "Thêm 1 chỗ trên chiếu, bớt 1 lần đánh mỗi màn.", mo: 9, con: 2, hanh: "moc" },
  "hoa-dang": { ten: "Hoa Đăng", mota: "15 lá trong bộ có sẵn hoa ngẫu nhiên.", mo: 14, con: 4, hanh: "hoa" },
  "ban-duong": { ten: "Bạn Đường", mota: "Vào ván có sẵn 2 khách. Lộc để dành không sinh lãi.", mo: 20, con: 11, hanh: "tho" },
  "loan-lac": { ten: "Loạn Lạc", mota: "60 lá, con gì màu gì đều ngẫu nhiên.", mo: 28, con: 1, hanh: "kim" },
};
export const DS_BO_BAI = Object.keys(BO_BAI) as BoBaiId[];

// ---------- Hạng và chất liệu của thẻ khách ----------

export type Hang = "thuong" | "quy" | "hiem" | "than";
export const TEN_HANG: Record<Hang, string> = { thuong: "Thường", quy: "Quý", hiem: "Hiếm", than: "Thần" };
export const GIA_HANG: Record<Hang, number> = { thuong: 5, quy: 7, hiem: 9, than: 16 };
export const TI_LE_HANG: Record<Hang, number> = { thuong: 66, quy: 27, hiem: 6.4, than: 0.6 };
/** Đang có một nhân vật trên chiếu thì người cùng tích xưa dễ ra chợ hơn ngần này lần. */
export const RU_NHAU = 8;

export type Chat = "son-mai" | "dat-vang" | "kham-trai" | "via";
export const CHAT: Record<Chat, { ten: string; mota: string; gia: number; tiLe: number }> = {
  "son-mai": { ten: "Sơn Mài", mota: "Thêm +50 Lực.", gia: 2, tiLe: 4 },
  "dat-vang": { ten: "Dát Vàng", mota: "Thêm +10 Khí.", gia: 3, tiLe: 3 },
  "kham-trai": { ten: "Khảm Trai", mota: "Thêm ×1,5 Khí.", gia: 5, tiLe: 1.5 },
  via: { ten: "Vía", mota: "Không chiếm chỗ trên chiếu.", gia: 5, tiLe: 0.7 },
};
export const DS_CHAT = Object.keys(CHAT) as Chat[];

// ---------- Hoa ----------

export const SO_HOA = { senLuc: 40, daoKhi: 5, maiLoc: 2, quynhNhan: 2, huongDuong: 10, phuongNhan: 2, phuongRung: 1 / 4, sungNhan: 1.4, simRut: 2 };
export const HOA: Record<HoaId, { ten: string; mota: string }> = {
  sen: { ten: "Hoa Sen", mota: "Được tính: +40 Lực." },
  dao: { ten: "Hoa Đào", mota: "Được tính: +5 Khí." },
  mai: { ten: "Hoa Mai", mota: "Được tính: +2 Lộc." },
  lan: { ten: "Hoa Lan", mota: "Lá này được tính 2 lần." },
  cuc: { ten: "Hoa Cúc", mota: "Lá này mang mọi màu." },
  quynh: { ten: "Hoa Quỳnh", mota: "Được tính ở màn Đêm: ×2 Khí." },
  "huong-duong": { ten: "Hướng Dương", mota: "Mỗi lần được tính, lá này thêm +10 Lực mãi mãi." },
  phuong: { ten: "Hoa Phượng", mota: "Được tính: ×2 Khí. Mỗi lần có 1 phần 4 khả năng lá cháy mất." },
  sung: { ten: "Hoa Súng", mota: "Còn giữ trên tay khi đánh: ×1,4 Khí." },
  sim: { ten: "Hoa Sim", mota: "Bị đổi bỏ thì rút thêm 2 lá." },
  gao: { ten: "Hoa Gạo", mota: "Luôn có trên tay lúc mở màn, và khi được tính +15 Lực." },
  ban: { ten: "Hoa Ban", mota: "Đánh ra thì quay lại tay, mỗi màn một lần." },
};
export const DS_HOA = Object.keys(HOA) as HoaId[];

// ---------- Phép: dùng ngay khi mua ----------

export type PhepId =
  | "nhuom-hoa" | "nhuom-kim" | "nhuom-tho" | "nhuom-thuy" | "nhuom-moc" | "dau-thai" | "phan-than" | "hoa-vang" | "dong-loai"
  | "than-tai" | "moi-khach" | "trang-men" | "khai-sang" | "xin-loc";
/** `chon`: số lá tối đa được chọn trong 8 lá bày ra. Không có thì phép tự có tác dụng. */
export const PHEP: Record<PhepId, { ten: string; mota: string; chon?: number; hanh?: Hanh; tam: string; tiLe: number }> = {
  "nhuom-hoa": { ten: "Nhuộm Đỏ", mota: "Đổi tối đa 3 lá thành Hỏa.", chon: 3, hanh: "hoa", tam: "nap-am/son-ha-hoa", tiLe: 5 },
  "nhuom-kim": { ten: "Nhuộm Vàng", mota: "Đổi tối đa 3 lá thành Kim.", chon: 3, hanh: "kim", tam: "nap-am/sa-trung-kim", tiLe: 5 },
  "nhuom-tho": { ten: "Nhuộm Nâu", mota: "Đổi tối đa 3 lá thành Thổ.", chon: 3, hanh: "tho", tam: "nap-am/dai-trach-tho", tiLe: 5 },
  "nhuom-thuy": { ten: "Nhuộm Chàm", mota: "Đổi tối đa 3 lá thành Thủy.", chon: 3, hanh: "thuy", tam: "nap-am/dai-hai-thuy", tiLe: 5 },
  "nhuom-moc": { ten: "Nhuộm Xanh", mota: "Đổi tối đa 3 lá thành Mộc.", chon: 3, hanh: "moc", tam: "nap-am/dai-lam-moc", tiLe: 5 },
  "dau-thai": { ten: "Đầu Thai", mota: "Tối đa 2 lá hóa thành con giáp kế tiếp.", chon: 2, tam: "nap-am/tang-do-moc", tiLe: 7 },
  "phan-than": { ten: "Phân Thân", mota: "Chép thêm 1 lá y hệt lá bạn chọn vào bộ bài.", chon: 1, tam: "nap-am/thien-ha-thuy", tiLe: 7 },
  "hoa-vang": { ten: "Hóa Vàng Mã", mota: "Bỏ hẳn tối đa 3 lá khỏi bộ bài.", chon: 3, tam: "nap-am/lu-trung-hoa", tiLe: 7 },
  "dong-loai": { ten: "Gọi Bầy", mota: "Chọn tối đa 3 lá. Các lá chọn sau hóa thành cùng con với lá chọn đầu tiên.", chon: 3, tam: "nap-am/oc-thuong-tho", tiLe: 6 },
  "than-tai": { ten: "Thần Tài Gõ Cửa", mota: "Nhân đôi số Lộc đang có, tối đa thêm 20.", tam: "nap-am/bach-lap-kim", tiLe: 6 },
  "moi-khach": { ten: "Thiếp Mời", mota: "Một khách ngẫu nhiên tới ngồi chiếu, nếu còn chỗ.", tam: "nap-am/kim-bach-kim", tiLe: 6 },
  "trang-men": { ten: "Tráng Men", mota: "Một khách ngẫu nhiên trên chiếu được phủ Sơn Mài, Dát Vàng hoặc Khảm Trai.", tam: "nap-am/hai-trung-kim", tiLe: 5 },
  "khai-sang": { ten: "Khai Sáng", mota: "Mọi bộ lên 1 cấp.", tam: "nap-am/thien-thuong-hoa", tiLe: 1.5 },
  "xin-loc": { ten: "Xin Lộc Đầu Năm", mota: "Bộ bạn đánh nhiều nhất lên 2 cấp.", tam: "nap-am/thach-luu-moc", tiLe: 4 },
};
export const DS_PHEP = Object.keys(PHEP) as PhepId[];

// ---------- Gói ----------

export type LoaiGoi = "hoa" | "sach" | "phep" | "khach" | "giap";
export type GoiId = LoaiGoi | `${LoaiGoi}-lon`;
const goi = (ten: string, xem: number, gia: number, tiLe: number, mota: (xem: number, chon: number) => string, hinh: string) => ({ ten, xem, chon: 1, gia, tiLe, mota: mota(xem, 1), hinh, lon: { ten: `${ten} lớn`, xem: xem + 2, chon: 2, gia: gia + 3, tiLe: tiLe / 4, mota: mota(xem + 2, 2), hinh } });
const G: Record<LoaiGoi, ReturnType<typeof goi>> = {
  hoa: goi("Gói Hoa", 3, 4, 26, (x, c) => `Mở ra ${x} loại hoa, lấy ${c}. Mỗi hoa gắn được lên 2 lá.`, "goi-hoa"),
  sach: goi("Gói Sách", 3, 4, 22, (x, c) => `Mở ra ${x} cuốn sách, đọc ${c} để bộ đó lên cấp.`, "goi-hanh"),
  phep: goi("Gói Phép", 3, 4, 20, (x, c) => `Mở ra ${x} lá phép, dùng ngay ${c}.`, "goi-hanh"),
  khach: goi("Gói Khách", 3, 5, 14, (x, c) => `Mở ra ${x} thẻ khách, mời ${c}.`, "goi-khach"),
  giap: goi("Gói Con Giáp", 3, 3, 18, (x, c) => `Mở ra ${x} lá con giáp, thêm ${c} vào bộ bài. Nhiều lá mang sẵn hoa.`, "goi-giap"),
};
export type Goi = Omit<(typeof G)["hoa"], "lon"> & { loai: LoaiGoi };
export const GOI = Object.fromEntries((Object.keys(G) as LoaiGoi[]).flatMap((loai) => {
  const { lon, ...nho } = G[loai];
  return [[loai, { ...nho, loai }], [`${loai}-lon`, { ...lon, loai }]];
})) as Record<GoiId, Goi>;
export const DS_GOI = Object.keys(GOI) as GoiId[];
export const HOA_MOI_GOI = 2;
export const GIA_LE = { sach: 3, phep: 3 };
export const TI_LE_MON = { khach: 72, sach: 14, phep: 14 };

// ---------- Nạp âm ----------

const SO_RIENG: Partial<Record<TacDung, number>> = { lucHanh: 15, khiHanh: 2, khiCon: 4, lucDanh: 40, khiDem: 8, khiCuoi: 10, mocDem: 15 };
export const NAP_AM = Object.fromEntries((Object.entries(NAP_AM_1) as [NapAmId, NapAm][]).map(([id, g]) => {
  const n = { ten: g.ten, nghia: g.nghia, hanh: g.hanh, con: g.con, tacDung: g.tacDung, so: SO_RIENG[g.tacDung] ?? g.so };
  const mota = n.tacDung === "tui" ? "Lá trong Gói Con Giáp luôn mang sẵn hoa."
    : TAC_DUNG[n.tacDung].mota({ ...g, so: n.so }).replace("ăn điểm", "được tính").replace(/(Mỗi lá )(.+?)( được)/, (_, a, b, c) => a + (n.tacDung === "khiCon" ? n.con.map(tenChi).join(" hoặc ") : b) + c);
  return [id, { ...n, mota }];
})) as Record<NapAmId, { ten: string; nghia: string; hanh: Hanh; con: [number, number]; tacDung: TacDung; so: number; mota: string }>;
export const DS_NAP_AM = Object.keys(NAP_AM) as NapAmId[];
export const GIA_NAP_AM = 10;

// ---------- Người gác màn Đêm ----------

/** 1 đến 12 là con giáp. Từ 13 là yêu quái trong Lĩnh Nam chích quái, chỉ gác chặng cuối. */
export const GAC: Record<number, { ten: string; luat: string; con: number }> = {
  1: { ten: "Tí gác đêm", luat: "Sau mỗi lần đánh, mất ngẫu nhiên 1 lá trên tay.", con: 1 },
  2: { ten: "Sửu gác đêm", luat: "Mốc điểm cao gấp rưỡi.", con: 2 },
  3: { ten: "Dần gác đêm", luat: "Khách ngồi đầu chiếu không hoạt động.", con: 3 },
  4: { ten: "Mão gác đêm", luat: "Lá mới rút nằm úp cho đến lần đánh sau.", con: 4 },
  5: { ten: "Thìn gác đêm", luat: "Một màu bị phong ấn, lá màu đó không cho gì.", con: 5 },
  6: { ten: "Tỵ gác đêm", luat: "Bộ đã đánh trong màn này mà đánh lại thì chỉ còn nửa Lực và nửa Khí gốc.", con: 6 },
  7: { ten: "Ngọ gác đêm", luat: "Lần nào cũng phải đánh đủ 5 lá.", con: 7 },
  8: { ten: "Mùi gác đêm", luat: "Không có lần đổi bài nào.", con: 8 },
  9: { ten: "Thân gác đêm", luat: "Sau mỗi lần đánh, 2 lá trên tay đổi màu.", con: 9 },
  10: { ten: "Dậu gác đêm", luat: "Lần đánh đầu tiên chỉ được nửa điểm.", con: 10 },
  11: { ten: "Tuất gác đêm", luat: "Cầm ít hơn 1 lá trên tay.", con: 11 },
  12: { ten: "Hợi gác đêm", luat: "Mỗi lá đánh ra tốn 1 Lộc, hết Lộc thì thôi.", con: 12 },
  13: { ten: "Ngư Tinh", luat: "Mốc điểm cao gấp rưỡi.", con: 5 },
  14: { ten: "Hồ Tinh", luat: "Mỗi lần đánh, một khách ngẫu nhiên bị mê hoặc, không hoạt động.", con: 11 },
  15: { ten: "Mộc Tinh", luat: "Lực gốc và Khí gốc của mọi bộ còn một nửa.", con: 9 },
  16: { ten: "Thuồng Luồng", luat: "Bớt 1 lần đánh.", con: 6 },
  17: { ten: "Ông Kễnh", luat: "Khách ngồi đầu chiếu và cuối chiếu không hoạt động.", con: 3 },
};
export const GAC_THUONG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const GAC_CUOI = [13, 14, 15, 16, 17];

// ---------- Lộc trời: quà khi bỏ qua màn ----------

export type QuaId = "li-xi" | "hoa" | "sach" | "phep" | "khach" | "mien-phi" | "chat" | "tiep-suc" | "luyen" | "doi-gac";
export const QUA: Record<QuaId, { ten: string; mota: string }> = {
  "li-xi": { ten: "Lì xì", mota: "Nhận ngay 9 Lộc." },
  hoa: { ten: "Giỏ hoa", mota: "Mở ngay một Gói Hoa lớn." },
  sach: { ten: "Tủ sách", mota: "Mở ngay một Gói Sách lớn." },
  phep: { ten: "Túi phép", mota: "Mở ngay một Gói Phép lớn." },
  khach: { ten: "Khách tới nhà", mota: "Mở ngay một Gói Khách lớn." },
  "mien-phi": { ten: "Chủ chợ đãi", mota: "Phiên chợ tới, 3 món lẻ bày sẵn không mất tiền." },
  chat: { ten: "Thợ khéo", mota: "Phiên chợ tới có một khách mang chất liệu đẹp, bán đúng giá thường." },
  "tiep-suc": { ten: "Tiếp sức", mota: "Màn tới thêm 1 lần đánh, 1 lần đổi và 1 lá trên tay." },
  luyen: { ten: "Luyện công", mota: "Bộ bạn hay đánh nhất lên 3 cấp." },
  "doi-gac": { ten: "Đổi phiên gác", mota: "Người gác đêm của chặng này được thay bằng người khác." },
};
export const DS_QUA = Object.keys(QUA) as QuaId[];
export const QUA_LOC = 9;
