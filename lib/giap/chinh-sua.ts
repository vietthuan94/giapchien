/**
 * Những gì chủ game sửa trên trang /quan-ly: tên, giá, hạng, con số, bật tắt thẻ.
 * Chỉ lưu phần khác với số gốc trong du-lieu.ts, rồi chép đè lên các bảng của du-lieu.ts lúc chạy.
 */
import {
  BUA, CHUC_NANG, COMBO, DA_TAT, DS_BUA, DS_CHUC_NANG, DS_HOA, DS_NGU_HANH, GIA_RIENG, GOI, HOA, LA_NGU_HANH, SO_BUA, SO_CHUC_NANG, SO_HOA,
  TEN_HANG, THU_TU_COMBO, giaMua, khiTheoLa, type ChucNangId, type Combo, type GoiId, type Hang, type LoaiThe,
} from "./du-lieu.ts";

export type SuaThe = { ten?: string; gia?: number; hang?: Hang; tat?: boolean; so?: Record<string, number> };
/** Khóa là "loại/mã", ví dụ "chuc-nang/tien-tri" hay "combo/nhiHop". */
export type BanChinh = Record<string, SuaThe>;

export type OSo = { khoa: string; nhan: string; min: number; max: number };
type TheSua = { doiTuong: { ten: string }; loai: LoaiThe | "combo"; id: string; o: (OSo & { kho: Record<string, number> })[] };

const kho = (k: object) => k as Record<string, number>;
const o = (k: object, khoa: string, nhan: string, max: number, min = 1) => ({ kho: kho(k), khoa, nhan, min, max });
const S = (khoa: string, nhan: string, max: number, min?: number) => o(SO_CHUC_NANG, khoa, nhan, max, min);
const H = (khoa: string, nhan: string, max: number, min?: number) => o(SO_HOA, khoa, nhan, max, min);
const B = (khoa: string, nhan: string, max: number, min?: number) => o(SO_BUA, khoa, nhan, max, min);

/** Con số sửa được của từng thẻ. Thẻ không có ở đây thì tác dụng không có con số nào để chỉnh. */
const O_SO: Record<string, TheSua["o"]> = {
  "chuc-nang/tien-tri": [S("tienTriXem", "Số lá thấy trước", 9), S("tienTriKhi", "Khí mỗi lần đánh", 50)],
  "chuc-nang/dot-kich": [S("dotKichKhi", "Khí ở lần đánh đầu", 50)],
  "chuc-nang/tay-tran": [S("tayTranDoi", "Số lần đổi thêm", 9)],
  "chuc-nang/chu-cuoi": [S("cuoiKhi", "Khí", 50)],
  "chuc-nang/dam-cuoi-chuot": [S("chuotKhi", "Khí", 50)],
  "chuc-nang/trang-quynh": [S("quynhLuc", "Lực", 500), S("quynhKhi", "Khí", 50)],
  "chuc-nang/co-tam": [S("tamLoc", "Lộc mỗi lần đổi còn dư", 20)],
  "chuc-nang/thach-sanh": [S("thachSanhLuc", "Lực thêm mỗi lá thừa", 200)],
  "chuc-nang/mai-an-tiem": [S("tiemLuc", "Lực mỗi lá Mộc", 200)],
  "chuc-nang/ong-tao": [S("taoKhi", "Khí mỗi lá Hỏa trên tay", 20)],
  "chuc-nang/son-tinh": [S("sonTinhLuc", "Lực mỗi lá Thổ", 200)],
  "chuc-nang/thuy-tinh": [S("thuyTinhLuc", "Lực thêm mỗi lá Thủy bị đổi", 100)],
  "chuc-nang/tho-ren": [S("renKhi", "Khí mỗi lá Kim", 20)],
  "chuc-nang/coc-kien-troi": [S("cocPhanTram", "Phần trăm mốc điểm cần đạt", 99)],
  "chuc-nang/thanh-giong": [S("giongKhi", "Khí thêm mỗi màn", 20)],
  "chuc-nang/rong-tien": [S("rongNhan", "Số lần nhân Khí", 10, 2)],
  "hoa/sen": [H("senLuc", "Lực", 500)],
  "hoa/dao": [H("daoKhi", "Khí", 50)],
  "hoa/mai": [H("maiLoc", "Lộc", 20)],
  "hoa/quynh": [H("quynhNhan", "Số lần nhân Khí", 10, 2)],
  "hoa/huong-duong": [H("huongDuong", "Số cộng thêm mỗi lần", 50)],
  "hoa/phuong": [H("phuongLuc", "Lực", 500), H("phuongLan", "Số lần trước khi rụng", 20)],
  "hoa/sung": [H("sungKhi", "Khí", 50)],
  "hoa/sim": [H("simRut", "Số lá rút thêm", 9)],
  "bua/trong-dong": [B("trongDanh", "Số lần đánh thêm", 9)],
  "bua/quat-mo": [B("quatDoi", "Số lần đổi thêm", 9)],
  "bua/chieu-cap": [B("chieuCho", "Số chỗ thêm trên chiếu", 3)],
  "bua/tay-nai": [B("tuiCho", "Số chỗ thêm trong túi", 3)],
  "bua/don-ganh": [B("ganhGiam", "Phần trăm giảm giá", 90)],
  "bua/ong-heo": [B("heoLai", "Lãi tối đa (Lộc)", 50)],
  "bua/non-quai-thao": [B("nonTay", "Số lá cầm thêm", 3)],
  "bua/loa-phuong": [B("loaGiam", "Lộc được bớt", 9)],
};

const MOI_THE = new Map<string, TheSua>();
const them = (loai: TheSua["loai"], ds: string[], bang: Record<string, { ten: string }>, so: (ma: string, id: string) => TheSua["o"]) => {
  for (const id of ds) MOI_THE.set(`${loai}/${id}`, { doiTuong: bang[id], loai, id, o: so(`${loai}/${id}`, id) });
};
const theoBang = (ma: string) => O_SO[ma] ?? [];
them("chuc-nang", DS_CHUC_NANG, CHUC_NANG, theoBang);
them("ngu-hanh", DS_NGU_HANH, LA_NGU_HANH, theoBang);
them("hoa", DS_HOA, HOA, theoBang);
them("bua", DS_BUA, BUA, theoBang);
them("goi", Object.keys(GOI), GOI, (_, id) => [o(GOI[id as GoiId], "xem", "Số lá mở ra", 5)]);
them("combo", THU_TU_COMBO, COMBO, (_, id) => {
  const c = COMBO[id as keyof typeof COMBO];
  // Hầu hết combo con giáp chỉ lấy Khí từ số lá cùng hành nên không có Khí để sửa.
  return [o(c, "luc", "Lực ở cấp 1", 2000), ...(c.khi ? [o(c, "khi", khiTheoLa(id as Combo) ? "Khí cộng thêm" : "Khí ở cấp 1", 100)] : []), o(c, "capLuc", "Lực thêm mỗi cấp", 500, 0), o(c, "capKhi", "Khí thêm mỗi cấp", 50, 0)];
});

const hangCua = (t: TheSua) => (t.loai === "chuc-nang" ? CHUC_NANG[t.id as ChucNangId].hang : undefined);
const giaCua = (t: TheSua) => (t.loai === "combo" ? undefined : giaMua(t.loai, t.id));

/** Trạng thái đầy đủ của một thẻ, dùng cho form sửa. */
export type TheDay = { ten: string; gia?: number; hang?: Hang; tat: boolean; so: Record<string, number> };
const chup = (t: TheSua, ma: string): TheDay => ({
  ten: t.doiTuong.ten, gia: giaCua(t), hang: hangCua(t), tat: DA_TAT.has(ma), so: Object.fromEntries(t.o.map((x) => [x.khoa, x.kho[x.khoa]])),
});
const GOC = new Map([...MOI_THE].map(([ma, t]) => [ma, chup(t, ma)]));

export const theGoc = (ma: string) => GOC.get(ma);
export const theNay = (ma: string) => chup(MOI_THE.get(ma)!, ma);
export const oSo = (ma: string): OSo[] => MOI_THE.get(ma)?.o ?? [];
export const suaDuoc = (ma: string) => MOI_THE.has(ma);
export const GIA_TOI_DA = 99;
export const TEN_TOI_DA = 24;

let dang: BanChinh = {};
export const dangDung = () => dang;

/** Đưa mọi thẻ về số gốc rồi chép bản sửa đè lên. */
export function apDung(ban: BanChinh) {
  if (ban === dang) return;
  dang = ban;
  GIA_RIENG.clear();
  DA_TAT.clear();
  for (const [ma, t] of MOI_THE) {
    const goc = GOC.get(ma)!;
    const sua = ban[ma] ?? {};
    t.doiTuong.ten = sua.ten ?? goc.ten;
    if (goc.hang) CHUC_NANG[t.id as ChucNangId].hang = sua.hang ?? goc.hang;
    for (const x of t.o) x.kho[x.khoa] = sua.so?.[x.khoa] ?? goc.so[x.khoa];
    if (sua.gia !== undefined) GIA_RIENG.set(ma, sua.gia);
    if (sua.tat) DA_TAT.add(ma);
  }
}

const nguyen = (x: unknown, min: number, max: number): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;

/** Kiểm một thẻ gửi lên và chỉ giữ phần khác số gốc. Trả về lời báo lỗi nếu có chỗ sai. */
export function locSua(ma: string, vao: unknown): { sua: SuaThe } | { loi: string } {
  const t = MOI_THE.get(ma);
  const goc = GOC.get(ma);
  if (!t || !goc || typeof vao !== "object" || !vao) return { loi: "Không có thẻ này" };
  const x = vao as Record<string, unknown>;
  const sua: SuaThe = {};

  const ten = typeof x.ten === "string" ? x.ten.normalize("NFC").replace(/\s+/g, " ").trim() : "";
  if (!ten) return { loi: "Tên không được để trống" };
  if (ten.length > TEN_TOI_DA) return { loi: `Tên dài tối đa ${TEN_TOI_DA} ký tự` };
  if (ten !== goc.ten) sua.ten = ten;

  if (goc.hang) {
    if (typeof x.hang !== "string" || !Object.hasOwn(TEN_HANG, x.hang)) return { loi: "Hạng không đúng" };
    if (x.hang !== goc.hang) sua.hang = x.hang as Hang;
  }
  if (goc.gia !== undefined) {
    if (!nguyen(x.gia, 1, GIA_TOI_DA)) return { loi: `Giá phải là số nguyên từ 1 đến ${GIA_TOI_DA}` };
    if (x.gia !== giaTheoHang(ma, sua.hang ?? goc.hang)) sua.gia = x.gia;
    if (x.tat === true) sua.tat = true;
  }
  const so = (typeof x.so === "object" && x.so ? x.so : {}) as Record<string, unknown>;
  for (const y of t.o) {
    const n = so[y.khoa];
    if (!nguyen(n, y.min, y.max)) return { loi: `${y.nhan} phải là số nguyên từ ${y.min} đến ${y.max}` };
    if (n !== goc.so[y.khoa]) (sua.so ??= {})[y.khoa] = n;
  }
  return { sua };
}

/** Giá chung khi thẻ không có giá riêng. Lá chức năng thì theo hạng. */
export function giaTheoHang(ma: string, hang?: Hang): number | undefined {
  const goc = GOC.get(ma)!;
  if (!hang || hang === goc.hang) return goc.gia;
  return [...GOC.values()].find((g) => g.hang === hang)?.gia;
}

/** Số thẻ tối thiểu phải bật ở mỗi loại để chợ và gói luôn có hàng. */
const TOI_THIEU: [LoaiThe, string[], number, string][] = [
  ["chuc-nang", DS_CHUC_NANG, 5, "lá chức năng"], ["ngu-hanh", DS_NGU_HANH, 3, "lá ngũ hành"], ["hoa", DS_HOA, 3, "lá hoa"], ["goi", Object.keys(GOI), 1, "loại gói"],
];

/** Ghép bản sửa của một thẻ vào bản chung. `sua` rỗng nghĩa là thẻ về lại số gốc. */
export function ghepSua(ban: BanChinh, ma: string, sua: SuaThe): { ban: BanChinh } | { loi: string } {
  const moi = { ...ban };
  if (Object.keys(sua).length) moi[ma] = sua;
  else delete moi[ma];
  if (sua.tat) {
    for (const [loai, ds, can, ten] of TOI_THIEU) {
      if (ma.startsWith(`${loai}/`) && ds.filter((id) => !moi[`${loai}/${id}`]?.tat).length < can) return { loi: `Phải bật ít nhất ${can} ${ten}` };
    }
  }
  return { ban: moi };
}

/** Bản đọc từ nơi lưu có thể cũ hơn code: bỏ thẻ và con số không còn trong game. */
export function donBan(vao: unknown): BanChinh {
  const ra: BanChinh = {};
  if (typeof vao !== "object" || !vao) return ra;
  for (const [ma, x] of Object.entries(vao as Record<string, SuaThe>)) {
    const goc = GOC.get(ma);
    if (!goc || typeof x !== "object" || !x) continue;
    const day = { ...goc, ...x, gia: x.gia ?? giaTheoHang(ma, x.hang ?? goc.hang), so: { ...goc.so, ...x.so } };
    const kq = locSua(ma, day);
    if ("sua" in kq && Object.keys(kq.sua).length) ra[ma] = kq.sua;
  }
  return ra;
}
