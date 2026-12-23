"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CON_GIAP, HOA as HOA_1, tenChi } from "../../../lib/giap/du-lieu.ts";
import { HOI, TEN_MUA, TEN_THANG } from "../../../lib/giap3/du-lieu.ts";
import { CHON_TOI_DA, DS_KIEU, DS_MAU, GHE, GOI, HOA, KIEU, LUAT, SO, TEN_MAU, cotCua, hangCua, type Hoa5, type Kieu, type Mau } from "../../../lib/giap5/du-lieu.ts";
import { DS_KHACH, KHACH } from "../../../lib/giap5/khach.ts";
import {
  capCua, gheHong, giaBanLai, giaDoiHang, laTheoId, lam, luatNay, mocThang, soDat, soKieu, vanMoi, viSaoKhong,
  type Buoc, type HangAn, type HanhDong, type Ket, type La, type Van,
} from "../../../lib/giap5/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not, trong } from "../am-thanh.ts";
import { useBanMoi } from "../ban-moi.ts";
import { ChonBo } from "../chon-bo.tsx";
import { HinhGoi3, HinhQuat, hinhCon, nen, nenMau } from "../giap-3/la-hoi.tsx";
import { hatNgay, homNay } from "../giap-3/so-hoi.ts";
import { ToMau } from "../giap-4/the.tsx";
import { HinhLoc } from "../hinh.tsx";
import { tranhCua } from "../kho-tranh.ts";
import { useSoChay } from "../nhip.ts";
import { useTaiAnh } from "../tai-anh.ts";
import { Noi, TheHoa, anh, datTranh, type KhoTranh } from "../the-bai.tsx";
import { MatLa, TheKhach5, anhKhach, moTaLa, tenLa } from "./la.tsx";
import { SO_TRONG, daMo, ghiSo, type So } from "./so-hoi.ts";

const KHOA = "giap5-van";
const KHOA_NGAY = "giap5-van-ngay";
const KHOA_CAI = "giap5-cai-dat";
const KHOA_SO = "giap5-so";
/** Nhịp diễn một lần ăn, tính bằng mili giây. Con đầu cộng chậm cho kịp nhìn, các con sau nhanh dần. */
const NHIP = { hang: 720, con: 300, heSo: 0.93, nhanhNhat: 95, khach: 460, khachNhanh: 230, tong: 950, nhanh: 0.2 };

const VIET_SO = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const so = (n: number) => (n >= 1e9 ? `${VIET_SO.format(n / 1e9)} tỷ` : n >= 1e7 ? `${VIET_SO.format(n / 1e6)} triệu` : VIET_SO.format(n));

/** `van` là bàn trước khi đặt, `sau` là ván thật sau khi ăn điểm. */
type Dien = { ket: Ket; i: number; sau: Van };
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
  ...GHE.map(hinhCon), ...DS_MAU.map(nenMau),
  ...["mat-sau", "thuong", "quy", "hiem", "thai-cuc", "hoa-sac"].map((k) => anh(`khung/${k}.webp`)),
];
const anhTrenBan = (v: Van) => [...v.khach, ...(v.cho?.mon ?? [])].flatMap((k) => ("kieu" in k ? [] : anhKhach(k.id)));
const MA_THANG = ["thang-gieng", "thang-hai", "thang-ba", "thang-tu", "thang-nam", "thang-sau", "thang-bay", "thang-tam", "thang-chin", "thang-muoi", "thang-mot", "thang-chap"];
const anhSau = () => [...new Set([...DS_KHACH.flatMap(anhKhach), ...MA_THANG.flatMap((t) => { const x = tranhCua(`hoi/${t}`); return x ? [anh(x)] : []; })])];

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
  const nhanh = useRef(false);

  const docCu = useCallback(() => {
    const thuong = doc<Van>(KHOA);
    const ngay = doc<Van>(KHOA_NGAY);
    setCu({ thuong: thuong?.phienBan === 5 ? thuong : undefined, ngay: ngay?.phienBan === 5 && ngay.ngay === homNay() ? ngay : undefined });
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
    denBao.current = setTimeout(() => setBao(undefined), 2600);
  }, []);

  const vao = (v: Van) => {
    luuVan(v);
    setVan(v);
    setDien(undefined);
    setMo(undefined);
    setSoi(undefined);
  };
  const vanBatKy = () => vao(vanMoi((Math.random() * 2 ** 31) | 0, daMo(soHoi)));
  // Ván hôm nay ai cũng cùng bài, nên có đủ mọi nhân vật.
  const vanNgay = () => vao(vanMoi(hatNgay(homNay()), DS_KHACH, homNay()));
  const choiLai = () => (van?.ngay ? vanNgay() : vanBatKy());
  const veDau = () => {
    docCu();
    setVan(undefined);
    setDien(undefined);
    setMo(undefined);
  };

  const khoa = !!dien;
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
    if (h.t === "dat") trong(r.ket!.hang.length ? 6 : 1);
    if (r.ket?.hang.length) {
      nhanh.current = false;
      setDien({ ket: r.ket, i: 0, sau: r.van });
      return true;
    }
    if (["mua", "muaGoi", "banKhach", "nhanThuong", "sangNam"].includes(h.t)) keuTien();
    if (h.t === "vaoHoi") [0, 0.16, 0.32, 0.4, 0.48].forEach((t, i) => trong(i, t));
    if (h.t === "quat") [2, 4, 6].forEach((b, i) => not(b, i * 0.05));
    if (["lamLa", "anCo"].includes(h.t)) [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    if (h.t === "dat" && r.van.pha === "thua") keuThua();
    setVan(r.van);
    return true;
  }, [van, khoa, nhan]);

  // Diễn từng bước cộng điểm: hàng, từng con, rồi từng nhân vật.
  useEffect(() => {
    if (!dien) return;
    const { ket, i, sau } = dien;
    const heSo = nhanh.current ? NHIP.nhanh : 1;
    const b = ket.buoc[i];
    if (b) {
      if (b.loai === "hang") [0, 2, 4, 7].forEach((n, j) => not(n + 5, j * 0.05));
      else not(Math.min(19, 4 + i));
      const giam = NHIP.heSo ** i;
      const lau = b.loai === "hang" ? NHIP.hang : b.loai === "khach" && !b.ghe ? Math.max(NHIP.khachNhanh, NHIP.khach * giam ** 0.5) : Math.max(NHIP.nhanhNhat, NHIP.con * giam);
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), lau * heSo);
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    else if (sau.pha !== "choi") keuThang();
    else [7, 9, 12].forEach((n, j) => not(n, j * 0.06, 0.6));
    if (ket.phao) for (let j = 0; j < 9; j++) trong(9 + (j % 3) * 4, 0.1 + j * 0.09, 0.22);
    const t = setTimeout(() => {
      setVan(sau);
      setDien(undefined);
    }, NHIP.tong * (nhanh.current ? 0.6 : 1) + (sau.pha === "choi" ? 0 : 500) + (ket.phao ? 700 : 0));
    return () => clearTimeout(t);
  }, [dien]);

  const daTai = useTaiAnh(sanSang, [...anhCan(), ...(cu.thuong ? anhTrenBan(cu.thuong) : [])], anhSau());
  const [voNgay, setVoNgay] = useState(false);

  const bangLuat = mo === "luat" && <Bang ten="Cách chơi Giáp 5" dong={() => setMo(undefined)}><Luat /></Bang>;
  const bangSo = mo === "so" && <Bang ten="Sổ hội" dong={() => setMo(undefined)}><BangSo s={soHoi} /></Bang>;
  if (!sanSang) return <main className="giap" />;
  if (!van) return (
    <>
      <ManMo cu={cu} soHoi={soHoi} vanMoi={vanBatKy} vanNgay={() => (cu.ngay ? vao(cu.ngay) : vanNgay())} tiep={() => cu.thuong && vao(cu.thuong)} moBang={setMo} />
      {bangLuat}{bangSo}
    </>
  );
  if (daTai < 1 && !voNgay) return <DangBay phan={daTai} voNgay={() => setVoNgay(true)} />;

  const xong = !!dien && dien.i >= dien.ket.buoc.length;
  return (
    <main className={`giap giap5 ban-lon pha-${van.pha}`} onPointerDown={() => void (khoa && (nhanh.current = true))}>
      <Chieu van={van} dien={dien} khoa={khoa} soi={soi} setSoi={setSoi} gui={gui} />
      <div className="san" key={van.pha}>
        {van.pha === "hoi" && <VaoHoi van={van} gui={gui} moiVao={soHoi.soVan === 0 && van.thang === 0} moLuat={() => setMo("luat")} />}
        {van.pha === "choi" && <SanHoi van={van} dien={dien} gui={gui} nhan={nhan} moiVao={soHoi.soVan === 0 && van.thang === 0} moBo={() => setMo("bo")} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi key={van.maKe} van={van} gui={gui} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} soHoi={soHoi} choiLai={choiLai} veDau={veDau} gui={gui} />}
      </div>
      <BangBen van={van} dien={dien} moBang={setMo} tieng={tieng} doiTieng={() => setTieng(!tieng)} />
      {xong && dien.ket.phao && <Phao />}
      {bangLuat}{bangSo}
      {mo === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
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

/** Xác pháo đỏ rơi khi một lần ăn vượt cả mốc. */
const Phao = () => (
  <div className="phao" aria-hidden="true">
    {Array.from({ length: 44 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 11) * 0.05}s`, rotate: `${(i * 53) % 180}deg`, background: ["#d3202b", "#ffcf5c", "#a3161f"][i % 3] }} />)}
  </div>
);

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

function ManMo({ cu, soHoi, vanMoi: moi, vanNgay, tiep, moBang }: {
  cu: { thuong?: Van; ngay?: Van }; soHoi: So; vanMoi: () => void; vanNgay: () => void; tiep: () => void; moBang: (m: Mo) => void;
}) {
  const dang = dangChoi(cu.thuong) ? cu.thuong : undefined;
  const ngay = soHoi.ngay?.ngay === homNay() ? soHoi.ngay.hoi : 0;
  return (
    <main className="giap giap5 mo-dau">
      <div className="mo-chu">
        <h1>Giáp</h1>
        <ChonBo dang={5} />
        <div className="nut-hang">
          {dang && <button className="nut do" onClick={tiep}>Chơi tiếp {tenHoi(dang)}</button>}
          <button className={`nut${dang ? "" : " do"}`} onClick={moi}>Ván mới</button>
          <button className="nut" onClick={vanNgay}>{dangChoi(cu.ngay) ? "Tiếp ván hôm nay" : "Ván hôm nay"}<small>{ngay ? `tốt nhất: ${ngay} hội` : "ai cũng cùng bài"}</small></button>
        </div>
        <div className="nut-hang">
          <button className="nut nhe" onClick={() => moBang("luat")}>Cách chơi</button>
          <button className="nut nhe" onClick={() => moBang("so")}>Sổ hội, đã mở {soHoi.mo}/{DS_KHACH.length} nhân vật</button>
        </div>
      </div>
      <div className="mo-tranh mo-hoi" aria-hidden="true">
        {GHE.map((g) => <span key={g} className="ghe co-con"><MatLa la={{ so: ((g * 5) % 12) + 1, mau: hangCua(g) === 1 ? "hoa" : DS_MAU[(g * 2) % 5] }} /></span>)}
      </div>
    </main>
  );
}

// ---------- Bảng bên ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;
const tenKieu = (k: Kieu[]) => k.map((x) => KIEU[x].ten).join(" + ");

function BangBen({ van, dien, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; moBang: (l: Mo) => void; tieng: boolean; doiTieng: () => void }) {
  const banMoi = useBanMoi();
  const choi = van.pha === "choi";
  const [menu, setMenu] = useState(false);
  const xong = !!dien && dien.i >= dien.ket.buoc.length;
  const buoc = dien?.ket.buoc[Math.min(dien.i, dien.ket.buoc.length - 1)];
  const truoc: Pick<Buoc, "luc" | "khi"> = dien?.ket.buoc[dien.i - 1] ?? { luc: 0, khi: 0 };
  const { luc, khi } = buoc ?? { luc: 0, khi: 0 };
  const moc = mocThang(van);
  const diem = choi || van.pha === "tongKet" ? van.diem + (xong ? dien.ket.diem : 0) : 0;
  const luat = choi ? luatNay(van) : undefined;
  useEffect(() => {
    if (!menu) return;
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", phim);
    return () => document.removeEventListener("keydown", phim);
  }, [menu]);
  const co = (n: number) => (so(n).length > 5 ? "dai" : "");
  return (
    <aside className="ben">
      <div className={`o-man mua${Math.floor(Math.max(0, van.thang) / 3)}`}>
        <b>Tháng {TEN_THANG[Math.max(0, van.thang)]}</b>
        <span className="ba-man">
          {van.nam ? `Năm ${van.nam + 1}` : `Mùa ${TEN_MUA[Math.floor(Math.max(0, van.thang) / 3)]}`}
          <span className="cham-man" role="img" aria-label={`Hội ${(van.thang % 3) + 1} trong 3 của mùa`}>{[0, 1, 2].map((i) => <i key={i} className={i < van.thang % 3 ? "qua" : i === van.thang % 3 ? "nay" : ""} />)}</span>
        </span>
      </div>
      <div className="o-diem">
        <p><b><SoChay tu={xong ? van.diem : diem} den={diem} lau={NHIP.tong * 0.7} /></b> <span>/ {so(moc)}<i> điểm</i></span></p>
        <div className="moc" role="progressbar" aria-label="Điểm của hội" aria-valuenow={diem} aria-valuemin={0} aria-valuemax={moc}><i style={{ transform: `scaleX(${Math.min(1, diem / moc)})` }} /></div>
      </div>
      {luat && <div className="o-luat"><p><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}{luat === "phai" && ` Lần này là màu ${TEN_MAU[van.mauPhai!]}.`}</p></div>}
      <div className="o-tinh" aria-live="polite">
        <h2>{xong ? <span className="diem-luot">+{so(dien.ket.diem)}</span> : dien ? tenKieu([...new Set(dien.ket.hang.flatMap((h) => h.kieu))]) : "Lực × Khí"}</h2>
        <div className="phep">
          <span className={`o-luc ${co(luc)}`} key={`l${luc}`}><b><SoChay tu={truoc.luc} den={luc} lau={90} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${co(khi)}`} key={`k${khi}`}><b><SoChay tu={truoc.khi} den={khi} lau={90} /></b>Khí</span>
        </div>
      </div>
      <div className="o-so">
        <p><b>{choi ? van.conDat - (dien ? 1 : 0) : "–"}</b>lượt đặt</p>
        <p><b>{choi ? van.conQuat : "–"}</b>lượt quạt</p>
        <p className="o-loc"><b><HinhLoc />{buoc?.loc ?? van.loc}</b><span>Lộc</span></p>
        <button type="button" className="nut-menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round"><path d="M4 6.500h16M4 12h16M4 17.500h16" /></svg></button>
      </div>
      {banMoi && <button className="ban-moi" onClick={() => location.reload()}>Game có bản mới, bấm để tải lại</button>}
      {menu && <div className="man-menu" onClick={() => setMenu(false)} />}
      <nav className={menu ? "mo" : ""} onClick={() => setMenu(false)}>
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

function VaoHoi({ van, gui, moiVao, moLuat }: { van: Van; gui: Gui; moiVao: boolean; moLuat: () => void }) {
  const h = HOI[van.thang];
  const luat = luatNay(van);
  const tranh = tranhCua(`hoi/${MA_THANG[van.thang]}`);
  const mua = Math.floor(van.thang / 3);
  return (
    <section className={`vao-hoi mua${mua}`}>
      <div className={`vh-tranh${tranh ? " day" : ""}`}><img src={tranh ? anh(tranh) : hinhCon(conCuaThang(van.thang))} alt="" /></div>
      <div className="vh-chu">
        <p className="vh-thang">Tháng {TEN_THANG[van.thang]}{van.nam > 0 && `, năm ${van.nam + 1}`}{luat && ", hội lớn"}</p>
        <h2>{h.ten}</h2>
        <p className="moc-man">Cần <b>{so(mocThang(van))}</b> điểm trong {soDat(van)} lượt đặt</p>
        {luat
          ? <p className="vh-luat"><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}{luat === "phai" && ` Lần này là màu ${TEN_MAU[van.mauPhai!]}.`}</p>
          : <p className="vh-truoc">Hội lớn cuối mùa: <b>{LUAT[van.luat[mua]].ten}</b>. {LUAT[van.luat[mua]].mota}</p>}
        <div className="nut-hang">
          <button className="nut do vao" onClick={() => gui({ t: "vaoHoi" })}>Vào hội</button>
          {moiVao && <button className="nut" onClick={moLuat}>Xem cách chơi</button>}
        </div>
        <ol className="nam" aria-label={`Tháng ${van.thang + 1} trong 12`}>{TEN_THANG.map((t, i) => <li key={t} className={`${i < van.thang ? "qua" : i === van.thang ? "nay" : ""}${i % 3 === 2 ? " lon" : ""}`} />)}</ol>
      </div>
    </section>
  );
}

// ---------- Sân hội ----------

/** Ba kiểu hàng ăn điểm cùng Khí hiện tại của chúng, luôn nằm trên sân để khỏi phải nhớ. */
function BangKieu({ van, dang, nhan }: { van: Van; dang: Kieu[]; nhan: (s: string) => void }) {
  return (
    <div className="bang-kieu">
      {DS_KIEU.map((k) => {
        const cap = capCua(van, k);
        const [ba, bon] = [3, 4].map((n) => soKieu(k, n, cap));
        const luc = ba.luc ? `, thêm ${ba.luc} Lực` : "";
        return (
          <button key={k} type="button" className={dang.includes(k) ? "nay" : ""} onClick={() => nhan(`${KIEU[k].ten} cấp ${cap + 1}: ${KIEU[k].mota.toLowerCase()}. Hàng 3 con ${ba.khi} Khí, hàng 4 con ${bon.khi} Khí${luc}.`)}>
            <b>{KIEU[k].ten}{cap > 0 && <i>cấp {cap + 1}</i>}</b>
            <span>{ba.khi} / {bon.khi} <em>Khí</em>{ba.luc > 0 && <> +{ba.luc} <em>Lực</em></>}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Vẽ đường qua các hàng đang ăn điểm. */
function DuongAn({ hang, nay }: { hang: HangAn[]; nay?: number[] }) {
  const tam = (g: number) => `${cotCua(g) * 100 + 50} ${hangCua(g) * 100 + 50}`;
  return (
    <svg className="duong-an" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
      {hang.map((h) => { const d = `M${tam(h.ghe[0])}L${tam(h.ghe.at(-1)!)}`; return <g key={h.ghe.join()} className={nay?.join() === h.ghe.join() ? "nay" : ""}><path className="vien" d={d} /><path d={d} /></g>; })}
    </svg>
  );
}

type KeoLa = { id: number; dx: number; dy: number; o?: number };

function SanHoi({ van, dien, gui, nhan, moiVao, moBo }: { van: Van; dien?: Dien; gui: Gui; nhan: (s: string) => void; moiVao: boolean; moBo: () => void }) {
  const khoa = !!dien;
  const ghe = dien?.ket.ghe ?? van.ghe;
  const buoc = dien?.ket.buoc[dien.i];
  const xong = khoa && !buoc;
  const hong = gheHong(van);
  const an = new Set(dien?.ket.hang.flatMap((h) => h.ghe));
  const [chon, setChon] = useState<number>();
  const [nham, setNham] = useState<number>(); // ghế có người, bấm lần nữa để thế chỗ
  const [bo, setBo] = useState<number[]>(); // đang chọn lá để quạt đi
  const [keo, setKeo] = useState<KeoLa>();
  const cam = useRef<{ id: number; x: number; y: number }>(undefined);
  const vuaKeo = useRef(false);
  const tay = van.tay.filter((id) => id !== (dien && ghe[dien.ket.o]));
  const daDat = Object.keys(van.ghe).length;

  const thoi = () => {
    setChon(undefined);
    setNham(undefined);
    setBo(undefined);
  };
  const datVao = (id: number, g: number, chac = false) => {
    if (van.ghe[g] !== undefined && !chac && !(nham === g && chon === id)) {
      setChon(id);
      setNham(g);
      return;
    }
    if (gui({ t: "dat", la: id, ghe: g })) thoi();
  };
  const bamLa = (id: number) => {
    if (vuaKeo.current) return void (vuaKeo.current = false);
    if (khoa) return;
    keuChon();
    setNham(undefined);
    if (bo) setBo(bo.includes(id) ? bo.filter((x) => x !== id) : [...bo, id]);
    else setChon(chon === id ? undefined : id);
  };
  const bamGhe = (g: number) => {
    if (khoa) return;
    if (bo) return nhan("Đang quạt: bấm lá trên tay muốn bỏ, hoặc bấm Thôi");
    if (chon === undefined) return nhan(van.ghe[g] === undefined ? "Chọn một lá trên tay trước" : moTaLa(laTheoId(van, van.ghe[g])));
    datVao(chon, g);
  };
  const quat = () => {
    if (!bo) {
      setBo([]);
      setChon(undefined);
      setNham(undefined);
    } else if (bo.length && gui({ t: "quat", la: bo })) thoi();
  };

  // Kéo thẳng một lá từ tay vào ghế.
  const gheDuoi = (e: PointerEvent) => {
    const el = document.elementsFromPoint(e.clientX, e.clientY).find((x) => (x as HTMLElement).dataset?.ghe);
    return el && Number((el as HTMLElement).dataset.ghe);
  };
  const nhac = (e: PointerEvent<HTMLButtonElement>, id: number) => {
    vuaKeo.current = false;
    if (khoa || bo || e.button !== 0) return;
    cam.current = { id, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dua = (e: PointerEvent) => {
    const c = cam.current;
    if (!c) return;
    const dx = e.clientX - c.x, dy = e.clientY - c.y;
    if (!keo && Math.hypot(dx, dy) < 8) return;
    vuaKeo.current = true;
    setKeo({ id: c.id, dx, dy, o: gheDuoi(e) });
  };
  const tha = (e: PointerEvent) => {
    const g = keo && gheDuoi(e);
    const id = cam.current?.id;
    huy();
    if (g && id !== undefined) {
      setNham(undefined);
      datVao(id, g);
    }
  };
  const huy = () => {
    cam.current = undefined;
    setKeo(undefined);
  };

  // Bàn phím: 1 đến 7 chọn lá, Tab tới ghế rồi Enter để đặt, Q để quạt.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.repeat || document.querySelector("dialog[open]")) return;
      const id = tay[Number(e.key) - 1];
      if (e.key === "Escape") thoi();
      else if (e.key.toLowerCase() === "q" && van.conQuat && !khoa) quat();
      else if (id !== undefined) {
        vuaKeo.current = false;
        bamLa(id);
      }
    };
    document.addEventListener("keydown", phim);
    return () => document.removeEventListener("keydown", phim);
  });

  const loiNhac = (): ReactNode => {
    if (khoa) return dien.ket.phao && xong ? <b>Nổ pháo! Một lần ăn vượt cả mốc.</b> : null;
    if (bo) return "Bấm các lá muốn bỏ, rồi bấm Quạt.";
    if (nham && chon !== undefined) return <>Bấm lần nữa để <b>{tenChi(laTheoId(van, chon).so)} thế chỗ {tenChi(laTheoId(van, van.ghe[nham]).so)}</b>.</>;
    if (moiVao && chon === undefined && daDat < 3) return daDat ? "Xếp cho kín một hàng dọc, ngang hoặc xéo đúng kiểu." : "Bấm một lá trên tay, rồi bấm ghế muốn đặt.";
    return <>Còn <b>{van.conDat} lượt đặt</b>{van.conDat <= 3 && ", tính cho kỹ"}.</>;
  };
  const hangNay = buoc?.loai === "hang" ? buoc : undefined;
  const soHang = dien?.ket.hang.length ?? 0;

  return (
    <section className={`san-hoi${xong && dien.ket.diem >= mocThang(van) / 2 ? " rung" : ""}`}>
      <BangKieu van={van} dang={hangNay?.kieu ?? []} nhan={nhan} />
      <div className={`ban-ghe${chon !== undefined || keo ? " cho-dat" : ""}`}>
        {GHE.map((g) => {
          const la = ghe[g] === undefined ? undefined : laTheoId(dien?.sau ?? van, ghe[g]);
          const nay = buoc?.loai !== "hang" && !!buoc?.ghe?.includes(g);
          const o = hong.includes(g);
          const lop = [
            la && "co-con", o && "hong", dien?.ket.o === g && "vua-dat", an.has(g) && "an", nay && "nay", nham === g && "sap-the", keo?.o === g && !o && "duoi-tay",
            xong && an.has(g) && dien.sau.ghe[g] === undefined && "roi-san",
          ].filter(Boolean).join(" ");
          return (
            <button key={g} type="button" data-ghe={g} className={`ghe ${lop}`} disabled={o} onClick={() => bamGhe(g)} aria-label={o ? "Ghế hỏng" : `Hàng ${hangCua(g) + 1}, ghế ${cotCua(g) + 1}: ${la ? moTaLa(la) : "trống"}`}>
              {la && <MatLa la={dien ? { ...la, cong: van.bo.find((x) => x.id === la.id)?.cong ?? la.cong } : la} key={la.id} />}
              {nay && buoc!.loai === "la" && <Noi chu={buoc!.chu} />}
              {nham === g && <span className="nhan-the">Thế chỗ?</span>}
            </button>
          );
        })}
        {khoa && <DuongAn hang={dien.ket.hang} nay={hangNay?.ghe} />}
        {hangNay && (
          <p className={`hoan-ho${hangNay.kieu!.length > 1 || soHang > 1 ? " to-lon" : ""}`} key={dien!.i}>
            {soHang > 1 && dien!.i === 0 && <span>{soHang === 2 ? "Ăn đôi!" : soHang === 3 ? "Ăn ba!" : "Ăn tứ!"}</span>}
            <span>{tenKieu(hangNay.kieu!)}</span><b>{hangNay.chu}</b>
          </p>
        )}
        {xong && <p className="hoan-ho tong"><b>+{so(dien.ket.diem)}</b></p>}
      </div>

      <div className="ben-tay">
        <div className={`tay-hoi n${van.tay.length}`} role="group" aria-label="Bài trên tay">
          {tay.map((id) => {
            const la = laTheoId(van, id);
            const dang = keo?.id === id;
            return (
              <button
                key={id} type="button" className={`la-tay${chon === id ? " chon" : ""}${bo?.includes(id) ? " bo" : ""}${dang ? " keo" : ""}`} aria-pressed={bo ? bo.includes(id) : chon === id} aria-label={moTaLa(la)} title={moTaLa(la)}
                style={dang ? { transform: `translate(${keo.dx}px, ${keo.dy}px) scale(1.06)` } : undefined}
                onPointerDown={(e) => nhac(e, id)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bamLa(id)}
              ><MatLa la={la} />{bo?.includes(id) && <span className="nhan-the">Bỏ</span>}</button>
            );
          })}
        </div>
        <p className="loi-nhac" role="status">{loiNhac()}</p>
      </div>

      <div className="nut-choi">
        {bo && <button className="nut" onClick={thoi}>Thôi</button>}
        <button className={`nut quat${bo?.length ? " du" : ""}`} disabled={khoa || !van.conQuat || bo?.length === 0} onClick={quat}><HinhQuat />{bo?.length ? `Quạt ${bo.length} lá` : "Quạt"}<small>{bo ? "đổi lấy lá mới" : `đổi bài, còn ${van.conQuat} lần`}</small></button>
        {!bo && <button className="nut" onClick={moBo}>Bộ bài<small>còn {van.xap.length} lá chưa rút</small></button>}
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
          const dang = KHACH[k.id].dang?.(k, van);
          return (
            <span className="cho-la" key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay ? " nay" : ""}${i === 0 && van.pha === "choi" && luatNay(van) === "im" ? " ngu" : ""}`} aria-label={`${KHACH[k.id].ten}. ${KHACH[k.id].mota}`} aria-expanded={soi === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bat(k.ma)}
                onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && xepLai(i, i + (e.key === "ArrowLeft" ? -1 : 1))}
              ><TheKhach5 id={k.id} k={k} van={van} gon /></button>
              {nay && <Noi chu={buoc.chu} />}
              {soi === k.ma && !keo && (
                <div className="bong">
                  <h3>{KHACH[k.id].ten}</h3>
                  <p><ToMau chu={KHACH[k.id].mota} /></p>
                  {dang && <p>Đang có <ToMau chu={dang} />.</p>}
                  <button className="nut" onClick={() => gui({ t: "banKhach", ma: k.ma })}>Bán lấy {giaBanLai(k.gia)} Lộc</button>
                </div>
              )}
            </span>
          );
        })}
        {Array.from({ length: SO.choChieu - van.khach.length }, (_, i) => <span key={`t${i}`} className="o-trong" />)}
      </div>
    </section>
  );
}

// ---------- Tổng kết, chợ, gói ----------

const dongThuong = (van: Van): [string, number][] => {
  const k = van.ketHoi!;
  return [["Thưởng qua hội", k.thuong], ["Nổ pháo, một lần ăn vượt mốc", k.phao], [`Dư ${van.conDat} lượt đặt`, k.du], [`Tiền lãi, cứ ${SO.laiMoi} Lộc được 1`, k.lai], ["Nhân vật cho", k.khach]];
};

function TongKet({ van, gui }: { van: Van; gui: Gui }) {
  const dong = dongThuong(van);
  return (
    <section className="tong-ket">
      <h2>{van.ketHoi!.phao ? "Nổ pháo!" : "Hội vui!"} Qua tháng {TEN_THANG[van.thang]}</h2>
      <p>{van.ketHoi!.cocCuu ? `${KHACH["coc-kien-troi"].ten} đã cứu hội này rồi rời chiếu.` : <>Được <b>{so(van.diem)}</b> trên mốc {so(mocThang(van))} điểm.</>}</p>
      <dl>{dong.filter(([, n], i) => n > 0 || i === 0).map(([t, n]) => <div key={t}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {dong.reduce((s, [, n]) => s + n, 0)} Lộc, đi chợ</button>
    </section>
  );
}

type HangCho = { ma: number; hinh: ReactNode; ten: string; mota: ReactNode; gia: number; goc: number; ban?: boolean; loi?: string; mua: () => void };

/** Một kệ hàng. Màn hình rộng ghi tác dụng cạnh hình; điện thoại chỉ có hình và giá, bấm vào hình mới hiện tác dụng. */
function Ke({ hang, lop, soi, setSoi }: { hang: HangCho[]; lop: string; soi?: number; setSoi: (ma?: number) => void }) {
  const xem = hang.find((h) => h.ma === soi);
  return (
    <div className={`ke ${lop}`}>
      {hang.map((h) => (
        <article key={h.ma} className={`hang${h.ban ? " da-ban" : ""}`}>
          <button type="button" className="xem-hang" aria-label={`Xem ${h.ten}`} aria-expanded={soi === h.ma} onClick={() => setSoi(soi === h.ma ? undefined : h.ma)}>{h.hinh}</button>
          <div>
            <h3>{h.ten}</h3>
            <div className="mota">{h.mota}</div>
            <button className="nut" aria-label={h.ban ? `Đã mua ${h.ten}` : `Mua ${h.ten}, ${h.gia} Lộc`} disabled={h.ban || h.loi === "Không đủ Lộc"} onClick={h.mua}>
              {h.ban ? "Đã mua" : <><span className="rong">Mua {h.gia} Lộc</span><span className="gon"><HinhLoc />{h.gia}</span>{h.gia < h.goc && <s>{h.goc}</s>}</>}
            </button>
          </div>
        </article>
      ))}
      {xem && <div className="bong"><h3>{xem.ten}</h3><div>{xem.mota}</div></div>}
    </div>
  );
}

/** Hình mẫu của một kiểu hàng: ba lá nhỏ. */
const MAU_KIEU: Record<Kieu, [number, Mau][]> = {
  mau: [[1, "hoa"], [7, "hoa"], [10, "hoa"]],
  lien: [[3, "kim"], [4, "thuy"], [5, "moc"]],
  con: [[5, "tho"], [5, "kim"], [5, "thuy"]],
};
const HinhKieu = ({ k }: { k: Kieu }) => <span className="hinh-kieu" aria-hidden="true">{MAU_KIEU[k].map(([s, m], i) => <MatLa key={i} la={{ so: s, mau: m }} />)}</span>;
const TheCo = ({ k }: { k: Kieu }) => <span className="the-co"><HinhKieu k={k} /><b>{KIEU[k].ten}</b></span>;
const moTaCo = (van: Van, k: Kieu) => <>Hàng {KIEU[k].ten} lên cấp {van.cap[k] + 2}: <ToMau chu={`+${KIEU[k].capLuc} Lực, +${KIEU[k].capKhi} Khí`} />.</>;

function Cho({ van, gui }: { van: Van; gui: Gui }) {
  const c = van.cho!;
  const doi = giaDoiHang(van);
  const [soi, setSoi] = useState<number>();
  useEffect(() => {
    if (soi === undefined) return;
    const bam = (e: Event) => void (!(e.target as Element).closest(".xem-hang") && setSoi(undefined));
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setSoi(undefined);
    document.addEventListener("click", bam);
    document.addEventListener("keydown", phim);
    return () => {
      document.removeEventListener("click", bam);
      document.removeEventListener("keydown", phim);
    };
  }, [soi]);
  const mon = c.mon.map((m): HangCho => {
    const h: HanhDong = { t: "mua", ma: m.ma };
    const chung = { ma: m.ma, gia: m.gia, goc: m.gia, ban: m.ban, loi: viSaoKhong(van, h), mua: () => gui(h) };
    if (m.loai === "khach") return { ...chung, hinh: <TheKhach5 id={m.id} gon />, ten: KHACH[m.id].ten, mota: <ToMau chu={KHACH[m.id].mota} /> };
    return { ...chung, hinh: <TheCo k={m.kieu} />, ten: `Cỗ ${KIEU[m.kieu].ten}`, mota: m.ban ? `Đã lên cấp ${van.cap[m.kieu] + 1}.` : moTaCo(van, m.kieu) };
  });
  const goi = c.goi.map((g): HangCho => {
    const h: HanhDong = { t: "muaGoi", ma: g.ma };
    return { ma: g.ma, hinh: <HinhGoi3 id={g.id} />, ten: GOI[g.id].ten, mota: GOI[g.id].mota, gia: g.gia, goc: g.gia, ban: g.ban, loi: viSaoKhong(van, h), mua: () => gui(h) };
  });
  return (
    <section className="cho">
      <div className="cho-dau">
        <h2>Chợ phiên</h2>
        <button className="nut doi-hang" aria-label={`Đổi hàng, ${doi} Lộc`} disabled={van.loc < doi} onClick={() => gui({ t: "doiHang" })}><HinhDoi /><span className="rong">Đổi hàng, {doi} Lộc</span><span className="gon"><HinhLoc />{doi}</span></button>
        <button className="nut do" onClick={() => gui({ t: "roiCho" })}><span className="rong">Sang tháng {TEN_THANG[(van.thang + 1) % 12]}</span><span className="gon">Qua màn</span></button>
      </div>
      <div className="quay">
        <Ke lop="ke-mon" hang={mon} soi={soi} setSoi={setSoi} />
        <Ke lop="ke-goi" hang={goi} soi={soi} setSoi={setSoi} />
      </div>
    </section>
  );
}

/** Mũi tên xoay vòng: đổi hàng mới. */
const HinhDoi = () => (
  <svg className="hinh-doi" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 12a8 8 0 1 1-2.500-5.800" /><path d="M20.500 2.500v5h-5" />
  </svg>
);

const VIEC: Record<string, [string, string]> = { "goi-hoa": ["gắn hoa", "Gắn"], "goi-nhuom": ["nhuộm", "Nhuộm"], "goi-tien": ["bỏ khỏi bộ", "Bỏ"], "goi-moi": ["thêm 2 lá y hệt", "Nhân thêm"] };

function MoGoi({ van, gui }: { van: Van; gui: Gui }) {
  const g = van.goi!;
  const [hoa, setHoa] = useState<Hoa5>();
  const [mau, setMau] = useState<Mau>();
  const [la, setLa] = useState<number[]>([]);
  const boQua = <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy gì</button>;
  if (g.co.length) return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.co.map((k) => <article key={k} className="hang mo"><TheCo k={k} /><div><h3>{KIEU[k].ten}</h3><p>{moTaCo(van, k)}</p><button className="nut do" onClick={() => gui({ t: "anCo", kieu: k })}>Lên cấp {van.cap[k] + 2}</button></div></article>)}
      </div>
      {boQua}
    </section>
  );
  const toiDa = CHON_TOI_DA[g.id]!;
  const h: HanhDong = { t: "lamLa", la, hoa, mau };
  const thieu = (g.hoa.length > 0 && !hoa) || (g.mau.length > 0 && !mau);
  const doi = (id: number) => {
    setLa(la.includes(id) ? la.filter((x) => x !== id) : [...la, id].slice(-toiDa));
    keuChon();
  };
  const [viec, nut] = VIEC[g.id];
  const thay = hoa ? la.map((id) => laTheoId(van, id)).filter((l) => l.hoa) : [];
  return (
    <section className="mo-goi gan-hoa">
      <h2>{thieu ? (g.hoa.length ? "Chọn 1 bông hoa" : "Chọn 1 màu") : `Chọn ${toiDa > 1 ? "tối đa " : ""}${toiDa} lá để ${viec}`}</h2>
      {g.hoa.length > 0 && (
        <div className="ba-hoa">
          {g.hoa.map((x) => (
            <button key={x} type="button" className="o-hoa" aria-pressed={x === hoa} onClick={() => { setHoa(x); keuChon(); }}>
              <TheHoa id={x} /><span><b>{HOA_1[x].ten}</b><ToMau chu={HOA[x].mota} /></span>
            </button>
          ))}
        </div>
      )}
      {g.mau.length > 0 && (
        <div className="ba-hoa">
          {g.mau.map((m) => <button key={m} type="button" className="o-hoa o-mau" aria-pressed={m === mau} onClick={() => { setMau(m); keuChon(); }}><span className="mieng-mau" style={nen(m)} /><b>{TEN_MAU[m]}</b></button>)}
        </div>
      )}
      <div className="tam-la">
        {g.la.map((id) => {
          const x = laTheoId(van, id);
          const chon = la.includes(id);
          return <button key={id} type="button" className={`la-tay${chon ? " chon" : ""}`} aria-pressed={chon} aria-label={moTaLa(x)} title={moTaLa(x)} onClick={() => doi(id)}><MatLa la={chon ? { ...x, mau: mau ?? x.mau, hoa: hoa ?? x.hoa } : x} /></button>;
        })}
      </div>
      <div className="nut-hang">
        {boQua}
        <button className="nut do" disabled={!!viSaoKhong(van, h)} onClick={() => gui(h)}>{la.length ? `${nut} ${la.length} lá` : "Chưa chọn lá"}</button>
      </div>
      {thay.length > 0 && <p className="thay-hoa">Hoa đang có trên {thay.map(tenLa).join(", ")} sẽ bị thay.</p>}
    </section>
  );
}

function KetVan({ van, soHoi, choiLai, veDau, gui }: { van: Van; soHoi: So; choiLai: () => void; veDau: () => void; gui: Gui }) {
  const thang = van.pha === "thang";
  const t = van.thongKe;
  const moc = mocThang(van);
  const phan = Math.floor((van.diem / moc) * 100);
  const moi = van.nam === 0 ? soHoi.vuaMo : [];
  return (
    <section className={`ket-van${thang ? " thang" : ""}`}>
      <div>
        <h2>{thang ? "Trọn một năm hội!" : `Dừng ở ${HOI[van.thang].ten}`}</h2>
        <p>{thang ? "Mười hai con giáp đã cùng bạn đón Giao Thừa." : phan >= 75 ? `Suýt nữa! Chỉ thiếu ${so(moc - van.diem)} điểm.` : `Được ${so(van.diem)} trên ${so(moc)} điểm.`}</p>
        <dl>
          <div><dt>Số hội đã qua</dt><dd>{t.soHoi}</dd></div>
          <div><dt>Lần ăn cao nhất{t.anCao > 0 && t.anCao >= soHoi.anCao && ", kỷ lục mới"}</dt><dd>{so(t.anCao)}</dd></div>
        </dl>
        <div className="nut-hang">
          {thang && <button className="nut do" onClick={() => gui({ t: "sangNam" })}>Chơi tiếp sang năm {van.nam + 2}</button>}
          <button className={`nut${thang ? "" : " do"}`} onClick={choiLai}>{van.ngay ? "Thử lại ván hôm nay" : "Chơi ván mới"}</button>
          <button className="nut" onClick={veDau}>Về màn đầu</button>
        </div>
      </div>
      {moi.length > 0 ? (
        <div className="vua-mo">
          <h3>Nhân vật mới, ván sau sẽ gặp</h3>
          <div>{moi.map((id, i) => <span key={id} style={{ animationDelay: `${0.35 + i * 0.22}s` }}><TheKhach5 id={id} /><span><ToMau chu={KHACH[id].mota} /></span></span>)}</div>
        </div>
      ) : <div className="con-gac"><img src={hinhCon(thang ? 5 : conCuaThang(van.thang))} alt="" /></div>}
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
    <dialog ref={ref} className="giap-bang bang-noi giap5" aria-label={ten} onCancel={(e) => { e.preventDefault(); dong(); }} onClick={(e) => e.target === ref.current && dong()}>
      <div className="trong">
        <header><h2>{ten}</h2><button className="nut nhe" onClick={dong}>Đóng</button></header>
        <div className="than">{children}</div>
      </div>
    </dialog>
  );
}

function BangBo({ van }: { van: Van }) {
  const conLai = new Set(van.pha === "choi" ? van.xap : van.bo.map((l) => l.id));
  const dem = (ds: La[]) => (van.pha === "choi" ? `${ds.filter((l) => conLai.has(l.id)).length}/${ds.length}` : `${ds.length} lá`);
  return (
    <>
      <p>{van.pha === "choi" ? "Lá sáng là lá còn trong chồng, chưa rút." : "Mọi lá trong bộ của bạn."}</p>
      <p className="dem-mau">{DS_MAU.map((m) => <span key={m}><i className="mieng-mau" style={nen(m)} />{TEN_MAU[m]}: {dem(van.bo.filter((l) => l.mau === m))}</span>)}</p>
      <ul className="bang-bo">
        {CON_GIAP.map((c, i) => {
          const ds = van.bo.filter((l) => l.so === i + 1).sort((a, b) => DS_MAU.indexOf(a.mau) - DS_MAU.indexOf(b.mau));
          return <li key={c.chi}><h3>{c.chi}<small>{dem(ds)}</small></h3><div>{ds.map((l) => <span key={l.id} className={`la-nho${conLai.has(l.id) ? "" : " vang"}`} title={moTaLa(l)}><MatLa la={l} /></span>)}</div></li>;
        })}
      </ul>
    </>
  );
}

function BangSo({ s }: { s: So }) {
  const mo = new Set(daMo(s));
  return (
    <>
      <dl className="ky-luc">
        <div><dt>Số ván đã chơi</dt><dd>{s.soVan}</dd></div>
        <div><dt>Số lần đón Giao Thừa</dt><dd>{s.thang}</dd></div>
        <div><dt>Nhiều hội nhất trong một ván</dt><dd>{s.xaNhat}</dd></div>
        <div><dt>Lần ăn cao nhất</dt><dd>{so(s.anCao)}</dd></div>
      </dl>
      <h3>Nhân vật đã mở, {s.mo} trên {DS_KHACH.length}</h3>
      <p>Chơi xong mỗi ván là mở thêm người mới. Đi càng xa, mở càng nhiều.</p>
      <div className="luoi so-khach">
        {[...DS_KHACH].sort((a, b) => Number(mo.has(b)) - Number(mo.has(a))).map((id) => (
          <div key={id} className={mo.has(id) ? "" : "chua"}><TheKhach5 id={id} /><p>{mo.has(id) ? <ToMau chu={KHACH[id].mota} /> : "Chưa mở"}</p></div>
        ))}
      </div>
    </>
  );
}

function Luat() {
  const viDu = 3 * SO.lucCon * KIEU.mau.khi[0];
  return (
    <div className="luat">
      <p>Xếp các con giáp vào sân sao cho <b>kín một hàng đúng kiểu</b> thì ăn điểm.</p>
      <ol>
        <li>Bấm một lá trên tay, rồi bấm ghế muốn đặt. Kéo thẳng vào ghế cũng được.</li>
        <li>Hàng dọc và hàng xéo có 3 ghế, hàng ngang có 4 ghế.</li>
        <li>Ăn xong thì cả hàng rời sân. Hàng kín mà sai kiểu thì không được gì, lại chiếm chỗ.</li>
        <li>Mỗi hội có {SO.dat} lượt đặt và {SO.quat} lần quạt để đổi bài. Đủ điểm là qua hội, hết lượt mà thiếu điểm là thua.</li>
      </ol>
      <h3>Chỉ 3 kiểu hàng ăn điểm</h3>
      <ul className="ba-kieu">
        {DS_KIEU.map((k) => <li key={k}><HinhKieu k={k} /><p><b>{KIEU[k].ten}.</b> {KIEU[k].mota}.<br />Hàng 3 con <ToMau chu={`${KIEU[k].khi[0]} Khí`} />, hàng 4 con <ToMau chu={`${KIEU[k].khi[1]} Khí`} />.</p></li>)}
      </ul>
      <p>Số nhỏ trên lá là thứ tự con giáp, từ Tí 1 đến Hợi 12, để nhìn ra hàng Liền Nhau. Sau Hợi lại tới Tí.</p>
      <h3>Tính điểm</h3>
      <p className="cong-thuc"><b className="luc">Lực</b> × <b className="khi">Khí</b> = điểm</p>
      <ul>
        <li>Mỗi con ăn điểm cho <ToMau chu={`${SO.lucCon} Lực`} />. Kiểu hàng cho Khí.</li>
        <li><b>Ví dụ:</b> 3 con cùng màu được {3 * SO.lucCon} × {KIEU.mau.khi[0]} = {viDu} điểm.</li>
        <li><b>Ăn đôi:</b> một con làm kín 2 hàng thì Lực và Khí của cả hai cộng lại rồi mới nhân: {6 * SO.lucCon} × {KIEU.mau.khi[0] * 2} = {viDu * 4} điểm, gấp đôi ăn riêng từng hàng.</li>
        <li><b>Trúng hai kiểu:</b> hàng vừa cùng màu vừa liền nhau thì cộng Khí hai kiểu rồi nhân {SO.haiKieu}.</li>
      </ul>
      <h3>Nhân vật quyết định ván</h3>
      <p>Riêng các hàng chỉ đủ qua vài hội đầu. Đi chợ mời nhân vật lên chiếu, tối đa {SO.choChieu} người. Họ cộng điểm từ trái sang phải, nên người có dấu × để bên phải thì lợi hơn. Đầu ván nhân vật ra chợ rất ít, càng về sau càng nhiều và càng lạ.</p>
      <p>Cỗ làm một kiểu hàng lên cấp. Các gói để gắn hoa, nhuộm màu, bỏ bớt hoặc nhân thêm lá.</p>
      <p>Tháng cuối mỗi mùa là hội lớn, có một trở ngại báo trước. Một lần ăn mà vượt cả mốc thì nổ pháo, được thêm {SO.thuongPhao} Lộc.</p>
      <p className="phu">Đặt lên ghế đã có người thì con mới thế chỗ con cũ. Bàn phím: 1 đến {SO.tay} chọn lá, Tab tới ghế rồi Enter, Q để quạt. Đang cộng điểm mà bấm vào màn hình thì chạy nhanh hơn.</p>
    </div>
  );
}
