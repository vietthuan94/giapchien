# Prompt tạo tranh 30 nạp âm cho Giáp

File này viết cho ChatGPT (hoặc công cụ vẽ khác) có quyền đọc và ghi repo này. Cần tạo **30 ảnh vuông**, mỗi nạp âm một ảnh, lưu vào `public/tranh/nap-am/`. Các hình khác trong `public/tranh` đã xong, không vẽ lại.

Chưa có ảnh thì game hiện hình tạm của hành. Ảnh nào được đưa lên đúng tên thì lần build sau game tự thay, không phải sửa code, nên có thể làm từng ảnh một.

## Câu để dán cho ChatGPT

```text
Đọc file tranh/PROMPT-NAP-AM.md trong repo vietthuan94/giapchien rồi làm theo.
Xem các ảnh mẫu được liệt kê trong file để nắm phong cách.
Chỉ vẽ 30 tranh nạp âm trong file này, không vẽ lại các tranh đã có.
Tranh vuông, vẽ kín nền tới sát mép. Không vẽ viền tròn, vì game tự cắt tròn và tự thêm viền.
Vẽ trước 3 tranh: Sơn Đầu Hỏa, Đại Hải Thủy, Hải Trung Kim. Dừng lại cho tôi xem.
Khi tôi nói "được", vẽ tiếp các tranh còn lại theo thứ tự, mỗi lần 1 tranh, giữ đúng phong cách của 3 tranh đầu.
Lưu ảnh đúng tên và đúng thư mục ghi trong file, trên một nhánh mới tên nap-am-chatgpt, rồi mở pull request vào main.
Không sửa file nào khác.
```

## Ảnh mẫu, xem trước khi vẽ

- `public/tranh/chuc-nang/son-tinh.png`, `public/tranh/chuc-nang/thuy-tinh.png`: núi, nước, hoa văn xoáy, cách tô màu.
- `public/tranh/ngu-hanh/kim.png`, `public/tranh/ngu-hanh/hoa.png`: màu và nét của từng hành.
- `public/tranh/hoa/dao.png`: độ dày nét viền và mức đơn giản cần có.

## Yêu cầu kỹ thuật

| Mục | Yêu cầu |
|---|---|
| Kích thước | 1024 × 1024 pixel, vuông |
| Định dạng | PNG, nền kín, không trong suốt |
| Phần bị cắt | Game chỉ hiện hình tròn lớn nhất nằm giữa ảnh. Bốn góc sẽ mất, nên không đặt gì quan trọng ở góc |
| Vật chính | nằm giữa, chiếm khoảng 70% chiều ngang |
| Dung lượng | nên dưới 2 MB |
| Dùng ở cỡ | 24 đến 220 pixel |

Mỗi hành có 6 tranh dùng chung một bảng màu, để nhìn màu là biết hành. Sáu tranh cùng hành phải khác nhau rõ về **dáng của vật chính**, vì ở cỡ nhỏ người chơi chỉ thấy dáng.

Không có chữ, số, khung, viền tròn. Game tự ghi tên và giá.

## Prompt phong cách chung

Ghép đoạn này vào trước prompt riêng của mỗi tranh:

```text
Square illustration, 1024x1024 PNG, fully opaque, painted edge to edge, for a Vietnamese folk card game. The game crops it to the largest centred circle, so keep the whole subject inside the middle 70% and leave only simple background in the four corners. One clear main subject. Style matches public/tranh/chuc-nang/son-tinh.png and public/tranh/ngu-hanh/kim.png: thick even dark ink outline (#2B1A12), flat colours with no gradients, simplified Vietnamese folk woodcut shapes in the spirit of Đông Hồ prints, a few bold swirl motifs. Must stay recognisable when shrunk to 32 pixels: one large silhouette, few details, no thin lines, strong contrast between the subject and the background. No circle, no frame, no border, no badge, no drop shadow, no glow, no text, no Chinese characters, no letters, no numbers. Not photorealistic, not 3D, not anime.
```

## Hành Kim: 6 tranh

Thêm dòng màu này vào cả 6 prompt của hành Kim:

```text
Colour palette: bright gold #EAB02C and pale gold #F3CD6A on a warm cream #FBEEC4 background.
```

### 1. Hải Trung Kim (vàng dưới biển)

File: `public/tranh/nap-am/hai-trung-kim.png`

```text
A big open clam shell on the sea bed holding a heap of round gold coins with square holes, two thick swirling waves passing above it, one small fish. Main subject: the glowing gold inside the shell.
```

### 2. Kiếm Phong Kim (vàng ở mũi kiếm)

File: `public/tranh/nap-am/kiem-phong-kim.png`

```text
One broad ancient Vietnamese bronze-age sword standing upright, point up, its golden blade tip shining with four short thick rays, two swirl clouds crossing behind the blade.
```

### 3. Bạch Lạp Kim (vàng trong nến trắng)

File: `public/tranh/nap-am/bach-lap-kim.png`

```text
A thick white candle half melted on a small dish, with a stream of liquid gold flowing down from its top and pooling into a gold ingot at the bottom, small flame above.
```

### 4. Sa Trung Kim (vàng trong cát)

File: `public/tranh/nap-am/sa-trung-kim.png`

```text
A round wooden gold-panning tray tilted towards the viewer, full of pale sand with five large gold nuggets, water ripples below.
```

### 5. Kim Bạch Kim (vàng dát mỏng)

File: `public/tranh/nap-am/kim-bach-kim.png`

```text
A neat stack of square gold leaf sheets, the top sheet curling up at one corner, tied with a red ribbon, one flower motif stamped on the top sheet.
```

### 6. Thoa Xuyến Kim (vàng trâm vòng)

File: `public/tranh/nap-am/thoa-xuyen-kim.png`

```text
Two thick gold bracelets interlocked in the middle and one long gold hairpin with a phoenix head crossing them diagonally, one red jewel on the phoenix.
```

## Hành Mộc: 6 tranh

Thêm dòng màu này vào cả 6 prompt của hành Mộc:

```text
Colour palette: moss green #4C6B2A and leaf green #7D9A3C with brown #6B3A1A on a pale green-cream #DFE6BF background.
```

### 7. Đại Lâm Mộc (cây trong rừng lớn)

File: `public/tranh/nap-am/dai-lam-moc.png`

```text
A dense forest: one huge ancient tree in the middle with a thick trunk and wide round crown, a row of smaller round trees behind it on both sides.
```

### 8. Dương Liễu Mộc (gỗ cây dương liễu)

File: `public/tranh/nap-am/duong-lieu-moc.png`

```text
One weeping willow leaning over a small pond, long thick hanging branches with leaves falling like a curtain, one swallow flying past.
```

### 9. Tùng Bách Mộc (gỗ cây tùng bách)

File: `public/tranh/nap-am/tung-bach-moc.png`

```text
One old twisted pine tree growing out of a rock, three flat cloud-shaped layers of needles, one white crane standing on the top layer.
```

### 10. Bình Địa Mộc (cây ở đồng bằng)

File: `public/tranh/nap-am/binh-dia-moc.png`

```text
One single young tree with a round crown standing alone in the middle of a wide flat green plain, straight low horizon, rows of rice in front.
```

### 11. Tang Đố Mộc (gỗ cây dâu)

File: `public/tranh/nap-am/tang-do-moc.png`

```text
A mulberry branch with three big heart-shaped leaves and dark purple berries, one plump white silkworm eating the leaf in front, one golden cocoon.
```

### 12. Thạch Lựu Mộc (gỗ cây thạch lựu)

File: `public/tranh/nap-am/thach-luu-moc.png`

```text
A pomegranate branch with one very large red fruit split open to show rows of shining ruby seeds, two green leaves and one small red flower.
```

## Hành Thủy: 6 tranh

Thêm dòng màu này vào cả 6 prompt của hành Thủy:

```text
Colour palette: slate blue #47717F and light blue #A9CBD0 with white #F6F0E4 foam on a pale blue-grey #D6E6E6 background.
```

### 13. Giản Hạ Thủy (nước dưới khe)

File: `public/tranh/nap-am/gian-ha-thuy.png`

```text
A narrow stream running down between two tall rock walls, seen from the front, the water widening into a small pool with ripples at the bottom.
```

### 14. Tuyền Trung Thủy (nước trong suối)

File: `public/tranh/nap-am/tuyen-trung-thuy.png`

```text
A round natural spring bubbling up in the middle of mossy stones, three thick jets of water curling outwards like a fountain, water drops above.
```

### 15. Trường Lưu Thủy (nước chảy dài)

File: `public/tranh/nap-am/truong-luu-thuy.png`

```text
One long wide river winding in a big S shape from the far horizon to the front, low green hills on both sides, one tiny sampan boat on the river.
```

### 16. Thiên Hà Thủy (nước sông Ngân)

File: `public/tranh/nap-am/thien-ha-thuy.png`

```text
The Milky Way as a river of water flowing diagonally across a dark blue night sky, big four-pointed stars, two magpies forming a small bridge over it.
```

### 17. Đại Khê Thủy (nước khe lớn)

File: `public/tranh/nap-am/dai-khe-thuy.png`

```text
A powerful wide waterfall dropping between two cliffs into a big swirl of foam, one red carp leaping up out of the foam.
```

### 18. Đại Hải Thủy (nước biển lớn)

File: `public/tranh/nap-am/dai-hai-thuy.png`

```text
One huge curling ocean wave with claw-like foam filling the frame, a round pale sun low behind it, smaller waves in front.
```

## Hành Hỏa: 6 tranh

Thêm dòng màu này vào cả 6 prompt của hành Hỏa:

```text
Colour palette: flame red #C2281F and orange #E2762A with yellow #EAB02C on a pale peach #F7D3B5 background.
```

### 19. Lư Trung Hỏa (lửa trong lò)

File: `public/tranh/nap-am/lu-trung-hoa.png`

```text
A round three-legged bronze furnace seen from the front, its wide mouth full of big orange flames, glowing coals inside a round opening in its belly.
```

### 20. Sơn Đầu Hỏa (lửa trên đỉnh núi)

File: `public/tranh/nap-am/son-dau-hoa.png`

```text
One tall dark mountain in the middle with a huge flame burning on its peak like a torch, a swirl cloud on each side of the peak.
```

### 21. Tích Lịch Hỏa (lửa sấm sét)

File: `public/tranh/nap-am/tich-lich-hoa.png`

```text
One big zigzag golden lightning bolt striking down out of a dark curled storm cloud, flames bursting where it hits the ground.
```

### 22. Sơn Hạ Hỏa (lửa dưới chân núi)

File: `public/tranh/nap-am/son-ha-hoa.png`

```text
A wide green-brown mountain filling the upper half, with a row of three big campfire flames burning at its foot, a small red setting sun behind the slope.
```

### 23. Phúc Đăng Hỏa (lửa ngọn đèn)

File: `public/tranh/nap-am/phuc-dang-hoa.png`

```text
A traditional Vietnamese pottery oil lamp with one large teardrop flame, a ring of warm light made of short thick rays around it, dark night-blue background.
```

### 24. Thiên Thượng Hỏa (lửa trên trời)

File: `public/tranh/nap-am/thien-thuong-hoa.png`

```text
A big round red-gold sun with a calm face and twelve curling flame rays, two cream swirl clouds under it, no ground visible.
```

## Hành Thổ: 6 tranh

Thêm dòng màu này vào cả 6 prompt của hành Thổ:

```text
Colour palette: earth brown #6B3A1A, clay #A3622C and ochre #C08A24 on a sand #ECD2AB background.
```

### 25. Lộ Bàng Thổ (đất ven đường)

File: `public/tranh/nap-am/lo-bang-tho.png`

```text
A red-earth village road curving from the front to the horizon, thick earth banks on both sides, one old stone milestone without any writing at the roadside.
```

### 26. Thành Đầu Thổ (đất trên mặt thành)

File: `public/tranh/nap-am/thanh-dau-tho.png`

```text
The top of an ancient Vietnamese earth and brick citadel wall with square battlements, one arched gate in the middle, one plain red flag flying above it.
```

### 27. Ốc Thượng Thổ (đất trên mái nhà)

File: `public/tranh/nap-am/oc-thuong-tho.png`

```text
The curved roof of a Vietnamese communal house (đình) seen from the front, rows of fish-scale clay tiles, two upturned corners, a round sun ornament on the ridge.
```

### 28. Bích Thượng Thổ (đất trên vách)

File: `public/tranh/nap-am/bich-thuong-tho.png`

```text
A thick ochre earthen wall with straw showing in a few cracks, one round window with bamboo-shaped bars in the middle, a small oil lamp niche below it.
```

### 29. Đại Trạch Thổ (đất bãi lớn)

File: `public/tranh/nap-am/dai-trach-tho.png`

```text
A wide marsh plain: rounded brown mud banks rising out of shallow water, clumps of tall reeds, one buffalo lying in the mud in the centre.
```

### 30. Sa Trung Thổ (đất trong cát)

File: `public/tranh/nap-am/sa-trung-tho.png`

```text
Three large rounded sand dunes one behind the other, a mound of dark brown soil showing through a gap in the front dune with one small green sprout on it.
```

## Kiểm lại trước khi đẩy lên

1. Đủ 30 file, đúng tên, đúng thư mục, không có dấu tiếng Việt hoặc khoảng trắng trong tên.
2. Ảnh vuông, vẽ kín nền, không có viền tròn hay khung.
3. Không có chữ, số, chữ Hán.
4. Cắt thử hình tròn ở giữa: vật chính còn nguyên.
5. Thu nhỏ còn 32 pixel, đặt 6 tranh cùng hành cạnh nhau: không tranh nào dễ lẫn với tranh khác.
