import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { docBan } from "../../lib/kho/csdl.ts";
import { docTranh } from "./doc-tranh.ts";
import TroChoi from "./tro-choi.tsx";
import "./choi.css";

export const metadata: Metadata = { title: "Chơi Giáp" };

/** Trang dựng sẵn. Lưu ở /quan-ly thì dựng lại ngay, ngoài ra mỗi giờ một lần. */
export const revalidate = 3600;

async function docSo() {
  try {
    return await docBan();
  } catch (loi) {
    // Lúc build mà nơi lưu trục trặc thì vẫn cho lên web với số gốc. Lúc chạy thì báo lỗi để Next giữ trang đúng gần nhất.
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw loi;
    console.error("Không đọc được số liệu đã sửa, dùng số gốc", loi);
    return {};
  }
}

export default async function TrangChoi() {
  return <TroChoi tranh={docTranh()} chinh={await docSo()} />;
}
