import { HOA as HOA_1, tenChi } from "../../../lib/giap/du-lieu.ts";
import { HOA, TEN_MAU } from "../../../lib/giap5/du-lieu.ts";
import { KHACH } from "../../../lib/giap5/khach.ts";
import type { Khach, La, Van } from "../../../lib/giap5/kieu.ts";
import { hinhCon, nen } from "../giap-3/la-hoi.tsx";
import { Cham, SO_CHAM, The, ToMau, muon, tranhRieng } from "../giap-4/the.tsx";
import { HinhHoa } from "../hinh.tsx";
import { anh } from "../the-bai.tsx";

export const tenLa = (l: Pick<La, "so" | "mau">) => `${tenChi(l.so)} ${TEN_MAU[l.mau]}`;
export const moTaLa = (l: La) => `${tenLa(l)}, con thứ ${l.so}${l.cong ? `, thêm ${l.cong} Lực` : ""}${l.hoa ? `. ${HOA_1[l.hoa].ten}: ${HOA[l.hoa].mota}` : ""}`;

/** Mặt lá: hình, tên và thứ tự trong mười hai con giáp để nhìn ra hàng Liền Nhau. Dùng chung cho ghế, tay bài và gói. */
export const MatLa = ({ la }: { la: Pick<La, "so" | "mau"> & Partial<La> }) => (
  <span className="mat-la">
    <span className="ml-hinh" style={nen(la.mau)}><img src={hinhCon(la.so)} alt="" draggable={false} /></span>
    <b className="ml-ten"><i>{la.so}</i>{tenChi(la.so)}</b>
    {la.hoa && <span className="ml-hoa"><HinhHoa id={la.hoa} /></span>}
    {!!la.cong && <span className="ml-cong">+{la.cong}</span>}
  </span>
);

/** Thẻ nhân vật. Trên chiếu thì in luôn tác dụng ngắn ở dưới, khỏi phải bấm vào mới nhớ. */
export function TheKhach5({ id, k, van, gon }: { id: string; k?: Khach; van?: Van; gon?: boolean }) {
  const x = KHACH[id];
  const dang = k && van && x.dang?.(k, van);
  return (
    <span className="the-5">
      <span className="the-5-hinh">
        <The khung={x.hang === "than" ? "thai-cuc" : x.hang} id={id} tam={x.tam} ten={x.ten} goc={<Cham n={SO_CHAM[x.hang]} />} />
        {dang && <b className="dang-tich">{dang}</b>}
      </span>
      {gon && <span className="the-gon"><ToMau chu={x.gon} /></span>}
    </span>
  );
}
export const anhKhach = (id: string): string[] => {
  const r = tranhRieng(id);
  const m = r ? anh(r) : KHACH[id].tam && muon(KHACH[id].tam);
  return m ? [m] : [];
};
