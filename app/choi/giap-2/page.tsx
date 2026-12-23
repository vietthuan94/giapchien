import type { Metadata } from "next";
import { docTranh } from "../doc-tranh.ts";
import "../choi.css";
import "./giap-2.css";
import TroChoi from "./tro-choi.tsx";

export const metadata: Metadata = { title: "Chơi Giáp 2" };

export default function TrangGiap2() {
  return <TroChoi tranh={docTranh()} />;
}
