import type { Metadata, Viewport } from "next";
import { Phudu, Podkova } from "next/font/google";
import "./globals.css";

const tieuDe = Phudu({ subsets: ["vietnamese", "latin"], variable: "--font-tieu-de" });
const noiDung = Podkova({ subsets: ["vietnamese", "latin"], variable: "--font-noi-dung" });

// Vercel tự cấp biến này; trên máy cá nhân thì dùng localhost.
const mien = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const moTa = "Game thẻ bài mười hai con giáp cho một người chơi, chơi ngay trên trình duyệt.";

export const metadata: Metadata = {
  metadataBase: new URL(mien ? `https://${mien}` : "http://localhost:3000"),
  title: "Giáp",
  description: moTa,
  openGraph: { title: "Giáp", description: moTa, locale: "vi_VN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f0e5cd" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${tieuDe.variable} ${noiDung.variable}`}>
      <body>{children}</body>
    </html>
  );
}
