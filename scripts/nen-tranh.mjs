/**
 * Nén tranh trong public/tranh thành WebP nhỏ ở public/tranh-nhe để game tải nhanh.
 * Tự chạy trước mỗi lần dev và build. Bản gốc giữ nguyên.
 */
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { join, parse } from "node:path";
import sharp from "sharp";

const GOC = "public/tranh";
const NHE = "public/tranh-nhe";
/** Trong game thẻ rộng tối đa 150 px, ở /quan-ly tối đa 300 px, nên 480 px là đủ nét. */
const RONG = 480;
/** Tranh nạp âm là ô vuông kín nền, game cắt tròn, rộng tối đa 220 px. Tranh hội của Giáp 3 trải ngang nửa màn hình. */
const RONG_RIENG = { "nap-am": 440, hoi: 900 };
/** Hình nền trong suốt: cắt bỏ phần trống quanh hình rồi thu nhỏ, vì chỉ hiện ở cỡ icon. */
const HINH = { hoa: 320, goi: 400, "giap-3": 400 };

await rm(NHE, { recursive: true, force: true });
let truoc = 0;
let sau = 0;
for (const nhom of await readdir(GOC)) {
  await mkdir(join(NHE, nhom), { recursive: true });
  const ds = (await readdir(join(GOC, nhom))).filter((f) => /^[a-z-]+\.(webp|png|jpe?g)$/.test(f));
  await Promise.all(ds.map(async (f) => {
    const vao = join(GOC, nhom, f);
    try {
      const { size } = await (HINH[nhom] ? sharp(vao).trim() : sharp(vao)).resize({ width: HINH[nhom] ?? RONG_RIENG[nhom] ?? RONG, withoutEnlargement: true }).webp({ quality: 84 }).toFile(join(NHE, nhom, `${parse(f).name}.webp`));
      const goc = await stat(vao);
      truoc += goc.size;
      sau += size;
    } catch (loi) {
      // Ảnh hỏng thì bỏ qua: game dùng file gốc của ảnh đó.
      console.warn(`Không nén được ${vao}: ${loi.message}`);
    }
  }));
}
console.log(`Nén tranh: ${(truoc / 1e6).toFixed(1)} MB còn ${(sau / 1e6).toFixed(1)} MB`);
