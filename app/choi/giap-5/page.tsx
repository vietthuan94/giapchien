import type { Metadata } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-5.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = { title: "Chơi Giáp 5" };

export default function TrangGiap5() {
  return <TroChoi tranh={docTranh()} />;
}
