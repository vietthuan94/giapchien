/** Đo độ khó Giáp 6: node test/do-kho-6.ts [số ván] [hạt đầu] [bua,moi,kha]. Thêm "dau" ở cuối để chỉ dùng nhân vật có sẵn từ ván đầu. */
import { SO } from "../lib/giap6/du-lieu.ts";
import { SO_MO_SAN, THU_TU_MO } from "../lib/giap6/khach.ts";
import { choiVan, type May } from "./may-choi-6.ts";

const soVan = Number(process.argv[2] ?? 100);
const dau = Number(process.argv[3] ?? 1);
const hop = process.argv[5] === "dau" ? THU_TU_MO.slice(0, SO_MO_SAN) : undefined;
const giua = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0;
for (const may of (process.argv[4] ?? "bua,moi,kha").split(",") as May[]) {
  const dung = Array(13).fill(0);
  const tong: number[][] = Array.from({ length: 12 }, () => []);
  const cao: number[][] = Array.from({ length: 12 }, () => []);
  const khach: number[][] = Array.from({ length: 12 }, () => []);
  const dai: number[] = Array(13).fill(0);
  const cuoi: Record<string, number> = {};
  for (let i = 0; i < soVan; i++) {
    let caoHoi = 0;
    const v = choiVan(dau + i, may, hop, (a, h, b, k) => {
      if (h.t === "vaoHoi") { caoHoi = 0; khach[a.thang].push(a.khach.length); }
      if (!k) return;
      dai[Math.min(12, k.doan.length)]++;
      caoHoi = Math.max(caoHoi, k.diem);
      if (b.pha !== "choi") { tong[a.thang].push(b.diem); cao[a.thang].push(caoHoi); }
    });
    if (v.pha === "thang") for (const k of v.khach) cuoi[k.id] = (cuoi[k.id] ?? 0) + 1;
    dung[v.pha === "thang" ? 12 : v.thang]++;
  }
  let con = soVan;
  console.log(`\n${may}: thắng ${((dung[12] / soVan) * 100).toFixed(0)}% của ${soVan} ván. Đoàn dài mấy con (1 tới 12):`, dai.slice(1).join(" "));
  console.log("Qua được từng tháng:", dung.slice(0, 12).map((n, i) => { const t = con; con -= n; return `${i + 1}:${t ? Math.round((con / t) * 100) : "-"}%`; }).join(" "));
  console.log("Điểm cả hội, giữa:", tong.map((a) => Math.round(giua(a))).join(" "));
  console.log("Đoàn cao nhất hội, giữa:", cao.map((a) => Math.round(giua(a))).join(" "), "| nhân vật:", khach.map((a) => (a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(1)).join(" "));
  if (dung[12]) console.log("Hay có mặt khi thắng:", Object.entries(cuoi).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k} ${n}`).join(", "));
}
