import type { Metadata, Viewport } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-5.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = {
  title: "Chơi Giáp 5",
  // Thêm vào màn hình chính từ trang này thì mở thẳng Giáp 5. Không đặt kiểu thanh trạng thái: kiểu trong suốt làm iOS tính sai chiều cao.
  manifest: "/giap-5.webmanifest",
  appleWebApp: { capable: true, title: "Giáp" },
};
/** Vẽ tràn ra cả vùng tai thỏ, giap-5.css tự chừa chỗ bằng --le-*. */
export const viewport: Viewport = { themeColor: "#36200f", viewportFit: "cover" };

export default function TrangGiap5() {
  return <TroChoi tranh={docTranh()} />;
}
