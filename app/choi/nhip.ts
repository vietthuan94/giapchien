import { useLayoutEffect, useState } from "react";

/** Nhịp chấm điểm, tính bằng mili giây. Muốn nhanh hay chậm thì chỉnh ở đây. */
export const NHIP = {
  /** Hiện tên combo cùng Lực, Khí ban đầu. */
  combo: 800,
  /** Lá đầu tiên cộng điểm. Mỗi bước sau ngắn bớt theo hệ số, nhưng không dưới mức nhanh nhất. */
  buoc: 560,
  heSo: 0.9,
  nhanhNhat: 220,
  /** Số Lực, Khí chạy từ số cũ lên số mới trong mỗi bước. */
  chaySo: 200,
  /** Lực × Khí chạy ra tổng, điểm của màn chạy lên cùng lúc. */
  chayTong: 700,
  /** Dừng lại nhìn tổng trước khi rút bài, và trước khi qua màn hoặc hết ván. */
  nghi: 600,
  nghiHetMan: 1100,
};

/** Bước thứ i của một lần chấm được hiện trong bao lâu. Bước 0 là combo. */
export const lauBuoc = (i: number) => (i === 0 ? NHIP.combo : Math.max(NHIP.nhanhNhat, NHIP.buoc * NHIP.heSo ** (i - 1)));

export const itChuyenDong = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Số chạy dần từ `tu` đến `den`. Hai số bằng nhau thì đứng yên. */
export function useSoChay(tu: number, den: number, lau: number) {
  const [n, setN] = useState(tu);
  useLayoutEffect(() => {
    if (tu === den || itChuyenDong()) return setN(den);
    setN(tu);
    const dau = performance.now();
    let khung = requestAnimationFrame(function chay(gio) {
      const p = Math.min(1, Math.max(0, (gio - dau) / lau));
      setN(Math.round(tu + (den - tu) * (1 - (1 - p) ** 2)));
      if (p < 1) khung = requestAnimationFrame(chay);
    });
    return () => cancelAnimationFrame(khung);
  }, [tu, den, lau]);
  return tu === den ? den : n;
}
