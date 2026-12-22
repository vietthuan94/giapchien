import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { coCsdl } from "./csdl.ts";

const TEN_COOKIE = "giap-quan-ly";
const SO_NGAY = 30;
const DAI_TOI_THIEU = 12;

/** Vì sao chưa đăng nhập được, hoặc undefined nếu đã đủ. */
export function thieuGi(): string | undefined {
  const mk = process.env.MAT_KHAU_QUAN_LY;
  if (!coCsdl()) return "Chưa nối Neon với dự án này trên Vercel, nên chưa có chỗ lưu.";
  if (!mk) return "Chưa đặt mật khẩu MAT_KHAU_QUAN_LY trên Vercel.";
  if (mk.length < DAI_TOI_THIEU) return `Mật khẩu MAT_KHAU_QUAN_LY trên Vercel phải từ ${DAI_TOI_THIEU} ký tự trở lên.`;
}

/** Khóa ký lấy từ mật khẩu, nên đổi mật khẩu là mọi máy đang đăng nhập phải vào lại. */
let khoa: Buffer | undefined;
const layKhoa = () => (khoa ??= scryptSync(process.env.MAT_KHAU_QUAN_LY!, "giap-quan-ly-v1", 32));
const ky = (s: string) => createHmac("sha256", layKhoa()).update(s).digest();

export const dungMatKhau = (nhap: string) => timingSafeEqual(ky(`mk:${nhap}`), ky(`mk:${process.env.MAT_KHAU_QUAN_LY}`));

/** Nơi gửi yêu cầu, đã băm để không lưu địa chỉ IP. */
export async function nguonGui() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "khong-ro";
  return ky(`ip:${ip}`).toString("hex").slice(0, 32);
}

export async function ghiPhien() {
  const het = `${Date.now() + SO_NGAY * 864e5}`;
  (await cookies()).set(TEN_COOKIE, `${het}.${ky(`phien:${het}`).toString("hex")}`, {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/quan-ly", maxAge: SO_NGAY * 86400,
  });
}
export async function xoaPhien() {
  (await cookies()).set(TEN_COOKIE, "", { path: "/quan-ly", maxAge: 0 });
}
export async function daDangNhap(): Promise<boolean> {
  const c = (await cookies()).get(TEN_COOKIE)?.value;
  if (!c || thieuGi()) return false;
  const [het, dau] = c.split(".");
  if (!/^\d+$/.test(het) || !/^[0-9a-f]{64}$/.test(dau ?? "")) return false;
  return timingSafeEqual(Buffer.from(dau, "hex"), ky(`phien:${het}`)) && Number(het) > Date.now();
}
