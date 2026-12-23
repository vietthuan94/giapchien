import type { GoiId, Hoa3, LuatId, Mau } from "./du-lieu.ts";
import type { KhachId, LeId, Them, TichId } from "./khach.ts";

export type La = { id: number; so: number; mau: Mau; hoa?: Hoa3; cong: number };
/** `tich` là con số riêng nhân vật đó tự nuôi. */
export type Khach = { ma: number; id: KhachId; tich: number; gia: number };
export type Mon = { ma: number; gia: number; ban?: boolean } & ({ loai: "khach"; id: KhachId } | { loai: "co"; so: number });
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type GoiMo = { id: GoiId; co: number[]; hoa: Hoa3[]; mau: Mau[]; la: number[]; laMoi: La[] };
export type Pha = "hoi" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";

/** Phần một con đang ngồi góp vào lượt. Gỡ con đó ra thì phần này mất theo. */
export type Gop = { them: Them[]; vai: number; go: number; ga: number };

/** Một lượt: từ lúc sân trống đến khi Chốt. `ghe[so]` là mã lá đang ngồi ghế của con số đó. */
export type Luot = {
  xap: number[]; // lá cuối mảng được gọi trước
  ghe: Record<number, number>; thuTu: number[]; // thuTu là các ghế theo thứ tự ngồi
  cong: number[]; // các lá đang đứng ngoài cổng
  gop: Record<number, Gop>;
  daGo: number;
  daQuat?: number; // ván lưu trước khi có quạt thì không có số này
  luc: number; khi: number; hang: number;
};
/** Lượt trước được bao nhiêu, để kể lại. */
export type VuaRoi = { diem: number; soHang: number };

export type Van = {
  phienBan: 3; hat: number; rng: number; maKe: number; ngay?: string;
  pha: Pha; nam: number; thang: number; loc: number;
  bo: La[]; cap: number[]; ran: number; khach: Khach[];
  luat: LuatId[]; gheGay: number[];
  leBay: LeId[]; le?: LeId; // lệ hội: ba điều để chọn, và điều đã chọn cho tháng này
  diem: number; conLuot: number; daLuot: number;
  luot: Luot; vuaRoi?: VuaRoi;
  cho?: { mon: Mon[]; goi: GoiBay[]; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  ketHoi?: { thuong: number; du: number; lai: number; khach: number; to: number; cocCuu: boolean };
  thongKe: { soHoi: number; luotCao: number; nhieuHang: number; tich: TichId[] };
};
