/**
 * Số liệu của Giáp 6: các con giáp nối nhau qua sông đúng thứ tự Tí, Sửu, Dần... Đoàn càng dài điểm càng lớn.
 * Mọi con số chỉnh độ khó nằm ở đây. Nhân vật nằm ở khach.ts. Đo lại độ khó bằng: node test/do-kho-6.ts
 */
import { HANH, type Hanh, type HoaId } from "../giap/du-lieu.ts";
import type { Hang } from "../giap4/du-lieu.ts";

export const SO = {
  soThang: 12,
  tay: 6,
  /** Mỗi hội được đi ngần này con và quạt được ngần này lần. */
  dat: 8,
  quat: 2,
  choChieu: 5,
  /** Bộ bài phải còn ít nhất ngần này lá. */
  boToiThieu: 24,
  /** Mỗi con qua sông cho ngần này Lực, và con đi thứ mấy thì cho bấy nhiêu Khí. */
  lucCon: 10,
  /** Cùng màu với con đi ngay trước thì thêm ngần này Khí. */
  khiMau: 6,
  /** Đủ ngần này con thì đoàn đầy, tự về đích. */
  doanDay: 12,
  /** Con hợp tuổi, và mỗi lần được cúng, mạnh thêm chừng này. */
  capLuc: 30,
  capKhi: 5,
  moc: [3000, 5000, 8000, 12000, 18000, 28000, 40000, 60000, 80000, 140000, 220000, 300000],
  /** Chơi tiếp sang năm sau: mốc nhân lên từng năm, và tăng nhanh dần theo tháng. */
  nhanNam: 6,
  loc: 4,
  thuong: [3, 3, 5],
  /** Cứ ngần này lượt đi còn dư thì được 1 Lộc. */
  duMoiLoc: 2,
  /** Một đoàn mà vượt cả mốc thì nổ pháo. */
  thuongPhao: 3,
  laiMoi: 5,
  laiToiDa: 5,
  giaDoiHang: 2,
};

export const CON = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type Mau = Hanh;
export const DS_MAU: readonly Mau[] = HANH;
export const TEN_MAU: Record<Mau, string> = { hoa: "Đỏ", tho: "Nâu", kim: "Vàng", moc: "Lục", thuy: "Lam" };

// ---------- Tài của mười hai con giáp ----------

/** `ten` in ngay trên lá. `mota` là lời giải thích khi bấm vào lá. Con nào làm đúng tính nết con đó. */
export const TAI: Record<number, { ten: string; mota: string }> = {
  1: { ten: "Lanh", mota: "Lanh chân: +5 Khí." },
  2: { ten: "Khỏe", mota: "Khỏe: +40 Lực." },
  3: { ten: "Oai", mota: "Dẫn đầu đoàn: +80 Lực." },
  4: { ten: "Rình Tí", mota: "Trong đoàn có Tí: +12 Khí." },
  5: { ten: "Bay", mota: "Bay được: đi sau con nào cũng được." },
  6: { ten: "Lột da", mota: "Lột da: hợp màu với mọi con." },
  7: { ten: "Phi", mota: "Phi nhanh: không tốn lượt đi." },
  8: { ten: "Bầy đàn", mota: "Đi cả đàn: Mùi nối tiếp Mùi được." },
  9: { ten: "Nhại", mota: "Bắt chước: con đi ngay trước ăn điểm thêm lần nữa." },
  10: { ten: "Gáy", mota: "Gáy gọi bạn: rút thêm 2 lá." },
  11: { ten: "Giữ nhà", mota: "Giữ nhà: thêm 1 lần quạt." },
  12: { ten: "Heo đất", mota: "Heo đất: +2 Lộc." },
};
export const SO_TAI = { ti: 5, suu: 40, dan: 80, mao: 12, dau: 2, tuat: 1, hoi: 2 };

// ---------- Trở ngại của hội lớn, tháng cuối mỗi mùa ----------

export type LuatId = "gio" | "mua" | "cau" | "voi" | "trong" | "im" | "met" | "chat" | "phai";
export const LUAT: Record<LuatId, { ten: string; mota: string }> = {
  gio: { ten: "Gió bấc", mota: "Không được quạt." },
  mua: { ten: "Mưa dầm", mota: "Cùng màu không được thêm Khí." },
  cau: { ten: "Bè nhỏ", mota: "Đoàn chỉ chở được 6 con." },
  voi: { ten: "Hội vội", mota: "Bớt 2 lượt đi." },
  trong: { ten: "Trống thủng", mota: "Đoàn đầu tiên chỉ được nửa điểm." },
  im: { ten: "Khách ngủ quên", mota: "Nhân vật đầu chiếu không giúp." },
  met: { ten: "Mỏi chân", mota: "Các con giáp không dùng được tài." },
  chat: { ten: "Bến chật", mota: "Cầm bớt 1 lá." },
  phai: { ten: "Áo phai", mota: "Có một màu không ăn điểm." },
};
export const DS_LUAT = Object.keys(LUAT) as LuatId[];
/** Trở ngại "cau" để đoàn chở được ngần này con. */
export const DOAN_BE_NHO = 6;

// ---------- Hoa gắn trên lá ----------

export type Hoa6 = Extract<HoaId, "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong">;
export const SO_HOA = { sen: 50, dao: 10, mai: 2, quynh: 1.5 };
export const HOA: Record<Hoa6, { mota: string }> = {
  sen: { mota: `+${SO_HOA.sen} Lực.` },
  dao: { mota: `+${SO_HOA.dao} Khí.` },
  mai: { mota: `+${SO_HOA.mai} Lộc.` },
  quynh: { mota: "×1,5 Khí." },
  lan: { mota: "Ăn điểm hai lần." },
  cuc: { mota: "Màu nào cũng hợp." },
  "huong-duong": { mota: "Qua sông xong lại về tay." },
};
export const DS_HOA = Object.keys(HOA) as Hoa6[];

// ---------- Chợ ----------

export type GoiId = "goi-co" | "goi-hoa" | "goi-moi" | "goi-tien" | "goi-nhuom";
export const GOI: Record<GoiId, { ten: string; gia: number; mota: string }> = {
  "goi-co": { ten: "Mâm cỗ", gia: 4, mota: "Chọn 1 trong 4 con giáp để cúng." },
  "goi-hoa": { ten: "Gánh hoa", gia: 4, mota: "Gắn hoa lên 2 lá." },
  "goi-moi": { ten: "Thiệp mời", gia: 4, mota: "Chọn 1 lá, thêm 2 lá y hệt." },
  "goi-tien": { ten: "Tiễn khách", gia: 3, mota: "Bỏ tối đa 3 lá khỏi bộ." },
  "goi-nhuom": { ten: "Hũ nhuộm", gia: 4, mota: "Nhuộm 3 lá sang một màu." },
};
export const TI_LE_GOI: Record<GoiId, number> = { "goi-co": 22, "goi-hoa": 26, "goi-moi": 16, "goi-tien": 18, "goi-nhuom": 18 };
export const GIA_CO = 3;
/** Mâm cỗ bày ngần này con để chọn. */
export const SO_CON_BAY = 4;
export const SO_LA_BAY = 8;
/** Số lá được chọn nhiều nhất trong các gói bày 8 lá. */
export const CHON_TOI_DA: Partial<Record<GoiId, number>> = { "goi-hoa": 2, "goi-moi": 1, "goi-tien": 3, "goi-nhuom": 3 };
export const THEM_BAN = 2;

export const GIA_KHACH: Record<Hang, number> = { thuong: 4, quy: 6, hiem: 8, than: 14 };
/** Nhân vật ra chợ dần dần: đầu ván hiếm và hiền, về cuối vừa nhiều vừa lạ. `them` là khả năng ô thứ hai, thứ ba cũng là nhân vật. */
export const CHO_THEO_MUA: { them: [number, number]; hang: Record<Hang, number> }[] = [
  { them: [0, 0], hang: { thuong: 88, quy: 12, hiem: 0, than: 0 } },
  { them: [0.6, 0], hang: { thuong: 62, quy: 33, hiem: 5, than: 0 } },
  { them: [1, 0.4], hang: { thuong: 46, quy: 40, hiem: 13, than: 1 } },
  { them: [1, 0.6], hang: { thuong: 34, quy: 44, hiem: 20, than: 2 } },
];
