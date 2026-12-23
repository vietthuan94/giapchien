# Prompt tạo tranh cho Giáp 3

File này viết cho ChatGPT (hoặc công cụ vẽ khác) có quyền đọc và ghi repo này. Có **29 tranh**: 12 con giáp đang trổ tài, 12 cảnh hội của mười hai tháng, 4 món ở chợ và 1 cái quạt mo.

Chưa có tranh thì game dùng hình con giáp của bộ gốc, vẫn chơi được bình thường. Tranh nào đưa lên đúng tên thì lần build sau game tự thay, không phải sửa code, nên có thể làm từng tranh một.

## Câu để dán cho ChatGPT

```text
Đọc file tranh/PROMPT-GIAP-3.md trong repo vietthuan94/giapchien rồi làm theo.
Xem các ảnh mẫu được liệt kê trong file để nắm phong cách.
Chỉ vẽ tranh trong file này, không vẽ lại các tranh đã có.
Vẽ trước 3 tranh: Chuột, Heo, Tháng Tám. Dừng lại cho tôi xem.
Khi tôi nói "được", vẽ tiếp các tranh còn lại theo thứ tự, mỗi lần 1 tranh, giữ đúng phong cách của 3 tranh đầu.
Lưu ảnh đúng tên và đúng thư mục ghi trong file, trên một nhánh mới tên giap-3-chatgpt, rồi mở pull request vào main.
Không sửa file nào khác.
```

## Ảnh mẫu, xem trước khi vẽ

- `public/con/1.webp`, `public/con/5.webp`, `public/con/12.webp`: con giáp của bộ gốc. Tranh mới phải nhìn ra là cùng một con, cùng nét, cùng hoa văn xoáy.
- `public/tranh/chuc-nang/dam-cuoi-chuot.png`, `public/tranh/chuc-nang/son-tinh.png`: cách dựng cảnh và tô màu.
- `public/tranh/goi/goi-hoa.png`: độ dày nét của món nhỏ.

## Prompt phong cách chung

Ghép đoạn này vào trước mọi prompt bên dưới:

```text
Illustration for a Vietnamese folk card game, in the spirit of Đông Hồ woodcut prints. Thick even dark ink outline (#2B1A12), flat colours with no gradients, bold swirl motifs. Palette: brick red #A3161F, mustard #C08A24, olive green #5F7A2A, slate blue #4B6170, cream #F0E2C0. No text, no letters, no Chinese characters, no numbers, no frame, no border, no glow. Not photorealistic, not 3D, not anime.
```

## 12 con giáp trổ tài

PNG 1024 × 1024, **nền trong suốt**. Mỗi con đang làm đúng cái tài của nó trong game, nhìn hình là đoán được.

Thêm dòng này vào mỗi prompt của nhóm:

```text
1024x1024 PNG with a fully transparent background. One single animal, whole body visible, filling about 90% of the canvas, matching the look of the reference animals in public/con. Must be recognisable at 64 pixels: one strong silhouette, few details. No ground, no shadow.
```

### 1. Chuột

File: `public/tranh/giap-3/chuot.png`

```text
A clever mouse dragging a string of round bronze coins with square holes over its shoulder.
```

### 2. Trâu

File: `public/tranh/giap-3/trau.png`

```text
A mighty water buffalo leaning forward, pulling a taut thick rope, muscles bulging.
```

### 3. Hổ

File: `public/tranh/giap-3/ho.png`

```text
A tiger roaring head-on, one paw raised, mouth wide open.
```

### 4. Mèo

File: `public/tranh/giap-3/meo.png`

```text
A calm cat sitting upright holding a big areca-spathe hand fan (quạt mo) in one paw.
```

### 5. Rồng

File: `public/tranh/giap-3/rong.png`

```text
A Vietnamese Lý dynasty style dragon coiling upward through three curling clouds.
```

### 6. Rắn

File: `public/tranh/giap-3/ran.png`

```text
A coiled snake sliding out of its old pale skin, new scales bright.
```

### 7. Ngựa

File: `public/tranh/giap-3/ngua.png`

```text
A white horse in full gallop, all four hooves off the ground, mane streaming.
```

### 8. Dê

File: `public/tranh/giap-3/de.png`

```text
A proud goat with curved horns, two small kids pressed against its side.
```

### 9. Khỉ

File: `public/tranh/giap-3/khi.png`

```text
A mischievous monkey holding a paper festival mask next to its face.
```

### 10. Gà

File: `public/tranh/giap-3/ga.png`

```text
A rooster crowing with neck stretched up, a red half sun behind its head.
```

### 11. Chó

File: `public/tranh/giap-3/cho.png`

```text
A loyal dog sitting guard in front of a small red wooden gate, ears up.
```

### 12. Heo

File: `public/tranh/giap-3/heo.png`

```text
A chubby Đông Hồ pig with yin-yang swirls on its body, a coin slot on its back and one coin dropping in.
```

## 12 cảnh hội

PNG 1024 × 1280, vẽ kín nền tới sát mép. Trên máy tính cảnh này chiếm nửa màn hình, trên điện thoại chỉ hiện một dải ngang ở giữa, nên vật chính phải nằm ở giữa ảnh.

Thêm dòng này vào mỗi prompt của nhóm:

```text
1024x1280 PNG, fully opaque, painted edge to edge. One clear festival scene with the main subject in the middle third of the height; only simple sky or ground in the top and bottom quarters, because phones crop them. No more than five people, large shapes.
```

### 1. Tháng Giêng, Hội Lim

File: `public/tranh/hoi/thang-gieng.png`

```text
Two quan họ singers, a woman in a flat palm hat and a man with a black umbrella, on a small dragon boat.
```

### 2. Tháng Hai, Hội chùa Hương

File: `public/tranh/hoi/thang-hai.png`

```text
A rowing boat on a stream between steep limestone hills, a pagoda gate on the slope.
```

### 3. Tháng Ba, Giỗ Tổ Hùng Vương

File: `public/tranh/hoi/thang-ba.png`

```text
Stone stairs climbing to an ancient temple on a hill, people carrying a tray of square bánh chưng and round bánh dày.
```

### 4. Tháng Tư, Hội Gióng

File: `public/tranh/hoi/thang-tu.png`

```text
A boy hero on an iron horse breathing fire, bamboo clumps, a big war drum.
```

### 5. Tháng Năm, Tết Đoan Ngọ

File: `public/tranh/hoi/thang-nam.png`

```text
A family tray with plums, lychees and a bowl of fermented sticky rice under a blazing sun.
```

### 6. Tháng Sáu, Hội đình Trà Cổ

File: `public/tranh/hoi/thang-sau.png`

```text
Villagers carrying a red and gold palanquin along a beach, waves and a communal house roof.
```

### 7. Tháng Bảy, Rằm Vu Lan

File: `public/tranh/hoi/thang-bay.png`

```text
A mother and child in front of a pagoda, floating flower lanterns, a large rose.
```

### 8. Tháng Tám, Tết Trung Thu

File: `public/tranh/hoi/thang-tam.png`

```text
Children with star lanterns and a lion dance under a huge full moon.
```

### 9. Tháng Chín, Hội chùa Keo

File: `public/tranh/hoi/thang-chin.png`

```text
A long rowing-race boat with many paddlers, a tall wooden bell tower behind.
```

### 10. Tháng Mười, Tết Cơm Mới

File: `public/tranh/hoi/thang-muoi.png`

```text
Golden rice sheaves in a yard, a woman winnowing, a steaming pot of new rice.
```

### 11. Tháng Một, Đông Chí

File: `public/tranh/hoi/thang-mot.png`

```text
A snowless cold night in a northern village, people around a fire, a long dark sky full of stars.
```

### 12. Tháng Chạp, Giao Thừa

File: `public/tranh/hoi/thang-chap.png`

```text
Fireworks over a village communal house, peach blossom branch, a pot of bánh chưng boiling on a fire.
```

## 4 món ở chợ và cái quạt

PNG 1024 × 1024, **nền trong suốt**. Hiện ở cỡ 24 đến 126 pixel.

Thêm dòng này vào mỗi prompt của nhóm:

```text
1024x1024 PNG with a fully transparent background. One single object, centred, filling about 90% of the canvas. Must stay readable at 32 pixels: very simple shape, few details. No shadow.
```

### 1. Mâm cỗ

File: `public/tranh/giap-3/goi-co.png`

```text
A round brass feast tray seen slightly from above with a boiled chicken, sticky rice and bowls.
```

### 2. Gánh hoa

File: `public/tranh/giap-3/goi-hoa.png`

```text
A shoulder pole with two bamboo baskets overflowing with pink, yellow and white flowers.
```

### 3. Thiệp mời

File: `public/tranh/giap-3/goi-moi.png`

```text
A red folded invitation card with a gold tassel and a wax seal shaped like a peach blossom, no writing.
```

### 4. Tiễn khách

File: `public/tranh/giap-3/goi-tien.png`

```text
A small open wooden village gate with a cloth travel bundle on a stick leaning against it.
```

### 5. Quạt mo

File: `public/tranh/giap-3/quat.png`

```text
One areca-spathe hand fan (quạt mo), wide pale-brown leaf shape with a short handle wrapped in red cord.
```
