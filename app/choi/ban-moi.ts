"use client";

import { useEffect, useState } from "react";

const MOI = 10 * 60 * 1000;

/** Đúng khi web đã có bản game mới hơn bản đang mở. Hỏi mỗi 10 phút và mỗi lần quay lại trang. */
export function useBanMoi() {
  const [moi, setMoi] = useState(false);
  useEffect(() => {
    if (moi) return;
    const hoi = async () => {
      if (document.hidden) return;
      try {
        const r = await fetch("/ban-game", { cache: "no-store" });
        if (r.ok && (await r.text()) !== process.env.BAN_GAME) setMoi(true);
      } catch {
        // Mất mạng thì lần sau hỏi lại.
      }
    };
    const t = setInterval(hoi, MOI);
    document.addEventListener("visibilitychange", hoi);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", hoi);
    };
  }, [moi]);
  return moi;
}
