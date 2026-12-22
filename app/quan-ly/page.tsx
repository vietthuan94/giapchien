import type { Metadata } from "next";
import { docTranh } from "../choi/doc-tranh.ts";
import "../choi/choi.css";
import KhoThe from "./kho-the.tsx";
import "./quan-ly.css";

export const metadata: Metadata = { title: "Quản lý thẻ bài Giáp", robots: { index: false, follow: false } };

export default function TrangQuanLy() {
  return <KhoThe tranh={docTranh()} />;
}
