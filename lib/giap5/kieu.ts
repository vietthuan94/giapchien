import type { GoiId, Hoa5, Kieu, LoaiHang, LuatId, Mau } from "./du-lieu.ts";
import type { KhachId } from "./khach.ts";

export type La = { id: number; so: number; mau: Mau; hoa?: Hoa5; cong: number };
/** `tich` là con số riêng nhân vật đó tự nuôi. */
export type Khach = { ma: number; id: KhachId; tich: number; gia: number };
export type Mon = { ma: number; gia: number; ban?: boolean } & ({ loai: "khach"; id: KhachId } | { loai: "co"; kieu: Kieu });
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type GoiMo = { id: GoiId; co: Kieu[]; hoa: Hoa5[]; mau: Mau[]; la: number[] };
export type Pha = "hoi" | "choi" | "tongKet" | "cho" | "goi" | "thua" | "thang";

/** Một hàng vừa kín và đúng kiểu. */
export type HangAn = { loai: LoaiHang; ghe: number[]; kieu: Kieu[] };

export type Van = {
  phienBan: 5; hat: number; rng: number; maKe: number; ngay?: string;
  pha: Pha; nam: number; thang: number; loc: number;
  bo: La[]; cap: Record<Kieu, number>; khach: Khach[];
  hop: KhachId[]; // những nhân vật có thể ra chợ trong ván này
  luat: LuatId[]; gheGay: number[]; mauPhai?: Mau;
  diem: number; conDat: number; conQuat: number;
  soLanAn: number; // số lần ăn trong hội này
  vuaAn: boolean; // lượt đặt ngay trước có ăn không
  tay: number[]; xap: number[]; // lá cuối mảng được rút trước
  ghe: Record<number, number>; // ghế nào có lá nào ngồi
  cho?: { mon: Mon[]; goi: GoiBay[]; doiHang: number; daMua: boolean };
  goi?: GoiMo;
  phao?: boolean;
  ketHoi?: { thuong: number; du: number; lai: number; khach: number; phao: number; cocCuu: boolean };
  thongKe: { soHoi: number; anCao: number; nhieuHang: number };
};
