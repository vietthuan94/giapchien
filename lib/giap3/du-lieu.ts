/**
 * Toàn bộ số liệu của Giáp 3: gọi mười hai con giáp vào hội làng.
 * Mỗi con có đúng một ghế. Lật bài, chọn con cho ngồi, trùng hết thì tan hội.
 */
import { CON_GIAP, type ChucNangId, type Hang, type HoaId } from "../giap/du-lieu.ts";

export const SO = {
  soThang: 12,
  /** Mỗi con giáp có ngần này lá lúc mở ván. */
  banSao: 3,
  boToiThieu: 18,
  luot: 3,
  quat: 1,
  lat: 2,
  loc: 4,
  choChieu: 5,
  lucGoc: 10,
  khiGoc: 1,
  capLuc: 20,
  capKhi: 1,
  nhanHang: 2,
  nhanTron: 2,
  moc: [1200, 2500, 3600, 7500, 12000, 17000, 28000, 38000, 48000, 75000, 100000, 125000],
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

/** Ba hàng ghế, mỗi hàng bốn con theo đúng thứ tự con giáp. Màu của hàng là nền lá. */
export const HANG_GHE = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
export const NEN_HANG = ["kim", "moc", "thuy"] as const;
export const hangCua = (so: number) => Math.floor((so - 1) / 4);
export const cotCua = (so: number) => (so - 1) % 4;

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
  7: { biet: "Phi nhanh", tai: "Lần lật kế tiếp mở 3 lá thay vì 2.", gon: "Lật kế mở 3 lá" },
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
export type LuatId = "gio" | "mua" | "ghe" | "voi" | "trong" | "im" | "co" | "kho";
export const LUAT: Record<LuatId, { ten: string; mota: string }> = {
  gio: { ten: "Gió bấc", mota: "Không dùng được Quạt." },
  mua: { ten: "Mưa dột", mota: "Hàng giữa bị ướt, ngồi kín không được nhân Khí." },
  ghe: { ten: "Ghế gãy", mota: "Một ghế bị gãy, con của ghế đó không ngồi được." },
  voi: { ten: "Hội vội", mota: "Bớt 1 lượt." },
  trong: { ten: "Trống thủng", mota: "Lượt đầu chỉ được nửa điểm." },
  im: { ten: "Khách ngủ quên", mota: "Nhân vật ngồi đầu chiếu không giúp." },
  co: { ten: "Hết cỗ", mota: "Cấp của các con không tính." },
  kho: { ten: "Khách khó tính", mota: "Lượt chưa đủ 6 con chỉ được nửa điểm." },
};
export const DS_LUAT = Object.keys(LUAT) as LuatId[];

// ---------- Nhân vật dân gian ngồi trên chiếu ----------

const S = {
  dotKichKhi: 8, tayTranQuat: 2, chuotKhi: 8, quynhCon: 5, quynhNhan: 3, tamLoc: 2, tiemLon: 15, taoTu: 6, taoKhi: 3, sonTinhLuc: 25, thuyTinhLuc: 25,
  renLuc: 60, renLoc: 1, cocPhanTram: 70, giongKhi: 3, rongNhan: 3, cotNhan: 1.5, sanhLuot: 1,
};
export const SO_KHACH = S;
/** Tên và tranh lấy của Giáp 1, ở đây chỉ có tác dụng mới. */
export const KHACH: Record<ChucNangId, { hang: Hang; mota: string }> = {
  "tien-tri": { hang: "quy", mota: "Luôn thấy trước một lá sắp lật." },
  "dot-kich": { hang: "thuong", mota: `Lượt đầu tiên của mỗi hội +${S.dotKichKhi} Khí.` },
  "tay-tran": { hang: "thuong", mota: `Thêm ${S.tayTranQuat} cái Quạt mỗi hội.` },
  "xoay-can-khon": { hang: "hiem", mota: "Ngồi kín một cột dọc 3 con thì Khí cũng được nhân 1,5." },
  "hoa-than": { hang: "quy", mota: "Rồng trùng thì ngồi được vào ghế trống khác." },
  "chu-cuoi": { hang: "hiem", mota: "Mỗi hội một lần, tan hội vẫn được tính như đã Chốt." },
  "dam-cuoi-chuot": { hang: "thuong", mota: `Chuột ngồi vào thì +${S.chuotKhi} Khí.` },
  "trang-quynh": { hang: "quy", mota: `Chốt khi có từ ${S.quynhCon} con trở xuống thì Khí nhân ${S.quynhNhan}.` },
  "co-tam": { hang: "thuong", mota: `Hết hội, mỗi Quạt chưa dùng cho ${S.tamLoc} Lộc.` },
  "ong-dia": { hang: "thuong", mota: "Món đầu tiên mua trong mỗi phiên chợ giảm nửa giá." },
  "thach-sanh": { hang: "hiem", mota: `Thêm ${S.sanhLuot} lượt mỗi hội.` },
  "mai-an-tiem": { hang: "thuong", mota: `Mỗi lần Chốt, lá này mạnh thêm ${S.tiemLon} Lực đến hết ván.` },
  "ong-tao": { hang: "thuong", mota: `Từ con thứ ${S.taoTu} trở đi, mỗi con ngồi vào +${S.taoKhi} Khí.` },
  "son-tinh": { hang: "thuong", mota: `Mỗi con hàng trên cùng +${S.sonTinhLuc} Lực. Có Thủy Tinh thì gấp đôi.` },
  "thuy-tinh": { hang: "thuong", mota: `Mỗi con hàng dưới cùng +${S.thuyTinhLuc} Lực. Có Sơn Tinh thì gấp đôi.` },
  "tho-ren": { hang: "thuong", mota: `Mỗi hàng ngồi kín cho thêm ${S.renLuc} Lực và ${S.renLoc} Lộc.` },
  "coc-kien-troi": { hang: "quy", mota: `Hết lượt mà đạt từ ${S.cocPhanTram}% mốc thì vẫn qua, sau đó Cóc rời chiếu.` },
  "thanh-giong": { hang: "quy", mota: `Mỗi hội vượt qua, lớn thêm ${S.giongKhi} Khí.` },
  "ly-thong": { hang: "hiem", mota: "Cướp công: làm y như nhân vật ngồi ngay bên trái." },
  "rong-tien": { hang: "hiem", mota: `Ngồi kín hàng thì Khí nhân ${S.rongNhan} thay vì ${SO.nhanHang}.` },
};
export const DS_KHACH = Object.keys(KHACH) as ChucNangId[];
export const GIA_HANG: Record<Hang, number> = { thuong: 4, quy: 6, hiem: 8 };
export const TI_LE_HANG: Record<Hang, number> = { thuong: 62, quy: 28, hiem: 10 };

// ---------- Hoa gắn trên lá ----------

export type Hoa3 = Extract<HoaId, "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong" | "gao">;
export const SO_HOA = { sen: 50, dao: 5, mai: 2, huongDuong: 15, quynhTu: 8, quynhNhan: 1.5 };
export const HOA: Record<Hoa3, { mota: string }> = {
  sen: { mota: `Ngồi vào: +${SO_HOA.sen} Lực.` },
  dao: { mota: `Ngồi vào: +${SO_HOA.dao} Khí.` },
  mai: { mota: `Ngồi vào: +${SO_HOA.mai} Lộc.` },
  lan: { mota: "Tài của con này làm hai lần." },
  cuc: { mota: "Trùng thì vẫn ngồi được vào ghế trống khác." },
  quynh: { mota: `Ngồi vào từ con thứ ${SO_HOA.quynhTu} trở đi thì Khí nhân 1,5.` },
  "huong-duong": { mota: `Mỗi lần ngồi, lá này mạnh thêm ${SO_HOA.huongDuong} Lực đến hết ván.` },
  gao: { mota: "Luôn có mặt trong lần lật đầu tiên của lượt." },
};
export const DS_HOA = Object.keys(HOA) as Hoa3[];

// ---------- Chợ ----------

export type GoiId = "goi-co" | "goi-hoa" | "goi-moi" | "goi-tien";
export const GOI: Record<GoiId, { ten: string; gia: number; mota: string }> = {
  "goi-co": { ten: "Mâm cỗ", gia: 4, mota: "Bày 3 phần cỗ, chọn 1 con để lên cấp." },
  "goi-hoa": { ten: "Gánh hoa", gia: 4, mota: "Chọn 1 trong 3 bông hoa, gắn ngay lên 1 trong 8 lá." },
  "goi-moi": { ten: "Thiệp mời", gia: 4, mota: "Bày 3 lá con giáp có sẵn hoa, thêm 1 lá vào bộ." },
  "goi-tien": { ten: "Tiễn khách", gia: 3, mota: "Bày 8 lá trong bộ, bỏ hẳn 1 lá để đỡ bị trùng." },
};
export const TI_LE_GOI: Record<GoiId, number> = { "goi-co": 32, "goi-hoa": 30, "goi-moi": 14, "goi-tien": 24 };
export const GIA_CO = 3;
export const TI_LE_MON = { khach: 62, co: 38 };
export const SO_LA_BAY = 8;

export const SO_CON = CON_GIAP.length;
