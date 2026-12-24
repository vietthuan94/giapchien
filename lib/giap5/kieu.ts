import type { Bac, BoBaiId, Chat, GoiId, Hanh, HoaId, NapAmId, Nhom, PhepId, QuaId, SachId } from "./du-lieu.ts";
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
  | { loai: "sach"; id: SachId }
  | { loai: "phep"; id: PhepId }
  | { loai: "hoa"; id: HoaId }
);
export type GoiBay = { ma: number; id: GoiId; gia: number; ban?: boolean };
export type Pha = "chonMan" | "choi" | "tongKet" | "cho" | "goi" | "phep" | "thua" | "thang";

/** Một nhóm đã hạ trong màn. */
export type DaHa = { loai: Nhom; sac: boolean; con: number[]; hanh: Hanh[] };
/** Con giáp ngồi đối diện. Bài của nó để ngửa, lá nó nhắm được báo trước. */
export type DoiThu = { con: number; tay: number[]; nham?: number; daHa: number; them: number };
/** Chuyện đối thủ làm sau khi người chơi nhặt, để giao diện diễn lại. */
export type NuocDi = { la: number; o: number; ha?: { loai: Nhom; la: number[]; them: number } };

export type Van = {
  phienBan: 51;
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
  ban: (number | null)[]; // các ô ngửa trên bàn
  tay: number[];
  phe: number[];
  khach: KhachNgoi[];
  napAm: NapAmId[];
  cap: Partial<Record<SachId, number>>;
  soLan: Partial<Record<SachId, number>>;
  dich: [number, number]; // con giáp đấu màn Sáng và màn Chiều
  gac: number;
  gacCu: number[];
  hanhCam?: Hanh;
  meHoac?: number; // khách đang bị Hồ Tinh mê hoặc
  qua: [QuaId, QuaId];
  diem: number;
  conNhat: number;
  conXoay: number;
  doiThu: DoiThu;
  nhatCuoi?: number; // lá người chơi vừa nhặt
  daHa: DaHa[]; // các nhóm đã hạ trong màn
  lien: number; // số nhóm đã hạ liền tay, tính từ lần nhặt gần nhất
  daTha: number; // số lá đã thả trong màn
  lanCuoiAn: number[]; // các lá của nhóm hạ gần nhất
  bao: { hanh: Hanh; con: number }; // điềm báo của màn, vài khách dùng tới
  tiepSuc: boolean;
  mienPhi: boolean;
  choChat: boolean;
  dem: { sach: number; phep: number; ha: number };
  cho?: { mon: Mon[]; goi: GoiBay[]; napAm?: { id: NapAmId; ban?: boolean }; doiHang: number; daMua: boolean };
  /** `tay`: 8 lá bày sẵn trong Gói Hoa, Gói Phép để đặt hoa hay phép lên. */
  goi?: { id: GoiId; mon: Mon[]; la: La[]; tay?: number[]; con: number; veLai: Pha };
  phep?: { loai: "phep"; id: PhepId; la: number[]; chon: number; veLai: Pha } | { loai: "hoa"; id: HoaId; la: number[]; chon: number; veLai: Pha };
  tin?: string[]; // những chuyện vừa xảy ra ngoài lúc chấm điểm, để giao diện báo
  ketMan?: { dong: [string, number][]; cocCuu: boolean };
  thongKe: { bo: number; diemCao: number; boCao?: string; soMan: number; soDem: number; tich: string[] };
};
