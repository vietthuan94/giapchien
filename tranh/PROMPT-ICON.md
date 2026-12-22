# Prompt tạo hình hoa và gói cho Giáp

File này viết cho ChatGPT (hoặc công cụ vẽ khác) có quyền đọc và ghi repo này. File này mô tả **16 ảnh PNG nền trong suốt**: 12 hoa, 4 gói. **Cả 16 ảnh đã vẽ xong**, chỉ dùng lại file này khi muốn vẽ lại một hình. 8 bùa trước đây đã thay bằng 30 nạp âm, xem `tranh/PROMPT-NAP-AM.md`.

Chưa có ảnh thì game vẫn chạy bằng icon tạm. Ảnh nào được đưa lên đúng tên thì lần build sau game tự thay, không phải sửa code, nên có thể làm từng ảnh một.

## Câu để dán cho ChatGPT

```text
Đọc file tranh/PROMPT-ICON.md trong repo vietthuan94/giapchien rồi làm theo.
Xem các ảnh mẫu được liệt kê trong file để nắm phong cách.
Chỉ vẽ lại hình: (ghi tên hình muốn vẽ lại).
Tất cả là PNG nền trong suốt thật, không phải nền trắng hay nền ca rô.
Vẽ xong dừng lại cho tôi xem trước khi lưu.
Lưu ảnh đúng tên và đúng thư mục ghi trong file, trên một nhánh mới tên hinh-chatgpt, rồi mở pull request vào main.
Không sửa file nào khác.
```

## Ảnh mẫu, xem trước khi vẽ

- `public/con/5.webp`: con rồng không nền, đúng kiểu cắt nền cần có.
- `public/tranh/ngu-hanh/kim.png`, `public/tranh/chuc-nang/co-tam.png`: nét viền, cách tô màu, hoa văn xoáy.
- `public/the/moc-5.webp`, `public/the/hoa-1.webp`: lá bài mà hoa sẽ gắn lên.

## Yêu cầu kỹ thuật

| Mục | Hoa | Gói |
|---|---|---|
| Kích thước | 1024 × 1024 pixel, vuông | 1024 × 1536 pixel, đứng |
| Định dạng | PNG có kênh trong suốt | PNG có kênh trong suốt |
| Hình chiếm | khoảng 90% khung, nằm giữa | khoảng 90% khung, nằm giữa |
| Dung lượng | nên dưới 2 MB | nên dưới 3 MB |
| Dùng ở cỡ | nhỏ nhất khoảng 25 pixel | khoảng 100 đến 150 pixel |

Hoa được gắn vào góc lá bài, trong một vòng tròn màu be, nên phải rất đơn giản: ít chi tiết, mảng màu to, viền dày. 12 hoa phải khác nhau rõ cả về **dáng** lẫn **màu**, vì người chơi nhận ra hiệu ứng nhờ nhìn hoa.

Không có chữ, số, khung, bóng đổ, nền, vệt sáng bao quanh. Game tự ghi tên và giá.

## Prompt phong cách cho hoa

Ghép đoạn này vào trước prompt riêng của mỗi hoa:

```text
Single game icon, 1024x1024 PNG with a real transparent background (alpha channel), for a Vietnamese folk card game. One object only, centred, filling about 90% of the canvas, nothing cropped. Style matches public/con/5.webp and public/tranh/ngu-hanh/kim.png: thick even dark ink outline (#2B1A12) around the object and its main parts, flat colours with no gradients, simplified Vietnamese folk woodcut shapes, at most a few swirl or leaf motifs. Must stay recognisable when shrunk to 32 pixels: large shapes, few details, no thin lines, strong contrast between neighbouring parts, avoid large very dark areas. No background, no circle or badge behind the object, no drop shadow, no glow, no white sticker border, no checkerboard pattern, no text, no letters, no numbers, no frame. Not photorealistic, not 3D, not anime.
```

## Prompt phong cách cho gói

Ghép đoạn này vào trước prompt riêng của mỗi gói. Bốn gói cùng một dáng phong bao, chỉ khác màu và hình ở giữa:

```text
Single game icon, 1024x1536 portrait PNG with a real transparent background (alpha channel), for a Vietnamese folk card game. A closed Vietnamese lucky money envelope (bao lì xì) seen straight from the front, upright rectangle with slightly rounded corners, about 5:7 proportions, filling about 90% of the canvas, not tilted. A curved flap across the top quarter closed with a round ochre seal without any writing, a thin ochre inner border with small swirl corners, one large round cream medallion (#F0E2C0) in the middle about 60% of the envelope width holding the emblem. Style matches public/con/5.webp and public/tranh/ngu-hanh/kim.png: thick even dark ink outline (#2B1A12), flat colours with no gradients, simplified Vietnamese folk woodcut shapes. The emblem must stay readable when the whole envelope is 100 pixels wide. All four envelopes in this set share exactly the same shape, flap, seal, border and medallion; only the colour and the emblem change. No background, no drop shadow, no glow, no checkerboard pattern, no text, no Chinese characters, no letters, no numbers. Not photorealistic, not 3D, not anime.
```

## Phần 1: 12 hoa

Lưu vào `public/tranh/hoa/`.

### 1. Hoa Sen

File: `public/tranh/hoa/sen.png`

```text
A pink lotus in full bloom, side view: one tall central petal, two pairs of wide petals opening left and right like a fan, a curved green leaf underneath as a base. Colours: petals pink #E08A94 with pale cream-pink centre petal, leaf moss green #4F6B2E. Silhouette: a wide fan.
```

### 2. Hoa Đào

File: `public/tranh/hoa/dao.png`

```text
A single peach blossom of northern Tết, front view: five broad petals, each with a small notch at the tip, a ring of short stamens with round dots, small brick red heart. Colours: petals warm pink #EE9FA8, centre brick red #A3161F. Silhouette: a plump five-lobed flower with notched petals. No branch.
```

### 3. Hoa Mai

File: `public/tranh/hoa/mai.png`

```text
A single yellow apricot blossom of southern Tết (hoa mai), front view: five perfectly round separate petals, one short ochre stroke on each, red-tipped stamens. Colours: petals bright yellow #EAB02C, centre brick red #A3161F. Silhouette: five round lobes with clear gaps between them. No branch.
```

### 4. Hoa Lan

File: `public/tranh/hoa/lan.png`

```text
A single orchid bloom, front view: two very wide rounded side petals like butterfly wings, three narrower petals behind (one up, two down), a small golden lip hanging in the middle. Colours: purple #8662A8 and lilac #B592CF, lip ochre #C08A24. Silhouette: a butterfly.
```

### 5. Hoa Cúc

File: `public/tranh/hoa/cuc.png`

```text
A round chrysanthemum, front view: three dense rings of narrow petals, sixteen outside, getting smaller towards the middle, no visible disc. Colours: outer ring orange #C97F0A, inner rings yellow #EAB02C and pale yellow #F7D98A. Silhouette: a full circle with a finely scalloped edge.
```

### 6. Hoa Quỳnh

File: `public/tranh/hoa/quynh.png`

```text
A night-blooming cereus (hoa quỳnh) fully open, three-quarter view: many long pointed white petals spread like a star, thin curling outer sepals, a soft golden cluster of stamens in the middle. Colours: white #F6F0E4, sepals pale grey-green #A9BBA9, stamens yellow #EAB02C. Silhouette: a sharp many-pointed star.
```

### 7. Hướng Dương

File: `public/tranh/hoa/huong-duong.png`

```text
A sunflower head, front view: a very large dark seed disc taking half of the width, decorated with a few big dots in a spiral, one ring of about fourteen short pointed petals. Colours: disc brown #6B3A1A, petals golden yellow #EAB02C. Silhouette: a sun with a big dark centre.
```

### 8. Hoa Phượng

File: `public/tranh/hoa/phuong.png`

```text
A single flamboyant flower (hoa phượng vĩ), front view: five spoon-shaped petals on narrow stalks with clear gaps between them, four scarlet and the top one white with red streaks, long curved stamens sweeping downward with yellow tips. Colours: scarlet #CF2F24, white #F6F0E4, tips yellow #EAB02C. Silhouette: a spread hand with long whiskers below.
```

### 9. Hoa Súng

File: `public/tranh/hoa/sung.png`

```text
A blue water lily, side view: narrow pointed petals standing upright like a crown, a golden comb of stamens in the middle, one flat round lily pad with a notch underneath. Colours: petals slate blue #47717F and light blue #C5DBE0, pad moss green #4F6B2E. Silhouette: a pointed crown on a flat plate. It must not look like the pink lotus.
```

### 10. Hoa Sim

File: `public/tranh/hoa/sim.png`

```text
A single rose myrtle flower (hoa sim), front view: five oval petals, a very big fluffy burst of long stamens with round golden tips covering the middle third. Colours: petals magenta #C0629A with paler edges, stamens yellow #EAB02C. Silhouette: a small rounded five-petal flower with a pom-pom centre.
```

### 11. Hoa Gạo

File: `public/tranh/hoa/gao.png`

```text
A red silk-cotton flower (hoa gạo), three-quarter view: five thick, fleshy petals curling backwards from a sturdy brown cup, a dense brush of cream stamens standing up in the middle. Colours: deep red #A3161F and red #C2281F, cup brown #6B3A1A, stamens cream #F0E2C0. Silhouette: a heavy open bowl with curled lips.
```

### 12. Hoa Ban

File: `public/tranh/hoa/ban.png`

```text
A single bauhinia flower of north-west Vietnam (hoa ban), front view: five long petals that are narrow at the base and wide at the tip, four white and the top one pink with dark purple veins, five long upward-curving stamens. Colours: white #F6F0E4, pink #E9B3CD, veins #A83E78. Silhouette: an open, airy five-petal flower with wide gaps, like an orchid but looser.
```

## Phần 2: 4 gói

Lưu vào `public/tranh/goi/`.

### 13. Gói Hoa

File: `public/tranh/goi/goi-hoa.png`

```text
Envelope colour: rose red #B5495B, flap slightly darker.
Emblem inside the medallion: one large peach blossom with five notched petals, two green leaves behind it.
```

### 14. Gói Ngũ Hành

File: `public/tranh/goi/goi-hanh.png`

```text
Envelope colour: deep teal #2F5A5A, flap slightly darker.
Emblem inside the medallion: a round yin-yang made of one white carp and one red carp, circled by five round dots coloured gold, green, blue, red and brown.
```

### 15. Gói Chức Năng

File: `public/tranh/goi/goi-khach.png`

```text
Envelope colour: plum purple #56386B, flap slightly darker.
Emblem inside the medallion: a smiling round-cheeked tễu puppet face (Vietnamese water puppet) with two small hair tufts, wide grin.
```

### 16. Gói Con Giáp

File: `public/tranh/goi/goi-giap.png`

```text
Envelope colour: rust orange #A3421C, flap slightly darker.
Emblem inside the medallion: a crowned dragon head in profile with a curling whisker, drawn like the dragon in public/con/5.webp.
```

## Kiểm lại trước khi đẩy lên

1. Đúng tên, đúng thư mục, không có dấu tiếng Việt hoặc khoảng trắng trong tên.
2. Bốn góc ảnh trong suốt thật. Nếu công cụ không xuất được nền trong suốt thì báo lại, đừng vẽ nền ca rô thay thế.
3. Không có chữ, số, khung, bóng đổ.
4. Thu nhỏ hoa còn 32 pixel vẫn nhận ra. Đặt 12 hoa cạnh nhau, không hoa nào dễ lẫn với hoa khác.
5. Bốn gói xếp chồng lên nhau thì trùng khít đường viền.
