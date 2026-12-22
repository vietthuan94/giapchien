/** Thư mục chứa ảnh. Bản nhúng ở nơi khác thì đổi bằng datGoc. */
let goc = "/";
export const datGoc = (g: string) => void (goc = g);
/** Kèm mã bản ảnh để trình duyệt giữ ảnh lâu dài, xem next.config.ts. */
export const anh = (duong: string) => `${goc}${duong}?v=${process.env.BAN_ANH}`;

/** Tranh có sẵn trong public/tranh, đọc lúc build. Hình nào chưa có tranh thì dùng icon. */
export type KhoTranh = Record<string, string>;
let kho: KhoTranh = {};
export const datTranh = (k: KhoTranh) => void (kho = k);
export const tranhCua = (ma: string): string | undefined => kho[ma];
export const moiTranh = () => Object.values(kho);
