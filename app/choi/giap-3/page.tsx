import type { Metadata } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-3.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = { title: "Chơi Giáp 3" };

export default function TrangGiap3() {
  return <TroChoi tranh={docTranh()} />;
}
