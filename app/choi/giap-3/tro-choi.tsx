"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { CON_GIAP, HOA as HOA_1, tenChi } from "../../../lib/giap/du-lieu.ts";
import { CHON_TOI_DA, CON, DS_MAU, GOI, HANG_GHE, HOA, HOI, LUAT, SO, TEN_HANG, TEN_MAU, TEN_MUA, TEN_THANG, cotCua, hangCua, type Hoa3, type Mau } from "../../../lib/giap3/du-lieu.ts";
import { DS_KHACH, DS_TICH, KHACH, LE, TICH, tichCo, type KhachId } from "../../../lib/giap3/khach.ts";
import {
  cachVao, chuThem, conGo, conGoi, conQuat, gheCho, giaBanLai, giaDoiHang, giaThat, hangDu, keCungMau, laThayTruoc, laTheoId, lam, luatNay, mocThang, nhinSan, soLuot, vaoDuoc, vanMoi, viSaoKhong,
  type Buoc, type HangDu, type HanhDong, type Ket, type Van,
} from "../../../lib/giap3/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not, trong } from "../am-thanh.ts";
import { useBanMoi } from "../ban-moi.ts";
import { ChonBo } from "../chon-bo.tsx";
import { HinhLoc } from "../hinh.tsx";
import { tranhCua } from "../kho-tranh.ts";
import { useSoChay } from "../nhip.ts";
import { useTaiAnh } from "../tai-anh.ts";
import { ToMau } from "../giap-4/the.tsx";
import { Noi, TheHoa, anh, datTranh, type KhoTranh } from "../the-bai.tsx";
import { HinhGo, HinhGoi3, HinhQuat, LaHoi, TheKhach3, anhKhach, hinhCon, moTaLa, nen, nenMau, tenLa } from "./la-hoi.tsx";
import { SO_TRONG, ghiSo, hatNgay, homNay, type So } from "./so-hoi.ts";

const KHOA = "giap3-van-3";
const KHOA_NGAY = "giap3-van-ngay-3";
const KHOA_CAI = "giap3-cai-dat";
const KHOA_SO = "giap3-so";
/** Nhịp diễn, tính bằng mili giây. */
const NHIP = { buoc: 330, hang: 800, tich: 1300, khach: 520, tong: 1000 };

const so = (n: number) => {
  const gon = (chia: number, ten: string) => `${(n / chia).toLocaleString("vi-VN", { maximumFractionDigits: 2 })} ${ten}`;
  return n >= 1e9 ? gon(1e9, "tỷ") : n >= 1e6 ? gon(1e6, "triệu") : n.toLocaleString("vi-VN");
};

/** `van` là bàn hiện trong lúc diễn, `sau` là ván thật sau đó. */
type Dien = { ket: Ket; i: number; truoc: Van; sau: Van };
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
  ...Array.from({ length: 12 }, (_, i) => hinhCon(i + 1)), ...DS_MAU.map(nenMau),
  ...["mat-sau", "thuong", "quy", "hiem", "thai-cuc", "hoa-sac"].map((k) => anh(`khung/${k}.webp`)),
];
const anhTrenBan = (v: Van) => [...v.khach, ...(v.cho?.mon ?? [])].flatMap((k) => ("so" in k ? [] : anhKhach(k.id)));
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

  const docCu = useCallback(() => {
    const thuong = doc<Van>(KHOA);
    const ngay = doc<Van>(KHOA_NGAY);
    setCu({ thuong: thuong?.phienBan === 3 ? thuong : undefined, ngay: ngay?.phienBan === 3 && ngay.ngay === homNay() ? ngay : undefined });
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
      setDien({ ket: r.ket, i: 0, truoc: van, sau: r.van });
      if (r.ket.loai === "ngoi") {
        setVan(r.van);
        trong(r.van.luot.thuTu.length);
      }
      return true;
    }
    setDien(undefined);
    if (["mua", "muaGoi", "banKhach", "nhanThuong", "sangNam"].includes(h.t)) keuTien();
    if (h.t === "vaoHoi") [0, 0.16, 0.32, 0.4, 0.48].forEach((t, i) => trong(i, t));
    if (h.t === "quat") [2, 4, 6].forEach((b, i) => not(b, i * 0.05));
    if (h.t === "go") trong(van.luot.thuTu.length, 0, 0.2);
    if (["lamLa", "anCo", "themLa"].includes(h.t)) [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    setVan(r.van);
    return true;
  }, [van, khoa, nhan]);

  // Diễn từng bước cộng điểm.
  useEffect(() => {
    if (!dien) return;
    const { ket, i, sau } = dien;
    const b = ket.buoc[i];
    if (b) {
      if (b.loai === "hang" || b.loai === "tich") [0, 2, 4, 5, 7].forEach((n, j) => not(n + 5, j * 0.05));
      else not(Math.min(14, (ket.loai === "ngoi" ? sau.luot.thuTu.length : 4) + i));
      const lau = b.loai === "hang" ? NHIP.hang : b.loai === "tich" ? NHIP.tich : ket.loai === "ngoi" ? NHIP.buoc : NHIP.khach;
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), lau);
      return () => clearTimeout(t);
    }
    if (ket.loai === "ngoi") {
      const t = setTimeout(() => setDien(undefined), 300);
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    else if (sau.pha !== "choi") keuThang();
    else not(9, 0, 0.6);
    const t = setTimeout(() => {
      setVan(sau);
      setDien(undefined);
    }, NHIP.tong + (sau.pha === "choi" ? 350 : 900));
    return () => clearTimeout(t);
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
    <main className={`giap giap3 ban-lon pha-${van.pha}`}>
      <Chieu van={van} dien={dien} khoa={khoa} soi={soi} setSoi={setSoi} gui={gui} />
      <div className="san" key={van.pha}>
        {van.pha === "hoi" && <VaoHoi van={van} gui={gui} />}
        {van.pha === "choi" && <SanHoi van={van} dien={dien} khoa={khoa} gui={gui} nhan={nhan} moiVao={soHoi.soVan === 0 && van.thang === 0} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi key={van.maKe} van={van} gui={gui} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} soHoi={soHoi} choiLai={choiLai} veDau={veDau} gui={gui} />}
      </div>
      <BangBen van={van} dien={dien} nhan={nhan} moBang={setMo} tieng={tieng} doiTieng={() => setTieng(!tieng)} />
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
        {CON_GIAP.map((_, i) => <Ghe key={i} so={i + 1} la={{ so: i + 1, mau: DS_MAU[(i * 2 + Math.floor(i / 4)) % 5] }} />)}
      </div>
    </main>
  );
}

// ---------- Bảng bên ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;

/** Lực, Khí, Hàng đang hiện: theo bước đang diễn, hoặc số của lượt lúc nghỉ. */
type BaSo = Pick<Buoc, "luc" | "khi" | "hang">;
function soDangHien(van: Van, dien?: Dien): { nay: BaSo; truoc?: BaSo } {
  if (van.pha !== "choi") return { nay: { luc: 0, khi: 0, hang: 1 } };
  if (!dien) return { nay: van.luot };
  const { ket, i, truoc } = dien;
  return { nay: ket.buoc[Math.min(i, ket.buoc.length - 1)] ?? truoc.luot, truoc: ket.buoc[i] && (ket.buoc[i - 1] ?? truoc.luot) };
}

function BangBen({ van, dien, nhan, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; nhan: (s: string) => void; moBang: (l: Mo) => void; tieng: boolean; doiTieng: () => void }) {
  const banMoi = useBanMoi();
  const choi = van.pha === "choi";
  const xong = !!dien && dien.ket.loai !== "ngoi" && dien.i >= dien.ket.buoc.length;
  const [menu, setMenu] = useState(false);
  const { nay: { luc, khi, hang }, truoc } = soDangHien(van, dien);
  const moc = mocThang(van);
  const diem = choi || van.pha === "tongKet" ? van.diem + (xong ? dien.ket.diem : 0) : 0;
  const luat = choi ? luatNay(van) : undefined;
  const buoc = dien?.ket.buoc[Math.min(dien.i, dien.ket.buoc.length - 1)];
  useEffect(() => {
    if (!menu) return;
    const phim = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", phim);
    return () => document.removeEventListener("keydown", phim);
  }, [menu]);
  const co = (n: number) => (so(n).length > 5 ? "dai" : "");
  const soCon = choi ? van.luot.thuTu.length : 0;
  // Điện thoại không đủ chỗ cho dòng lệ hội trên sân nên ghi ở đây.
  const le = choi && van.le ? LE[van.le] : undefined;
  const toi = soCon ? le?.toi?.(nhinSan(van)) : undefined;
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
        <p><b><SoChay tu={xong ? van.diem : diem} den={diem} lau={NHIP.tong} /></b> <span>/ {so(moc)}<i> điểm</i></span></p>
        <div className="moc" role="progressbar" aria-label="Điểm của hội" aria-valuenow={diem} aria-valuemin={0} aria-valuemax={moc}><i style={{ transform: `scaleX(${Math.min(1, diem / moc)})` }} /></div>
      </div>
      {luat && <div className="o-luat"><p><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}</p></div>}
      <div className="o-tinh" aria-live="polite">
        <h2>
          {xong ? <span className="diem-luot">{`= ${so(dien.ket.diem)}`}</span> : (
            <>
              <span className="so-con">{soCon ? `${soCon} con trong hội` : "Lực × Khí × Hàng"}</span>
              {le && <button type="button" className="le-gon" onClick={() => nhan(`${le.ten}. ${le.mota}`)}>{le.ten}</button>}
            </>
          )}
          {!xong && choi && <small>lượt {van.daLuot + 1} trên {van.daLuot + van.conLuot}{toi && <span className="le-toi"> · {toi}</span>}</small>}
        </h2>
        <div className="phep">
          <span className={`o-luc ${co(luc)}`} key={`l${luc}`}><b><SoChay tu={truoc?.luc ?? luc} den={luc} lau={220} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${co(khi)}`} key={`k${khi}`}><b><SoChay tu={truoc?.khi ?? khi} den={khi} lau={220} /></b>Khí</span>
          <span className="nhan">×</span>
          <span className={`o-hang ${co(hang)}`} key={`h${hang}`}><b><SoChay tu={truoc?.hang ?? hang} den={hang} lau={220} /></b>Hàng</span>
        </div>
        <p className={`o-bang${xong ? " xong" : ""}`}>{(xong || soCon > 0) && <>= <b><SoChay tu={xong ? 0 : luc * khi * hang} den={xong ? dien.ket.diem : luc * khi * hang} lau={NHIP.tong} /></b></>}</p>
      </div>
      <div className="o-so">
        <p><b>{choi ? van.conLuot : "–"}</b>lượt còn</p>
        <p><b>{choi ? conGoi(van) : "–"}</b>còn gọi</p>
        <p className="o-loc"><b><HinhLoc />{dien?.ket.loai === "ngoi" ? buoc?.loc ?? van.loc : van.loc}</b><span>Lộc</span></p>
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
        <p className="vh-mota">{h.mota}</p>
        <p className="moc-man">Cần <b>{so(mocThang(van))}</b> điểm trong {soLuot(van)} lượt</p>
        {luat
          ? <p className="vh-luat"><b>{LUAT[luat].ten}.</b> {LUAT[luat].mota}{van.gheGay.length > 0 && ` Lần này là ghế ${van.gheGay.map(tenChi).join(", ")}.`}</p>
          : <p className="vh-truoc">Hội lớn cuối mùa sẽ gặp <b>{LUAT[van.luat[sapToi]].ten}</b>: {LUAT[van.luat[sapToi]].mota}</p>}
        <h3 className="vh-le">Chọn lệ hội tháng này</h3>
        <div className="chon-le">
          {van.leBay.map((le) => <button key={le} type="button" onClick={() => gui({ t: "vaoHoi", le })}><b>{LE[le].ten}</b><span><ToMau chu={LE[le].mota} /></span></button>)}
        </div>
        <ol className="nam" aria-label={`Tháng ${van.thang + 1} trong 12`}>{TEN_THANG.map((t, i) => <li key={t} className={`${i < van.thang ? "qua" : i === van.thang ? "nay" : ""}${i % 3 === 2 ? " lon" : ""}`} />)}</ol>
      </div>
    </section>
  );
}
const MA_THANG = ["thang-gieng", "thang-hai", "thang-ba", "thang-tu", "thang-nam", "thang-sau", "thang-bay", "thang-tam", "thang-chin", "thang-muoi", "thang-mot", "thang-chap"];

// ---------- Sân hội: 12 ghế và các con chờ ngoài cổng ----------

function Ghe({ so: s, la, lop = "", chu, cap = 0, nhan, bam }: { so: number; la?: { so: number; mau: Mau }; lop?: string; chu?: string; cap?: number; nhan?: string; bam?: () => void }) {
  const chung = {
    className: `ghe${la ? " ngoi-roi" : ""} ${lop}`,
    style: la && ({ "--nen": `url("${nenMau(la.mau)}")` } as CSSProperties),
    "aria-label": `Ghế ${tenChi(s)}${la ? `, ${tenLa(la)} đang ngồi` : ", còn trống"}`,
  };
  const trong = (
    <>
      <span className="ghe-la">
        <span className="ghe-mat"><img src={hinhCon(la?.so ?? s)} alt="" draggable={false} /></span>
        <b>{tenChi(la?.so ?? s)}{cap > 0 && <i>{cap + 1}</i>}</b>
      </span>
      {chu && <Noi chu={chu} />}
      {nhan && <span className="lh-nhan">{nhan}</span>}
    </>
  );
  return bam ? <button type="button" {...chung} onClick={bam}>{trong}</button> : <span role="img" {...chung}>{trong}</span>;
}

/** Nối các con trong mỗi hàng đã đủ. Chỉ vẽ ở khe giữa hai ghế để không che hình. */
function DuongNoi({ hang }: { hang: HangDu[] }) {
  const tam = (g: number) => [cotCua(g) * 100 + 50, hangCua(g) * 100 + 50];
  return (
    <svg className="duong-noi" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
      {hang.flatMap((d) => d.ghe.slice(1).map((g, i) => {
        const [x1, y1] = tam(d.ghe[i]);
        const [x2, y2] = tam(g);
        const o = (a: number, b: number, t: number) => a + (b - a) * t;
        // Đường đi xuống thì bắt đầu sát mép ghế, để không che bảng tên ở đáy.
        const tu = y1 === y2 ? 0.38 : 0.48;
        const net = `M${o(x1, x2, tu)} ${o(y1, y2, tu)}L${o(x1, x2, 0.62)} ${o(y1, y2, 0.62)}`;
        return <g key={`${d.ghe.join()}.${g}`} className={d.motMau ? "mot-mau" : ""}><path className="vien" d={net} /><path d={net} /></g>;
      }))}
    </svg>
  );
}

function SanHoi({ van, dien, khoa, gui, nhan, moiVao }: { van: Van; dien?: Dien; khoa: boolean; gui: Gui; nhan: (s: string) => void; moiVao: boolean }) {
  const l = van.luot;
  const buoc = dien?.ket.buoc[dien.i];
  const duoc = vaoDuoc(van);
  const go = conGo(van);
  const goi = conGoi(van);
  const quat = conQuat(van);
  const hang = hangDu(van);
  const trongHang = new Set(hang.flatMap((d) => d.ghe));
  const diem = l.luc * l.khi * l.hang;
  const du = l.thuTu.length > 0 && diem >= mocThang(van) - van.diem;
  const thay = laThayTruoc(van);
  const le = LE[van.le!];
  const s = nhinSan(van);
  // Bấm nút Gỡ rồi bấm con muốn gỡ, hoặc bấm thẳng vào con đó hai lần.
  const [cam, setCam] = useState(false);
  const [nham, setNham] = useState<number>();
  const dangGo = !khoa && go > 0 && cam;
  const chonGo = !khoa && nham !== undefined && l.ghe[nham] !== undefined ? nham : undefined;
  const thoi = () => {
    setCam(false);
    setNham(undefined);
  };
  const bamGhe = (g: number) => {
    if (dangGo || chonGo === g) {
      gui({ t: "go", ghe: g });
      thoi();
    } else if (!go) nhan("Hết lần gỡ trong lượt này");
    else setNham(g);
  };
  const goiCon = (id: number) => {
    gui({ t: "ngoi", la: id });
    thoi();
  };
  const quatCong = () => {
    if (gui({ t: "quat" })) thoi();
  };
  const chot = () => {
    if (gui({ t: "chot" })) thoi();
  };

  // Bàn phím: 1 2 3 để gọi con ngoài cổng, G để gỡ, Q để quạt, Enter để Chốt.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.repeat || document.querySelector("dialog[open]") || ((e.target as Element).closest?.("button, a") && e.key === "Enter")) return;
      const id = l.cong[Number(e.key) - 1];
      if (e.key === "Enter") chot();
      else if (e.key === "Escape") thoi();
      else if (e.key.toLowerCase() === "g" && go && l.thuTu.length) setCam(!cam);
      else if (e.key.toLowerCase() === "q" && quat) quatCong();
      else if (id !== undefined) goiCon(id);
    };
    document.addEventListener("keydown", phim);
    return () => document.removeEventListener("keydown", phim);
  });

  const loiNhac = (): ReactNode => {
    if (khoa) return null;
    if (dangGo) return "Bấm con muốn gỡ khỏi sân.";
    if (chonGo) return <>Bấm lần nữa để <b>gỡ {tenChi(laTheoId(van, l.ghe[chonGo]).so)}</b>.</>;
    if (du) return <>Đủ điểm qua hội rồi, <b>Chốt</b> thôi!</>;
    if (!l.thuTu.length) {
      if (van.vuaRoi) return <>Lượt trước: {van.vuaRoi.soHang} hàng, <b>{so(van.vuaRoi.diem)}</b> điểm.</>;
      return moiVao ? "Bấm một con để gọi vào ghế của nó." : <>Gọi được <b>{goi} con</b>.</>;
    }
    if (goi && quat && duoc.every((id) => cachVao(van, laTheoId(van, id))!.the)) return <>Toàn con trùng. <b>Quạt</b> để đổi cả cổng.</>;
    if (!goi) return go ? <>Đủ con rồi. <b>Gỡ</b> để đổi, hoặc <b>Chốt</b>.</> : <>Hết lượt gọi. <b>Chốt</b> thôi!</>;
    if (!duoc.length) return <>Không con nào vào được. <b>Chốt</b> thôi!</>;
    if (moiVao && l.thuTu.length < 3) return "Xếp đủ hàng dọc, xéo, ngang để nhân điểm.";
    return <>Còn gọi được <b>{goi} con</b>.</>;
  };
  const hangNay = buoc?.loai === "hang" ? hang.find((d) => d.ghe.join() === buoc.ghe!.join()) : undefined;
  const tenBuoc = buoc && { hang: hangNay && `${TEN_HANG[hangNay.loai]}${hangNay.motMau ? " một màu!" : "!"}`, luat: LUAT[luatNay(van) ?? "gio"].ten, tich: buoc.tich && TICH[buoc.tich].ten, le: le.ten, la: "", khach: "" }[buoc.loai];

  return (
    <section className="san-hoi">
      <div className="dong-le">
        <button type="button" className={buoc?.loai === "le" ? "nay" : ""} title={le.mota} onClick={() => nhan(`${le.ten}. ${le.mota}`)}>
          <b>{le.ten}</b><span className="le-mota">{le.mota}</span>{l.thuTu.length > 0 && le.toi && <i>{le.toi(s)}</i>}
        </button>
      </div>
      <div className={`ban-ghe${dangGo ? " cam-go" : ""}`}>
        {HANG_GHE.flat().map((g) => {
          const id = l.ghe[g];
          const la = id === undefined ? undefined : laTheoId(van, id);
          const nay = !!buoc?.ghe?.includes(g);
          const ke = keCungMau(van, g);
          const lop = [
            van.gheGay.includes(g) && "gay", !la && !khoa && goi > 0 && duoc.some((x) => gheCho(van, laTheoId(van, x)) === g) && "cho-ngoi",
            dien?.ket.loai === "ngoi" && l.thuTu.at(-1) === g && "vua-ngoi", nay && (buoc!.loai === "la" ? "nay" : "an-mung"), trongHang.has(g) && "kin", chonGo === g && "sap-go",
            ke.includes(g + 1) && "noi-ngang", ke.includes(g + 4) && "noi-doc",
          ].filter(Boolean).join(" ");
          return (
            <Ghe
              key={g} so={g} la={la} lop={lop} cap={la && luatNay(van) !== "co" ? van.cap[la.so] : 0} chu={nay && buoc!.loai === "la" ? buoc!.chu : undefined}
              nhan={chonGo === g ? "Gỡ?" : undefined} bam={la && !khoa ? () => bamGhe(g) : undefined}
            />
          );
        })}
        <DuongNoi hang={hang} />
        {tenBuoc && (buoc!.loai !== "le" || dien!.ket.loai !== "ngoi") && <p className={`hoan-ho ${buoc!.loai}${hangNay?.motMau ? " mot-mau" : ""}`} key={dien!.i}><span>{tenBuoc}</span><b>{buoc!.chu}</b></p>}
      </div>

      <div className="ben-lat">
        <div className={`la-lat n${l.cong.length}`} role="group" aria-label="Ngoài cổng">
          {l.cong.map((id) => {
            const x = laTheoId(van, id);
            const cach = cachVao(van, x);
            const trung = gheCho(van, x) === undefined;
            return (
              <LaHoi
                key={`${id}.${van.daLuot}`} la={x} cap={van.cap[x.so]} ran={10 + van.ran} lop={cach ? (cach.the ? "the-cho" : "") : "trung"}
                nhan={cach?.the ? "Thế, 1 gỡ" : trung ? "Trùng" : cach && cach.ghe !== x.so ? `Ghế ${tenChi(cach.ghe)}` : undefined}
                bam={khoa ? undefined : () => goiCon(id)} tat={!cach}
              />
            );
          })}
        </div>
        <div className="duoi-cong">
          <p className="loi-nhac" role="status">{loiNhac()}</p>
          {thay && <span className="thay-truoc" title="Tiên Tri thấy trước">Sắp tới <span className="hinh-co" style={nen(thay.mau)}><img src={hinhCon(thay.so)} alt="" /></span><b>{tenChi(thay.so)}</b></span>}
        </div>
      </div>

      <div className="nut-choi">
        <button className={`nut go${dangGo ? " goi" : ""}`} aria-pressed={dangGo} disabled={khoa || !go || !l.thuTu.length} onClick={() => { setCam(!cam); setNham(undefined); }}><HinhGo />{dangGo ? "Thôi" : "Gỡ"}<small>còn {go} lần</small></button>
        <button className="nut quat" title="Đổi cả các con ngoài cổng" disabled={khoa || !quat} onClick={quatCong}><HinhQuat />Quạt<small>còn {quat} lần</small></button>
        <button className={`nut chot${du ? " du" : ""}`} disabled={khoa || !l.thuTu.length} onClick={chot}>Chốt<small>{l.thuTu.length ? (du ? "qua hội!" : `${so(diem)} điểm`) : "lấy điểm"}</small></button>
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
  const tich = tichCo(van.khach);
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
          const nhacTich = buoc?.loai === "tich" && TICH[buoc.tich!].can.includes(k.id);
          return (
            <span className="cho-la" key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay || nhacTich ? " nay" : ""}${i === 0 && van.pha === "choi" && luatNay(van) === "im" ? " ngu" : ""}`} aria-label={`${KHACH[k.id].ten}. ${KHACH[k.id].mota}`} aria-expanded={soi === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bat(k.ma)}
                onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && xepLai(i, i + (e.key === "ArrowLeft" ? -1 : 1))}
              ><TheKhach3 id={k.id} k={k} van={van} /></button>
              {nay && <Noi chu={buoc.chu} />}
              {soi === k.ma && !keo && (
                <div className="bong">
                  <h3>{KHACH[k.id].ten}</h3>
                  <p><ToMau chu={KHACH[k.id].mota} /></p>
                  {dang && <p>Đang có <ToMau chu={dang} />.</p>}
                  <DongTich id={k.id} van={van} />
                  <button className="nut" onClick={() => gui({ t: "banKhach", ma: k.ma })}>Bán lấy {giaBanLai(k.gia)} Lộc</button>
                </div>
              )}
            </span>
          );
        })}
        {Array.from({ length: SO.choChieu - van.khach.length }, (_, i) => <span key={`t${i}`} className="o-trong" />)}
        {tich.length > 0 && <span className="tich-dang">{tich.map((t) => <b key={t}>{TICH[t].ten} {chuThem(TICH[t].them)}</b>)}</span>}
      </div>
    </section>
  );
}

/** Nhân vật này thuộc tích xưa nào, còn thiếu ai. */
function DongTich({ id, van }: { id: KhachId; van: Van }) {
  return DS_TICH.filter((t) => TICH[t].can.includes(id)).map((t) => {
    const thieu = TICH[t].can.filter((x) => x !== id && !van.khach.some((k) => k.id === x));
    return <p key={t} className={`dong-tich${thieu.length ? "" : " du"}`}>Tích {TICH[t].ten}: {thieu.length ? `thêm ${thieu.map((x) => KHACH[x].ten).join(", ")}` : "đủ người"}, Chốt được <ToMau chu={chuThem(TICH[t].them)} />.</p>;
  });
}

// ---------- Tổng kết, chợ, gói ----------

const dongThuong = (van: Van): [string, number][] => {
  const k = van.ketHoi!;
  return [["Thưởng qua hội", k.thuong], ["Hội to, gấp đôi mốc", k.to], [`Còn dư ${k.du} lượt`, k.du], [`Tiền lãi, cứ ${SO.laiMoi} Lộc để dành được 1`, k.lai], ["Nhân vật trên chiếu cho", k.khach]];
};

function TongKet({ van, gui }: { van: Van; gui: Gui }) {
  const dong = dongThuong(van);
  return (
    <section className="tong-ket">
      <h2>{van.ketHoi!.to ? "Hội to!" : "Hội vui!"} Qua tháng {TEN_THANG[van.thang]}</h2>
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

const HinhCo = ({ so: s, mau = "kim" }: { so: number; mau?: Mau }) => <span className="hinh-co" style={nen(mau)}><img src={hinhCon(s)} alt="" /></span>;
const moTaCo = (van: Van, s: number) => <>Lên cấp {van.cap[s] + 2}: mỗi lần {tenChi(s)} ngồi vào có thêm <ToMau chu={`+${SO.capLuc} Lực, +${SO.capKhi} Khí`} />.</>;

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
    const chung = { ma: m.ma, gia: giaThat(van, m.gia), goc: m.gia, ban: m.ban, loi: viSaoKhong(van, h), mua: () => gui(h) };
    if (m.loai === "khach") return { ...chung, hinh: <TheKhach3 id={m.id} />, ten: KHACH[m.id].ten, mota: <><ToMau chu={KHACH[m.id].mota} />{!m.ban && <DongTich id={m.id} van={van} />}</> };
    const ten = `Cỗ cho ${tenChi(m.so)}`;
    return { ...chung, hinh: <span className="the-co"><HinhCo so={m.so} /><b>{ten}</b><i>cấp {van.cap[m.so] + (m.ban ? 1 : 2)}</i></span>, ten, mota: m.ban ? `Đã lên cấp ${van.cap[m.so] + 1}.` : moTaCo(van, m.so) };
  });
  const goi = c.goi.map((g): HangCho => {
    const h: HanhDong = { t: "muaGoi", ma: g.ma };
    return { ma: g.ma, hinh: <HinhGoi3 id={g.id} />, ten: GOI[g.id].ten, mota: GOI[g.id].mota, gia: giaThat(van, g.gia), goc: g.gia, ban: g.ban, loi: viSaoKhong(van, h), mua: () => gui(h) };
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

function MoGoi({ van, gui }: { van: Van; gui: Gui }) {
  const g = van.goi!;
  const [hoa, setHoa] = useState<Hoa3>();
  const [mau, setMau] = useState<Mau>();
  const [la, setLa] = useState<number[]>([]);
  const boQua = <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy gì</button>;
  if (g.la.length) {
    const toiDa = CHON_TOI_DA[g.id]!;
    const h: HanhDong = { t: "lamLa", la, hoa, mau };
    const thieu = (g.hoa.length > 0 && !hoa) || (g.mau.length > 0 && !mau);
    const doi = (id: number) => {
      setLa(la.includes(id) ? la.filter((x) => x !== id) : [...la, id].slice(-toiDa));
      keuChon();
    };
    const viec = g.id === "goi-tien" ? "Tiễn" : g.id === "goi-hoa" ? `Gắn ${hoa ? HOA_1[hoa].ten : "hoa"} lên` : `Nhuộm ${mau ? TEN_MAU[mau] : ""}`;
    const thay = g.id === "goi-hoa" && hoa ? la.map((id) => laTheoId(van, id)).filter((l) => l.hoa) : [];
    return (
      <section className="mo-goi gan-hoa">
        <h2>{thieu ? (g.hoa.length ? "Chọn 1 bông hoa" : "Chọn 1 màu") : `Chọn tối đa ${toiDa} lá để ${g.id === "goi-tien" ? "tiễn khỏi bộ" : g.id === "goi-hoa" ? "gắn hoa" : "nhuộm"}`}</h2>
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
            return <LaHoi key={id} la={chon && mau ? { ...x, mau } : x} cap={van.cap[x.so]} ran={10 + van.ran} chon={chon} lop={chon ? "chon" : ""} bam={() => doi(id)} />;
          })}
        </div>
        <div className="nut-hang">
          {boQua}
          <button className="nut do" disabled={!!viSaoKhong(van, h)} onClick={() => gui(h)}>{la.length ? `${viec} ${la.length} lá` : "Chưa chọn lá"}</button>
        </div>
        {thay.length > 0 && <p className="thay-hoa">Hoa đang có trên {thay.map(tenLa).join(", ")} sẽ bị thay.</p>}
      </section>
    );
  }
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.co.map((s) => <article key={s} className="hang mo"><HinhCo so={s} /><div><h3>{tenChi(s)}</h3><p>{moTaCo(van, s)}</p><button className="nut do" onClick={() => gui({ t: "anCo", so: s })}>Đãi {tenChi(s)}</button></div></article>)}
        {g.laMoi.map((l) => (
          <article key={l.id} className="hang mo"><LaHoi la={l} /><div><h3>{tenChi(l.so)}</h3><p><ToMau chu={CON[l.so].tai} /></p>{l.hoa && <p><b>{HOA_1[l.hoa].ten}.</b> <ToMau chu={HOA[l.hoa].mota} /></p>}<button className="nut do" onClick={() => gui({ t: "themLa", la: l.id })}>Thêm vào bộ</button></div></article>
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
          <div><dt>Nhiều hàng nhất trong một lượt</dt><dd>{t.nhieuHang} hàng</dd></div>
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
      <p className="dem-mau">{DS_MAU.map((m) => <span key={m}><i className="mieng-mau" style={nen(m)} />{TEN_MAU[m]}: {van.bo.filter((l) => l.mau === m).length} lá</span>)}</p>
      <ul className="bang-bo">
        {CON_GIAP.map((c, i) => {
          const s = i + 1;
          return (
            <li key={s}>
              <h3>{c.chi}{van.cap[s] > 0 && <i>cấp {van.cap[s] + 1}</i>}</h3>
              <p><ToMau chu={s === 6 ? `+${10 + van.ran} Lực, lớn dần.` : CON[s].tai} /></p>
              <div>
                {van.bo.filter((l) => l.so === s).sort((a, b) => DS_MAU.indexOf(a.mau) - DS_MAU.indexOf(b.mau)).map((l) => (
                  <span key={l.id} className={daNgoi.has(l.id) ? "vang" : ""} title={moTaLa(l, van.cap[s])}><HinhCo so={s} mau={l.mau} />{(l.hoa || l.cong > 0) && <small>{[l.hoa && HOA_1[l.hoa].ten.replace("Hoa ", ""), l.cong > 0 && `+${l.cong}`].filter(Boolean).join(" ")}</small>}</span>
                ))}
              </div>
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
        <div><dt>Nhiều hàng nhất trong một lượt</dt><dd>{s.nhieuHang} hàng</dd></div>
      </dl>
      <h3>Nhân vật đã mời, {s.gap.length} trên {DS_KHACH.length}</h3>
      <div className="luoi so-khach">
        {DS_KHACH.map((id) => (
          <div key={id} className={s.gap.includes(id) ? "" : "chua"}>
            <TheKhach3 id={id} />
            <p>{s.gap.includes(id) ? <ToMau chu={KHACH[id].mota} /> : "Chưa mời lần nào."}</p>
          </div>
        ))}
      </div>
      <h3>Tích xưa đã gặp, {s.tich.length} trên {DS_TICH.length}</h3>
      <ul className="so-tich">
        {DS_TICH.map((t) => <li key={t} className={s.tich.includes(t) ? "" : "chua"}><b>{TICH[t].ten}</b> <ToMau chu={chuThem(TICH[t].them)} /><br />{TICH[t].can.map((id) => KHACH[id].ten).join(", ")}{s.tich.includes(t) && <i>{TICH[t].ke}</i>}</li>)}
      </ul>
    </>
  );
}

function Luat() {
  return (
    <div className="luat">
      <p>Mời các con giáp vào sân hội. Mỗi con có <b>đúng một ghế</b>, xếp sao cho đủ nhiều hàng.</p>
      <p className="cong-thuc"><b className="luc">Lực</b> × <b className="khi">Khí</b> × <b className="hang">Hàng</b> = điểm</p>
      <ol>
        <li><b>Gọi {SO.goi} con mỗi lượt.</b> Bấm một con ngoài cổng để nó vào ghế, trổ tài, cho Lực và Khí. Con đứng sát bên nó cũng đổi thành con khác, chỉ con ở xa đứng yên.</li>
        <li><b>Gỡ được {SO.go} lần mỗi lượt.</b> Bấm hai lần vào con đang ngồi để gỡ nó ra, rồi gọi con khác. Con trùng ngoài cổng thì bấm vào là thế chỗ con cũ, cũng tốn 1 lần gỡ. Gỡ con nào thì mất phần con đó góp.</li>
        <li><b>Quạt được {SO.quat} lần mỗi lượt.</b> Quạt là đổi hết {SO.cong} con đang chờ ngoài cổng thành con khác. Không tốn lượt gọi, cũng không tốn lần gỡ.</li>
        <li><b>Chốt</b> để lấy điểm. Đủ điểm trong {SO.luot} lượt là qua hội. Một ván có 12 hội từ tháng Giêng tới Giao Thừa.</li>
      </ol>
      <h3>Hàng nhân điểm</h3>
      <ul>
        <li><b>Hàng dọc</b> 3 con hoặc <b>hàng xéo</b> 3 con: <ToMau chu={`×${SO.nhanHang.doc} Hàng`} />.</li>
        <li><b>Hàng ngang</b> 4 con: <ToMau chu={`×${SO.nhanHang.ngang} Hàng`} />.</li>
        <li><b>Cả hàng cùng màu áo:</b> nhân thêm <ToMau chu={`×${SO.nhanMotMau} Hàng`} /> nữa.</li>
        <li>Các hàng nhân với nhau. Một con có thể nằm trong nhiều hàng, nên {SO.goi} con xếp khéo được tới 4 hàng.</li>
      </ul>
      <p><b>Ví dụ:</b> bạn có 200 Lực, 20 Khí, đủ 1 hàng dọc và 1 hàng ngang. Hàng là {SO.nhanHang.doc} × {SO.nhanHang.ngang} = {SO.nhanHang.doc * SO.nhanHang.ngang}, được 200 × 20 × {SO.nhanHang.doc * SO.nhanHang.ngang} = {so(4000 * SO.nhanHang.doc * SO.nhanHang.ngang)} điểm. Nếu hàng dọc đó cùng một màu thì được {so(4000 * SO.nhanHang.doc * SO.nhanHang.ngang * SO.nhanMotMau)} điểm.</p>
      <h3>Tăng thêm Khí</h3>
      <ul>
        <li><b>Cùng màu ngồi sát nhau</b> (trái, phải, trên, dưới): mỗi cặp cho <ToMau chu={`+${SO.khiKe} Khí`} />. Có năm màu áo: {DS_MAU.map((m) => TEN_MAU[m]).join(", ")}.</li>
        <li><b>Lệ hội:</b> đầu mỗi tháng bạn chọn 1 trong 3 lệ để nhắm tới.</li>
      </ul>
      <h3>Tài của mười hai con</h3>
      <ul className="tai-con">
        {CON_GIAP.map((c, i) => <li key={c.chi}><span className="hinh-co" style={nen(DS_MAU[i % 5])}><img src={hinhCon(i + 1)} alt="" /></span><p><b>{c.chi}, {CON[i + 1].biet.toLowerCase()}.</b> <ToMau chu={CON[i + 1].tai} /></p></li>)}
      </ul>
      <h3>Đi chợ</h3>
      <p>Có {DS_KHACH.length} nhân vật dân gian, tối đa {SO.choChieu} người ngồi trên chiếu, giúp suốt ván. Đủ người của một tích xưa, ví dụ Ngưu Lang và Chức Nữ, thì mỗi lần Chốt được thưởng lớn. Cỗ làm một con lên cấp. Hoa gắn lên lá, hũ nhuộm đổi màu áo, tiễn khách thì bỏ bớt lá.</p>
      <p>Tháng Ba, Sáu, Chín và Chạp là hội lớn, có thêm một trở ngại báo trước từ đầu mùa.</p>
      <p className="phu">Chơi bằng bàn phím: 1, 2, 3 để gọi con ngoài cổng, G để gỡ, Q để quạt, Enter để Chốt.</p>
    </div>
  );
}
