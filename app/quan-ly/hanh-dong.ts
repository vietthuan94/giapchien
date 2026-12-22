"use server";

import { revalidatePath } from "next/cache";
import { ghepSua, locSua, type BanChinh } from "../../lib/giap/chinh-sua.ts";
import { giuLuotThu, suaBan, xoaLuotThu } from "../../lib/kho/csdl.ts";
import { daDangNhap, dungMatKhau, ghiPhien, nguonGui, thieuGi, xoaPhien } from "../../lib/kho/dang-nhap.ts";

export async function dangNhap(_: string | undefined, form: FormData): Promise<string | undefined> {
  const thieu = thieuGi();
  if (thieu) return thieu;
  const nhap = form.get("mat-khau");
  if (typeof nhap !== "string" || !nhap || nhap.length > 200) return "Nhập mật khẩu";
  try {
    const nguon = await nguonGui();
    if (!(await giuLuotThu(nguon))) return "Thử sai quá nhiều lần. Đợi 15 phút rồi thử lại.";
    if (!dungMatKhau(nhap)) return "Mật khẩu không đúng";
    await xoaLuotThu(nguon);
  } catch (loi) {
    console.error("Đăng nhập", loi);
    return "Không kết nối được nơi lưu. Thử lại sau ít phút.";
  }
  await ghiPhien();
  revalidatePath("/quan-ly");
}

export async function dangXuat() {
  await xoaPhien();
  revalidatePath("/quan-ly");
}

/** Lưu một thẻ. `the` là trạng thái đầy đủ của form, hoặc null để đưa thẻ về số gốc. */
export async function luuThe(ma: string, the: unknown): Promise<{ ban: BanChinh } | { loi: string }> {
  if (!(await daDangNhap())) return { loi: "Hết phiên đăng nhập. Tải lại trang rồi đăng nhập lại." };
  if (typeof ma !== "string") return { loi: "Không có thẻ này" };
  const loc = the === null ? { sua: {} } : locSua(ma, the);
  if ("loi" in loc) return loc;
  try {
    const kq = await suaBan((ban) => ghepSua(ban, ma, loc.sua));
    if ("ban" in kq) {
      revalidatePath("/choi");
      revalidatePath("/quan-ly");
    }
    return kq;
  } catch (loi) {
    console.error("Lưu thẻ", loi);
    return { loi: "Chưa lưu được vì mất kết nối với nơi lưu. Bấm Lưu lại lần nữa." };
  }
}
