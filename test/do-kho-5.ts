/** node test/do-kho-5.ts [số ván] [hạt đầu] [may|ngay|moi|bua] [bộ bài] [bậc]: máy chơi nhiều ván rồi in tỷ lệ qua từng màn. `ngay` là máy biết tính nhưng có nhóm thì hạ liền, không gom. */
import type { Bac, BoBaiId } from "../lib/giap5/du-lieu.ts";
import { mocHienTai, mocMan } from "../lib/giap5/van-choi.ts";
import { CACH, buocBua, buocMay, buocMoi, choiHet } from "./may-choi-5.ts";

const [n, dau, ai] = [Number(process.argv[2] ?? 40), Number(process.argv[3] ?? 1), process.argv[4] ?? "may"];
if (ai === "ngay") CACH.ha = "ngay";
const toi: number[] = Array(26).fill(0);
const o = () => Array.from({ length: 24 }, () => [] as number[]);
const [diem, nhom, du, them] = [o(), o(), o(), o()];
const cuoi: Record<string, number> = {};
let [tich, lien, sac, tam, ha, luot] = [0, 0, 0, 0, 0, 0];
for (let i = 0; i < n; i++) {
  const c = choiHet(dau + i * 7919, (process.argv[5] ?? "giap-co") as BoBaiId, Number(process.argv[6] ?? 1) as Bac, (t, h, s) => {
    const k = t.chang * 3 + t.man;
    if (h.t === "nhat") luot++;
    if (h.t === "ha") {
      ha++;
      if (t.lien > 0) lien++;
      const m = s.daHa.at(-1)!;
      if (m.sac) sac++;
      if (m.loai === "tamHop") tam++;
    }
    if (t.pha === "choi" && s.pha !== "choi") {
      diem[k].push(s.diem / mocHienTai(s));
      nhom[k].push(s.daHa.length);
      du[k].push(s.conNhat);
      them[k].push(s.doiThu.them / mocMan(s, s.man));
    }
  }, ai === "moi" ? buocMoi : ai === "bua" ? buocBua : buocMay);
  const k = c.pha === "thang" ? 24 : c.chang * 3 + c.man;
  for (let j = 0; j <= k; j++) toi[j]++;
  for (const x of c.khach) cuoi[x.id] = (cuoi[x.id] ?? 0) + 1;
  tich += c.thongKe.tich.length;
}
const giua = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
const tb = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
for (let k = 0; k < 24 && toi[k]; k++) console.log(`${Math.floor(k / 3) + 1}.${(k % 3) + 1}: tới ${((100 * toi[k]) / n).toFixed(0).padStart(3)}%, qua ${((100 * toi[k + 1]) / Math.max(1, toi[k])).toFixed(0).padStart(3)}%, điểm/mốc ${giua(diem[k]).toFixed(2)}, ${tb(nhom[k]).toFixed(1)} nhóm, dư ${tb(du[k]).toFixed(1)} lượt, đối thủ thêm ${(100 * tb(them[k])).toFixed(0)}%`);
console.log(`Thắng ${((100 * toi[24]) / n).toFixed(1)}% của ${n} ván. Tích xưa mỗi ván ${(tich / n).toFixed(2)}. Liền Tay ${((100 * lien) / ha).toFixed(0)}%, Đồng Sắc ${((100 * sac) / ha).toFixed(0)}%, Tam Hợp ${((100 * tam) / ha).toFixed(0)}% các nhóm. ${(luot / n).toFixed(0)} lượt nhặt mỗi ván.`);
if (process.argv[7]) console.log("Khách lúc hết ván:", Object.entries(cuoi).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([a, b]) => `${a} ${b}`).join(", "));
