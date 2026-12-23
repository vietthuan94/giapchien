import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent } from "react";
import { CHAT, COMBO, HOA, NHOM_NHI_HOP, NHOM_TAM_HOP, PHEP, TEN_HANG, TEN_HANH, tenChi, type Chat, type Combo, type Hanh, type PhepId } from "../../../lib/giap4/du-lieu.ts";
import { KHACH } from "../../../lib/giap4/khach.ts";
import type { Dau } from "../../../lib/giap4/goi-y.ts";
import type { La } from "../../../lib/giap4/van-choi.ts";
import { HinhHoa } from "../hinh.tsx";
import { tranhCua } from "../kho-tranh.ts";
import { anh, anhCon } from "../the-bai.tsx";

const anHinh = (e: SyntheticEvent<HTMLImageElement>) => void (e.currentTarget.style.visibility = "hidden");
export const tenLa = (l: La) => `${tenChi(l.so)} ${TEN_HANH[l.hanh]}`;
const anhDau = (loai: Dau["loai"], nhom: number[]) => anh(`khung/dau/${loai}-${Math.min(...nhom)}.webp`);
export const DauHop = ({ loai, nhom, mo }: Dau) => <img className={`dau-hop${mo ? " mo" : ""}`} src={anhDau(loai, nhom)} alt={`${loai === "nhi" ? "Nhị Hợp" : "Tam Hợp"} ${nhom.map(tenChi).join(" ")}`} draggable={false} />;
const anhNen = (h: Hanh) => anh(`khung/nen/${h}.webp`);

// ---------- Chữ có màu ----------

const MAU: Record<string, string> = { Lực: "mau-luc", Khí: "mau-khi", Lộc: "mau-loc", Hàng: "mau-hang" };
export const ToMau = ({ chu }: { chu: string }) => (
  <>{chu.split(/([+×]?\d[\d.,]*\d? (?:Lực|Khí|Lộc|Hàng))/).map((c, i) => (i % 2 ? <b key={i} className={`to ${MAU[c.split(" ")[1]]}${c[0] === "×" ? " nhan-khi" : ""}`}>{c}</b> : c))}</>
);
export const Noi = ({ chu }: { chu: string }) => (
  <span className="noi" key={chu}>{chu.split("|").map((c) => <b key={c} className={`${MAU[c.split(" ")[1]] ?? ""}${c[0] === "×" ? " nhan-khi" : ""}`}>{c}</b>)}</span>
);

// ---------- Lá con giáp ----------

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

/** Số nhỏ ở góc chỉ là thứ tự 12 con giáp, để xếp Rồng Rắn, không dùng tính điểm. */
export function LaGiap({ la, lop = "", thu, dau, bam, giu, chu, tat, chon, kieu }: {
  la: La; lop?: string; thu?: number; dau?: Dau[]; chu?: string; tat?: boolean; chon?: boolean; bam?: () => void; giu?: () => void; kieu?: CSSProperties;
}) {
  const xuLy = useGiu(giu, bam);
  const mota = la.up ? "Lá úp" : `${tenLa(la)}${la.hoa ? `, ${HOA[la.hoa].ten}: ${HOA[la.hoa].mota}` : ""}${la.cong ? `, thêm ${la.cong} Lực` : ""}`;
  const trong = la.up ? <img className="lung" src={anh("khung/mat-sau.webp")} alt="" draggable={false} /> : (
    <>
      <span className={`mat h-${la.hanh}`} style={{ backgroundImage: `url("${anhNen(la.hanh)}")` }}>
        <img src={anhCon(la.so)} alt="" decoding="sync" draggable={false} />
      </span>
      <span className="thu-tu">{la.so}</span>
      <span className="ten-la"><b>{tenChi(la.so)}</b><i>{TEN_HANH[la.hanh]}</i></span>
      {la.hoa && <span className="dau-hoa"><HinhHoa id={la.hoa} /></span>}
      {la.cong > 0 && <span className="cong-luc">+{la.cong}</span>}
    </>
  );
  const ten = `la-bai la-giap ${lop}${chon ? " chon" : ""}`;
  return (
    <span className="cho-la" style={kieu}>
      {bam ? <button type="button" className={ten} aria-label={mota} aria-pressed={!!chon} disabled={tat} {...xuLy}>{trong}</button> : <span className={ten} role="img" aria-label={mota} title={mota}>{trong}</span>}
      {dau ? <span className={`ds-dau${chon ? " khop" : ""}`}>{dau.map((d) => <DauHop key={d.loai} {...d} />)}</span> : thu ? <span className="thu-chon">{thu}</span> : null}
      {chu && <Noi chu={chu} />}
    </span>
  );
}

/** Hình mẫu của một bộ: vài lá nhỏ xếp cạnh nhau. */
export const HinhBo = ({ c }: { c: Combo }) => (
  <span className="hinh-bo" aria-hidden="true">
    {COMBO[c].mau.map(([n, h], i) => <i key={i} className={`h-${h}`}><img src={anhCon(n)} alt="" draggable={false} /></i>)}
  </span>
);

// ---------- Thẻ có khung ----------

/** Tranh riêng của Giáp 4, rồi tới tranh cũ cùng tên. Chưa có thì mượn hình khác, đặt trong ô tròn. */
export const tranhRieng = (id: string) => tranhCua(`giap-4/${id}`) ?? tranhCua(`chuc-nang/${id}`);
export const muon = (tam: string) => (tam.startsWith("con/") ? anh(`${tam}.webp`) : tranhCua(tam) ? anh(tranhCua(tam)!) : undefined);

export function The({ khung, id, tam, ten, goc, chat, children }: { khung: string; id?: string; tam?: string; ten: string; goc?: ReactNode; chat?: Chat; children?: ReactNode }) {
  const rieng = id ? tranhRieng(id) : undefined;
  const m = !rieng && tam ? muon(tam) : undefined;
  return (
    <span className={`the-khung the-4${goc ? "" : " day"}${chat ? ` chat-${chat}` : ""}`} role="img" aria-label={ten}>
      <img src={anh(`khung/${khung}.webp`)} alt="" decoding="sync" onError={anHinh} draggable={false} />
      {rieng && <img className="tranh" src={anh(rieng)} alt="" decoding="sync" onError={anHinh} draggable={false} />}
      {m && <span className={`ve${tam!.startsWith("nap-am/") ? " tron" : ""}`}><img src={m} alt="" onError={anHinh} draggable={false} /></span>}
      {children && <span className="ve">{children}</span>}
      {goc && <span className="goc">{goc}</span>}
      {chat && <span className="anh-chat" />}
      <span className="ten-the">{ten}</span>
    </span>
  );
}
/** Dấu bậc hiếm ở góc thẻ. Bốn dấu xếp thành hai hàng cho vừa ô góc. */
export const Cham = ({ n, ten }: { n: number; ten?: string }) => <span className={`cham c${n}`} title={ten}>{n === 4 ? <>◆◆<br />◆◆</> : "◆".repeat(n)}</span>;
export const SO_CHAM = { thuong: 1, quy: 2, hiem: 3, than: 4 };
export function TheKhach({ id, chat }: { id: string; chat?: Chat }) {
  const k = KHACH[id];
  return <The khung={k.hang === "than" ? "thai-cuc" : k.hang} id={id} tam={k.tam} ten={k.ten} chat={chat} goc={<Cham n={SO_CHAM[k.hang]} ten={TEN_HANG[k.hang]} />} />;
}
export const TheUp = () => (
  <span className="the-khung the-4 the-up" role="img" aria-label="Khách chưa gặp"><img src={anh("khung/mat-sau.webp")} alt="" draggable={false} /></span>
);
export const TheSach = ({ c }: { c: Combo }) => <The khung="thuy" ten={COMBO[c].ten}><HinhBo c={c} /></The>;
export const ThePhep = ({ id }: { id: PhepId }) => <The khung="moc" id={id} tam={PHEP[id].tam} ten={PHEP[id].ten} />;
export const TenChat = ({ chat }: { chat: Chat }) => <><b className={`ten-chat c-${chat}`}>{CHAT[chat].ten}.</b> <ToMau chu={CHAT[chat].mota} /></>;

/** Ảnh cần có ngay khi vào bàn. */
export const anhCan = () => [
  ...NHOM_NHI_HOP.map((n) => anhDau("nhi", n)), ...NHOM_TAM_HOP.map((n) => anhDau("tam", n)),
  ...Array.from({ length: 12 }, (_, i) => anhCon(i + 1)),
  ...["hoa", "kim", "tho", "thuy", "moc"].flatMap((h) => [anh(`khung/nen/${h}.webp`)]),
  ...["mat-sau", "thuong", "quy", "hiem", "thai-cuc", "hoa-sac", "thuy", "moc"].map((k) => anh(`khung/${k}.webp`)),
];
/** Tranh mà Giáp 4 dùng tới, tải ngầm trong lúc chơi. */
export const anhSau = () => [
  ...Object.entries(KHACH).flatMap(([id, k]) => { const r = tranhRieng(id); return r ? [anh(r)] : k.tam ? [muon(k.tam) ?? ""] : []; }),
  ...Object.entries(PHEP).flatMap(([id, p]) => { const r = tranhRieng(id); return [r ? anh(r) : muon(p.tam) ?? ""]; }),
  ...Object.keys(HOA).map((h) => muon(`hoa/${h}`) ?? ""),
  ...["hoa", "hanh", "khach", "giap"].map((g) => muon(`goi/goi-${g}`) ?? ""),
].filter(Boolean);
