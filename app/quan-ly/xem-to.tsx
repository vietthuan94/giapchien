"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { TEN_HANG, type Hang } from "../../lib/giap/du-lieu.ts";
import { GIA_TOI_DA, TEN_TOI_DA, apDung, giaTheoHang, locSua, oSo, suaDuoc, theGoc, theNay, type BanChinh, type SuaThe } from "../../lib/giap/chinh-sua.ts";
import { ToMau } from "../choi/the-bai.tsx";
import { danhMuc } from "./danh-muc.tsx";
import { luuThe } from "./hanh-dong.ts";

type Chung = { ma: string; truoc?: string; sau?: string; ban: BanChinh; vao: boolean };

/** Mở to một thẻ. Đã đăng nhập thì sửa ngay tại đây, hình và câu mô tả đổi theo lúc gõ. */
export function XemTo({ mo, ...p }: Chung & { mo: (ma?: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const doDang = useRef(false);
  const [nhac, setNhac] = useState(false);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  /** Đang sửa dở thì không đóng hay sang thẻ khác, để khỏi mất chữ vừa gõ. */
  const roi = (di: () => void) => (doDang.current ? setNhac(true) : di());
  return (
    <dialog
      ref={ref} className="bang-noi ql-to" aria-label="Chi tiết thẻ"
      onClose={() => mo(undefined)}
      onCancel={(e) => { if (doDang.current) { e.preventDefault(); setNhac(true); } }}
      onClick={(e) => e.target === ref.current && roi(() => ref.current?.close())}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).matches("input, select")) return;
        const toi = e.key === "ArrowLeft" ? p.truoc : e.key === "ArrowRight" ? p.sau : undefined;
        if (toi) roi(() => mo(toi));
      }}
    >
      <NoiDungThe
        key={p.ma} {...p} mo={mo} nhac={nhac} dong={() => roi(() => ref.current?.close())}
        baoDoDang={(x) => { doDang.current = x; if (!x) setNhac(false); }}
      />
    </dialog>
  );
}

type Nhap = { ten: string; gia?: string; hang?: Hang; tat: boolean; so: Record<string, string> };
const chuTu = (t: ReturnType<typeof theNay>): Nhap => ({ ...t, gia: t.gia?.toString(), so: Object.fromEntries(Object.entries(t.so).map(([k, n]) => [k, `${n}`])) });
const soTu = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s) : NaN);
const theTu = (n: Nhap) => ({ ...n, gia: n.gia === undefined ? undefined : soTu(n.gia), so: Object.fromEntries(Object.entries(n.so).map(([k, s]) => [k, soTu(s)])) });
/** So hai bản sửa mà không phụ thuộc thứ tự khóa (cơ sở dữ liệu có thể trả khóa theo thứ tự khác). */
const van = (s: SuaThe = {}) => JSON.stringify([s.ten, s.gia, s.hang, !!s.tat, Object.entries(s.so ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))]);

function NoiDungThe({ ma, truoc, sau, ban, vao, mo, nhac, dong, baoDoDang }: Chung & {
  mo: (ma?: string) => void; nhac: boolean; dong: () => void; baoDoDang: (x: boolean) => void;
}) {
  const sua = vao && suaDuoc(ma);
  const [nhap, setNhap] = useState<Nhap | undefined>(() => {
    apDung(ban);
    return sua ? chuTu(theNay(ma)) : undefined;
  });
  const [bao, setBao] = useState<{ loi?: string; xong?: string }>({});
  const [dangLuu, chay] = useTransition();
  const kiem = nhap && locSua(ma, theTu(nhap));
  const loi = kiem && "loi" in kiem ? kiem.loi : undefined;
  const doDang = !!nhap && (!!loi || (!!kiem && "sua" in kiem && van(kiem.sua) !== van(ban[ma])));
  useEffect(() => {
    baoDoDang(doDang);
    return () => baoDoDang(false);
  }, [doDang]);

  // Đưa phần đang gõ vào bảng số liệu của trình duyệt này để xem trước. Chưa lưu thì game chưa đổi.
  apDung(kiem && "sua" in kiem ? { ...ban, [ma]: kiem.sua } : ban);
  const muc = danhMuc().flatMap((n) => n.muc).find((m) => m.ma === ma)!;
  const goc = theGoc(ma);

  const doi = (x: Partial<Nhap>) => {
    setBao({});
    setNhap((n) => n && { ...n, ...x });
  };
  const doiHang = (hang: Hang) => {
    if (!nhap) return;
    const theoHang = nhap.gia === `${giaTheoHang(ma, nhap.hang)}`;
    doi({ hang, ...(theoHang && { gia: `${giaTheoHang(ma, hang)}` }) });
  };
  const luu = (the: unknown, xong: string) => chay(async () => {
    const kq = await luuThe(ma, the).catch(() => ({ loi: "Mất mạng nên chưa lưu được. Bấm Lưu lại lần nữa." }));
    if ("loi" in kq) return setBao({ loi: kq.loi });
    apDung(kq.ban);
    setNhap(chuTu(theNay(ma)));
    setBao({ xong });
  });

  return (
    <form className="trong" onSubmit={(e) => { e.preventDefault(); if (nhap && doDang && !loi) luu(theTu(nhap), "Đã lưu. Ván mới sẽ dùng số này."); }}>
      <header><h2>{muc.ten}</h2><button type="button" className="nut nhe" onClick={dong}>Đóng</button></header>
      <div className={`than${muc.hinh ? "" : " khong-hinh"}`}>
        {muc.hinh && <div className={`hinh h-${ma.split("/")[0]}`}>{muc.hinhTo ?? muc.hinh}</div>}
        <div className="chu">
          <p><ToMau chu={muc.mota} /></p>
          {nhap && goc ? (
            <fieldset className="ql-form" disabled={dangLuu}>
              <label className="rong"><span>Tên</span><input value={nhap.ten} maxLength={TEN_TOI_DA} onChange={(e) => doi({ ten: e.target.value })} /><Goc moi={nhap.ten} cu={goc.ten} /></label>
              {nhap.hang && goc.hang && (
                <label><span>Hạng</span><select value={nhap.hang} onChange={(e) => doiHang(e.target.value as Hang)}>{Object.entries(TEN_HANG).map(([h, t]) => <option key={h} value={h}>{t}</option>)}</select><Goc moi={TEN_HANG[nhap.hang]} cu={TEN_HANG[goc.hang]} /></label>
              )}
              {nhap.gia !== undefined && (
                <label><span>Giá (Lộc)</span><input type="number" inputMode="numeric" min={1} max={GIA_TOI_DA} value={nhap.gia} onChange={(e) => doi({ gia: e.target.value })} /><Goc moi={nhap.gia} cu={`${goc.gia}`} /></label>
              )}
              {oSo(ma).map((o) => (
                <label key={o.khoa}><span>{o.nhan}</span><input type="number" inputMode="numeric" min={o.min} max={o.max} value={nhap.so[o.khoa]} onChange={(e) => doi({ so: { ...nhap.so, [o.khoa]: e.target.value } })} /><Goc moi={nhap.so[o.khoa]} cu={`${goc.so[o.khoa]}`} /></label>
              ))}
              {nhap.gia !== undefined && (
                <label className="rong bat"><input type="checkbox" checked={!nhap.tat} onChange={(e) => doi({ tat: !e.target.checked })} /><span>Có trong game{nhap.tat && ". Đang tắt, chợ và gói sẽ không đưa thẻ này ra"}</span></label>
              )}
            </fieldset>
          ) : (
            <dl>{muc.chiTiet.map(([t, x]) => <div key={t}><dt>{t}</dt><dd>{x}</dd></div>)}</dl>
          )}
        </div>
      </div>
      <footer>
        {nhap && <p className={`ql-bao${loi || bao.loi || (nhac && doDang) ? " sai" : ""}`} role="status">{loi ?? bao.loi ?? (nhac && doDang ? "Bấm Lưu hoặc Bỏ thay đổi trước đã." : bao.xong)}</p>}
        <div className="nut-hang">
          {doDang ? (
            <>
              <button type="button" className="nut" disabled={dangLuu} onClick={() => { apDung(ban); setNhap(chuTu(theNay(ma))); setBao({}); }}>Bỏ thay đổi</button>
              <button className="nut do" disabled={dangLuu || !!loi}>{dangLuu ? "Đang lưu" : "Lưu"}</button>
            </>
          ) : (
            <>
              <button type="button" className="nut" disabled={!truoc} onClick={() => mo(truoc)}>Thẻ trước</button>
              {nhap && ban[ma] && <button type="button" className="nut nhe" disabled={dangLuu} onClick={() => luu(null, "Đã về số gốc.")}>Về số gốc</button>}
              <button type="button" className="nut" disabled={!sau} onClick={() => mo(sau)}>Thẻ sau</button>
            </>
          )}
        </div>
      </footer>
    </form>
  );
}

const Goc = ({ moi, cu }: { moi: string; cu: string }) => (moi.trim() === cu ? null : <small>Gốc: {cu}</small>);
