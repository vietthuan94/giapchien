"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  CHUC_NANG as CHUC_NANG_1, HOA as HOA_1, LA_NGU_HANH, NHOM_NHI_HOP, TEN_HANH, TEN_MAN, VONG_SINH, hanhSinhRa, tenCon, type Hanh, type HoaId,
} from "../../../lib/giap/du-lieu.ts";
import {
  BOSS, CHUC_NANG, DS_NAP_AM, GIA_NAP_AM, GOI, HOA, NAP_AM, QUA, SO, conCungDau, dauCua, motaNguHanh,
} from "../../../lib/giap2/du-lieu.ts";
import {
  baLaSapRut, bossChang, giaBanLai, giaDoiHang, giaThat, goiYDoan, gocLuot, laDem, laTheoId, lam, mocHienTai, mocMan, noiMoiLa, themLa, tenKhach, vanMoi, viSaoKhong, xetDoan,
  type HanhDong, type KetQua, type La, type Mon, type Van,
} from "../../../lib/giap2/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not } from "../am-thanh.ts";
import { useBanMoi } from "../ban-moi.ts";
import { ChonBo } from "../chon-bo.tsx";
import { HinhGoi, HinhLoc, HinhNapAm } from "../hinh.tsx";
import { NHIP, lauBuoc, useSoChay } from "../nhip.ts";
import { useTaiAnh } from "../tai-anh.ts";
import { DauNhom, Noi, TheChucNang, TheHoa, TheNguHanh, ToMau, anh, anhCon, anhSau, anhThe, datTranh, type KhoTranh } from "../the-bai.tsx";
import { LaRuoc, VongHanh, anhNen, tenLa } from "./la-ruoc.tsx";

const KHOA = "giap2-van-1";
const KHOA_CAI = "giap2-cai-dat";
const so = (n: number) => n.toLocaleString("vi-VN");

type Xep = "hanh" | "doi";
type Dien = { kq: KetQua; ids: number[]; i: number; truoc: Van; sau: Van };
type Mo = "sucManh" | "bo" | "napAm" | "luat" | "boVan";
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

function xepTay(v: Van, kieu: Xep): Van {
  if (v.pha !== "choi") return v;
  const h = (l: La) => VONG_SINH.indexOf(l.hanh);
  const la = v.tay.map((id) => laTheoId(v, id)).sort((a, b) => (kieu === "hanh" ? h(a) - h(b) || dauCua(a.so) - dauCua(b.so) : dauCua(a.so) - dauCua(b.so) || h(a) - h(b)));
  return lam(v, { t: "xepTay", la: la.map((l) => l.id) }).van;
}

const anhCan = () => [
  ...VONG_SINH.map(anhNen), ...Array.from({ length: 12 }, (_, i) => anhCon(i + 1)), ...NHOM_NHI_HOP.map((n) => anh(`khung/dau/nhi-${Math.min(...n)}.webp`)),
  ...["mat-sau", "thuong", "quy", "hiem", "hoa-sac", ...Object.keys(LA_NGU_HANH)].map((k) => anh(`khung/${k}.webp`)),
];
const anhTrenBan = (v: Van) => [
  ...v.khach.flatMap((k) => anhThe("chucNang", k.id)),
  ...[...(v.cho?.mon ?? []), ...(v.goi?.mon ?? [])].flatMap((m) => anhThe(m.loai, m.id)),
];

export default function TroChoi({ tranh }: { tranh: KhoTranh }) {
  datTranh(tranh);
  const [van, setVan] = useState<Van>();
  const [sanSang, setSanSang] = useState(false);
  const [vaoBan, setVaoBan] = useState(false);
  const [chon, setChon] = useState<number[]>([]); // các lá đã đứng vào đoàn, đúng thứ tự
  const [dien, setDien] = useState<Dien>();
  const [mo, setMo] = useState<Mo>();
  const [soi, setSoi] = useState<number>();
  const [bao, setBao] = useState<string>();
  const [cai, setCai] = useState<{ xep: Xep; tieng: boolean; daXemLuat?: boolean }>({ xep: "hanh", tieng: true });
  const denBao = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const v = doc<Van>(KHOA);
    if (v?.phienBan === 1) setVan(v);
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
  const gui = useCallback<Gui>((h) => {
    if (!van || dien) return false;
    const r = lam(van, h);
    if (r.loi) {
      nhan(r.loi);
      return false;
    }
    const sau = ["danh", "doi", "vaoMan"].includes(h.t) ? xepTay(r.van, cai.xep) : r.van;
    ghi(KHOA, sau);
    if (h.t === "danh" && r.ketQua) {
      setDien({ kq: r.ketQua, ids: h.la, i: 0, truoc: van, sau });
      setChon([]);
      setSoi(undefined);
      return true;
    }
    if (["mua", "muaNapAm", "muaGoi", "banKhach", "nhanThuong"].includes(h.t)) keuTien();
    if (h.t === "doi") not(1);
    if (h.t === "ganHoa" || h.t === "chonGoi") [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    if (["vaoMan", "nhanThuong", "roiCho"].includes(h.t)) setChon([]);
    if (h.t !== "xepKhach") setSoi(undefined);
    setVan(sau);
    return true;
  }, [van, dien, cai.xep, nhan]);

  // Diễn lại từng bước chấm điểm.
  useEffect(() => {
    if (!dien) return;
    const { kq, i, sau } = dien;
    if (i < kq.buoc.length) {
      if (kq.buoc[i].loai === "vong") [0, 2, 4, 5, 7].forEach((b, j) => not(b + 5, j * 0.05));
      else not(i);
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), kq.buoc[i].loai === "vong" ? NHIP.combo : lauBuoc(i));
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
  if (!van || !vaoBan) return <ManMo van={van} batDau={batDau} tiep={() => setVaoBan(true)} />;
  if (daTai < 1 && !voNgay) return <DangBay phan={daTai} voNgay={() => setVoNgay(true)} />;

  const doiXep = () => {
    const xep = cai.xep === "hanh" ? "doi" : "hanh";
    setCai({ ...cai, xep });
    const v = xepTay(van, xep);
    ghi(KHOA, v);
    setVan(v);
  };

  return (
    <main className={`giap giap2 ban-lon pha-${van.pha}`}>
      <Chieu van={van} dien={dien} soi={soi} setSoi={setSoi} gui={gui} />
      <div className="san" key={van.pha}>
        {van.pha === "chonMan" && <ChonMan van={van} gui={gui} />}
        {van.pha === "choi" && <BanChoi key={`${van.chang}.${van.man}`} van={van} dien={dien} chon={chon} setChon={setChon} gui={gui} nhan={nhan} xep={cai.xep} doiXep={doiXep} moBo={() => setMo("bo")} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi key={van.maKe} van={van} gui={gui} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} choiLai={batDau} />}
      </div>
      <BangBen van={van} dien={dien} chon={chon} moBang={setMo} tieng={cai.tieng} doiTieng={() => setCai({ ...cai, tieng: !cai.tieng })} />
      {mo === "sucManh" && <Bang ten="Sức mạnh của đoàn" dong={() => setMo(undefined)}><BangSucManh van={van} /></Bang>}
      {mo === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
      {mo === "napAm" && <Bang ten="Nạp âm đã mua" dong={() => setMo(undefined)}><BangNapAm van={van} /></Bang>}
      {mo === "luat" && <Bang ten="Cách chơi Giáp 2" dong={() => setMo(undefined)}><Luat /></Bang>}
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

// ---------- Mở đầu ----------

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

const laMau = (so: number, hanh: Hanh): La => ({ id: so, so, hanh, cong: 0 });

function ManMo({ van, batDau, tiep }: { van?: Van; batDau: () => void; tiep: () => void }) {
  const dang = van && van.pha !== "thua" && van.pha !== "thang" ? van : undefined;
  return (
    <main className="giap giap2 mo-dau">
      <div className="mo-chu">
        <h1>Giáp</h1>
        <ChonBo dang={2} />
        <div className="nut-hang">
          {dang && <button className="nut do" onClick={tiep}>Chơi tiếp chặng {dang.chang + 1}, màn {TEN_MAN[dang.man]}</button>}
          <button className={`nut${dang ? "" : " do"}`} onClick={batDau}>Ván mới</button>
        </div>
      </div>
      <div className="mo-tranh mo-doan" aria-hidden="true">
        {([[5, "moc"], [7, "hoa"], [2, "tho"], [10, "kim"], [9, "thuy"]] as [number, Hanh][]).map(([s, h]) => <LaRuoc key={s} la={laMau(s, h)} />)}
      </div>
    </main>
  );
}

// ---------- Bảng bên ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;

function BangBen({ van, dien, chon, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; chon: number[]; moBang: (l: Mo) => void; tieng: boolean; doiTieng: () => void }) {
  const banMoi = useBanMoi();
  const kq = dien?.kq;
  const xong = !!dien && dien.i >= dien.kq.buoc.length;
  const buoc = dien?.kq.buoc[Math.min(dien.i, dien.kq.buoc.length - 1)];
  const truoc = dien && !xong ? dien.kq.buoc[dien.i - 1] : undefined;
  // Trước khi đánh chỉ hiện Lực, Khí gốc. Phần cộng thêm chỉ lộ ra lúc chấm.
  const goc = !dien && van.pha === "choi" && chon.length ? gocLuot(van, chon) : undefined;
  const { luc, khi } = buoc ?? goc ?? { luc: 0, khi: 0 };
  const dai = kq?.dai ?? goc?.dai;
  const noi = kq?.noi ?? goc?.noi;
  const moc = mocHienTai(van);
  const diem = van.pha === "choi" || van.pha === "tongKet" ? van.diem + (xong ? kq!.diem : 0) : 0;
  const boss = van.pha === "choi" && laDem(van) ? bossChang(van) : [];
  const giai = (b: number) => kq?.giaiHan.includes(b) ?? chon.some((id) => dauCua(laTheoId(van, id).so) === dauCua(b));
  const co = (n: number) => (so(n).length > 5 ? "dai" : "");
  return (
    <aside className="ben">
      <div className={`o-man m${van.man}`}>
        <b>Chặng {van.chang + 1}<small>/{SO.soChang}</small></b>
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
            <div key={b} className={giai(b) ? "giai" : ""}>
              <img src={anhCon(b)} alt="" />
              <p><b>{tenCon(b)} gác đêm.</b> {luatBoss(van, b)} <em>Có <DauNhom loai="nhi" so={b} /> trong lượt thì được tha.</em></p>
            </div>
          ))}
        </div>
      )}
      <div className="o-tinh" aria-live="polite">
        <h2>
          {xong && <span className="diem-luot">= {so(kq!.diem)}</span>}
          {dai ? `Đoàn ${dai} lá` : van.pha === "choi" ? "Xếp đoàn" : "Lực × Khí"}
          {dai && !xong ? <small>{noi ? "nối tiếp" : van.doan.la.length ? "đoàn mới" : "mở đoàn"}{van.capDoan > 0 && `, cấp ${van.capDoan + 1}`}</small> : null}
        </h2>
        <div className="phep">
          <span className={`o-luc ${co(luc)}`} key={`l${buoc?.luc}`}><b><SoChay tu={truoc?.luc ?? luc} den={luc} lau={NHIP.chaySo} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${co(khi)}`} key={`k${buoc?.khi}`}><b><SoChay tu={truoc?.khi ?? khi} den={khi} lau={NHIP.chaySo} /></b>Khí</span>
        </div>
        <p className={`o-bang${xong ? " xong" : ""}`}>{xong ? <>= <b style={{ animationDelay: `${NHIP.chayTong}ms` }}><SoChay tu={0} den={kq!.diem} lau={NHIP.chayTong} /></b></> : null}</p>
      </div>
      <div className="o-so">
        <p><b>{van.pha === "choi" ? van.conDanh - (dien ? 1 : 0) : "–"}</b>lượt đánh</p>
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
        <button onClick={() => moBang("sucManh")}>Sức mạnh</button>
        <button onClick={() => moBang("luat")}>Cách chơi</button>
        <button onClick={doiTieng} aria-pressed={tieng}>{tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
        <button onClick={() => moBang("boVan")}>Ván mới</button>
      </nav>
    </aside>
  );
}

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

const luatBoss = (van: Van, b: number) => (b === 5 && van.hanhCam ? `Lá ${TEN_HANH[van.hanhCam]} không cho Lực.` : BOSS[b]);

function ChonMan({ van, gui }: { van: Van; gui: Gui }) {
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
            <p className="thuong">Thưởng {SO.thuongMan[i]} Lộc</p>
            {i === 2 && (
              <div className="gac">
                <div className="con-gac">{boss.map((b) => <img key={b} src={anhCon(b)} alt={`${tenCon(b)} gác đêm`} />)}</div>
                {boss.map((b) => (
                  <p key={b}><b>{tenCon(b)} gác đêm.</b> {luatBoss(van, b)} Lượt nào có lá mang dấu <DauNhom loai="nhi" so={b} /> ({conCungDau(b).map(tenCon).join(", ")}) thì được tha luật này.</p>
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

// ---------- Bàn chơi: đoàn rước trên bàn, tay bài bên dưới ----------

function BanChoi({ van, dien, chon, setChon, gui, nhan, xep, doiXep, moBo }: {
  van: Van; dien?: Dien; chon: number[]; setChon: (c: number[]) => void; gui: Gui; nhan: (s: string) => void; xep: Xep; doiXep: () => void; moBo: () => void;
}) {
  const [bo, setBo] = useState<number[]>(); // đang chọn lá để đổi
  const [giu, setGiu] = useState<number>();
  const buoc = dien && dien.i < dien.kq.buoc.length ? dien.kq.buoc[dien.i] : undefined;
  const trenBan = dien?.ids ?? chon;
  const laBan = trenBan.map((id) => laTheoId(van, id));
  const sap = baLaSapRut(van);

  useEffect(() => {
    if (giu === undefined) return;
    const dong = () => setGiu(undefined);
    document.addEventListener("pointerdown", dong);
    return () => document.removeEventListener("pointerdown", dong);
  }, [giu]);

  // Lá nào đứng được vào đoàn, lá nào nối tiếp được đoàn cũ.
  const noiDuoc = useMemo(() => new Map(van.tay.map((id) => [id, chon.includes(id) ? false : chon.length ? !!themLa(van, chon, id) : xetDoan(van, [id]).noi])), [van, chon]);
  const goc = trenBan.length ? gocLuot(van, trenBan) : undefined;
  const coDuoi = van.doan.la.length > 0;
  const dut = coDuoi && !!goc && !goc.noi;
  const duoi = van.doan.la.slice(-4).map((id) => laTheoId(van, id));
  const conNoi = [...noiDuoc.values()].some(Boolean);

  /** Hành đang cần: sau lá cuối của đoàn đang xếp, hoặc sau đoàn trên bàn. */
  const cuoi = laBan.at(-1) ?? duoi.at(-1);
  const can = dien || bo ? undefined : !cuoi || noiMoiLa(van, cuoi) ? "moi" as const : trenBan.length >= SO.danhToiDa ? undefined : hanhSinhRa(cuoi.hanh);
  // Ô sẽ khép vòng, tính từ độ dài đoàn hiện tại.
  const daDi = goc?.dai ?? van.doan.dai;
  const oVong = goc?.vong ? -1 : trenBan.length + SO.vong - (daDi % SO.vong) - 1;

  const loiNhac = (): ReactNode => {
    if (dien) return dien.kq.noi ? "Đoàn nối tiếp." : "";
    if (bo) return `Chọn tối đa ${SO.doiToiDa} lá muốn bỏ, rồi bấm Đổi.`;
    if (!chon.length) return coDuoi ? (conNoi ? <>Bấm lá <b>sáng viền</b> để nối tiếp đoàn.</> : "Không nối được đoàn cũ: đổi bài, hoặc mở đoàn mới.") : "Bấm một lá để mở đoàn.";
    if (chon.length >= SO.danhToiDa) return "Đủ 5 lá, bấm Đánh.";
    if (dut) return <><b>Đoàn cũ bị đứt</b>, đếm lại từ đầu.</>;
    return conNoi ? <>Bấm lá <b>sáng viền</b> để nối thêm.</> : "Hết lá nối được. Đánh, hoặc Đổi bài.";
  };

  const bam = (id: number) => {
    if (dien) return;
    if (bo) {
      if (chon.includes(id)) return nhan("Lá này đang đứng trong đoàn");
      if (!bo.includes(id) && bo.length >= SO.doiToiDa) return nhan(`Đổi tối đa ${SO.doiToiDa} lá`);
      setBo(bo.includes(id) ? bo.filter((x) => x !== id) : [...bo, id]);
      return keuChon();
    }
    if (chon.includes(id)) return rutLai(id);
    const moi = themLa(van, chon, id);
    if (!moi) return nhan(xetDoan(van, [...chon, id]).loi ?? "Lá này không nối được");
    setChon(moi);
    not(moi.length - 1);
  };
  /** Bấm lá trong đoàn thì lá đó và các lá sau nó về lại tay. Lá đầu thì chỉ mình nó về. */
  const rutLai = (id: number) => {
    const i = chon.indexOf(id);
    setChon(i === 0 ? chon.slice(1) : chon.slice(0, i));
    keuChon();
  };
  const goiY = () => {
    const hay = goiYDoan(van, chon);
    if (hay.length > chon.length) {
      setChon(hay);
      not(hay.length);
    } else nhan("Không nối dài hơn được, thử Đổi bài");
  };
  const doi = () => {
    if (!bo) return setBo([]);
    if (gui({ t: "doi", la: bo })) setBo(undefined);
  };

  const dauBan = new Set(laBan.map((l) => dauCua(l.so)));
  const demDau = (l: La) => laBan.filter((x) => dauCua(x.so) === dauCua(l.so)).length;
  const tay = van.tay.map((id, i) => ({ l: laTheoId(van, id), i })).filter(({ l }) => !dien?.ids.includes(l.id)).sort((a, b) => a.l.id - b.l.id);
  // Điện thoại chia tay bài làm hai hàng, hàng trên nhiều hơn hoặc bằng hàng dưới.
  const cot = Math.ceil(van.tay.length / 2);
  const cho = (i: number) => ({ "--i": i, "--o": i % cot, "--hang": Math.floor(i / cot), "--rong": i < cot ? cot : van.tay.length - cot, zIndex: i }) as CSSProperties;
  const laGiu = dien ? undefined : tay.find(({ l }) => l.id === giu)?.l;
  const lopTay = (l: La) => (bo ? (bo.includes(l.id) ? "se-bo" : chon.includes(l.id) ? "da-xep" : "") : chon.includes(l.id) ? "da-xep" : noiDuoc.get(l.id) ? "ghep" : chon.length ? "khong-noi" : "");

  return (
    <section className="ban-choi" style={{ "--cot": Math.max(4, cot) } as CSSProperties}>
      <div className="mat-ban">
        <div className="ban-doan">
          <div className="dau-ban">
            {coDuoi && (
              <div className={`duoi-doan${dut ? " dut" : ""}`} aria-label={`Đoàn đang có ${van.doan.dai} lá`}>
                {duoi.map((l, i) => <LaRuoc key={`${l.id}.${i}`} la={l} />)}
                <span>{dut ? "Đứt" : `${van.doan.dai} lá`}</span>
              </div>
            )}
            <VongHanh can={can} />
          </div>
          <div className="hang-doan">
            {Array.from({ length: SO.danhToiDa }, (_, i) => {
              const l = laBan[i];
              if (!l) return <span key={i} className={`o-doan${i === oVong ? " khep" : ""}`}>{i === oVong && <b>×{SO.nhanVong}</b>}</span>;
              const nay = buoc?.loai === "la" && buoc.ma === l.id;
              const lop = `vao${nay ? " nay" : ""}`;
              return <LaRuoc key={l.id} la={l} lop={lop} doi={demDau(l) > 1} chu={nay ? buoc.chu : undefined} bam={dien ? undefined : () => rutLai(l.id)} />;
            })}
            {buoc?.loai === "vong" && <p className="tron-vong">Trọn vòng <b>{buoc.chu}</b></p>}
          </div>
          <p className="loi-nhac" role="status">{loiNhac()}</p>
        </div>
        <div className="rut">
          {sap.length > 0 && <div className="sap"><span>Sắp rút</span>{sap.map((l) => <LaRuoc key={l.id} la={l} />)}</div>}
          <ChongBai van={van} mo={moBo} />
        </div>
        {laGiu && (
          <div className="xem-la" role="status">
            <h3>{tenLa(laGiu)}</h3>
            <p>Bạn với {conCungDau(laGiu.so).map(tenCon).join(", ")}. Sinh ra {TEN_HANH[hanhSinhRa(laGiu.hanh)]}.{laGiu.cong > 0 && ` Đã thêm ${laGiu.cong} Lực.`}</p>
            <p>{laGiu.hoa ? <><b>{HOA_1[laGiu.hoa].ten}.</b> <ToMau chu={HOA[laGiu.hoa].mota} /></> : "Lá này chưa có hoa."}</p>
          </div>
        )}
      </div>
      <div className="tay-bai" style={{ "--n": van.tay.length } as CSSProperties}>
        {tay.map(({ l, i }) => {
          const nay = buoc?.loai === "tay" && buoc.ma === l.id;
          return (
            <LaRuoc
              key={l.id} la={l} kieu={cho(i)} lop={`chia ${lopTay(l)}${nay ? " nay" : ""}`} chon={bo ? bo.includes(l.id) : chon.includes(l.id)}
              doi={!bo && !dien && noiDuoc.get(l.id) && dauBan.has(dauCua(l.so))} chu={nay ? buoc.chu : undefined} bam={() => bam(l.id)} giu={() => setGiu(l.id)} tat={!!dien}
            />
          );
        })}
      </div>
      <div className="nut-choi">
        {bo ? (
          <>
            <button className="nut" onClick={() => setBo(undefined)}>Thôi</button>
            <button className="nut do" disabled={!bo.length} onClick={doi}>Đổi {bo.length || ""} lá<small>còn {van.conDoi} lần</small></button>
          </>
        ) : (
          <>
            <button className="nut" disabled={!!dien || van.conDoi < 1} onClick={doi}>Đổi bài<small>còn {van.conDoi} lần</small></button>
            <div className="xep">
              <button disabled={!!dien} onClick={goiY}>Gợi ý</button>
              <button disabled={!!dien} onClick={doiXep}>{xep === "hanh" ? "Xếp theo đôi" : "Xếp theo hành"}</button>
            </div>
            <button className="nut do" disabled={!!dien || !chon.length} onClick={() => gui({ t: "danh", la: chon })}>Đánh<small>còn {van.conDanh - (dien ? 1 : 0)} lượt</small></button>
          </>
        )}
      </div>
    </section>
  );
}

// ---------- Chiếu: 5 lá chức năng ----------

type Keo = { ma: number; tu: number; den: number; dx: number; dy: number; buoc: number };

function Chieu({ van, dien, soi, setSoi, gui }: { van: Van; dien?: Dien; soi?: number; setSoi: (s?: number) => void; gui: Gui }) {
  const buoc = dien && dien.i < dien.kq.buoc.length ? dien.kq.buoc[dien.i] : undefined;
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
    if (dien || e.button !== 0) return;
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
    if (!dien) setSoi(soi === ma ? undefined : ma);
  };

  return (
    <section className="chieu" ref={ref} aria-label="Chiếu">
      <div className={`khach${keo ? " keo" : ""}`}>
        {van.khach.map((k, i) => {
          const nay = buoc?.loai === "khach" && buoc.ma === k.ma;
          const tich = k.tich ? ` Đang cho ${k.tich} ${k.id === "thuy-tinh" ? "Lực" : "Khí"}.` : "";
          return (
            <span className="cho-la" key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay ? " nay" : ""}`} aria-label={`${tenKhach(k.id)}. ${CHUC_NANG[k.id].mota}`} aria-expanded={soi === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={huy} onClick={() => bat(k.ma)}
                onKeyDown={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight") && xepLai(i, i + (e.key === "ArrowLeft" ? -1 : 1))}
              ><TheChucNang id={k.id} tich={k.tich} /></button>
              {nay && <Noi chu={buoc.chu} />}
              {soi === k.ma && !keo && (
                <div className="bong">
                  <h3>{tenKhach(k.id)}</h3>
                  <p><ToMau chu={CHUC_NANG[k.id].mota + tich} /></p>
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

function TongKet({ van, gui }: { van: Van; gui: Gui }) {
  const k = van.ketMan!;
  const dong: [string, number][] = [["Thưởng qua màn", k.thuong], [`Còn dư ${k.danhDu} lượt đánh`, k.danhDu], [`Tiền lãi, cứ ${SO.laiMoi} Lộc để dành được 1`, k.lai], [tenKhach("co-tam"), k.tam], ["Nạp âm thưởng thêm", k.napAm]];
  return (
    <section className="tong-ket">
      <h2>Qua màn {TEN_MAN[van.man]}</h2>
      <p>{k.cocCuu ? `${tenKhach("coc-kien-troi")} đã cứu màn này rồi rời chiếu.` : <>Đạt <b>{so(van.diem)}</b> trên mốc {so(mocHienTai(van))} điểm.</>}</p>
      <dl>{dong.filter(([, n], i) => n > 0 || i === 0).map(([t, n]) => <div key={t}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {dong.reduce((s, [, n]) => s + n, 0)} Lộc, vào chợ</button>
    </section>
  );
}

const tenMon = (m: Mon) => (m.loai === "chucNang" ? tenKhach(m.id) : `Lá ${LA_NGU_HANH[m.id].ten}`);
const moTaMon = (m: Mon) => <ToMau chu={m.loai === "chucNang" ? CHUC_NANG[m.id].mota : motaNguHanh(m.id)} />;
const TheMon = ({ m }: { m: Mon }) => (m.loai === "chucNang" ? <TheChucNang id={m.id} /> : <TheNguHanh id={m.id} />);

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

function Cho({ van, gui }: { van: Van; gui: Gui }) {
  const c = van.cho!;
  const doi = giaDoiHang(van);
  const napAm = c.napAm && !c.napAm.ban ? c.napAm.id : undefined;
  return (
    <section className="cho">
      <div className="cho-dau">
        <h2>Chợ phiên</h2>
        <button className="nut" disabled={van.loc < doi} onClick={() => gui({ t: "doiHang" })}>Đổi hàng, {doi} Lộc</button>
        <button className="nut do" onClick={() => gui({ t: "roiCho" })}>Sang màn tiếp</button>
      </div>
      <div className="quay">
        {c.mon.map((m) => <HangBan key={m.ma} hinh={<TheMon m={m} />} ten={tenMon(m)} mota={moTaMon(m)} gia={giaThat(van, m.gia, m.loai)} goc={m.gia} ban={m.ban} loi={viSaoKhong(van, { t: "mua", ma: m.ma })} mua={() => gui({ t: "mua", ma: m.ma })} />)}
        {c.goi.map((g) => <HangBan key={g.ma} hinh={<HinhGoi id={g.id} co="hinh-goi" />} ten={GOI[g.id].ten} mota={GOI[g.id].mota} gia={giaThat(van, g.gia, "goi")} goc={g.gia} ban={g.ban} loi={viSaoKhong(van, { t: "muaGoi", ma: g.ma })} mua={() => gui({ t: "muaGoi", ma: g.ma })} />)}
        {napAm
          ? <HangBan hinh={<span className="hinh-nap-am"><HinhNapAm id={napAm} /></span>} ten={NAP_AM[napAm].ten} mota={<><ToMau chu={NAP_AM[napAm].mota} /> Có tác dụng đến hết ván.</>} gia={giaThat(van, GIA_NAP_AM, "napAm")} goc={GIA_NAP_AM} loi={viSaoKhong(van, { t: "muaNapAm" })} mua={() => gui({ t: "muaNapAm" })} />
          : <div className="hang het-nap-am"><p>Chỗ nạp âm đã trống. Sang chặng sau mới có nạp âm khác.</p></div>}
      </div>
    </section>
  );
}

function MoGoi({ van, gui }: { van: Van; gui: Gui }) {
  const g = van.goi!;
  const [hoa, setHoa] = useState<HoaId>();
  const [la, setLa] = useState<number>();
  const boQua = <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy gì</button>;
  if (g.hoa.length) {
    const l = la === undefined ? undefined : laTheoId(van, la);
    return (
      <section className="mo-goi gan-hoa">
        <h2>{hoa ? "Chọn 1 lá để gắn" : "Chọn 1 bông hoa"}</h2>
        <div className="ba-hoa">
          {g.hoa.map((h) => (
            <button key={h} type="button" className="o-hoa" aria-pressed={h === hoa} onClick={() => { setHoa(h); keuChon(); }}>
              <TheHoa id={h} /><span><b>{HOA_1[h].ten}</b><ToMau chu={HOA[h].mota} /></span>
            </button>
          ))}
        </div>
        <div className="tam-la">
          {g.la.map((id) => <LaRuoc key={id} la={laTheoId(van, id)} chon={id === la} lop={id === la ? "chon" : ""} bam={() => { setLa(id); keuChon(); }} />)}
        </div>
        <div className="nut-hang">
          {boQua}
          <button className="nut do" disabled={!hoa || !l} onClick={() => hoa && l && gui({ t: "ganHoa", hoa, la: l.id })}>{hoa && l ? `Gắn ${HOA_1[hoa].ten} lên ${tenLa(l)}` : "Gắn hoa"}</button>
        </div>
        {hoa && l?.hoa && <p className="thay-hoa">Sẽ thay {HOA_1[l.hoa].ten} đang có.</p>}
      </section>
    );
  }
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.mon.map((m) => (
          <article key={m.ma} className="hang mo"><TheMon m={m} /><div><h3>{tenMon(m)}</h3><p>{moTaMon(m)}</p><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: m.ma })}>{m.loai === "nguHanh" ? "Dùng ngay" : "Mời lên chiếu"}</button></div></article>
        ))}
        {g.laMoi.map((l) => (
          <article key={l.id} className="hang mo"><LaRuoc la={l} /><div><h3>{tenLa(l)}</h3><p>{l.hoa && <>{HOA_1[l.hoa].ten}. <ToMau chu={HOA[l.hoa].mota} /></>}</p><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: l.id })}>Thêm vào bộ</button></div></article>
        ))}
      </div>
      {boQua}
    </section>
  );
}

function KetVan({ van, choiLai }: { van: Van; choiLai: () => void }) {
  const thang = van.pha === "thang";
  const con = laDem(van) ? bossChang(van) : [];
  const t = van.thongKe;
  return (
    <section className={`ket-van${thang ? " thang" : ""}`}>
      <div className="con-gac">{(thang ? [5] : con.length ? con : [4]).map((b) => <img key={b} src={anhCon(b)} alt="" />)}</div>
      <div>
        <h2>{thang ? "Qua trọn 8 chặng" : `Dừng ở chặng ${van.chang + 1}, màn ${TEN_MAN[van.man]}`}</h2>
        <p>{thang ? "Đoàn rước của bạn đã đi qua đêm Giao Thừa." : `Đạt ${so(van.diem)} trên ${so(mocHienTai(van))} điểm.`}</p>
        <dl>
          <div><dt>Số màn đã qua</dt><dd>{t.soMan}</dd></div>
          <div><dt>Đoàn dài nhất</dt><dd>{t.doanDai} lá</dd></div>
          <div><dt>Lượt cao điểm nhất</dt><dd>{so(t.diemCao)}</dd></div>
        </dl>
        <button className="nut do" onClick={choiLai}>Chơi ván mới</button>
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
    <dialog ref={ref} className="bang-noi giap2" aria-label={ten} onCancel={(e) => { e.preventDefault(); dong(); }} onClick={(e) => e.target === ref.current && dong()}>
      <div className="trong">
        <header><h2>{ten}</h2><button className="nut nhe" onClick={dong}>Đóng</button></header>
        <div className="than">{children}</div>
      </div>
    </dialog>
  );
}

function BangSucManh({ van }: { van: Van }) {
  return (
    <>
      <p>Mỗi lượt có sẵn <b>{SO.lucLuot + van.capDoan * SO.capDoanLuc}</b> Lực{van.capDoan > 0 && <> và thêm <b>{van.capDoan * SO.capDoanKhi}</b> Khí</>}. Khí bằng số lá của cả đoàn. Mỗi đôi bạn +{SO.lucDoi} Lực, trọn vòng thì Khí nhân {SO.nhanVong}.</p>
      <table>
        <thead><tr><th>Hành</th><th>Cấp</th><th>Lực mỗi lá</th><th>Đã đánh</th></tr></thead>
        <tbody>{VONG_SINH.map((h) => <tr key={h}><td><b>{TEN_HANH[h]}</b></td><td>{van.capHanh[h] + 1}</td><td>{SO.lucLa + van.capHanh[h] * SO.capHanhLuc}</td><td>{van.soHanh[h]} lá</td></tr>)}</tbody>
      </table>
      <p className="phu">Mua lá ngũ hành ở chợ để nâng cấp từng hành. Lá Thái Cực nâng Lực và Khí có sẵn của mọi lượt.</p>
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
      {VONG_SINH.map((h) => {
        const ds = van.bo.filter((l) => l.hanh === h).sort((a, b) => a.so - b.so);
        return <section key={h} className="hang-bo"><h3>{TEN_HANH[h]}, còn {ds.filter((l) => con.has(l.id)).length} trên {ds.length} lá</h3><div className="luoi">{ds.map((l) => <LaRuoc key={l.id} la={l} lop={con.has(l.id) ? "" : "mo"} />)}</div></section>;
      })}
    </>
  );
}

function Luat() {
  return (
    <div className="luat">
      <p>Bạn dẫn một <b>đoàn rước</b>. Mỗi lượt cho 1 đến {SO.danhToiDa} con giáp nối nhau bước vào đoàn. Đoàn càng dài, điểm càng lớn.</p>
      <h3>1. Nối theo màu</h3>
      <VongHanh />
      <p>Lá sau phải đúng hành kế tiếp trong hàng trên, hết Thủy thì quay lại Mộc. Không cần nhớ: bấm một lá, những lá nối được sẽ <b>sáng viền</b>.</p>
      <h3>2. Nối tiếp lượt trước</h3>
      <p>Lá đầu của lượt này nối được vào lá cuối của lượt trước thì đoàn dài thêm. Không nối được thì đoàn cũ đứt, đếm lại từ đầu.</p>
      <h3>3. Cách tính điểm</h3>
      <p><b>Điểm = Lực × Khí.</b> Mỗi lượt có sẵn {SO.lucLuot} Lực, mỗi lá thêm {SO.lucLa} Lực. <b>Khí là số lá của cả đoàn</b>, kể cả các lượt trước.</p>
      <p><b>Trọn vòng:</b> cứ đi đủ {SO.vong} lá là khép một vòng ngũ hành, lượt đó Khí nhân {SO.nhanVong}. Ô ghi ×{SO.nhanVong} trên bàn cho biết lá nào khép vòng.</p>
      <p><b>Đôi bạn:</b> hai lá cùng dấu tròn trong một lượt được thêm {SO.lucDoi} Lực.</p>
      <span className="cac-nhom">{NHOM_NHI_HOP.map((n) => <span key={n[0]}><DauNhom loai="nhi" so={n[0]} />{n.map(tenCon).join(", ")}</span>)}</span>
      <p className="phu">Ví dụ: đoàn đang có 5 lá, bạn nối tiếp thêm 5 lá có một đôi bạn. Lực là 20 + 50 + 20 = 90. Khí là 10, trọn vòng nên thành 20. Lượt đó được 1.800 điểm.</p>
      <h3>Qua màn và đi chợ</h3>
      <p>Có {SO.lanDanh} lượt đánh và {SO.lanDoi} lần đổi bài để đủ điểm của màn. Đủ điểm là qua màn ngay, thiếu thì ván kết thúc.</p>
      <p>Ở chợ, lá chức năng ngồi lên chiếu, tối đa {SO.choChieu} lá. Lá ngũ hành dùng ngay khi mua. Gói Hoa mở ra là gắn hoa luôn lên một trong 8 lá. Mỗi chặng chỉ có một nạp âm, mua một lần dùng cả ván, có {DS_NAP_AM.length} loại.</p>
      <p>Màn Đêm có con giáp đứng gác với luật riêng. Trong lượt có lá mang dấu tròn của con đó thì lượt ấy được tha. Nhấn giữ một lá để xem kỹ lá đó.</p>
    </div>
  );
}
