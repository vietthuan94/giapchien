import { Old_Standard_TT } from "next/font/google";

/** Chữ nội dung của cả web. Muốn đổi font thì chỉ cần thay file này. Chỉ lấy nét đậm vì nét thường quá mảnh ở cỡ nhỏ. */
export const noiDung = Old_Standard_TT({ subsets: ["vietnamese", "latin"], weight: "700", variable: "--font-noi-dung" });
