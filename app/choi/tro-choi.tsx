"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  BO_BAI, BOSS, CHUC_NANG, COMBO, DS_HOA, DS_NAP_AM, GOI, HANH, HOA, LA_NGU_HANH, NAP_AM, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG,
  QUA, TEN_HANG, TEN_HANH, TEN_MAN, THU_TU_COMBO, VAN, nhiHopVoi, giaMua, khiTheoLa, tenChi, tenCon, type GoiId, type NguHanhId,
} from "../../lib/giap/du-lieu.ts";
import { apDung, type BanChinh } from "../../lib/giap/chinh-sua.ts";
import { cacBo, tenBo, type Buoc, type KetQua, type La } from "../../lib/giap/cham-diem.ts";
import {
  baLaSapRut, bossChang, choChieu, choTui, congNapAm, giaBanLai, giaDoiHang, giaThat, laDem, laTheoId, lam, mocHienTai, mocMan, sangVanMoi, vanMoi, viSaoKhong, xemTruoc,
  type HanhDong, type Mon, type Van,
} from "../../lib/giap/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not } from "./am-thanh.ts";
import { HinhGoi, HinhLoc, HinhNapAm } from "./hinh.tsx";
import { NHOM, NHOM_CUA, boTrenTay, goiYTiep, type Bo, type LoaiNhom } from "../../lib/giap/goi-y.ts";
import { NHIP, lauBuoc, useSoChay } from "./nhip.ts";
import { DauNhom, LaBai, Noi, TheChucNang, TheHoa, TheNguHanh, ToMau, anh, anhCan, anhCon, anhSau, anhThe, datTranh, tenLa, type KhoTranh } from "./the-bai.tsx";
import { useBanMoi } from "./ban-moi.ts";
import { useTaiAnh } from "./tai-anh.ts";

const KHOA = "giap-van-1";
const KHOA_CAI = "giap-cai-dat";
const so = (n: number) => n.toLocaleString("vi-VN");

type Xep = "so" | "hanh";
type Dien = { kq: KetQua; la: La[]; i: number; sau: Van };
type Mo = "combo" | "bo" | "napAm" | "luat" | "boVan";
/** Lá trên chiếu hoặc trong túi đang mở bong bóng mô tả. */
type Soi = { loai: "khach" | "tui"; ma: number };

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

function xepTay(v: Van, kieu: Xep): Van {
  if (v.pha !== "choi") return v;
  const la = [...v.tay].map((id) => laTheoId(v, id));
  const h = (l: La) => HANH.indexOf(l.hanh);
  // Lá úp giữ ở cuối để không lộ nó là lá gì.
  const u = (l: La) => (l.up ? 1 : 0);
  la.sort((a, b) => u(a) - u(b) || (a.up ? 0 : kieu === "so" ? a.so - b.so || h(a) - h(b) : h(a) - h(b) || a.so - b.so));
  return lam(v, { t: "xepTay", la: la.map((l) => l.id) }).van;
}

export default function TroChoi({ tranh = {}, chinh = {} }: { tranh?: KhoTranh; chinh?: BanChinh }) {
  datTranh(tranh);
  const [van, setVan] = useState<Van>();
  const [sanSang, setSanSang] = useState(false);
  const [vaoBan, setVaoBan] = useState(false);
  const [chon, setChon] = useState<number[]>([]);
  const [dien, setDien] = useState<Dien>();
  const [mo, setMo] = useState<Mo>();
  const [soi, setSoi] = useState<Soi>();
  const [bao, setBao] = useState<string>();
  const [cai, setCai] = useState<{ xep: Xep; tieng: boolean; daXemLuat?: boolean; anGoiY?: boolean }>({ xep: "so", tieng: true });
  const denBao = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const v = doc<Van>(KHOA);
    if (v?.phienBan === 1) {
      apDung(v.chinh ?? {});
      setVan(sangVanMoi(v));
    }
    const c = doc<typeof cai>(KHOA_CAI);
    if (c) setCai(c);
    setSanSang(true);
  }, []);
  useEffect(() => {
    datAmThanh(cai.tieng);
    if (sanSang) ghi(KHOA_CAI, cai);
  }, [cai, sanSang]);

  const nhan = useCallback((s: string) => {
    setBao(s);
    clearTimeout(denBao.current);
    denBao.current = setTimeout(() => setBao(undefined), 2600);
  }, []);

  const batDau = () => {
    apDung(chinh);
    const v = vanMoi((Math.random() * 2 ** 31) | 0);
    ghi(KHOA, v);
    setVan(v);
    setChon([]);
    setDien(undefined);
    setMo(cai.daXemLuat ? undefined : "luat");
    setCai({ ...cai, daXemLuat: true });
    setVaoBan(true);
  };

  /** Mọi thay đổi của ván đi qua đây: làm, lưu, rồi vẽ lại. */
  const gui = useCallback((h: HanhDong) => {
    if (!van || dien) return false;
    const r = lam(van, h);
    if (r.loi) {
      nhan(r.loi);
      return false;
    }
    const sau = ["danh", "doi", "vaoMan", "xoay"].includes(h.t) ? xepTay(r.van, cai.xep) : r.van;
    ghi(KHOA, sau);
    if (h.t === "danh" && r.ketQua) {
      const la = van.tay.filter((id) => h.la.includes(id)).map((id) => ({ ...laTheoId(van, id), up: false }));
      setDien({ kq: r.ketQua, la, i: 0, sau });
      setChon([]);
      setSoi(undefined);
      return true;
    }
    if (["mua", "muaNapAm", "muaGoi", "banKhach", "banTui", "nhanThuong"].includes(h.t)) keuTien();
    if (h.t === "doi") not(1);
    if (h.t === "dungTui" || h.t === "chonGoi") [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    // Gắn hoa, xoay hành, xếp chiếu thì giữ nguyên các lá đang chọn để đánh tiếp luôn.
    if (["doi", "vaoMan", "nhanThuong", "roiCho"].includes(h.t)) setChon([]);
    if (["doi", "vaoMan", "nhanThuong", "roiCho", "dungTui", "banKhach", "banTui", "xoay"].includes(h.t)) setSoi(undefined);
    setVan(sau);
    return true;
  }, [van, dien, cai.xep, nhan]);

  // Diễn lại từng bước chấm điểm.
  useEffect(() => {
    if (!dien) return;
    const { kq, i, sau } = dien;
    if (i < kq.buoc.length) {
      not(i);
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), lauBuoc(i));
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    else if (sau.pha !== "choi") keuThang();
    else not(7, 0, 0.6);
    const t = setTimeout(() => {
      setVan(sau);
      setDien(undefined);
    }, NHIP.chayTong + (sau.pha === "choi" ? NHIP.nghi : NHIP.nghiHetMan));
    return () => clearTimeout(t);
  }, [dien]);

  const daTai = useTaiAnh(sanSang, [...anhCan(), ...(van ? anhTrenBan(van) : [])], anhSau());
  const [voNgay, setVoNgay] = useState(false);

  if (!sanSang) return <main className="giap" />;
  if (!van || !vaoBan) {
    return <ManMo van={van} batDau={batDau} tiep={() => setVaoBan(true)} />;
  }

  if (daTai < 1 && !voNgay) return <DangBay phan={daTai} voNgay={() => setVoNgay(true)} />;

  const xepLai = (xep: Xep) => {
    setCai({ ...cai, xep });
    if (dien) return;
    const v = xepTay(van, xep);
    ghi(KHOA, v);
    setVan(v);
  };
  const tinh = tinhHinh(van, dien, chon);

  return (
    <main className={`giap ban-lon pha-${van.pha}`}>
      <Chieu van={van} dien={dien} chon={chon} soi={soi} setSoi={setSoi} gui={gui} />
      <div className="san">
        {van.pha === "chonMan" && <ChonMan van={van} gui={gui} />}
        {van.pha === "choi" && <BanChoi van={van} dien={dien} tinh={tinh} chon={chon} setChon={setChon} gui={gui} nhan={nhan} xep={cai.xep} xepLai={xepLai} moBo={() => setMo("bo")} goiYBat={!cai.anGoiY} doiGoiY={() => setCai({ ...cai, anGoiY: !cai.anGoiY })} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi van={van} gui={gui} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} choiLai={batDau} />}
      </div>
      <BangBen van={van} dien={dien} tinh={tinh} moBang={setMo} tieng={cai.tieng} doiTieng={() => setCai({ ...cai, tieng: !cai.tieng })} />
      {mo === "combo" && <Bang ten="Các combo" dong={() => setMo(undefined)}><BangCombo van={van} /></Bang>}
      {mo === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
      {mo === "napAm" && <Bang ten="Nạp âm đã mua" dong={() => setMo(undefined)}><BangNapAm van={van} /></Bang>}
      {mo === "luat" && <Bang ten="Cách chơi" dong={() => setMo(undefined)}><Luat /></Bang>}
      {mo === "boVan" && (
        <Bang ten="Bỏ ván này?" dong={() => setMo(undefined)}>
          <p>Ván đang chơi sẽ mất và bạn bắt đầu lại từ chặng 1.</p>
          <div className="nut-hang"><button className="nut" onClick={() => setMo(undefined)}>Chơi tiếp</button><button className="nut do" onClick={batDau}>Bắt đầu ván mới</button></div>
        </Bang>
      )}
      <p className={`bao${bao ? " hien" : ""}`} role="status">{bao}</p>
    </main>
  );
}

// ---------- Những gì đang diễn ra trên bàn ----------

type Tinh = { laChon: La[]; coUp: boolean; kq?: KetQua; buoc?: Buoc; xong: boolean; nhac: ReactNode };

/** Bộ đang chọn hoặc đang chấm điểm. Bàn chơi và bảng bên trái cùng đọc từ đây. */
function tinhHinh(van: Van, dien: Dien | undefined, chon: number[]): Tinh {
  if (van.pha !== "choi") return { laChon: [], coUp: false, xong: false, nhac: "" };
  const laChon = dien ? [] : van.tay.filter((id) => chon.includes(id)).map((id) => laTheoId(van, id));
  const coUp = laChon.some((l) => l.up);
  const kq = dien?.kq ?? (laChon.length && !coUp ? xemTruoc(van, chon) : undefined);
  const buoc = dien?.kq.buoc[Math.min(dien.i, dien.kq.buoc.length - 1)];
  const xong = !!dien && dien.i >= dien.kq.buoc.length;

  let nhac: ReactNode = "Chọn từ 1 đến 5 lá để đánh, hoặc đổi lấy lá mới.";
  if (coUp) nhac = "Có lá úp nên chưa biết điểm.";
  else if (kq) {
    const an = (dien?.la ?? laChon).length - kq.anDiem.length;
    const mot = laChon.length === 1 ? laChon[0] : undefined;
    const nho = van.khach.filter((k) => (k.id === "chu-cuoi" || k.id === "thach-sanh") && kq.buoc.some((b) => b.loai === "khach" && b.ma === k.ma)).map((k) => k.id);
    const thua = nho.includes("thach-sanh") ? `${an} lá thừa cộng Lực nhờ ${CHUC_NANG["thach-sanh"].ten}.` : `${an} lá thừa không ăn điểm.`;
    nhac = mot?.hoa ? `${HOA[mot.hoa].ten}: ${HOA[mot.hoa].mota}` : kq.giaiHan.length ? `Đã giải luật của ${kq.giaiHan.map(tenChi).join(" và ")}.` : an > 0 ? thua : "Mọi lá đều ăn điểm.";
  }
  return { laChon, coUp, kq, buoc, xong, nhac };
}

// ---------- Mở đầu ----------

/** Tranh của những thẻ đang nằm trên bàn, cần có ngay khi chơi tiếp ván cũ. */
const anhTrenBan = (v: Van) => [
  ...v.khach.flatMap((k) => anhThe("chucNang", k.id)),
  ...[...v.tui, ...(v.cho?.mon ?? []), ...(v.goi?.mon ?? [])].flatMap((m) => anhThe(m.loai, m.id)),
  ...bossChang(v).map(anhCon),
];

function DangBay({ phan, voNgay }: { phan: number; voNgay: () => void }) {
  const [lau, setLau] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLau(true), 8000);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className="giap dang-bay">
      <h2>Đang bày bài</h2>
      <div className="moc" role="progressbar" aria-label="Đang tải hình" aria-valuenow={Math.round(phan * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${phan})` }} /></div>
      {lau && <button className="nut" onClick={voNgay}>Mạng chậm, vào chơi luôn</button>}
    </main>
  );
}

function ManMo({ van, batDau, tiep }: { van?: Van; batDau: () => void; tiep: () => void }) {
  const dang = van && van.pha !== "thua" && van.pha !== "thang" ? van : undefined;
  return (
    <main className="giap mo-dau">
      <div className="mo-chu">
        <h1>Giáp</h1>
        <p>Ghép con giáp, gom ngũ hành, qua 8 chặng với 24 màn. Màn Đêm của mỗi chặng có một con giáp đứng gác.</p>
        <section className="chon-bo">
          <img src={anh("khung/mat-sau.webp")} alt="" width={440} height={617} />
          <div>
            <h2>{BO_BAI[0].ten}</h2>
            <p>{BO_BAI[0].mota}</p>
          </div>
        </section>
        <div className="nut-hang">
          {dang && <button className="nut do" onClick={tiep}>Chơi tiếp chặng {dang.chang + 1}, màn {TEN_MAN[dang.man]}</button>}
          <button className={`nut${dang ? "" : " do"}`} onClick={batDau}>Ván mới</button>
        </div>
      </div>
      <div className="mo-tranh" aria-hidden="true">
        {[["thuy", 9], ["hoa", 1], ["moc", 5]].map(([h, s], i) => <img key={i} src={anh(`the/${h}-${s}.webp`)} alt="" />)}
      </div>
    </main>
  );
}

// ---------- Bảng bên trái: chặng, điểm, Lực và Khí ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;

function BangBen({ van, dien, tinh, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; tinh: Tinh; moBang: (l: Mo) => void; tieng: boolean; doiTieng: () => void }) {
  const { kq, buoc, xong, coUp } = tinh;
  const banMoi = useBanMoi();
  const moc = mocHienTai(van);
  const trongMan = van.pha === "choi" || van.pha === "tongKet";
  const diem = trongMan ? van.diem + (xong ? dien!.kq.diem : 0) : 0;
  const boss = van.pha === "choi" && laDem(van) ? bossChang(van) : [];
  // Trước khi đánh chỉ hiện Lực, Khí gốc của combo. Phần lá bài và lá chức năng cộng thêm chỉ lộ ra lúc chấm.
  const { luc, khi } = buoc ?? kq?.buoc[0] ?? { luc: 0, khi: 0 };
  const truoc = dien && !xong ? dien.kq.buoc[dien.i - 1] : undefined;
  const dai = (n: number) => (so(n).length > 5 ? "dai" : "");
  return (
    <aside className="ben">
      <div className={`o-man m${van.man}`}>
        <b>Chặng {van.chang + 1}<small>/{VAN.soChang}</small></b>
        <span className="ba-man">
          Màn {TEN_MAN[van.man]}
          <span className="cham-man" role="img" aria-label={`Màn ${van.man + 1} trong ${TEN_MAN.length}`}>{TEN_MAN.map((t, i) => <i key={t} className={i < van.man ? "qua" : i === van.man ? "nay" : ""} />)}</span>
        </span>
      </div>
      <div className="o-diem">
        <p><b><SoChay tu={xong ? van.diem : diem} den={diem} lau={NHIP.chayTong} /></b> <span>/ {so(moc)} điểm</span></p>
        <div className="moc" role="progressbar" aria-label="Điểm của màn" aria-valuenow={diem} aria-valuemin={0} aria-valuemax={moc}><i style={{ transform: `scaleX(${Math.min(1, diem / moc)})` }} /></div>
      </div>
      {boss.length > 0 && (
        <div className={`o-boss${boss.length > 1 ? " hai" : ""}`}>
          {boss.map((b) => (
            <div key={b} className={kq?.giaiHan.includes(b) ? "giai" : ""}>
              <img src={anh(`con/${b}.webp`)} alt="" />
              <p><b>{tenChi(b)} gác đêm.</b> {luatBoss(van, b)} <em>Giải bằng {tenChi(nhiHopVoi(b))}.</em></p>
            </div>
          ))}
        </div>
      )}
      <div className="o-tinh" aria-live="polite">
        <h2 className={kq && !coUp && cacBo(kq).length > 1 ? "hai" : undefined}>
          {coUp ? "Lá úp" : kq ? tenBo(kq) : van.pha === "choi" ? "Chọn bài" : "Lực × Khí"}
          {kq && !coUp && <small>{cacBo(kq).map((c) => `cấp ${(van.cap[c] ?? 0) + 1}`).join(" + ")}</small>}
        </h2>
        <div className="phep">
          <span className={`o-luc ${dai(luc)}`} key={`l${buoc?.luc}`}><b><SoChay tu={truoc?.luc ?? luc} den={luc} lau={NHIP.chaySo} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${dai(khi)}`} key={`k${buoc?.khi}`}><b><SoChay tu={truoc?.khi ?? khi} den={khi} lau={NHIP.chaySo} /></b>Khí</span>
        </div>
        <p className={`o-bang${xong ? " xong" : ""}`}>{kq && xong ? <>= <b style={{ animationDelay: `${NHIP.chayTong}ms` }}><SoChay tu={0} den={kq.diem} lau={NHIP.chayTong} /></b></> : null}</p>
        <p className="nhac">{tinh.nhac}</p>
      </div>
      <div className="o-so">
        <p><b>{van.pha === "choi" ? van.conDanh - (dien ? 1 : 0) : "–"}</b>lần đánh</p>
        <p><b>{van.pha === "choi" ? van.conDoi : "–"}</b>lần đổi</p>
        <p className="o-loc"><b><HinhLoc />{van.loc}</b><span>Lộc</span></p>
      </div>
      {van.napAm.length > 0 && (
        <button type="button" className="ds-nap-am" onClick={() => moBang("napAm")} aria-label={`Xem ${van.napAm.length} nạp âm đã mua`}>
          {van.napAm.map((id) => {
            const nay = !xong && buoc?.nap === id;
            return <span key={id} className={nay ? "nay" : undefined} title={`${NAP_AM[id].ten}: ${NAP_AM[id].mota}`}><HinhNapAm id={id} />{nay && <Noi chu={buoc.chu} />}</span>;
          })}
        </button>
      )}
      {banMoi && <button className="ban-moi" onClick={() => location.reload()}>Game có bản mới, bấm để tải lại</button>}
      <nav>
        <ChongBai van={van} mo={() => moBang("bo")} />
        <button onClick={() => moBang("combo")}>Combo</button>
        <button onClick={() => moBang("luat")}>Cách chơi</button>
        <button onClick={doiTieng} aria-pressed={tieng}>{tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
        <button onClick={() => moBang("boVan")}>Ván mới</button>
      </nav>
    </aside>
  );
}

/** Chồng bài úp. Bấm vào để xem cả bộ, lá nào đã ra khỏi chồng thì mờ đi. */
function ChongBai({ van, mo }: { van: Van; mo: () => void }) {
  const con = van.pha === "choi" ? van.rut.length : van.bo.length;
  return (
    <button type="button" className="chong" onClick={mo} aria-label={`Xem bộ bài, còn ${con} trên ${van.bo.length} lá`} title="Xem bộ bài">
      <img src={anh("khung/mat-sau.webp")} alt="" draggable={false} />
      <span>{con}/{van.bo.length}</span>
    </button>
  );
}

// ---------- Chọn màn ----------

const luatBoss = (van: Van, b: number) => (b === 5 && van.hanhCam ? `Hành ${TEN_HANH[van.hanhCam]} không được tính Khí.` : BOSS[b].luat);

function ChonMan({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const boss = bossChang(van);
  return (
    <section className="chon-man">
      {TEN_MAN.map((ten, i) => {
        const nay = i === van.man;
        const qua = i < 2 ? QUA[van.qua[i]] : undefined;
        return (
          <article key={ten} className={`man m${i}${nay ? " nay" : ""}${i < van.man ? " qua" : ""}`}>
            <h2>Màn {ten}</h2>
            <p className="moc-man"><b>{so(mocMan(van, i))}</b> điểm</p>
            <p className="thuong">Thưởng {VAN.thuongMan[i]} Lộc</p>
            {i === 2 && (
              <div className="gac">
                <div className="con-gac">{boss.map((b) => <img key={b} src={anh(`con/${b}.webp`)} alt={`${tenCon(b)} gác đêm`} />)}</div>
                {boss.map((b) => (
                  <p key={b}><b>{tenChi(b)} gác đêm.</b> {luatBoss(van, b)} Đánh kèm {tenChi(nhiHopVoi(b))} ({tenCon(nhiHopVoi(b))}) thì lần đó giải được luật này.</p>
                ))}
              </div>
            )}
            {nay ? <button className="nut do" onClick={() => gui({ t: "vaoMan" })}>Vào màn</button> : <span className="cho-luot">{i < van.man ? "Đã qua" : "Chưa tới"}</span>}
            {qua && i >= van.man && (
              <div className="bo-qua">
                <p><b>{qua.ten}:</b> {qua.mota}</p>
                {nay && <button className="nut nhe" onClick={() => gui({ t: "boQua" })}>Bỏ qua màn, lấy quà</button>}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

// ---------- Bàn chơi ----------

function BanChoi({ van, dien, tinh, chon, setChon, gui, nhan, xep, xepLai, moBo, goiYBat, doiGoiY }: {
  van: Van; dien?: Dien; tinh: Tinh; chon: number[]; setChon: (c: number[]) => void; gui: (h: HanhDong) => void; nhan: (s: string) => void; xep: Xep; xepLai: (x: Xep) => void; moBo: () => void; goiYBat: boolean; doiGoiY: () => void;
}) {
  const { buoc, xong } = tinh;
  const sap = baLaSapRut(van);
  // Mỗi lá giữ nguyên chỗ trong trang, chỉ đổi vị trí --i, nên xếp lại hay đánh bài thì lá trượt chứ không nhảy.
  const tay = van.tay.map((id, i) => ({ l: laTheoId(van, id), i })).filter(({ l }) => !dien?.la.some((x) => x.id === l.id)).sort((a, b) => a.l.id - b.l.id);

  const bam = (id: number) => {
    if (dien) return;
    if (chon.includes(id)) setChon(chon.filter((x) => x !== id));
    else if (chon.length >= VAN.chonToiDa) return nhan(`Chọn tối đa ${VAN.chonToiDa} lá`);
    else setChon([...chon, id]);
    keuChon();
  };
  const [giu, setGiu] = useState<number>();
  useEffect(() => {
    if (giu === undefined) return;
    const dong = () => setGiu(undefined);
    document.addEventListener("pointerdown", dong);
    document.addEventListener("keydown", dong);
    return () => {
      document.removeEventListener("pointerdown", dong);
      document.removeEventListener("keydown", dong);
    };
  }, [giu]);
  const laGiu = dien ? undefined : tay.find(({ l }) => l.id === giu && !l.up)?.l;
  const dsBo = useMemo(() => boTrenTay(van.tay.map((id) => laTheoId(van, id))), [van]);
  const ghep = useMemo(() => goiYTiep(dien ? [] : dsBo, chon), [dien, dsBo, chon]);

  return (
    <section className="ban-choi">
      <div className="mat-ban">
        <div className="danh-ra">
          {dien?.la.map((l) => {
            const an = dien.kq.anDiem.includes(l.id);
            const nay = !xong && (buoc?.loai === "la" || buoc?.loai === "hanh") && buoc.ma === l.id;
            return <LaBai key={l.id} la={l} bay={`vao${an ? "" : " thua"}${nay || (!xong && buoc?.cung?.includes(l.id)) ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} />;
          })}
        </div>
        {!dien && <BoTrenTay van={van} ds={dsBo} chon={chon} setChon={setChon} bat={goiYBat} doi={doiGoiY} />}
        <div className="rut">
          {sap.length > 0 && <div className="sap"><span>Sắp rút</span>{sap.map((l) => <LaBai key={l.id} la={{ ...l, up: false }} />)}</div>}
          <ChongBai van={van} mo={moBo} />
        </div>
        {laGiu && (
          <div className="xem-la" role="status">
            <h3>{tenLa(laGiu)}</h3>
            <p>Con {tenCon(laGiu.so)}, số {laGiu.so}{laGiu.cong > 0 && `, đã cộng thêm ${laGiu.cong}`}.</p>
            <p>{laGiu.hoa ? <><b>{HOA[laGiu.hoa].ten}.</b> <ToMau chu={HOA[laGiu.hoa].mota} /></> : "Lá này chưa có hoa."}</p>
          </div>
        )}
      </div>
      <div className="tay-bai" style={{ "--n": van.tay.length } as CSSProperties}>
        {tay.map(({ l, i }) => {
          const nay = !xong && buoc?.loai === "tay" && buoc.ma === l.id;
          return <LaBai key={l.id} la={l} kieu={{ "--i": i, zIndex: i } as CSSProperties} chon={chon.includes(l.id)} goiY={ghep.get(l.id)} bay={`chia${nay ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} onClick={() => bam(l.id)} onGiu={() => setGiu(l.id)} tat={!!dien} />;
        })}
      </div>
      <div className="nut-choi">
        <button className="nut" disabled={!!dien || !chon.length || van.conDoi < 1} onClick={() => gui({ t: "doi", la: chon })}>Đổi bài<small>còn {van.conDoi} lần</small></button>
        <div className="xep" role="group" aria-label="Xếp bài">
          <button aria-pressed={xep === "so"} onClick={() => xepLai("so")}>Theo số</button>
          <button aria-pressed={xep === "hanh"} onClick={() => xepLai("hanh")}>Theo hành</button>
        </div>
        <button className="nut do" disabled={!!dien || !chon.length} onClick={() => gui({ t: "danh", la: chon })}>Đánh<small>còn {van.conDanh - (dien ? 1 : 0)} lần</small></button>
      </div>
    </section>
  );
}

/** Các combo có sẵn trên tay, mỗi loại lấy bộ cao điểm nhất, nhiều nhất 4 loại đứng đầu. Bấm vào thì chọn luôn các lá của bộ đó. */
function BoTrenTay({ van, ds, chon, setChon, bat, doi }: { van: Van; ds: Bo[]; chon: number[]; setChon: (c: number[]) => void; bat: boolean; doi: () => void }) {
  const cac = useMemo(() => {
    if (!bat) return [];
    const nhat = new Map<string, { bo: Bo; diem: number }>();
    for (const bo of ds) {
      const { diem } = xemTruoc(van, bo.la.map((l) => l.id));
      if (diem > (nhat.get(bo.combo)?.diem ?? -1)) nhat.set(bo.combo, { bo, diem });
    }
    return THU_TU_COMBO.flatMap((c) => nhat.get(c)?.bo ?? []).slice(0, 4);
  }, [van, ds, bat]);
  if (!bat) return <div className="bo-tay"><button className="an-goi-y" onClick={doi}>Hiện bộ có sẵn trên tay</button></div>;
  return (
    <div className="bo-tay">
      <p className={cac.length ? "co" : undefined}>{cac.length ? "Trên tay có sẵn" : "Chưa có bộ nào, thử đổi vài lá"}</p>
      {cac.map(({ combo, la }) => {
        const ids = la.map((l) => l.id);
        const dang = ids.length === chon.length && ids.every((id) => chon.includes(id));
        return (
          <button
            key={combo} className="bo-san" aria-pressed={dang}
            onClick={() => {
              setChon(dang ? [] : ids);
              keuChon();
            }}
          >
            {NHOM_CUA[combo]?.map((g) => <DauNhom key={g} loai={g} so={la.find((l) => NHOM[g].find((n) => n.includes(l.so))!.every((s) => la.some((x) => x.so === s)))!.so} />)}
            {COMBO[combo].ten}
          </button>
        );
      })}
      <button className="an-goi-y" onClick={doi}>Ẩn</button>
    </div>
  );
}

// ---------- Chiếu hoa: lá chức năng và túi ----------

type Keo = { ma: number; tu: number; den: number; dx: number; dy: number; buoc: number };

function Chieu({ van, dien, chon, soi, setSoi, gui }: { van: Van; dien?: Dien; chon: number[]; soi?: Soi; setSoi: (s?: Soi) => void; gui: (h: HanhDong) => boolean }) {
  const buoc = dien && dien.i < dien.kq.buoc.length ? dien.kq.buoc[dien.i] : undefined;
  const trong = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => <span key={`t${i}`} className="o-trong" />);
  const [keo, setKeo] = useState<Keo>();
  const cam = useRef<{ ma: number; i: number; x: number; y: number; buoc: number }>(undefined);
  const vuaKeo = useRef(false);
  const ref = useRef<HTMLElement>(null);

  // Bấm ra ngoài thì đóng bong bóng, trừ khi đang chọn lá trên tay để gắn hoa.
  useEffect(() => {
    if (!soi) return;
    const bam = (e: Event) => {
      const o = e.target as Element;
      if (!ref.current?.contains(o) && !o.closest(".tay-bai, .xep")) setSoi(undefined);
    };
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
    if (dien || e.button !== 0) return;
    const o = e.currentTarget.closest(".khach")!.children;
    const buoc = o.length > 1 ? (o[1] as HTMLElement).offsetLeft - (o[0] as HTMLElement).offsetLeft : e.currentTarget.offsetWidth;
    cam.current = { ma, i, x: e.clientX, y: e.clientY, buoc };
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
  const tha = () => {
    cam.current = undefined;
    if (!keo) return;
    if (keo.den !== keo.tu) {
      const ma = van.khach.map((k) => k.ma);
      ma.splice(keo.den, 0, ...ma.splice(keo.tu, 1));
      gui({ t: "xepKhach", ma });
    }
    setKeo(undefined);
  };
  const huy = () => {
    cam.current = undefined;
    setKeo(undefined);
  };
  const lech = (i: number): CSSProperties | undefined => {
    if (!keo) return;
    if (i === keo.tu) return { transform: `translate(${keo.dx}px, ${keo.dy}px) rotate(3deg)`, transition: "none", zIndex: 9 };
    const d = i > keo.tu && i <= keo.den ? -1 : i < keo.tu && i >= keo.den ? 1 : 0;
    return { transform: `translateX(${d * keo.buoc}px)` };
  };
  const bat = (s: Soi) => {
    if (vuaKeo.current) return void (vuaKeo.current = false);
    if (!dien) setSoi(soi?.ma === s.ma ? undefined : s);
  };

  return (
    <section className="chieu" ref={ref} aria-label="Chiếu và túi">
      <div className={`khach${keo ? " keo" : ""}`}>
        {van.khach.map((k, i) => {
          const nay = buoc?.loai === "khach" && buoc.ma === k.ma;
          return (
            <span className="cho-la" key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay ? " nay" : ""}`} aria-label={`${CHUC_NANG[k.id].ten}. ${CHUC_NANG[k.id].mota}`} aria-expanded={soi?.ma === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bat({ loai: "khach", ma: k.ma })}
                onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && gui({ t: "chuyenKhach", ma: k.ma, huong: e.key === "ArrowLeft" ? -1 : 1 })}
              ><TheChucNang id={k.id} tich={k.tich} /></button>
              {nay && <Noi chu={buoc.chu} />}
              {soi?.ma === k.ma && !keo && <BongKhach van={van} k={k} chon={chon} gui={gui} />}
            </span>
          );
        })}
        {trong(choChieu(van) - van.khach.length)}
        <span className="nhan-o">Chiếu {van.khach.length}/{choChieu(van)}</span>
      </div>
      <div className="tui">
        {van.tui.map((d) => (
          <span className="cho-la" key={d.ma}>
            <button className="ngoi" aria-label={tenMon(d)} aria-expanded={soi?.ma === d.ma} onClick={() => bat({ loai: "tui", ma: d.ma })}><TheMon m={d} /></button>
            {soi?.ma === d.ma && <BongTui van={van} d={d} chon={chon} gui={gui} />}
          </span>
        ))}
        {trong(choTui(van) - van.tui.length)}
        <span className="nhan-o">Túi {van.tui.length}/{choTui(van)}</span>
      </div>
    </section>
  );
}

/** Lý do chưa dùng được lá lên tay bài, tính theo số lá đang chọn. */
const lyDoTay = (van: Van, chon: number[]) => (van.pha !== "choi" ? "Vào màn, chọn 1 lá trên tay rồi mới dùng được." : chon.length !== 1 ? "Chọn đúng 1 lá trên tay." : undefined);

function BongKhach({ van, k, chon, gui }: { van: Van; k: Van["khach"][number]; chon: number[]; gui: (h: HanhDong) => boolean }) {
  const c = CHUC_NANG[k.id];
  const tich = k.id === "thanh-giong" ? ` Đang cho ${k.tich} Khí.` : k.id === "thuy-tinh" ? ` Đang cho ${k.tich} Lực.` : "";
  const xoay: HanhDong = { t: "xoay", la: chon.length === 1 ? chon[0] : -1 };
  const loi = lyDoTay(van, chon) ?? viSaoKhong(van, xoay);
  return (
    <div className="bong">
      <h3>{c.ten}</h3>
      <p><ToMau chu={c.mota + tich} /></p>
      {k.id === "xoay-can-khon" && <><button className="nut do" disabled={!!loi} onClick={() => gui(xoay)}>{loi ? "Xoay lá" : `Xoay ${tenLa(laTheoId(van, chon[0]))}`}</button>{loi && <p className="phu">{loi}</p>}</>}
      <button className="nut" onClick={() => gui({ t: "banKhach", ma: k.ma })}>Bán lấy {giaBanLai(k.gia)} Lộc</button>
    </div>
  );
}

function BongTui({ van, d, chon, gui }: { van: Van; d: Van["tui"][number]; chon: number[]; gui: (h: HanhDong) => boolean }) {
  const hoa = d.loai === "hoa";
  const la = chon.length === 1 ? laTheoId(van, chon[0]) : undefined;
  const loi = hoa ? lyDoTay(van, chon) ?? (la?.up ? "Lá úp chưa gắn được." : undefined) : undefined;
  return (
    <div className="bong">
      <h3>{tenMon(d)}</h3>
      <p>{moTaMon(van, d)}</p>
      <button className="nut do" disabled={!!loi} onClick={() => gui({ t: "dungTui", ma: d.ma, laGan: la?.id })}>{!hoa ? "Dùng" : loi || !la ? "Gắn hoa" : `Gắn lên ${tenLa(la)}`}</button>
      {loi ? <p className="phu">{loi}</p> : hoa && la?.hoa && <p className="phu">Sẽ thay {HOA[la.hoa].ten} đang có.</p>}
      <button className="nut" onClick={() => gui({ t: "banTui", ma: d.ma })}>Bán lấy 1 Lộc</button>
    </div>
  );
}

function NangCap({ van, id }: { van: Van; id: NguHanhId }) {
  return <>{LA_NGU_HANH[id].nang.map((c) => <span key={c} className="dong">{COMBO[c].ten} cấp {(van.cap[c] ?? 0) + 2}: <ToMau chu={`+${COMBO[c].capLuc} Lực, +${COMBO[c].capKhi} Khí`} /></span>)}</>;
}

// ---------- Tổng kết, chợ, gói ----------

function TongKet({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const k = van.ketMan!;
  const dong: [string, number][] = [["Thưởng qua màn", k.thuong], [`Còn dư ${k.danhDu} lần đánh`, k.danhDu], [`Tiền lãi, cứ ${VAN.laiMoi} Lộc để dành được 1`, k.lai], [CHUC_NANG["co-tam"].ten, k.tam], ["Nạp âm thưởng thêm", k.napAm]];
  return (
    <section className="tong-ket">
      <h2>Qua màn {TEN_MAN[van.man]}</h2>
      <p>{k.cocCuu ? `${CHUC_NANG["coc-kien-troi"].ten} đã cứu màn này rồi rời chiếu.` : <>Đạt <b>{so(van.diem)}</b> trên mốc {so(mocHienTai(van))} điểm.</>}</p>
      <dl>{dong.filter(([, n], i) => n > 0 || i === 0).map(([t, n]) => <div key={t}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {dong.reduce((s, [, n]) => s + n, 0)} Lộc, vào chợ</button>
    </section>
  );
}

/** Lá bày bán hoặc lá trong túi, cách hiện như nhau. */
type Vat = Mon | Van["tui"][number];
const moTaMon = (van: Van, m: Vat): ReactNode => (m.loai === "chucNang" ? <ToMau chu={CHUC_NANG[m.id].mota} /> : m.loai === "hoa" ? <ToMau chu={HOA[m.id].mota} /> : <NangCap van={van} id={m.id} />);
const tenMon = (m: Vat) => (m.loai === "chucNang" ? CHUC_NANG[m.id].ten : m.loai === "hoa" ? HOA[m.id].ten : `Lá ${LA_NGU_HANH[m.id].ten}`);
const TheMon = ({ m }: { m: Vat }) => (m.loai === "chucNang" ? <TheChucNang id={m.id} /> : m.loai === "hoa" ? <TheHoa id={m.id} /> : <TheNguHanh id={m.id} />);

const moTaGoi = (van: Van, id: GoiId) => {
  const them = congNapAm(van, "goi");
  return them ? `${GOI[id].mota} Thêm ${them} lá nhờ nạp âm.` : GOI[id].mota;
};

function HangBan({ hinh, ten, mota, gia, goc, ban, loi, mua }: { hinh: ReactNode; ten: string; mota: ReactNode; gia: number; goc: number; ban?: boolean; loi?: string; mua: () => void }) {
  return (
    <article className={`hang${ban ? " da-ban" : ""}`}>
      {hinh}
      <div>
        <h3>{ten}</h3>
        <p>{mota}</p>
        <button className="nut" disabled={ban || loi === "Không đủ Lộc"} onClick={mua}>{ban ? "Đã mua" : gia === 0 ? "Lấy, miễn phí" : <>Mua {gia} Lộc{gia < goc && <s>{goc}</s>}</>}</button>
      </div>
    </article>
  );
}

function Cho({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const c = van.cho!;
  const doi = giaDoiHang(van);
  return (
    <section className="cho">
      <div className="cho-dau">
        <h2>Chợ phiên</h2>
        <button className="nut" disabled={van.loc < doi} onClick={() => gui({ t: "doiHang" })}>Đổi hàng, {doi} Lộc</button>
        <button className="nut do" onClick={() => gui({ t: "roiCho" })}>Sang màn tiếp</button>
      </div>
      <div className="quay">
        {c.mon.map((m) => <HangBan key={m.ma} hinh={<TheMon m={m} />} ten={tenMon(m)} mota={moTaMon(van, m)} gia={giaThat(van, m.gia, m.loai)} goc={m.gia} ban={m.ban} loi={viSaoKhong(van, { t: "mua", ma: m.ma })} mua={() => gui({ t: "mua", ma: m.ma })} />)}
        {c.goi.map((g) => <HangBan key={g.ma} hinh={<HinhGoi id={g.id} co="hinh-goi" />} ten={GOI[g.id].ten} mota={moTaGoi(van, g.id)} gia={giaThat(van, g.gia, "goi")} goc={g.gia} ban={g.ban} loi={viSaoKhong(van, { t: "muaGoi", ma: g.ma })} mua={() => gui({ t: "muaGoi", ma: g.ma })} />)}
        {c.napAm && <HangBan hinh={<span className="hinh-nap-am"><HinhNapAm id={c.napAm.id} /></span>} ten={NAP_AM[c.napAm.id].ten} mota={<><ToMau chu={NAP_AM[c.napAm.id].mota} /> Nạp âm giữ đến hết ván.</>} gia={giaThat(van, giaMua("nap-am", c.napAm.id), "napAm")} goc={giaMua("nap-am", c.napAm.id)} ban={c.napAm.ban} loi={viSaoKhong(van, { t: "muaNapAm" })} mua={() => gui({ t: "muaNapAm" })} />}
      </div>
    </section>
  );
}

function MoGoi({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const g = van.goi!;
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.mon.map((m) => (
          <article key={m.ma} className="hang mo"><TheMon m={m} /><div><h3>{tenMon(m)}</h3><p>{moTaMon(van, m)}</p><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: m.ma })}>{m.loai === "hoa" ? "Cất vào túi" : m.loai === "nguHanh" ? "Dùng ngay" : "Mời lên chiếu"}</button></div></article>
        ))}
        {g.la.map((l) => (
          <article key={l.id} className="hang mo"><LaBai la={l} /><div><h3>{tenLa(l)}</h3><p>{l.hoa ? `Mang ${HOA[l.hoa].ten}. ${HOA[l.hoa].mota}` : `Con ${tenCon(l.so)}, số ${l.so}.`}</p><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: l.id })}>Thêm vào bộ</button></div></article>
        ))}
      </div>
      <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy gì</button>
    </section>
  );
}

function KetVan({ van, choiLai }: { van: Van; choiLai: () => void }) {
  const thang = van.pha === "thang";
  const con = laDem(van) ? bossChang(van) : [];
  const t = van.thongKe;
  return (
    <section className={`ket-van${thang ? " thang" : ""}`}>
      <div className="con-gac">{(thang ? [5] : con.length ? con : [4]).map((b) => <img key={b} src={anh(`con/${b}.webp`)} alt="" />)}</div>
      <div>
        <h2>{thang ? "Qua trọn 8 chặng" : `Dừng ở chặng ${van.chang + 1}, màn ${TEN_MAN[van.man]}`}</h2>
        <p>{thang ? "Bạn đã qua đêm Giao Thừa. Cả 12 con giáp chịu thua." : `Đạt ${so(van.diem)} trên ${so(mocHienTai(van))} điểm.`}</p>
        <dl>
          <div><dt>Số màn đã qua</dt><dd>{t.soMan}</dd></div>
          <div><dt>Số bộ đã đánh</dt><dd>{t.bo}</dd></div>
          <div><dt>Bộ cao nhất{t.boCao ? `, ${t.boCao}` : ""}</dt><dd>{so(t.diemCao)}</dd></div>
        </dl>
        <button className="nut do" onClick={choiLai}>Chơi ván mới</button>
      </div>
    </section>
  );
}

// ---------- Các bảng tra cứu ----------

function Bang({ ten, children, chan, dong }: { ten: string; children: ReactNode; chan?: ReactNode; dong: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} className="bang-noi" aria-label={ten} onCancel={(e) => { e.preventDefault(); dong(); }} onClick={(e) => e.target === ref.current && dong()}>
      <div className="trong">
        <header><h2>{ten}</h2><button className="nut nhe" onClick={dong}>Đóng</button></header>
        <div className="than">{children}</div>
        {chan && <footer>{chan}</footer>}
      </div>
    </dialog>
  );
}

function BangCombo({ van }: { van: Van }) {
  return (
    <>
      <p>Một lần đánh tính được một combo con giáp, kèm {COMBO.dongHanh.ten} nếu đủ 5 lá cùng hành. Không có {COMBO.dongHanh.ten} thì mỗi lá ăn điểm cùng hành, từ lá thứ hai, cộng thêm 1 Khí.</p>
      <table>
        <thead><tr><th>Combo</th><th>Cấp</th><th>Lực</th><th>Khí</th><th>Đã đánh</th></tr></thead>
        <tbody>
          {THU_TU_COMBO.map((c) => {
            const cap = van.cap[c] ?? 0;
            const x = COMBO[c];
            const khi = x.khi + cap * x.capKhi;
            return <tr key={c}><td><b>{x.ten}</b><span>{x.mota}</span></td><td>{cap + 1}</td><td>{x.luc + cap * x.capLuc}</td><td>{khiTheoLa(c) ? khi + 1 : khi}</td><td>{van.soLan[c] ?? 0}</td></tr>;
          })}
        </tbody>
      </table>
    </>
  );
}

function BangNapAm({ van }: { van: Van }) {
  return (
    <>
      <p>Có tác dụng đến hết ván, không chiếm chỗ trên chiếu. Các nạp âm cùng tác dụng thì cộng dồn.</p>
      <ul className="bang-nap-am">
        {van.napAm.map((id) => <li key={id}><HinhNapAm id={id} /><div><h3>{NAP_AM[id].ten}</h3><p className="phu">{NAP_AM[id].nghia}</p><p><ToMau chu={NAP_AM[id].mota} /></p></div></li>)}
      </ul>
    </>
  );
}

function BangBo({ van }: { van: Van }) {
  const con = new Set(van.pha === "choi" ? van.rut : van.bo.map((l) => l.id));
  return (
    <>
      {van.pha === "choi" && <p>Lá mờ là lá đã ra khỏi chồng rút trong màn này. Còn {van.rut.length} lá chưa rút.</p>}
      {HANH.map((h) => {
        const ds = van.bo.filter((l) => l.hanh === h).sort((a, b) => a.so - b.so);
        return <section key={h} className="hang-bo"><h3>{TEN_HANH[h]}, {ds.length} lá</h3><div className="luoi">{ds.map((l) => <LaBai key={l.id} la={{ ...l, up: false }} bay={con.has(l.id) ? "" : "mo"} />)}</div></section>;
      })}
    </>
  );
}

function Luat() {
  const nhom = (loai: LoaiNhom, ds: number[][]) => (
    <span className="cac-nhom">{ds.map((n) => <span key={n[0]}><DauNhom loai={loai} so={n[0]} />{n.map(tenCon).join(", ")}</span>)}</span>
  );
  return (
    <div className="luat">
      <h3>Chơi trong 3 bước</h3>
      <ol>
        <li><b>Bấm một lá.</b> Những lá sáng viền và hiện ký hiệu là lá ghép được với nó. Chưa quen thì bấm thẳng vào tên bộ ở giữa bàn, game chọn lá giúp bạn.</li>
        <li><b>Bấm Đánh</b> để ăn điểm, hoặc <b>Đổi bài</b> để bỏ các lá đang chọn và rút lá mới.</li>
        <li><b>Gom đủ điểm của màn</b> trong 4 lần đánh là qua màn, rồi vào chợ mua thẻ để mạnh hơn. Thiếu điểm thì ván kết thúc.</li>
      </ol>
      <h3>Cách tính điểm</h3>
      <p><b>Điểm = Lực × Khí.</b> Mỗi combo có Lực, Khí gốc, hiện ra ngay khi bạn chọn đủ bộ. Khi đánh, từng lá ăn điểm cộng số in trên lá vào Lực. Các lá cùng hành, từ lá thứ hai, mỗi lá cộng 1 Khí. Sau đó lá chức năng cộng thêm.</p>
      <p>Màu nền cho biết hành: vàng là Kim, xanh lá là Mộc, xanh xám là Thủy, đỏ gạch là Hỏa, nâu là Thổ.</p>
      <h3>Combo con giáp</h3>
      <ul>
        <li><b>{COMBO.nhiHop.ten}</b>, ký hiệu tròn. Hai cặp cùng lúc là <b>{COMBO.songNhi.ten}</b>, cả 4 lá ăn điểm và +{COMBO.songNhi.khi} Khí.{nhom("nhi", NHOM_NHI_HOP)}</li>
        <li><b>{COMBO.tamHop.ten}</b>, ký hiệu tam giác.{nhom("tam", NHOM_TAM_HOP)}</li>
        <li><b>{COMBO.tuXung.ten}</b>, ký hiệu vuông.{nhom("xung", NHOM_TU_XUNG)}</li>
      </ul>
      <p>Các ký hiệu này đúng hình và màu in trên lá. Khi bạn chọn lá, game chỉ hiện ký hiệu trên những lá ghép được trọn bộ với các lá đang chọn.</p>
      <p>Không ghép được bộ nào thì là <b>{COMBO.docHanh.ten}</b>, chỉ một lá ăn điểm. Nếu các lá ghép được nhiều bộ, game tính bộ đứng cao hơn trong bảng Combo.</p>
      <h3>{COMBO.dongHanh.ten} và {COMBO.nguQuy.ten}</h3>
      <p><b>{COMBO.dongHanh.ten}:</b> 5 lá cùng hành, hành nào cũng được, có sẵn {COMBO.dongHanh.khi} Khí. Nếu trong 5 lá đó có combo con giáp thì được tính cả hai.</p>
      <p><b>{COMBO.nguQuy.ten}:</b> 5 lá cùng một con vật, được cộng thêm {COMBO.nguQuy.khi} Khí. Bộ này rất hiếm. Từ 2 đến 4 lá cùng con vật thì không thành combo.</p>
      <h3>Giữa các màn</h3>
      <p>Dùng Lộc mua lá chức năng để ngồi lên chiếu, lá ngũ hành để nâng combo, lá hoa để gắn lên lá bài. Có {DS_HOA.length} loại hoa, mỗi loại một tác dụng.</p>
      <p>Hoa mua về nằm trong Túi. Vào màn, chọn 1 lá trên tay, bấm vào hoa rồi bấm Gắn. Hoa theo lá đó đến hết ván. Nhấn giữ một lá để xem lại tác dụng của hoa.</p>
      <p>Mỗi chặng chợ bày một nạp âm, mua một lần rồi có tác dụng đến hết ván. Có {DS_NAP_AM.length} nạp âm. Bấm vào hàng hình tròn để xem lại các nạp âm đã mua.</p>
      <p>Lá trên chiếu tính từ trái sang phải. Kéo thả để đổi chỗ.</p>
      <p>Màn Đêm có con giáp đứng gác với luật riêng. Đánh kèm con Nhị Hợp với nó thì lần đánh đó không bị luật ấy.</p>
    </div>
  );
}
