import {
  COMBO, HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG, NAP_AM, SO_CHUC_NANG as S, SO_HOA, THU_TU_COMBO, nhiHopVoi,
  type ChucNangId, type Combo, type ComboGiap, type ComboHanh, type Hanh, type HoaId, type NapAmId,
} from "./du-lieu.ts";

export type La = {
  id: number;
  so: number; // 1 Tý ... 12 Hợi
  hanh: Hanh;
  cong: number; // số được cộng thêm vĩnh viễn
  hoa?: HoaId;
  phuongDaDung?: number;
  hanhGoc?: Hanh; // hành thật, khi lá đang bị đổi hành tạm trong màn
  up?: boolean;
  banDaVe?: boolean;
};

export type KhachNgoi = { ma: number; id: ChucNangId; tich: number; gia: number };

/** Những gì hàm chấm điểm cần biết ngoài các lá được đánh. */
export type BoiCanh = {
  tay: La[]; // các lá còn giữ trên tay
  khach: KhachNgoi[];
  napAm: NapAmId[];
  cap: Partial<Record<Combo, number>>;
  boss: number[]; // rỗng nếu không phải màn Đêm
  dem: boolean;
  lanThu: number; // lần đánh thứ mấy trong màn, bắt đầu từ 0
  lanCuoi: boolean; // đây là lần đánh cuối của màn
  comboDaDanh: Combo[];
  hanhCam?: Hanh;
};

export type Buoc = {
  loai: "combo" | "hanh" | "la" | "tay" | "napAm" | "khach" | "boss";
  ma?: number; // id lá hoặc mã khách
  nap?: NapAmId;
  cung?: number[]; // các lá cùng hành đang cộng Khí
  chu: string;
  luc: number;
  khi: number;
};

export type KetQua = {
  giap: ComboGiap;
  hanh?: ComboHanh;
  anDiem: number[]; // id các lá ăn điểm
  luc: number;
  khi: number;
  diem: number;
  buoc: Buoc[];
  giaiHan: number[]; // boss đã được giải trong lần đánh này
};

export const soCua = (l: La) => l.so + l.cong;

/** Boss b hết hiệu lực nếu trong bộ có con Nhị Hợp với nó. */
export const giaiDuoc = (b: number, la: La[]) => la.some((l) => l.so === nhiHopVoi(b));

function khopNhom(la: La[], nhom: number[], than: number): boolean {
  if (la.length !== nhom.length) return false;
  const da = new Set<number>();
  for (const l of la) {
    if (l.id === than) continue;
    if (!nhom.includes(l.so) || da.has(l.so)) return false;
    da.add(l.so);
  }
  return true;
}
const khop = (la: La[], ds: number[][], than: number) => ds.some((n) => khopNhom(la, n, than));

/** Mọi lá cùng một con vật, không kể lá đang hóa thân. */
const cungCon = (la: La[], than: number) => new Set(la.filter((l) => l.id !== than).map((l) => l.so)).size === 1;

function tapCon<T>(a: T[], k: number): T[][] {
  const ra: T[][] = [];
  const di = (i: number, dang: T[]) => {
    if (dang.length === k) return void ra.push(dang);
    for (let j = i; j <= a.length - (k - dang.length); j++) di(j + 1, [...dang, a[j]]);
  };
  di(0, []);
  return ra;
}

/** Đồng Hành: đúng 5 lá cùng một hành. Lá mang hoa Cúc nhận hành nào cũng được. */
export function comboHanh(la: La[], hoaTat: boolean): ComboHanh | undefined {
  if (la.length !== 5) return;
  const loai = new Set(la.filter((l) => l.hoa !== "cuc" || hoaTat).map((l) => l.hanh));
  return loai.size <= 1 ? "dongHanh" : undefined;
}

type UngVien = { giap: ComboGiap; la: La[] };

export function ungVienGiap(la: La[], choThan: boolean): UngVien[] {
  const ra: UngVien[] = la.map((l) => ({ giap: "docHanh" as const, la: [l] }));
  const than = [-1, ...(choThan ? la.map((l) => l.id) : [])];
  const them = (giap: ComboGiap, bo: La[], dung: (t: number) => boolean) => {
    if (than.some(dung)) ra.push({ giap, la: bo });
  };
  for (const b of tapCon(la, 2)) them("nhiHop", b, (t) => khop(b, NHOM_NHI_HOP, t));
  const songNhi = (b: La[], t: number) =>
    b.slice(1).some((l) => khop([b[0], l], NHOM_NHI_HOP, t) && khop(b.slice(1).filter((x) => x !== l), NHOM_NHI_HOP, t));
  for (const b of tapCon(la, 4)) them("songNhi", b, (t) => songNhi(b, t));
  for (const b of tapCon(la, 3)) them("tamHop", b, (t) => khop(b, NHOM_TAM_HOP, t));
  for (const b of tapCon(la, 4)) them("tuXung", b, (t) => khop(b, NHOM_TU_XUNG, t));
  if (la.length === 5) {
    them("nguQuy", la, (t) => cungCon(la, t));
    them("nhiTam", la, (t) =>
      tapCon(la, 2).some((c) => khop(c, NHOM_NHI_HOP, t) && khop(la.filter((l) => !c.includes(l)), NHOM_TAM_HOP, t)),
    );
  }
  return ra;
}

function tinh(uv: UngVien, hanh: ComboHanh | undefined, danh: La[], bc: BoiCanh, ghi: boolean): KetQua {
  const buoc: Buoc[] = [];
  const luat = bc.boss.filter((b) => !giaiDuoc(b, danh));
  const co = (b: number) => luat.includes(b);
  const hoaTat = co(11);
  const an = hanh ? danh : danh.filter((l) => uv.la.includes(l));
  const cap = (c: Combo) => bc.cap[c] ?? 0;

  // 1. Combo
  let luc = 0;
  let khi = COMBO[uv.giap].khi;
  let cungHanh: number[] = [];
  for (const c of [uv.giap, hanh]) {
    // Độc Hành chỉ tính khi không có Đồng Hành đi kèm.
    if (!c || (c === "docHanh" && hanh)) continue;
    if (!(co(6) && bc.comboDaDanh.includes(c))) luc += COMBO[c].luc + cap(c) * COMBO[c].capLuc;
    khi += cap(c) * COMBO[c].capKhi;
  }
  if (co(2)) luc = Math.ceil(luc / 2);
  if (hanh) {
    const dinhCam = co(5) && an.some((l) => l.hanh === bc.hanhCam);
    khi += dinhCam ? 1 : COMBO[hanh].khi;
  } else {
    const dem = Object.fromEntries(HANH.map((h) => [h, 0])) as Record<Hanh, number>;
    let tuDo = 0;
    for (const l of an) {
      if (l.hoa === "cuc" && !hoaTat) tuDo++;
      else if (!(co(5) && l.hanh === bc.hanhCam)) dem[l.hanh]++;
    }
    // Bộ nào cũng có sẵn 1 Khí. Lá cùng hành thứ hai trở đi cộng thêm ở bước riêng để người chơi thấy.
    khi += 1;
    const nhieu = HANH.reduce((a, h) => (dem[h] > dem[a] ? h : a));
    if (dem[nhieu] + tuDo > 1) cungHanh = an.filter((l) => (l.hoa === "cuc" && !hoaTat) || (l.hanh === nhieu && dem[nhieu] > 0)).map((l) => l.id);
  }
  if (co(10) && bc.lanThu === 0) {
    khi = 1;
    cungHanh = [];
  }
  const them = (loai: Buoc["loai"], ma: number | undefined, dl: number, dk: number, nap?: NapAmId) => {
    luc += dl;
    khi += dk;
    if (ghi && (dl || dk)) {
      const c = [dl ? `+${dl} Lực` : "", dk ? `+${dk} Khí` : ""].filter(Boolean).join(", ");
      buoc.push({ loai, ma, nap, chu: c, luc, khi });
    }
  };
  if (ghi) buoc.push({ loai: "combo", chu: "", luc, khi });

  if (cungHanh.length) {
    them("hanh", cungHanh[cungHanh.length >> 1], 0, cungHanh.length - 1);
    if (ghi) buoc.at(-1)!.cung = cungHanh;
  }

  // 2. Từng lá ăn điểm, từ trái sang phải, kèm hoa trên lá
  for (const l of an) {
    const hoa = hoaTat ? undefined : l.hoa;
    for (let k = 0; k < (hoa === "lan" ? 2 : 1); k++) {
      let dl = co(8) ? 0 : soCua(l);
      let dk = 0;
      if (hoa === "sen") dl += SO_HOA.senLuc;
      if (hoa === "phuong") dl += SO_HOA.phuongLuc;
      if (hoa === "dao") dk += SO_HOA.daoKhi;
      if (hoa === "quynh" && bc.dem) dk += khi * (SO_HOA.quynhNhan - 1);
      them("la", l.id, dl, dk);
    }
  }

  // 3. Lá còn giữ trên tay
  if (!hoaTat) for (const l of bc.tay) if (l.hoa === "sung") them("tay", l.id, 0, SO_HOA.sungKhi);

  // 4. Nạp âm. Tính trước lá chức năng để Khí thêm vào được nhân cùng.
  for (const id of bc.napAm) {
    const { tacDung, hanh: h, con, so } = NAP_AM[id];
    let dl = 0;
    let dk = 0;
    switch (tacDung) {
      case "lucHanh": dl = so * an.filter((l) => l.hanh === h).length; break;
      case "khiHanh": dk = so * an.filter((l) => l.hanh === h).length; break;
      case "khiCon": dk = so * an.filter((l) => con.includes(l.so)).length; break;
      case "lucDanh": dl = so; break;
      case "khiDem": if (bc.dem) dk = so; break;
      case "khiCuoi": if (bc.lanCuoi) dk = so; break;
    }
    them("napAm", undefined, dl, dk, id);
  }

  // 5. Lá chức năng, từ đầu chiếu đến cuối chiếu
  const doi = bc.khach.some((k) => k.id === "son-tinh") && bc.khach.some((k) => k.id === "thuy-tinh") ? 2 : 1;
  const demAn = (h: Hanh) => an.filter((l) => l.hanh === h).length;
  const coCon = (...so: number[]) => an.some((l) => so.includes(l.so));
  let truoc = [0, 0];
  bc.khach.forEach((k, i) => {
    let dl = 0;
    let dk = 0;
    if (!(co(3) && i === 0)) {
      switch (k.id) {
        case "tien-tri": dk = S.tienTriKhi; break;
        case "dot-kich": if (bc.lanThu === 0) dk = S.dotKichKhi; break;
        case "chu-cuoi": if (uv.giap === "docHanh" && !hanh) dk = S.cuoiKhi; break;
        case "dam-cuoi-chuot": if (coCon(1, 2)) dk = S.chuotKhi; break;
        case "trang-quynh": if (danh.length === 3) { dl = S.quynhLuc; dk = S.quynhKhi; } break;
        case "thach-sanh": for (const l of danh) if (!an.includes(l)) dl += (co(8) ? 0 : soCua(l)) + S.thachSanhLuc; break;
        case "mai-an-tiem": dl = demAn("moc") * S.tiemLuc; break;
        case "ong-tao": dk = bc.tay.filter((l) => l.hanh === "hoa").length * S.taoKhi; break;
        case "son-tinh": dl = demAn("tho") * S.sonTinhLuc * doi; break;
        case "thuy-tinh": dl = k.tich * doi; break;
        case "tho-ren": dk = demAn("kim") * S.renKhi; break;
        case "thanh-giong": dk = k.tich; break;
        case "ly-thong": [dl, dk] = truoc; break;
        case "rong-tien": if (coCon(5, 10)) dk = khi * (S.rongNhan - 1); break;
      }
    }
    truoc = [dl, dk];
    them("khach", k.ma, dl, dk);
  });

  let diem = luc * khi;
  if (co(7) && danh.length < 4) {
    diem = Math.ceil(diem / 2);
    if (ghi) buoc.push({ loai: "boss", chu: "Nửa điểm", luc, khi });
  }
  return { giap: uv.giap, hanh, anDiem: an.map((l) => l.id), luc, khi, diem, buoc, giaiHan: bc.boss.filter((b) => !luat.includes(b)) };
}

const hangCombo = (c: ComboGiap) => THU_TU_COMBO.indexOf(c);

/**
 * Nhận combo rồi chấm điểm, không đổi trạng thái gì. Combo con giáp lấy theo thứ hạng của THU_TU_COMBO,
 * nên có bộ thì không bao giờ thành Độc Hành. Điểm chỉ dùng để chọn lá khi một combo ghép được nhiều cách.
 */
export function chamDiem(danh: La[], bc: BoiCanh): KetQua {
  const luat = bc.boss.filter((b) => !giaiDuoc(b, danh));
  const viTriThan = bc.khach.findIndex((k) => k.id === "hoa-than");
  const choThan = viTriThan >= 0 && bc.lanThu === 0 && !(viTriThan === 0 && luat.includes(3));
  const hanh = comboHanh(danh, luat.includes(11));
  const ds = ungVienGiap(danh, choThan);
  const cao = Math.min(...ds.map((uv) => hangCombo(uv.giap)));
  const [hay] = ds
    .filter((uv) => hangCombo(uv.giap) === cao)
    .map((uv) => ({ uv, diem: tinh(uv, hanh, danh, bc, false).diem }))
    .sort((a, b) => b.diem - a.diem);
  return tinh(hay.uv, hanh, danh, bc, true);
}

/** Các combo hiện ra với người chơi. Độc Hành chỉ kể đến khi không có Đồng Hành. */
export function cacBo(k: Pick<KetQua, "giap" | "hanh">): Combo[] {
  if (!k.hanh) return [k.giap];
  return k.giap === "docHanh" ? [k.hanh] : [k.giap, k.hanh];
}

export const tenBo = (k: Pick<KetQua, "giap" | "hanh">) => cacBo(k).map((c) => COMBO[c].ten).join(" + ");
