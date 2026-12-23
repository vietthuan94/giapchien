/** node test/do-kho-4.ts [số ván] [hạt đầu] [bộ bài] [bậc] [doi|moi]: máy chơi nhiều ván rồi in tỷ lệ qua từng màn. Có `doi` thì máy chỉ đánh lá lẻ và Cặp Đôi, có `moi` thì máy chơi như người mới. */
import type { Bac, BoBaiId } from "../lib/giap4/du-lieu.ts";
import { mocHienTai } from "../lib/giap4/van-choi.ts";
import { CHI_DANH, buocMay, buocMoi, choiHet, hayNhatVoi } from "./may-choi-4.ts";

const [n, dau] = [Number(process.argv[2] ?? 40), Number(process.argv[3] ?? 1)];
if (process.argv[6] === "doi") CHI_DANH.bo = ["capDoi", "docHanh"];
const toi: number[] = Array(26).fill(0);
const danh: number[][] = Array.from({ length: 24 }, () => []);
const doi: number[][] = Array.from({ length: 24 }, () => []);
const cuoi: Record<string, number> = {};
const ket: Record<string, number> = {};
let tich = 0;
for (let i = 0; i < n; i++) {
  const c = choiHet(dau + i * 7919, process.argv[4] as BoBaiId | undefined, Number(process.argv[5] ?? 1) as Bac, (t, h, s) => {
    if (h.t === "danh" && t.lanThu === 0) doi[t.chang * 3 + t.man].push(hayNhatVoi(t, ["capDoi"]) / mocHienTai(t));
    if (h.t === "danh") danh[t.chang * 3 + t.man].push((s.diem - t.diem) / mocHienTai(t));
  }, process.argv[6] === "moi" ? buocMoi : buocMay);
  const k = c.pha === "thang" ? 24 : c.chang * 3 + c.man;
  for (let j = 0; j <= k; j++) toi[j]++;
  for (const x of c.khach) cuoi[x.id] = (cuoi[x.id] ?? 0) + 1;
  if (c.thongKe.boCao) ket[c.thongKe.boCao] = (ket[c.thongKe.boCao] ?? 0) + 1;
  tich += c.thongKe.tich.length;
}
const giua = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
for (let k = 0; k < 24; k++) console.log(`Chặng ${Math.floor(k / 3) + 1}.${(k % 3) + 1}: tới ${((100 * toi[k]) / n).toFixed(0).padStart(3)}%, qua ${((100 * toi[k + 1]) / Math.max(1, toi[k])).toFixed(0).padStart(3)}%, một lần đánh = ${giua(danh[k]).toFixed(2)} mốc, một Cặp Đôi = ${giua(doi[k]).toFixed(2)} mốc, 4 Cặp Đôi đủ qua ${((100 * doi[k].filter((x) => x >= 0.25).length) / Math.max(1, doi[k].length)).toFixed(0)}%`);
console.log(`Thắng ${((100 * toi[24]) / n).toFixed(1)}% của ${n} ván. Tích xưa mỗi ván ${(tich / n).toFixed(2)}.`);
console.log("Bộ cao nhất:", ket);
console.log("Khách lúc hết ván:", Object.entries(cuoi).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([a, b]) => `${a} ${b}`).join(", "));
