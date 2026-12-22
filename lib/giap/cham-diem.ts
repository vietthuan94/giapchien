import {
  COMBO, HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG, SO_CHUC_NANG as S, SO_HOA, VONG_SINH, nhiHopVoi,
  type ChucNangId, type Combo, type ComboGiap, type ComboHanh, type Hanh, type HoaId,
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
  cap: Partial<Record<Combo, number>>;
  boss: number[]; // rỗng nếu không phải màn Đêm
  dem: boolean;
  lanThu: number; // lần đánh thứ mấy trong màn, bắt đầu từ 0
  comboDaDanh: Combo[];
  hanhCam?: Hanh;
};

export type Buoc = {
  loai: "combo" | "la" | "tay" | "khach" | "boss";
  ma?: number; // id lá hoặc mã khách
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
  /** Bộ lớn hơn mà các lá này cũng ghép được, nhưng lần này ít điểm hơn bộ được tính. */
  boQua?: { giap: ComboGiap; hanh?: ComboHanh; diem: number };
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
const TEN_CUNG_CON = { 2: "capDoi", 3: "boBa", 4: "tuQuy", 5: "nguQuy" } as const;

function tapCon<T>(a: T[], k: number): T[][] {
  const ra: T[][] = [];
  const di = (i: number, dang: T[]) => {
    if (dang.length === k) return void ra.push(dang);
    for (let j = i; j <= a.length - (k - dang.length); j++) di(j + 1, [...dang, a[j]]);
  };
  di(0, []);
  return ra;
}

/** Combo ngũ hành của đúng 5 lá. `tuDo` là các lá mang hoa Cúc, nhận hành nào cũng được. */
export function comboHanh(la: La[], hoaTat: boolean): ComboHanh | undefined {
  if (la.length !== 5) return;
  const tuDo = (l: La) => l.hoa === "cuc" && !hoaTat;
  const chac = la.filter((l) => !tuDo(l));
  const loai = new Set(chac.map((l) => l.hanh));
  if (loai.size <= 1) return `bo_${chac[0]?.hanh ?? "hoa"}` as ComboHanh;
  if (loai.size !== chac.length) return;
  // Đủ 5 hành. Tương sinh khi xếp theo số tăng dần (số in trên lá) mà hành đi đúng vòng.
  const du = [...la].sort((a, b) => a.so - b.so);
  const thu = (con: La[], truoc: number, vt: number, i: number): boolean => {
    if (i === 5) return true;
    return con.some((l) => {
      if (l.so < truoc || !(tuDo(l) || l.hanh === VONG_SINH[(vt + i) % 5])) return false;
      return thu(con.filter((x) => x !== l), l.so, vt, i + 1);
    });
  };
  return [0, 1, 2, 3, 4].some((vt) => thu(du, 0, vt, 0)) ? "tuongSinh" : "nguHanh";
}

type UngVien = { giap: ComboGiap; la: La[] };

function ungVienGiap(la: La[], choThan: boolean): UngVien[] {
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
  for (const k of [2, 3, 4, 5] as const) for (const b of tapCon(la, k)) them(TEN_CUNG_CON[k], b, (t) => cungCon(b, t));
  if (la.length === 5) {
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
  for (const c of [uv.giap, hanh]) {
    // Độc Hành chỉ tính khi không có combo ngũ hành đi kèm.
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
    khi += Math.max(1, Math.max(...Object.values(dem)) + tuDo);
  }
  if (co(10) && bc.lanThu === 0) khi = 1;
  const them = (loai: Buoc["loai"], ma: number | undefined, dl: number, dk: number, chu?: string) => {
    luc += dl;
    khi += dk;
    if (ghi && (dl || dk || chu)) {
      const c = [dl ? `+${dl} Lực` : "", dk ? `+${dk} Khí` : ""].filter(Boolean).join(", ");
      buoc.push({ loai, ma, chu: chu ?? c, luc, khi });
    }
  };
  if (ghi) buoc.push({ loai: "combo", chu: "", luc, khi });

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

  // 4. Lá chức năng, từ đầu chiếu đến cuối chiếu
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

/** Tự nhận combo có lợi nhất cho các lá được đánh rồi chấm điểm. Không đổi trạng thái gì. */
export function chamDiem(danh: La[], bc: BoiCanh): KetQua {
  const luat = bc.boss.filter((b) => !giaiDuoc(b, danh));
  const viTriThan = bc.khach.findIndex((k) => k.id === "hoa-than");
  const choThan = viTriThan >= 0 && bc.lanThu === 0 && !(viTriThan === 0 && luat.includes(3));
  const h = comboHanh(danh, luat.includes(11));
  type Chon = { uv: UngVien; hanh?: ComboHanh; diem: number };
  let hay: Chon | undefined;
  let bo: Chon | undefined; // cao nhất trong các cách ghép thành bộ, không kể Độc Hành
  for (const uv of ungVienGiap(danh, choThan)) {
    for (const hanh of h ? [undefined, h] : [undefined]) {
      if (hanh && uv.giap === "docHanh" && uv.la[0] !== danh[0]) continue;
      const { diem } = tinh(uv, hanh, danh, bc, false);
      if (!hay || diem > hay.diem) hay = { uv, hanh, diem };
      if ((uv.giap !== "docHanh" || hanh) && (!bo || diem > bo.diem)) bo = { uv, hanh, diem };
    }
  }
  const kq = tinh(hay!.uv, hay!.hanh, danh, bc, true);
  if (bo && kq.giap === "docHanh" && !kq.hanh) kq.boQua = { giap: bo.uv.giap, hanh: bo.hanh, diem: bo.diem };
  return kq;
}

/** Các combo hiện ra với người chơi. Độc Hành chỉ kể đến khi không có combo ngũ hành. */
export function cacBo(k: Pick<KetQua, "giap" | "hanh">): Combo[] {
  if (!k.hanh) return [k.giap];
  return k.giap === "docHanh" ? [k.hanh] : [k.giap, k.hanh];
}

export const tenBo = (k: Pick<KetQua, "giap" | "hanh">) => cacBo(k).map((c) => COMBO[c].ten).join(" + ");
