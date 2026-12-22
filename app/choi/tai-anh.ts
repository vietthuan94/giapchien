"use client";

import { useEffect, useState } from "react";

/** Ảnh đã tải được giữ ở đây suốt lúc mở trang, nên lá nào hiện ra cũng có hình ngay. */
const kho = new Map<string, HTMLImageElement>();
const dangTai = new Map<string, Promise<void>>();
const CUNG_LUC = 24;
const THU_LAI = [600, 2000];

const nghi = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function taiMot(duong: string) {
  for (let lan = 0; ; lan++) {
    const h = new Image();
    h.src = duong;
    try {
      await h.decode();
      kho.set(duong, h);
      return;
    } catch {
      // Mạng chập chờn thì thử lại. Vẫn hỏng thì bỏ qua, thẻ có chữ thay hình.
      if (lan >= THU_LAI.length) return;
      await nghi(THU_LAI[lan]);
    }
  }
}

function tai(duong: string) {
  let h = dangTai.get(duong);
  if (!h) dangTai.set(duong, (h = taiMot(duong)));
  return h;
}

async function taiLanLuot(ds: string[], xong: () => void, con: () => boolean) {
  const hang = [...new Set(ds)];
  await Promise.all(Array.from({ length: CUNG_LUC }, async () => {
    for (let d = hang.shift(); d && con(); d = hang.shift()) {
      await tai(d);
      if (con()) xong();
    }
  }));
}

/** Tải `can` trước rồi tới `sau`. Trả về phần đã xong của `can`, từ 0 đến 1. */
export function useTaiAnh(bat: boolean, can: string[], sau: string[]) {
  const [phan, setPhan] = useState(0);
  useEffect(() => {
    if (!bat) return;
    let con = true;
    const tong = new Set(can).size;
    let n = 0;
    taiLanLuot(can, () => setPhan(++n / tong), () => con).then(() => {
      if (con) taiLanLuot(sau, () => {}, () => con);
    });
    return () => void (con = false);
    // Danh sách chỉ lấy một lần lúc mở trang; các ảnh thêm về sau đều nằm sẵn trong `sau`.
  }, [bat]);
  return phan;
}
