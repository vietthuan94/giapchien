import type { Bac, BoBaiId, Chat, Combo, GoiId, Hanh, HoaId, NapAmId, PhepId, QuaId } from "./du-lieu.ts";
import type { KhachId } from "./khach.ts";

export type La = {
  id: number;
  so: number; // 1 Tí ... 12 Hợi
  hanh: Hanh;
  cong: number; // Lực được cộng thêm mãi mãi
  hoa?: HoaId;
  hanhGoc?: Hanh; // màu thật, khi lá đang bị đổi màu tạm trong màn
  up?: boolean;
  banDaVe?: boolean;
};

/** Một khách đang ngồi chiếu. `tich` là con số riêng khách đó tự nuôi. */
export type KhachNgoi = { ma: number; id: KhachId; chat?: Chat; tich: number; gia: number; mat?: boolean };

export type Mon = { ma: number; gia: number; ban?: boolean } & (
  | { loai: "khach"; id: KhachId; chat?: Chat }
  | { loai: "sach"; id: Combo }
  | { loai: "phep"; id: PhepId }
  | { loai: "hoa"; id: HoaId }
);
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type Pha = "chonMan" | "choi" | "tongKet" | "cho" | "goi" | "phep" | "thua" | "thang";

export type Van = {
  phienBan: 4;
  hat: number;
  rng: number;
  maKe: number;
  boBai: BoBaiId;
  bac: Bac;
  ngay?: string; // ván hôm nay
  choiTiep?: boolean; // đã qua 8 chặng và chơi tiếp
  pha: Pha;
  chang: number; // từ 0
  man: number; // 0 Sáng, 1 Chiều, 2 Đêm
  loc: number;
  bo: La[];
  rut: number[]; // chồng rút, lấy từ cuối
  tay: number[];
  phe: number[];
  khach: KhachNgoi[];
  napAm: NapAmId[];
  cap: Partial<Record<Combo, number>>;
  soLan: Partial<Record<Combo, number>>;
  gac: number;
  gacCu: number[];
  hanhCam?: Hanh;
  meHoac?: number; // khách đang bị Hồ Tinh mê hoặc
  qua: [QuaId, QuaId];
  diem: number;
  conDanh: number;
  conDoi: number;
  lanThu: number;
  daDoi: number; // số lần đã đổi trong màn
  comboDaDanh: Combo[];
  comboTruoc?: Combo; // bộ của lần đánh ngay trước, giữ qua màn
  gom?: number[]; // các con đã được tính trong màn, để gom Tam Hợp. Ván lưu từ bản cũ không có.
  lanCuoiAn: number[]; // các lá được tính ở lần đánh gần nhất
  bao: { hanh: Hanh; con: number; combo: Combo }; // điềm báo của màn, vài khách dùng tới
  tiepSuc: boolean;
  mienPhi: boolean;
  choChat: boolean;
  dem: { sach: number; phep: number; danh: number };
  cho?: { mon: Mon[]; goi: GoiBay[]; napAm?: { id: NapAmId; ban?: boolean }; doiHang: number; daMua: boolean };
  /** `tay`: 8 lá bày sẵn trong Gói Hoa, Gói Phép để đặt hoa hay phép lên. */
  goi?: { id: GoiId; mon: Mon[]; la: La[]; tay?: number[]; con: number; veLai: Pha };
  phep?: { loai: "phep"; id: PhepId; la: number[]; chon: number; veLai: Pha } | { loai: "hoa"; id: HoaId; la: number[]; chon: number; veLai: Pha };
  tin?: string[]; // những chuyện vừa xảy ra ngoài lúc chấm điểm, để giao diện báo
  ketMan?: { dong: [string, number][]; cocCuu: boolean };
  thongKe: { bo: number; diemCao: number; boCao?: Combo; soMan: number; soDem: number; tich: string[] };
};
