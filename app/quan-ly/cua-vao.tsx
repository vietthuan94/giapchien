"use client";

import { useActionState, useRef } from "react";
import { dangNhap, dangXuat } from "./hanh-dong.ts";

/** Nút đăng nhập, đăng xuất ở đầu cột trái. */
export function CuaVao({ vao, thieu }: { vao: boolean; thieu?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [loi, gui, dang] = useActionState(dangNhap, undefined);
  if (vao) return <form action={dangXuat}><button className="ql-vao">Đăng xuất</button></form>;
  return (
    <>
      <button type="button" className="ql-vao" onClick={() => ref.current?.showModal()}>Đăng nhập để sửa</button>
      <dialog ref={ref} className="bang-noi ql-cua" aria-label="Đăng nhập" onClick={(e) => e.target === ref.current && ref.current.close()}>
        <div className="trong">
          <header><h2>Đăng nhập</h2><button type="button" className="nut nhe" onClick={() => ref.current?.close()}>Đóng</button></header>
          {thieu ? (
            <div className="than"><p>{thieu}</p></div>
          ) : (
            <form className="than" action={gui}>
              <label>Mật khẩu quản lý<input name="mat-khau" type="password" autoComplete="current-password" required maxLength={200} autoFocus /></label>
              {loi && <p className="ql-loi" role="alert">{loi}</p>}
              <button className="nut do" disabled={dang}>{dang ? "Đang vào" : "Đăng nhập"}</button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
