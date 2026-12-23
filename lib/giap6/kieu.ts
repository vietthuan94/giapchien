import type { GoiId, Hoa6, LuatId, Mau } from "./du-lieu.ts";
import type { KhachId } from "./khach.ts";

export type La = { id: number; so: number; mau: Mau; hoa?: Hoa6; cong: number };
/** `tich` là con số riêng nhân vật đó tự nuôi. */
export type Khach = { ma: number; id: KhachId; tich: number; gia: number };
/** `co` là phần cỗ cúng một con giáp, `con` là số thứ tự của con đó. */
export type Mon = { ma: number; gia: number; ban?: boolean } & ({ loai: "khach"; id: KhachId } | { loai: "co"; con: number });
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type GoiMo = { id: GoiId; co: number[]; hoa: Hoa6[]; mau: Mau[]; la: number[] };
export type Pha = "hoi" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";

export type Van = {
  phienBan: 1; hat: number; rng: number; maKe: number; ngay?: string;
  tuoi: number; // con giáp tuổi của người chơi, 1 đến 12
  pha: Pha; nam: number; thang: number; loc: number;
  bo: La[]; cap: Record<number, number>; khach: Khach[]; // `cap` là số lần cúng của từng con giáp
  hop: KhachId[]; // những nhân vật có thể ra chợ trong ván này
  luat: LuatId[]; mauPhai?: Mau;
  diem: number; conDat: number; conQuat: number;
  soDoan: number; // số đoàn đã về đích trong hội này
  tay: number[]; xap: number[]; // lá cuối mảng được rút trước
  doan: number[]; // các lá đang qua sông, con dẫn đầu đứng trước
  cho?: { mon: Mon[]; goi: GoiBay[]; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  phao?: boolean;
  ketHoi?: { thuong: number; du: number; lai: number; khach: number; phao: number; cocCuu: boolean };
  thongKe: { soHoi: number; anCao: number; doanDai: number };
};
