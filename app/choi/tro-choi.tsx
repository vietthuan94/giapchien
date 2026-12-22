"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  BO_BAI, BOSS, BUA, CHUC_NANG, COMBO, DS_HOA, GIA_BUA, GOI, HANH, HOA, LA_NGU_HANH, NHOM_NHI_HOP, NHOM_TAM_HOP, NHOM_TU_XUNG,
  QUA, TEN_HANG, TEN_HANH, TEN_MAN, THU_TU_COMBO, VAN, nhiHopVoi, tenChi, tenCon, type HoaId, type NguHanhId,
} from "../../lib/giap/du-lieu.ts";
import { tenBo, type KetQua, type La } from "../../lib/giap/cham-diem.ts";
import {
  baLaSapRut, bossChang, choChieu, choTui, giaBanLai, giaDoiHang, giaThat, laDem, laTheoId, lam, mocDiem, mocHienTai, vanMoi, viSaoKhong, xemTruoc,
  type HanhDong, type Mon, type Van,
} from "../../lib/giap/van-choi.ts";
import { datAmThanh, keuChon, keuThang, keuThua, keuTien, not } from "./am-thanh.ts";
import { HinhBua, HinhGoi, HinhLoc } from "./hinh.tsx";
import { type GoiY, LaBai, TheChucNang, TheHoa, TheNguHanh, anh, datTranh, tenLa, type KhoTranh } from "./the-bai.tsx";

const KHOA = "giap-van-1";
const KHOA_CAI = "giap-cai-dat";
const so = (n: number) => n.toLocaleString("vi-VN");

type Xep = "so" | "hanh";
type Dien = { kq: KetQua; la: La[]; i: number; sau: Van };
type Mo = { loai: "combo" | "bo" | "luat" | "boVan" } | { loai: "khach"; ma: number } | { loai: "tui"; ma: number };
type Gan = { nguon: "tui" | "goi"; ma: number; hoa: HoaId };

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

const cungNhom = (ds: number[][], a: number, b: number) => a !== b && ds.some((n) => n.includes(a) && n.includes(b));

export default function TroChoi({ tranh = {} }: { tranh?: KhoTranh }) {
  datTranh(tranh);
  const [van, setVan] = useState<Van>();
  const [sanSang, setSanSang] = useState(false);
  const [vaoBan, setVaoBan] = useState(false);
  const [chon, setChon] = useState<number[]>([]);
  const [dien, setDien] = useState<Dien>();
  const [mo, setMo] = useState<Mo>();
  const [gan, setGan] = useState<Gan>();
  const [bao, setBao] = useState<string>();
  const [cai, setCai] = useState<{ xep: Xep; tieng: boolean; daXemLuat?: boolean }>({ xep: "so", tieng: true });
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
    setMo(cai.daXemLuat ? undefined : { loai: "luat" });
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
      return true;
    }
    if (["mua", "muaBua", "muaGoi", "banKhach", "banTui", "nhanThuong"].includes(h.t)) keuTien();
    if (h.t === "doi") not(1);
    if (h.t === "dungTui" || h.t === "chonGoi") [3, 5, 7].forEach((b, i) => not(b, i * 0.07));
    if (h.t !== "xoay") setChon([]);
    setVan(sau);
    return true;
  }, [van, dien, cai.xep, nhan]);

  // Diễn lại từng bước chấm điểm.
  useEffect(() => {
    if (!dien) return;
    const { kq, i, sau } = dien;
    const nhanh = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (i < kq.buoc.length) {
      not(i);
      const cho = i === 0 ? 520 : Math.max(150, 400 - kq.buoc.length * 14);
      const t = setTimeout(() => setDien({ ...dien, i: i + 1 }), nhanh ? cho * 0.7 : cho);
      return () => clearTimeout(t);
    }
    if (sau.pha === "thua") keuThua();
    else if (sau.pha !== "choi") keuThang();
    else not(7, 0, 0.6);
    const t = setTimeout(() => {
      setVan(sau);
      setDien(undefined);
    }, sau.pha === "choi" ? 750 : 1300);
    return () => clearTimeout(t);
  }, [dien]);

  if (!sanSang) return <main className="giap" />;
  if (!van || !vaoBan) {
    return <ManMo van={van} batDau={batDau} tiep={() => setVaoBan(true)} />;
  }

  const xepLai = (xep: Xep) => {
    setCai({ ...cai, xep });
    if (dien) return;
    const v = xepTay(van, xep);
    ghi(KHOA, v);
    setVan(v);
  };
  const dungGoi = (m: Mon) => (m.loai === "hoa" ? setGan({ nguon: "goi", ma: m.ma, hoa: m.id }) : void gui({ t: "chonGoi", ma: m.ma }));

  return (
    <main className={`giap pha-${van.pha}`}>
      <DauBan van={van} dien={dien} moBang={(loai) => setMo({ loai })} tieng={cai.tieng} doiTieng={() => setCai({ ...cai, tieng: !cai.tieng })} />
      <div className="san">
        {van.pha === "chonMan" && <ChonMan van={van} gui={gui} />}
        {van.pha === "choi" && <BanChoi van={van} dien={dien} chon={chon} setChon={setChon} gui={gui} nhan={nhan} xep={cai.xep} xepLai={xepLai} />}
        {van.pha === "tongKet" && <TongKet van={van} gui={gui} />}
        {van.pha === "cho" && <Cho van={van} gui={gui} />}
        {van.pha === "goi" && <MoGoi van={van} gui={gui} dung={dungGoi} />}
        {(van.pha === "thua" || van.pha === "thang") && <KetVan van={van} choiLai={batDau} />}
      </div>
      <Chieu van={van} dien={dien} mo={setMo} />
      {mo?.loai === "combo" && <Bang ten="Các combo" dong={() => setMo(undefined)}><BangCombo van={van} /></Bang>}
      {mo?.loai === "bo" && <Bang ten={`Bộ bài, ${van.bo.length} lá`} dong={() => setMo(undefined)}><BangBo van={van} /></Bang>}
      {mo?.loai === "luat" && <Bang ten="Cách chơi" dong={() => setMo(undefined)}><Luat /></Bang>}
      {mo?.loai === "boVan" && (
        <Bang ten="Bỏ ván này?" dong={() => setMo(undefined)}>
          <p>Ván đang chơi sẽ mất và bạn bắt đầu lại từ chặng 1.</p>
          <div className="nut-hang"><button className="nut" onClick={() => setMo(undefined)}>Chơi tiếp</button><button className="nut do" onClick={batDau}>Bắt đầu ván mới</button></div>
        </Bang>
      )}
      {mo?.loai === "khach" && <ChiTietKhach van={van} ma={mo.ma} chon={chon} khoa={!!dien} gui={gui} dong={() => setMo(undefined)} />}
      {mo?.loai === "tui" && <ChiTietTui van={van} ma={mo.ma} khoa={!!dien} gui={gui} dong={() => setMo(undefined)} gan={(ma, hoa) => { setMo(undefined); setGan({ nguon: "tui", ma, hoa }); }} />}
      {gan && <GanHoa van={van} gan={gan} dong={() => setGan(undefined)} xong={(laGan) => gui({ t: gan.nguon === "tui" ? "dungTui" : "chonGoi", ma: gan.ma, laGan }) && setGan(undefined)} />}
      <p className={`bao${bao ? " hien" : ""}`} role="status">{bao}</p>
    </main>
  );
}

// ---------- Mở đầu ----------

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

// ---------- Đầu bàn ----------

function DauBan({ van, dien, moBang, tieng, doiTieng }: { van: Van; dien?: Dien; moBang: (l: "combo" | "bo" | "luat" | "boVan") => void; tieng: boolean; doiTieng: () => void }) {
  const moc = mocHienTai(van);
  const xong = dien && dien.i >= dien.kq.buoc.length;
  const diem = van.diem + (xong ? dien.kq.diem : 0);
  const trongMan = van.pha === "choi" || van.pha === "tongKet";
  return (
    <header className="dau">
      <div className="vi-tri">
        <b>Chặng {van.chang + 1}<small> trên {VAN.soChang}</small></b>
        <span>Màn {TEN_MAN[van.man]}</span>
      </div>
      <div className="moc" role="progressbar" aria-label="Điểm của màn" aria-valuenow={trongMan ? diem : 0} aria-valuemin={0} aria-valuemax={moc}>
        <i style={{ transform: `scaleX(${trongMan ? Math.min(1, diem / moc) : 0})` }} />
        <span><b>{trongMan ? so(diem) : "0"}</b> / {so(moc)} điểm</span>
      </div>
      <div className="loc" title="Lộc: tiền trong ván"><HinhLoc /><b>{van.loc}</b><span>Lộc</span></div>
      <nav>
        <button onClick={() => moBang("combo")}>Combo</button>
        <button onClick={() => moBang("bo")}>Bộ bài</button>
        <button onClick={() => moBang("luat")}>Cách chơi</button>
        <button onClick={doiTieng} aria-pressed={tieng}>{tieng ? "Tắt tiếng" : "Bật tiếng"}</button>
        <button onClick={() => moBang("boVan")}>Ván mới</button>
      </nav>
    </header>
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
            <p className="moc-man"><b>{so(mocDiem(van.chang, i))}</b> điểm</p>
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

function BanChoi({ van, dien, chon, setChon, gui, nhan, xep, xepLai }: {
  van: Van; dien?: Dien; chon: number[]; setChon: (c: number[]) => void; gui: (h: HanhDong) => void; nhan: (s: string) => void; xep: Xep; xepLai: (x: Xep) => void;
}) {
  const danhIds = useMemo(() => new Set(dien?.la.map((l) => l.id)), [dien]);
  const tay = van.tay.filter((id) => !danhIds.has(id)).map((id) => laTheoId(van, id));
  const laChon = tay.filter((l) => chon.includes(l.id));
  const coUp = laChon.some((l) => l.up);
  const xem = laChon.length && !coUp && !dien ? xemTruoc(van, chon) : undefined;
  const buoc = dien ? dien.kq.buoc[Math.min(dien.i, dien.kq.buoc.length - 1)] : undefined;
  const xong = !!dien && dien.i >= dien.kq.buoc.length;
  const kq = dien?.kq ?? xem;
  const boss = laDem(van) ? bossChang(van) : [];
  const sap = baLaSapRut(van);

  const bam = (id: number) => {
    if (dien) return;
    if (chon.includes(id)) setChon(chon.filter((x) => x !== id));
    else if (chon.length >= VAN.chonToiDa) return nhan(`Chọn tối đa ${VAN.chonToiDa} lá`);
    else setChon([...chon, id]);
    keuChon();
  };
  const goiY = (l: La) => {
    if (!laChon.length || coUp || chon.includes(l.id) || l.up) return undefined;
    if (laChon.some((c) => c.so === l.so)) return ["cung" as const];
    const co = (ds: number[][]) => laChon.some((c) => cungNhom(ds, c.so, l.so));
    return [co(NHOM_NHI_HOP) && "nhi", co(NHOM_TAM_HOP) && "tam", co(NHOM_TU_XUNG) && "xung"].filter(Boolean) as GoiY[];
  };

  let loiNhac: ReactNode = "Chọn từ 1 đến 5 lá để đánh, hoặc đổi lấy lá mới.";
  if (coUp) loiNhac = "Có lá úp nên chưa biết điểm.";
  else if (kq) {
    const an = (dien?.la ?? laChon).length - kq.anDiem.length;
    const mot = laChon.length === 1 && !dien ? laChon[0] : undefined;
    const nho = van.khach.filter((k) => (k.id === "chu-cuoi" || k.id === "thach-sanh") && kq.buoc.some((b) => b.loai === "khach" && b.ma === k.ma)).map((k) => k.id);
    const thua = nho.includes("thach-sanh") ? `${an} lá thừa cộng Lực nhờ Thạch Sanh.` : `${an} lá thừa không ăn điểm.`;
    if (kq.boQua) loiNhac = <b className="vi-sao">Cũng là {tenBo(kq.boQua)}, {so(kq.boQua.diem)} điểm. Độc Hành cao hơn{nho.length > 0 && ` nhờ ${nho.map((id) => CHUC_NANG[id].ten).join(" và ")}`}.</b>;
    else loiNhac = mot?.hoa ? `${tenLa(mot)}, ${HOA[mot.hoa].ten}: ${HOA[mot.hoa].mota}` : kq.giaiHan.length ? `Đã giải luật của ${kq.giaiHan.map(tenChi).join(" và ")}.` : an > 0 ? thua : "Mọi lá đều ăn điểm.";
  }

  return (
    <section className="ban-choi">
      <div className="mat-ban">
        {boss.length > 0 && (
          <aside className="boss">
            {boss.map((b) => (
              <div key={b} className={kq?.giaiHan.includes(b) ? "giai" : ""}>
                <img src={anh(`con/${b}.webp`)} alt="" />
                <p><b>{tenChi(b)} gác đêm</b> {luatBoss(van, b)} <em>Giải bằng {tenChi(nhiHopVoi(b))}.</em></p>
              </div>
            ))}
          </aside>
        )}
        <div className="giua">
          <div className="danh-ra">
            {dien?.la.map((l) => {
              const an = dien.kq.anDiem.includes(l.id);
              const nay = !xong && buoc?.loai === "la" && buoc.ma === l.id;
              return <LaBai key={l.id} la={l} bay={`vao${an ? "" : " thua"}${nay ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} />;
            })}
          </div>
          <div className={`tinh${xong ? " xong" : ""}`} aria-live="polite">
            <h2>{coUp ? "Lá úp" : kq ? tenBo(kq) : `Còn ${van.conDanh} lần đánh`}</h2>
            <p className="phep">
              <span className="luc" key={`l${buoc?.luc}`}><b>{so(buoc?.luc ?? xem?.luc ?? 0)}</b> Lực</span>
              <span className="nhan">×</span>
              <span className="khi" key={`k${buoc?.khi}`}><b>{so(buoc?.khi ?? xem?.khi ?? 0)}</b> Khí</span>
              {(xong || xem) && <span className="bang">= <b>{so(kq!.diem)}</b></span>}
            </p>
            <p className="nhac">{loiNhac}</p>
          </div>
        </div>
        <aside className="rut">
          <div className="chong"><img src={anh("khung/mat-sau.webp")} alt="" /><span>{van.rut.length} lá</span></div>
          {sap.length > 0 && <div className="sap"><span>Sắp rút</span>{sap.map((l) => <LaBai key={l.id} la={{ ...l, up: false }} />)}</div>}
        </aside>
      </div>
      <div className="tay-bai">
        {tay.map((l) => {
          const nay = !xong && buoc?.loai === "tay" && buoc.ma === l.id;
          return <LaBai key={l.id} la={l} chon={chon.includes(l.id)} goiY={goiY(l)} bay={`chia${nay ? " nay" : ""}`} chu={nay ? buoc.chu : undefined} onClick={() => bam(l.id)} tat={!!dien} />;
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

// ---------- Chiếu hoa: lá chức năng và túi ----------

function Chieu({ van, dien, mo }: { van: Van; dien?: Dien; mo: (m: Mo) => void }) {
  const buoc = dien && dien.i < dien.kq.buoc.length ? dien.kq.buoc[dien.i] : undefined;
  const trong = (n: number) => Array.from({ length: Math.max(0, n) }, (_, i) => <span key={`t${i}`} className="o-trong" />);
  return (
    <footer className="chieu">
      <div className="khach">
        {van.khach.map((k) => {
          const nay = buoc?.loai === "khach" && buoc.ma === k.ma;
          return (
            <span className="cho-la" key={k.ma}>
              <button className={`ngoi${nay ? " nay" : ""}`} title={CHUC_NANG[k.id].mota} aria-label={`${CHUC_NANG[k.id].ten}. ${CHUC_NANG[k.id].mota}`} onClick={() => mo({ loai: "khach", ma: k.ma })}><TheChucNang id={k.id} tich={k.tich} /></button>
              {nay && <b className="noi">{buoc.chu}</b>}
            </span>
          );
        })}
        {trong(choChieu(van) - van.khach.length)}
        <span className="nhan-o">Chiếu {van.khach.length}/{choChieu(van)}</span>
      </div>
      <div className="tui">
        {van.tui.map((d) => (
          <button key={d.ma} className="ngoi" aria-label={d.loai === "hoa" ? HOA[d.id].ten : `Lá ${LA_NGU_HANH[d.id].ten}`} title={d.loai === "hoa" ? HOA[d.id].mota : LA_NGU_HANH[d.id].mota} onClick={() => mo({ loai: "tui", ma: d.ma })}>
            {d.loai === "hoa" ? <TheHoa id={d.id} /> : <TheNguHanh id={d.id} />}
          </button>
        ))}
        {trong(choTui(van) - van.tui.length)}
        <span className="nhan-o">Túi {van.tui.length}/{choTui(van)}</span>
      </div>
      {van.bua.length > 0 && <div className="ds-bua">{van.bua.map((b) => <span key={b} title={`${BUA[b].ten}: ${BUA[b].mota}`}><HinhBua id={b} /></span>)}</div>}
    </footer>
  );
}

function ChiTietKhach({ van, ma, chon, khoa, gui, dong }: { van: Van; ma: number; chon: number[]; khoa: boolean; gui: (h: HanhDong) => boolean; dong: () => void }) {
  const i = van.khach.findIndex((k) => k.ma === ma);
  const k = van.khach[i];
  if (!k) return null;
  const c = CHUC_NANG[k.id];
  const tich = k.id === "thanh-giong" ? `Đang cho ${k.tich} Khí.` : k.id === "thuy-tinh" ? `Đang cho ${k.tich} Lực.` : "";
  const xoay: HanhDong = { t: "xoay", la: chon.length === 1 ? chon[0] : -1 };
  return (
    <Bang ten={c.ten} dong={dong}>
      <div className="chi-tiet">
        <TheChucNang id={k.id} tich={k.tich} />
        <div>
          <p className="phu">Lá chức năng, hạng {TEN_HANG[c.hang].toLowerCase()}</p>
          <p>{c.mota} {tich}</p>
          {k.id === "xoay-can-khon" && van.pha === "choi" && (
            <><button className="nut do" disabled={khoa || !!viSaoKhong(van, xoay)} onClick={() => gui(xoay) && dong()}>Xoay lá đang chọn</button><p className="phu">{viSaoKhong(van, xoay) ?? `Lá ${tenLa(laTheoId(van, chon[0]))} sẽ đổi hành.`}</p></>
          )}
          <div className="nut-hang">
            <button className="nut nhe" disabled={i === 0 || khoa} onClick={() => gui({ t: "chuyenKhach", ma, huong: -1 })}>Dời sang trái</button>
            <button className="nut nhe" disabled={i === van.khach.length - 1 || khoa} onClick={() => gui({ t: "chuyenKhach", ma, huong: 1 })}>Dời sang phải</button>
            <button className="nut" disabled={khoa} onClick={() => gui({ t: "banKhach", ma }) && dong()}>Bán lấy {giaBanLai(k.gia)} Lộc</button>
          </div>
        </div>
      </div>
    </Bang>
  );
}

function ChiTietTui({ van, ma, khoa, gui, dong, gan }: { van: Van; ma: number; khoa: boolean; gui: (h: HanhDong) => boolean; dong: () => void; gan: (ma: number, hoa: HoaId) => void }) {
  const d = van.tui.find((x) => x.ma === ma);
  if (!d) return null;
  return (
    <Bang ten={d.loai === "hoa" ? HOA[d.id].ten : `Lá ${LA_NGU_HANH[d.id].ten}`} dong={dong}>
      <div className="chi-tiet">
        {d.loai === "hoa" ? <TheHoa id={d.id} /> : <TheNguHanh id={d.id} />}
        <div>
          <p className="phu">{d.loai === "hoa" ? "Lá hoa: gắn lên một lá bài, theo lá đó đến hết ván" : "Lá ngũ hành: nâng cấp combo đến hết ván"}</p>
          <p>{d.loai === "hoa" ? HOA[d.id].mota : <NangCap van={van} id={d.id} />}</p>
          <div className="nut-hang">
            <button className="nut do" disabled={khoa} onClick={() => (d.loai === "hoa" ? gan(ma, d.id) : gui({ t: "dungTui", ma }) && dong())}>{d.loai === "hoa" ? "Chọn lá để gắn" : "Dùng"}</button>
            <button className="nut nhe" disabled={khoa} onClick={() => gui({ t: "banTui", ma }) && dong()}>Bán lấy 1 Lộc</button>
          </div>
        </div>
      </div>
    </Bang>
  );
}

function NangCap({ van, id }: { van: Van; id: NguHanhId }) {
  return <>{LA_NGU_HANH[id].nang.map((c) => <span key={c} className="dong">{COMBO[c].ten} lên cấp {(van.cap[c] ?? 0) + 2}: +{COMBO[c].capLuc} Lực, +{COMBO[c].capKhi} Khí</span>)}</>;
}

function GanHoa({ van, gan, xong, dong }: { van: Van; gan: Gan; xong: (la: number) => void; dong: () => void }) {
  const [la, setLa] = useState<number>();
  const trongMan = van.pha === "choi";
  const ds = (trongMan ? van.tay.map((id) => laTheoId(van, id)).filter((l) => !l.up) : [...van.bo]).sort((a, b) => (trongMan ? 0 : HANH.indexOf(a.hanh) - HANH.indexOf(b.hanh) || a.so - b.so));
  const l = ds.find((x) => x.id === la);
  return (
    <Bang ten={`Gắn ${HOA[gan.hoa].ten}`} dong={dong} chan={
      <div className="nut-hang"><p>{l ? `${tenLa(l)}${l.hoa ? `, sẽ mất ${HOA[l.hoa].ten} đang có` : ""}` : trongMan ? "Trong màn, chọn một lá trên tay." : "Chọn một lá trong bộ bài."}</p><button className="nut do" disabled={!l} onClick={() => l && xong(l.id)}>Gắn hoa</button></div>
    }>
      <p>{HOA[gan.hoa].mota}</p>
      <div className="luoi">{ds.map((x) => <LaBai key={x.id} la={x} chon={x.id === la} onClick={() => setLa(x.id)} />)}</div>
    </Bang>
  );
}

// ---------- Tổng kết, chợ, gói ----------

function TongKet({ van, gui }: { van: Van; gui: (h: HanhDong) => void }) {
  const k = van.ketMan!;
  const dong: [string, number][] = [["Thưởng qua màn", k.thuong], [`Còn dư ${k.danhDu} lần đánh`, k.danhDu], [`Tiền lãi, cứ ${VAN.laiMoi} Lộc để dành được 1`, k.lai], ["Cô Tấm", k.tam]];
  return (
    <section className="tong-ket">
      <h2>Qua màn {TEN_MAN[van.man]}</h2>
      <p>{k.cocCuu ? "Cóc Kiện Trời đã cứu màn này rồi rời chiếu." : <>Đạt <b>{so(van.diem)}</b> trên mốc {so(mocHienTai(van))} điểm.</>}</p>
      <dl>{dong.filter(([, n], i) => n > 0 || i === 0).map(([t, n]) => <div key={t}><dt>{t}</dt><dd>+{n}</dd></div>)}</dl>
      <button className="nut do" onClick={() => gui({ t: "nhanThuong" })}>Nhận {dong.reduce((s, [, n]) => s + n, 0)} Lộc, vào chợ</button>
    </section>
  );
}

const moTaMon = (van: Van, m: Mon) => (m.loai === "chucNang" ? CHUC_NANG[m.id].mota : m.loai === "hoa" ? HOA[m.id].mota : <NangCap van={van} id={m.id} />);
const tenMon = (m: Mon) => (m.loai === "chucNang" ? CHUC_NANG[m.id].ten : m.loai === "hoa" ? HOA[m.id].ten : `Lá ${LA_NGU_HANH[m.id].ten}`);
const TheMon = ({ m }: { m: Mon }) => (m.loai === "chucNang" ? <TheChucNang id={m.id} /> : m.loai === "hoa" ? <TheHoa id={m.id} /> : <TheNguHanh id={m.id} />);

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
        {c.goi.map((g) => <HangBan key={g.ma} hinh={<HinhGoi id={g.id} co="hinh-goi" />} ten={GOI[g.id].ten} mota={GOI[g.id].mota} gia={giaThat(van, g.gia, "goi")} goc={g.gia} ban={g.ban} loi={viSaoKhong(van, { t: "muaGoi", ma: g.ma })} mua={() => gui({ t: "muaGoi", ma: g.ma })} />)}
        {c.bua && <HangBan hinh={<span className="hinh-bua"><HinhBua id={c.bua.id} /></span>} ten={BUA[c.bua.id].ten} mota={`${BUA[c.bua.id].mota} Giữ đến hết ván.`} gia={giaThat(van, GIA_BUA, "bua")} goc={GIA_BUA} ban={c.bua.ban} loi={viSaoKhong(van, { t: "muaBua" })} mua={() => gui({ t: "muaBua" })} />}
      </div>
    </section>
  );
}

function MoGoi({ van, gui, dung }: { van: Van; gui: (h: HanhDong) => void; dung: (m: Mon) => void }) {
  const g = van.goi!;
  return (
    <section className="mo-goi">
      <h2>{GOI[g.id].ten}: chọn 1</h2>
      <div className="quay">
        {g.mon.map((m) => (
          <article key={m.ma} className="hang mo"><TheMon m={m} /><div><h3>{tenMon(m)}</h3><p>{moTaMon(van, m)}</p><button className="nut do" onClick={() => dung(m)}>{m.loai === "hoa" ? "Chọn lá để gắn" : m.loai === "nguHanh" ? "Dùng ngay" : "Mời lên chiếu"}</button></div></article>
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
      <p>Một lần đánh tính được một combo con giáp và một combo ngũ hành cùng lúc. Không có combo ngũ hành thì Khí bằng số lá cùng hành nhiều nhất trong các lá ăn điểm.</p>
      <table>
        <thead><tr><th>Combo</th><th>Cấp</th><th>Lực</th><th>Khí</th><th>Đã đánh</th></tr></thead>
        <tbody>
          {THU_TU_COMBO.map((c) => {
            const cap = van.cap[c] ?? 0;
            const x = COMBO[c];
            const khi = x.khi + cap * x.capKhi;
            return <tr key={c}><td><b>{x.ten}</b><span>{x.mota}</span></td><td>{cap + 1}</td><td>{x.luc + cap * x.capLuc}</td><td>{x.khi ? khi : khi ? `số lá +${khi}` : "số lá"}</td><td>{van.soLan[c] ?? 0}</td></tr>;
          })}
        </tbody>
      </table>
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
  const nhom = (ds: number[][]) => ds.map((n) => n.map(tenCon).join(", ")).join("; ");
  return (
    <div className="luat">
      <p><b>Mục tiêu:</b> trong 4 lần đánh, gom đủ điểm của màn. Đủ điểm là qua màn ngay. Thiếu điểm thì ván kết thúc.</p>
      <p><b>Mỗi lượt:</b> chọn 1 đến 5 lá trong 9 lá trên tay rồi bấm Đánh, hoặc bấm Đổi bài để bỏ chúng và rút lá mới.</p>
      <p><b>Điểm = Lực × Khí.</b> Lực là điểm của combo cộng số in trên các lá ăn điểm. Khí là số lá cùng hành, tức cùng màu nền.</p>
      <h3>Combo con giáp</h3>
      <ul>
        <li><i className="nhi" /><span><b>Nhị Hợp:</b> {nhom(NHOM_NHI_HOP)}.</span></li>
        <li><i className="tam" /><span><b>Tam Hợp:</b> {nhom(NHOM_TAM_HOP)}.</span></li>
        <li><i className="xung" /><span><b>Tứ Hành Xung:</b> {nhom(NHOM_TU_XUNG)}.</span></li>
        <li><i className="cung" /><span><b>Cùng con vật:</b> 2, 3, 4 hoặc 5 lá cùng một con. Từ 2 đến 4 lá thì điểm thấp hơn bộ hợp, xung có cùng số lá. Đủ 5 lá là đủ 5 hành nên được tính kèm Ngũ Hành Tương Sinh.</span></li>
      </ul>
      <p>Ba ký hiệu tròn, tam giác, vuông giống ký hiệu in trên lá. Khi bạn chọn một lá, các lá ghép được với nó sẽ hiện ký hiệu tương ứng.</p>
      <p>Không ghép được bộ nào thì là <b>Độc Hành</b>, chỉ một lá ăn điểm. Nếu các lá tính được nhiều cách, game lấy cách cao điểm nhất. Vì vậy khi có Chú Cuội, Độc Hành đôi khi thắng cả Tứ Hành Xung.</p>
      <h3>Combo ngũ hành</h3>
      <p>5 lá cùng hành được ít nhất 5 Khí. 5 lá đủ năm hành được 3 Khí. Nếu số tăng dần đi đúng vòng Mộc, Hỏa, Thổ, Kim, Thủy thì được 10 Khí.</p>
      <h3>Giữa các màn</h3>
      <p>Dùng Lộc mua lá chức năng để ngồi lên chiếu, lá ngũ hành để nâng combo, lá hoa để gắn lên lá bài. Có {DS_HOA.length} loại hoa, mỗi loại một tác dụng.</p>
      <p>Màn Đêm có con giáp đứng gác với luật riêng. Đánh kèm con Nhị Hợp với nó thì lần đánh đó không bị luật ấy.</p>
    </div>
  );
}
