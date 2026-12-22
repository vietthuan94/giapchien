/**
 * Toàn bộ số liệu của game nằm ở đây. Muốn chỉnh độ khó, giá chợ hay sức mạnh
 * của một lá thì chỉ cần sửa file này.
 */

// ---------- Ngũ hành và con giáp ----------

export const HANH = ["hoa", "kim", "tho", "thuy", "moc"] as const;
export type Hanh = (typeof HANH)[number];

export const TEN_HANH: Record<Hanh, string> = { hoa: "Hỏa", kim: "Kim", tho: "Thổ", thuy: "Thủy", moc: "Mộc" };

/** Vòng tương sinh: Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy, Thủy sinh Mộc. */
export const VONG_SINH: Hanh[] = ["moc", "hoa", "tho", "kim", "thuy"];
export const hanhSinhRa = (h: Hanh): Hanh => VONG_SINH[(VONG_SINH.indexOf(h) + 1) % 5];

/** Con giáp đánh số 1 (Tý) đến 12 (Hợi), đúng như số in trên lá. */
export const CON_GIAP = [
  { chi: "Tý", con: "Chuột" },
  { chi: "Sửu", con: "Trâu" },
  { chi: "Dần", con: "Hổ" },
  { chi: "Mão", con: "Mèo" },
  { chi: "Thìn", con: "Rồng" },
  { chi: "Tỵ", con: "Rắn" },
  { chi: "Ngọ", con: "Ngựa" },
  { chi: "Mùi", con: "Dê" },
  { chi: "Thân", con: "Khỉ" },
  { chi: "Dậu", con: "Gà" },
  { chi: "Tuất", con: "Chó" },
  { chi: "Hợi", con: "Heo" },
];
export const tenChi = (so: number) => CON_GIAP[so - 1].chi;
export const tenCon = (so: number) => CON_GIAP[so - 1].con;

export const NHOM_NHI_HOP = [[1, 2], [3, 12], [4, 11], [5, 10], [6, 9], [7, 8]];
export const NHOM_TAM_HOP = [[9, 1, 5], [3, 7, 11], [6, 10, 2], [12, 4, 8]];
export const NHOM_TU_XUNG = [[1, 7, 4, 10], [3, 9, 6, 12], [5, 11, 2, 8]];
export const nhiHopVoi = (so: number) => NHOM_NHI_HOP.find((n) => n.includes(so))!.find((x) => x !== so)!;

// ---------- Combo ----------

export type ComboCungCon = "capDoi" | "boBa" | "tuQuy" | "nguQuy";
export type ComboGiap = "docHanh" | ComboCungCon | "nhiHop" | "tamHop" | "tuXung" | "nhiTam";
export type ComboHanh = "bo_kim" | "bo_moc" | "bo_thuy" | "bo_hoa" | "bo_tho" | "nguHanh" | "tuongSinh";
export type Combo = ComboGiap | ComboHanh;

export const COMBO: Record<Combo, { ten: string; luc: number; khi: number; capLuc: number; capKhi: number; mota: string }> = {
  docHanh: { ten: "Độc Hành", luc: 5, khi: 0, capLuc: 10, capKhi: 1, mota: "Không ghép được bộ nào, chỉ 1 lá cho điểm cao nhất được tính" },
  // Cùng con vật. Lực gốc giữ đủ thấp để luôn thua Nhị Hợp, Tam Hợp, Tứ Hành Xung có chính con đó (khi cùng cấp, cùng Khí).
  capDoi: { ten: "Cặp Đôi", luc: 5, khi: 0, capLuc: 5, capKhi: 1, mota: "2 lá cùng con vật" },
  boBa: { ten: "Bộ Ba", luc: 15, khi: 0, capLuc: 10, capKhi: 1, mota: "3 lá cùng con vật" },
  tuQuy: { ten: "Tứ Quý", luc: 30, khi: 0, capLuc: 15, capKhi: 1, mota: "4 lá cùng con vật" },
  nguQuy: { ten: "Ngũ Quý", luc: 50, khi: 0, capLuc: 20, capKhi: 1, mota: "5 lá cùng con vật" },
  nhiHop: { ten: "Nhị Hợp", luc: 15, khi: 0, capLuc: 10, capKhi: 1, mota: "2 con hợp nhau" },
  tamHop: { ten: "Tam Hợp", luc: 35, khi: 0, capLuc: 15, capKhi: 1, mota: "3 con cùng nhóm tam hợp" },
  tuXung: { ten: "Tứ Hành Xung", luc: 60, khi: 0, capLuc: 20, capKhi: 1, mota: "4 con cùng nhóm xung" },
  nhiTam: { ten: "Nhị Tam Hợp", luc: 70, khi: 0, capLuc: 25, capKhi: 1, mota: "Một Nhị Hợp và một Tam Hợp" },
  nguHanh: { ten: "Ngũ Hành", luc: 15, khi: 3, capLuc: 15, capKhi: 1, mota: "5 lá đủ 5 hành" },
  tuongSinh: { ten: "Ngũ Hành Tương Sinh", luc: 15, khi: 10, capLuc: 15, capKhi: 1, mota: "Đủ 5 hành, số tăng dần đi đúng vòng Mộc, Hỏa, Thổ, Kim, Thủy" },
  bo_kim: { ten: "Kiếm Phong Kim", luc: 50, khi: 5, capLuc: 25, capKhi: 1, mota: "5 lá Kim, thưởng 3 Lộc" },
  bo_moc: { ten: "Đại Lâm Mộc", luc: 50, khi: 5, capLuc: 25, capKhi: 1, mota: "5 lá Mộc, mỗi lá +1 số vĩnh viễn" },
  bo_thuy: { ten: "Đại Hải Thủy", luc: 50, khi: 5, capLuc: 25, capKhi: 1, mota: "5 lá Thủy, thêm 1 lần đổi" },
  bo_hoa: { ten: "Tích Lịch Hỏa", luc: 50, khi: 7, capLuc: 25, capKhi: 1, mota: "5 lá Hỏa, thêm 2 Khí" },
  bo_tho: { ten: "Thành Đầu Thổ", luc: 90, khi: 5, capLuc: 25, capKhi: 1, mota: "5 lá Thổ, thêm 40 Lực" },
};
export const THU_TU_COMBO: Combo[] = [
  "tuongSinh", "bo_hoa", "bo_tho", "bo_kim", "bo_moc", "bo_thuy", "nguHanh", "nhiTam", "tuXung", "tamHop", "nhiHop", "nguQuy", "tuQuy", "boBa", "capDoi", "docHanh",
];

// ---------- Khung một ván ----------

export const VAN = {
  soChang: 8,
  tay: 9,
  chonToiDa: 5,
  lanDanh: 4,
  lanDoi: 3,
  loc: 4,
  choChieu: 5,
  choTui: 2,
  /** Mốc điểm gốc của từng chặng. Màn Sáng, Chiều, Đêm nhân với heSoMan. */
  moc: [250, 600, 1200, 2100, 3400, 5200, 7600, 10500],
  heSoMan: [1, 1.5, 2],
  thuongMan: [3, 4, 5],
  /** Mỗi 5 Lộc để dành sinh 1 Lộc, tối đa ngần này. */
  laiMoi: 5,
  laiToiDa: 5,
  giaDoiHang: 2,
};
export const TEN_MAN = ["Sáng", "Chiều", "Đêm"];

/** Danh sách bộ bài. Hiện có một bộ, thêm bộ mới bằng cách thêm một dòng. */
export const BO_BAI = [
  { id: "giap-co", ten: "Bộ Giáp Cổ", mota: "60 lá: 12 con giáp, mỗi con đủ 5 hành.", hanh: [...HANH] as Hanh[], con: CON_GIAP.map((_, i) => i + 1) },
];

// ---------- Lá chức năng ----------

export type Hang = "thuong" | "quy" | "hiem";
export const TEN_HANG: Record<Hang, string> = { thuong: "Thường", quy: "Quý", hiem: "Hiếm" };
export const GIA_HANG: Record<Hang, number> = { thuong: 4, quy: 6, hiem: 8 };
export const TI_LE_HANG: Record<Hang, number> = { thuong: 60, quy: 32, hiem: 8 };

export type ChucNangId =
  | "tien-tri" | "dot-kich" | "tay-tran" | "xoay-can-khon" | "hoa-than" | "chu-cuoi" | "dam-cuoi-chuot" | "trang-quynh"
  | "co-tam" | "ong-dia" | "thach-sanh" | "mai-an-tiem" | "ong-tao" | "son-tinh" | "thuy-tinh" | "tho-ren"
  | "coc-kien-troi" | "thanh-giong" | "ly-thong" | "rong-tien";

export const CHUC_NANG: Record<ChucNangId, { ten: string; hang: Hang; mota: string }> = {
  "tien-tri": { ten: "Tiên Tri", hang: "thuong", mota: "Luôn thấy trước 3 lá sắp rút. Mỗi lần đánh +1 Khí." },
  "dot-kich": { ten: "Đột Kích", hang: "thuong", mota: "Lần đánh đầu tiên của mỗi màn +3 Khí." },
  "tay-tran": { ten: "Tẩy Trận", hang: "thuong", mota: "Thêm 1 lần đổi mỗi màn." },
  "xoay-can-khon": { ten: "Xoay Càn Khôn", hang: "quy", mota: "Trước mỗi lần đánh, được xoay 1 lá sang hành mà nó sinh ra, đến hết màn." },
  "hoa-than": { ten: "Hóa Thân Linh Thú", hang: "hiem", mota: "Lần đánh đầu tiên của mỗi màn, 1 lá trong bộ được coi là con giáp bất kỳ. Game tự chọn cách có lợi nhất." },
  "chu-cuoi": { ten: "Chú Cuội", hang: "thuong", mota: "Độc Hành +6 Khí." },
  "dam-cuoi-chuot": { ten: "Đám Cưới Chuột", hang: "thuong", mota: "Bộ ăn điểm có Tý hoặc Sửu thì +3 Khí." },
  "trang-quynh": { ten: "Trạng Quỳnh", hang: "thuong", mota: "Đánh đúng 3 lá thì +20 Lực và +2 Khí." },
  "co-tam": { ten: "Cô Tấm", hang: "thuong", mota: "Qua màn, mỗi lần đổi chưa dùng cho 2 Lộc." },
  "ong-dia": { ten: "Ông Địa", hang: "thuong", mota: "Món đầu tiên mua trong mỗi phiên chợ giảm nửa giá." },
  "thach-sanh": { ten: "Thạch Sanh", hang: "quy", mota: "Lá thừa trong bộ cũng cộng số vào Lực. Mỗi lá thừa thêm 8 Lực." },
  "mai-an-tiem": { ten: "Mai An Tiêm", hang: "quy", mota: "Mỗi lá Mộc ăn điểm được +1 số vĩnh viễn và +5 Lực." },
  "ong-tao": { ten: "Ông Táo", hang: "quy", mota: "Mỗi lá Hỏa còn giữ trên tay +1 Khí." },
  "son-tinh": { ten: "Sơn Tinh", hang: "quy", mota: "Mỗi lá Thổ ăn điểm +15 Lực. Ngồi cùng Thủy Tinh thì gấp đôi." },
  "thuy-tinh": { ten: "Thủy Tinh", hang: "quy", mota: "Mỗi lá Thủy bị đổi bỏ làm lá này mạnh thêm 5 Lực vĩnh viễn. Ngồi cùng Sơn Tinh thì gấp đôi." },
  "tho-ren": { ten: "Thợ Rèn", hang: "quy", mota: "Mỗi lá Kim ăn điểm +1 Khí, và có 1 phần 3 cơ hội cho 1 Lộc." },
  "coc-kien-troi": { ten: "Cóc Kiện Trời", hang: "quy", mota: "Hết lượt mà đạt từ 75% mốc thì vẫn qua màn, sau đó Cóc rời chiếu." },
  "thanh-giong": { ten: "Thánh Gióng", hang: "hiem", mota: "Mỗi màn vượt qua, lớn thêm 1 Khí." },
  "ly-thong": { ten: "Lý Thông", hang: "hiem", mota: "Cướp công: cho thêm đúng số Lực và Khí mà lá ngay bên trái vừa cho." },
  "rong-tien": { ten: "Con Rồng Cháu Tiên", hang: "hiem", mota: "Bộ ăn điểm có Thìn hoặc Dậu thì nhân đôi Khí." },
};
export const DS_CHUC_NANG = Object.keys(CHUC_NANG) as ChucNangId[];

/** Con số của từng lá chức năng, để chung một chỗ cho dễ chỉnh. Sửa số ở đây thì sửa cả câu mô tả phía trên. */
export const SO_CHUC_NANG = {
  tienTriKhi: 1, dotKichKhi: 3, cuoiKhi: 6, chuotKhi: 3, quynhLuc: 20, quynhKhi: 2, tamLoc: 2, thachSanhLuc: 8,
  tiemLuc: 5, taoKhi: 1, sonTinhLuc: 15, thuyTinhLuc: 5, renKhi: 1, cocTiLe: 0.75, giongKhi: 1, rongNhan: 2,
};

// ---------- Lá ngũ hành (nâng combo) ----------

export type NguHanhId = Hanh | "thai-cuc";
export const LA_NGU_HANH: Record<NguHanhId, { ten: string; nang: Combo[]; mota: string }> = {
  kim: { ten: "Kim", nang: ["bo_kim", "tuXung", "tuQuy"], mota: "Nâng 1 cấp Kiếm Phong Kim, Tứ Hành Xung và Tứ Quý." },
  moc: { ten: "Mộc", nang: ["bo_moc", "tamHop", "boBa"], mota: "Nâng 1 cấp Đại Lâm Mộc, Tam Hợp và Bộ Ba." },
  thuy: { ten: "Thủy", nang: ["bo_thuy", "nhiHop"], mota: "Nâng 1 cấp Nhị Hợp và Đại Hải Thủy." },
  hoa: { ten: "Hỏa", nang: ["bo_hoa", "nhiTam", "nguQuy"], mota: "Nâng 1 cấp Tích Lịch Hỏa, Nhị Tam Hợp và Ngũ Quý." },
  tho: { ten: "Thổ", nang: ["bo_tho", "docHanh", "capDoi"], mota: "Nâng 1 cấp Thành Đầu Thổ, Độc Hành và Cặp Đôi." },
  "thai-cuc": { ten: "Thái Cực", nang: ["nguHanh", "tuongSinh"], mota: "Nâng 1 cấp Ngũ Hành và Ngũ Hành Tương Sinh." },
};
export const DS_NGU_HANH = Object.keys(LA_NGU_HANH) as NguHanhId[];

// ---------- Lá hoa (gắn lên lá bài) ----------

export type HoaId =
  | "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong" | "phuong" | "sung" | "sim" | "gao" | "ban";
export const HOA: Record<HoaId, { ten: string; mota: string }> = {
  sen: { ten: "Hoa Sen", mota: "Ăn điểm: +20 Lực." },
  dao: { ten: "Hoa Đào", mota: "Ăn điểm: +2 Khí." },
  mai: { ten: "Hoa Mai", mota: "Ăn điểm: +2 Lộc." },
  lan: { ten: "Hoa Lan", mota: "Lá này ăn điểm hai lần." },
  cuc: { ten: "Hoa Cúc", mota: "Khi đếm hành, lá này được coi là hành nào cũng được." },
  quynh: { ten: "Hoa Quỳnh", mota: "Nở về đêm: ăn điểm ở màn Đêm thì nhân đôi Khí." },
  "huong-duong": { ten: "Hướng Dương", mota: "Mỗi lần ăn điểm, số trên lá +2 vĩnh viễn." },
  phuong: { ten: "Hoa Phượng", mota: "Ăn điểm: +50 Lực. Sau 3 lần thì hoa rụng." },
  sung: { ten: "Hoa Súng", mota: "Còn giữ trên tay khi đánh: +1 Khí." },
  sim: { ten: "Hoa Sim", mota: "Khi bị đổi bỏ, rút thêm 2 lá." },
  gao: { ten: "Hoa Gạo", mota: "Luôn có trên tay lúc mở màn." },
  ban: { ten: "Hoa Ban", mota: "Đánh ra thì quay lại tay, mỗi màn một lần." },
};
export const DS_HOA = Object.keys(HOA) as HoaId[];
export const SO_HOA = { senLuc: 20, daoKhi: 2, maiLoc: 2, quynhNhan: 2, huongDuong: 2, phuongLuc: 50, phuongLan: 3, sungKhi: 1, simRut: 2 };

// ---------- Boss: 12 con giáp gác màn Đêm ----------

export const BOSS: Record<number, { luat: string }> = {
  1: { luat: "Sau mỗi lần đánh, mất ngẫu nhiên 1 lá trên tay." },
  2: { luat: "Lực của combo giảm một nửa." },
  3: { luat: "Lá chức năng ngồi đầu chiếu không hoạt động." },
  4: { luat: "Lá mới rút nằm úp cho đến lần đánh sau." },
  5: { luat: "Một hành không được tính Khí." },
  6: { luat: "Combo đã đánh trong màn thì lần sau không còn Lực combo." },
  7: { luat: "Đánh ít hơn 4 lá chỉ được nửa điểm." },
  8: { luat: "Số trên lá không cộng vào Lực." },
  9: { luat: "Sau mỗi lần đánh, 2 lá trên tay đổi hành ngẫu nhiên." },
  10: { luat: "Lần đánh đầu tiên bắt đầu với 1 Khí." },
  11: { luat: "Hoa trên lá không hoạt động." },
  12: { luat: "Mỗi lá đánh ra tốn 1 Lộc, hết Lộc thì thôi." },
};

// ---------- Bùa (mua một lần, dùng cả ván) ----------

export type BuaId = "trong-dong" | "quat-mo" | "chieu-cap" | "tay-nai" | "don-ganh" | "ong-heo" | "non-quai-thao" | "loa-phuong";
export const BUA: Record<BuaId, { ten: string; mota: string }> = {
  "trong-dong": { ten: "Trống Đồng", mota: "Thêm 1 lần đánh mỗi màn." },
  "quat-mo": { ten: "Quạt Mo", mota: "Thêm 1 lần đổi mỗi màn." },
  "chieu-cap": { ten: "Chiếu Cạp Điều", mota: "Thêm 1 chỗ ngồi trên chiếu." },
  "tay-nai": { ten: "Tay Nải", mota: "Thêm 1 chỗ trong túi." },
  "don-ganh": { ten: "Đòn Gánh", mota: "Mọi thứ trong chợ giảm một phần tư giá." },
  "ong-heo": { ten: "Ống Heo", mota: "Tiền lãi tối đa tăng từ 5 lên 10 Lộc." },
  "non-quai-thao": { ten: "Nón Quai Thao", mota: "Cầm thêm 1 lá trên tay." },
  "loa-phuong": { ten: "Loa Phường", mota: "Đổi hàng ở chợ rẻ hơn 2 Lộc." },
};
export const DS_BUA = Object.keys(BUA) as BuaId[];
export const GIA_BUA = 10;

// ---------- Gói ----------

export type GoiId = "goi-hoa" | "goi-hanh" | "goi-khach" | "goi-giap";
export const GOI: Record<GoiId, { ten: string; xem: number; gia: number; mota: string }> = {
  "goi-hoa": { ten: "Gói Hoa", xem: 3, gia: 4, mota: "Mở ra 3 lá hoa, lấy 1." },
  "goi-hanh": { ten: "Gói Ngũ Hành", xem: 3, gia: 4, mota: "Mở ra 3 lá ngũ hành, dùng ngay 1." },
  "goi-khach": { ten: "Gói Chức Năng", xem: 2, gia: 5, mota: "Mở ra 2 lá chức năng, lấy 1." },
  "goi-giap": { ten: "Gói Con Giáp", xem: 3, gia: 4, mota: "Mở ra 3 lá con giáp, thêm 1 vào bộ bài. Có lá mang sẵn hoa." },
};
export const TI_LE_GOI: Record<GoiId, number> = { "goi-hoa": 30, "goi-hanh": 32, "goi-khach": 14, "goi-giap": 24 };
export const GIA_LE = { nguHanh: 3, hoa: 3 };
export const TI_LE_HANG_LE = { chucNang: 66, nguHanh: 17, hoa: 17 };

// ---------- Quà khi bỏ qua màn ----------

export type QuaId = "loc" | "goi-hoa" | "goi-hanh" | "khach-free" | "them-danh" | "nang-combo";
export const QUA: Record<QuaId, { ten: string; mota: string }> = {
  loc: { ten: "Lì xì", mota: "Nhận ngay 8 Lộc." },
  "goi-hoa": { ten: "Hoa tặng", mota: "Mở ngay một Gói Hoa." },
  "goi-hanh": { ten: "Khí tặng", mota: "Mở ngay một Gói Ngũ Hành." },
  "khach-free": { ten: "Khách quý", mota: "Phiên chợ tới, lá chức năng không mất tiền." },
  "them-danh": { ten: "Tiếp sức", mota: "Màn tới thêm 1 lần đánh và 1 lần đổi." },
  "nang-combo": { ten: "Luyện công", mota: "Combo bạn hay đánh nhất lên 2 cấp." },
};
export const DS_QUA = Object.keys(QUA) as QuaId[];
export const QUA_LOC = 8;
