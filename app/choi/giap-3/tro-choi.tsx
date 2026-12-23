"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CON_GIAP, HOA as HOA_1, tenChi } from "../../../lib/giap/du-lieu.ts";
import {
  CON, DS_KHACH, GOI, HANG_GHE, HOA, HOI, KHACH, LUAT, NEN_HANG, SO, TEN_MUA, TEN_THANG, hangCua, type Hoa3,
} from "../../../lib/giap3/du-lieu.ts";
import {
  dayGhe, dungDuocQuat, gheCho, giaBanLai, giaDoiHang, giaThat, hoiLon, laThayTruoc, laTheoId, lam, luatNay, mocThang, nguyCo, soQuat, tenKhach, vanMoi, viSaoKhong,
  type HanhDong, type Ket, type Van,
} from "../../../lib/giap3/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not, trong } from "../am-thanh.ts";
import { useBanMoi } from "../ban-moi.ts";
import { ChonBo } from "../chon-bo.tsx";
import { HinhLoc } from "../hinh.tsx";
import { tranhCua } from "../kho-tranh.ts";
import { itChuyenDong, useSoChay } from "../nhip.ts";
import { useTaiAnh } from "../tai-anh.ts";
import { Noi, TheChucNang, TheHoa, ToMau, anh, anhSau, anhThe, datTranh, type KhoTranh } from "../the-bai.tsx";
import { HinhGoi3, HinhQuat, LaHoi, hinhCon, moTaLa, nenHang } from "./la-hoi.tsx";
import { SO_TRONG, ghiSo, hatNgay, homNay, type So } from "./so-hoi.ts";

const KHOA = "giap3-van-1";
const KHOA_NGAY = "giap3-van-ngay-1";
const KHOA_CAI = "giap3-cai-dat";
const KHOA_SO = "giap3-so";
/** Nhịp diễn, tính bằng mili giây. */
const NHIP = { buoc: 330, hang: 850, tron: 1500, khach: 520, tong: 1000, tan: 2100 };

const so = (n: number) => (n >= 1e9 ? `${(n / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} tỷ` : n.toLocaleString("vi-VN"));

/** `van` là bàn hiện trong lúc diễn, `sau` là ván thật sau đó. */
type Dien = { ket: Ket; i: number; truoc: Van; sau: Van; lat?: number[] };
type Mo = "luat" | "bo" | "so" | "boVan";
type Gui = (h: HanhDong) => boolean;

function doc<T>(khoa: string): T | undefined {
  try {
    return JSON.parse(localStorage.getItem(khoa) ?? "null") ?? undefined;
  } catch {
    return undefined;
  }
}
function ghi(khoa: string, x: unknown) {
  try {
    localStorage.setItem(khoa, JSON.stringify(x));
  } catch {
    // Trình duyệt không cho lưu thì vẫn chơi được, chỉ mất khi tải lại trang.
  }
}
const luuVan = (v: Van) => ghi(v.ngay ? KHOA_NGAY : KHOA, v);
const dangChoi = (v?: Van) => v && v.pha !== "thua" && v.pha !== "thang";

const anhCan = () => [
  ...Array.from({ length: 12 }, (_, i) => hinhCon(i + 1)), ...HANG_GHE.map((h) => nenHang(h[0])),
  ...["mat-sau", "thuong", "quy", "hiem", "hoa-sac"].map((k) => anh(`khung/${k}.webp`)),
];
const anhTrenBan = (v: Van) => [...v.khach, ...(v.cho?.mon ?? [])].flatMap((k) => ("so" in k ? [] : anhThe("chucNang", k.id)));

export default function TroChoi({ tranh }: { tranh: KhoTranh }) {
  datTranh(tranh);
  const [van, setVan] = useState<Van>();
  const [cu, setCu] = useState<{ thuong?: Van; ngay?: Van }>({});
  const [sanSang, setSanSang] = useState(false);
  const [dien, setDien] = useState<Dien>();
  const [mo, setMo] = useState<Mo>();
  const [soi, setSoi] = useState<number>();
  const [bao, setBao] = useState<string>();
  const [soHoi, setSoHoi] = useState<So>(SO_TRONG);
  const [tieng, setTieng] = useState(true);
  const denBao = useRef<ReturnType<typeof setTimeout>>(undefined);

  const docCu = useCallback(() => {
    const thuong = doc<Van>(KHOA);
    const ngay = doc<Van>(KHOA_NGAY);
    setCu({ thuong: thuong?.phienBan === 1 ? thuong : undefined, ngay: ngay?.phienBan === 1 && ngay.ngay === homNay() ? ngay : undefined });
  }, []);
  useEffect(() => {
    docCu();
    setSoHoi({ ...SO_TRONG, ...doc<So>(KHOA_SO) });
    setTieng(doc<{ tieng: boolean }>(KHOA_CAI)?.tieng ?? true);
    setSanSang(true);
  }, [docCu]);
  useEffect(() => {
    datAmThanh(tieng);
    if (sanSang) ghi(KHOA_CAI, { tieng });
  }, [tieng, sanSang]);
  useEffect(() => {
    if (sanSang) ghi(KHOA_SO, soHoi);
  }, [soHoi, sanSang]);

  const nhan = useCallback((s: string) => {
    setBao(s);
    clearTimeout(denBao.current);
    denBao.current = setTimeout(() => setBao(undefined), 2400);
  }, []);

  const vao = (v: Van) => {
    luuVan(v);
    setVan(v);
    setDien(undefined);
    setMo(undefined);
    setSoi(undefined);
  };
  const vanBatKy = () => vao(vanMoi((Math.random() * 2 ** 31) | 0));
  const vanNgay = () => vao(vanMoi(hatNgay(homNay()), homNay()));
  const choiLai = () => (van?.ngay ? vanNgay() : vanBatKy());
  const veDau = () => {
    docCu();
    setVan(undefined);
    setDien(undefined);
    setMo(undefined);
  };

  // Con vừa ngồi vào thì bàn đã đổi ngay, chỉ có số là đang chạy: bấm tiếp được luôn. Hết lượt thì phải đợi diễn xong.
  const khoa = !!dien && dien.ket.loai !== "ngoi";

  /** Mọi thay đổi của ván đi qua đây: làm, lưu, rồi vẽ lại. */
  const gui = useCallback<Gui>((h) => {
    if (!van || khoa) return false;
    const r = lam(van, h);
    if (r.loi) {
      nhan(r.loi);
      return false;
    }
    luuVan(r.van);
    setSoHoi((s) => ghiSo(s, van, r.van));
    if (h.t !== "xepKhach") setSoi(undefined);
    if (r.ket) {
      // Tan hội xảy ra ngay lúc lật: dựng lại hai lá vừa lật để người chơi thấy vì sao.
      const lat = r.ket.loai === "ngoi" || r.ket.loai === "chot" ? undefined : r.ket.lat;
      setDien({ ket: r.ket, i: 0, truoc: van, sau: r.van, lat });
      if (r.ket.loai === "ngoi") {
        setVan(r.van);
        trong(r.van.luot.thuTu.length);
      } else if (lat) lat.forEach((_, i) => trong(0, i * 0.14));
      return true;
    }
    setDien(undefined);
    if (["mua", "muaGoi", "banKhach", "nhanThuong", "sangNam"].includes(h.t)) keuTien();
    if (h.t === "vaoHoi") [0, 0.16, 0.32, 0.4, 0.48].forEach((t, i) => trong(i, t));
    if (h.t === "lat" || h.t === "quat") r.van.luot.mo.forEach((_, i) => trong(van.luot.thuTu.length, i * 0.14, 0.2));
    if (["ganHoa", "anCo", "themLa", "tienLa"].includes(h.t)) [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    setVan(r.van);
    return true;
  }, [van, khoa, nhan]);

  // Diễn từng bước cộng điểm.
  useEffect(() => {
    if (!dien) return;
    const { ket, i, sau } = dien;
    const b = ket.buoc[i];
    if (b) {
      if (b.loai === "hang" || b.loai === "cot") [0, 2, 4, 5, 7].forEach((n, j) => not(n + 5, j * 0.05));
      else if (b.loai === "tron") [0, 2, 4, 5, 7, 9, 10, 12].forEach((n, j) => not(n + 3, j * 0.08, 0.6));
      else not(Math.min(14, (ket.loai === "ngoi" ? sau.luot.thuTu.length : 4) + i));
      const lau = b.loai === "hang" || b.loai === "cot" ? NHIP.hang : b.loai === "tron" ? NHIP.tron : ket.loai === "ngoi" ? NHIP.buoc : NHIP.khach;
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), lau);
      return () => clearTimeout(t);
    }
    if (ket.loai === "ngoi") {
      const t = setTimeout(() => setDien(undefined), 300);
      return () => clearTimeout(t);
    }
    const tan = ket.loai === "tan";
    const t0 = setTimeout(() => {
      if (tan || sau.pha === "thua") keuThua();
      else if (sau.pha !== "choi") keuThang();
      else not(9, 0, 0.6);
      if (tan && !itChuyenDong()) navigator.vibrate?.([60, 40, 120]);
    }, tan ? 420 : 0);
    const t = setTimeout(() => {
      setVan(sau);
      setDien(undefined);
    }, ket.loai === "chot" ? NHIP.tong + (sau.pha === "choi" ? 350 : 900) : NHIP.tan);
    return () => {
      clearTimeout(t0);
      clearTimeout(t);
    };
  }, [dien]);

  const daTai = useTaiAnh(sanSang, [...anhCan(), ...(cu.thuong ? anhTrenBan(cu.thuong) : [])], anhSau());
  const [voNgay, setVoNgay] = useState(false);

  if (!sanSang) return <main className="giap" />;
  if (!van) return (
    <>
      <ManMo cu={cu} soHoi={soHoi} vanMoi={vanBatKy} vanNgay={() => (cu.ngay ? vao(cu.ngay) : vanNgay())} tiep={() => cu.thuong && vao(cu.thuong)} moSo={() => setMo("so")} moLuat={() => setMo("luat")} />
      {mo === "so" && <Bang ten="Sổ hội" dong={() => setMo(undefined)}><BangSo s={soHoi} /></Bang>}
      {mo === "luat" && <Bang ten="Cách chơi Giáp 3" dong={() => setMo(undefined)}><Luat /></Bang>}
    </>
  );
  if (daTai < 1 && !voNgay) return <DangBay phan={daTai} voNgay={() => setVoNgay(true)} />;

  return (
    <main className={`giap giap3 ban-lon pha-${van.pha}${dien?.ket.loai === "tan" && !dien.ket.buoc[dien.i] ? " dang-tan" : ""}`}>
      <Chieu van={van} dien={dien} khoa={khoa} soi={soi} setSoi={setSoi} gui={gui} />
      <div className="san" key={van.pha}>
        {van.pha === "hoi" && <VaoHoi van={van} gui={gui} />}
        {van.pha === "choi" && <SanHoi van={van} dien={dien} khoa={khoa} gui={gui} moiVao={soHoi.soVan === 0 && van.thang === 0} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi key={van.maKe} van={van} gui={gui} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} soHoi={soHoi} choiLai={choiLai} veDau={veDau} gui={gui} />}
      </div>
      <BangBen van={van} dien={dien} moBang={setMo} tieng={tieng} doiTieng={() => setTieng(!tieng)} />
      {mo === "luat" && <Bang ten="Cách chơi Giáp 3" dong={() => setMo(undefined)}><Luat /></Bang>}
      {mo === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
      {mo === "so" && <Bang ten="Sổ hội" dong={() => setMo(undefined)}><BangSo s={soHoi} /></Bang>}
      {mo === "boVan" && (
        <Bang ten="Ra ngoài?" dong={() => setMo(undefined)}>
          <p>Ván này được lưu lại, lúc nào vào chơi tiếp cũng được. Chơi ván mới thì ván này sẽ mất.</p>
          <div className="nut-hang"><button className="nut" onClick={() => setMo(undefined)}>Chơi tiếp</button><button className="nut" onClick={veDau}>Về màn đầu</button><button className="nut do" onClick={choiLai}>Bỏ, chơi ván mới</button></div>
        </Bang>
      )}
      <p className={`bao${bao ? " hien" : ""}`} role="status">{bao}</p>
    </main>
  );
}

// ---------- Mở đầu ----------

function DangBay({ phan, voNgay }: { phan: number; voNgay: () => void }) {
  const [lau, setLau] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLau(true), 8000);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className="giap dang-bay">
      <h2>Đang dựng rạp</h2>
      <div className="moc" role="progressbar" aria-label="Đang tải hình" aria-valuenow={Math.round(phan * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${phan})` }} /></div>
      {lau && <button className="nut" onClick={voNgay}>Mạng chậm, vào chơi luôn</button>}
    </main>
  );
}

const tenHoi = (v: Van) => `tháng ${TEN_THANG[v.thang]}${v.nam ? `, năm ${v.nam + 1}` : ""}`;

function ManMo({ cu, soHoi, vanMoi: moi, vanNgay, tiep, moSo, moLuat }: {
  cu: { thuong?: Van; ngay?: Van }; soHoi: So; vanMoi: () => void; vanNgay: () => void; tiep: () => void; moSo: () => void; moLuat: () => void;
}) {
  const dang = dangChoi(cu.thuong) ? cu.thuong : undefined;
  const ngay = soHoi.ngay?.ngay === homNay() ? soHoi.ngay.hoi : 0;
  return (
    <main className="giap giap3 mo-dau">
      <div className="mo-chu">
        <h1>Giáp</h1>
        <ChonBo dang={3} />
        <div className="nut-hang">
          {dang && <button className="nut do" onClick={tiep}>Chơi tiếp {tenHoi(dang)}</button>}
          <button className={`nut${dang ? "" : " do"}`} onClick={moi}>Ván mới</button>
          <button className="nut" onClick={vanNgay}>{dangChoi(cu.ngay) ? "Tiếp ván hôm nay" : "Ván hôm nay"}<small>{ngay ? `tốt nhất: ${ngay} hội` : "ai cũng cùng bài"}</small></button>
        </div>
        <div className="nut-hang">
          <button className="nut nhe" onClick={moLuat}>Cách chơi</button>
          <button className="nut nhe" onClick={moSo}>Sổ hội, {soHoi.gap.length}/{DS_KHACH.length} nhân vật</button>
        </div>
      </div>
      <div className="mo-tranh mo-hoi" aria-hidden="true">
        {CON_GIAP.map((_, i) => <Ghe key={i} so={i + 1} ngoi />)}
      </div>
    </main>
  );
}

// ---------- Bảng bên ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;

/** Lực, Khí đang hiện: theo bước đang diễn, hoặc số của lượt lúc nghỉ. */
function soDangHien(van: Van, dien?: Dien) {
  if (van.pha !== "choi") return { luc: 0, khi: 0, truoc: undefined };
  if (!dien) return { luc: van.luot.luc, khi: van.luot.khi, truoc: undefined };
  const { ket, i, truoc } = dien;
  const goc = { luc: truoc.luot.luc, khi: truoc.luot.khi };
  const nay = ket.buoc[Math.min(i, ket.buoc.length - 1)] ?? goc;
  return { luc: nay.luc, khi: nay.khi, truoc: ket.buoc[i] ? ket.buoc[i - 1] ?? goc : undefined };
}

function BangBen({ van, dien, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; moBang: (l: Mo) => void; tieng: boolean; doiTieng: () => void }) {
  const banMoi = useBanMoi();
  const choi = van.pha === "choi";
  const xong = !!dien && dien.ket.loai !== "ngoi" && dien.i >= dien.ket.buoc.length;
  const { luc, khi, truoc } = soDangHien(van, dien);
  const moc = mocThang(van);
  const diem = choi || van.pha === "tongKet" ? van.diem + (xong ? dien.ket.diem : 0) : 0;
  const luat = choi ? luatNay(van) : undefined;
  const buoc = dien?.ket.buoc[Math.min(dien.i, dien.ket.buoc.length - 1)];
  const co = (n: number) => (so(n).length > 5 ? "dai" : "");
  const soCon = choi ? van.luot.thuTu.length : 0;
  return (
    <aside className="ben">
      <div className={`o-man mua${Math.floor(van.thang / 3)}`}>
        <b>Tháng {TEN_THANG[Math.max(0, van.thang)]}</b>
        <span className="ba-man">
          {van.nam ? `Năm ${van.nam + 1}` : `Mùa ${TEN_MUA[Math.floor(Math.max(0, van.thang) / 3)]}`}
          <span className="cham-man" role="img" aria-label={`Hội ${(van.thang % 3) + 1} trong 3 của mùa`}>{[0, 1, 2].map((i) => <i key={i} className={i < van.thang % 3 ? "qua" : i === van.thang % 3 ? "nay" : ""} />)}</span>
        </span>
      </div>
      <div className="o-diem">
        <p><b><SoChay tu={xong ? van.diem : diem} den={diem} lau={NHIP.tong} /></b> <span>/ {so(moc)} điểm</span></p>
        <div className="moc" role="progressbar" aria-label="Điểm của hội" aria-valuenow={diem} aria-valuemin={0} aria-valuemax={moc}><i style={{ transform: `scaleX(${Math.min(1, diem / moc)})` }} /></div>
      </div>
      {luat && <div className="o-luat"><p><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}</p></div>}
      <div className="o-tinh" aria-live="polite">
        <h2>
          {xong ? <span className="diem-luot">{dien.ket.diem ? `= ${so(dien.ket.diem)}` : "Mất trắng"}</span> : soCon ? `${soCon} con trong hội` : "Lực × Khí"}
          {!xong && choi && <small>lượt {van.daLuot + 1} trên {van.daLuot + van.conLuot}</small>}
        </h2>
        <div className="phep">
          <span className={`o-luc ${co(luc)}`} key={`l${luc}`}><b><SoChay tu={truoc?.luc ?? luc} den={luc} lau={220} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${co(khi)}`} key={`k${khi}`}><b><SoChay tu={truoc?.khi ?? khi} den={khi} lau={220} /></b>Khí</span>
        </div>
        <p className={`o-bang${xong ? " xong" : ""}`}>{(xong || soCon > 0) && <>= <b><SoChay tu={xong ? 0 : luc * khi} den={xong ? dien.ket.diem : luc * khi} lau={NHIP.tong} /></b></>}</p>
      </div>
      <div className="o-so">
        <p><b>{choi ? van.conLuot : "–"}</b>lượt còn</p>
        <p><b>{choi ? buoc?.quat ?? soQuat(van) : "–"}</b>Quạt</p>
        <p className="o-loc"><b><HinhLoc />{dien?.ket.loai === "ngoi" ? buoc?.loc ?? van.loc : van.loc}</b><span>Lộc</span></p>
      </div>
      {banMoi && <button className="ban-moi" onClick={() => location.reload()}>Game có bản mới, bấm để tải lại</button>}
      <nav>
        <button onClick={() => moBang("bo")}>Bộ bài</button>
        <button onClick={() => moBang("luat")}>Cách chơi</button>
        <button onClick={() => moBang("so")}>Sổ hội</button>
        <button onClick={doiTieng} aria-pressed={tieng}>{tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
        <button onClick={() => moBang("boVan")}>Ra ngoài</button>
      </nav>
    </aside>
  );
}

// ---------- Vào hội của tháng ----------

/** Tháng Giêng là tháng Dần, tháng Hai là tháng Mão, cứ thế tới tháng Chạp là tháng Sửu. */
const conCuaThang = (thang: number) => ((thang + 2) % 12) + 1;

function VaoHoi({ van, gui }: { van: Van; gui: Gui }) {
  const h = HOI[van.thang];
  const luat = luatNay(van);
  const tranh = tranhCua(`hoi/${MA_THANG[van.thang]}`);
  const sapToi = Math.floor(van.thang / 3);
  return (
    <section className={`vao-hoi mua${sapToi}`}>
      <div className={`vh-tranh${tranh ? " day" : ""}`}><img src={tranh ? anh(tranh) : hinhCon(conCuaThang(van.thang))} alt="" /></div>
      <div className="vh-chu">
        <p className="vh-thang">Tháng {TEN_THANG[van.thang]}{van.nam > 0 && `, năm ${van.nam + 1}`}{luat && ", hội lớn"}</p>
        <h2>{h.ten}</h2>
        <p>{h.mota}</p>
        <p className="moc-man">Cần <b>{so(mocThang(van))}</b> điểm trong {SO.luot + (van.khach.some((k) => k.id === "thach-sanh") ? 1 : 0) - (luat === "voi" ? 1 : 0)} lượt</p>
        {luat
          ? <p className="vh-luat"><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}{van.gheGay.length > 0 && ` Lần này là ghế ${van.gheGay.map(tenChi).join(", ")}.`}</p>
          : <p className="vh-truoc">Hội lớn cuối mùa sẽ gặp <b>{LUAT[van.luat[sapToi]].ten}</b>: {LUAT[van.luat[sapToi]].mota}</p>}
        <button className="nut do to-nut" onClick={() => gui({ t: "vaoHoi" })}>Mở hội</button>
        <ol className="nam" aria-label={`Tháng ${van.thang + 1} trong 12`}>{TEN_THANG.map((t, i) => <li key={t} className={`${i < van.thang ? "qua" : i === van.thang ? "nay" : ""}${i % 3 === 2 ? " lon" : ""}`} />)}</ol>
      </div>
    </section>
  );
}
const MA_THANG = ["thang-gieng", "thang-hai", "thang-ba", "thang-tu", "thang-nam", "thang-sau", "thang-bay", "thang-tam", "thang-chin", "thang-muoi", "thang-mot", "thang-chap"];

// ---------- Sân hội: 12 ghế, xấp bài và hai lá đang lật ----------

function Ghe({ so: s, ngoi, muon, lop = "", chu, cap = 0, kieu }: { so: number; ngoi?: boolean; muon?: number; lop?: string; chu?: string; cap?: number; kieu?: CSSProperties }) {
  const con = muon ?? s;
  return (
    <span className={`ghe g-${NEN_HANG[hangCua(s)]}${ngoi ? " ngoi-roi" : ""} ${lop}`} style={{ ...kieu, "--nen": `url("${nenHang(s)}")` } as CSSProperties} role="img" aria-label={`Ghế ${tenChi(s)}${ngoi ? `, ${tenChi(con)} đang ngồi` : ", còn trống"}`}>
      <span className="ghe-mat"><img src={hinhCon(con)} alt="" draggable={false} /></span>
      <b>{tenChi(con)}{cap > 0 && <i>{cap + 1}</i>}</b>
      {chu && <Noi chu={chu} />}
    </span>
  );
}

const MUC = [[0.02, "An toàn"], [0.15, "Khá chắc"], [0.3, "Hơi liều"], [0.5, "Liều"], [1.01, "Quá liều"]] as const;

function SanHoi({ van, dien, khoa, gui, moiVao }: { van: Van; dien?: Dien; khoa: boolean; gui: Gui; moiVao: boolean }) {
  const l = van.luot;
  const buoc = dien?.ket.buoc[dien.i];
  const xong = khoa && !buoc;
  const tan = dien && (dien.ket.loai === "tan" || dien.ket.loai === "cuoi") ? dien : undefined;
  const mo = tan?.lat ?? l.mo;
  const laMo = mo.map((id) => laTheoId(van, id));
  const ngoiDuoc = laMo.map((x) => gheCho(van, x));
  const ketTrung = mo.length > 0 && ngoiDuoc.every((g) => g === undefined);
  const p = nguyCo(van);
  const muc = MUC.findIndex(([m]) => p <= m);
  const day = dayGhe(van);
  const diem = l.luc * l.khi;
  const thieu = mocThang(van) - van.diem;
  const du = l.thuTu.length > 0 && diem >= thieu;
  const quat = dungDuocQuat(van);
  const thay = laThayTruoc(van);
  const con = (g: number) => HANG_GHE[hangCua(g)].filter((x) => l.ghe[x] !== undefined).length;
  const kin = (g?: number) => g !== undefined && con(g) === 3;
  const seKin = ngoiDuoc.filter((g): g is number => kin(g));
  const lat = () => gui({ t: "lat" });
  const chot = () => gui({ t: "chot" });

  // Bàn phím: Cách để lật, 1 2 3 để chọn lá, Q để quạt, Enter để chốt.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.repeat || document.querySelector("dialog[open]") || (e.target as Element).closest?.("button, a") && (e.key === " " || e.key === "Enter")) return;
      const i = Number(e.key) - 1;
      if (e.key === " ") { e.preventDefault(); lat(); }
      else if (e.key === "Enter") chot();
      else if (e.key.toLowerCase() === "q") gui({ t: "quat" });
      else if (l.mo[i] !== undefined) gui({ t: "ngoi", la: l.mo[i] });
    };
    document.addEventListener("keydown", phim);
    return () => document.removeEventListener("keydown", phim);
  });

  const loiNhac = (): ReactNode => {
    if (mo.length) {
      if (ketTrung) return tan ? "" : <>Toàn con đã có ghế. <b>Phất Quạt</b> để lật lại.</>;
      if (seKin.length) return <>Có con giúp <b>ngồi kín hàng</b>, Khí được nhân.</>;
      return moiVao && l.thuTu.length < 3 ? "Chọn 1 con cho ngồi vào ghế. Con kia quay về xấp." : "Chọn 1 con.";
    }
    if (day) return <>Hết ghế trống. <b>Chốt</b> thôi!</>;
    if (du) return <>Đã đủ điểm qua hội. {diem + van.diem < mocThang(van) * SO.gapHoiTo ? <>Gấp đôi mốc được thêm {SO.thuongHoiTo} Lộc.</> : ""}</>;
    if (!l.thuTu.length) return moiVao ? "Bấm xấp bài để gọi con đầu tiên vào hội." : "Gọi con đầu tiên.";
    return moiVao && l.thuTu.length < 5 ? "Gọi tiếp để thêm điểm, hoặc Chốt để giữ điểm." : null;
  };

  const vua = van.vuaRoi;
  return (
    <section className="san-hoi">
      <div className="ban-ghe">
        {HANG_GHE.flat().map((g) => {
          const id = l.ghe[g];
          const la = id === undefined ? undefined : laTheoId(van, id);
          const nay = !!buoc?.ghe?.includes(g);
          const moi = dien?.ket.loai === "ngoi" && l.thuTu.at(-1) === g;
          const lop = [
            van.gheGay.includes(g) && "gay", ngoiDuoc.includes(g) && "moi", seKin.some((x) => hangCua(x) === hangCua(g)) && "sap-kin",
            moi && "vua-ngoi", nay && (buoc!.loai === "la" ? "nay" : "an-mung"), la && con(g) === 4 && "kin",
          ].filter(Boolean).join(" ");
          return <Ghe key={g} so={g} ngoi={!!la} muon={la?.so} lop={lop} cap={la && luatNay(van) !== "co" ? van.cap[la.so] : 0} chu={nay && buoc!.loai === "la" ? buoc!.chu : undefined} kieu={{ "--tt": l.thuTu.indexOf(g) } as CSSProperties} />;
        })}
        {buoc && buoc.loai !== "la" && buoc.loai !== "khach" && <p className={`hoan-ho ${buoc.loai}`} key={dien!.i}>{buoc.loai === "hang" ? "Kinh! Kín hàng" : buoc.loai === "cot" ? "Kín cột" : buoc.loai === "tron" ? "Trọn mười hai con giáp!" : LUAT[luatNay(van)!].ten} <b>{buoc.chu}</b></p>}
        {xong && dien!.ket.loai === "tan" && <p className="hoan-ho tan">Tan hội! <b>{dien!.ket.diem ? `Tuất giữ được ${so(dien!.ket.diem)} điểm` : "Mất điểm lượt này"}</b></p>}
        {xong && dien!.ket.loai === "cuoi" && <p className="hoan-ho cot">Chú Cuội chối: chưa tan! <b>{so(dien!.ket.diem)} điểm</b></p>}
      </div>

      <div className={`ben-lat${mo.length ? " dang-lat" : ""}`}>
        {mo.length ? (
          <div className={`la-lat n${mo.length}${tan ? " toi" : ""}`}>
            {laMo.map((x, i) => (
              <LaHoi
                key={`${x.id}.${soQuat(van)}`} so={x.so} la={x} cap={van.cap[x.so]} ran={10 + van.ran} kieu={{ "--i": i } as CSSProperties}
                lop={ngoiDuoc[i] === undefined ? "trung" : kin(ngoiDuoc[i]) ? "kin" : ""} nhan={ngoiDuoc[i] === undefined ? "Trùng" : kin(ngoiDuoc[i]) ? "Kín hàng" : ngoiDuoc[i] !== x.so ? `Ghế ${tenChi(ngoiDuoc[i]!)}` : undefined}
                bam={tan ? undefined : () => gui({ t: "ngoi", la: x.id })} tat={ngoiDuoc[i] === undefined}
              />
            ))}
          </div>
        ) : (
          <div className="cho-lat">
            <button type="button" className="xap" onClick={lat} disabled={khoa || day} aria-label={`Lật ${l.phi ? 3 : 2} lá`}>
              <img src={anh("khung/mat-sau.webp")} alt="" draggable={false} />
              <span>Lật {l.phi ? 3 : 2} lá</span>
            </button>
            <div className="can-nhac">
              {l.thuTu.length === 0 && vua ? (
                <div className={`vua-roi${vua.seTan ? " may" : ""}`}>
                  <p>{vua.loai === "tan" ? <>Lượt trước <b>tan hội</b>{vua.diem ? `, giữ được ${so(vua.diem)} điểm.` : ", mất trắng."}</> : <>Lượt trước được <b>{so(vua.diem)}</b> điểm.</>}</p>
                  {vua.keTiep.length > 0 && (
                    <p className="ke-tiep"><span>{vua.keTiep.map((id) => <img key={id} src={hinhCon(laTheoId(van, id).so)} alt={tenChi(laTheoId(van, id).so)} />)}</span>{vua.seTan ? <b>Lật nữa là tan. Chốt đúng lúc!</b> : <span>Nếu lật nữa thì vẫn chưa tan.</span>}</p>
                  )}
                </div>
              ) : !day && (
                <div className={`nguy muc${muc}`}>
                  <p><span>Nguy cơ trùng hết</span><b>{Math.round(p * 100)}%</b></p>
                  <div className="nguy-thanh"><i style={{ transform: `scaleX(${Math.max(0.02, p)})` }} /></div>
                  <p className="nguy-chu">{MUC[Math.max(0, muc)][1]}{p > 0.02 && (quat ? `, còn ${soQuat(van)} Quạt đỡ` : ", không còn Quạt đỡ")}</p>
                </div>
              )}
              {thay && <p className="thay-truoc"><img src={hinhCon(thay.so)} alt="" /><span>Tiên Tri thấy: <b>{tenChi(thay.so)}</b></span></p>}
            </div>
          </div>
        )}
        <p className="loi-nhac" role="status">{loiNhac()}</p>
      </div>

      <div className="nut-choi">
        <button className={`nut chot${du ? " du" : ""}`} disabled={khoa || mo.length > 0 || !l.thuTu.length} onClick={chot}>Chốt<small>{l.thuTu.length ? du ? "qua hội!" : `giữ ${so(diem)} điểm` : "giữ điểm"}</small></button>
        <button className={`nut quat${ketTrung && !tan ? " goi" : ""}`} disabled={khoa || !mo.length || !quat} onClick={() => gui({ t: "quat" })}><HinhQuat />Quạt<small>{luatNay(van) === "gio" ? "bị khóa" : `còn ${soQuat(van)}`}</small></button>
        <button className="nut do lat" disabled={khoa || mo.length > 0 || day} onClick={lat}>{l.thuTu.length ? "Gọi tiếp" : "Gọi"}<small>{mo.length ? "chọn 1 con đã" : `lật ${l.phi ? 3 : 2} lá`}</small></button>
      </div>
    </section>
  );
}

// ---------- Chiếu: 5 nhân vật dân gian ----------

type Keo = { ma: number; tu: number; den: number; dx: number; dy: number; buoc: number };

function Chieu({ van, dien, khoa, soi, setSoi, gui }: { van: Van; dien?: Dien; khoa: boolean; soi?: number; setSoi: (s?: number) => void; gui: Gui }) {
  const buoc = dien?.ket.buoc[dien.i];
  const [keo, setKeo] = useState<Keo>();
  const cam = useRef<{ ma: number; i: number; x: number; y: number; buoc: number }>(undefined);
  const vuaKeo = useRef(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (soi === undefined) return;
    const bam = (e: Event) => void (!ref.current?.contains(e.target as Element) && setSoi(undefined));
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setSoi(undefined);
    document.addEventListener("pointerdown", bam);
    document.addEventListener("keydown", phim);
    return () => {
      document.removeEventListener("pointerdown", bam);
      document.removeEventListener("keydown", phim);
    };
  }, [soi, setSoi]);

  const nhac = (e: PointerEvent<HTMLButtonElement>, ma: number, i: number) => {
    vuaKeo.current = false;
    if (khoa || e.button !== 0) return;
    const o = e.currentTarget.closest(".khach")!.children;
    cam.current = { ma, i, x: e.clientX, y: e.clientY, buoc: (o[1] as HTMLElement).offsetLeft - (o[0] as HTMLElement).offsetLeft };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dua = (e: PointerEvent) => {
    const c = cam.current;
    if (!c) return;
    const dx = e.clientX - c.x;
    const dy = e.clientY - c.y;
    if (!keo && Math.hypot(dx, dy) < 7) return;
    vuaKeo.current = true;
    setSoi(undefined);
    setKeo({ ma: c.ma, tu: c.i, buoc: c.buoc, dx, dy, den: Math.max(0, Math.min(van.khach.length - 1, Math.round(c.i + dx / c.buoc))) });
  };
  const xepLai = (tu: number, den: number) => {
    if (den === tu || den < 0 || den >= van.khach.length) return;
    const ma = van.khach.map((k) => k.ma);
    ma.splice(den, 0, ...ma.splice(tu, 1));
    gui({ t: "xepKhach", ma });
  };
  const huy = () => {
    cam.current = undefined;
    setKeo(undefined);
  };
  const tha = () => {
    if (keo) xepLai(keo.tu, keo.den);
    huy();
  };
  const lech = (i: number): CSSProperties | undefined => {
    if (!keo) return;
    if (i === keo.tu) return { transform: `translate(${keo.dx}px, ${keo.dy}px) rotate(3deg)`, transition: "none", zIndex: 9 };
    const d = i > keo.tu && i <= keo.den ? -1 : i < keo.tu && i >= keo.den ? 1 : 0;
    return { transform: `translateX(${d * keo.buoc}px)` };
  };
  const bat = (ma: number) => {
    if (vuaKeo.current) return void (vuaKeo.current = false);
    if (!khoa) setSoi(soi === ma ? undefined : ma);
  };

  return (
    <section className="chieu" ref={ref} aria-label="Chiếu">
      <div className={`khach${keo ? " keo" : ""}`}>
        {van.khach.map((k, i) => {
          const nay = buoc?.loai === "khach" && buoc.ma === k.ma;
          const tich = k.tich ? ` Đang cho ${k.tich} ${k.id === "mai-an-tiem" ? "Lực" : "Khí"}.` : "";
          return (
            <span className="cho-la" key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay ? " nay" : ""}${i === 0 && van.pha === "choi" && luatNay(van) === "im" ? " ngu" : ""}`} aria-label={`${tenKhach(k.id)}. ${KHACH[k.id].mota}`} aria-expanded={soi === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bat(k.ma)}
                onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && xepLai(i, i + (e.key === "ArrowLeft" ? -1 : 1))}
              ><TheChucNang id={k.id} tich={k.tich} /></button>
              {nay && <Noi chu={buoc.chu} />}
              {soi === k.ma && !keo && (
                <div className="bong">
                  <h3>{tenKhach(k.id)}</h3>
                  <p><ToMau chu={KHACH[k.id].mota + tich} /></p>
                  <button className="nut" onClick={() => gui({ t: "banKhach", ma: k.ma })}>Bán lấy {giaBanLai(k.gia)} Lộc</button>
                </div>
              )}
            </span>
          );
        })}
        {Array.from({ length: SO.choChieu - van.khach.length }, (_, i) => <span key={`t${i}`} className="o-trong" />)}
        <span className="nhan-o">Chiếu {van.khach.length}/{SO.choChieu}</span>
      </div>
    </section>
  );
}

// ---------- Tổng kết, chợ, gói ----------

const dongThuong = (van: Van): [string, number][] => {
  const k = van.ketHoi!;
  return [["Thưởng qua hội", k.thuong], ["Hội to, gấp đôi mốc", k.to], [`Còn dư ${k.du} lượt`, k.du], [`Tiền lãi, cứ ${SO.laiMoi} Lộc để dành được 1`, k.lai], [tenKhach("co-tam"), k.tam]];
};

function TongKet({ van, gui }: { van: Van; gui: Gui }) {
  const dong = dongThuong(van);
  return (
    <section className="tong-ket">
      <h2>{van.ketHoi!.to ? "Hội to!" : "Hội vui!"} Qua tháng {TEN_THANG[van.thang]}</h2>
      <p>{van.ketHoi!.cocCuu ? `${tenKhach("coc-kien-troi")} đã cứu hội này rồi rời chiếu.` : <>Được <b>{so(van.diem)}</b> trên mốc {so(mocThang(van))} điểm.</>}</p>
      <dl>{dong.filter(([, n], i) => n > 0 || i === 0).map(([t, n]) => <div key={t}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {dong.reduce((s, [, n]) => s + n, 0)} Lộc, đi chợ</button>
    </section>
  );
}

function HangBan({ hinh, ten, mota, gia, goc, ban, loi, mua }: { hinh: ReactNode; ten: string; mota: ReactNode; gia: number; goc: number; ban?: boolean; loi?: string; mua: () => void }) {
  return (
    <article className={`hang${ban ? " da-ban" : ""}`}>
      {hinh}
      <div>
        <h3>{ten}</h3>
        <p>{mota}</p>
        <button className="nut" disabled={ban || loi === "Không đủ Lộc"} onClick={mua}>{ban ? "Đã mua" : <>Mua {gia} Lộc{gia < goc && <s>{goc}</s>}</>}</button>
      </div>
    </article>
  );
}

const HinhCo = ({ so: s }: { so: number }) => <span className="hinh-co" style={{ backgroundImage: `url("${nenHang(s)}")` }}><img src={hinhCon(s)} alt="" /></span>;
const moTaCo = (van: Van, s: number) => <>Lên cấp {van.cap[s] + 2}: mỗi lần {tenChi(s)} ngồi vào có thêm <ToMau chu={`+${SO.capLuc} Lực, +${SO.capKhi} Khí`} />.</>;

function Cho({ van, gui }: { van: Van; gui: Gui }) {
  const c = van.cho!;
  const doi = giaDoiHang(van);
  const toi = (van.thang + 1) % 12;
  return (
    <section className="cho">
      <div className="cho-dau">
        <h2>Chợ phiên</h2>
        <button className="nut" disabled={van.loc < doi} onClick={() => gui({ t: "doiHang" })}>Đổi hàng, {doi} Lộc</button>
        <button className="nut do" onClick={() => gui({ t: "roiCho" })}>Sang tháng {TEN_THANG[toi]}</button>
      </div>
      <div className="quay">
        {c.mon.map((m) => (
          <HangBan
            key={m.ma} hinh={m.loai === "khach" ? <TheChucNang id={m.id} /> : <HinhCo so={m.so} />} ten={m.loai === "khach" ? tenKhach(m.id) : `Cỗ cho ${tenChi(m.so)}`}
            mota={m.loai === "khach" ? <ToMau chu={KHACH[m.id].mota} /> : m.ban ? `Đã lên cấp ${van.cap[m.so] + 1}.` : moTaCo(van, m.so)}
            gia={giaThat(van, m.gia)} goc={m.gia} ban={m.ban} loi={viSaoKhong(van, { t: "mua", ma: m.ma })} mua={() => gui({ t: "mua", ma: m.ma })}
          />
        ))}
        {c.goi.map((g) => <HangBan key={g.ma} hinh={<HinhGoi3 id={g.id} />} ten={GOI[g.id].ten} mota={GOI[g.id].mota} gia={giaThat(van, g.gia)} goc={g.gia} ban={g.ban} loi={viSaoKhong(van, { t: "muaGoi", ma: g.ma })} mua={() => gui({ t: "muaGoi", ma: g.ma })} />)}
      </div>
    </section>
  );
}

function MoGoi({ van, gui }: { van: Van; gui: Gui }) {
  const g = van.goi!;
  const [hoa, setHoa] = useState<Hoa3>();
  const [la, setLa] = useState<number>();
  const boQua = <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy gì</button>;
  if (g.la.length) {
    const l = la === undefined ? undefined : laTheoId(van, la);
    const tien = g.id === "goi-tien";
    return (
      <section className="mo-goi gan-hoa">
        <h2>{tien ? "Chọn 1 lá để tiễn khỏi bộ" : hoa ? "Chọn 1 lá để gắn" : "Chọn 1 bông hoa"}</h2>
        {!tien && (
          <div className="ba-hoa">
            {g.hoa.map((h) => (
              <button key={h} type="button" className="o-hoa" aria-pressed={h === hoa} onClick={() => { setHoa(h); keuChon(); }}>
                <TheHoa id={h} /><span><b>{HOA_1[h].ten}</b><ToMau chu={HOA[h].mota} /></span>
              </button>
            ))}
          </div>
        )}
        <div className="tam-la">
          {g.la.map((id) => {
            const x = laTheoId(van, id);
            return <LaHoi key={id} so={x.so} la={x} chon={id === la} lop={id === la ? "chon" : ""} nhan={tien ? `${van.bo.filter((y) => y.so === x.so).length} lá` : undefined} bam={() => { setLa(id); keuChon(); }} />;
          })}
        </div>
        <div className="nut-hang">
          {boQua}
          {tien
            ? <button className="nut do" disabled={!l} onClick={() => l && gui({ t: "tienLa", la: l.id })}>{l ? `Tiễn 1 lá ${tenChi(l.so)}` : "Tiễn"}</button>
            : <button className="nut do" disabled={!hoa || !l} onClick={() => hoa && l && gui({ t: "ganHoa", hoa, la: l.id })}>{hoa && l ? `Gắn ${HOA_1[hoa].ten} lên ${tenChi(l.so)}` : "Gắn hoa"}</button>}
        </div>
        {!tien && hoa && l?.hoa && <p className="thay-hoa">Sẽ thay {HOA_1[l.hoa].ten} đang có.</p>}
      </section>
    );
  }
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.co.map((s) => <article key={s} className="hang mo"><HinhCo so={s} /><div><h3>{tenChi(s)}</h3><p>{moTaCo(van, s)}</p><button className="nut do" onClick={() => gui({ t: "anCo", so: s })}>Đãi {tenChi(s)}</button></div></article>)}
        {g.laMoi.map((l) => (
          <article key={l.id} className="hang mo"><LaHoi so={l.so} la={l} /><div><h3>{tenChi(l.so)}</h3><p><ToMau chu={CON[l.so].tai} /></p>{l.hoa && <p><b>{HOA_1[l.hoa].ten}.</b> <ToMau chu={HOA[l.hoa].mota} /></p>}<button className="nut do" onClick={() => gui({ t: "themLa", la: l.id })}>Thêm vào bộ</button></div></article>
        ))}
      </div>
      {boQua}
    </section>
  );
}

function KetVan({ van, soHoi, choiLai, veDau, gui }: { van: Van; soHoi: So; choiLai: () => void; veDau: () => void; gui: Gui }) {
  const thang = van.pha === "thang";
  const t = van.thongKe;
  const moc = mocThang(van);
  const phan = Math.floor((van.diem / moc) * 100);
  const kyLuc = t.luotCao > 0 && t.luotCao >= soHoi.luotCao;
  return (
    <section className={`ket-van${thang ? " thang" : ""}`}>
      <div className="con-gac"><img src={hinhCon(thang ? 5 : conCuaThang(van.thang))} alt="" /></div>
      <div>
        <h2>{thang ? "Trọn một năm hội!" : `Dừng ở ${HOI[van.thang].ten}`}</h2>
        <p>{thang ? "Mười hai con giáp đã cùng bạn đón Giao Thừa." : phan >= 75 ? `Suýt nữa! Chỉ thiếu ${so(moc - van.diem)} điểm.` : `Được ${so(van.diem)} trên ${so(moc)} điểm.`}</p>
        <dl>
          <div><dt>Số hội đã qua</dt><dd>{t.soHoi}</dd></div>
          <div><dt>Lượt cao điểm nhất{kyLuc && ", kỷ lục mới"}</dt><dd>{so(t.luotCao)}</dd></div>
          <div><dt>Đông nhất</dt><dd>{t.dongNhat} con</dd></div>
        </dl>
        <div className="nut-hang">
          {thang && <button className="nut do" onClick={() => gui({ t: "sangNam" })}>Chơi tiếp sang năm {van.nam + 2}</button>}
          <button className={`nut${thang ? "" : " do"}`} onClick={choiLai}>{van.ngay ? "Thử lại ván hôm nay" : "Chơi ván mới"}</button>
          <button className="nut" onClick={veDau}>Về màn đầu</button>
        </div>
      </div>
    </section>
  );
}

// ---------- Các bảng tra cứu ----------

function Bang({ ten, children, dong }: { ten: string; children: ReactNode; dong: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="giap-bang bang-noi giap3" aria-label={ten} onCancel={(e) => { e.preventDefault(); dong(); }} onClick={(e) => e.target === ref.current && dong()}>
      <div className="trong">
        <header><h2>{ten}</h2><button className="nut nhe" onClick={dong}>Đóng</button></header>
        <div className="than">{children}</div>
      </div>
    </dialog>
  );
}

function BangBo({ van }: { van: Van }) {
  const daNgoi = new Set(van.pha === "choi" ? Object.values(van.luot.ghe) : []);
  return (
    <>
      <p>Số lá mỗi con quyết định dễ trùng hay không. Con có nhiều lá thì dễ gặp, mà cũng dễ trùng.</p>
      <ul className="bang-bo">
        {CON_GIAP.map((_, i) => {
          const s = i + 1;
          const ds = van.bo.filter((l) => l.so === s);
          return (
            <li key={s}>
              <LaHoi so={s} cap={van.cap[s]} ran={10 + van.ran} />
              <p><b>{ds.length} lá</b>{ds.some((l) => daNgoi.has(l.id)) && ", 1 đang ngồi"}</p>
              {ds.filter((l) => l.hoa || l.cong).map((l) => <p key={l.id} className="phu" title={moTaLa(l, 0)}>{l.hoa && HOA_1[l.hoa].ten}{l.cong > 0 && ` +${l.cong} Lực`}</p>)}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function BangSo({ s }: { s: So }) {
  return (
    <>
      <dl className="ky-luc">
        <div><dt>Số ván đã chơi</dt><dd>{s.soVan}</dd></div>
        <div><dt>Số lần đón Giao Thừa</dt><dd>{s.thang}</dd></div>
        <div><dt>Nhiều hội nhất trong một ván</dt><dd>{s.xaNhat}</dd></div>
        <div><dt>Lượt cao điểm nhất</dt><dd>{so(s.luotCao)}</dd></div>
        <div><dt>Đông nhất trong một lượt</dt><dd>{s.dongNhat} con</dd></div>
      </dl>
      <h3>Nhân vật đã mời, {s.gap.length} trên {DS_KHACH.length}</h3>
      <div className="luoi so-khach">
        {DS_KHACH.map((id) => (
          <div key={id} className={s.gap.includes(id) ? "" : "chua"}>
            <TheChucNang id={id} />
            <p>{s.gap.includes(id) ? <ToMau chu={KHACH[id].mota} /> : "Chưa mời lần nào."}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Luat() {
  return (
    <div className="luat">
      <p>Làng mở hội, mời đủ mười hai con giáp. Mỗi con có <b>đúng một ghế</b>.</p>
      <ol>
        <li><b>Gọi:</b> lật 2 lá, chọn 1 con cho ngồi vào ghế. Con nào vào cũng cho điểm và trổ tài ghi ngay trên lá.</li>
        <li><b>Chốt:</b> dừng lúc nào cũng được để giữ điểm của lượt. <b>Điểm = Lực × Khí.</b></li>
        <li><b>Tan hội:</b> lật ra toàn con đã có ghế thì mất điểm của lượt đó. Còn Quạt thì phất một cái để lật lại.</li>
      </ol>
      <p>Đủ điểm trong {SO.luot} lượt là qua hội. Một ván có 12 hội từ tháng Giêng tới Giao Thừa.</p>
      <h3>Kín hàng</h3>
      <p>Ngồi kín 4 ghế cùng hàng thì Khí nhân {SO.nhanHang}, giống như kêu “Kinh!” trong lô tô. Đủ cả 12 con thì nhân thêm {SO.nhanTron} lần nữa.</p>
      <h3>Tài của mười hai con</h3>
      <ul className="tai-con">
        {CON_GIAP.map((c, i) => <li key={c.chi}><span className="hinh-co" style={{ backgroundImage: `url("${nenHang(i + 1)}")` }}><img src={hinhCon(i + 1)} alt="" /></span><p><b>{c.chi}, {CON[i + 1].biet.toLowerCase()}.</b> <ToMau chu={CON[i + 1].tai} /></p></li>)}
      </ul>
      <h3>Đi chợ</h3>
      <p>Nhân vật dân gian ngồi lên chiếu, tối đa {SO.choChieu}, giúp suốt ván. Cỗ làm một con lên cấp. Hoa gắn lên lá để lá mạnh hơn. Tiễn bớt lá thì ít bị trùng.</p>
      <p>Tháng Ba, Sáu, Chín và Chạp là hội lớn, có thêm một trở ngại báo trước từ đầu mùa.</p>
      <p className="phu">Chơi bằng bàn phím: phím Cách để gọi, 1 và 2 để chọn lá, Q để quạt, Enter để chốt.</p>
    </div>
  );
}
