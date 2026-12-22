/** Gom mọi thẻ của game thành một danh mục để xem. Tên, tác dụng, giá đều đọc từ lib/giap lúc gọi, sau khi apDung bản đã sửa. */
import type { ReactNode } from "react";
import {
  BOSS, CHUC_NANG, COMBO, CON_GIAP, DS_CHUC_NANG, DS_HOA, DS_NAP_AM, DS_NGU_HANH, DS_QUA, GIA_HANG, GOI, HANH, HOA,
  LA_NGU_HANH, NAP_AM, NHOM_TAM_HOP, NHOM_TU_XUNG, QUA, TEN_HANG, TEN_HANH, THU_TU_COMBO, TI_LE_GOI, TI_LE_HANG, VAN, giaMua, khiTheoLa, nhiHopVoi, tenChi, tenCon,
  type Combo, type GoiId, type Hang,
} from "../../lib/giap/du-lieu.ts";
import { giaBanLai } from "../../lib/giap/van-choi.ts";
import { HinhGoi, HinhNapAm } from "../choi/hinh.tsx";
import { LaBai, TheChucNang, TheHoa, TheNguHanh, anh } from "../choi/the-bai.tsx";

export type Muc = {
  ma: string; // duy nhất trong cả trang
  ten: string;
  mota: string;
  gia?: number;
  /** Nhóm nhỏ bên trong nhóm lớn, ví dụ hạng của lá chức năng. */
  phan?: string;
  hinh?: ReactNode;
  /** Hình dùng khi mở to, nếu khác hình nhỏ. */
  hinhTo?: ReactNode;
  chiTiet: [string, string][];
};
export type Nhom = { id: string; ten: string; donVi: string; gioiThieu: string; kieu: "the" | "bo" | "combo" | "chu"; muc: Muc[] };

const con = (so: number) => `${tenChi(so)} (${tenCon(so)})`;
const nhomCua = (ds: number[][], so: number) => ds.find((n) => n.includes(so))!.filter((x) => x !== so).map(con).join(", ");
const phanTram = (n: number, tong: Record<string, number>) => `${Math.round((n / Object.values(tong).reduce((a, b) => a + b, 0)) * 100)}%`;
const loc = (n: number) => `${n} Lộc`;
const nangBoi = (c: Combo) => DS_NGU_HANH.filter((n) => LA_NGU_HANH[n].nang.includes(c)).map((n) => LA_NGU_HANH[n].ten).join(", ");
const goiCo = (id: GoiId) => `${GOI[id].ten} (${loc(giaMua("goi", id))})`;

const luongLuc = (c: Combo) => `${COMBO[c].luc}`;
const luongKhi = (c: Combo) => (khiTheoLa(c) ? `số lá cùng hành${COMBO[c].khi ? ` +${COMBO[c].khi}` : ""}` : `${COMBO[c].khi}`);
const moiCap = (c: Combo) => `+${COMBO[c].capLuc} Lực, +${COMBO[c].capKhi} Khí`;

const HANG: Hang[] = ["thuong", "quy", "hiem"];
export const TEN_PHAN: Record<string, string> = Object.fromEntries(HANG.map((h) => [h, `Hạng ${TEN_HANG[h]}`]));
export const PHU_PHAN: Record<string, string> = Object.fromEntries(
  HANG.map((h) => [h, `Giá chung ${loc(GIA_HANG[h])}. Khoảng ${phanTram(TI_LE_HANG[h], TI_LE_HANG)} số lá chức năng chợ bày ra.`]),
);

export const danhMuc = (): Nhom[] => [
  {
    id: "chuc-nang", ten: "Lá chức năng", donVi: "lá", kieu: "the",
    gioiThieu: `Ngồi trên chiếu và có tác dụng suốt ván. Chiếu có ${VAN.choChieu} chỗ.`,
    muc: HANG.flatMap((h) => DS_CHUC_NANG.filter((id) => CHUC_NANG[id].hang === h)).map((id) => {
      const c = CHUC_NANG[id];
      return {
        ma: `chuc-nang/${id}`, ten: c.ten, mota: c.mota, gia: giaMua("chuc-nang", id), phan: c.hang, hinh: <TheChucNang id={id} />,
        chiTiet: [["Hạng", TEN_HANG[c.hang]], ["Giá mua", loc(giaMua("chuc-nang", id))], ["Bán lại", loc(giaBanLai(giaMua("chuc-nang", id)))], ["Có ở", `Chợ phiên, ${goiCo("goi-khach")}`]],
      };
    }),
  },
  {
    id: "ngu-hanh", ten: "Lá ngũ hành", donVi: "lá", kieu: "the",
    gioiThieu: "Dùng một lần để nâng cấp các combo ghi trên lá, giữ đến hết ván.",
    muc: DS_NGU_HANH.map((id) => ({
      ma: `ngu-hanh/${id}`, ten: LA_NGU_HANH[id].ten, mota: LA_NGU_HANH[id].mota, gia: giaMua("ngu-hanh", id), hinh: <TheNguHanh id={id} />,
      chiTiet: [...LA_NGU_HANH[id].nang.map((c): [string, string] => [COMBO[c].ten, moiCap(c)]), ["Giá mua", loc(giaMua("ngu-hanh", id))], ["Có ở", `Chợ phiên, ${goiCo("goi-hanh")}`]],
    })),
  },
  {
    id: "hoa", ten: "Lá hoa", donVi: "lá", kieu: "the",
    gioiThieu: "Gắn lên một lá con giáp, theo lá đó đến hết ván. Mỗi lá mang được một hoa.",
    muc: DS_HOA.map((id) => ({
      ma: `hoa/${id}`, ten: HOA[id].ten, mota: HOA[id].mota, gia: giaMua("hoa", id), hinh: <TheHoa id={id} />,
      chiTiet: [["Giá mua", loc(giaMua("hoa", id))], ["Có ở", `Chợ phiên, ${goiCo("goi-hoa")}, hoặc mang sẵn trên lá trong ${GOI["goi-giap"].ten}`]],
    })),
  },
  {
    id: "nap-am", ten: "Nạp âm", donVi: "nạp âm", kieu: "the",
    gioiThieu: "Mua một lần, có tác dụng đến hết ván và không chiếm chỗ trên chiếu. Mua nhiều nạp âm cùng tác dụng thì cộng dồn.",
    muc: HANH.flatMap((h) => DS_NAP_AM.filter((id) => NAP_AM[id].hanh === h)).map((id) => {
      const n = NAP_AM[id];
      const cung = DS_NAP_AM.filter((x) => x !== id && NAP_AM[x].tacDung === n.tacDung).map((x) => NAP_AM[x].ten).join(", ");
      return {
        ma: `nap-am/${id}`, ten: n.ten, mota: n.mota, gia: giaMua("nap-am", id), phan: TEN_HANH[n.hanh], hinh: <HinhNapAm id={id} />,
        chiTiet: [["Nghĩa", n.nghia], ["Năm sinh", n.nam.join(", ")], ...(cung ? [["Cùng kiểu với", cung] as [string, string]] : []), ["Giá mua", loc(giaMua("nap-am", id))], ["Có ở", "Chợ phiên, mỗi chặng bày 1 nạp âm"]],
      };
    }),
  },
  {
    id: "goi", ten: "Gói", donVi: "gói", kieu: "the",
    gioiThieu: "Mỗi phiên chợ bày 2 gói. Mở ra xem vài lá rồi lấy một.",
    muc: (Object.keys(GOI) as GoiId[]).map((id) => ({
      ma: `goi/${id}`, ten: GOI[id].ten, mota: GOI[id].mota, gia: giaMua("goi", id), hinh: <HinhGoi id={id} />,
      chiTiet: [["Giá mua", loc(giaMua("goi", id))], ["Số lá mở ra", `${GOI[id].xem}`], ["Tỉ lệ gặp", `${phanTram(TI_LE_GOI[id], TI_LE_GOI)} số gói chợ bày ra`]],
    })),
  },
  {
    id: "boss", ten: "Boss gác đêm", donVi: "boss", kieu: "the",
    gioiThieu: `Màn Đêm mỗi chặng có một con giáp gác với luật riêng. Chặng ${VAN.soChang} có hai con cùng gác.`,
    muc: CON_GIAP.map((c, i) => ({
      ma: `boss/${i + 1}`, ten: `${c.chi} gác đêm`, mota: BOSS[i + 1].luat, hinh: <img src={anh(`con/${i + 1}.webp`)} alt="" loading="lazy" />,
      chiTiet: [["Con vật", c.con], ["Cách giải", `Đánh kèm ${con(nhiHopVoi(i + 1))}, lần đánh đó không bị luật này`]],
    })),
  },
  {
    id: "con-giap", ten: "Lá con giáp", donVi: "lá", kieu: "bo",
    gioiThieu: "Bộ bài lúc bắt đầu ván: 12 con giáp, mỗi con đủ 5 hành, mỗi lá một bản.",
    muc: HANH.flatMap((hanh) => CON_GIAP.map((c, i) => {
      const so = i + 1;
      return {
        ma: `con-giap/${hanh}-${so}`, ten: `${c.chi} ${TEN_HANH[hanh]}`, mota: `Con ${c.con}, hành ${TEN_HANH[hanh]}, số ${so}.`, phan: TEN_HANH[hanh],
        hinh: <LaBai la={{ id: so, so, hanh, cong: 0 }} />, hinhTo: <img src={anh(`the/${hanh}-${so}.webp`)} alt="" />,
        chiTiet: [["Ăn điểm", `+${so} Lực`], ["Nhị Hợp với", con(nhiHopVoi(so))], ["Tam Hợp với", nhomCua(NHOM_TAM_HOP, so)], ["Tứ Hành Xung với", nhomCua(NHOM_TU_XUNG, so)]] as [string, string][],
      };
    })),
  },
  {
    id: "combo", ten: "Combo", donVi: "combo", kieu: "combo",
    gioiThieu: "Điểm bằng Lực nhân Khí. Bảng ghi mức ở cấp 1 và phần được thêm mỗi khi nâng một cấp.",
    muc: THU_TU_COMBO.map((c) => ({ ma: `combo/${c}`, ten: COMBO[c].ten, mota: COMBO[c].mota, chiTiet: [["Lực", luongLuc(c)], ["Khí", luongKhi(c)], ["Mỗi cấp thêm", moiCap(c)], ["Nâng bằng lá", nangBoi(c)]] })),
  },
  {
    id: "qua", ten: "Quà bỏ màn", donVi: "quà", kieu: "chu",
    gioiThieu: "Bỏ qua màn Sáng hoặc Chiều thì nhận một món.",
    muc: DS_QUA.map((id) => ({ ma: `qua/${id}`, ten: QUA[id].ten, mota: QUA[id].mota, chiTiet: [] })),
  },
];
