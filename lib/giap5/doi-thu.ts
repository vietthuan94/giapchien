/** Con giáp ngồi đối diện chọn lá nào. Chỉ nhìn bài, không may rủi, để người chơi đoán trước được. */
import { NET, nhiHopVoi, type Nhom } from "./du-lieu.ts";
import { cacNhom, mangMau, nhiCua, tamCua } from "./nhom.ts";
import type { La, Van } from "./kieu.ts";

const theo = (v: Van, id: number) => v.bo.find((l) => l.id === id)!;

/** Lá này giúp các lá đang cầm tới đâu: 3 là đủ Tam Hợp, 2 là đủ Nhị Hợp, 1 là thêm được một con của Tam Hợp. */
export function giup(l: La, cam: La[], gom?: Nhom): number {
  const tam = new Set(cam.filter((c) => c.so !== l.so && tamCua(c.so) === tamCua(l.so)).map((c) => c.so)).size;
  if (gom !== "nhiHop" && tam === 2) return 3;
  if (gom !== "tamHop" && cam.some((c) => c.so === nhiHopVoi(l.so))) return 2;
  return gom !== "nhiHop" && tam === 1 ? 1 : 0;
}

/** Lá mà đối thủ đang nhắm trên bàn. Các ô xét từ đầu bàn, bằng nhau thì lấy ô trước. */
export function laNham(v: Van): number | undefined {
  const ban = v.ban.filter((id): id is number => id !== null).map((id) => theo(v, id));
  if (!ban.length) return;
  const net = NET[v.doiThu.con];
  const cam = v.doiThu.tay.map((id) => theo(v, id));
  const vua = v.nhatCuoi === undefined ? undefined : v.bo.find((l) => l.id === v.nhatCuoi);
  const hay = (f: (l: La) => number) => ban.reduce((a, b) => (f(b) > f(a) ? b : a));
  switch (net.cach) {
    case "gom": return hay((l) => giup(l, cam, net.gom)).id;
    case "pha": {
      const tay = v.tay.map((id) => theo(v, id));
      return hay((l) => giup(l, tay)).id;
    }
    case "mau": return (ban.find((l) => mangMau(l, net.hanh!)) ?? ban[0]).id;
    case "theoMau": return ((vua && ban.find((l) => l.hanh === vua.hanh)) ?? ban[0]).id;
    case "theoNhom": return ((vua && ban.find((l) => l.so !== vua.so && (nhiCua(l.so) === nhiCua(vua.so) || tamCua(l.so) === tamCua(vua.so)))) ?? ban[0]).id;
    case "cuoi": return ban.at(-1)!.id;
    case "dau": return ban[0].id;
  }
}

/** Nhóm lớn nhất đối thủ hạ được với bài đang cầm. */
export const nhomCuaDich = (v: Van) => cacNhom(v.doiThu.tay.map((id) => theo(v, id))).sort((a, b) => b.la.length - a.la.length)[0];
