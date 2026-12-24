"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import {
  BAC, BO_BAI, CHAT, DS_BAC, DS_BO_BAI, DS_CHAT, DS_HOA, DS_NAP_AM, DS_PHEP, DS_SACH, GAC, GIA_NAP_AM, GOI, HANH, HOA, NAP_AM, NET, NHOM, NHOM_NHI_HOP, NHOM_TAM_HOP, PHEP,
  QUA, SACH, TEN_HANG, TEN_HANH, TEN_MAN, VAN, nhiHopVoi, so, tenChi, type Bac, type BoBaiId, type GoiId, type Hang, type HoaId, type PhepId, type SachId,
} from "../../../lib/giap5/du-lieu.ts";
import { DS_KHACH, DS_TICH, KHACH, TICH, choChieu, tichCo, type Them, type TichId } from "../../../lib/giap5/khach.ts";
import { biTat, daMoiNhom, gacMan, gocNhom, heDongSac, heLienTay, luatNhom, tenNhom, type Buoc, type KetQua } from "../../../lib/giap5/cham-diem.ts";
import { nhanNhom, type NhomBai } from "../../../lib/giap5/nhom.ts";
import {
  conDich, giaBanLai, giaDoiHang, giaThat, lam, laTheoId, mocHienTai, mocMan, soLaTay, tayDay, vanMoi, soLaDat, viSaoKhong, type HanhDong, type La, type Mon, type NuocDi, type Van,
} from "../../../lib/giap5/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not, trong } from "../am-thanh.ts";
import { HinhGoi, HinhLoc, HinhNapAm } from "../hinh.tsx";
import { useSoChay } from "../nhip.ts";
import { anh, anhCon, datTranh, type KhoTranh } from "../the-bai.tsx";
import { useBanMoi } from "../ban-moi.ts";
import { ChonBo } from "../chon-bo.tsx";
import { useTaiAnh } from "../tai-anh.ts";
import { hatNgay, homNay } from "../giap-3/so-hoi.ts";
import { DauHop, HinhBo, LaGiap, Noi, TenChat, TheHoa5, TheKhach, ThePhep, TheSach, TheUp, ToMau, anhCan, anhSau, tenLa } from "./the.tsx";
import { coNhom, dauHop } from "../../../lib/giap5/goi-y.ts";
import { SO_TRONG, bacMo, daMo, ghiSo, type So } from "./so-choi.ts";

// Có thêm "nhat" vì máy người chơi có thể còn giữ ván của một bản Giáp 5 khác, đã gỡ ngày 23/12/2026.
const KHOA = "giap5-nhat-van";
const KHOA_CAI = "giap5-nhat-cai-dat";
const KHOA_SO = "giap5-nhat-so";

type Cai = { tieng: boolean; toc: 1 | 2 | 4; daXemLuat?: boolean };
type Dien = { kq: KetQua; la: La[]; i: number; sau: Van };
/** Đang diễn nước đi của đối thủ: `i` là lá thứ mấy nó nhặt trong lượt này. */
type Dich = { nuoc: NuocDi[]; i: number; sau: Van };
type Mo = "menu" | "combo" | "bo" | "napAm" | "luat" | "boVan" | "so";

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

/** Mỗi bước chấm điểm hiện bao lâu. Bước nhân Khí dừng lâu hơn để kịp thấy điểm vọt lên. */
// Tích xưa là lúc đáng xem nhất nên đứng lại đủ lâu để đọc được tên.
const lauBuoc = (b: Buoc, i: number, toc: number) => (b.loai === "tich" ? 1100 : b.loai === "dongSac" || b.loai === "lienTay" ? 700 : i === 0 ? 620 : Math.max(b.nhan ? 170 : 85, (b.nhan ? 560 : 430) * 0.93 ** (i - 1))) / toc;

const tocSau = (t: Cai["toc"]): Cai["toc"] => (t === 1 ? 2 : t === 2 ? 4 : 1);

const chuThem = (t: Them) => [t.l && `+${t.l} Lực`, t.k && `+${t.k} Khí`, t.x && `×${so(t.x)} Khí`, t.loc && `+${t.loc} Lộc`].filter(Boolean).join(", ");

export default function TroChoi({ tranh = {} }: { tranh?: KhoTranh }) {
  datTranh(tranh);
  const [van, setVan] = useState<Van>();
  const [sanSang, setSanSang] = useState(false);
  const [vaoBan, setVaoBan] = useState(false);
  const [chon, setChon] = useState<number[]>([]);
  const [dien, setDien] = useState<Dien>();
  const [dich, setDich] = useState<Dich>();
  const [dichHa, setDichHa] = useState<NuocDi["ha"]>();
  const [mo, setMo] = useState<Mo>();
  const [soi, setSoi] = useState<number>();
  const [bao, setBao] = useState<string>();
  const [tichMoi, setTichMoi] = useState<TichId>();
  // Phép vừa làm xong. Ván đã lưu rồi, chỉ giữ màn lại cho xem tới khi người chơi bấm.
  const [phepXong, setPhepXong] = useState<PhepXong>();
  const [cai, setCai] = useState<Cai>({ tieng: true, toc: 1 });
  const [soChoi, setSoChoi] = useState<So>(SO_TRONG);
  const denBao = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const v = doc<Van>(KHOA);
    if (v?.phienBan === 51) setVan(v);
    const c = doc<Cai>(KHOA_CAI);
    if (c) setCai({ ...cai, ...c });
    setSoChoi({ ...SO_TRONG, ...doc<So>(KHOA_SO) });
    setSanSang(true);
  }, []);
  useEffect(() => {
    datAmThanh(cai.tieng);
    if (sanSang) ghi(KHOA_CAI, cai);
  }, [cai, sanSang]);

  const nhan = useCallback((s: string) => {
    setBao(s);
    clearTimeout(denBao.current);
    denBao.current = setTimeout(() => setBao(undefined), 3000);
  }, []);

  const batDau = (boBai: BoBaiId, bac: Bac, ngay?: string) => {
    const v = vanMoi(ngay ? hatNgay(ngay) : (Math.random() * 2 ** 31) | 0, boBai, bac, ngay);
    ghi(KHOA, v);
    setVan(v);
    setChon([]);
    setDien(undefined);
    setDich(undefined);
    setTichMoi(undefined);
    setPhepXong(undefined);
    setMo(cai.daXemLuat ? undefined : "luat");
    setCai({ ...cai, daXemLuat: true });
    setVaoBan(true);
  };

  /** Mọi thay đổi của ván đi qua đây: làm, lưu, ghi sổ, rồi vẽ lại. */
  const gui = useCallback((h: HanhDong) => {
    if (!van || dien || dich) return false;
    const r = lam(van, h);
    if (r.loi) {
      nhan(r.loi);
      return false;
    }
    const sau = r.van;
    ghi(KHOA, sau);
    const s = ghiSo(soChoi, van, sau);
    if (s !== soChoi) {
      ghi(KHOA_SO, s);
      setSoChoi(s);
    }
    if (h.t === "nhat" && r.dich) {
      not(3);
      setChon([]);
      setSoi(undefined);
      setVan(r.dich.giua);
      setDich({ nuoc: r.dich.nuoc, i: 0, sau });
      return true;
    }
    if (h.t === "ha" && r.ketQua) {
      const theo = h.la.map((id) => ({ ...laTheoId(van, id), up: false }));
      setDien({ kq: r.ketQua, la: theo, i: 0, sau });
      setChon([]);
      setSoi(undefined);
      return true;
    }
    if (r.van.tin?.length) nhan(r.van.tin.join(" "));
    if (["mua", "muaNapAm", "muaGoi", "banKhach", "nhanThuong"].includes(h.t)) keuTien();
    if (h.t === "xoay") not(1);
    const xong = keVe(van, sau, h);
    if (xong) setPhepXong(xong);
    if (xong || h.t === "chonGoi") [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    const t = tichCo(sau.khach).find((x) => !tichCo(van.khach).includes(x));
    if (t) {
      setTichMoi(t);
      [0, 0.16, 0.32].forEach((x, i) => trong(i * 3, x));
      keuThang();
    }
    if (h.t !== "xepKhach" && h.t !== "banKhach") setChon([]);
    if (h.t !== "xepKhach") setSoi(undefined);
    setVan(sau);
    return true;
  }, [van, dien, dich, nhan, soChoi]);

  // Diễn lại từng bước chấm điểm.
  useEffect(() => {
    if (!dien) return;
    const { kq, i, sau } = dien;
    if (i < kq.buoc.length) {
      const b = kq.buoc[i];
      if (b.nhan) trong(Math.min(i, 14), 0, 0.34);
      not(Math.min(i, 17));
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), lauBuoc(b, i, cai.toc));
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    else if (sau.pha !== "choi") keuThang();
    else not(7, 0, 0.6);
    const t = setTimeout(() => {
      if (sau.tin?.length) nhan(sau.tin.join(" "));
      setVan(sau);
      setDien(undefined);
    }, (sau.pha === "choi" ? 1250 : 1800) / Math.min(cai.toc, 2));
    return () => clearTimeout(t);
  }, [dien]);

  // Đối thủ nhặt lá nó nhắm, rồi bàn được lấp đầy.
  useEffect(() => {
    if (!dich) return;
    const { nuoc, i, sau } = dich;
    if (i < nuoc.length) {
      const t = setTimeout(() => {
        const ha = nuoc[i].ha;
        if (ha) {
          setDichHa(ha);
          trong(0, 0, 0.26);
        } else not(0, 0, 0.2);
        setDich({ ...dich, i: i + 1 });
      }, 480 / Math.min(cai.toc, 2));
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    if (sau.tin?.length) nhan(sau.tin.join(" "));
    setVan(sau);
    setDich(undefined);
  }, [dich]);
  useEffect(() => {
    if (!dichHa) return;
    const t = setTimeout(() => setDichHa(undefined), 1900);
    return () => clearTimeout(t);
  }, [dichHa]);

  const daTai = useTaiAnh(sanSang, anhCan(), anhSau());

  if (!sanSang) return <main className="giap" />;
  if (!van || !vaoBan) {
    return (
      <ManMo van={van} soChoi={soChoi} batDau={batDau} tiep={() => setVaoBan(true)} moSo={() => setMo("so")}>
        {mo === "so" && <Bang ten="Sổ sưu tập" dong={() => setMo(undefined)}><BangSo s={soChoi} /></Bang>}
      </ManMo>
    );
  }
  if (daTai < 0.6) return <main className="giap dang-bay"><h2>Đang bày bài</h2><div className="moc"><i style={{ transform: `scaleX(${daTai})` }} /></div></main>;

  const tinh = tinhHinh(van, dien, chon);
  const giuMan = phepXong?.la ? phepXong : undefined;
  const manVan = giuMan?.truoc ?? van;
  const thoiXem = () => setPhepXong(undefined);
  const quaMoc = !!dien && !!tinh.buoc && tinh.buoc.luc * tinh.buoc.khi >= mocHienTai(van) - van.diem;

  return (
    <main className={`giap giap5 ban-lon pha-${manVan.pha}${quaMoc ? " qua-moc" : ""}`} style={{ "--lau": `${1 / cai.toc}s` } as CSSProperties}>
      <Chieu van={van} dien={dien} tinh={tinh} soi={soi} setSoi={setSoi} gui={gui} moNapAm={() => setMo("napAm")} />
      <div className="san">
        {manVan.pha === "chonMan" && <ChonMan van={van} gui={gui} />}
        {van.pha === "choi" && <BanChoi van={van} dien={dien} dich={dich} dichHa={dichHa} setDien={setDien} tinh={tinh} chon={chon} setChon={setChon} gui={gui} nhan={nhan} moBo={() => setMo("bo")} />}
        {manVan.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {manVan.pha === "cho" && <Cho van={van} gui={gui} />}
        {manVan.pha === "goi" && (manVan.goi!.tay ? <GoiDat van={manVan} gui={gui} nhan={nhan} xong={giuMan} thoiXem={thoiXem} /> : <MoGoi van={van} gui={gui} />)}
        {manVan.pha === "phep" && <LamPhep key={manVan.phep!.id + manVan.dem.phep} van={manVan} gui={gui} xong={giuMan} thoiXem={thoiXem} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} choiLai={() => batDau(van.boBai, van.bac)} veDau={() => setVaoBan(false)} tiep={() => gui({ t: "choiTiep" })} />}
      </div>
      <BangBen van={van} dien={dien} tinh={tinh} moBang={setMo} cai={cai} setCai={setCai} />
      {mo === "menu" && (
        <Bang ten="Menu" dong={() => setMo(undefined)}>
          <div className="menu-ngang">
            <button className="nut" onClick={() => setMo("luat")}>Cách chơi</button>
            <button className="nut" onClick={() => setMo("so")}>Sổ sưu tập</button>
            <button className="nut" onClick={() => setMo("bo")}>Bộ bài đang có</button>
            <button className="nut" onClick={() => setCai({ ...cai, toc: tocSau(cai.toc) })}>Tốc độ chấm điểm ×{cai.toc}</button>
            <button className="nut" onClick={() => setCai({ ...cai, tieng: !cai.tieng })}>{cai.tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
            <button className="nut" onClick={() => setMo("boVan")}>Rời ván</button>
          </div>
        </Bang>
      )}
      {mo === "combo" && <Bang ten="Các nhóm" dong={() => setMo(undefined)}><BangNhom van={van} /></Bang>}
      {mo === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
      {mo === "napAm" && <Bang ten="Nạp âm đã mua" dong={() => setMo(undefined)}><BangNapAm van={van} /></Bang>}
      {mo === "luat" && <Bang ten="Cách chơi" dong={() => setMo(undefined)}><Luat /></Bang>}
      {mo === "so" && <Bang ten="Sổ sưu tập" dong={() => setMo(undefined)}><BangSo s={soChoi} /></Bang>}
      {mo === "boVan" && (
        <Bang ten="Rời ván này?" dong={() => setMo(undefined)}>
          <p>Về màn mở đầu thì ván vẫn được giữ, lúc nào cũng chơi tiếp được. Ván chỉ mất khi bạn bắt đầu ván mới.</p>
          <div className="nut-hang"><button className="nut" onClick={() => setMo(undefined)}>Chơi tiếp</button><button className="nut do" onClick={() => { setMo(undefined); setVaoBan(false); }}>Về màn mở đầu</button></div>
        </Bang>
      )}
      {phepXong && !giuMan && (
        <Bang ten={PHEP[phepXong.phep!].ten} dong={thoiXem}>
          <div className="phep-xong">
            <div className="ds-the"><ThePhep id={phepXong.phep!} />{phepXong.khach && <TheKhach id={phepXong.khach.id} chat={phepXong.khach.chat} />}</div>
            <p><ToMau chu={phepXong.ke} /></p>
            <button className="nut do" onClick={thoiXem}>Xong</button>
          </div>
        </Bang>
      )}
      {tichMoi && !dien && !phepXong && (
        <Bang ten="Tích xưa đã đủ người!" dong={() => setTichMoi(undefined)}>
          <div className="tich-moi">
            <div className="ds-the">{TICH[tichMoi].can.map((id) => <TheKhach key={id} id={id} />)}</div>
            <h3>{TICH[tichMoi].ten}</h3>
            <p className="ke">{TICH[tichMoi].ke}</p>
            <p>Khi những người này còn ngồi chung chiếu, mỗi nhóm hạ xuống được <ToMau chu={chuThem(TICH[tichMoi].them)} />.</p>
            <button className="nut do" onClick={() => setTichMoi(undefined)}>Tuyệt</button>
          </div>
        </Bang>
      )}
      <p className={`bao${bao ? " hien" : ""}`} role="status">{bao}</p>
    </main>
  );
}

// ---------- Những gì đang diễn ra trên bàn ----------

type Tinh = { nhom?: NhomBai; lien: number; goc?: { luc: number; khi: number }; an: Set<number>; buoc?: Buoc; truoc?: Buoc; xong: boolean };

function tinhHinh(van: Van, dien: Dien | undefined, chon: number[]): Tinh {
  if (dien) {
    const n = dien.kq.buoc.length;
    return { nhom: dien.kq, lien: dien.kq.lien, an: new Set(dien.kq.anDiem), buoc: dien.kq.buoc[Math.min(dien.i, n - 1)], truoc: dien.i < n ? dien.kq.buoc[dien.i - 1] : undefined, xong: dien.i >= n };
  }
  const la = van.pha === "choi" ? van.bo.filter((l) => chon.includes(l.id) && van.tay.includes(l.id)) : [];
  const nhom = la.length > 1 ? nhanNhom(la, luatNhom(van)) : undefined;
  // Trước khi hạ chỉ hiện Lực, Khí gốc. Phần lá và khách thêm vào chỉ lộ ra lúc chấm.
  return { nhom, lien: van.lien + 1, goc: nhom && gocNhom(van, nhom.loai), an: new Set(chon), xong: false };
}

// ---------- Mở đầu ----------

function ManMo({ van, soChoi, batDau, tiep, moSo, children }: { children: ReactNode; van?: Van; soChoi: So; batDau: (b: BoBaiId, bac: Bac, ngay?: string) => void; tiep: () => void; moSo: () => void }) {
  const dang = van && van.pha !== "thua" && van.pha !== "thang" ? van : undefined;
  const [bo, setBo] = useState<BoBaiId>("giap-co");
  const [bac, setBac] = useState<Bac>(1);
  const toiDa = bacMo(soChoi);
  const mo = daMo(soChoi, bo);
  const [caiMay, setCaiMay] = useState(false);
  // Chỉ mời cài trên máy cảm ứng, và khi chưa mở từ màn hình chính.
  const [chuaCai] = useState(() => matchMedia("(pointer: coarse)").matches && !matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches);
  const ngay = homNay();
  const nay = soChoi.ngay?.ngay === ngay ? soChoi.ngay.man : undefined;
  return (
    <main className="giap giap5 mo-dau mo-dau-5">
      <div className="mo-chu">
        <h1>Giáp 5</h1>
        <p>Mỗi lượt nhặt một lá. Đủ các con cùng dấu thì hạ xuống ăn điểm. Con giáp ngồi đối diện cũng đang nhặt, và nó cho bạn thấy trước nó nhắm lá nào.</p>
        <ChonBo dang={5} />
        {dang && <button className="nut do" onClick={tiep}>Chơi tiếp chặng {dang.chang + 1}, màn {TEN_MAN[dang.man]}</button>}
        <div className="nut-hang">
          <button className="nut" onClick={() => batDau("giap-co", 1, ngay)}>Ván hôm nay<small>{nay === undefined ? "Ai cũng cùng một bộ bài" : `Bạn đã qua ${nay} màn`}</small></button>
          <button className="nut" onClick={moSo}>Sổ sưu tập<small>{soChoi.gap.length}/{DS_KHACH.length} khách, {soChoi.tich.length}/{DS_TICH.length} tích</small></button>
        </div>
        {chuaCai && <button className="nut nhe" onClick={() => setCaiMay(true)}>Cài vào điện thoại để chơi toàn màn hình</button>}
      </div>
      <section className="chon-bai">
        <h2>Ván mới: chọn bộ bài</h2>
        <div className="ds-bo-bai" role="radiogroup" aria-label="Bộ bài">
          {DS_BO_BAI.map((b) => {
            const co = daMo(soChoi, b);
            return (
              <button key={b} role="radio" aria-checked={b === bo} className={co ? "" : "khoa"} onClick={() => setBo(b)}>
                <span className="bo-hinh" style={{ backgroundImage: `url("${anh(`khung/nen/${BO_BAI[b].hanh}.webp`)}")` }}><img src={anhCon(BO_BAI[b].con)} alt="" /></span>
                <b>{BO_BAI[b].ten}</b>
                {soChoi.bacThang[b] && <small>Đã thắng bậc {soChoi.bacThang[b]}</small>}
              </button>
            );
          })}
        </div>
        <p className="mo-ta-bo"><b>{BO_BAI[bo].ten}.</b> {BO_BAI[bo].mota}{!mo && <> <em>Chưa mở: cần qua {BO_BAI[bo].mo} màn Đêm, cộng dồn mọi ván. Bạn đã qua {soChoi.soDem}.</em></>}</p>
        <div className="ds-bac" role="radiogroup" aria-label="Độ khó">
          {DS_BAC.map((b) => <button key={b} role="radio" aria-checked={b === bac} disabled={b > toiDa} onClick={() => setBac(b)}>{b}</button>)}
          <p><b>Bậc {bac}, {BAC[bac].ten}.</b> {bac > 1 && "Gồm cả các bậc dưới. "}{BAC[bac].mota}{toiDa < 5 && ` Thắng bậc ${toiDa} để mở bậc ${toiDa + 1}.`}</p>
        </div>
        <button className="nut do to-lon" disabled={!mo} onClick={() => batDau(bo, bac)}>Vào ván mới</button>
      </section>
      {caiMay && <Bang ten="Cài Giáp vào điện thoại" dong={() => setCaiMay(false)}><CachCai /></Bang>}
      {children}
    </main>
  );
}

const CachCai = () => (
  <div className="luat">
    <h3>iPhone, iPad (Safari)</h3>
    <ol>
      <li>Bấm nút <b>ba chấm</b> cạnh thanh địa chỉ, rồi bấm <b>Chia sẻ</b>. Máy đời cũ thì bấm thẳng nút Chia sẻ, hình ô vuông có mũi tên lên.</li>
      <li>Kéo xuống, chọn <b>Thêm vào MH chính</b> (Add to Home Screen).</li>
      <li>Nếu có công tắc <b>Open as Web App</b> thì để bật, rồi bấm <b>Thêm</b>.</li>
      <li>Mở Giáp từ biểu tượng mới trên màn hình chính, rồi <b>xoay ngang máy</b>. Nhớ tắt khóa xoay trong Trung tâm điều khiển.</li>
    </ol>
    <h3>Android (Chrome)</h3>
    <p>Mở menu ba chấm, chọn <b>Thêm vào màn hình chính</b>.</p>
    <p className="phu">Trên iPhone, ván đang chơi và sổ sưu tập trong Safari không tự chuyển sang app. App bắt đầu một sổ mới.</p>
  </div>
);

// ---------- Bảng bên trái ----------

const SoChay = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => <>{so(useSoChay(tu, den, lau))}</>;
/** Khí có số lẻ nên không chạy số khi cả hai đầu không tròn. */
const SoKhi = ({ tu, den, lau }: { tu: number; den: number; lau: number }) => (Number.isInteger(tu) && Number.isInteger(den) ? <SoChay tu={tu} den={den} lau={lau} /> : <>{so(den >= 100 ? Math.round(den) : den)}</>);
const coChu = (s: string) => (s.length > 9 ? "rat-dai" : s.length > 5 ? "dai" : "");
const luatGac = (van: Van) => (van.gac === 5 && van.hanhCam ? `Màu ${TEN_HANH[van.hanhCam]} bị phong ấn, lá màu đó không cho gì.` : GAC[van.gac].luat);

function BangBen({ van, dien, tinh, moBang, cai, setCai }: { van: Van; dien?: Dien; tinh: Tinh; moBang: (l: Mo) => void; cai: Cai; setCai: (c: Cai) => void }) {
  const { buoc, truoc, xong, nhom, lien } = tinh;
  const banMoi = useBanMoi();
  const moc = mocHienTai(van);
  const trongMan = van.pha === "choi" || van.pha === "tongKet";
  const diem = trongMan ? van.diem + (xong ? dien!.kq.diem : 0) : 0;
  const { luc, khi } = buoc ?? tinh.goc ?? { luc: 0, khi: 0 };
  const loc = van.loc + (dien && xong ? dien.kq.loc : 0);
  return (
    <aside className="ben">
      <div className={`o-man m${van.man}`}>
        <b>Chặng {van.chang + 1}<small>{van.choiTiep ? "" : `/${VAN.soChang}`}</small></b>
        <span className="ba-man">
          Màn {TEN_MAN[van.man]}
          <span className="cham-man" role="img" aria-label={`Màn ${van.man + 1} trong 3`}>{TEN_MAN.map((t, i) => <i key={t} className={i < van.man ? "qua" : i === van.man ? "nay" : ""} />)}</span>
        </span>
      </div>
      <div className="o-diem">
        <p><b><SoChay tu={xong ? van.diem : diem} den={diem} lau={700} /></b> <span>/ {so(moc)}<span className="phu-ngang"> của {tenDich(van)}</span></span></p>
        <div className="moc" role="progressbar" aria-label="Điểm của màn" aria-valuenow={diem} aria-valuemin={0} aria-valuemax={moc}><i style={{ transform: `scaleX(${Math.min(1, diem / moc)})` }} /></div>
      </div>
      {van.pha === "choi" && van.man === 2 && (
        <div className="o-boss"><div className={gacMan(van) ? "" : "giai"}>
          <img src={anh(`con/${GAC[van.gac].con}.webp`)} alt="" />
          <p><b>{GAC[van.gac].ten}.</b> {luatGac(van)}{!gacMan(van) && <em> Gươm Thuận Thiên đã xóa luật này.</em>}</p>
        </div></div>
      )}
      <div className="o-tinh" aria-live="polite">
        <h2>
          {nhom ? tenNhom(nhom) : "Lực × Khí"}
          {nhom && <small>cấp {(van.cap[nhom.loai] ?? 0) + 1}{lien > 1 && `, Liền Tay ×${so(heLienTay(van, lien))}`}</small>}
        </h2>
        <div className="phep">
          <span className={`o-luc ${coChu(so(luc))}`} key={`l${buoc?.luc}`}><b><SoChay tu={truoc?.luc ?? luc} den={luc} lau={130} /></b>Lực</span>
          <span className="nhan">×</span>
          <span className={`o-khi ${coChu(so(khi))}${buoc?.nhan && !xong ? " vot" : ""}`} key={`k${buoc?.khi}`}><b><SoKhi tu={truoc?.khi ?? khi} den={khi} lau={130} /></b>Khí</span>
        </div>
        <p className={`o-bang${xong ? " xong" : ""}`}>{xong ? <>= <b style={{ animationDelay: "700ms" }}><SoChay tu={0} den={dien!.kq.diem} lau={700} /></b></> : null}</p>
      </div>
      <div className="o-so">
        <p><b>{van.pha === "choi" ? van.conNhat : "–"}</b>lượt nhặt</p>
        <p><b>{van.pha === "choi" ? van.conXoay : "–"}</b>lần xoay</p>
        <p className="o-loc"><b><HinhLoc />{loc}</b><span>Lộc</span></p>
      </div>
      {banMoi && <button className="ban-moi" onClick={() => location.reload()}>Game có bản mới, bấm để tải lại</button>}
      <nav>
        <ChongBai van={van} mo={() => moBang("bo")} />
        <button className="co-ngang" onClick={() => moBang("combo")}>Các nhóm</button>
        <button onClick={() => moBang("so")}>Sổ</button>
        <button onClick={() => moBang("luat")}>Cách chơi</button>
        <button onClick={() => setCai({ ...cai, toc: tocSau(cai.toc) })} aria-label={`Tốc độ chấm điểm ×${cai.toc}`}><span className="them">Tốc độ </span>×{cai.toc}</button>
        <button onClick={() => setCai({ ...cai, tieng: !cai.tieng })} aria-pressed={cai.tieng}>{cai.tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
        <button onClick={() => moBang("boVan")}>Rời ván</button>
        <button className="co-ngang nut-menu" onClick={() => moBang("menu")}>Menu</button>
      </nav>
    </aside>
  );
}

/** Nạp âm đã mua: lưới ô vuông ở bên phải hàng khách. */
const DayNapAm = ({ van, nay, mo }: { van: Van; nay: boolean; mo: () => void }) =>
  van.napAm.length > 0 && (
    <button type="button" className={`ds-nap-am nap-ngang${nay ? " nay" : ""}`} onClick={mo} aria-label={`Xem ${van.napAm.length} nạp âm đã mua`}>
      {van.napAm.map((id) => <span key={id} title={`${NAP_AM[id].ten}: ${NAP_AM[id].mota}`}><HinhNapAm id={id} /></span>)}
    </button>
  );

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

function ChonMan({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const g = GAC[van.gac];
  return (
    <section className="chon-man">
      {TEN_MAN.map((ten, i) => {
        const nay = i === van.man;
        const qua = i < 2 ? QUA[van.qua[i]] : undefined;
        return (
          <article key={ten} className={`man m${i}${nay ? " nay" : ""}${i < van.man ? " qua" : ""}`}>
            <h2>Màn {ten}</h2>
            <p className="moc-man">Vượt <b>{so(mocMan(van, i))}</b> điểm</p>
            <p className="thuong">Thưởng {van.bac >= 2 && i === 0 ? 0 : VAN.thuongMan[i]} Lộc</p>
            {i < 2 && <div className="dich-nho"><img src={anhCon(van.dich[i])} alt="" /><p><b>Đấu với {tenChi(van.dich[i])}.</b> {NET[van.dich[i]].loi}</p></div>}
            {i === 2 && (
              <div className="gac">
                <div className="con-gac"><img src={anhCon(g.con)} alt={g.ten} /></div>
                <p><b>{g.ten}.</b> {luatGac(van)} <span className="net">{NET[g.con].loi}</span></p>
              </div>
            )}
            {nay ? <button className="nut do" onClick={() => gui({ t: "vaoMan" })}>Vào màn</button> : <span className="cho-luot">{i < van.man ? "Đã qua" : "Chưa tới"}</span>}
            {qua && i >= van.man && (
              <div className="bo-qua">
                <p><b>{qua.ten}:</b> {qua.mota}</p>
                {nay && <button className="nut nhe" onClick={() => gui({ t: "boQua" })}>Bỏ qua màn và chợ, lấy quà</button>}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

// ---------- Bàn chơi ----------

const tenDich = (van: Van) => (van.man === 2 && van.gac > 12 ? GAC[van.gac].ten : tenChi(conDich(van)));

/** Màn đầu tiên của ván có một dòng nhắc việc nên làm tiếp. Không chỉ thẳng lá nào. */
function nhacViec(van: Van, chon: number[], nham: number | undefined, nhom?: NhomBai): string | undefined {
  if (van.conNhat < 1 && !nhom) return "Hết lượt nhặt. Hạ nốt nhóm còn trên tay.";
  if (van.chang > 0 || van.man > 0) return;
  if (nham !== undefined && tayDay(van)) return chon.length === 1 ? "Bấm lá trên bàn lần nữa để đổi. Lá thả sẽ nằm lại bàn, đối thủ lấy được." : "Tay đã đầy. Chọn một lá trên tay để thả xuống bàn, đổi lấy lá này.";
  if (nham !== undefined) return "Lá hiện dấu là lá hợp với lá bạn đang xem. Bấm lần nữa để nhặt.";
  if (nhom) return "Đủ một nhóm. Hạ luôn, hoặc giữ lại chờ thêm nhóm nữa để hạ Liền Tay.";
  if (chon.length) return "Lá hiện dấu là lá hợp với lá đang chọn. Chọn đủ các con cùng dấu thì hạ được.";
  if (coNhom(van.tay.map((id) => laTheoId(van, id)), luatNhom(van))) return "Trên tay đã có nhóm hạ được. Tìm các con khác nhau có cùng dấu rồi bấm chọn.";
  return `Bấm một lá trên bàn để xem nó hợp với lá nào. Lá viền đỏ là lá ${tenDich(van)} sắp lấy.`;
}

function BanChoi({ van, dien, dich, dichHa, setDien, tinh, chon, setChon, gui, nhan, moBo }: {
  van: Van; dien?: Dien; dich?: Dich; dichHa?: NuocDi["ha"]; setDien: (d: Dien) => void; tinh: Tinh; chon: number[]; setChon: (c: number[]) => void; gui: (h: HanhDong) => boolean; nhan: (s: string) => void; moBo: () => void;
}) {
  const { buoc, xong } = tinh;
  const ban = !!dien || !!dich;
  const [xem, setXem] = useState<number>();
  const nham = !ban && xem !== undefined && van.ban.includes(xem) ? xem : undefined;
  const day = tayDay(van);
  const luat = luatNhom(van);
  // Lá giữ nguyên chỗ trong trang, chỉ đổi vị trí --i, nên khi bớt lá thì các lá còn lại trượt chứ không nhảy.
  const tay = van.tay.map((id, i) => ({ l: laTheoId(van, id), i })).filter(({ l }) => !dien?.la.some((x) => x.id === l.id)).sort((a, b) => a.l.id - b.l.id);
  const laBan = van.ban.filter((id): id is number => id !== null).map((id) => laTheoId(van, id));
  const tha = day && chon.length === 1 ? chon[0] : undefined;

  const nhat = (id: number) => {
    if (gui({ t: "nhat", la: id, tha })) setXem(undefined);
  };
  const bamBan = (id: number) => {
    if (ban) return;
    if (nham === id) return nhat(id);
    keuChon();
    setXem(id);
    if (!day || chon.length > 1) setChon([]);
  };
  const bamTay = (id: number) => {
    if (ban) return;
    keuChon();
    // Tay đầy và đang xem một lá trên bàn: bấm lá trên tay là chọn lá để thả.
    if (nham !== undefined && day) return setChon(chon[0] === id ? [] : [id]);
    setXem(undefined);
    if (chon.includes(id)) return setChon(chon.filter((x) => x !== id));
    if (chon.length >= 3) return nhan("Một nhóm có nhiều nhất 3 lá");
    setChon([...chon, id]);
  };
  const xoay = () => {
    setXem(undefined);
    gui({ t: "xoay" });
  };

  const dau = ban ? new Map<number, never>() : dauHop([...tay.map(({ l }) => l), ...laBan], nham !== undefined ? [nham] : chon, luat);
  const [giu, setGiu] = useState<number>();
  useEffect(() => {
    if (giu === undefined) return;
    const dong = () => setGiu(undefined);
    document.addEventListener("pointerdown", dong);
    return () => document.removeEventListener("pointerdown", dong);
  }, [giu]);
  const laGiu = dien ? undefined : [...tay.map(({ l }) => l), ...laBan].find((l) => l.id === giu && !l.up);
  const no = !xong && buoc && ["tich", "dongSac", "lienTay"].includes(buoc.loai) ? buoc : undefined;
  const tenNo = no && (no.tich ? TICH[no.tich].ten : no.loai === "dongSac" ? "Đồng Sắc!" : `Liền Tay, nhóm thứ ${tinh.lien === 2 ? "hai" : tinh.lien === 3 ? "ba" : tinh.lien}!`);
  const hetNhat = van.conNhat < 1;
  const daCap = daMoiNhom(van) * van.daHa.length;
  const nhac = ban ? undefined : nhacViec(van, chon, nham, tinh.nhom);
  const sapToi = van.khach.some((k) => k.id === "tien-tri" && !biTat(van, k)) ? van.rut.slice(-3).reverse().map((id) => laTheoId(van, id)) : [];

  return (
    <section className={`ban-choi${dien ? " dang-cham" : ""}`}>
      <DoiThu van={van} dich={dich} ha={dichHa} />
      <div className="mat-ban" onClick={() => dien && !xong && setDien({ ...dien, i: dien.kq.buoc.length })}>
        <div className="hang-ban" role="group" aria-label="Các lá ngửa trên bàn">
          {van.ban.map((id, o) => {
            const l = id === null ? undefined : laTheoId(van, id);
            if (!l) return <span key={`o${o}`} className="o-ban" />;
            const bay = dich?.nuoc.findIndex((n) => n.la === l.id) ?? -1;
            const biLay = !!dich && bay >= 0 && bay < dich.i;
            const biNham = !dien && van.doiThu.nham === l.id && !biLay;
            return (
              <span key={l.id} className={`o-ban${biNham ? " bi-nham" : ""}${biLay ? " bi-lay" : ""}`}>
                <LaGiap la={l} lop="lat" chon={nham === l.id} dau={dau.get(l.id)} bam={() => bamBan(l.id)} giu={() => setGiu(l.id)} tat={ban} />
                {biNham && <span className="nhan-nham">{tenDich(van)} nhắm</span>}
              </span>
            );
          })}
        </div>
        {dien && (
          <div className="danh-ra">
            {dien.la.map((l) => {
              const nay = !xong && buoc?.loai === "la" && buoc.ma === l.id;
              return <LaGiap key={l.id} la={l} lop={`vao${tinh.an.has(l.id) ? "" : " thua"}${nay ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} />;
            })}
          </div>
        )}
        {no && <div className={`tich-no ${no.loai}`} key={no.tich ?? no.loai}><span>{tenNo}</span><Noi chu={no.chu} /></div>}
        <div className="rut"><ChongBai van={van} mo={moBo} /></div>
        {laGiu && <XemLa la={laGiu} />}
      </div>
      <div className="dong-tin">
        <p className={`luot${van.conNhat <= 3 ? " gap" : ""}`}><b>{van.conNhat}</b> lượt nhặt</p>
        {sapToi.length > 0 && !ban && <p className="sap-ra">Sắp ra {sapToi.map((l) => <LaGiap key={l.id} la={{ ...l, up: false }} />)}</p>}
        {nhac && <p className="nhac-viec">{nhac}</p>}
        {van.daHa.length > 0 && !(van.lien > 0 && !ban) && (
          <p className="da"><span className="da-dau">{van.daHa.slice(-8).map((d, i) => <DauHop key={i} loai={d.loai === "nhiHop" ? "nhi" : "tam"} nhom={d.loai === "nhiHop" ? NHOM_NHI_HOP.find((n) => n.includes(d.con[0]))! : NHOM_TAM_HOP.find((n) => n.includes(d.con[0]))!} />)}</span>Đà <b>+{daCap} Khí</b></p>
        )}
        {van.lien > 0 && !ban && <p className="lien">Liền Tay!<span className="moi-ha">Hạ nhóm nữa ngay:</span> <b>×{so(heLienTay(van, van.lien + 1))} Khí</b></p>}
      </div>
      <div className="tay-bai" style={{ "--n": Math.max(van.tay.length, 1) } as CSSProperties}>
        {tay.map(({ l, i }) => {
          const nay = !xong && buoc?.loai === "tay" && buoc.ma === l.id;
          const thu = chon.indexOf(l.id) + 1;
          return <LaGiap key={l.id} la={l} kieu={{ "--i": i, zIndex: i, ...(i === van.tay.length - 1 && { "--ho": "var(--w)" }) } as CSSProperties} chon={thu > 0} thu={thu > 0 && chon.length > 1 && !ban ? thu : undefined} dau={dau.get(l.id)} lop={`chia${nay ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} bam={() => bamTay(l.id)} giu={() => setGiu(l.id)} tat={ban} />;
        })}
        {!van.tay.length && <p className="tay-trong">Tay đang trống</p>}
      </div>
      <div className="nut-choi">
        <button className="nut nut-xoay" disabled={ban || van.conXoay < 1 || hetNhat} onClick={xoay}>Xoay bàn<small>còn {van.conXoay} lần</small></button>
        {nham !== undefined && !(day && tinh.nhom) ? (
          <button className="nut do nut-chinh" disabled={hetNhat} onClick={() => nhat(nham)}>
            {!day ? "Nhặt" : tha === undefined ? "Chọn lá thả" : "Đổi"}
            <small>{!day ? tenLa(laTheoId(van, nham)) : tha === undefined ? "tay đã đầy" : `thả ${tenLa(laTheoId(van, tha))}`}</small>
          </button>
        ) : (
          <button className="nut do nut-chinh" disabled={ban || !tinh.nhom} onClick={() => gui({ t: "ha", la: chon })}>Hạ nhóm<small>{tinh.nhom ? tenNhom(tinh.nhom) : `tay ${van.tay.length}/${soLaTay(van)} lá`}</small></button>
        )}
      </div>
    </section>
  );
}

/** Con giáp ngồi đối diện: nết của nó, bài nó đang cầm, và lúc nó vừa hạ nhóm. */
function DoiThu({ van, dich, ha }: { van: Van; dich?: Dich; ha?: NuocDi["ha"] }) {
  const con = conDich(van);
  const vua = dich ? dich.nuoc.slice(0, dich.i).map((n) => n.la) : [];
  const tay = [...van.doiThu.tay, ...vua].map((id) => laTheoId(van, id)).filter(Boolean);
  return (
    <aside className={`doi-thu${ha ? " vua-ha" : ""}`} aria-label="Đối thủ">
      <img className="chan-dung" src={anhCon(con)} alt="" draggable={false} />
      <div>
        <h3>{tenDich(van)}</h3>
        <p className="net">{NET[con].loi}</p>
        <div className="tay-dich" role="group" aria-label={`Bài của ${tenDich(van)}`}>{tay.map((l) => <LaGiap key={l.id} la={{ ...l, up: false }} />)}</div>
      </div>
      {ha && <p className="dich-ha" role="status">Hạ {NHOM[ha.loai].ten} {ha.la.map((id) => tenChi(laTheoId(van, id).so)).join(" ")}<b>{ha.them ? `điểm phải vượt +${so(ha.them)}` : "Thạch Sanh chặn, không thêm điểm"}</b></p>}
    </aside>
  );
}

/** Con này hợp với con nào, hiện khi nhấn giữ một lá. */
const chuHop = (so: number) => {
  const tam = NHOM_TAM_HOP.find((n) => n.includes(so))!.filter((x) => x !== so);
  return <><b>{tenChi(so)}</b> Nhị Hợp với <b>{tenChi(nhiHopVoi(so))}</b>, Tam Hợp cùng <b>{tam.map(tenChi).join(", ")}</b></>;
};

const XemLa = ({ la }: { la: La }) => (
  <div className="xem-la" role="status">
    <h3>{tenLa(la)}</h3>
    <p><ToMau chu={`Hạ xuống: +${VAN.lucLa + la.cong} Lực.`} /></p>
    <p>{chuHop(la.so)}.</p>
    <p>{la.hoa ? <><b>{HOA[la.hoa].ten}.</b> <ToMau chu={HOA[la.hoa].mota} /></> : "Lá này chưa có hoa."}</p>
  </div>
);

// ---------- Chiếu: khách ngồi ----------

type Keo = { ma: number; tu: number; den: number; dx: number; dy: number; buoc: number };

function Chieu({ van, dien, tinh, soi, setSoi, gui, moNapAm }: { moNapAm: () => void; van: Van; dien?: Dien; tinh: Tinh; soi?: number; setSoi: (s?: number) => void; gui: (h: HanhDong) => boolean }) {
  const buoc = dien && !tinh.xong ? tinh.buoc : undefined;
  const [keo, setKeo] = useState<Keo>();
  const cam = useRef<{ ma: number; i: number; x: number; y: number; buoc: number }>(undefined);
  const vuaKeo = useRef(false);
  const ref = useRef<HTMLElement>(null);
  const tich = tichCo(van.khach.filter((k) => !biTat(van, k)));
  const cho = choChieu(van);
  const ngoi = van.khach.filter((k) => k.chat !== "via").length;
  const cot = Math.max(cho, van.khach.length + Math.max(0, cho - ngoi));

  useEffect(() => {
    if (soi === undefined) return;
    const bam = (e: Event) => !ref.current?.contains(e.target as Element) && setSoi(undefined);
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
    cam.current = { ma, i, x: e.clientX, y: e.clientY, buoc: o.length > 1 ? (o[1] as HTMLElement).offsetLeft - (o[0] as HTMLElement).offsetLeft : e.currentTarget.offsetWidth };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dua = (e: PointerEvent) => {
    const c = cam.current;
    if (!c) return;
    const [dx, dy] = [e.clientX - c.x, e.clientY - c.y];
    if (!keo && Math.hypot(dx, dy) < 7) return;
    vuaKeo.current = true;
    setSoi(undefined);
    setKeo({ ma: c.ma, tu: c.i, buoc: c.buoc, dx, dy, den: Math.max(0, Math.min(van.khach.length - 1, Math.round(c.i + dx / c.buoc))) });
  };
  const doiCho = (tu: number, den: number) => {
    const ma = van.khach.map((k) => k.ma);
    ma.splice(den, 0, ...ma.splice(tu, 1));
    gui({ t: "xepKhach", ma });
  };
  const tha = () => {
    cam.current = undefined;
    if (keo && keo.den !== keo.tu) doiCho(keo.tu, keo.den);
    setKeo(undefined);
  };
  const lech = (i: number): CSSProperties | undefined => {
    if (!keo) return;
    if (i === keo.tu) return { transform: `translate(${keo.dx}px, ${keo.dy}px) rotate(3deg)`, transition: "none", zIndex: 9 };
    const d = i > keo.tu && i <= keo.den ? -1 : i < keo.tu && i >= keo.den ? 1 : 0;
    return { transform: `translateX(${d * keo.buoc}px)` };
  };

  return (
    <section className="chieu" ref={ref} aria-label="Chiếu" style={{ "--cot": cot } as CSSProperties}>
      <div className={`khach${keo ? " keo" : ""}`}>
        {van.khach.map((k, i) => {
          const nay = buoc?.loai === "khach" && buoc.ma === k.ma;
          const trongTich = buoc?.loai === "tich" && TICH[buoc.tich!].can.includes(k.id);
          const dang = KHACH[k.id].dang?.(k, van);
          return (
            <span className={`cho-la${biTat(van, k) ? " bi-tat" : ""}`} key={k.ma} style={lech(i)}>
              <button
                className={`ngoi${nay || trongTich ? " nay" : ""}${nay && buoc.nhan ? " manh" : ""}`} aria-label={`${KHACH[k.id].ten}. ${KHACH[k.id].mota}`} aria-expanded={soi === k.ma}
                onPointerDown={(e) => nhac(e, k.ma, i)} onPointerMove={dua} onPointerUp={tha} onPointerCancel={() => { cam.current = undefined; setKeo(undefined); }}
                onClick={() => { if (vuaKeo.current) vuaKeo.current = false; else if (!dien) setSoi(soi === k.ma ? undefined : k.ma); }}
                onKeyDown={(e) => { const d = e.key === "ArrowLeft" ? i - 1 : e.key === "ArrowRight" ? i + 1 : -1; if (d >= 0 && d < van.khach.length) doiCho(i, d); }}
              ><TheKhach id={k.id} chat={k.chat} />{dang && <span className="dang">{dang}</span>}</button>
              {nay && <Noi chu={buoc.chu} />}
              {soi === k.ma && !keo && (
                <div className="bong">
                  <h3>{KHACH[k.id].ten}</h3>
                  <MoTaKhach id={k.id} chat={k.chat} van={van} />
                  {dang && <p>Đang có: <ToMau chu={dang} /></p>}
                  {biTat(van, k) && <p className="phu">Người gác đêm đang khóa thẻ này.</p>}
                  <button className="nut" onClick={() => gui({ t: "banKhach", ma: k.ma })}>Bán lấy {giaBanLai(k)} Lộc</button>
                </div>
              )}
            </span>
          );
        })}
        {Array.from({ length: Math.max(0, cho - ngoi) }, (_, i) => <span key={`t${i}`} className="o-trong" />)}
      </div>
      <DayNapAm van={van} nay={buoc?.loai === "napAm"} mo={moNapAm} />
      <p className="nhan-o">
        <span><span className="chu-chieu">Chiếu </span>{ngoi}/{cho}</span>
        {tich.map((t) => <span key={t} className="nhan-tich" title={TICH[t].can.map((id) => KHACH[id].ten).join(", ")}>{TICH[t].ten} <b>{chuThem(TICH[t].them)}</b></span>)}
      </p>
    </section>
  );
}

/** Mô tả khách, kèm chất liệu và những tích xưa có người này. */
function MoTaKhach({ id, chat, van }: { id: string; chat?: Van["khach"][number]["chat"]; van: Van }) {
  const co = (x: string) => x === id || van.khach.some((k) => k.id === x);
  const tich = DS_TICH.filter((t) => TICH[t].can.includes(id));
  return (
    <>
      <p><ToMau chu={KHACH[id].mota} /></p>
      {chat && <p><TenChat chat={chat} /></p>}
      {tich.map((t) => {
        const thieu = TICH[t].can.filter((x) => !co(x));
        const gan = TICH[t].can.some((x) => x !== id && co(x));
        return <p key={t} className={`dong-tich${gan ? " gan" : ""}`}>Tích {TICH[t].ten}: {thieu.length ? `cần thêm ${thieu.map((x) => KHACH[x].ten).join(" và ")}` : "đủ người"}, <ToMau chu={chuThem(TICH[t].them)} /></p>;
      })}
    </>
  );
}

// ---------- Tổng kết, chợ, gói, phép ----------

function TongKet({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const k = van.ketMan!;
  return (
    <section className="tong-ket">
      <h2>Thắng {tenDich(van)}</h2>
      <p>{k.cocCuu ? "Cóc Kiện Trời đã cứu màn này rồi rời chiếu." : <><b>{so(van.diem)}</b> điểm, vượt {so(mocHienTai(van))} điểm của {tenDich(van)}.</>}</p>
      <dl>{k.dong.map(([t, n], i) => <div key={t} style={{ animationDelay: `${i * 0.12}s` }}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {k.dong.reduce((s, [, n]) => s + n, 0)} Lộc, vào chợ</button>
    </section>
  );
}

const tenMon = (m: Mon) => (m.loai === "khach" ? KHACH[m.id].ten : m.loai === "sach" ? `Sách ${SACH[m.id].ten}` : m.loai === "phep" ? PHEP[m.id].ten : HOA[m.id].ten);
/** Chữ mô tả dài cỡ nào, để ô hàng nhỏ biết mà thu chữ lại. */
const doDai = (m: Mon) => (m.loai === "khach" ? KHACH[m.id].mota : m.loai === "sach" ? SACH[m.id].cap : m.loai === "phep" ? PHEP[m.id].mota : HOA[m.id].mota).length;
const TheMon = ({ m }: { m: Mon }) => (m.loai === "khach" ? <TheKhach id={m.id} chat={m.chat} /> : m.loai === "sach" ? <TheSach c={m.id} /> : m.loai === "phep" ? <ThePhep id={m.id} /> : <TheHoa5 id={m.id} />);
function MoTaMon({ m, van }: { m: Mon; van: Van }) {
  if (m.loai === "khach") return <MoTaKhach id={m.id} chat={m.chat} van={van} />;
  if (m.loai === "sach") {
    return <p><span className="y-sach">{SACH[m.id].mota}. </span>Lên cấp {(van.cap[m.id] ?? 0) + 2}: <ToMau chu={SACH[m.id].cap} />.</p>;
  }
  return <p><ToMau chu={m.loai === "phep" ? PHEP[m.id].mota : HOA[m.id].mota} /></p>;
}

function HangBan({ hinh, ten, nhan, children, gia, goc, ban, loi, mua, lop = "" }: { hinh: ReactNode; ten: string; nhan?: string; children: ReactNode; gia: number; goc: number; ban?: boolean; loi?: string; mua: () => void; lop?: string }) {
  if (ban) return <article className="hang da-ban"><p>Đã mua {ten}</p></article>;
  return (
    <article className={`hang ${lop}`}>
      {hinh}
      <div>
        <h3>{ten}{nhan && <small>{nhan}</small>}</h3>
        {children}
        <button className="nut" disabled={loi === "Không đủ Lộc"} onClick={mua}>{gia === 0 ? "Lấy, miễn phí" : <>Mua {gia} Lộc{gia < goc && <s>{goc}</s>}</>}</button>
      </div>
    </article>
  );
}
const HinhGoi5 = ({ id }: { id: GoiId }) => <span className={`hinh-goi g-${GOI[id].loai}${id.endsWith("-lon") ? " lon" : ""}`}><HinhGoi id={GOI[id].hinh as "goi-hoa"} /></span>;

function Cho({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const c = van.cho!;
  const doi = giaDoiHang(van);
  const nap = c.napAm;
  const quen = (m: Mon) => m.loai === "khach" && DS_TICH.some((t) => TICH[t].can.includes(m.id) && TICH[t].can.some((x) => x !== m.id && van.khach.some((k) => k.id === x)));
  return (
    <section className="cho">
      <div className="cho-dau">
        <h2>Chợ phiên</h2>
        <button className="nut" disabled={van.loc < doi} onClick={() => gui({ t: "doiHang" })}>{doi ? `Đổi hàng, ${doi} Lộc` : "Đổi hàng, miễn phí"}</button>
        <button className="nut do" onClick={() => gui({ t: "roiCho" })}>Sang màn tiếp</button>
      </div>
      <div className="quay">
        {c.mon.map((m) => (
          <HangBan key={m.ma} lop={`mon${quen(m) ? " quen" : ""}${doDai(m) > 58 ? " dai" : ""}`} hinh={<TheMon m={m} />} ten={tenMon(m)} nhan={m.loai === "khach" ? TEN_HANG[KHACH[m.id].hang] : undefined} gia={giaThat(van, m.gia)} goc={m.gia} ban={m.ban} loi={viSaoKhong(van, { t: "mua", ma: m.ma })} mua={() => gui({ t: "mua", ma: m.ma })}>
            <MoTaMon m={m} van={van} />
          </HangBan>
        ))}
        {c.goi.map((g) => <HangBan key={g.ma} hinh={<HinhGoi5 id={g.id} />} ten={GOI[g.id].ten} gia={giaThat(van, g.gia)} goc={g.gia} ban={g.ban} loi={viSaoKhong(van, { t: "muaGoi", ma: g.ma })} mua={() => gui({ t: "muaGoi", ma: g.ma })}><p>{GOI[g.id].mota}</p></HangBan>)}
        {nap && <HangBan hinh={<span className="hinh-nap-am"><HinhNapAm id={nap.id} /></span>} ten={NAP_AM[nap.id].ten} nhan="Nạp âm" gia={giaThat(van, GIA_NAP_AM)} goc={GIA_NAP_AM} ban={nap.ban} loi={viSaoKhong(van, { t: "muaNapAm" })} mua={() => gui({ t: "muaNapAm" })}><p><ToMau chu={NAP_AM[nap.id].mota} /><span className="phu-ngang"> Giữ đến hết ván. Mỗi chặng chỉ bày một nạp âm.</span></p></HangBan>}
      </div>
    </section>
  );
}

const NUT_GOI: Record<Mon["loai"], string> = { khach: "Mời lên chiếu", sach: "Đọc sách", phep: "Dùng ngay", hoa: "Gắn lên lá" };
function MoGoi({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const g = van.goi!;
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn {g.con}</h2>
      <div className="quay">
        {g.mon.map((m) => (
          <article key={m.ma} className="hang mo"><TheMon m={m} /><div><h3>{tenMon(m)}{m.loai === "khach" && <small>{TEN_HANG[KHACH[m.id].hang]}</small>}</h3><MoTaMon m={m} van={van} /><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: m.ma })}>{NUT_GOI[m.loai]}</button></div></article>
        ))}
        {g.la.map((l) => (
          <article key={l.id} className="hang mo"><LaGiap la={l} /><div><h3>{tenLa(l)}</h3><p>{l.hoa ? <>{HOA[l.hoa].ten}. <ToMau chu={HOA[l.hoa].mota} /></> : "Không mang hoa."}</p><button className="nut do" onClick={() => gui({ t: "chonGoi", ma: l.id })}>Thêm vào bộ</button></div></article>
        ))}
      </div>
      <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy nữa</button>
    </section>
  );
}

type PhepXong = { truoc: Van; sau: Van; ke: string; la?: number[]; ma?: number; phep?: PhepId; khach?: Van["khach"][number] };

/** Kể lại phép hay hoa vừa dùng đã làm gì. Hành động khác thì không có gì để kể. */
function keVe(truoc: Van, sau: Van, h: HanhDong): PhepXong | undefined {
  const ma = h.t === "mua" || h.t === "chonGoi" ? h.ma : undefined;
  const mon: Pick<Mon, "loai" | "id"> | undefined = h.t === "lamPhep" ? truoc.phep : h.t === "mua" ? truoc.cho?.mon.find((m) => m.ma === ma) : h.t === "chonGoi" ? truoc.goi?.mon.find((m) => m.ma === ma) : undefined;
  if (mon?.loai !== "phep" && mon?.loai !== "hoa") return;
  const la = h.t === "lamPhep" || h.t === "chonGoi" ? h.la : undefined;
  if (la?.length) {
    const cu = (id: number) => tenChi(laTheoId(truoc, id).so);
    const moi = (id: number) => tenChi(laTheoId(sau, id).so);
    const chung = { truoc, sau, la, ma };
    if (mon.loai === "hoa") return { ...chung, ke: `Đã gắn ${HOA[mon.id as HoaId].ten} lên ${la.length} lá.` };
    const id = mon.id as PhepId;
    if (id === "dau-thai") return { ...chung, ke: `${la.map((x) => `${cu(x)} hóa thành ${moi(x)}`).join(", ")}.` };
    if (id === "dong-loai") return { ...chung, ke: `${la.slice(1).map(cu).join(", ")} hóa thành ${cu(la[0])}.` };
    if (id === "phan-than") return { ...chung, ke: `Bộ bài có thêm 1 lá ${cu(la[0])} y hệt.` };
    if (id === "hoa-vang") return { ...chung, ke: `${la.map(cu).join(", ")} đã rời bộ bài, còn ${sau.bo.length} lá.` };
    return { ...chung, ke: `${la.map(cu).join(", ")} đã thành ${TEN_HANH[PHEP[id].hanh!]}.` };
  }
  const id = mon.id as PhepId;
  // Phép cần chọn lá mà mua ở chợ thì mới mở màn chọn lá, chưa làm gì.
  if (mon.loai === "hoa" || PHEP[id].chon) return;
  const chung = { truoc, sau, phep: id };
  if (id === "than-tai") return { ...chung, ke: `Được thêm ${Math.max(0, sau.loc > 40 ? 20 : sau.loc / 2)} Lộc, giờ bạn có ${sau.loc} Lộc.` };
  if (id === "moi-khach") {
    const khach = sau.khach.find((k) => !truoc.khach.some((x) => x.ma === k.ma));
    return { ...chung, khach, ke: khach ? `${KHACH[khach.id].ten} tới ngồi chiếu. ${KHACH[khach.id].mota}` : "Không có ai tới." };
  }
  if (id === "trang-men") {
    const khach = sau.khach.find((k) => k.chat && !truoc.khach.find((x) => x.ma === k.ma)?.chat);
    return { ...chung, khach, ke: khach ? `${KHACH[khach.id].ten} được phủ ${CHAT[khach.chat!].ten}. ${CHAT[khach.chat!].mota}` : PHEP[id].mota };
  }
  if (id === "xin-loc") {
    const c = DS_SACH.find((x) => (sau.cap[x] ?? 0) - (truoc.cap[x] ?? 0) >= 2);
    if (c === "nhiHop" || c === "tamHop") return { ...chung, ke: `${NHOM[c].ten} lên cấp ${(sau.cap[c] ?? 0) + 1}, giờ là ${gocNhom(sau, c).luc} Lực, ${gocNhom(sau, c).khi} Khí.` };
  }
  return { ...chung, ke: PHEP[id].mota };
}

/** 8 lá bày ra để đặt hoa hay phép. Làm xong thì chính các lá đó đổi tại chỗ. */
function TamLa({ van, ds, chon, bam, soThu, xong }: { van: Van; ds: number[]; chon: number[]; bam: (id: number) => void; soThu: boolean; xong?: PhepXong }) {
  const them = xong?.sau.bo.find((l) => !xong.truoc.bo.some((x) => x.id === l.id));
  // Màn hẹp phải cuộn xuống mới bấm được món cuối, làm xong thì đưa các lá về lại tầm mắt.
  const khung = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (xong) khung.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [xong]);
  return (
    <div className="tam-la" ref={khung}>
      {ds.map((id) => {
        const trung = (xong?.la ?? chon).includes(id);
        const nay = xong?.sau.bo.find((l) => l.id === id);
        const lop = !xong ? "" : !trung ? "ngoai-cuoc" : nay ? "vua-dat" : "bay-mat";
        return (
          <div key={id} className="o-la">
            <LaGiap la={{ ...(nay ?? laTheoId(van, id)), up: false }} chon={trung} thu={trung && !xong && soThu ? chon.indexOf(id) + 1 : undefined} lop={lop} bam={() => !xong && bam(id)} />
            {trung && them && <LaGiap la={{ ...them, up: false }} lop="la-chep" />}
          </div>
        );
      })}
    </div>
  );
}

/** Gói Hoa, Gói Phép: 8 lá bài bày ở trên, các món nằm dưới. Chọn lá rồi bấm món để đặt lên. */
function GoiDat({ van, gui, nhan, xong, thoiXem }: { van: Van; gui: (h: HanhDong) => boolean; nhan: (s: string) => void; xong?: PhepXong; thoiXem: () => void }) {
  const g = van.goi!;
  const hoa = GOI[g.id].loai === "hoa";
  const [chon, setChon] = useState<number[]>([]);
  const nhieu = Math.max(1, ...g.mon.map((m) => soLaDat(m) ?? 0));
  const bam = (id: number) => {
    keuChon();
    setChon(chon.includes(id) ? chon.filter((x) => x !== id) : chon.length >= nhieu ? [...chon.slice(1), id] : [...chon, id]);
  };
  const dat = (m: Mon) => {
    if (xong) return;
    const h: HanhDong = { t: "chonGoi", ma: m.ma, la: soLaDat(m) ? chon : undefined };
    const loi = viSaoKhong(van, h);
    if (loi) return nhan(loi === "Chọn ít nhất 1 lá" ? "Chọn lá bài ở trên trước đã" : loi);
    gui(h);
  };
  return (
    <section className="goi-dat">
      <div className="goi-dat-dau">
        <h2>{xong ? "Đã xong" : `${GOI[g.id].ten}: còn lấy ${g.con}`}</h2>
        <p>{xong ? xong.ke : chon.length ? `Đã chọn ${chon.length} lá. Bấm ${hoa ? "hoa" : "phép"} ở dưới để đặt lên.` : hoa ? `Chọn tối đa ${nhieu} lá bài trước.` : "Chọn lá bài trước, rồi bấm phép."}</p>
      </div>
      <TamLa van={van} ds={g.tay!} chon={chon} bam={bam} soThu={!hoa} xong={xong} />
      <div className="mon-dat" style={{ "--mon": g.mon.length } as CSSProperties}>
        {g.mon.map((m) => {
          const can = soLaDat(m);
          const duoc = !xong && !viSaoKhong(van, { t: "chonGoi", ma: m.ma, la: chon });
          return (
            <article key={m.ma} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && dat(m)} className={`hang${duoc ? " san-sang" : ""}${xong ? (xong.ma === m.ma ? " dang-dat" : " ngoai-cuoc") : ""}`} onClick={() => dat(m)}>
              <TheMon m={m} />
              <div><h3>{tenMon(m)}{!hoa && <small>{can ? `tối đa ${can} lá` : "dùng ngay"}</small>}</h3><MoTaMon m={m} van={van} /></div>
            </article>
          );
        })}
      </div>
      {xong
        ? <button className="nut do" onClick={() => { setChon([]); thoiXem(); }}>{xong.sau.pha === "goi" ? "Lấy tiếp" : "Xong"}</button>
        : <button className="nut nhe" onClick={() => gui({ t: "boGoi" })}>Không lấy nữa</button>}
    </section>
  );
}

function LamPhep({ van, gui, xong, thoiXem }: { van: Van; gui: (h: HanhDong) => boolean; xong?: PhepXong; thoiXem: () => void }) {
  const p = van.phep!;
  const hoa = p.loai === "hoa";
  const [chon, setChon] = useState<number[]>([]);
  const bam = (id: number) => {
    keuChon();
    setChon(chon.includes(id) ? chon.filter((x) => x !== id) : chon.length >= p.chon ? [...chon.slice(1), id] : [...chon, id]);
  };
  return (
    <section className="lam-phep">
      <div className="dau-phep">
        {hoa ? <TheHoa5 id={p.id} /> : <ThePhep id={p.id} />}
        <div>
          <h2>{hoa ? HOA[p.id].ten : PHEP[p.id].ten}</h2>
          <p>{xong ? xong.ke : hoa ? <><ToMau chu={HOA[p.id].mota} /> Chọn tối đa {p.chon} lá để gắn. Lá đã có hoa thì hoa cũ rụng đi.</> : <ToMau chu={PHEP[p.id].mota} />}</p>
        </div>
      </div>
      <TamLa van={van} ds={p.la} chon={chon} bam={bam} soThu={p.id === "dong-loai"} xong={xong} />
      <div className="nut-hang">
        {xong ? (
          <button className="nut do" onClick={thoiXem}>Xong</button>
        ) : (
          <>
            <button className="nut do" disabled={!!viSaoKhong(van, { t: "lamPhep", la: chon })} onClick={() => gui({ t: "lamPhep", la: chon })}>{hoa ? "Gắn hoa" : "Làm phép"}</button>
            <button className="nut" onClick={() => gui({ t: "boPhep" })}>Bỏ qua</button>
          </>
        )}
      </div>
    </section>
  );
}

function KetVan({ van, choiLai, veDau, tiep }: { van: Van; choiLai: () => void; veDau: () => void; tiep: () => void }) {
  const thang = van.pha === "thang";
  const t = van.thongKe;
  return (
    <section className={`ket-van${thang ? " thang" : ""}`}>
      <div className="con-gac"><img src={anhCon(thang ? 5 : van.man === 2 ? GAC[van.gac].con : 4)} alt="" /></div>
      <div>
        <h2>{thang ? "Qua trọn 8 chặng" : `Dừng ở chặng ${van.chang + 1}, màn ${TEN_MAN[van.man]}`}</h2>
        <p>{thang ? `${GAC[van.gac].ten} đã chịu thua. Bạn có thể đi tiếp, mốc điểm sẽ tăng rất nhanh.` : `Bạn được ${so(van.diem)} điểm, ${tenDich(van)} giữ ${so(mocHienTai(van))} điểm.`}</p>
        <dl>
          <div><dt>Số màn đã qua</dt><dd>{t.soMan}</dd></div>
          <div><dt>Nhóm cao điểm nhất{t.boCao ? `, ${t.boCao}` : ""}</dt><dd>{so(t.diemCao)}</dd></div>
          <div><dt>Tích xưa đã gặp</dt><dd>{t.tich.length}</dd></div>
        </dl>
        <div className="nut-hang">
          {thang && <button className="nut do" onClick={tiep}>Đi tiếp chặng 9</button>}
          {!van.ngay && <button className={`nut${thang ? "" : " do"}`} onClick={choiLai}>Ván mới, cùng bộ bài</button>}
          <button className="nut" onClick={veDau}>Đổi bộ bài</button>
        </div>
      </div>
    </section>
  );
}

// ---------- Các bảng tra cứu ----------

function Bang({ ten, children, dong }: { ten: string; children: ReactNode; dong: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} className="bang-noi" aria-label={ten} onCancel={(e) => { e.preventDefault(); dong(); }} onClick={(e) => e.target === ref.current && dong()}>
      <div className="trong">
        <header><h2>{ten}</h2><button className="nut nhe" onClick={dong}>Đóng</button></header>
        <div className="than">{children}</div>
      </div>
    </dialog>
  );
}

/** Năm thứ làm điểm lớn lên, kèm con số hiện tại của ván. */
function BangNhom({ van }: { van?: Van }) {
  const cap = (c: SachId) => van?.cap[c] ?? 0;
  const gia = (c: SachId): ReactNode => {
    if (c === "nhiHop" || c === "tamHop") return <><b className="mau-luc">{so(NHOM[c].luc + cap(c) * NHOM[c].capLuc)}</b>×<b className="mau-khi">{so(NHOM[c].khi + cap(c) * NHOM[c].capKhi)}</b></>;
    const v = van ?? VAN_TRONG;
    return <b className="mau-khi">{c === "da" ? `+${daMoiNhom(v)}` : `×${so(c === "dongSac" ? heDongSac(v) : heLienTay(v, 2))}`}</b>;
  };
  return (
    <>
      <ul className="bang-cac-bo">
        {DS_SACH.map((c) => (
          <li key={c}>
            <HinhBo c={c} />
            <div><h3>{SACH[c].ten}{van && <small>cấp {cap(c) + 1}</small>}</h3><p>{SACH[c].mota}.</p></div>
            <p className="goc-bo">{gia(c)}</p>
          </li>
        ))}
      </ul>
      <h3>Dấu tròn: 6 cặp Nhị Hợp</h3>
      <p className="ds-hop">{NHOM_NHI_HOP.map((n) => <NhomCon key={n[0]} n={n} loai="nhi" />)}</p>
      <h3>Dấu tam giác: 4 bộ Tam Hợp</h3>
      <p className="ds-hop">{NHOM_TAM_HOP.map((n) => <NhomCon key={n[0]} n={n} loai="tam" />)}</p>
    </>
  );
}
const VAN_TRONG = { cap: {} } as Van;

function BangNapAm({ van }: { van: Van }) {
  return <ul className="bang-nap-am">{van.napAm.map((id) => <li key={id}><HinhNapAm id={id} /><div><h3>{NAP_AM[id].ten}</h3><p className="phu">{NAP_AM[id].nghia}</p><p><ToMau chu={NAP_AM[id].mota} /></p></div></li>)}</ul>;
}

function BangBo({ van }: { van: Van }) {
  const con = new Set(van.pha === "choi" ? van.rut : van.bo.map((l) => l.id));
  return (
    <>
      {van.pha === "choi" && <p>Lá mờ là lá đã ra khỏi chồng rút trong màn này. Còn {van.rut.length} lá chưa lật.</p>}
      {HANH.map((h) => {
        const ds = van.bo.filter((l) => l.hanh === h).sort((a, b) => a.so - b.so);
        return ds.length > 0 && <section key={h} className="hang-bo"><h3>{TEN_HANH[h]}, {ds.length} lá</h3><div className="luoi">{ds.map((l) => <LaGiap key={l.id} la={{ ...l, up: false }} lop={con.has(l.id) ? "" : "mo"} />)}</div></section>;
      })}
    </>
  );
}

function BangSo({ s }: { s: So }) {
  const [xem, setXem] = useState<"khach" | "tich" | "ky-luc">("khach");
  const [ai, setAi] = useState<string>();
  const co = new Set(s.gap);
  return (
    <div className="so-suu-tap">
      <div className="xep" role="group" aria-label="Phần của sổ">
        {([["khach", `Khách ${s.gap.length}/${DS_KHACH.length}`], ["tich", `Tích xưa ${s.tich.length}/${DS_TICH.length}`], ["ky-luc", "Kỷ lục"]] as const).map(([k, t]) => <button key={k} aria-pressed={xem === k} onClick={() => setXem(k)}>{t}</button>)}
      </div>
      {xem === "khach" && (
        <>
          <p className="phu">Mời một khách lên chiếu thì khách đó vào sổ. Bấm vào thẻ để xem lại.</p>
          {(["thuong", "quy", "hiem", "than"] as Hang[]).map((h) => {
            const ds = DS_KHACH.filter((id) => KHACH[id].hang === h);
            return (
              <section key={h} className="hang-so">
                <h3>{TEN_HANG[h]}, {ds.filter((id) => co.has(id)).length}/{ds.length}</h3>
                <div className="luoi-khach">
                  {ds.map((id) => (co.has(id) ? (
                    <button key={id} onClick={() => setAi(ai === id ? undefined : id)} aria-pressed={ai === id}><TheKhach id={id} /></button>
                  ) : <TheUp key={id} />))}
                </div>
                {ai && ds.includes(ai) && <p className="ke-khach"><b>{KHACH[ai].ten}.</b> <ToMau chu={KHACH[ai].mota} /></p>}
              </section>
            );
          })}
        </>
      )}
      {xem === "tich" && (
        <ul className="ds-tich">
          {DS_TICH.map((t) => {
            const gap = s.tich.includes(t);
            return (
              <li key={t} className={gap ? "gap" : ""}>
                <h3>{TICH[t].ten} <ToMau chu={chuThem(TICH[t].them)} /></h3>
                <p>{TICH[t].can.map((id) => KHACH[id].ten).join(" + ")}</p>
                <p className="ke">{gap ? TICH[t].ke : "Mời đủ người lên chiếu để đọc tích này."}</p>
              </li>
            );
          })}
        </ul>
      )}
      {xem === "ky-luc" && (
        <dl>
          <div><dt>Ván đã chơi</dt><dd>{s.soVan}</dd></div>
          <div><dt>Ván thắng</dt><dd>{s.thang}</dd></div>
          <div><dt>Màn Đêm đã qua</dt><dd>{s.soDem}</dd></div>
          <div><dt>Đi xa nhất trong một ván</dt><dd>{s.xaNhat} màn</dd></div>
          <div><dt>Nhóm cao điểm nhất</dt><dd>{so(s.diemCao)}</dd></div>
        </dl>
      )}
    </div>
  );
}

const NhomCon = ({ n, loai }: { n: number[]; loai: "nhi" | "tam" }) => <span><DauHop loai={loai} nhom={n} />{n.map((c) => <img key={c} src={anhCon(c)} alt="" draggable={false} />)}{n.map(tenChi).join(" ")}</span>;

function Luat() {
  return (
    <div className="luat">
      <h3>Chơi trong 3 bước</h3>
      <ol>
        <li><b>Nhặt 1 lá</b> trong {VAN.soO} lá ngửa trên bàn. Bấm một lần để xem, bấm lần nữa để nhặt.</li>
        <li><b>Hạ nhóm</b> khi trên tay có các con khác nhau cùng một dấu: 2 con cùng dấu <b>tròn</b> là Nhị Hợp, 3 con cùng dấu <b>tam giác</b> là Tam Hợp. Dấu in sẵn cạnh tên con giáp, trong dấu có vẽ luôn các con hợp nhau.</li>
        <li><b>Vượt điểm của đối thủ</b> trước khi hết {VAN.lanNhat} lượt nhặt thì qua màn, rồi vào chợ mời khách.</li>
      </ol>
      <h3>Đối thủ ngồi ngay trước mặt</h3>
      <p>Bạn nhặt xong thì con giáp đối diện cũng nhặt 1 lá. Lá nó đang nhắm luôn có viền đỏ, bạn lấy trước thì nó phải tìm lá khác. Nó đủ nhóm thì hạ, và điểm bạn phải vượt sẽ tăng thêm. Mỗi con có một nết nhặt riêng, hiểu nết của nó là đoán được nước sau.</p>
      <h3>Điểm = Lực × Khí</h3>
      <ul>
        <li>Mỗi lá hạ xuống cho <ToMau chu={`+${VAN.lucLa} Lực`} />, con nào cũng như nhau. Nhóm có thêm Lực và Khí gốc.</li>
        <li><b>Đà:</b> mỗi nhóm đã hạ trong màn cho mọi nhóm sau <ToMau chu={`+${daMoiNhom(VAN_TRONG)} Khí`} />. Nên hạ nhóm nhỏ trước, nhóm lớn sau.</li>
        <li><b>Đồng Sắc:</b> cả nhóm cùng một màu thì <ToMau chu={`×${heDongSac(VAN_TRONG)} Khí`} />.</li>
        <li><b>Liền Tay:</b> giữ bài lại rồi hạ nhiều nhóm liền nhau, không nhặt lá mới ở giữa. Nhóm thứ hai <ToMau chu={`×${so(heLienTay(VAN_TRONG, 2))} Khí`} />, nhóm thứ ba <ToMau chu={`×${so(heLienTay(VAN_TRONG, 3))} Khí`} />.</li>
      </ul>
      <h3>Tay đầy và xoay bàn</h3>
      <p>Tay cầm tối đa {VAN.tay} lá. Đầy tay thì phải hạ bớt, hoặc thả 1 lá về bàn để đổi lấy lá mới. Bàn không có gì hay thì <b>xoay bàn</b>: cả {VAN.soO} lá ngửa được thay, không mất lượt nhặt.</p>
      <h3>Khách là linh hồn của ván</h3>
      <p>Có {DS_KHACH.length} khách, mỗi người một tài, chiếu chỉ có {VAN.choChieu} chỗ. Khách tính từ trái sang phải, nên hãy để người cộng Khí ngồi trước, người <ToMau chu="×2 Khí" /> ngồi sau. Kéo thả để đổi chỗ.</p>
      <p><b>Tích xưa:</b> khi đủ nhân vật của một truyện ngồi chung chiếu, ví dụ Sơn Tinh, Thủy Tinh và Mỵ Nương, bạn được thưởng thêm rất lớn. Có {DS_TICH.length} tích. Đã có một người trên chiếu thì người cùng tích dễ ra chợ hơn.</p>
      <p><b>Chất liệu:</b> thỉnh thoảng khách mang chất liệu đẹp. {DS_CHAT.map((c) => <span key={c} className="dong"><b>{CHAT[c].ten}:</b> <ToMau chu={CHAT[c].mota} /></span>)}</p>
      <h3>Những thứ khác ở chợ</h3>
      <ul>
        <li><b>Sách</b> nâng cấp Nhị Hợp, Tam Hợp, Đà, Đồng Sắc hoặc Liền Tay, dùng ngay.</li>
        <li><b>Hoa</b> gắn lên lá bài. Mở Gói Hoa thì có 8 lá ngẫu nhiên hiện ra để gắn luôn. Có {DS_HOA.length} loại hoa.</li>
        <li><b>Phép</b> sửa bộ bài: đổi màu, chép thêm, bỏ bớt lá. Có {DS_PHEP.length} phép, dùng ngay.</li>
        <li><b>Nạp âm</b> có tác dụng đến hết ván, mỗi chặng một cái, xếp ở góc phải cạnh hàng khách. Có {DS_NAP_AM.length} nạp âm.</li>
      </ul>
      <p>Lộc để dành sinh lãi: cứ {VAN.laiMoi} Lộc được thêm 1 mỗi màn, tối đa {VAN.laiToiDa}. Cứ dư {VAN.duNhat} lượt nhặt cũng được 1 Lộc.</p>
      <h3>Các nhóm</h3>
      <BangNhom />
    </div>
  );
}
