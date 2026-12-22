# Prompt tạo tranh cho Giáp

File này viết cho ChatGPT (hoặc công cụ vẽ khác) có quyền đọc và ghi repo này. Cần tạo **26 ảnh**: 20 lá chức năng và 6 lá ngũ hành. 60 lá con giáp, mặt sau và icon hoa đã có, không vẽ lại.

Chưa có ảnh thì game vẫn chạy bằng icon tạm. Ảnh nào được đưa lên đúng tên thì lần build sau game tự thay, không phải sửa code. Vì vậy có thể làm từng ảnh một.

## Câu để dán cho ChatGPT

```text
Đọc file tranh/PROMPT.md trong repo vietthuan94/giapchien rồi làm theo.
Xem các ảnh mẫu được liệt kê trong file để nắm phong cách.
Tạo trước 1 ảnh: Cô Tấm. Dừng lại cho tôi xem.
Khi tôi nói "được", tạo tiếp các ảnh còn lại theo thứ tự, mỗi lần 1 ảnh, giữ đúng phong cách của ảnh đầu.
Lưu ảnh đúng tên và đúng thư mục ghi trong file, trên một nhánh mới tên tranh-chatgpt, rồi mở pull request vào main.
Không sửa file nào khác.
```

## Ảnh mẫu, xem trước khi vẽ

- `public/the/moc-5.webp`, `public/the/hoa-1.webp`, `public/the/kim-3.webp`, `public/the/thuy-9.webp`, `public/the/tho-4.webp`: nét vẽ, cách tô màu, hoa văn xoáy trên thân.
- `public/con/5.webp`: riêng con rồng, không nền.
- `public/khung/quy.webp`: khung mà tranh sẽ nằm vào.

## Yêu cầu kỹ thuật

| Mục | Giá trị |
|---|---|
| Kích thước | 1024 × 1536 pixel, đứng |
| Định dạng | PNG (WebP hoặc JPG cũng được, giữ nguyên phần tên) |
| Dung lượng | nên dưới 3 MB |
| Tên file | đúng như ghi ở từng ảnh: chữ thường, không dấu, gạch nối |
| Nền | tô kín cả ảnh, không trong suốt |

Game tự ghép khung, tên lá và dấu hạng, nên trong tranh **không có chữ, số, khung hay viền**.

Các vùng sẽ bị che, đừng đặt mặt hoặc chi tiết chính vào đó:

- dải ngang từ 71% đến 87% chiều cao (tính từ trên xuống): dải tên của lá;
- góc trên bên trái, khoảng 25% chiều rộng và 18% chiều cao;
- góc dưới bên phải, khoảng 25% chiều rộng và 18% chiều cao;
- 5% sát bốn mép.

Vì vậy hình chính nằm trong khoảng từ 15% đến 70% chiều cao, phần dưới chỉ là chân, đất, sóng hoặc nền.

## Prompt phong cách chung

Ghép đoạn này vào trước prompt riêng của **mọi** ảnh:

```text
Portrait illustration, 1024x1536, for a Vietnamese folk card game. Match the reference cards in public/the/: bold dark ink outlines (#2B1A12) of even thickness, flat colours with no gradients, simplified folk shapes, decorative swirls, crescents and leaf motifs filling the bodies and clothes. Limited palette: ink #2B1A12, brick red #A3161F, rust #97411B, ochre #C08A24, moss green #4F6B2E, teal #2F5A5A, cream #F0E2C0. Plain single-colour background with very faint thin topographic contour lines, slightly lighter than the background, like the reference cards. One clear subject, large, centred in the upper two thirds, readable at the size of a thumbnail. Keep the area from 71% to 87% of the height, the top-left corner, the bottom-right corner and the outer 5% free of faces and important details. Vietnamese clothing and objects, not Chinese or Japanese. No text, no letters, no numbers, no frame, no border, no logo, no watermark, no photo realism, no 3D render, no soft shading.
```

## Phần 1: 20 lá chức năng

Lưu vào `public/tranh/chuc-nang/`.

### 1. Tiên Tri

File: `public/tranh/chuc-nang/tien-tri.png`

```text
An old Vietnamese fortune teller turtle spirit: a wise golden turtle (Kim Quy) seen from the side, its shell engraved with rows of small spirals and dots like star constellations, head raised, one eye glowing softly, a thin curl of incense smoke rising from the shell.
Background: deep teal #2F5A5A.
```

### 2. Đột Kích

File: `public/tranh/chuc-nang/dot-kich.png`

```text
Two crossed Vietnamese guom swords with brass guards and red tassels, behind them a leaping black panther with claws out, red and ochre swirl patterns on its shoulder and hip.
Background: deep teal #2F5A5A.
```

### 3. Tẩy Trận

File: `public/tranh/chuc-nang/tay-tran.png`

```text
A straw broom sweeping hard to the side, a big curling gust of wind carries away maple-like leaves and three small blank wooden tokens.
Background: deep teal #2F5A5A.
```

### 4. Xoay Càn Khôn

File: `public/tranh/chuc-nang/xoay-can-khon.png`

```text
A round bronze compass disc (la bàn phong thủy) spinning, held up by two hands with patterned sleeves, five small symbols around it: a flame, a mountain, a coin, a water drop, a sprout. No written characters on the disc.
Background: deep plum purple #56386B.
```

### 5. Hóa Thân Linh Thú

File: `public/tranh/chuc-nang/hoa-than.png`

```text
A masked village dancer lifting a tiger mask from their face, and behind the mask a shimmering many-animal spirit: tiger head, rooster tail feathers, serpent body, joined in one flowing shape.
Background: dark brick red #7E1F1F.
```

### 6. Chú Cuội

File: `public/tranh/chuc-nang/chu-cuoi.png`

```text
Chú Cuội, a barefoot young peasant in a brown shirt, sitting at the foot of a big banyan tree inside a huge full moon, chin on hand, daydreaming.
Background: deep teal #2F5A5A.
```

### 7. Đám Cưới Chuột

File: `public/tranh/chuc-nang/dam-cuoi-chuot.png`

```text
A rat wedding parade inspired by Vietnamese folk woodcut themes: a groom rat in a mandarin hat riding a small horse, a bride rat in a red palanquin, one rat playing a trumpet. Original composition, do not copy the Đông Hồ print.
Background: deep teal #2F5A5A.
```

### 8. Trạng Quỳnh

File: `public/tranh/chuc-nang/trang-quynh.png`

```text
Trạng Quỳnh, a witty young scholar with a mischievous grin, black turban and long green robe, half hiding his face behind an open paper fan, a writing brush tucked behind the ear.
Background: deep teal #2F5A5A.
```

### 9. Cô Tấm

File: `public/tranh/chuc-nang/co-tam.png`

```text
Cô Tấm, a kind young Vietnamese woman in a brown four-panel áo tứ thân and head scarf, stepping out of a big golden thị fruit, holding one embroidered slipper, a small goby fish at her feet.
Background: deep teal #2F5A5A.
```

### 10. Ông Địa

File: `public/tranh/chuc-nang/ong-dia.png`

```text
Ông Địa, the cheerful village earth god: a big round belly, wide laughing face, open shirt, palm-leaf fan in one hand and a gold ingot in the other, seated on a small mound of earth.
Background: deep teal #2F5A5A.
```

### 11. Thạch Sanh

File: `public/tranh/chuc-nang/thach-sanh.png`

```text
Thạch Sanh, a strong young woodcutter with bare chest and loincloth, playing a moon lute (đàn nguyệt) with an axe on the ground beside him, a small clay pot full of rice in front.
Background: deep plum purple #56386B.
```

### 12. Mai An Tiêm

File: `public/tranh/chuc-nang/mai-an-tiem.png`

```text
Mai An Tiêm on a sandy island, kneeling proudly beside a huge striped watermelon cut open to show red flesh and black seeds, vines curling around, a small seabird above.
Background: deep plum purple #56386B.
```

### 13. Ông Táo

File: `public/tranh/chuc-nang/ong-tao.png`

```text
Ông Táo, the kitchen god, in a red mandarin robe and winged black hat but no trousers, riding a large red carp through curling clouds and kitchen smoke.
Background: deep plum purple #56386B.
```

### 14. Sơn Tinh

File: `public/tranh/chuc-nang/son-tinh.png`

```text
Sơn Tinh, the mountain god: a broad-shouldered bearded man whose cloak turns into layered green and brown mountains, raising one hand to lift a hill.
Background: deep plum purple #56386B.
```

### 15. Thủy Tinh

File: `public/tranh/chuc-nang/thuy-tinh.png`

```text
Thủy Tinh, the water god: a fierce man with wave-shaped hair and a fish-scale cloak, rising from huge curling waves with a trident, two fish leaping at his sides.
Background: deep plum purple #56386B.
```

### 16. Thợ Rèn

File: `public/tranh/chuc-nang/tho-ren.png`

```text
A muscular village blacksmith in a leather apron striking a glowing blade on an anvil with a big hammer, stylised sparks flying like small flowers.
Background: deep plum purple #56386B.
```

### 17. Cóc Kiện Trời

File: `public/tranh/chuc-nang/coc-kien-troi.png`

```text
The brave toad of Vietnamese folklore standing upright and beating a large red temple drum, looking up defiantly, swirl patterns on its skin, storm clouds and rain above.
Background: deep plum purple #56386B.
```

### 18. Thánh Gióng

File: `public/tranh/chuc-nang/thanh-giong.png`

```text
Thánh Gióng, a giant young hero in iron armour riding a rearing iron horse that breathes fire, sweeping an uprooted clump of golden bamboo as a weapon.
Background: dark brick red #7E1F1F.
```

### 19. Lý Thông

File: `public/tranh/chuc-nang/ly-thong.png`

```text
Lý Thông, a sly wine merchant with a thin moustache and rich robe, sneaking sideways with a sack over his shoulder, glancing back, a wine gourd at his belt.
Background: dark brick red #7E1F1F.
```

### 20. Con Rồng Cháu Tiên

File: `public/tranh/chuc-nang/rong-tien.png`

```text
A green dragon and a white fairy bird (chim Lạc with long tail feathers) circling around one large glowing egg, forming a balanced round composition.
Background: dark brick red #7E1F1F.
```

## Phần 2: 6 lá ngũ hành

Lưu vào `public/tranh/ngu-hanh/`. Loạt này không có người, vẽ thành hình biểu tượng lớn, đối xứng, nhìn một cái là nhận ra hành.

### 21. Kim

File: `public/tranh/ngu-hanh/kim.png`

```text
A tight round cluster of old bronze coins with square holes and one short ceremonial sword behind them, metallic highlights drawn as flat shapes.
Background: golden ochre #BF8A1F.
```

### 22. Mộc

File: `public/tranh/ngu-hanh/moc.png`

```text
A young tree with curling roots and five broad leaves growing out of a split log, new shoots around it.
Background: moss green #7B7A28.
```

### 23. Thủy

File: `public/tranh/ngu-hanh/thuy.png`

```text
One tall curling wave that turns into a carp, foam drawn as small spirals.
Background: slate blue #60757A.
```

### 24. Hỏa

File: `public/tranh/ngu-hanh/hoa.png`

```text
A bonfire whose flames form the shape of a phoenix rising, inner flames in ochre and cream.
Background: rust orange #A34A1C.
```

### 25. Thổ

File: `public/tranh/ngu-hanh/tho.png`

```text
Three layered mountains above terraced rice fields, a small village gate at the bottom, a round sun behind.
Background: dark brown #54301A.
```

### 26. Thái Cực

File: `public/tranh/ngu-hanh/thai-cuc.png`

```text
A yin-yang circle made of one white carp and one red carp chasing each other, five small symbols around it: flame, mountain, coin, water drop, sprout.
Background: ink black #2B1A12.
```

## Kiểm lại trước khi đẩy lên

1. Đủ tên file, đúng thư mục, không có dấu tiếng Việt hoặc khoảng trắng trong tên.
2. Trong tranh không có chữ, số, khung.
3. Mặt nhân vật không nằm trong dải tên và hai góc bị che.
4. Thu nhỏ ảnh còn 100 pixel chiều rộng vẫn nhận ra hình gì.
5. Các ảnh đặt cạnh nhau trông như cùng một người vẽ, cùng nhóm với lá con giáp.

## Khi thêm bộ bài mới

Mỗi bộ bài khai báo trong `BO_BAI` ở `lib/giap/du-lieu.ts`. Hiện game chỉ có Bộ Giáp Cổ. Bộ thứ hai dùng tranh khác thì viết thêm một phần prompt vào file này, theo đúng mẫu ở trên.
