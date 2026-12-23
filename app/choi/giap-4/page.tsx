import type { Metadata } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-4.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = { title: "Chơi Giáp 4" };

export default function TrangGiap4() {
  return <TroChoi tranh={docTranh()} />;
}
