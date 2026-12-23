/**
 * Số liệu của Giáp 3: gọi mười hai con giáp vào hội làng. Mỗi con có đúng một ghế.
 * Ba con đứng chờ ngoài cổng, chọn con nào vào trước là do người chơi. Cổng kẹt toàn con trùng thì tan hội.
 * Nhân vật trên chiếu và lệ hội nằm ở khach.ts.
 */
import { CON_GIAP, HANH, type Hanh, type HoaId } from "../giap/du-lieu.ts";

export const SO = {
  soThang: 12,
  /** Bộ bài phải còn ít nhất ngần này lá. */
  boToiThieu: 30,
  luot: 3,
  quat: 1,
  /** Số con đứng chờ ngoài cổng. */
  cong: 3,
  /** Mỗi con cùng màu ngồi sát bên cho ngần này Khí. */
  khiKe: 2,
  loc: 4,
  choChieu: 5,
  lucGoc: 10,
  khiGoc: 1,
  capLuc: 20,
  capKhi: 1,
  nhanHang: 2,
  nhanTron: 2,
  moc: [1600, 3800, 7000, 14000, 26000, 42000, 75000, 115000, 165000, 250000, 370000, 550000],
  /** Chơi tiếp sang năm sau: mốc nhân lên từng năm, và tăng nhanh dần theo tháng. */
  nhanNam: 6,
  thuong: [3, 4, 6],
  /** Đạt gấp đôi mốc thì được thưởng thêm. */
  gapHoiTo: 2,
  thuongHoiTo: 3,
  laiMoi: 5,
  laiToiDa: 5,
  giaDoiHang: 2,
};

/** Ba hàng ghế, mỗi hàng bốn con theo đúng thứ tự con giáp. */
export const HANG_GHE = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
export const hangCua = (so: number) => Math.floor((so - 1) / 4);
export const cotCua = (so: number) => (so - 1) % 4;
/** Các ghế sát bên: trái, phải, trên, dưới. */
export const gheKe = (so: number) => HANG_GHE.flat().filter((x) => Math.abs(hangCua(x) - hangCua(so)) + Math.abs(cotCua(x) - cotCua(so)) === 1);

/** Năm màu áo. Mỗi con giáp có đủ năm lá, mỗi lá một màu, nên không có hai lá nào giống hệt nhau. */
export type Mau = Hanh;
export const DS_MAU: readonly Mau[] = HANH;
export const TEN_MAU: Record<Mau, string> = { hoa: "Đỏ", tho: "Nâu", kim: "Vàng", moc: "Lục", thuy: "Lam" };

// ---------- Tài của từng con ----------

export const TAI = { chuot: 1, trau: 40, ho: 3, meo: 1, rong: 1, ran: 10, ranLon: 10, de: 20, ga: 15, heo: 4, choGiu: 50 };
/** `tai` là câu đầy đủ, `gon` là chữ in trên lá. */
export const CON: Record<number, { biet: string; tai: string; gon: string }> = {
  1: { biet: "Tha tiền", tai: `Tha về ${TAI.chuot} Lộc.`, gon: `+${TAI.chuot} Lộc` },
  2: { biet: "Kéo khỏe", tai: `+${TAI.trau} Lực.`, gon: `+${TAI.trau} Lực` },
  3: { biet: "Oai hùm", tai: `+${TAI.ho} Khí.`, gon: `+${TAI.ho} Khí` },
  4: { biet: "Chín mạng", tai: `Cho thêm ${TAI.meo} cái Quạt, dùng trong lượt này.`, gon: `+${TAI.meo} Quạt` },
  5: { biet: "Gọi mây", tai: `+${TAI.rong} Khí cho mỗi con đã ngồi trước.`, gon: `+${TAI.rong} Khí mỗi con đã ngồi` },
  6: { biet: "Lột xác", tai: `+${TAI.ran} Lực, mỗi lần ngồi lại mạnh thêm ${TAI.ranLon} Lực đến hết ván.`, gon: "Lực lớn dần" },
  7: { biet: "Phi nhanh", tai: "Con trùng ngoài cổng bị đuổi đi, các con khác đứng yên.", gon: "Đuổi con trùng, giữ con khác" },
  8: { biet: "Theo đàn", tai: `+${TAI.de} Lực cho mỗi con đang ngồi cùng hàng.`, gon: `+${TAI.de} Lực mỗi con cùng hàng` },
  9: { biet: "Bắt chước", tai: "Làm y như con vừa ngồi ngay trước.", gon: "Y như con trước" },
  10: { biet: "Gáy sáng", tai: `Từ giờ mỗi con vào sau +${TAI.ga} Lực.`, gon: `Con sau +${TAI.ga} Lực` },
  11: { biet: "Giữ nhà", tai: "Lỡ tan hội vẫn giữ được nửa điểm.", gon: "Tan hội giữ nửa điểm" },
  12: { biet: "Heo đất", tai: `+${TAI.heo} Lực cho mỗi Lộc đang có.`, gon: `+${TAI.heo} Lực mỗi Lộc` },
};

// ---------- Mười hai tháng hội ----------

export const HOI = [
  { ten: "Hội Lim", mota: "Quan họ hát mở đầu năm." },
  { ten: "Hội chùa Hương", mota: "Đò xuôi suối Yến." },
  { ten: "Giỗ Tổ Hùng Vương", mota: "Mùng mười tháng ba, về đất Tổ." },
  { ten: "Hội Gióng", mota: "Trống trận ở Phù Đổng." },
  { ten: "Tết Đoan Ngọ", mota: "Rượu nếp, mận chua, giết sâu bọ." },
  { ten: "Hội đình Trà Cổ", mota: "Rước kiệu bên bờ biển." },
  { ten: "Rằm Vu Lan", mota: "Bông hồng cài áo." },
  { ten: "Tết Trung Thu", mota: "Đèn ông sao, múa lân, phá cỗ." },
  { ten: "Hội chùa Keo", mota: "Đua thuyền trên sông." },
  { ten: "Tết Cơm Mới", mota: "Lúa về đầy sân." },
  { ten: "Đông Chí", mota: "Đêm dài nhất trong năm." },
  { ten: "Giao Thừa", mota: "Đủ mười hai con về đón năm mới." },
];
export const TEN_THANG = ["Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Một", "Chạp"];
export const TEN_MUA = ["Xuân", "Hạ", "Thu", "Đông"];

/** Tháng cuối mỗi mùa là hội lớn, có thêm một trở ngại. */
export type LuatId = "gio" | "mua" | "ghe" | "voi" | "trong" | "im" | "co" | "kho" | "phai";
export const LUAT: Record<LuatId, { ten: string; mota: string }> = {
  gio: { ten: "Gió bấc", mota: "Không dùng được Quạt." },
  mua: { ten: "Mưa dột", mota: "Hàng giữa bị ướt, ngồi kín không được nhân Khí." },
  ghe: { ten: "Ghế gãy", mota: "Một ghế bị gãy, con của ghế đó không ngồi được." },
  voi: { ten: "Hội vội", mota: "Bớt 1 lượt." },
  trong: { ten: "Trống thủng", mota: "Lượt đầu chỉ được nửa điểm." },
  im: { ten: "Khách ngủ quên", mota: "Nhân vật ngồi đầu chiếu không giúp." },
  co: { ten: "Hết cỗ", mota: "Cấp của các con không tính." },
  kho: { ten: "Khách khó tính", mota: "Lượt chưa đủ 6 con chỉ được nửa điểm." },
  phai: { ten: "Áo phai màu", mota: "Cùng màu ngồi cạnh nhau không được thêm Khí." },
};
export const DS_LUAT = Object.keys(LUAT) as LuatId[];

// ---------- Hoa gắn trên lá ----------

export type Hoa3 = Extract<HoaId, "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong" | "gao">;
export const SO_HOA = { sen: 50, dao: 5, mai: 2, huongDuong: 15, quynhTu: 7, quynhNhan: 1.5 };
export const HOA: Record<Hoa3, { mota: string }> = {
  sen: { mota: `Ngồi vào: +${SO_HOA.sen} Lực.` },
  dao: { mota: `Ngồi vào: +${SO_HOA.dao} Khí.` },
  mai: { mota: `Ngồi vào: +${SO_HOA.mai} Lộc.` },
  lan: { mota: "Tài của con này làm hai lần." },
  cuc: { mota: "Trùng thì vẫn ngồi được vào ghế trống khác." },
  quynh: { mota: `Ngồi vào từ con thứ ${SO_HOA.quynhTu} trở đi thì Khí nhân 1,5.` },
  "huong-duong": { mota: `Mỗi lần ngồi, lá này mạnh thêm ${SO_HOA.huongDuong} Lực đến hết ván.` },
  gao: { mota: "Luôn đứng sẵn ngoài cổng lúc mở lượt." },
};
export const DS_HOA = Object.keys(HOA) as Hoa3[];

// ---------- Chợ ----------

export type GoiId = "goi-co" | "goi-hoa" | "goi-moi" | "goi-tien" | "goi-nhuom";
export const GOI: Record<GoiId, { ten: string; gia: number; mota: string }> = {
  "goi-co": { ten: "Mâm cỗ", gia: 4, mota: "Bày 3 phần cỗ, chọn 1 con để lên cấp." },
  "goi-hoa": { ten: "Gánh hoa", gia: 4, mota: "Chọn 1 trong 3 bông hoa, gắn ngay lên 2 trong 8 lá." },
  "goi-moi": { ten: "Thiệp mời", gia: 4, mota: "Bày 3 lá con giáp có sẵn hoa và mạnh thêm 40 Lực, thêm 1 lá vào bộ." },
  "goi-tien": { ten: "Tiễn khách", gia: 3, mota: "Bày 8 lá trong bộ, bỏ hẳn tối đa 3 lá." },
  "goi-nhuom": { ten: "Hũ nhuộm", gia: 4, mota: "Chọn 1 trong 3 màu, nhuộm tối đa 3 trong 8 lá sang màu đó." },
};
export const TI_LE_GOI: Record<GoiId, number> = { "goi-co": 28, "goi-hoa": 26, "goi-moi": 10, "goi-tien": 16, "goi-nhuom": 20 };
export const GIA_CO = 3;
export const TI_LE_MON = { khach: 70, co: 30 };
export const SO_LA_BAY = 8;
/** Số lá được chọn nhiều nhất trong các gói bày 8 lá. */
export const CHON_TOI_DA: Partial<Record<GoiId, number>> = { "goi-hoa": 2, "goi-tien": 3, "goi-nhuom": 3 };
export const LUC_LA_MOI = 40;

export const SO_CON = CON_GIAP.length;
