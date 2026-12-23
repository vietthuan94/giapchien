/** Đo độ khó Giáp 3: node test/do-kho-3.ts [số ván] [hạt đầu] */
import { choiVan, type Kieu } from "./may-choi-3.ts";

const soVan = Number(process.argv[2] ?? 200);
const dau = Number(process.argv[3] ?? 1);
for (const kieu of ["bua", "moi", "kha"] as Kieu[]) {
  const dung = Array(13).fill(0);
  const diem: number[][] = Array.from({ length: 12 }, () => []);
  let buoc = 0, tan = 0, luot = 0, dong = 0;
  for (let i = 0; i < soVan; i++) {
    const v = choiVan(dau + i, kieu, (a, h, b) => {
      buoc++;
      if (h.t === "chot" || b.thongKe.tan > a.thongKe.tan) {
        luot++;
        dong += b.vuaRoi!.soCon;
        diem[a.thang].push(b.vuaRoi!.diem);
      }
    });
    tan += v.thongKe.tan;
    dung[v.pha === "thang" ? 12 : v.thang]++;
  }
  console.log(`\n${kieu}: thắng ${((dung[12] / soVan) * 100).toFixed(1)}%, mỗi ván ${(buoc / soVan).toFixed(0)} thao tác, tan ${((tan / luot) * 100).toFixed(0)}% số lượt, trung bình ${(dong / luot).toFixed(1)} con`);
  console.log("Dừng ở tháng:", dung.slice(0, 12).map((n, i) => `${i + 1}:${n}`).join(" "));
  const giua = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0;
  console.log("Điểm giữa mỗi lượt:", diem.map(giua).join(" "));
}
