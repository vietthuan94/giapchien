import type { Metadata } from "next";
import { docTranh } from "./doc-tranh.ts";
import TroChoi from "./tro-choi.tsx";
import "./choi.css";

export const metadata: Metadata = { title: "Chơi Giáp" };

export default function TrangChoi() {
  return <TroChoi tranh={docTranh()} />;
}
