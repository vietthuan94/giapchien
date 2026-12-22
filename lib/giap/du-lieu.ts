/**
 * Toàn bộ số liệu gốc của game nằm ở đây. Muốn chỉnh độ khó, giá chợ hay sức mạnh
 * của một lá thì chỉ cần sửa file này. Những gì chủ game sửa trên trang /quan-ly
 * được chinh-sua.ts chép đè lên các bảng này lúc chạy, nên câu mô tả lấy số từ
 * biến (get mota) thay vì gõ tay.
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

export type ComboGiap = "docHanh" | "nhiHop" | "songNhi" | "tamHop" | "tuXung" | "nhiTam" | "nguQuy";
/** Combo tính theo hành của lá, đi kèm được với một combo con giáp. */
export type ComboHanh = "dongHanh";
export type Combo = ComboGiap | ComboHanh;

export const COMBO: Record<Combo, { ten: string; luc: number; khi: number; capLuc: number; capKhi: number; mota: string }> = {
  docHanh: { ten: "Độc Hành", luc: 5, khi: 0, capLuc: 10, capKhi: 1, mota: "Không ghép được bộ nào, chỉ 1 lá cho điểm cao nhất được tính" },
  nhiHop: { ten: "Nhị Hợp", luc: 15, khi: 0, capLuc: 10, capKhi: 1, mota: "2 con hợp nhau" },
  // Khoảng 7 trong 10 tay 9 lá có sẵn bộ này, nên Lực gốc thấp, chỉ hơn Nhị Hợp nhờ 4 lá ăn điểm và Khí cộng thêm.
  songNhi: { ten: "Song Nhị Hợp", luc: 15, khi: 1, capLuc: 15, capKhi: 1, mota: "2 cặp Nhị Hợp, giống nhau cũng được, cộng thêm Khí" },
  tamHop: { ten: "Tam Hợp", luc: 35, khi: 0, capLuc: 15, capKhi: 1, mota: "3 con cùng nhóm tam hợp" },
  tuXung: { ten: "Tứ Hành Xung", luc: 60, khi: 0, capLuc: 20, capKhi: 1, mota: "4 con cùng nhóm xung" },
  nhiTam: { ten: "Nhị Tam Hợp", luc: 70, khi: 0, capLuc: 25, capKhi: 1, mota: "Một Nhị Hợp và một Tam Hợp" },
  // Bộ bài gốc chỉ có 5 lá mỗi con, khác hành nhau, nên gần như không có số lá cùng hành: Khí cộng thêm phải cao.
  nguQuy: { ten: "Ngũ Quý", luc: 65, khi: 9, capLuc: 25, capKhi: 1, mota: "5 lá cùng con vật, rất hiếm, cộng thêm nhiều Khí" },
  dongHanh: { ten: "Đồng Hành", luc: 60, khi: 5, capLuc: 25, capKhi: 1, mota: "5 lá cùng hành, tính kèm được một combo con giáp" },
};
/**
 * Thứ hạng từ cao xuống thấp. Các lá ghép được nhiều combo con giáp thì tính combo đứng trước, không so điểm.
 * Song Nhị Hợp đứng trên Tam Hợp vì có 4 lá ăn điểm, khi có cả hai thì thường cao điểm hơn.
 */
export const THU_TU_COMBO: Combo[] = [
  "nguQuy", "dongHanh", "nhiTam", "tuXung", "songNhi", "tamHop", "nhiHop", "docHanh",
];

/** Combo con giáp lấy Khí từ số lá cùng hành rồi cộng `khi`. Đồng Hành có Khí riêng. */
export const khiTheoLa = (c: Combo) => c !== "dongHanh";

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
  moc: [250, 600, 1100, 1750, 2600, 3800, 5500, 7800],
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

const nhan = (n: number) => (n === 2 ? "nhân đôi" : `nhân ${n}`);

export const CHUC_NANG: Record<ChucNangId, { ten: string; hang: Hang; readonly mota: string }> = {
  "tien-tri": { ten: "Tiên Tri", hang: "thuong", get mota() { return `Luôn thấy trước ${S.tienTriXem} lá sắp rút. Mỗi lần đánh +${S.tienTriKhi} Khí.`; } },
  "dot-kich": { ten: "Đột Kích", hang: "thuong", get mota() { return `Lần đánh đầu tiên của mỗi màn +${S.dotKichKhi} Khí.`; } },
  "tay-tran": { ten: "Tẩy Trận", hang: "thuong", get mota() { return `Thêm ${S.tayTranDoi} lần đổi mỗi màn.`; } },
  "xoay-can-khon": { ten: "Xoay Càn Khôn", hang: "quy", mota: "Trước mỗi lần đánh, được xoay 1 lá sang hành mà nó sinh ra, đến hết màn." },
  "hoa-than": { ten: "Hóa Thân Linh Thú", hang: "hiem", mota: "Lần đánh đầu tiên của mỗi màn, 1 lá được coi là con giáp bất kỳ để ghép thành combo cao nhất." },
  "chu-cuoi": { ten: "Chú Cuội", hang: "thuong", get mota() { return `Đánh ${COMBO.docHanh.ten} (không ghép được bộ nào) thì +${S.cuoiKhi} Khí.`; } },
  "dam-cuoi-chuot": { ten: "Đám Cưới Chuột", hang: "thuong", get mota() { return `Bộ ăn điểm có Tý hoặc Sửu thì +${S.chuotKhi} Khí.`; } },
  "trang-quynh": { ten: "Trạng Quỳnh", hang: "thuong", get mota() { return `Đánh đúng 3 lá thì +${S.quynhLuc} Lực và +${S.quynhKhi} Khí.`; } },
  "co-tam": { ten: "Cô Tấm", hang: "thuong", get mota() { return `Qua màn, mỗi lần đổi chưa dùng cho ${S.tamLoc} Lộc.`; } },
  "ong-dia": { ten: "Ông Địa", hang: "thuong", mota: "Món đầu tiên mua trong mỗi phiên chợ giảm nửa giá." },
  "thach-sanh": { ten: "Thạch Sanh", hang: "quy", get mota() { return `Lá thừa trong bộ cũng cộng số vào Lực. Mỗi lá thừa thêm ${S.thachSanhLuc} Lực.`; } },
  "mai-an-tiem": { ten: "Mai An Tiêm", hang: "quy", get mota() { return `Mỗi lá Mộc ăn điểm được +1 số vĩnh viễn và +${S.tiemLuc} Lực.`; } },
  "ong-tao": { ten: "Ông Táo", hang: "quy", get mota() { return `Mỗi lá Hỏa còn giữ trên tay +${S.taoKhi} Khí.`; } },
  "son-tinh": { ten: "Sơn Tinh", hang: "quy", get mota() { return `Mỗi lá Thổ ăn điểm +${S.sonTinhLuc} Lực. Ngồi cùng ${CHUC_NANG["thuy-tinh"].ten} thì gấp đôi.`; } },
  "thuy-tinh": { ten: "Thủy Tinh", hang: "quy", get mota() { return `Mỗi lá Thủy bị đổi bỏ làm lá này mạnh thêm ${S.thuyTinhLuc} Lực vĩnh viễn. Ngồi cùng ${CHUC_NANG["son-tinh"].ten} thì gấp đôi.`; } },
  "tho-ren": { ten: "Thợ Rèn", hang: "quy", get mota() { return `Mỗi lá Kim ăn điểm +${S.renKhi} Khí, và có 1 phần 3 cơ hội cho 1 Lộc.`; } },
  "coc-kien-troi": { ten: "Cóc Kiện Trời", hang: "quy", get mota() { return `Hết lượt mà đạt từ ${S.cocPhanTram}% mốc thì vẫn qua màn, sau đó Cóc rời chiếu.`; } },
  "thanh-giong": { ten: "Thánh Gióng", hang: "hiem", get mota() { return `Mỗi màn vượt qua, lớn thêm ${S.giongKhi} Khí.`; } },
  "ly-thong": { ten: "Lý Thông", hang: "hiem", mota: "Cướp công: cho thêm đúng số Lực và Khí mà lá ngay bên trái vừa cho." },
  "rong-tien": { ten: "Con Rồng Cháu Tiên", hang: "hiem", get mota() { return `Bộ ăn điểm có Thìn hoặc Dậu thì ${nhan(S.rongNhan)} Khí.`; } },
};
export const DS_CHUC_NANG = Object.keys(CHUC_NANG) as ChucNangId[];

/** Con số của từng lá chức năng, để chung một chỗ cho dễ chỉnh. Câu mô tả phía trên tự đổi theo. */
export const SO_CHUC_NANG = {
  tienTriXem: 3, tienTriKhi: 1, tayTranDoi: 1, dotKichKhi: 3, cuoiKhi: 10, chuotKhi: 3, quynhLuc: 20, quynhKhi: 2, tamLoc: 2, thachSanhLuc: 8,
  tiemLuc: 5, taoKhi: 1, sonTinhLuc: 15, thuyTinhLuc: 5, renKhi: 1, cocPhanTram: 75, giongKhi: 1, rongNhan: 2,
};
const S = SO_CHUC_NANG;

// ---------- Lá ngũ hành (nâng combo) ----------

export type NguHanhId = Hanh | "thai-cuc";
const nang = (ds: Combo[]) => {
  const ten = ds.map((c) => COMBO[c].ten);
  return `Nâng 1 cấp ${ten.join(" và ")}.`;
};

export const LA_NGU_HANH: Record<NguHanhId, { ten: string; nang: Combo[]; readonly mota: string }> = {
  kim: { ten: "Kim", nang: ["tuXung"], get mota() { return nang(this.nang); } },
  moc: { ten: "Mộc", nang: ["tamHop"], get mota() { return nang(this.nang); } },
  thuy: { ten: "Thủy", nang: ["nhiHop", "songNhi"], get mota() { return nang(this.nang); } },
  hoa: { ten: "Hỏa", nang: ["nhiTam"], get mota() { return nang(this.nang); } },
  tho: { ten: "Thổ", nang: ["docHanh", "nguQuy"], get mota() { return nang(this.nang); } },
  "thai-cuc": { ten: "Thái Cực", nang: ["dongHanh"], get mota() { return nang(this.nang); } },
};
export const DS_NGU_HANH = Object.keys(LA_NGU_HANH) as NguHanhId[];

// ---------- Lá hoa (gắn lên lá bài) ----------

export type HoaId =
  | "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong" | "phuong" | "sung" | "sim" | "gao" | "ban";
export const HOA: Record<HoaId, { ten: string; readonly mota: string }> = {
  sen: { ten: "Hoa Sen", get mota() { return `Ăn điểm: +${SO_HOA.senLuc} Lực.`; } },
  dao: { ten: "Hoa Đào", get mota() { return `Ăn điểm: +${SO_HOA.daoKhi} Khí.`; } },
  mai: { ten: "Hoa Mai", get mota() { return `Ăn điểm: +${SO_HOA.maiLoc} Lộc.`; } },
  lan: { ten: "Hoa Lan", mota: "Lá này ăn điểm hai lần." },
  cuc: { ten: "Hoa Cúc", mota: "Khi đếm hành, lá này được coi là hành nào cũng được." },
  quynh: { ten: "Hoa Quỳnh", get mota() { return `Nở về đêm: ăn điểm ở màn Đêm thì ${nhan(SO_HOA.quynhNhan)} Khí.`; } },
  "huong-duong": { ten: "Hướng Dương", get mota() { return `Mỗi lần ăn điểm, số trên lá +${SO_HOA.huongDuong} vĩnh viễn.`; } },
  phuong: { ten: "Hoa Phượng", get mota() { return `Ăn điểm: +${SO_HOA.phuongLuc} Lực. Sau ${SO_HOA.phuongLan} lần thì hoa rụng.`; } },
  sung: { ten: "Hoa Súng", get mota() { return `Còn giữ trên tay khi đánh: +${SO_HOA.sungKhi} Khí.`; } },
  sim: { ten: "Hoa Sim", get mota() { return `Khi bị đổi bỏ, rút thêm ${SO_HOA.simRut} lá.`; } },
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

// ---------- Nạp âm (mua một lần, dùng cả ván) ----------

/** Tác dụng của nạp âm. Một tác dụng có thể dùng chung cho 1 đến 3 nạp âm, mua nhiều lá cùng tác dụng thì cộng dồn. */
export type TacDung =
  | "danh" | "doi" | "tay" | "chieu" | "tui" | "giam" | "lai" | "doiHang" | "thuong" | "goi" | "mocDem"
  | "lucHanh" | "khiHanh" | "khiCon" | "lucDanh" | "khiDem" | "khiCuoi";
export type NapAmId =
  | "hai-trung-kim" | "lu-trung-hoa" | "dai-lam-moc" | "lo-bang-tho" | "kiem-phong-kim" | "son-dau-hoa"
  | "gian-ha-thuy" | "thanh-dau-tho" | "bach-lap-kim" | "duong-lieu-moc" | "tuyen-trung-thuy" | "oc-thuong-tho"
  | "tich-lich-hoa" | "tung-bach-moc" | "truong-luu-thuy" | "sa-trung-kim" | "son-ha-hoa" | "binh-dia-moc"
  | "bich-thuong-tho" | "kim-bach-kim" | "phuc-dang-hoa" | "thien-ha-thuy" | "dai-trach-tho" | "thoa-xuyen-kim"
  | "tang-do-moc" | "dai-khe-thuy" | "sa-trung-tho" | "thien-thuong-hoa" | "thach-luu-moc" | "dai-hai-thuy";
export type NapAm = {
  ten: string; nghia: string; hanh: Hanh; tacDung: TacDung; so: number;
  /** Hai con giáp và hai năm can chi mang nạp âm này. */
  readonly con: [number, number]; readonly nam: [string, string]; readonly mota: string;
};

/** Câu mô tả của từng tác dụng, cùng tên và giới hạn của con số khi sửa trên /quan-ly. */
export const TAC_DUNG: Record<TacDung, { nhan: string; max: number; mota: (n: NapAm) => string }> = {
  danh: { nhan: "Số lần đánh thêm", max: 9, mota: (n) => `Thêm ${n.so} lần đánh mỗi màn.` },
  doi: { nhan: "Số lần đổi thêm", max: 9, mota: (n) => `Thêm ${n.so} lần đổi mỗi màn.` },
  tay: { nhan: "Số lá cầm thêm", max: 3, mota: (n) => `Cầm thêm ${n.so} lá trên tay.` },
  chieu: { nhan: "Số chỗ thêm trên chiếu", max: 3, mota: (n) => `Thêm ${n.so} chỗ ngồi trên chiếu.` },
  tui: { nhan: "Số chỗ thêm trong túi", max: 3, mota: (n) => `Thêm ${n.so} chỗ trong túi.` },
  giam: { nhan: "Phần trăm giảm giá", max: 90, mota: (n) => `Mọi thứ trong chợ giảm ${n.so}% giá.` },
  lai: { nhan: "Lãi tối đa thêm (Lộc)", max: 50, mota: (n) => `Tiền lãi tối đa mỗi màn tăng thêm ${n.so} Lộc.` },
  doiHang: { nhan: "Lộc được bớt", max: 9, mota: (n) => `Đổi hàng ở chợ rẻ hơn ${n.so} Lộc.` },
  thuong: { nhan: "Lộc mỗi màn", max: 20, mota: (n) => `Mỗi màn vượt qua thưởng thêm ${n.so} Lộc.` },
  goi: { nhan: "Số lá xem thêm", max: 2, mota: (n) => `Mỗi gói mở ra thêm ${n.so} lá để chọn.` },
  mocDem: { nhan: "Phần trăm giảm mốc", max: 45, mota: (n) => `Mốc điểm màn Đêm giảm ${n.so}%.` },
  lucHanh: { nhan: "Lực mỗi lá", max: 200, mota: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} ăn điểm +${n.so} Lực.` },
  khiHanh: { nhan: "Khí mỗi lá", max: 20, mota: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} ăn điểm +${n.so} Khí.` },
  khiCon: { nhan: "Khí mỗi lá", max: 20, mota: (n) => `Mỗi lá ${n.con.map(tenChi).join(" hoặc ")} ăn điểm +${n.so} Khí.` },
  lucDanh: { nhan: "Lực mỗi lần đánh", max: 500, mota: (n) => `Mỗi lần đánh +${n.so} Lực.` },
  khiDem: { nhan: "Khí ở màn Đêm", max: 50, mota: (n) => `Ở màn Đêm, mỗi lần đánh +${n.so} Khí.` },
  khiCuoi: { nhan: "Khí ở lần đánh cuối", max: 50, mota: (n) => `Lần đánh cuối cùng của mỗi màn +${n.so} Khí.` },
};

/** Đúng thứ tự lục thập hoa giáp: dòng đầu là Giáp Tý, Ất Sửu, mỗi dòng sau tiến hai năm. */
const BANG_NAP_AM: [NapAmId, string, string, Hanh, TacDung, number][] = [
  ["hai-trung-kim", "Hải Trung Kim", "Vàng dưới biển", "kim", "giam", 25],
  ["lu-trung-hoa", "Lư Trung Hỏa", "Lửa trong lò", "hoa", "khiHanh", 1],
  ["dai-lam-moc", "Đại Lâm Mộc", "Cây trong rừng lớn", "moc", "lucHanh", 10],
  ["lo-bang-tho", "Lộ Bàng Thổ", "Đất ven đường", "tho", "lucDanh", 20],
  ["kiem-phong-kim", "Kiếm Phong Kim", "Vàng ở mũi kiếm", "kim", "lucHanh", 10],
  ["son-dau-hoa", "Sơn Đầu Hỏa", "Lửa trên đỉnh núi", "hoa", "danh", 1],
  ["gian-ha-thuy", "Giản Hạ Thủy", "Nước dưới khe", "thuy", "doiHang", 2],
  ["thanh-dau-tho", "Thành Đầu Thổ", "Đất trên mặt thành", "tho", "chieu", 1],
  ["bach-lap-kim", "Bạch Lạp Kim", "Vàng trong nến trắng", "kim", "thuong", 2],
  ["duong-lieu-moc", "Dương Liễu Mộc", "Gỗ cây dương liễu", "moc", "tay", 1],
  ["tuyen-trung-thuy", "Tuyền Trung Thủy", "Nước trong suối", "thuy", "doiHang", 2],
  ["oc-thuong-tho", "Ốc Thượng Thổ", "Đất trên mái nhà", "tho", "mocDem", 10],
  ["tich-lich-hoa", "Tích Lịch Hỏa", "Lửa sấm sét", "hoa", "khiCuoi", 5],
  ["tung-bach-moc", "Tùng Bách Mộc", "Gỗ cây tùng bách", "moc", "khiCon", 2],
  ["truong-luu-thuy", "Trường Lưu Thủy", "Nước chảy dài", "thuy", "doi", 1],
  ["sa-trung-kim", "Sa Trung Kim", "Vàng trong cát", "kim", "giam", 25],
  ["son-ha-hoa", "Sơn Hạ Hỏa", "Lửa dưới chân núi", "hoa", "khiCon", 2],
  ["binh-dia-moc", "Bình Địa Mộc", "Cây ở đồng bằng", "moc", "lucDanh", 20],
  ["bich-thuong-tho", "Bích Thượng Thổ", "Đất trên vách", "tho", "lucHanh", 10],
  ["kim-bach-kim", "Kim Bạch Kim", "Vàng dát mỏng", "kim", "lai", 5],
  ["phuc-dang-hoa", "Phúc Đăng Hỏa", "Lửa ngọn đèn", "hoa", "khiDem", 4],
  ["thien-ha-thuy", "Thiên Hà Thủy", "Nước sông Ngân", "thuy", "khiHanh", 1],
  ["dai-trach-tho", "Đại Trạch Thổ", "Đất bãi lớn", "tho", "tui", 1],
  ["thoa-xuyen-kim", "Thoa Xuyến Kim", "Vàng trâm vòng", "kim", "lai", 5],
  ["tang-do-moc", "Tang Đố Mộc", "Gỗ cây dâu", "moc", "thuong", 2],
  ["dai-khe-thuy", "Đại Khê Thủy", "Nước khe lớn", "thuy", "doi", 1],
  ["sa-trung-tho", "Sa Trung Thổ", "Đất trong cát", "tho", "mocDem", 10],
  ["thien-thuong-hoa", "Thiên Thượng Hỏa", "Lửa trên trời", "hoa", "danh", 1],
  ["thach-luu-moc", "Thạch Lựu Mộc", "Gỗ cây thạch lựu", "moc", "goi", 1],
  ["dai-hai-thuy", "Đại Hải Thủy", "Nước biển lớn", "thuy", "tay", 1],
];
const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];

export const NAP_AM = Object.fromEntries(BANG_NAP_AM.map(([id, ten, nghia, hanh, tacDung, so], i) => {
  const con: [number, number] = [((2 * i) % 12) + 1, ((2 * i) % 12) + 2];
  const can = (2 * i) % 10;
  return [id, {
    ten, nghia, hanh, tacDung, so, con, nam: [`${CAN[can]} ${tenChi(con[0])}`, `${CAN[can + 1]} ${tenChi(con[1])}`],
    get mota() { return TAC_DUNG[this.tacDung].mota(this); },
  } satisfies NapAm];
})) as Record<NapAmId, NapAm>;
export const DS_NAP_AM = BANG_NAP_AM.map(([id]) => id);
export const GIA_NAP_AM = 10;

// ---------- Gói ----------

export type GoiId = "goi-hoa" | "goi-hanh" | "goi-khach" | "goi-giap";
export const GOI: Record<GoiId, { ten: string; xem: number; gia: number; readonly mota: string }> = {
  "goi-hoa": { ten: "Gói Hoa", xem: 3, gia: 4, get mota() { return `Mở ra ${this.xem} lá hoa, lấy 1.`; } },
  "goi-hanh": { ten: "Gói Ngũ Hành", xem: 3, gia: 4, get mota() { return `Mở ra ${this.xem} lá ngũ hành, dùng ngay 1.`; } },
  "goi-khach": { ten: "Gói Chức Năng", xem: 2, gia: 5, get mota() { return `Mở ra ${this.xem} lá chức năng, lấy 1.`; } },
  "goi-giap": { ten: "Gói Con Giáp", xem: 3, gia: 4, get mota() { return `Mở ra ${this.xem} lá con giáp, thêm 1 vào bộ bài. Có lá mang sẵn hoa.`; } },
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

// ---------- Giá và bật tắt từng thẻ ----------

export type LoaiThe = "chuc-nang" | "ngu-hanh" | "hoa" | "nap-am" | "goi";
/** Giá riêng của từng thẻ, khóa là "loại/mã". Thẻ không có ở đây thì theo giá chung của loại hoặc của hạng. */
export const GIA_RIENG = new Map<string, number>();
/** Thẻ đang tắt: chợ và gói không đưa ra nữa. */
export const DA_TAT = new Set<string>();

export function giaMua(loai: LoaiThe, id: string): number {
  const rieng = GIA_RIENG.get(`${loai}/${id}`);
  if (rieng !== undefined) return rieng;
  switch (loai) {
    case "chuc-nang": return GIA_HANG[CHUC_NANG[id as ChucNangId].hang];
    case "ngu-hanh": return GIA_LE.nguHanh;
    case "hoa": return GIA_LE.hoa;
    case "nap-am": return GIA_NAP_AM;
    case "goi": return GOI[id as GoiId].gia;
  }
}
export const dangBat = <T extends string>(loai: LoaiThe, ds: T[]): T[] => ds.filter((id) => !DA_TAT.has(`${loai}/${id}`));
