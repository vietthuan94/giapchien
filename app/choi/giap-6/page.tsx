import type { Metadata } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-6.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = { title: "Chơi Giáp 6" };

export default function TrangGiap6() {
  return <TroChoi tranh={docTranh()} />;
}
