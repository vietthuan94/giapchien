import localFont from "next/font/local";

/** Chữ nội dung của cả web. Muốn đổi font thì chỉ cần thay file này. Font chỉ có một độ đậm nên khai báo cho mọi độ đậm. */
export const noiDung = localFont({
  src: [
    { path: "./noi-dung.woff2", weight: "100 900", style: "normal" },
    { path: "./noi-dung-nghieng.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-noi-dung",
  adjustFontFallback: "Times New Roman",
});
