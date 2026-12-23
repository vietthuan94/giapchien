import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/** Mã chung của mọi ảnh trong game. Đổi một ảnh thì mã đổi, trình duyệt tự tải bản mới. */
function banAnh() {
  const ma = createHash("sha256");
  for (const thuMuc of ["the", "khung", "con", "tranh", "tranh-nhe"]) {
    const goc = join(process.cwd(), "public", thuMuc);
    let ds: string[];
    try {
      ds = readdirSync(goc, { recursive: true }).map(String).filter((f) => /\.\w+$/.test(f)).sort();
    } catch {
      continue; // Chưa chạy nen-tranh thì chưa có tranh-nhe.
    }
    for (const f of ds) ma.update(`${thuMuc}/${f}`).update(readFileSync(join(goc, f)));
  }
  return ma.digest("hex").slice(0, 10);
}

const ANH = "/:thuMuc(the|khung|con|tranh|tranh-nhe)/:duong*";

const cauHinh: NextConfig = {
  env: { BAN_ANH: banAnh(), BAN_GAME: process.env.VERCEL_GIT_COMMIT_SHA ?? "may-nha" },
  // Giáp 2, 5, 6 đã gỡ, ai còn giữ đường dẫn cũ thì về màn chọn bộ.
  redirects: async () => [{ source: "/choi/:bo(giap-2|giap-5|giap-6)", destination: "/choi", permanent: false }],
  // Mặc định ảnh trong public bị hỏi lại máy chủ mỗi lần hiện ra. Ảnh có ?v= thì giữ hẳn trong máy người chơi.
  headers: async () => [
    { source: ANH, missing: [{ type: "query", key: "v" }], headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    { source: ANH, has: [{ type: "query", key: "v" }], headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/giay.webp", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
  ],
};

export default cauHinh;
