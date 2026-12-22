/** Mã bản đang chạy trên web. Trang đang mở so với mã của mình để biết có bản mới. */
export const dynamic = "force-static";
export const GET = () => new Response(process.env.BAN_GAME);
