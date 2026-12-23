import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { HOA as HOA_1, TEN_HANH, VONG_SINH, tenChi, type Hanh } from "../../../lib/giap/du-lieu.ts";
import { HOA } from "../../../lib/giap2/du-lieu.ts";
import type { La } from "../../../lib/giap2/van-choi.ts";
import { HinhHoa } from "../hinh.tsx";
import { DauNhom, Noi, anh, anhCon } from "../the-bai.tsx";

export const tenLa = (l: La) => `${tenChi(l.so)} ${TEN_HANH[l.hanh]}`;
export const anhNen = (h: Hanh) => anh(`khung/nen/${h}.webp`);

/** Nhấn giữ để xem lá. Buông tay sau khi giữ thì không tính là bấm. */
function useGiu(onGiu?: () => void, onClick?: () => void) {
  const den = useRef<ReturnType<typeof setTimeout>>(undefined);
  const daGiu = useRef(false);
  const tu = useRef([0, 0]);
  const thoi = () => clearTimeout(den.current);
  useEffect(() => thoi, []);
  return {
    onPointerDown: (e: PointerEvent) => {
      thoi();
      daGiu.current = false;
      tu.current = [e.clientX, e.clientY];
      if (onGiu) den.current = setTimeout(() => {
        daGiu.current = true;
        onGiu();
      }, 400);
    },
    onPointerMove: (e: PointerEvent) => void (Math.hypot(e.clientX - tu.current[0], e.clientY - tu.current[1]) > 10 && thoi()),
    onPointerUp: thoi,
    onPointerLeave: thoi,
    onPointerCancel: thoi,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClick: (e: MouseEvent) => {
      const boQua = daGiu.current && e.detail > 0;
      daGiu.current = false;
      if (!boQua) onClick?.();
    },
  };
}

/** Lá của Giáp 2: không có số, chỉ có con giáp, màu hành và một dấu tròn đôi bạn. */
export function LaRuoc({ la, lop = "", doi, bam, giu, chu, tat, chon, kieu }: {
  la: La; lop?: string; doi?: boolean; chu?: string; tat?: boolean; chon?: boolean; bam?: () => void; giu?: () => void; kieu?: CSSProperties;
}) {
  const xuLy = useGiu(giu, bam);
  const mota = `${tenLa(la)}${la.hoa ? `, ${HOA_1[la.hoa].ten}: ${HOA[la.hoa].mota}` : ""}${la.cong ? `, thêm ${la.cong} Lực` : ""}`;
  const trong = (
    <>
      <span className={`mat h-${la.hanh}`} style={{ backgroundImage: `url("${anhNen(la.hanh)}")` }}>
        <img src={anhCon(la.so)} alt="" decoding="sync" draggable={false} />
      </span>
      <span className="ten-la"><i>{tenChi(la.so)}</i><b>{TEN_HANH[la.hanh]}</b></span>
      <span className={`dau-doi${doi ? " hop" : ""}`}><DauNhom loai="nhi" so={la.so} /></span>
      {la.hoa && <span className="dau-hoa"><HinhHoa id={la.hoa} /></span>}
      {la.cong > 0 && <span className="cong-luc">+{la.cong}</span>}
    </>
  );
  const ten = `la-bai la-ruoc ${lop}`;
  return (
    <span className="cho-la" style={kieu}>
      {bam ? <button type="button" className={ten} aria-label={mota} aria-pressed={chon} title={mota} disabled={tat} {...xuLy}>{trong}</button> : <span className={ten} role="img" aria-label={mota} title={mota}>{trong}</span>}
      {chu && <Noi chu={chu} />}
    </span>
  );
}

/** Thứ tự nối đoàn: Mộc, Hỏa, Thổ, Kim, Thủy rồi quay lại Mộc. Hành cần tiếp theo sáng lên. */
export function VongHanh({ can }: { can?: Hanh | "moi" }) {
  return (
    <ol className="vong-hanh" aria-label="Thứ tự nối: Mộc, Hỏa, Thổ, Kim, Thủy, rồi lại Mộc">
      {VONG_SINH.map((h) => <li key={h} className={`h-${h}${can === h || can === "moi" ? " can" : can ? " nhat" : ""}`}>{TEN_HANH[h]}</li>)}
    </ol>
  );
}
