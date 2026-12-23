import type { CSSProperties, ReactNode } from "react";
import { HOA as HOA_1, tenChi } from "../../../lib/giap/du-lieu.ts";
import { CON, HOA, TEN_MAU, type GoiId, type Mau } from "../../../lib/giap3/du-lieu.ts";
import { KHACH } from "../../../lib/giap3/khach.ts";
import type { Khach, La, Van } from "../../../lib/giap3/kieu.ts";
import { Cham, SO_CHAM, The, ToMau, muon, tranhRieng } from "../giap-4/the.tsx";
import { HinhGoi, HinhHoa } from "../hinh.tsx";
import { tranhCua } from "../kho-tranh.ts";
import { anh, anhCon } from "../the-bai.tsx";

/** Tên tệp tranh riêng của Giáp 3 trong public/tranh/giap-3. Chưa có thì dùng hình con giáp của bộ gốc. */
const MA_CON = ["chuot", "trau", "ho", "meo", "rong", "ran", "ngua", "de", "khi", "ga", "cho", "heo"];
export const hinhCon = (so: number) => {
  const t = tranhCua(`giap-3/${MA_CON[so - 1]}`);
  return t ? anh(t) : anhCon(so);
};
export const nenMau = (mau: Mau) => anh(`khung/nen/${mau}.webp`);
export const nen = (mau: Mau): CSSProperties => ({ backgroundImage: `url("${nenMau(mau)}")` });
export const tenLa = (l: Pick<La, "so" | "mau">) => `${tenChi(l.so)} ${TEN_MAU[l.mau]}`;

/** Chữ in trên lá: tài của con, kèm hoa và cấp nếu có. */
export const moTaLa = (l: La, cap: number) =>
  `${tenLa(l)}: ${CON[l.so].tai}${l.hoa ? ` ${HOA_1[l.hoa].ten}: ${HOA[l.hoa].mota}` : ""}${cap ? ` Cấp ${cap + 1}.` : ""}`;

/** Lá lớn, chữ đọc được ngay: dùng khi lật bài, mở gói và trong sổ. */
export function LaHoi({ la, cap = 0, ran, nhan, lop = "", kieu, bam, chon, tat }: {
  la: La; cap?: number; ran?: number; nhan?: ReactNode; lop?: string; kieu?: CSSProperties; bam?: () => void; chon?: boolean; tat?: boolean;
}) {
  const { so } = la;
  const trong = (
    <>
      <span className="lh-hinh" style={nen(la.mau)}><img src={hinhCon(so)} alt="" draggable={false} />{cap > 0 && <span className="lh-cap">cấp {cap + 1}</span>}</span>
      <span className="lh-chu">
        <b>{tenChi(so)}</b>
        <span>{so === 6 && ran !== undefined ? <ToMau chu={`+${ran} Lực, lớn dần`} /> : <ToMau chu={CON[so].gon} />}</span>
        {la.cong > 0 && <span className="them"><ToMau chu={`Lá này +${la.cong} Lực`} /></span>}
      </span>
      {la.hoa && <span className="lh-hoa"><HinhHoa id={la.hoa} /></span>}
      {nhan && <span className="lh-nhan">{nhan}</span>}
    </>
  );
  const ten = `la-hoi ${lop}`;
  const mota = moTaLa(la, cap);
  return bam
    ? <button type="button" className={ten} style={kieu} onClick={bam} disabled={tat} aria-pressed={chon} aria-label={mota} title={mota}>{trong}</button>
    : <span className={ten} style={kieu} role="img" aria-label={mota} title={mota}>{trong}</span>;
}

/** Quạt mo cau. */
export function HinhQuat({ co }: { co?: string }) {
  const t = tranhCua("giap-3/quat");
  if (t) return <img className={co} src={anh(t)} alt="" draggable={false} />;
  return (
    <svg viewBox="0 0 64 64" className={co} aria-hidden="true" fill="none" stroke="#1a120c" strokeWidth="2.400" strokeLinejoin="round" strokeLinecap="round">
      <path d="M31 44C14 42 6 32 8 19 10 8 22 4 33 5c13 1 23 8 23 19 0 12-10 20-21 20Z" fill="#e3c48b" />
      <path d="M32 43C24 34 20 24 20 11M33 43c0-13 0-24 1-37M35 43c6-9 10-18 11-31" stroke="#a87612" strokeWidth="2" />
      <path d="M29 43h8l2 15c0 3-10 3-10 0Z" fill="#a3161f" />
    </svg>
  );
}

/** Con đang ngồi bị nhấc ra khỏi ghế. */
export const HinhGo = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#1a120c" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M8 40v16h48V40" strokeWidth="6" />
    <path d="M32 5 50 24H40v22H24V24H14Z" fill="#c9202b" />
  </svg>
);

const GOI_TAM = { "goi-co": "goi-hanh", "goi-hoa": "goi-hoa", "goi-moi": "goi-giap", "goi-tien": "goi-khach", "goi-nhuom": "goi-hanh" } as const;
export function HinhGoi3({ id }: { id: GoiId }) {
  const t = tranhCua(`giap-3/${id}`);
  return t ? <img className="hinh-goi" src={anh(t)} alt="" /> : <HinhGoi id={GOI_TAM[id]} co="hinh-goi" />;
}

// ---------- Nhân vật trên chiếu ----------

export function TheKhach3({ id, k, van }: { id: string; k?: Khach; van?: Van }) {
  const x = KHACH[id];
  const dang = k && van && x.dang?.(k, van);
  return (
    <span className="the-3">
      <The khung={x.hang === "than" ? "thai-cuc" : x.hang} id={id} tam={x.tam} ten={x.ten} goc={<Cham n={SO_CHAM[x.hang]} />} />
      {dang && <b className="dang-tich">{dang}</b>}
    </span>
  );
}
export const anhKhach = (id: string): string[] => {
  const r = tranhRieng(id);
  const m = r ? anh(r) : KHACH[id].tam && muon(KHACH[id].tam);
  return m ? [m] : [];
};
