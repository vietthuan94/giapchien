/**
 * Toàn bộ số liệu của Giáp 2. Giáp 2 dùng lại con giáp, ngũ hành, tên lá và tranh của Giáp 1,
 * nhưng lối chơi khác hẳn: rước đoàn con giáp, lá sau phải là hành mà lá trước sinh ra.
 */
import {
  CON_GIAP, NAP_AM as NAP_AM_1, NHOM_NHI_HOP, TEN_HANH, tenChi, tenCon,
  type ChucNangId, type GoiId, type Hang, type Hanh, type HoaId, type NapAmId, type NguHanhId,
} from "../giap/du-lieu.ts";

export const SO = {
  soChang: 8,
  tay: 8,
  /** Mỗi lượt đánh nhiều nhất ngần này lá, vừa đủ một vòng ngũ hành. */
  danhToiDa: 5,
  lanDanh: 4,
  lanDoi: 3,
  doiToiDa: 5,
  loc: 4,
  choChieu: 5,
  /** Cứ đủ ngần này lá liền nhau là trọn một vòng ngũ hành, Khí được nhân lên. */
  vong: 5,
  nhanVong: 2,
  lucLuot: 20,
  lucLa: 10,
  lucDoi: 20,
  /** Mỗi cấp của một hành, và mỗi cấp của đoàn. */
  capHanhLuc: 10,
  capDoanLuc: 20,
  capDoanKhi: 2,
  moc: [600, 1600, 4000, 9000, 18000, 32000, 52000, 76000],
  heSoMan: [1, 1.5, 2],
  thuongMan: [3, 4, 5],
  laiMoi: 5,
  laiToiDa: 5,
  giaDoiHang: 2,
};

/** Dấu tròn của một con, đánh số bằng con nhỏ hơn trong cặp Nhị Hợp. Hai lá cùng dấu là một đôi bạn. */
export const dauCua = (so: number) => Math.min(...NHOM_NHI_HOP.find((n) => n.includes(so))!);
export const conCungDau = (so: number) => NHOM_NHI_HOP.find((n) => n.includes(so))!;

// ---------- Lá chức năng ----------

const S = {
  tienTriXem: 3, tienTriKhi: 2, dotKichKhi: 6, tayTranDoi: 2, chuotKhi: 4, quynhLuc: 40, quynhKhi: 6, tamLoc: 1, sanhTay: 1,
  tiemLuc: 5, taoKhi: 3, sonTinhLuc: 20, thuyTinhLuc: 8, renKhi: 2, cocPhanTram: 75, giongKhi: 2, rongNhan: 3,
};
export const SO_CHUC_NANG = S;

/** Tên, hạng và tranh lấy của Giáp 1, ở đây chỉ có tác dụng mới. */
export const CHUC_NANG: Record<ChucNangId, { hang: Hang; mota: string }> = {
  "tien-tri": { hang: "thuong", mota: `Luôn thấy trước ${S.tienTriXem} lá sắp rút. Mỗi lượt +${S.tienTriKhi} Khí.` },
  "dot-kich": { hang: "thuong", mota: `Lượt đầu tiên của mỗi màn +${S.dotKichKhi} Khí.` },
  "tay-tran": { hang: "thuong", mota: `Thêm ${S.tayTranDoi} lần đổi mỗi màn.` },
  "xoay-can-khon": { hang: "quy", mota: "Mỗi lượt, một chỗ nối trong đoàn được phép là hai lá cùng hành." },
  "hoa-than": { hang: "hiem", mota: "Mọi lá Rồng nối được với bất kỳ lá nào." },
  "chu-cuoi": { hang: "thuong", mota: "Đoàn bị đứt thì đoàn mới vẫn được tính một nửa số lá của đoàn cũ." },
  "dam-cuoi-chuot": { hang: "thuong", mota: `Mỗi đôi bạn +${S.chuotKhi} Khí.` },
  "trang-quynh": { hang: "thuong", mota: `Lượt đánh đúng 3 lá thì +${S.quynhLuc} Lực và +${S.quynhKhi} Khí.` },
  "co-tam": { hang: "thuong", mota: `Qua màn, mỗi lần đổi chưa dùng cho ${S.tamLoc} Lộc.` },
  "ong-dia": { hang: "thuong", mota: "Món đầu tiên mua trong mỗi phiên chợ giảm nửa giá." },
  "thach-sanh": { hang: "quy", mota: `Niêu cơm ăn mãi không hết: cầm thêm ${S.sanhTay} lá trên tay.` },
  "mai-an-tiem": { hang: "quy", mota: `Mỗi lá Mộc đánh ra được +${S.tiemLuc} Lực vĩnh viễn.` },
  "ong-tao": { hang: "quy", mota: `Mỗi lá Hỏa còn giữ trên tay +${S.taoKhi} Khí.` },
  "son-tinh": { hang: "quy", mota: `Mỗi lá Thổ đánh ra +${S.sonTinhLuc} Lực. Ngồi cùng Thủy Tinh thì gấp đôi.` },
  "thuy-tinh": { hang: "quy", mota: `Mỗi lá Thủy bị đổi bỏ làm lá này mạnh thêm ${S.thuyTinhLuc} Lực vĩnh viễn. Ngồi cùng Sơn Tinh thì gấp đôi.` },
  "tho-ren": { hang: "quy", mota: `Mỗi lá Kim đánh ra +${S.renKhi} Khí, và có 1 phần 3 cơ hội cho 1 Lộc.` },
  "coc-kien-troi": { hang: "quy", mota: `Hết lượt mà đạt từ ${S.cocPhanTram}% mốc thì vẫn qua màn, sau đó Cóc rời chiếu.` },
  "thanh-giong": { hang: "hiem", mota: `Mỗi màn vượt qua, lớn thêm ${S.giongKhi} Khí.` },
  "ly-thong": { hang: "hiem", mota: "Cướp công: cho thêm đúng số Lực và Khí mà lá ngay bên trái vừa cho." },
  "rong-tien": { hang: "hiem", mota: `Trọn vòng thì Khí nhân ${S.rongNhan} thay vì nhân đôi.` },
};
export const DS_CHUC_NANG = Object.keys(CHUC_NANG) as ChucNangId[];
export const GIA_HANG: Record<Hang, number> = { thuong: 4, quy: 6, hiem: 8 };
export const TI_LE_HANG: Record<Hang, number> = { thuong: 60, quy: 32, hiem: 8 };

// ---------- Lá ngũ hành ----------

export const DS_NGU_HANH: NguHanhId[] = ["moc", "hoa", "tho", "kim", "thuy", "thai-cuc"];
export const motaNguHanh = (id: NguHanhId) =>
  id === "thai-cuc" ? `Từ nay mỗi lượt +${SO.capDoanLuc} Lực và +${SO.capDoanKhi} Khí.` : `Từ nay mỗi lá ${TEN_HANH[id]} đánh ra +${SO.capHanhLuc} Lực.`;
export const GIA_NGU_HANH = 3;

// ---------- Hoa ----------

export const SO_HOA = { senLuc: 30, daoKhi: 3, maiLoc: 2, quynhKhi: 8, huongDuong: 5, phuongLuc: 80, phuongLan: 3, sungKhi: 3, simRut: 2 };
export const HOA: Record<HoaId, { mota: string }> = {
  sen: { mota: `Đánh ra: +${SO_HOA.senLuc} Lực.` },
  dao: { mota: `Đánh ra: +${SO_HOA.daoKhi} Khí.` },
  mai: { mota: `Đánh ra: +${SO_HOA.maiLoc} Lộc.` },
  lan: { mota: "Lá này tính như hai lá đi liền nhau trong đoàn." },
  cuc: { mota: "Lá này nối được với bất kỳ lá nào." },
  quynh: { mota: `Nở về đêm: đánh ra ở màn Đêm thì +${SO_HOA.quynhKhi} Khí.` },
  "huong-duong": { mota: `Mỗi lần đánh ra, lá này +${SO_HOA.huongDuong} Lực vĩnh viễn.` },
  phuong: { mota: `Đánh ra: +${SO_HOA.phuongLuc} Lực. Sau ${SO_HOA.phuongLan} lần thì hoa rụng.` },
  sung: { mota: `Còn giữ trên tay khi đánh: +${SO_HOA.sungKhi} Khí.` },
  sim: { mota: `Khi bị đổi bỏ, rút thêm ${SO_HOA.simRut} lá.` },
  gao: { mota: "Luôn có trên tay lúc mở màn." },
  ban: { mota: "Đánh ra thì quay lại tay, mỗi màn một lần." },
};
export const DS_HOA = Object.keys(HOA) as HoaId[];

// ---------- Boss ----------

export const BOSS: Record<number, string> = {
  1: "Sau mỗi lượt, mất ngẫu nhiên 1 lá trên tay.",
  2: "Mỗi lượt đánh tối đa 4 lá.",
  3: "Lá chức năng ngồi đầu chiếu không hoạt động.",
  4: "Cầm ít hơn 1 lá trên tay.",
  5: "Một hành không cho Lực.",
  6: "Đoàn không nối tiếp được từ lượt trước.",
  7: "Lượt ít hơn 4 lá chỉ được nửa điểm.",
  8: "Đôi bạn không được thưởng, cấp của các hành không tính.",
  9: "Sau mỗi lượt, 2 lá trên tay đổi hành ngẫu nhiên.",
  10: "Lượt đầu tiên bắt đầu với 1 Khí.",
  11: "Hoa trên lá không hoạt động.",
  12: "Mỗi lá đánh ra tốn 1 Lộc, hết Lộc thì thôi.",
};

// ---------- Nạp âm ----------

export type TacDung =
  | "danh" | "doi" | "tay" | "giam" | "lai" | "doiHang" | "thuong" | "goi" | "mocDem"
  | "lucHanh" | "khiHanh" | "khiCon" | "lucDanh" | "khiDem" | "khiCuoi" | "lucDoi" | "lucVong";
type NapAm = { ten: string; nghia: string; hanh: Hanh; con: readonly [number, number]; tacDung: TacDung; so: number };

const MO_TA: Record<TacDung, (n: NapAm) => string> = {
  danh: (n) => `Thêm ${n.so} lượt đánh mỗi màn.`,
  doi: (n) => `Thêm ${n.so} lần đổi mỗi màn.`,
  tay: (n) => `Cầm thêm ${n.so} lá trên tay.`,
  giam: (n) => `Mọi thứ trong chợ giảm ${n.so}% giá.`,
  lai: (n) => `Tiền lãi tối đa mỗi màn tăng thêm ${n.so} Lộc.`,
  doiHang: (n) => `Đổi hàng ở chợ rẻ hơn ${n.so} Lộc.`,
  thuong: (n) => `Mỗi màn vượt qua thưởng thêm ${n.so} Lộc.`,
  goi: (n) => `Mỗi gói mở ra thêm ${n.so} lá để chọn.`,
  mocDem: (n) => `Mốc điểm màn Đêm giảm ${n.so}%.`,
  lucHanh: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} đánh ra +${n.so} Lực.`,
  khiHanh: (n) => `Mỗi lá ${TEN_HANH[n.hanh]} đánh ra +${n.so} Khí.`,
  khiCon: (n) => `Mỗi lá ${n.con.map(tenCon).join(" hoặc ")} đánh ra +${n.so} Khí.`,
  lucDanh: (n) => `Mỗi lượt +${n.so} Lực.`,
  khiDem: (n) => `Ở màn Đêm, mỗi lượt +${n.so} Khí.`,
  khiCuoi: (n) => `Lượt cuối cùng của mỗi màn +${n.so} Khí.`,
  lucDoi: (n) => `Mỗi đôi bạn thêm ${n.so} Lực.`,
  lucVong: (n) => `Lượt nào trọn vòng thì +${n.so} Lực.`,
};

const TAC_DUNG: Record<NapAmId, [TacDung, number]> = {
  "hai-trung-kim": ["giam", 25], "lu-trung-hoa": ["khiHanh", 2], "dai-lam-moc": ["lucHanh", 15], "lo-bang-tho": ["lucDanh", 40],
  "kiem-phong-kim": ["lucHanh", 15], "son-dau-hoa": ["danh", 1], "gian-ha-thuy": ["doiHang", 2], "thanh-dau-tho": ["lucVong", 60],
  "bach-lap-kim": ["thuong", 2], "duong-lieu-moc": ["tay", 1], "tuyen-trung-thuy": ["doiHang", 2], "oc-thuong-tho": ["mocDem", 15],
  "tich-lich-hoa": ["khiCuoi", 8], "tung-bach-moc": ["khiCon", 4], "truong-luu-thuy": ["doi", 1], "sa-trung-kim": ["giam", 25],
  "son-ha-hoa": ["khiCon", 4], "binh-dia-moc": ["lucDanh", 40], "bich-thuong-tho": ["lucHanh", 15], "kim-bach-kim": ["lai", 5],
  "phuc-dang-hoa": ["khiDem", 8], "thien-ha-thuy": ["khiHanh", 2], "dai-trach-tho": ["lucDoi", 30], "thoa-xuyen-kim": ["lai", 5],
  "tang-do-moc": ["thuong", 2], "dai-khe-thuy": ["doi", 1], "sa-trung-tho": ["mocDem", 15], "thien-thuong-hoa": ["danh", 1],
  "thach-luu-moc": ["goi", 1], "dai-hai-thuy": ["tay", 1],
};
export const DS_NAP_AM = Object.keys(TAC_DUNG) as NapAmId[];
export const NAP_AM = Object.fromEntries(DS_NAP_AM.map((id) => {
  const { ten, nghia, hanh, con } = NAP_AM_1[id];
  const n: NapAm = { ten, nghia, hanh, con, tacDung: TAC_DUNG[id][0], so: TAC_DUNG[id][1] };
  return [id, { ...n, mota: MO_TA[n.tacDung](n) }];
})) as Record<NapAmId, NapAm & { mota: string }>;
export const GIA_NAP_AM = 10;

// ---------- Gói ----------

export const GOI: Record<GoiId, { ten: string; xem: number; gia: number; mota: string }> = {
  "goi-hoa": { ten: "Gói Hoa", xem: 3, gia: 4, mota: "Mở ra 3 bông hoa và 8 lá con giáp trong bộ. Chọn 1 hoa, gắn ngay lên 1 lá." },
  "goi-hanh": { ten: "Gói Ngũ Hành", xem: 3, gia: 4, mota: "Mở ra 3 lá ngũ hành, dùng ngay 1." },
  "goi-khach": { ten: "Gói Chức Năng", xem: 2, gia: 5, mota: "Mở ra 2 lá chức năng, lấy 1." },
  "goi-giap": { ten: "Gói Con Giáp", xem: 3, gia: 4, mota: "Mở ra 3 lá con giáp mang sẵn hoa, thêm 1 vào bộ bài." },
};
export const SO_LA_GAN_HOA = 8;
export const TI_LE_GOI: Record<GoiId, number> = { "goi-hoa": 36, "goi-hanh": 30, "goi-khach": 14, "goi-giap": 20 };
export const TI_LE_MON = { chucNang: 65, nguHanh: 35 };

// ---------- Quà khi bỏ qua màn ----------

export type QuaId = "loc" | "goi-hoa" | "goi-hanh" | "khach-free" | "them-danh" | "nang-hanh";
export const QUA_LOC = 8;
export const QUA: Record<QuaId, { ten: string; mota: string }> = {
  loc: { ten: "Lì xì", mota: `Nhận ngay ${QUA_LOC} Lộc.` },
  "goi-hoa": { ten: "Hoa tặng", mota: "Mở ngay một Gói Hoa." },
  "goi-hanh": { ten: "Khí tặng", mota: "Mở ngay một Gói Ngũ Hành." },
  "khach-free": { ten: "Khách quý", mota: "Phiên chợ tới, lá chức năng không mất tiền." },
  "them-danh": { ten: "Tiếp sức", mota: "Màn tới thêm 1 lượt đánh và 1 lần đổi." },
  "nang-hanh": { ten: "Luyện công", mota: "Hành bạn hay đánh nhất lên 2 cấp." },
};
export const DS_QUA = Object.keys(QUA) as QuaId[];

export const SO_CON = CON_GIAP.length;
export const tenDau = (so: number) => conCungDau(so).map(tenChi).join(" hoặc ");
