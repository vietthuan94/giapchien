import "server-only";
import postgres from "postgres";
import { donBan, type BanChinh } from "../giap/chinh-sua.ts";

/** Neon nối qua Vercel tự cấp DATABASE_URL. Chưa nối thì game dùng số gốc và trang quản lý chỉ xem được. */
export const coCsdl = () => !!process.env.DATABASE_URL;

let sql: postgres.Sql | undefined;
let sanBang: Promise<unknown> | undefined;

async function moKho(): Promise<postgres.Sql> {
  // prepare: false vì Neon cấp địa chỉ đi qua bộ gộp kết nối.
  sql ??= postgres(process.env.DATABASE_URL!, { max: 2, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
  const s = sql;
  sanBang ??= s.begin(async (t) => {
    await t`select pg_advisory_xact_lock(7201)`;
    // Mỗi lần lưu thêm một dòng, dòng mới nhất là bản đang dùng. Nhờ vậy luôn lấy lại được bản cũ.
    await t`create table if not exists ban_chinh (id bigserial primary key, du_lieu jsonb not null, luc timestamptz not null default now())`;
    await t`create table if not exists dang_nhap_sai (nguon text not null, luc timestamptz not null default now())`;
  }).catch((loi) => {
    sanBang = undefined;
    throw loi;
  });
  await sanBang;
  return s;
}

/** Bản sửa đang dùng. Báo lỗi nếu có cơ sở dữ liệu mà không đọc được, để nơi gọi tự quyết. */
export async function docBan(): Promise<BanChinh> {
  if (!coCsdl()) return {};
  const s = await moKho();
  const [dong] = await s`select du_lieu from ban_chinh order by id desc limit 1`;
  return donBan(dong?.du_lieu);
}

/** Đọc bản mới nhất, sửa, rồi lưu thành dòng mới. Khóa lại để hai lần lưu cùng lúc không xóa mất của nhau. */
export async function suaBan(lam: (ban: BanChinh) => { ban: BanChinh } | { loi: string }): Promise<{ ban: BanChinh } | { loi: string }> {
  const s = await moKho();
  return s.begin(async (t) => {
    await t`select pg_advisory_xact_lock(7202)`;
    const [dong] = await t`select du_lieu from ban_chinh order by id desc limit 1`;
    const kq = lam(donBan(dong?.du_lieu));
    if ("ban" in kq) await t`insert into ban_chinh (du_lieu) values (${t.json(kq.ban as postgres.JSONValue)})`;
    return kq;
  }) as Promise<{ ban: BanChinh } | { loi: string }>;
}

const MOI_NGUON = 8;
const TAT_CA = 200;

/** Giữ một lượt thử mật khẩu trước khi so. Trả về false nếu đã thử sai quá nhiều trong 15 phút. */
export async function giuLuotThu(nguon: string): Promise<boolean> {
  const s = await moKho();
  return s.begin(async (t) => {
    await t`select pg_advisory_xact_lock(7203)`;
    await t`delete from dang_nhap_sai where luc < now() - interval '1 day'`;
    const [d] = await t`
      select count(*) filter (where nguon = ${nguon})::int as rieng, count(*)::int as chung
      from dang_nhap_sai where luc > now() - interval '15 minutes'`;
    if (d.rieng >= MOI_NGUON || d.chung >= TAT_CA) return false;
    await t`insert into dang_nhap_sai (nguon) values (${nguon})`;
    return true;
  });
}
export async function xoaLuotThu(nguon: string) {
  const s = await moKho();
  await s`delete from dang_nhap_sai where nguon = ${nguon}`;
}
