import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent } from "react";
import { CHUC_NANG, HANH, HOA, LA_NGU_HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG, TEN_HANG, TEN_HANH, tenChi, tenCon, type ChucNangId, type HoaId, type NguHanhId } from "../../lib/giap/du-lieu.ts";
import { soCua, type La } from "../../lib/giap/cham-diem.ts";
import { HinhChucNang, HinhHanh, HinhHoa } from "./hinh.tsx";
import { anh, datGoc, datTranh, moiTranh, tranhCua, type KhoTranh } from "./kho-tranh.ts";

export { anh, datGoc, datTranh, type KhoTranh };

const NHOM = { nhi: NHOM_NHI_HOP, tam: NHOM_TAM_HOP, xung: NHOM_TU_XUNG };
/** Ký hiệu cho biết lá này ghép được bộ gì với lá đang chọn. */
export type GoiY = keyof typeof NHOM;

/** Mỗi nhóm có ký hiệu màu riêng, cắt từ lá gốc; tệp mang số nhỏ nhất của nhóm. */
const anhDau = (loai: GoiY, nhom: number[]) => anh(`khung/dau/${loai}-${Math.min(...nhom)}.webp`);
export const DauNhom = ({ loai, so }: { loai: GoiY; so: number }) => (
  <img className="dau-nhom" src={anhDau(loai, NHOM[loai].find((n) => n.includes(so))!)} alt="" width={96} height={96} draggable={false} />
);

/** Hình hỏng thì ẩn đi để thấy chữ hoặc icon nằm dưới. */
const anHinh = (e: SyntheticEvent<HTMLImageElement>) => void (e.currentTarget.style.visibility = "hidden");

export const tenLa = (l: La) => `${tenChi(l.so)} ${TEN_HANH[l.hanh]}`;

export function LaBai({ la, chon, goiY, bay, onClick, onGiu, chu, tat, kieu }: {
  la: La; chon?: boolean; goiY?: GoiY[]; bay?: string; chu?: string; tat?: boolean; onClick?: () => void; onGiu?: () => void; kieu?: CSSProperties;
}) {
  // Nhấn giữ để xem lá. Buông tay sau khi giữ thì không tính là bấm chọn.
  const den = useRef<ReturnType<typeof setTimeout>>(undefined);
  const daGiu = useRef(false);
  const tu = useRef([0, 0]);
  const thoi = () => clearTimeout(den.current);
  useEffect(() => thoi, []);
  const giu = onGiu && {
    onPointerDown: (e: PointerEvent) => {
      thoi();
      daGiu.current = false;
      tu.current = [e.clientX, e.clientY];
      den.current = setTimeout(() => {
        daGiu.current = true;
        onGiu();
      }, 400);
    },
    onPointerMove: (e: PointerEvent) => {
      if (Math.hypot(e.clientX - tu.current[0], e.clientY - tu.current[1]) > 10) thoi();
    },
    onPointerUp: thoi,
    onPointerLeave: thoi,
    onPointerCancel: thoi,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
  };
  const bam = (e: MouseEvent) => {
    const boQua = daGiu.current && e.detail > 0;
    daGiu.current = false;
    if (!boQua) onClick?.();
  };
  const mota = la.up ? "Lá úp" : `${tenLa(la)}, con ${tenCon(la.so)}, số ${soCua(la)}${la.hoa ? `, ${HOA[la.hoa].ten}` : ""}`;
  const trong = la.up ? (
    <img src={anh("khung/mat-sau.webp")} alt="" decoding="sync" onError={anHinh} draggable={false} />
  ) : (
    <>
      <span className={`chu-nen h-${la.hanh}`} aria-hidden="true"><b>{la.so}</b>{tenChi(la.so)}</span>
      <img src={anh(`the/nho/${la.hanh}-${la.so}.webp`)} alt="" decoding="sync" onError={anHinh} draggable={false} />
      {la.hoa && <span className="dau-hoa"><HinhHoa id={la.hoa} /></span>}
      {la.cong > 0 && <span className="dau-cong">+{la.cong}</span>}
      {goiY?.length ? <span className="goi-y">{goiY.map((g) => <DauNhom key={g} loai={g} so={la.so} />)}</span> : null}
    </>
  );
  const lop = `la-bai${chon ? " chon" : ""}${bay ? ` ${bay}` : ""}`;
  return (
    <span className="cho-la" style={kieu}>
      {onClick ? (
        <button type="button" className={lop} aria-pressed={!!chon} aria-label={mota} title={mota} onClick={bam} {...giu} disabled={tat}>{trong}</button>
      ) : (
        <span className={lop} role="img" aria-label={mota}>{trong}</span>
      )}
      {chu && <Noi chu={chu} />}
    </span>
  );
}

const MAU: Record<string, string> = { Lực: "mau-luc", Khí: "mau-khi", Lộc: "mau-loc" };

/** Số điểm bật lên cạnh lá đang ăn điểm, mỗi loại một màu. */
export const Noi = ({ chu }: { chu: string }) => (
  <span className="noi" key={chu}>{chu.split(", ").map((c) => <b key={c} className={MAU[c.split(" ").at(-1)!] ?? ""}>{c}</b>)}</span>
);

/** Tô đậm các chỗ "+3 Khí", "15 Lực", "2 Lộc" trong câu mô tả. */
export const ToMau = ({ chu }: { chu: string }) => (
  <>{chu.split(/([+]?\d+ (?:Lực|Khí|Lộc))/).map((c, i) => (i % 2 ? <b key={i} className={`to ${MAU[c.split(" ")[1]]}`}>{c}</b> : c))}</>
);

/** Thẻ dùng khung của bộ bài gốc. Chỉ lá chức năng có ô góc (hạng hoặc số tích), lá ngũ hành và lá hoa phủ kín góc. */
function TheKhung({ khung, tranh, ten, goc: g, children }: { khung: string; tranh?: string; ten: string; goc?: ReactNode; children: ReactNode }) {
  return (
    <span className={`the-khung${g ? "" : " day"}`} role="img" aria-label={ten}>
      <img src={anh(`khung/${khung}.webp`)} alt="" decoding="sync" onError={anHinh} draggable={false} />
      <span className="ve">{children}</span>
      {tranh && <img className="tranh" src={anh(tranh)} alt="" decoding="sync" onError={anHinh} draggable={false} />}
      {g && <span className="goc">{g}</span>}
      <span className="ten-the">{ten}</span>
    </span>
  );
}

export const TheChucNang = ({ id, tich }: { id: ChucNangId; tich?: number }) => {
  const c = CHUC_NANG[id];
  const cham = c.hang === "thuong" ? 1 : c.hang === "quy" ? 2 : 3;
  return (
    <TheKhung khung={c.hang} tranh={tranhCua(`chuc-nang/${id}`)} ten={c.ten} goc={tich ? <b>{tich}</b> : <span className="cham" title={TEN_HANG[c.hang]}>{"◆".repeat(cham)}</span>}>
      <HinhChucNang id={id} />
    </TheKhung>
  );
};
export const TheNguHanh = ({ id }: { id: NguHanhId }) => (
  <TheKhung khung={id} tranh={tranhCua(`ngu-hanh/${id}`)} ten={LA_NGU_HANH[id].ten}><HinhHanh id={id} /></TheKhung>
);
export const TheHoa = ({ id }: { id: HoaId }) => (
  <TheKhung khung="hoa-sac" ten={HOA[id].ten}><HinhHoa id={id} /></TheKhung>
);

/** Ảnh phải có trước khi vào bàn: 60 lá và mọi khung thẻ. */
export const anhCan = () => [
  ...HANH.flatMap((h) => Array.from({ length: 12 }, (_, i) => anh(`the/nho/${h}-${i + 1}.webp`))),
  ...["mat-sau", "thuong", "quy", "hiem", "hoa-sac", ...Object.keys(LA_NGU_HANH)].map((k) => anh(`khung/${k}.webp`)),
  ...(Object.keys(NHOM) as GoiY[]).flatMap((loai) => NHOM[loai].map((n) => anhDau(loai, n))),
];
export const anhThe = (loai: "chucNang" | "nguHanh" | "hoa", id: string) => {
  const t = tranhCua(`${{ chucNang: "chuc-nang", nguHanh: "ngu-hanh", hoa: "hoa" }[loai]}/${id}`);
  return t ? [anh(t)] : [];
};
export const anhCon = (so: number) => anh(`con/${so}.webp`);
/** Tranh các thẻ còn lại và 12 con gác đêm, tải ngầm trong lúc chơi. */
export const anhSau = () => [...moiTranh().map(anh), ...Array.from({ length: 12 }, (_, i) => anhCon(i + 1))];
