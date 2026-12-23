/** node test/do-kho-2.ts [số ván] [hạt giống đầu]: máy chơi nhiều ván Giáp 2 rồi in tỷ lệ qua từng màn. */
import { choiHet } from "./may-choi-2.ts";
import { mocHienTai } from "../lib/giap2/van-choi.ts";

const n = Number(process.argv[2] ?? 100);
const dau = Number(process.argv[3] ?? 1);
const toi: number[] = Array(26).fill(0);
const o = () => Array.from({ length: 24 }, () => [] as number[]);
const [tyLe, luot, soLa, dai] = [o(), o(), o(), o()];
for (let i = 0; i < n; i++) {
  const c = choiHet(dau + i, (t, h, s) => {
    if (h.t !== "danh") return;
    const k = t.chang * 3 + t.man;
    luot[k].push(s.diem - t.diem);
    soLa[k].push(h.la.length);
    dai[k].push(s.doan.dai);
    if (s.pha !== "choi") tyLe[k].push(s.diem / mocHienTai(t));
  });
  const k = c.pha === "thang" ? 24 : c.chang * 3 + c.man;
  for (let j = 0; j <= k; j++) toi[j]++;
}
const giua = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
const tb = (a: number[]) => (a.reduce((s, x) => s + x, 0) / Math.max(1, a.length)).toFixed(1);
for (let k = 0; k < 24; k++) {
  const p = (a: number, b: number) => ((100 * a) / Math.max(1, b)).toFixed(0).padStart(3);
  console.log(`Chặng ${Math.floor(k / 3) + 1} màn ${(k % 3) + 1}: tới ${p(toi[k], n)}%, qua ${p(toi[k + 1], toi[k])}%, điểm/mốc ${giua(tyLe[k]).toFixed(2)}, một lượt ${giua(luot[k])}, ${tb(soLa[k])} lá, đoàn ${tb(dai[k])}`);
}
console.log(`Thắng ${((100 * toi[24]) / n).toFixed(1)}% trong ${n} ván`);
