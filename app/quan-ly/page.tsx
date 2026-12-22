import type { Metadata } from "next";
import type { BanChinh } from "../../lib/giap/chinh-sua.ts";
import { docBan } from "../../lib/kho/csdl.ts";
import { daDangNhap, thieuGi } from "../../lib/kho/dang-nhap.ts";
import { docTranh } from "../choi/doc-tranh.ts";
import "../choi/choi.css";
import KhoThe from "./kho-the.tsx";
import "./quan-ly.css";

export const metadata: Metadata = { title: "Quản lý thẻ bài Giáp", robots: { index: false, follow: false } };

export default async function TrangQuanLy() {
  const vao = await daDangNhap();
  let ban: BanChinh = {};
  let loi = false;
  try {
    ban = await docBan();
  } catch (e) {
    console.error("Trang quản lý không đọc được số liệu đã sửa", e);
    loi = true;
  }
  return <KhoThe tranh={docTranh()} ban={ban} vao={vao && !loi} thieu={thieuGi()} loi={loi} />;
}
