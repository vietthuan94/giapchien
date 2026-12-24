/**
 * Số liệu của Giáp 5, trừ thẻ khách (xem khach.ts). Muốn chỉnh độ khó, giá, sức mạnh
 * của nhóm, hoa, phép, đối thủ thì chỉ cần sửa file này.
 */
import {
  CON_GIAP, HANH, NAP_AM as NAP_AM_1, NHOM_NHI_HOP, NHOM_TAM_HOP, TEN_HANH, nhiHopVoi, tenChi,
  type Hanh, type HoaId, type NapAm, type NapAmId, type TacDung,
} from "../giap/du-lieu.ts";

export { CON_GIAP, HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, TEN_HANH, nhiHopVoi, tenChi, type Hanh, type HoaId, type NapAmId };

export const so = (n: number) => (n >= 1e12 ? n.toExponential(2).replace(".", ",").replace("e+", "e") : n.toLocaleString("vi-VN", { maximumFractionDigits: n < 1000 ? 2 : 0 }));

// ---------- Nhóm và bốn thứ làm nhóm lớn lên ----------

export type Nhom = "nhiHop" | "tamHop";
/** Năm thứ nâng cấp được bằng sách. */
export type SachId = Nhom | "da" | "dongSac" | "lienTay";

export const NHOM: Record<Nhom, { ten: string; luc: number; khi: number; capLuc: number; capKhi: number; mota: string; mau: [number, Hanh][] }> = {
  nhiHop: { ten: "Nhị Hợp", luc: 10, khi: 2, capLuc: 15, capKhi: 2, mota: "2 con khác nhau cùng dấu tròn", mau: [[1, "kim"], [2, "hoa"]] },
  tamHop: { ten: "Tam Hợp", luc: 30, khi: 4, capLuc: 25, capKhi: 3, mota: "3 con khác nhau cùng dấu tam giác", mau: [[9, "thuy"], [1, "kim"], [5, "moc"]] },
};
export const DS_NHOM = Object.keys(NHOM) as Nhom[];
/** Đà: mỗi nhóm đã hạ trong màn thêm ngần này Khí cho nhóm sau. Đồng Sắc, Liền Tay nhân Khí. */
export const HE_SO = { da: 2, capDa: 1, dongSac: 2, capDongSac: 0.5, lienTay: 0.5, capLienTay: 0.25 };
export const SACH: Record<SachId, { ten: string; mota: string; cap: string }> = {
  nhiHop: { ten: "Nhị Hợp", mota: NHOM.nhiHop.mota, cap: `+${NHOM.nhiHop.capLuc} Lực, +${NHOM.nhiHop.capKhi} Khí` },
  tamHop: { ten: "Tam Hợp", mota: NHOM.tamHop.mota, cap: `+${NHOM.tamHop.capLuc} Lực, +${NHOM.tamHop.capKhi} Khí` },
  da: { ten: "Đà", mota: "Mỗi nhóm đã hạ trong màn thêm Khí cho nhóm sau", cap: `+${HE_SO.capDa} Khí cho mỗi nhóm đã hạ` },
  dongSac: { ten: "Đồng Sắc", mota: "Cả nhóm cùng một màu thì nhân Khí", cap: "hệ số nhân thêm 0,5" },
  lienTay: { ten: "Liền Tay", mota: "Hạ nhiều nhóm liền nhau, chưa nhặt lá mới, thì từ nhóm thứ hai được nhân Khí", cap: "hệ số nhân thêm 0,25 mỗi nhóm" },
};
export const DS_SACH = Object.keys(SACH) as SachId[];

// ---------- Khung một ván ----------

export const VAN = {
  soChang: 8, soO: 6, tay: 6, tayDau: 4, lanNhat: 10, lanXoay: 2, loc: 4, choChieu: 5,
  /** Lực của một lá con giáp khi được tính. Con nào cũng như nhau. */
  lucLa: 10,
  /** Đối thủ hạ một nhóm thì điểm phải vượt tăng thêm ngần này phần của mốc gốc. */
  dichHa: { nhiHop: 0.08, tamHop: 0.15 } as Record<Nhom, number>,
  dichTay: 5,
  moc: [700, 2800, 9500, 27000, 64000, 135000, 260000, 450000],
  heSoMan: [1, 1.5, 2],
  thuongMan: [3, 4, 5],
  /** Cứ dư ngần này lượt nhặt thì được 1 Lộc. */
  duNhat: 2,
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
  4: { ten: "Gió ngược", mota: "Bớt 1 lần xoay bàn mỗi màn." },
  5: { ten: "Lên trời", mota: "Từ chặng 2, mốc điểm cao hơn 50%." },
};
export const DS_BAC = [1, 2, 3, 4, 5] as Bac[];

export type BoBaiId = "giap-co" | "phu-quy" | "nuoc-lua" | "nua-giap" | "chieu-rong" | "hoa-dang" | "ban-duong" | "loan-lac";
/** `mo`: cần qua ngần này màn Đêm, cộng dồn mọi ván, để mở bộ bài. */
export const BO_BAI: Record<BoBaiId, { ten: string; mota: string; mo: number; con: number; hanh: Hanh }> = {
  "giap-co": { ten: "Giáp Cổ", mota: "Đủ 60 lá. Thêm 1 lần xoay bàn mỗi màn.", mo: 0, con: 5, hanh: "hoa" },
  "phu-quy": { ten: "Phú Quý", mota: "Đủ 60 lá. Vào ván có thêm 10 Lộc.", mo: 0, con: 12, hanh: "kim" },
  "nuoc-lua": { ten: "Nước Lửa", mota: "48 lá, chỉ có Hỏa và Thủy. Đồng Sắc ra liên tục, nhưng bớt 3 lượt nhặt.", mo: 2, con: 9, hanh: "thuy" },
  "nua-giap": { ten: "Nửa Giáp", mota: "30 lá, chỉ có Tí, Sửu, Thìn, Tỵ, Thân, Dậu nên lá nào cũng dễ ghép. Bớt 3 lượt nhặt.", mo: 5, con: 3, hanh: "tho" },
  "chieu-rong": { ten: "Chiếu Rộng", mota: "Thêm 1 chỗ trên chiếu, bớt 2 lượt nhặt mỗi màn.", mo: 9, con: 2, hanh: "moc" },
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

export const SO_HOA = { senLuc: 40, daoKhi: 5, maiLoc: 2, quynhNhan: 2, huongDuong: 15, phuongNhan: 2, phuongRung: 1 / 4, sungNhan: 1.4, gaoLuc: 20 };
export const HOA: Record<HoaId, { ten: string; mota: string }> = {
  sen: { ten: "Hoa Sen", mota: "Hạ xuống: +40 Lực." },
  dao: { ten: "Hoa Đào", mota: "Hạ xuống: +5 Khí." },
  mai: { ten: "Hoa Mai", mota: "Hạ xuống: +2 Lộc." },
  lan: { ten: "Hoa Lan", mota: "Lá này được tính 2 lần." },
  cuc: { ten: "Hoa Cúc", mota: "Lá này mang mọi màu." },
  quynh: { ten: "Hoa Quỳnh", mota: "Hạ xuống ở màn Đêm: ×2 Khí." },
  "huong-duong": { ten: "Hướng Dương", mota: "Mỗi lần được tính, lá này thêm +15 Lực mãi mãi." },
  phuong: { ten: "Hoa Phượng", mota: "Hạ xuống: ×2 Khí. Mỗi lần có 1 phần 4 khả năng lá cháy mất." },
  sung: { ten: "Hoa Súng", mota: "Còn giữ trên tay khi hạ nhóm khác: ×1,4 Khí." },
  sim: { ten: "Hoa Sim", mota: "Nhặt lá này không tốn lượt." },
  gao: { ten: "Hoa Gạo", mota: "Luôn có trên tay lúc mở màn. Hạ xuống: +20 Lực." },
  ban: { ten: "Hoa Ban", mota: "Hạ xong thì quay lại tay, mỗi màn một lần." },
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
  "khai-sang": { ten: "Khai Sáng", mota: "Cả năm thứ trong sách đều lên 1 cấp.", tam: "nap-am/thien-thuong-hoa", tiLe: 1.5 },
  "xin-loc": { ten: "Xin Lộc Đầu Năm", mota: "Nhóm bạn hạ nhiều nhất lên 2 cấp.", tam: "nap-am/thach-luu-moc", tiLe: 4 },
};
export const DS_PHEP = Object.keys(PHEP) as PhepId[];

// ---------- Gói ----------

export type LoaiGoi = "hoa" | "sach" | "phep" | "khach" | "giap";
export type GoiId = LoaiGoi | `${LoaiGoi}-lon`;
const goi = (ten: string, xem: number, gia: number, tiLe: number, mota: (xem: number, chon: number) => string, hinh: string) => ({ ten, xem, chon: 1, gia, tiLe, mota: mota(xem, 1), hinh, lon: { ten: `${ten} lớn`, xem: xem + 2, chon: 2, gia: gia + 3, tiLe: tiLe / 4, mota: mota(xem + 2, 2), hinh } });
const G: Record<LoaiGoi, ReturnType<typeof goi>> = {
  hoa: goi("Gói Hoa", 3, 4, 26, (x, c) => `Mở ra ${x} loại hoa, lấy ${c}. Mỗi hoa gắn được lên 2 lá.`, "goi-hoa"),
  sach: goi("Gói Sách", 3, 4, 22, (x, c) => `Mở ra ${x} cuốn sách, đọc ${c} để thứ đó lên cấp.`, "goi-hanh"),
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

type SoNapAm = { so: number; hanh: Hanh; con: [number, number] };
/** Tác dụng nạp âm ở Giáp 5. Không ghi `so` thì dùng con số của Giáp 1. */
const TAC_DUNG_5: Record<TacDung, { so?: number; mota: (n: SoNapAm) => string }> = {
  danh: { so: 2, mota: (n) => `Thêm ${n.so} lượt nhặt mỗi màn.` },
  doi: { mota: (n) => `Thêm ${n.so} lần xoay bàn mỗi màn.` },
  tay: { mota: (n) => `Cầm thêm được ${n.so} lá trên tay.` },
  chieu: { mota: (n) => `Thêm ${n.so} chỗ ngồi trên chiếu.` },
  tui: { mota: () => "Lá trong Gói Con Giáp luôn mang sẵn hoa." },
  giam: { mota: (n) => `Mọi thứ trong chợ giảm ${n.so}% giá.` },
  lai: { mota: (n) => `Tiền lãi tối đa mỗi màn tăng thêm ${n.so} Lộc.` },
  doiHang: { mota: (n) => `Đổi hàng ở chợ rẻ hơn ${n.so} Lộc.` },
  thuong: { mota: (n) => `Mỗi màn vượt qua thưởng thêm ${n.so} Lộc.` },
  goi: { mota: (n) => `Mỗi gói mở ra thêm ${n.so} lá để chọn.` },
  mocDem: { so: 15, mota: (n) => `Điểm phải vượt ở màn Đêm giảm ${n.so}%.` },
  lucHanh: { so: 15, mota: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} hạ xuống: +${n.so} Lực.` },
  khiHanh: { so: 2, mota: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} hạ xuống: +${n.so} Khí.` },
  khiCon: { so: 4, mota: (n) => `Mỗi lá ${n.con.map(tenChi).join(" hoặc ")} hạ xuống: +${n.so} Khí.` },
  lucDanh: { so: 40, mota: (n) => `Mỗi nhóm hạ xuống: +${n.so} Lực.` },
  khiDem: { so: 8, mota: (n) => `Ở màn Đêm, mỗi nhóm hạ xuống: +${n.so} Khí.` },
  khiCuoi: { so: 12, mota: (n) => `Nhóm hạ sau khi hết lượt nhặt: +${n.so} Khí.` },
};
export const NAP_AM = Object.fromEntries((Object.entries(NAP_AM_1) as [NapAmId, NapAm][]).map(([id, g]) => {
  const n = { ten: g.ten, nghia: g.nghia, hanh: g.hanh, con: g.con, tacDung: g.tacDung, so: TAC_DUNG_5[g.tacDung].so ?? g.so };
  return [id, { ...n, mota: TAC_DUNG_5[n.tacDung].mota(n) }];
})) as Record<NapAmId, SoNapAm & { ten: string; nghia: string; tacDung: TacDung; mota: string }>;
export const DS_NAP_AM = Object.keys(NAP_AM) as NapAmId[];
export const GIA_NAP_AM = 10;

// ---------- Đối thủ ----------

/** Cách một con giáp chọn lá. `gom` là kiểu nhóm nó tìm, `hanh` là màu nó mê. */
export type Net = { cach: "gom" | "pha" | "mau" | "dau" | "cuoi" | "theoMau" | "theoNhom"; gom?: Nhom; hanh?: Hanh; loi: string };
export const NET: Record<number, Net> = {
  1: { cach: "gom", gom: "nhiHop", loi: "Nhanh tay, chỉ gom Nhị Hợp." },
  2: { cach: "gom", gom: "tamHop", loi: "Chậm mà chắc, chỉ gom Tam Hợp." },
  3: { cach: "pha", loi: "Rình mồi, giành lá hợp với bài trên tay bạn." },
  4: { cach: "mau", hanh: "moc", loi: "Thích leo cây, thấy lá Mộc là lấy." },
  5: { cach: "gom", loi: "Khôn ngoan, gom cả Nhị Hợp lẫn Tam Hợp." },
  6: { cach: "theoMau", loi: "Bò theo sau, nhặt lá cùng màu với lá bạn vừa nhặt." },
  7: { cach: "mau", hanh: "hoa", loi: "Nóng tính, thấy lá Hỏa là lấy." },
  8: { cach: "dau", loi: "Hiền lành, luôn nhặt lá đầu bàn." },
  9: { cach: "theoNhom", loi: "Bắt chước, nhặt lá cùng dấu với lá bạn vừa nhặt." },
  10: { cach: "mau", hanh: "kim", loi: "Mê đồ sáng, thấy lá Kim là lấy." },
  11: { cach: "cuoi", loi: "Canh cổng, luôn nhặt lá cuối bàn." },
  12: { cach: "dau", loi: "Ham ăn, luôn nhặt lá đầu bàn." },
};
/** Chặng đầu chỉ gặp những con hiền để người mới làm quen. */
export const DICH_DE = [8, 11, 12, 10, 4];

/** Luật riêng của màn Đêm. 1 đến 12 là con giáp. Từ 13 là yêu quái trong Lĩnh Nam chích quái, chỉ gác chặng cuối. */
export const GAC: Record<number, { ten: string; luat: string; con: number }> = {
  1: { ten: "Tí gác đêm", luat: "Cứ 3 lượt nhặt, Tí trộm 1 lá ngẫu nhiên trên tay bạn.", con: 1 },
  2: { ten: "Sửu gác đêm", luat: "Điểm phải vượt cao gấp rưỡi.", con: 2 },
  3: { ten: "Dần gác đêm", luat: "Khách ngồi đầu chiếu không hoạt động.", con: 3 },
  4: { ten: "Mão gác đêm", luat: "Hai ô cuối bàn nằm úp, nhặt lên mới biết.", con: 4 },
  5: { ten: "Thìn gác đêm", luat: "Một màu bị phong ấn, lá màu đó không cho gì.", con: 5 },
  6: { ten: "Tỵ gác đêm", luat: "Hạ trùng kiểu nhóm với nhóm ngay trước thì chỉ được nửa điểm.", con: 6 },
  7: { ten: "Ngọ gác đêm", luat: "Bớt 3 lượt nhặt.", con: 7 },
  8: { ten: "Mùi gác đêm", luat: "Không được xoay bàn.", con: 8 },
  9: { ten: "Thân gác đêm", luat: "Sau mỗi nhóm bạn hạ, 2 lá trên tay bạn đổi màu.", con: 9 },
  10: { ten: "Dậu gác đêm", luat: "Nhóm đầu tiên bạn hạ chỉ được nửa điểm.", con: 10 },
  11: { ten: "Tuất gác đêm", luat: "Cầm ít hơn 1 lá trên tay.", con: 11 },
  12: { ten: "Hợi gác đêm", luat: "Mỗi lượt Hợi nhặt tới 2 lá.", con: 12 },
  13: { ten: "Ngư Tinh", luat: "Điểm phải vượt cao gấp rưỡi.", con: 5 },
  14: { ten: "Hồ Tinh", luat: "Sau mỗi lượt nhặt, một khách ngẫu nhiên bị mê hoặc, không hoạt động.", con: 11 },
  15: { ten: "Mộc Tinh", luat: "Lực gốc và Khí gốc của mọi nhóm còn một nửa.", con: 9 },
  16: { ten: "Thuồng Luồng", luat: "Bớt 3 lượt nhặt.", con: 6 },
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
  "tiep-suc": { ten: "Tiếp sức", mota: "Màn tới thêm 2 lượt nhặt, 1 lần xoay bàn và cầm thêm 1 lá." },
  luyen: { ten: "Luyện công", mota: "Nhóm bạn hay hạ nhất lên 3 cấp." },
  "doi-gac": { ten: "Đổi phiên gác", mota: "Người gác đêm của chặng này được thay bằng người khác." },
};
export const DS_QUA = Object.keys(QUA) as QuaId[];
export const QUA_LOC = 9;
