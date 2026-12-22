/** Thư mục chứa ảnh. Bản nhúng ở nơi khác thì đổi bằng datGoc. */
let goc = "/";
export const datGoc = (g: string) => void (goc = g);
export const anh = (duong: string) => goc + duong;

/** Tranh có sẵn trong public/tranh, đọc lúc build. Hình nào chưa có tranh thì dùng icon. */
export type KhoTranh = Record<string, string>;
let kho: KhoTranh = {};
export const datTranh = (k: KhoTranh) => void (kho = k);
export const tranhCua = (ma: string): string | undefined => kho[ma];
