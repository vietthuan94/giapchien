/** Đo độ khó Giáp 5: node test/do-kho-5.ts [số ván] [hạt đầu] [bua,moi,kha]. Thêm "dau" ở cuối để chỉ dùng nhân vật có sẵn từ ván đầu. */
import { SO } from "../lib/giap5/du-lieu.ts";
import { SO_MO_SAN, THU_TU_MO } from "../lib/giap5/khach.ts";
import { choiVan, type May } from "./may-choi-5.ts";

const soVan = Number(process.argv[2] ?? 100);
const dau = Number(process.argv[3] ?? 1);
const hop = process.argv[5] === "dau" ? THU_TU_MO.slice(0, SO_MO_SAN) : undefined;
const giua = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0;
for (const may of (process.argv[4] ?? "bua,moi,kha").split(",") as May[]) {
  const dung = Array(13).fill(0);
  const tong: number[][] = Array.from({ length: 12 }, () => []);
  const cao: number[][] = Array.from({ length: 12 }, () => []);
  const khach: number[][] = Array.from({ length: 12 }, () => []);
  const kieu = { mau: 0, lien: 0, con: 0 };
  let dat = 0, an = 0, doi = 0, ba = 0;
  const cuoi: Record<string, number> = {};
  for (let i = 0; i < soVan; i++) {
    let caoHoi = 0;
    const v = choiVan(dau + i, may, hop, (a, h, b, k) => {
      if (h.t === "vaoHoi") { caoHoi = 0; khach[a.thang].push(a.khach.length); }
      if (!k) return;
      dat++;
      if (k.hang.length) an++;
      if (k.hang.length === 2) doi++;
      if (k.hang.length > 2) ba++;
      for (const x of k.hang) for (const y of x.kieu) kieu[y]++;
      caoHoi = Math.max(caoHoi, k.diem);
      if (b.pha !== "choi") { tong[a.thang].push(b.diem / (SO.dat - b.conDat)); cao[a.thang].push(caoHoi); }
    });
    if (v.pha === "thang") for (const k of v.khach) cuoi[k.id] = (cuoi[k.id] ?? 0) + 1;
    dung[v.pha === "thang" ? 12 : v.thang]++;
  }
  let con = soVan;
  console.log(`\n${may}: thắng ${((dung[12] / soVan) * 100).toFixed(0)}% của ${soVan} ván. Mỗi ván đặt ${(dat / soVan).toFixed(0)} con, ăn ${((an / dat) * 100).toFixed(0)}% lượt đặt, trong đó hai hàng ${((doi / an) * 100).toFixed(0)}%, ba hàng ${((ba / an) * 100).toFixed(0)}%.`, kieu);
  console.log("Qua được từng tháng:", dung.slice(0, 12).map((n, i) => { const t = con; con -= n; return `${i + 1}:${t ? Math.round((con / t) * 100) : "-"}%`; }).join(" "));
  console.log("Điểm mỗi lượt đặt, giữa:", tong.map((a) => Math.round(giua(a))).join(" "));
  console.log("Lần ăn cao nhất hội, giữa:", cao.map((a) => Math.round(giua(a))).join(" "), "| nhân vật:", khach.map((a) => (a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(1)).join(" "));
  if (dung[12]) console.log("Hay có mặt khi thắng:", Object.entries(cuoi).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k} ${n}`).join(", "));
}
