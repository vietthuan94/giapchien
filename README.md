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

## Sáu bộ chơi

Màn mở đầu cho chọn Giáp 1 (`/choi`, bảng trên), Giáp 2 (`/choi/giap-2`), Giáp 3 (`/choi/giap-3`), Giáp 4 (`/choi/giap-4`), Giáp 5 (`/choi/giap-5`) hoặc Giáp 6 (`/choi/giap-6`). Giáp 2 có luật riêng, không dùng số trên lá: số liệu ở `lib/giap2/du-lieu.ts`, luật và diễn biến ván ở `lib/giap2/van-choi.ts`, giao diện ở `app/choi/giap-2`. Đo độ khó bằng `node test/do-kho-2.ts 60`. Trang `/quan-ly` hiện chỉ sửa được số của Giáp 1.

Giáp 3 là lối chơi lật bài rồi dừng đúng lúc: mỗi con giáp có một ghế, lật 2 lá chọn 1 con vào ghế, lật ra toàn con đã có ghế thì tan hội. Số liệu ở `lib/giap3/du-lieu.ts`, luật ở `lib/giap3/van-choi.ts`, giao diện ở `app/choi/giap-3`. Đo độ khó bằng `node test/do-kho-3.ts 300`. Tranh riêng của Giáp 3 đặt ở `public/tranh/giap-3` và `public/tranh/hoi`, cách tạo: xem `tranh/PROMPT-GIAP-3.md`.

Giáp 5 chơi trên sân 3 × 4 của Giáp 3 nhưng người chơi tự chọn ghế: cầm 6 lá, đặt từng con, hàng nào kín mà Cùng Màu, Liền Nhau hoặc Cùng Con thì ăn điểm rồi rời sân, kín mà sai kiểu thì nằm lại chiếm chỗ. Số liệu ở `lib/giap5/du-lieu.ts`, nhân vật ở `lib/giap5/khach.ts`, luật ở `lib/giap5/van-choi.ts`, giao diện ở `app/choi/giap-5`. Đo độ khó bằng `node test/do-kho-5.ts 60`.

Giáp 6 cho các con giáp nối nhau qua sông: đi từng con một, con sau phải đứng sau con trước theo thứ tự Tí, Sửu, Dần, con đi thứ mấy cho bấy nhiêu Khí. Mỗi con giáp có một tài, đầu ván người chơi chọn tuổi của mình. Số liệu ở `lib/giap6/du-lieu.ts`, nhân vật ở `lib/giap6/khach.ts`, luật ở `lib/giap6/van-choi.ts`, giao diện ở `app/choi/giap-6`. Đo độ khó bằng `node test/do-kho-6.ts 60`.

Giáp 4 là bộ sâu nhất, theo khung Balatro: ghép lá cùng con, cùng màu, rồi mời khách lên chiếu để nhân điểm.

| Việc | Chỗ sửa |
|---|---|
| Mốc điểm, các bộ, hoa, phép, gói, người gác, bộ bài, bậc khó | `lib/giap4/du-lieu.ts` |
| 130 thẻ khách và 20 tích xưa, mỗi thẻ một dòng | `lib/giap4/khach.ts` |
| Nhận bộ và chấm điểm | `lib/giap4/cham-diem.ts` |
| Diễn biến ván và chợ | `lib/giap4/van-choi.ts` |
| Giao diện | `app/choi/giap-4` |

Đo độ khó bằng `node test/do-kho-4.ts 20`. Tranh riêng đặt ở `public/tranh/giap-4`, cách tạo: xem `tranh/PROMPT-GIAP-4.md`.

## Hình

- `public/the/<hành>-<số>.webp`: 60 lá con giáp, số 1 (Tí) đến 12 (Hợi). `public/the/nho` là bản nhỏ dùng trong ván.
- `public/tranh`: tranh lá chức năng và lá ngũ hành. Thiếu ảnh nào thì game dùng icon. Mỗi lần build, `scripts/nen-tranh.mjs` tự nén các ảnh này vào `public/tranh-nhe` cho nhẹ, bản gốc giữ nguyên. Cách tạo: xem `tranh/PROMPT.md`. Hình hoa, gói (PNG nền trong suốt) nằm ở `public/tranh/hoa`, `goi`, cách tạo: xem `tranh/PROMPT-ICON.md`. Tranh 30 nạp âm (vuông, game tự cắt tròn) nằm ở `public/tranh/nap-am`, cách tạo: xem `tranh/PROMPT-NAP-AM.md`.

## Trang quản lý thẻ bài

`/quan-ly` cho xem mọi thẻ. Đăng nhập thì sửa được tên, giá, hạng, con số và bật tắt thẻ. Phần sửa lưu ở Postgres, chép đè lên số gốc trong `lib/giap/du-lieu.ts` lúc chạy.

Cần hai biến môi trường, thiếu thì trang chỉ xem được và game dùng số gốc:

- `DATABASE_URL`: Vercel tự cấp khi nối Neon với dự án.
- `MAT_KHAU_QUAN_LY`: mật khẩu quản lý, từ 8 ký tự trở lên.
