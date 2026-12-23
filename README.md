# Giáp

Game thẻ bài mười hai con giáp cho một người chơi, chơi trên trình duyệt. Một ván có 8 chặng, mỗi chặng 3 màn, màn thứ ba có con giáp đứng gác.

Dùng Next.js, chạy trên Vercel. Chưa cần database: ván đang chơi được lưu trong trình duyệt của người chơi.

```bash
npm install
npm run dev      # mở http://localhost:3000
npm test         # kiểm luật chơi
npm run do-kho   # cho máy chơi thử nhiều ván, xem tỉ lệ thắng
```

## Muốn sửa gì thì mở file nào

| Việc | Chỗ sửa |
|---|---|
| Mốc điểm, tiền thưởng, số lần đánh, giá, câu mô tả lá | `lib/giap/du-lieu.ts` |
| Cách tính điểm và nhận ra combo | `lib/giap/cham-diem.ts` |
| Diễn biến ván: chợ, gói, boss, thắng thua | `lib/giap/van-choi.ts` |
| Giao diện bàn chơi | `app/choi/tro-choi.tsx`, `app/choi/choi.css` |
| Icon hoa, icon lá chức năng | `app/choi/hinh.tsx` |

## Hai bộ chơi

Màn mở đầu cho chọn Giáp 1 (`/choi`, bảng trên) hoặc Giáp 2 (`/choi/giap-2`). Giáp 2 có luật riêng, không dùng số trên lá: số liệu ở `lib/giap2/du-lieu.ts`, luật và diễn biến ván ở `lib/giap2/van-choi.ts`, giao diện ở `app/choi/giap-2`. Đo độ khó bằng `node test/do-kho-2.ts 60`. Trang `/quan-ly` hiện chỉ sửa được số của Giáp 1.

## Hình

- `public/the/<hành>-<số>.webp`: 60 lá con giáp, số 1 (Tý) đến 12 (Hợi). `public/the/nho` là bản nhỏ dùng trong ván.
- `public/tranh`: tranh lá chức năng và lá ngũ hành. Thiếu ảnh nào thì game dùng icon. Mỗi lần build, `scripts/nen-tranh.mjs` tự nén các ảnh này vào `public/tranh-nhe` cho nhẹ, bản gốc giữ nguyên. Cách tạo: xem `tranh/PROMPT.md`. Hình hoa, gói (PNG nền trong suốt) nằm ở `public/tranh/hoa`, `goi`, cách tạo: xem `tranh/PROMPT-ICON.md`. Tranh 30 nạp âm (vuông, game tự cắt tròn) nằm ở `public/tranh/nap-am`, cách tạo: xem `tranh/PROMPT-NAP-AM.md`.

## Trang quản lý thẻ bài

`/quan-ly` cho xem mọi thẻ. Đăng nhập thì sửa được tên, giá, hạng, con số và bật tắt thẻ. Phần sửa lưu ở Postgres, chép đè lên số gốc trong `lib/giap/du-lieu.ts` lúc chạy.

Cần hai biến môi trường, thiếu thì trang chỉ xem được và game dùng số gốc:

- `DATABASE_URL`: Vercel tự cấp khi nối Neon với dự án.
- `MAT_KHAU_QUAN_LY`: mật khẩu quản lý, từ 8 ký tự trở lên.
