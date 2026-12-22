/** Icon vẽ tay bằng SVG: 12 hoa, 5 hành và Thái Cực, hình tạm cho 20 lá chức năng. Khung 64 × 64. */
import type { ReactNode } from "react";
import type { BuaId, ChucNangId, GoiId, HoaId, NguHanhId } from "../../lib/giap/du-lieu.ts";
import { anh, tranhCua } from "./kho-tranh.ts";

const M = "#1a120c"; // mực
const DO = "#a3161f", CAM = "#c97f0a", VANG = "#eab02c", XANH = "#4c6b2a", NGOC = "#6a9c8b", KEM = "#e3c48b", TRANG = "#f6f0e4", NAU = "#6b3a1a", HONG = "#e08a94", TIM = "#8662a8", LAM = "#47717f";

function Svg({ children, co }: { children: ReactNode; co?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={co} aria-hidden="true" fill="none" stroke={M} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      {children}
    </svg>
  );
}

/** Hình trong public/tranh nếu có, bọc trong svg để cỡ hiện giống hệt icon vẽ sẵn. */
function Tranh({ duong, rong, cao, co }: { duong: string; rong: number; cao: number; co?: string }) {
  return (
    <svg viewBox={`0 0 ${rong} ${cao}`} className={co} aria-hidden="true">
      <image href={anh(duong)} width={rong} height={cao} />
    </svg>
  );
}
const IconHoacTranh = ({ ma, co, children }: { ma: string; co?: string; children: ReactNode }) => {
  const duong = tranhCua(ma);
  return duong ? <Tranh duong={duong} rong={64} cao={64} co={co} /> : <Svg co={co}>{children}</Svg>;
};

/** Xếp một hình quanh tâm (32, 32). */
const vong = (n: number, hinh: ReactNode, lech = 0, tam = "32 32") =>
  Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${lech + (i * 360) / n} ${tam})`}>{hinh}</g>);

const nhi = (n: number, r: number, mau: string, lech = 0) =>
  vong(n, <><path d={`M32 32V${32 - r}`} strokeWidth="1.3" /><circle cx="32" cy={32 - r} r="1.7" fill={mau} strokeWidth="1" /></>, lech);

const HOA_VE: Record<HoaId, ReactNode> = {
  sen: (
    <>
      <path d="M8 45c8 9 40 9 48 0-8 13-40 13-48 0Z" fill={XANH} />
      <path d="M32 50C18 50 8 40 6 28c8 0 14 4 18 9M32 50c14 0 24-10 26-22-8 0-14 4-18 9" fill={HONG} />
      <path d="M32 50C21 45 15 33 17 18c8 3 13 9 15 15M32 50c11-5 17-17 15-32-8 3-13 9-15 15" fill="#eba5aa" />
      <path d="M32 50c-9-9-10-25 0-38 10 13 9 29 0 38Z" fill="#f7cfcb" />
      <path d="M32 24v18M27 30c1 5 3 10 5 12M37 30c-1 5-3 10-5 12" strokeWidth="1.2" stroke={DO} />
    </>
  ),
  dao: (
    <>
      {vong(5, <path d="M32 32C20 25 20 9 28 8c2 0 3 2 4 4 1-2 2-4 4-4 8 1 8 17-4 24Z" fill="#ee9fa8" />)}
      {nhi(10, 10, DO)}
      <circle cx="32" cy="32" r="3.5" fill={DO} />
    </>
  ),
  mai: (
    <>
      {vong(5, <path d="M32 33C18 28 17 9 32 8c15 1 14 20 0 25Z" fill={VANG} />)}
      {vong(5, <path d="M32 27v-9" stroke={CAM} strokeWidth="1.6" />)}
      {nhi(10, 9, DO, 18)}
      <circle cx="32" cy="32" r="3.5" fill={DO} />
    </>
  ),
  lan: (
    <>
      {vong(3, <path d="M32 32C24 24 25 10 32 5c7 5 8 19 0 27Z" fill="#b592cf" />)}
      <path d="M32 31C22 14 7 17 6 27c0 9 15 14 26 4ZM32 31c10-17 25-14 26-4 0 9-15 14-26 4Z" fill={TIM} />
      <path d="M24 27c-5-3-9-3-13-1M40 27c5-3 9-3 13-1" stroke="#e8d7f2" strokeWidth="1.3" />
      <path d="M32 30c-8 3-10 12-4 14 1 5 7 5 8 0 6-2 4-11-4-14Z" fill={VANG} />
      <path d="M30 37l-1 4M34 37l1 4" stroke={DO} strokeWidth="1.8" />
    </>
  ),
  cuc: (
    <>
      {vong(16, <path d="M32 32c-4-9-4-20 0-26 4 6 4 17 0 26Z" fill={CAM} strokeWidth="1.5" />)}
      {vong(12, <path d="M32 32c-3-6-3-13 0-17 3 4 3 11 0 17Z" fill={VANG} strokeWidth="1.4" />, 15)}
      {vong(8, <path d="M32 32c-2-4-2-7 0-9 2 2 2 5 0 9Z" fill="#f7d98a" strokeWidth="1.2" />)}
    </>
  ),
  quynh: (
    <>
      {vong(10, <path d="M32 32c-6-9-5-21 0-28 5 7 6 19 0 28Z" fill="#cfd9cf" strokeWidth="1.6" />, 18)}
      {vong(8, <path d="M32 32c-6-7-5-17 0-23 5 6 6 16 0 23Z" fill={TRANG} strokeWidth="1.6" />)}
      {nhi(9, 9, VANG)}
      <circle cx="32" cy="32" r="3" fill={VANG} />
    </>
  ),
  "huong-duong": (
    <>
      {vong(14, <path d="M32 32c-6-10-5-21 0-28 5 7 6 18 0 28Z" fill={VANG} strokeWidth="1.6" />)}
      <circle cx="32" cy="32" r="12.5" fill={NAU} />
      {vong(8, <circle cx="32" cy="23.5" r="1.5" fill={CAM} strokeWidth=".8" />)}
      {vong(5, <circle cx="32" cy="28" r="1.4" fill={CAM} strokeWidth=".8" />)}
    </>
  ),
  phuong: (
    <>
      {vong(4, <path d="M31 33c-2-7-14-11-12-20 2-8 24-8 26 0 2 9-10 13-12 20Z" fill="#cf2f24" />, 72)}
      <path d="M31 33c-2-7-14-11-12-20 2-8 24-8 26 0 2 9-10 13-12 20Z" fill={TRANG} />
      <path d="M26 14l3 7M32 12v9M38 14l-3 7" stroke="#cf2f24" strokeWidth="2" />
      <path d="M32 34c-4 8-9 14-17 18M32 34c0 9-3 16-6 22M32 34c2 9 5 15 10 21M32 34c5 7 10 11 17 14" stroke={DO} strokeWidth="1.6" />
      {[[15, 52], [26, 56], [42, 55], [49, 48]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.2" fill={VANG} strokeWidth="1.2" />)}
    </>
  ),
  sung: (
    <>
      <path d="M6 44c0-6 52-6 52 0 0 9-52 9-52 0Z" fill={XANH} />
      <path d="M32 46C18 44 9 35 7 23c9 2 15 7 18 13M32 46c14-2 23-11 25-23-9 2-15 7-18 13" fill={LAM} />
      <path d="M32 46C21 40 17 28 20 14c7 5 11 12 12 19M32 46c11-6 15-18 12-32-7 5-11 12-12 19" fill="#7fa9b8" />
      <path d="M32 46c-7-9-7-25 0-36 7 11 7 27 0 36Z" fill="#c5dbe0" />
      <path d="M26 43l3-8 3 8 3-8 3 8" fill={VANG} strokeWidth="1.4" />
    </>
  ),
  sim: (
    <>
      {vong(5, <path d="M32 32C19 27 18 12 27 9c4-1 6 1 10 0 9 3 8 18-5 23Z" fill="#c0629a" />, 36)}
      {vong(5, <path d="M32 27l-2-8M32 27l2-8" stroke="#ecc0da" strokeWidth="1.2" />, 36)}
      {nhi(14, 9, VANG)}
      <circle cx="32" cy="32" r="3" fill={VANG} />
    </>
  ),
  gao: (
    <>
      {vong(5, <path d="M32 34C21 28 16 13 24 6c5 3 9 6 12 5 8 2 7 17-4 23Z" fill="#c2281f" />)}
      {vong(5, <path d="M31 27c-3-4-4-8-4-12" stroke="#ef8d72" strokeWidth="1.5" />)}
      {nhi(12, 12, "#f3d48c")}
      {nhi(7, 7, "#f3d48c", 10)}
      <circle cx="32" cy="32" r="4" fill={NAU} />
    </>
  ),
  ban: (
    <>
      {vong(5, <path d="M32 33C22 25 21 11 32 4c11 7 10 21 0 29Z" fill={TRANG} />)}
      <path d="M32 33C22 25 21 11 32 4c11 7 10 21 0 29Z" fill="#e9b3cd" />
      <path d="M32 28V11M28 24l-2-8M36 24l2-8" stroke="#a83e78" strokeWidth="1.6" />
      <path d="M32 33c-3 6-3 11 0 17M32 33c-6 4-9 8-10 14M32 33c6 4 9 8 10 14" stroke="#a83e78" strokeWidth="1.4" />
      {[[32, 50], [22, 47], [42, 47]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2" fill={VANG} strokeWidth="1.1" />)}
    </>
  ),
};
export const HinhHoa = ({ id, co }: { id: HoaId; co?: string }) => <IconHoacTranh ma={`hoa/${id}`} co={co}>{HOA_VE[id]}</IconHoacTranh>;

const HANH_VE: Record<NguHanhId, ReactNode> = {
  hoa: (
    <>
      <path d="M33 5c3 12 18 17 18 35 0 12-8 19-19 19S13 52 13 40c0-9 5-13 7-21 4 3 5 6 5 10 6-5 9-14 8-24Z" fill="#d2452a" />
      <path d="M33 30c2 6 9 9 9 17 0 7-4 11-10 11s-10-4-10-10c0-5 3-7 4-11 3 1 4 3 4 5 2-3 3-7 3-12Z" fill={VANG} />
    </>
  ),
  kim: (
    <>
      <circle cx="32" cy="32" r="26" fill={VANG} />
      <circle cx="32" cy="32" r="20" fill="#f3cd6a" strokeWidth="1.6" />
      <path d="M24 24h16v16H24Z" fill={M} />
      <path d="M27.500 27.500h9v9h-9Z" fill="#b4811a" stroke="none" />
      <path d="M32 15v5M32 44v5M15 32h5M44 32h5" strokeWidth="2.600" />
    </>
  ),
  tho: (
    <>
      <path d="M4 53 22 20l9 14 8-10 21 29Z" fill={NAU} />
      <path d="M22 20l-7 13 6-2 4 5 5-3ZM39 24l-6 8 6-1 4 4 3-2Z" fill={KEM} strokeWidth="1.600" />
      <path d="M4 53h56" strokeWidth="3" />
      <path d="M14 46h9M34 45h12" stroke={KEM} strokeWidth="1.600" />
    </>
  ),
  thuy: (
    <>
      <path d="M32 5c9 14 19 23 19 35 0 12-8 19-19 19s-19-7-19-19C13 28 23 19 32 5Z" fill={LAM} />
      <path d="M17 41c5-5 9-5 13-1s9 4 16-2M20 50c4-4 8-4 11-1s7 3 12-1" stroke="#d6e6e6" strokeWidth="2.400" />
      <path d="M24 30c1-4 3-7 6-10" stroke="#d6e6e6" strokeWidth="2.400" />
    </>
  ),
  moc: (
    <>
      <path d="M32 60V28" strokeWidth="6" />
      <path d="M32 60V28" strokeWidth="2.600" stroke={NAU} />
      <path d="M32 38C14 40 6 30 6 16c16-1 26 7 26 22Z" fill={XANH} />
      <path d="M32 32c0-16 9-26 26-27 1 17-9 27-26 27Z" fill="#7d9a3c" />
      <path d="M12 21c8 3 14 9 19 16M52 11c-8 5-14 11-19 19" stroke="#dfe3b0" strokeWidth="1.600" />
    </>
  ),
  "thai-cuc": (
    <>
      <circle cx="32" cy="32" r="26" fill={TRANG} />
      <path d="M32 6a26 26 0 0 1 0 52 13 13 0 0 1 0-26 13 13 0 0 0 0-26Z" fill={DO} />
      <circle cx="32" cy="19" r="4.500" fill={DO} />
      <circle cx="32" cy="45" r="4.500" fill={TRANG} />
    </>
  ),
};
export const HinhHanh = ({ id, co }: { id: NguHanhId; co?: string }) => <Svg co={co}>{HANH_VE[id]}</Svg>;

const CHUC_NANG_VE: Record<ChucNangId, ReactNode> = {
  "tien-tri": (
    <>
      <path d="M10 40c0-15 10-26 22-26s22 11 22 26c-7 6-37 6-44 0Z" fill={XANH} />
      <path d="M32 14l8 8-3 11H27l-3-11ZM27 33l-8 9M37 33l8 9M24 22l-10 7M40 22l10 7" fill={VANG} />
      <path d="M10 40c-5-1-8 2-7 6 3 1 6 0 9-2M54 40c3-6 8-5 8 0 0 4-4 6-9 4M15 44l-2 8h7l2-7M49 44l2 8h-7l-2-7" fill={KEM} />
      <circle cx="58" cy="40" r="1" fill={M} />
    </>
  ),
  "dot-kich": (
    <>
      <path d="M12 6c1 13 8 24 25 38l5-5C28 25 20 15 12 6Z" fill={TRANG} />
      <path d="M52 6c-1 13-8 24-25 38l-5-5C36 25 44 15 52 6Z" fill="#cdd3cf" />
      <path d="M33 47l12-12 3 3-12 12ZM31 47 19 35l-3 3 12 12Z" fill={VANG} />
      <path d="M43 45l9 10M21 45l-9 10" strokeWidth="7" />
      <path d="M43 45l9 10M21 45l-9 10" strokeWidth="3" stroke={DO} />
    </>
  ),
  "tay-tran": (
    <>
      <path d="M54 6 30 34" strokeWidth="6" /><path d="M54 6 30 34" strokeWidth="2.600" stroke={KEM} />
      <path d="M35 29l5 5C38 47 27 58 8 59c4-6 4-9 3-13 9-3 15-9 24-17Z" fill={CAM} />
      <path d="M33 36C27 46 20 52 13 57M28 35c-4 6-9 10-15 13M37 38c-3 8-9 14-15 18" strokeWidth="1.500" />
      <path d="M33 28l9 8" stroke={DO} strokeWidth="4" />
      <path d="M44 48c5 0 8 2 11 5M46 41c4-1 8 0 12 2" />
    </>
  ),
  "xoay-can-khon": (
    <>
      <circle cx="32" cy="32" r="16" fill={TRANG} />
      <path d="M32 16a16 16 0 0 1 0 32 8 8 0 0 1 0-16 8 8 0 0 0 0-16Z" fill={M} />
      <circle cx="32" cy="24" r="2.500" fill={M} /><circle cx="32" cy="40" r="2.500" fill={TRANG} />
      <path d="M8 34C7 19 18 7 33 7l-1-5 10 8-10 7v-5c-11 0-19 9-19 21ZM56 30c1 15-10 27-25 27l1 5-10-8 10-7v5c11 0 19-9 19-21Z" fill={DO} />
    </>
  ),
  "hoa-than": (
    <>
      <path d="M10 18c-5-7-2-13 3-14 3 5 7 7 11 7h16c4 0 8-2 11-7 5 1 8 7 3 14 3 22-8 42-22 42S7 40 10 18Z" fill={CAM} />
      <path d="M15 27c5-5 11-4 14 1-4 5-10 5-14-1ZM49 27c-5-5-11-4-14 1 4 5 10 5 14-1Z" fill={TRANG} />
      <circle cx="23" cy="27.500" r="2.200" fill={M} /><circle cx="41" cy="27.500" r="2.200" fill={M} />
      <path d="M28 36h8l-4 5ZM20 45c8 5 16 5 24 0-1 8-6 11-12 11s-11-3-12-11Z" fill={DO} />
      <path d="M24 47l2 4 2-3M40 47l-2 4-2-3" fill={TRANG} strokeWidth="1.400" />
      <path d="M27 14h10M29 19h6M32 11v10M12 38l7 1M52 38l-7 1" strokeWidth="2.600" />
    </>
  ),
  "chu-cuoi": (
    <>
      <circle cx="32" cy="32" r="27" fill="#f3d98f" />
      <path d="M28 57c3-9 2-17-2-22h12c-4 5-4 13 0 22Z" fill={NAU} />
      <path d="M12 32c-3-7 3-13 8-12 0-8 11-12 16-6 7-4 15 2 13 9 6 3 4 12-3 12-8 5-26 5-34-3Z" fill={XANH} />
      <path d="M22 27c3 2 6 2 8 0M36 23c3 2 6 2 8 0" strokeWidth="1.500" />
      <path d="M44 58c-2-9 1-14 5-14s6 5 4 11" fill={DO} /><circle cx="49" cy="41" r="4" fill={KEM} />
    </>
  ),
  "dam-cuoi-chuot": (
    <>
      <path d="M32 4v7M22 11h20l-2 5H24Z" fill={VANG} />
      <path d="M24 16h16c12 6 12 22 0 28H24c-12-6-12-22 0-28Z" fill="#c2281f" />
      <path d="M27 16c-5 8-5 20 0 28M37 16c5 8 5 20 0 28" strokeWidth="1.500" />
      <path d="M24 44h16l-2 5H26Z" fill={VANG} />
      <path d="M32 49v11M27 49l-2 9M37 49l2 9" stroke={M} strokeWidth="3.600" /><path d="M32 49v11M27 49l-2 9M37 49l2 9" stroke={VANG} strokeWidth="1.500" />
      <path d="M27 26h10M27 34h10M29 22v16M35 22v16" stroke={VANG} strokeWidth="2.200" />
    </>
  ),
  "trang-quynh": (
    <>
      <path d="M32 54 5 28C12 14 22 8 32 8s20 6 27 20Z" fill={KEM} />
      <path d="M32 54 14 18M32 54 23 11M32 54V8M32 54l9-43M32 54l18-36" strokeWidth="1.500" />
      <path d="M22 35c6-6 14-6 20 0l-10 19Z" fill={DO} />
      <path d="M17 26c4-3 5-6 9-6s4 4 8 3 5-5 11-3" stroke={LAM} strokeWidth="2.600" />
      <circle cx="32" cy="54" r="3.500" fill={VANG} />
    </>
  ),
  "co-tam": (
    <>
      <path d="M6 42c-1-6 3-12 9-14 4 5 9 8 16 9 9 1 18 0 26 7 3 3 2 8-2 8H15c-5 0-8-4-9-10Z" fill={DO} />
      <path d="M15 28c-3 6 0 11 7 13 8 1 9-1 9-4-7-1-12-4-16-9Z" fill={KEM} />
      <path d="M8 52h48" strokeWidth="4" />
      <path d="M38 45c3-3 6-3 8 0 2-2 4-2 5 1" stroke={VANG} strokeWidth="2.200" />
      <path d="M40 8c7 0 11 4 11 10s-4 10-10 10-11-4-11-10S34 8 40 8Z" fill={VANG} /><path d="M40 8c0-3 2-5 5-5M36 9l4 3 5-3" fill={XANH} />
    </>
  ),
  "ong-dia": (
    <>
      <path d="M14 16C24 2 40 2 50 16l-4 8H18Z" fill={DO} />
      <path d="M14 26c0-8 36-8 36 0 5 8 4 32-18 32S9 34 14 26Z" fill="#eec79a" />
      <path d="M19 30c3-3 6-3 8 0M37 30c2-3 5-3 8 0" strokeWidth="2.600" />
      <path d="M20 41c7 6 17 6 24 0-1 10-6 13-12 13s-11-3-12-13Z" fill={DO} /><path d="M23 43c6 3 12 3 18 0v3c-6 3-12 3-18 0Z" fill={TRANG} strokeWidth="1.300" />
      <circle cx="17" cy="39" r="3" fill={HONG} stroke="none" /><circle cx="47" cy="39" r="3" fill={HONG} stroke="none" />
      <path d="M32 33c-3 3-3 5 0 5s3-2 0-5M24 14h16" fill={KEM} /><circle cx="32" cy="13" r="3" fill={VANG} />
    </>
  ),
  "thach-sanh": (
    <>
      <path d="M10 30h44c2 16-6 26-22 26S8 46 10 30Z" fill={NAU} />
      <path d="M12 38c12 4 28 4 40 0" stroke={KEM} />
      <path d="M12 30c0-7 6-7 8-11 3-6 8-3 10-8 5-4 9 1 9 5 7 0 7 6 6 8 6 0 8 3 7 6Z" fill={TRANG} />
      <path d="M8 30h48" strokeWidth="5" /><path d="M9 30h46" strokeWidth="1.800" stroke={CAM} />
      <path d="M22 24l2-2M31 18l2 1M37 25l2-1M28 26l2 1" strokeWidth="1.600" />
    </>
  ),
  "mai-an-tiem": (
    <>
      <path d="M5 24c10 5 44 5 54 0 2 20-10 33-27 33S3 44 5 24Z" fill={XANH} />
      <path d="M9 26c10 4 36 4 46 0 0 15-9 25-23 25S9 41 9 26Z" fill="#e9e3bd" strokeWidth="1.300" />
      <path d="M12 27c10 3 30 3 40 0-1 12-8 20-20 20s-19-8-20-20Z" fill="#cf2f34" strokeWidth="1.300" />
      {[[22, 33], [32, 34], [42, 33], [27, 40], [37, 40]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y}v2.500`} strokeWidth="3.200" />)}
      <path d="M32 20c-1-8 4-13 11-13-1 7-5 11-11 13ZM30 20c-3-5-8-7-13-5 3 5 8 7 13 5Z" fill="#7d9a3c" />
    </>
  ),
  "ong-tao": (
    <>
      <path d="M8 58c0-12 6-18 11-18h26c5 0 11 6 11 18Z" fill={NAU} />
      <path d="M20 58c0-9 5-12 12-12s12 3 12 12Z" fill={M} />
      <path d="M33 46c4 5 6 8 5 12H26c-1-5 3-7 4-11Z" fill={VANG} />
      <path d="M12 24c8-12 26-14 36-3 3-4 7-6 11-6-2 5-2 9 1 14-5 0-8-2-11-5-10 10-28 11-37 0Z" fill="#d2452a" />
      <path d="M27 15c3 6 3 11 0 17M34 16c3 5 3 9 0 14M41 18c2 4 2 7 0 10M29 14c2-5 7-7 12-5M27 32c2 4 6 5 10 4" stroke={VANG} strokeWidth="1.800" />
      <circle cx="19" cy="22" r="2" fill={TRANG} />
    </>
  ),
  "son-tinh": (
    <>
      <circle cx="47" cy="15" r="8" fill={DO} />
      <path d="M3 56 24 14l12 20 8-10 17 32Z" fill={XANH} />
      <path d="M24 14l-8 16 5-2 4 6 5-5 4 2ZM44 24l-6 8 6-1 4 4 2-2Z" fill={KEM} />
      <path d="M6 56c8-8 14-6 20 0 6-7 14-7 20 0 5-5 9-4 14 0" fill={NGOC} />
      <path d="M3 57h58" strokeWidth="3" />
    </>
  ),
  "thuy-tinh": (
    <>
      <path d="M4 56C2 32 14 10 36 9c11 0 18 7 18 14-4-6-11-7-15-3-6 6 0 17 11 17 4 0 8-1 11-4-1 12-6 23-14 23Z" fill={LAM} />
      <path d="M10 54c-1-18 7-35 24-38M19 55c-2-14 2-24 10-31M29 55c-3-6-3-13-1-19" stroke="#cfe2e2" strokeWidth="2.400" />
      <path d="M36 9c-4-4-9-4-12-1M54 23c4 0 7-3 7-7" /><circle cx="49" cy="8" r="2.500" fill={TRANG} /><circle cx="57" cy="13" r="2" fill={TRANG} /><circle cx="20" cy="10" r="2" fill={TRANG} />
      <path d="M3 57h57" strokeWidth="3" />
    </>
  ),
  "tho-ren": (
    <>
      <path d="M8 38h43c-2 6-7 8-13 8v5h7v7H17v-7h7v-5C16 46 10 44 8 38Z" fill="#59636a" />
      <path d="M12 41h34" stroke="#c9d0cf" />
      <path d="M22 28 44 6" strokeWidth="6.500" /><path d="M22 28 44 6" strokeWidth="2.800" stroke={KEM} />
      <path d="M13 21l10-9 10 11-9 9Z" fill="#8b9698" />
      <path d="M42 32l5-5M48 34l7-1M36 31l1-6" stroke={VANG} strokeWidth="3" />
    </>
  ),
  "coc-kien-troi": (
    <>
      <path d="M8 46c-2-13 7-21 12-23 0-9 10-11 12-4 2-7 12-5 12 4 5 2 14 10 12 23 3 6-3 10-9 8H17c-6 2-12-2-9-8Z" fill="#8a7a35" />
      <circle cx="26" cy="20" r="3.200" fill={VANG} /><circle cx="38" cy="20" r="3.200" fill={VANG} /><path d="M26 19v2M38 19v2" strokeWidth="2.200" />
      <path d="M17 32c9 6 21 6 30 0" strokeWidth="2.600" />
      <path d="M20 37c4 12 20 12 24 0-8 4-16 4-24 0Z" fill={KEM} />
      <path d="M9 47c5-4 10-3 13 4M55 47c-5-4-10-3-13 4M12 56l-4 3M20 56v3M44 56v3M52 56l4 3" />
      {[[14, 38], [50, 38], [19, 44], [45, 44]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="1.600" fill={XANH} strokeWidth="1.200" />)}
    </>
  ),
  "thanh-giong": (
    <>
      <path d="M20 60 24 4M34 60 32 4M47 60 41 4" strokeWidth="9" />
      <path d="M20 60 24 4" stroke="#7d9a3c" strokeWidth="5" /><path d="M34 60 32 4" stroke={VANG} strokeWidth="5" /><path d="M47 60 41 4" stroke="#7d9a3c" strokeWidth="5" />
      <path d="M17 44l8 1M18 30l8 1M19 16l8 1M29 48h9M29 33h9M28 18h8M41 46l9-1M39 31l8-1M38 16l7-1" strokeWidth="2.400" />
      <path d="M21 25C12 26 6 21 4 13c9 0 15 4 17 12ZM43 23c9 0 15-5 17-13-9 0-15 5-17 13ZM45 42c7 2 12-1 15-7-7-1-12 1-15 7Z" fill={XANH} />
    </>
  ),
  "ly-thong": (
    <>
      <path d="M44 6 18 58" strokeWidth="7" /><path d="M44 6 18 58" strokeWidth="3" stroke={KEM} />
      <path d="M36 9c11-7 22 0 24 14-8-4-14-3-19 2L31 20Z" fill="#aeb8b8" />
      <path d="M60 23c-8-4-14-3-19 2" stroke={TRANG} strokeWidth="1.600" />
      <path d="M6 34c5-5 14-5 18 0 4 8 3 16-9 16S2 42 6 34Z" fill={CAM} /><path d="M10 31c-2-4 0-6 5-6s7 2 5 6" fill={CAM} /><path d="M9 32h12" stroke={DO} strokeWidth="2.600" />
      <path d="M15 37v9M12 39h5M12 43h6" strokeWidth="1.600" />
    </>
  ),
  "rong-tien": (
    <>
      <path d="M12 44C4 34 6 18 18 12M52 44c8-10 6-26-6-32" stroke={XANH} strokeWidth="5" />
      <path d="M16 13c-2-5 1-9 6-9 0 5-1 8-6 9ZM48 13c2-5-1-9-6-9 0 5 1 8 6 9Z" fill={DO} />
      <path d="M9 30c-5 0-7-3-7-7 5 0 7 3 7 7ZM55 30c5 0 7-3 7-7-5 0-7 3-7 7Z" fill={VANG} />
      <path d="M32 10c10 0 17 14 17 26S42 58 32 58 15 48 15 36s7-26 17-26Z" fill={TRANG} />
      <path d="M18 27c5 4 9-3 14 1s9-3 14-1M16 39c6 5 10-3 16 1s11-3 16-1" stroke={DO} strokeWidth="2.400" />
      <path d="M14 52c8 9 28 9 36 0" stroke={VANG} strokeWidth="4" />
    </>
  ),
};
export const HinhChucNang = ({ id, co }: { id: ChucNangId; co?: string }) => <Svg co={co}>{CHUC_NANG_VE[id]}</Svg>;

const BUA_VE: Record<BuaId, ReactNode> = {
  "trong-dong": (
    <>
      <circle cx="32" cy="32" r="27" fill="#9a6a2c" /><circle cx="32" cy="32" r="20" fill="#b98338" strokeWidth="1.500" />
      {vong(12, <path d="M32 14l3 8h-6Z" fill={KEM} strokeWidth="1" />)}
      {vong(8, <path d="M32 32l-3-7 3-6 3 6Z" fill={VANG} strokeWidth="1.200" />)}
    </>
  ),
  "quat-mo": <><path d="M28 40C10 38 5 18 16 9c10-8 33-3 40 9 4 12-10 22-28 22Z" fill={KEM} /><path d="M28 40C24 28 25 16 33 8M28 40c4-11 13-19 25-22M28 40C18 32 14 22 16 10" strokeWidth="1.500" /><path d="M29 39l-8 20" strokeWidth="6" /><path d="M29 39l-8 20" stroke={CAM} strokeWidth="2.400" /></>,
  "chieu-cap": <><path d="M6 16h52v32H6Z" fill={KEM} /><path d="M6 16h52v6H6ZM6 42h52v6H6Z" fill={DO} /><path d="M14 22v20M22 22v20M30 22v20M38 22v20M46 22v20" strokeWidth="1.300" /><path d="M32 25l6 7-6 7-6-7Z" fill={CAM} /></>,
  "tay-nai": <><path d="M10 34c0-10 10-14 22-14s22 4 22 14c2 14-6 23-22 23S8 48 10 34Z" fill={NAU} /><path d="M24 21C10 18 10 6 20 7c7 1 10 7 12 13 2-6 5-12 12-13 10-1 10 11-4 14Z" fill={CAM} /><path d="M20 34c8 5 16 5 24 0" stroke={KEM} /></>,
  "don-ganh": <><path d="M4 17c18-8 38-8 56 0" strokeWidth="6" /><path d="M4 17c18-8 38-8 56 0" strokeWidth="2.400" stroke={KEM} /><path d="M12 15 5 38h16ZM52 15l-7 23h16Z" strokeWidth="1.600" /><path d="M3 38h20c0 9-3 13-10 13S3 47 3 38ZM41 38h20c0 9-3 13-10 13s-10-4-10-13Z" fill={CAM} /><path d="M6 38c2-6 12-6 14 0M44 38c2-6 12-6 14 0" fill={XANH} /></>,
  "ong-heo": <><path d="M8 36c0-12 10-18 23-18 4-5 8-6 11-5v7c5 3 8 7 9 11h6v11h-6c-2 4-5 6-8 8v7h-8v-5H23v5h-8v-8c-5-3-7-8-7-13Z" fill="#c9544a" /><path d="M23 24h11" strokeWidth="3.400" /><circle cx="43" cy="30" r="1.800" fill={M} /><path d="M8 34c-4 0-5-4-3-6" /></>,
  "non-quai-thao": <><path d="M4 24c0-8 56-8 56 0 0 10-56 10-56 0Z" fill={KEM} /><path d="M22 23c0-5 20-5 20 0s-20 5-20 0Z" fill={CAM} /><path d="M12 30c4 14 10 20 20 21 10-1 16-7 20-21" stroke={DO} strokeWidth="3" /><path d="M13 32v17M51 32v17" strokeWidth="5.500" /><path d="M13 32v17M51 32v17" strokeWidth="2.400" stroke={VANG} /></>,
  "loa-phuong": <><path d="M10 27h10L48 10v42L20 37H10Z" fill="#8b9698" /><path d="M48 10c8 6 8 36 0 42" fill={LAM} /><path d="M17 38l4 16h8l-5-15" fill={NAU} /><path d="M56 22l5-4M58 31h5M56 40l5 4" /></>,
};
export const HinhBua = ({ id, co }: { id: BuaId; co?: string }) => <IconHoacTranh ma={`bua/${id}`} co={co}>{BUA_VE[id]}</IconHoacTranh>;

export const HinhLoc = ({ co }: { co?: string }) => <Svg co={co}>{HANH_VE.kim}</Svg>;

/** Bao lì xì cho các gói. */
const MAU_GOI: Record<GoiId, string> = { "goi-hoa": "#b5495b", "goi-hanh": LAM, "goi-khach": "#6b4a86", "goi-giap": "#a3421c" };
export function HinhGoi({ id, co }: { id: GoiId; co?: string }) {
  const duong = tranhCua(`goi/${id}`);
  if (duong) return <Tranh duong={duong} rong={73} cao={103} co={co} />;
  return (
    <svg viewBox="0 0 73 103" className={co} aria-hidden="true" stroke={M} strokeWidth="2" strokeLinejoin="round" fill="none">
      <rect x="2" y="2" width="69" height="99" rx="5" fill={MAU_GOI[id]} />
      <path d="M2 24c22 16 47 16 69 0V7a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5Z" fill="#00000030" />
      <path d="M8 95h57V30M8 95V30" stroke={VANG} strokeWidth="1.500" />
      <circle cx="36.500" cy="53" r="21" fill={KEM} />
      <svg x="20.500" y="37" width="32" height="32" viewBox="0 0 64 64" strokeWidth="2.400" strokeLinecap="round">
        {id === "goi-hoa" ? HOA_VE.dao : id === "goi-hanh" ? HANH_VE["thai-cuc"] : id === "goi-khach" ? CHUC_NANG_VE["hoa-than"] : BUA_VE["chieu-cap"]}
      </svg>
      <path d="M28 82h17M31 87h11" stroke={VANG} />
    </svg>
  );
}
