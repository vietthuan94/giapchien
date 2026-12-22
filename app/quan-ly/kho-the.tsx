"use client";

import { useEffect, useRef, useState } from "react";
import { datTranh, type KhoTranh } from "../choi/the-bai.tsx";
import { DANH_MUC, PHU_PHAN, TEN_PHAN, type Muc, type Nhom } from "./danh-muc.tsx";

const thuong = (s: string) => s.normalize("NFC").toLowerCase();
const boDau = (s: string) => thuong(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("đ", "d");

/** Gõ không dấu thì tìm không dấu, gõ có dấu thì tìm đúng dấu. */
function locMuc(ds: Muc[], tim: string) {
  const q = thuong(tim.trim());
  if (!q) return ds;
  const doi = boDau(q) === q ? boDau : thuong;
  return ds.filter((m) => doi(`${m.ten} ${m.mota} ${TEN_PHAN[m.phan ?? ""] ?? ""}`).includes(q));
}

export default function KhoThe({ tranh }: { tranh: KhoTranh }) {
  datTranh(tranh);
  const [tim, setTim] = useState("");
  const [mo, setMo] = useState<string>();
  const [dangXem, setDangXem] = useState(DANH_MUC[0].id);
  const nhom = DANH_MUC.map((n) => ({ ...n, tong: n.muc.length, muc: locMuc(n.muc, tim) }));
  const hien = nhom.filter((n) => n.muc.length);
  const xemDuoc = hien.filter((n) => n.kieu === "the" || n.kieu === "bo").flatMap((n) => n.muc);
  const viTri = xemDuoc.findIndex((m) => m.ma === mo);

  // Mục đang ở gần đầu màn hình thì sáng lên trong danh mục.
  useEffect(() => {
    const o = new IntersectionObserver((ds) => ds.forEach((d) => d.isIntersecting && setDangXem(d.target.id)), { rootMargin: "-25% 0px -70%" });
    document.querySelectorAll(".ql-nhom").forEach((e) => o.observe(e));
    return () => o.disconnect();
  }, [tim]);
  useEffect(() => {
    const a = document.querySelector<HTMLElement>(`.ql-muc a[href="#${dangXem}"]`);
    const khung = a?.closest("nav");
    if (a && khung) khung.scrollTo({ left: a.offsetLeft - (khung.clientWidth - a.offsetWidth) / 2 });
  }, [dangXem]);

  return (
    <main className="giap quan-ly">
      <aside className="ql-ben">
        <h1>Thẻ bài Giáp</h1>
        <input type="search" value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm tên hoặc tác dụng" aria-label="Tìm thẻ theo tên hoặc tác dụng" />
        <nav className="ql-muc" aria-label="Các loại thẻ">
          {nhom.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={n.id === dangXem ? "true" : undefined} className={n.muc.length ? "" : "het"}>{n.ten}<b>{n.muc.length}</b></a>
          ))}
        </nav>
      </aside>
      <div className="ql-than">
        {hien.map((n) => (
          <section key={n.id} id={n.id} className="ql-nhom">
            <header>
              <h2>{n.ten} <span>{n.muc.length === n.tong ? `${n.tong} ${n.donVi}` : `${n.muc.length} trên ${n.tong} ${n.donVi}`}</span></h2>
              <p>{n.gioiThieu}</p>
            </header>
            <NoiDung nhom={n} mo={setMo} />
          </section>
        ))}
        {!hien.length && <div className="ql-trong"><p>Không có thẻ nào khớp với “{tim.trim()}”.</p><button className="nut" onClick={() => setTim("")}>Xem lại tất cả</button></div>}
      </div>
      {viTri >= 0 && <XemTo muc={xemDuoc[viTri]} truoc={xemDuoc[viTri - 1]} sau={xemDuoc[viTri + 1]} mo={setMo} />}
    </main>
  );
}

function NoiDung({ nhom, mo }: { nhom: Nhom; mo: (ma: string) => void }) {
  if (nhom.kieu === "combo") {
    return (
      <div className="ql-combo" role="table" aria-label="Các combo">
        <div role="row" className="dau-bang">{["Combo", ...nhom.muc[0].chiTiet.map(([t]) => t)].map((t) => <span key={t} role="columnheader">{t}</span>)}</div>
        {nhom.muc.map((m) => (
          <div role="row" key={m.ma}>
            <span role="cell"><b>{m.ten}</b>{m.mota}</span>
            {m.chiTiet.map(([t, x]) => <span key={t} role="cell" data-ten={t}>{x}</span>)}
          </div>
        ))}
      </div>
    );
  }
  if (nhom.kieu === "chu") return <dl className="ql-chu">{nhom.muc.map((m) => <div key={m.ma}><dt>{m.ten}</dt><dd>{m.mota}</dd></div>)}</dl>;
  const phan = [...new Set(nhom.muc.map((m) => m.phan))];
  return phan.map((p) => {
    const ds = nhom.muc.filter((m) => m.phan === p);
    return (
      <div key={p ?? ""} className="ql-phan">
        {p && <h3>{TEN_PHAN[p] ?? `Hành ${p}`} <span>{PHU_PHAN[p]}</span></h3>}
        {nhom.kieu === "bo" ? (
          <div className="ql-bo">{ds.map((m) => <button key={m.ma} type="button" onClick={() => mo(m.ma)} aria-label={`Xem ${m.ten}`}>{m.hinh}</button>)}</div>
        ) : (
          <div className={`ql-luoi l-${nhom.id}`}>
            {ds.map((m) => (
              <button key={m.ma} type="button" className="ql-the" onClick={() => mo(m.ma)}>
                <span className="hinh">{m.hinh}</span>
                <span className="chu">
                  <b>{m.ten}</b>
                  <span>{m.mota}</span>
                  {m.gia !== undefined && <span className="gia">{m.gia} Lộc</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  });
}

function XemTo({ muc, truoc, sau, mo }: { muc: Muc; truoc?: Muc; sau?: Muc; mo: (ma?: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref} className="bang-noi ql-to" aria-label={muc.ten}
      onClose={() => mo(undefined)}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      onKeyDown={(e) => {
        const toi = e.key === "ArrowLeft" ? truoc : e.key === "ArrowRight" ? sau : undefined;
        if (toi) mo(toi.ma);
      }}
    >
      <div className="trong">
        <header><h2>{muc.ten}</h2><button className="nut nhe" onClick={() => ref.current?.close()}>Đóng</button></header>
        <div className="than">
          <div className={`hinh h-${muc.ma.split("/")[0]}`}>{muc.hinhTo ?? muc.hinh}</div>
          <div className="chu">
            <p>{muc.mota}</p>
            <dl>{muc.chiTiet.map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{x}</dd></div>)}</dl>
          </div>
        </div>
        <footer><div className="nut-hang">
          <button className="nut" disabled={!truoc} onClick={() => mo(truoc?.ma)}>Thẻ trước</button>
          <button className="nut" disabled={!sau} onClick={() => mo(sau?.ma)}>Thẻ sau</button>
        </div></footer>
      </div>
    </dialog>
  );
}
