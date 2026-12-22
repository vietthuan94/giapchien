import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import TroChoi from "./tro-choi.tsx";
import "./choi.css";

export const metadata: Metadata = { title: "Chơi Giáp" };

/** Ai thêm ảnh vào public/tranh/<nhóm>/<tên>.webp (hoặc png, jpg) thì lần build sau game tự dùng ảnh đó. */
function docTranh() {
  const kho: Record<string, string> = {};
  for (const nhom of ["chuc-nang", "ngu-hanh"]) {
    try {
      for (const f of readdirSync(join(process.cwd(), "public", "tranh", nhom))) {
        const khop = /^([a-z-]+)\.(webp|png|jpe?g)$/.exec(f);
        if (khop) kho[`${nhom}/${khop[1]}`] = `tranh/${nhom}/${f}`;
      }
    } catch {
      // Chưa có thư mục thì dùng icon vẽ sẵn.
    }
  }
  return kho;
}

export default function TrangChoi() {
  return <TroChoi tranh={docTranh()} />;
}
