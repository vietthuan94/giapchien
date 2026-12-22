"use client";

import Image from "next/image";
import { useState } from "react";

const LA_BAI = [
  { hinh: "hoa-1", ten: "Tý", con: "Chuột", so: 1 },
  { hinh: "moc-9", ten: "Thân", con: "Khỉ", so: 9 },
  { hinh: "kim-3", ten: "Dần", con: "Hổ", so: 3 },
  { hinh: "thuy-5", ten: "Thìn", con: "Rồng", so: 5 },
  { hinh: "tho-4", ten: "Mão", con: "Mèo", so: 4 },
];

export default function XoeBai() {
  const [chon, setChon] = useState(2);
  const la = LA_BAI[chon];

  return (
    <section className="ban" aria-label="Vài lá trong bộ bài">
      <div className="xoe">
        {LA_BAI.map((l, i) => (
          <button
            key={l.hinh}
            type="button"
            className="la"
            style={{ "--i": i - 2, "--cao": Math.abs(i - 2) } as React.CSSProperties}
            aria-pressed={i === chon}
            aria-label={`Lá ${l.ten}, con ${l.con}, số ${l.so}`}
            onClick={() => setChon(i)}
          >
            <Image src={`/the/${l.hinh}.webp`} alt="" width={732} height={1027} sizes="(max-width: 700px) 34vw, 270px" priority />
          </button>
        ))}
      </div>
      <p className="ten" aria-live="polite">
        <strong>{la.ten}</strong> con {la.con}, số {la.so}
      </p>
    </section>
  );
}
