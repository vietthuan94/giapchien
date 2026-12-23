/**
 * Số liệu của Giáp 5: cầm 6 lá, tự chọn ghế cho từng con. Một hàng ngồi kín mà đúng kiểu thì ăn điểm rồi cả hàng rời sân.
 * Mọi con số chỉnh độ khó nằm ở đây. Nhân vật nằm ở khach.ts. Đo lại độ khó bằng: node test/do-kho-5.ts
 */
import { HANH, type Hanh, type HoaId } from "../giap/du-lieu.ts";
import type { Hang } from "../giap4/du-lieu.ts";

export const SO = {
  soThang: 12,
  tay: 6,
  /** Mỗi hội được đặt ngần này con và quạt được ngần này lần. */
  dat: 12,
  quat: 3,
  choChieu: 5,
  /** Bộ bài phải còn ít nhất ngần này lá. */
  boToiThieu: 24,
  /** Mỗi con trong hàng ăn điểm cho ngần này Lực. */
  lucCon: 10,
  /** Một hàng trúng cả hai kiểu thì cộng Khí hai kiểu rồi nhân lên. */
  haiKieu: 2,
  moc: [250, 400, 650, 1000, 1500, 2200, 3600, 5500, 8000, 14000, 22000, 36000],
  /** Chơi tiếp sang năm sau: mốc nhân lên từng năm, và tăng nhanh dần theo tháng. */
  nhanNam: 6,
  loc: 4,
  thuong: [3, 3, 5],
  /** Cứ ngần này lượt đặt còn dư thì được 1 Lộc. */
  duMoiLoc: 2,
  /** Một lần ăn mà vượt cả mốc thì nổ pháo. */
  thuongPhao: 3,
  laiMoi: 5,
  laiToiDa: 5,
  giaDoiHang: 2,
};

// ---------- Sân: 3 hàng ngang, mỗi hàng 4 ghế ----------

export const GHE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const hangCua = (g: number) => Math.floor((g - 1) / 4);
export const cotCua = (g: number) => (g - 1) % 4;
export type LoaiHang = "doc" | "xeo" | "ngang";
export const DUONG: { loai: LoaiHang; ghe: number[] }[] = [
  ...[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]].map((ghe) => ({ loai: "ngang" as const, ghe })),
  ...[1, 2, 3, 4].map((x) => ({ loai: "doc" as const, ghe: [x, x + 4, x + 8] })),
  ...[[1, 6, 11], [2, 7, 12], [3, 6, 9], [4, 7, 10]].map((ghe) => ({ loai: "xeo" as const, ghe })),
];

export type Mau = Hanh;
export const DS_MAU: readonly Mau[] = HANH;
export const TEN_MAU: Record<Mau, string> = { hoa: "Đỏ", tho: "Nâu", kim: "Vàng", moc: "Lục", thuy: "Lam" };

// ---------- Ba kiểu hàng ----------

export type Kieu = "mau" | "lien" | "con";
/** `khi` là Khí của hàng 3 con và hàng 4 con. Mỗi cấp cộng thêm capLuc, capKhi. */
export const KIEU: Record<Kieu, { ten: string; mota: string; khi: [number, number]; capLuc: number; capKhi: number }> = {
  mau: { ten: "Cùng Màu", mota: "Cả hàng một màu áo", khi: [3, 7], capLuc: 10, capKhi: 2 },
  lien: { ten: "Liền Nhau", mota: "Các con kế tiếp nhau, đứng lộn xộn cũng được", khi: [3, 7], capLuc: 10, capKhi: 2 },
  con: { ten: "Cùng Con", mota: "Cả hàng một con giáp", khi: [8, 20], capLuc: 15, capKhi: 4 },
};
export const DS_KIEU = Object.keys(KIEU) as Kieu[];

// ---------- Trở ngại của hội lớn, tháng cuối mỗi mùa ----------

export type LuatId = "gio" | "mua" | "ghe" | "voi" | "trong" | "im" | "co" | "chat" | "phai";
export const LUAT: Record<LuatId, { ten: string; mota: string }> = {
  gio: { ten: "Gió bấc", mota: "Không được quạt." },
  mua: { ten: "Mưa dột", mota: "Hàng xéo không ăn điểm." },
  ghe: { ten: "Ghế gãy", mota: "Hỏng 2 ghế." },
  voi: { ten: "Hội vội", mota: "Bớt 2 lượt đặt." },
  trong: { ten: "Trống thủng", mota: "Lần ăn đầu tiên chỉ được nửa điểm." },
  im: { ten: "Khách ngủ quên", mota: "Nhân vật đầu chiếu không giúp." },
  co: { ten: "Hết cỗ", mota: "Mọi kiểu hàng tính như cấp 1." },
  chat: { ten: "Sân chật", mota: "Cầm bớt 1 lá." },
  phai: { ten: "Áo phai", mota: "Có một màu không ăn điểm." },
};
export const DS_LUAT = Object.keys(LUAT) as LuatId[];

// ---------- Hoa gắn trên lá ----------

export type Hoa5 = Extract<HoaId, "sen" | "dao" | "mai" | "lan" | "cuc" | "quynh" | "huong-duong">;
export const SO_HOA = { sen: 40, dao: 5, mai: 2, quynh: 1.5 };
export const HOA: Record<Hoa5, { mota: string }> = {
  sen: { mota: `+${SO_HOA.sen} Lực.` },
  dao: { mota: `+${SO_HOA.dao} Khí.` },
  mai: { mota: `+${SO_HOA.mai} Lộc.` },
  quynh: { mota: "×1,5 Khí." },
  lan: { mota: "Ăn điểm hai lần." },
  cuc: { mota: "Màu nào cũng hợp." },
  "huong-duong": { mota: "Ăn xong vẫn ngồi lại." },
};
export const DS_HOA = Object.keys(HOA) as Hoa5[];

// ---------- Chợ ----------

export type GoiId = "goi-co" | "goi-hoa" | "goi-moi" | "goi-tien" | "goi-nhuom";
export const GOI: Record<GoiId, { ten: string; gia: number; mota: string }> = {
  "goi-co": { ten: "Mâm cỗ", gia: 4, mota: "Chọn 1 kiểu hàng để lên cấp." },
  "goi-hoa": { ten: "Gánh hoa", gia: 4, mota: "Gắn hoa lên 2 lá." },
  "goi-moi": { ten: "Thiệp mời", gia: 4, mota: "Chọn 1 lá, thêm 2 lá y hệt." },
  "goi-tien": { ten: "Tiễn khách", gia: 3, mota: "Bỏ tối đa 3 lá khỏi bộ." },
  "goi-nhuom": { ten: "Hũ nhuộm", gia: 4, mota: "Nhuộm 3 lá sang một màu." },
};
export const TI_LE_GOI: Record<GoiId, number> = { "goi-co": 22, "goi-hoa": 26, "goi-moi": 16, "goi-tien": 18, "goi-nhuom": 18 };
export const GIA_CO = 3;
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
