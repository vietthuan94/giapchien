# Prompt tạo tranh cho Giáp 4

File này viết cho ChatGPT (hoặc công cụ vẽ khác) có quyền đọc và ghi repo này. Cần **124 tranh**: 110 thẻ khách và 14 lá phép. 20 khách còn lại dùng tranh đã có ở `public/tranh/chuc-nang`, không vẽ lại.

Chưa có tranh thì game mượn hình khác, vẫn chơi được. Tranh nào lên đúng tên thì lần build sau game tự thay, nên có thể làm từng đợt nhỏ.

## Câu để dán cho ChatGPT

```text
Đọc file tranh/PROMPT-GIAP-4.md trong repo vietthuan94/giapchien rồi làm theo.
Xem các ảnh mẫu được liệt kê trong file để nắm phong cách.
Vẽ trước 3 tranh: Mỵ Nương, Múa Lân, Vua Hùng. Dừng lại cho tôi xem.
Khi tôi nói "được", vẽ tiếp theo thứ tự trong file, giữ đúng phong cách của 3 tranh đầu. Tranh nào đã có trong thư mục thì bỏ qua.
Lưu ảnh đúng tên và đúng thư mục, trên một nhánh mới tên giap-4-chatgpt. Cứ xong khoảng 20 tranh thì mở một pull request vào main.
Không sửa file nào khác.
```

## Ảnh mẫu, xem trước khi vẽ

- `public/tranh/chuc-nang/son-tinh.png`, `thuy-tinh.png`, `thach-sanh.png`, `co-tam.png`: tranh mới phải nhìn như cùng một bộ với các tranh này.
- `public/con/1.webp` đến `public/con/12.webp`: 12 con giáp, vẽ lại đúng nét này khi tranh có con vật.

## Yêu cầu kỹ thuật

- Đứng, tỷ lệ 2:3, vẽ ở 1024 × 1536 rồi lưu **WebP 768 × 1152, dưới 300 KB**. Có hơn 100 tranh nên file nhẹ là quan trọng.
- Tô kín nền, không trong suốt. Không chữ, số, khung hay viền, vì game tự ghép.
- Hình chính nằm trong khoảng 15% đến 70% chiều cao. Dải từ 71% trở xuống bị tên thẻ che. Góc trên trái, góc dưới phải và 5% sát mép cũng bị che.

## Prompt phong cách chung

Ghép đoạn này vào trước mọi prompt bên dưới:

```text
Portrait illustration for a Vietnamese folk card game, in the spirit of Đông Hồ woodcut prints, matching the reference images in public/tranh/chuc-nang. Bold even dark ink outlines (#2B1A12), flat colours with no gradients, simplified folk shapes, decorative swirls and leaf motifs on bodies and clothes. Palette: ink #2B1A12, brick red #A3161F, rust #97411B, ochre #C08A24, moss green #4F6B2E, teal #2F5A5A, cream #F0E2C0. One clear subject, large, centred in the upper two thirds, readable at thumbnail size. Plain single-colour background. Vietnamese clothing and objects, not Chinese or Japanese. No text, no letters, no numbers, no frame, no border, no watermark, no photorealism, no 3D, no soft shading.
```

## Khách hạng Thường

1. **Cụ Đồ** `public/tranh/giap-4/cu-do.webp`
   An old Vietnamese calligraphy teacher in black áo dài and khăn đóng, seated on a mat, brush raised over blank red paper. Background: deep teal #2F5A5A.
2. **Tò He** `public/tranh/giap-4/to-he.webp`
   A street artisan holding a rack of colourful tò he rice-dough figurines: rooster, pig, flower. Background: deep teal #2F5A5A.
3. **Chong Chóng** `public/tranh/giap-4/chong-chong.webp`
   A smiling child running with a big paper pinwheel, wind swirls around it. Background: deep teal #2F5A5A.
4. **Bập Bênh** `public/tranh/giap-4/bap-benh.webp`
   Two village children on a bamboo seesaw, one up and one down. Background: deep teal #2F5A5A.
5. **Kiềng Ba Chân** `public/tranh/giap-4/kieng-ba-chan.webp`
   A black iron three-legged cooking tripod over a fire, with a round pot on top. Background: deep teal #2F5A5A.
6. **Lên Mây** `public/tranh/giap-4/len-may.webp`
   Children in a line holding each other's shirts, playing "rồng rắn lên mây", the line curling up into a cloud like a snake. Background: deep teal #2F5A5A.
7. **Phường Bát Âm** `public/tranh/giap-4/bat-am.webp`
   Four village musicians with drum, two-string fiddle, oboe and moon lute, tightly grouped. Background: deep teal #2F5A5A.
8. **Đôi Đũa** `public/tranh/giap-4/doi-dua.webp`
   One pair of giant lacquered chopsticks crossed above a bowl of rice. Background: deep teal #2F5A5A.
9. **Đỉnh Đồng** `public/tranh/giap-4/dinh-dong.webp`
   A huge bronze urn of the Huế Nine Dynastic Urns style, two handles, three legs, embossed waves. Background: deep teal #2F5A5A.
10. **Thuyền Rồng** `public/tranh/giap-4/thuyen-rong.webp`
   A long dragon-headed boat with small rowers cutting through waves. Background: deep teal #2F5A5A.
11. **Chiếu Cói** `public/tranh/giap-4/chieu-coi.webp`
   A craftswoman weaving a red patterned sedge mat on a loom. Background: deep teal #2F5A5A.
12. **Thợ Gốm** `public/tranh/giap-4/tho-gom.webp`
   A potter at a wheel shaping a tall vase, brown clay swirls. Background: deep teal #2F5A5A.
13. **Lái Đò** `public/tranh/giap-4/lai-do.webp`
   A boatman in a conical hat standing and pushing a sampan with a pole, river waves. Background: deep teal #2F5A5A.
14. **Chuột Sa Chĩnh Gạo** `public/tranh/giap-4/chuot-vat.webp`
   A fat happy mouse sitting inside a big jar of rice, cheeks full. Background: deep teal #2F5A5A.
15. **Đầu Cơ Nghiệp** `public/tranh/giap-4/dau-co-nghiep.webp`
   A strong water buffalo pulling a plough, farmer behind it. Background: deep teal #2F5A5A.
16. **Lợn Âm Dương** `public/tranh/giap-4/lon-am-duong.webp`
   The Đông Hồ pig with yin-yang swirls, with three piglets. Background: deep teal #2F5A5A.
17. **Ngựa Sắt** `public/tranh/giap-4/ngua-sat.webp`
   An armoured iron horse breathing fire, rivets on its plates. Background: deep teal #2F5A5A.
18. **Chó Đá Canh Cổng** `public/tranh/giap-4/cho-da.webp`
   A stone guardian dog with a bell collar sitting at a village gate. Background: deep teal #2F5A5A.
19. **Gà Gọi Mặt Trời** `public/tranh/giap-4/ga-gay.webp`
   A rooster crowing on a thatched roof, huge red sun behind. Background: deep teal #2F5A5A.
20. **Xiển Bột** `public/tranh/giap-4/xien-bot.webp`
   A cheeky village jester pointing and laughing, turban askew, two fingers raised. Background: deep teal #2F5A5A.
21. **Thị Nở** `public/tranh/giap-4/thi-no.webp`
   A plain, kind-faced village woman carrying a steaming bowl of onion porridge. Background: deep teal #2F5A5A.
22. **Chí Phèo** `public/tranh/giap-4/chi-pheo.webp`
   A scruffy bare-chested village man with a jug of rice wine, swaggering, comic mood, no injury. Background: deep teal #2F5A5A.
23. **Phú Ông** `public/tranh/giap-4/phu-ong.webp`
   A rich fat landlord in brocade áo dài holding strings of bronze coins. Background: deep teal #2F5A5A.
24. **Bồ Lúa** `public/tranh/giap-4/bo-lua.webp`
   A tall woven bamboo granary overflowing with golden rice. Background: deep teal #2F5A5A.
25. **Gánh Hàng Rong** `public/tranh/giap-4/ganh-hang-rong.webp`
   A street seller walking with two baskets on a shoulder pole, fruit and cakes. Background: deep teal #2F5A5A.
26. **Mâm Ngũ Quả** `public/tranh/giap-4/mam-ngu-qua.webp`
   A Tết tray of five fruits: bananas, pomelo, persimmon, kumquat, dragon fruit. Background: deep teal #2F5A5A.
27. **Cây Nêu** `public/tranh/giap-4/cay-neu.webp`
   A tall Tết bamboo pole with red ribbons, a small lantern and clay chimes. Background: deep teal #2F5A5A.
28. **Cá Chép** `public/tranh/giap-4/ca-chep.webp`
   A golden-red carp leaping up a waterfall through a stone gate. Background: deep teal #2F5A5A.
29. **Ông Tơ** `public/tranh/giap-4/ong-to.webp`
   A white-bearded old man under the moon untangling a red silk thread. Background: deep teal #2F5A5A.
30. **Cờ Lau Tập Trận** `public/tranh/giap-4/co-lau.webp`
   A boy king riding a buffalo, waving a white reed plume flag, children cheering. Background: deep teal #2F5A5A.
31. **Bánh Chưng** `public/tranh/giap-4/banh-chung.webp`
   A square green bánh chưng tied with bamboo strings, one corner opened showing the filling. Background: deep teal #2F5A5A.
32. **Người Kể Chuyện** `public/tranh/giap-4/ke-chuyen.webp`
   An old storyteller with a paper fan sitting by an oil lamp, two children listening. Background: deep teal #2F5A5A.
33. **Tre Đằng Ngà** `public/tranh/giap-4/tre-dang-nga.webp`
   A clump of golden striped bamboo bending in the wind. Background: deep teal #2F5A5A.
34. **Thầy Cúng** `public/tranh/giap-4/thay-cung.webp`
   A village ritual master in red robe holding incense and a small bell. Background: deep teal #2F5A5A.
35. **Thằng Bờm** `public/tranh/giap-4/thang-bom.webp`
   A cheerful peasant boy holding a big areca-spathe fan and a ball of sticky rice. Background: deep teal #2F5A5A.
36. **Cám** `public/tranh/giap-4/cam.webp`
   A sulky young woman in a yellow áo tứ thân peeking from behind a basket of small fish. Background: deep teal #2F5A5A.
37. **Chè Trôi Nước** `public/tranh/giap-4/che-troi.webp`
   A bowl of white round sweet dumplings in ginger syrup, steam rising. Background: deep teal #2F5A5A.
38. **Kẹo Kéo** `public/tranh/giap-4/keo-keo.webp`
   A candy seller pulling a long rope of white taffy. Background: deep teal #2F5A5A.
39. **Heo Đất** `public/tranh/giap-4/heo-dat.webp`
   A red clay piggy bank with a coin dropping into the slot. Background: deep teal #2F5A5A.
40. **Sấm Trạng Trình** `public/tranh/giap-4/trang-trinh.webp`
   A sage scholar unrolling a long blank scroll, stars above him. Background: deep teal #2F5A5A.
41. **Bà Bán Nước** `public/tranh/giap-4/ba-ban-nuoc.webp`
   An old woman at a tiny tea stall with a clay teapot, glasses and peanut candy. Background: deep teal #2F5A5A.
42. **Lái Buôn** `public/tranh/giap-4/lai-buon.webp`
   A travelling merchant leading a loaded packhorse. Background: deep teal #2F5A5A.
43. **Cây Đa Đầu Làng** `public/tranh/giap-4/cay-da.webp`
   A giant banyan tree with hanging roots and a small village shrine at its foot. Background: deep teal #2F5A5A.
44. **Cô Lô Tô** `public/tranh/giap-4/lo-to.webp`
   A lively singer in a sparkling áo dài shaking a basket of blank wooden balls. Background: deep teal #2F5A5A.

## Khách hạng Quý

45. **Mỵ Nương** `public/tranh/giap-4/my-nuong.webp`
   Princess Mỵ Nương with a feathered headdress, mountains on one side, waves on the other. Background: deep plum purple #56386B.
46. **Đàn Thần** `public/tranh/giap-4/dan-than.webp`
   A magic Vietnamese lute (đàn) glowing, music swirls flying out of it. Background: deep plum purple #56386B.
47. **Bà Nguyệt** `public/tranh/giap-4/ba-nguyet.webp`
   A kind moon lady tying a red thread around two joined hands. Background: deep plum purple #56386B.
48. **Thầy Bói Xem Voi** `public/tranh/giap-4/thay-boi.webp`
   Five blindfolded fortune tellers touching different parts of one elephant. Background: deep plum purple #56386B.
49. **Chị Hằng** `public/tranh/giap-4/chi-hang.webp`
   The moon fairy in flowing white and blue robes with a jade rabbit, full moon behind. Background: deep plum purple #56386B.
50. **Múa Lân** `public/tranh/giap-4/mua-lan.webp`
   A Vietnamese lion dance head in red and gold, a drummer beside it. Background: deep plum purple #56386B.
51. **Trống Cơm** `public/tranh/giap-4/trong-com.webp`
   A musician playing a long two-headed rice drum hung from the neck. Background: deep plum purple #56386B.
52. **Đèn Kéo Quân** `public/tranh/giap-4/den-keo-quan.webp`
   A hexagonal paper lantern with silhouettes of soldiers and horses walking around it. Background: deep plum purple #56386B.
53. **Đàn Bầu** `public/tranh/giap-4/dan-bau.webp`
   A single-string đàn bầu being played, one long glowing string. Background: deep plum purple #56386B.
54. **Chùa Một Cột** `public/tranh/giap-4/chua-mot-cot.webp`
   The One Pillar Pagoda rising from a lotus pond. Background: deep plum purple #56386B.
55. **Cồng Chiêng** `public/tranh/giap-4/cong-chieng.webp`
   A row of bronze gongs hanging from a wooden beam, a mallet striking the biggest. Background: deep plum purple #56386B.
56. **Ô Ăn Quan** `public/tranh/giap-4/o-an-quan.webp`
   A child's hands dropping pebbles into an ô ăn quan board drawn on the ground. Background: deep plum purple #56386B.
57. **Diều Sáo** `public/tranh/giap-4/dieu-sao.webp`
   A big crescent flute kite with three bamboo flutes flying over rice fields. Background: deep plum purple #56386B.
58. **Tổ Tôm** `public/tranh/giap-4/to-tom.webp`
   Three old men sitting on a mat playing with narrow cards whose faces are blank. Background: deep plum purple #56386B.
59. **Bói Kiều** `public/tranh/giap-4/boi-kieu.webp`
   A young woman holding an old closed book to her heart, moon and willow behind. Background: deep plum purple #56386B.
60. **Thầy Số Tử Vi** `public/tranh/giap-4/thay-so.webp`
   An astrologer with round glasses studying a circular chart of twelve small animal heads. Background: deep plum purple #56386B.
61. **Tranh Đông Hồ** `public/tranh/giap-4/tranh-dong-ho.webp`
   A woodblock print artist lifting a fresh rooster print from the block. Background: deep plum purple #56386B.
62. **Cô Hàng Hoa** `public/tranh/giap-4/co-hang-hoa.webp`
   A flower seller with a bicycle full of lotus, peach blossom and daisies. Background: deep plum purple #56386B.
63. **Vườn Thượng Uyển** `public/tranh/giap-4/vuon-thuong-uyen.webp`
   A royal garden with pavilion, peonies, peach trees and butterflies. Background: deep plum purple #56386B.
64. **Thiên Lôi** `public/tranh/giap-4/thien-loi.webp`
   The Thunder God with a stone axe and drums, lightning around him. Background: deep plum purple #56386B.
65. **Rắn Lột Da** `public/tranh/giap-4/ran-lot-da.webp`
   A bright new snake sliding out of its pale old skin. Background: deep plum purple #56386B.
66. **Khỉ Bắt Chước** `public/tranh/giap-4/khi-bat-chuoc.webp`
   A monkey copying the pose of its own reflection in a mirror. Background: deep plum purple #56386B.
67. **Bịt Mắt Bắt Dê** `public/tranh/giap-4/bit-mat-bat-de.webp`
   A blindfolded player reaching out while a laughing goat hops away. Background: deep plum purple #56386B.
68. **Ông Bụt** `public/tranh/giap-4/but.webp`
   Ông Bụt, a gentle old man with long white beard and staff, stepping out of a glowing cloud. Background: deep plum purple #56386B.
69. **Thợ Nhuộm** `public/tranh/giap-4/tho-nhuom.webp`
   A dyer lifting indigo and red cloth from two vats. Background: deep plum purple #56386B.
70. **Cầu Khỉ** `public/tranh/giap-4/cau-khi.webp`
   A very thin bamboo monkey bridge over a canal, a person balancing on it. Background: deep plum purple #56386B.
71. **Mỵ Châu** `public/tranh/giap-4/my-chau.webp`
   Princess Mỵ Châu on horseback scattering white goose feathers behind her. Background: deep plum purple #56386B.
72. **Trọng Thủy** `public/tranh/giap-4/trong-thuy.webp`
   A young prince in armour hiding a crossbow trigger behind his back, uneasy look. Background: deep plum purple #56386B.
73. **Chử Đồng Tử** `public/tranh/giap-4/chu-dong-tu.webp`
   A poor young fisherman half hidden by sand behind reeds, holding a fishing spear, modest. Background: deep plum purple #56386B.
74. **Tiên Dung** `public/tranh/giap-4/tien-dung.webp`
   A princess in a royal boat under a parasol, silk curtains blowing, fully dressed. Background: deep plum purple #56386B.
75. **Ngưu Lang** `public/tranh/giap-4/nguu-lang.webp`
   A young herdsman playing the flute on a buffalo among stars. Background: deep plum purple #56386B.
76. **Chức Nữ** `public/tranh/giap-4/chuc-nu.webp`
   A weaving fairy at a loom, her cloth turning into the Milky Way. Background: deep plum purple #56386B.
77. **Đua Thuyền** `public/tranh/giap-4/dua-thuyen.webp`
   Two racing boats side by side, rowers straining, splashing water. Background: deep plum purple #56386B.
78. **Khổng Lồ Đúc Chuông** `public/tranh/giap-4/khong-lo.webp`
   A giant monk casting an enormous bronze bell, molten metal pouring. Background: deep plum purple #56386B.
79. **Trâu Vàng Hồ Tây** `public/tranh/giap-4/trau-vang.webp`
   A golden buffalo rising from West Lake, waves around its legs. Background: deep plum purple #56386B.
80. **Rùa Vàng** `public/tranh/giap-4/rua-vang.webp`
   The golden turtle Kim Quy above the water carrying a sheathed sword on its back. Background: deep plum purple #56386B.
81. **Trạng Nguyên** `public/tranh/giap-4/trang-nguyen.webp`
   A young first-rank scholar on horseback in red robe with winged hat and parasol. Background: deep plum purple #56386B.
82. **Tiều Phu** `public/tranh/giap-4/tieu-phu.webp`
   A woodcutter with an axe carrying a bundle of firewood in the forest. Background: deep plum purple #56386B.
83. **Thầy Lang** `public/tranh/giap-4/thay-lang.webp`
   A traditional doctor weighing herbs with a small hand scale, drawers of medicine behind. Background: deep plum purple #56386B.
84. **Hề Chèo** `public/tranh/giap-4/he-cheo.webp`
   A chèo clown with painted face, short jacket and folding fan, one leg up. Background: deep plum purple #56386B.
85. **Kéo Co** `public/tranh/giap-4/keo-co.webp`
   Three villagers pulling hard on a thick rope, seen from the side. Background: deep plum purple #56386B.
86. **Đánh Đu** `public/tranh/giap-4/danh-du.webp`
   A couple in festival dress standing on a tall bamboo swing, high in the air. Background: deep plum purple #56386B.
87. **Phở Gánh** `public/tranh/giap-4/pho-ganh.webp`
   A phở seller with a steaming pot on a shoulder pole at night. Background: deep plum purple #56386B.
88. **Rượu Cần** `public/tranh/giap-4/ruou-can.webp`
   A tall ceramic jar of rượu cần with many long curved bamboo straws. Background: deep plum purple #56386B.
89. **Múa Rối Nước** `public/tranh/giap-4/mua-roi-nuoc.webp`
   A water puppet Chú Tễu smiling above the water with a small dragon puppet. Background: deep plum purple #56386B.
90. **Bà Hàng Xén** `public/tranh/giap-4/ba-cho-vay.webp`
   A sharp-eyed haberdashery lady counting coins behind a tray of threads and combs. Background: deep plum purple #56386B.
91. **Cò Mồi** `public/tranh/giap-4/co-moi.webp`
   A smooth-talking market broker in a felt hat whispering and pointing sideways. Background: deep plum purple #56386B.
92. **Ông Đầu Rau** `public/tranh/giap-4/ho-tro.webp`
   A smiling kitchen spirit made of three clay hearth stones with a flame for hair. Background: deep plum purple #56386B.

## Khách hạng Hiếm

93. **Loan Phượng** `public/tranh/giap-4/loan-phuong.webp`
   Two phoenixes facing each other forming a circle with their tails. Background: dark brick red #7A1A1C.
94. **Nỏ Thần** `public/tranh/giap-4/no-than.webp`
   The magic crossbow of Cổ Loa firing three arrows at once, turtle-claw trigger. Background: dark brick red #7A1A1C.
95. **Tứ Trụ** `public/tranh/giap-4/tu-tru.webp`
   Four massive carved wooden temple pillars holding up a curved roof. Background: dark brick red #7A1A1C.
96. **Rồng Thời Lý** `public/tranh/giap-4/rong-thoi-ly.webp`
   A slender Lý dynasty dragon with many smooth sine curves and a flame crest. Background: dark brick red #7A1A1C.
97. **Ngũ Hổ** `public/tranh/giap-4/ngu-ho.webp`
   Five tigers in yellow, red, black, white and green, in the Hàng Trống "Ngũ Hổ" arrangement. Background: dark brick red #7A1A1C.
98. **Ông Ba Mươi** `public/tranh/giap-4/ong-ba-muoi.webp`
   A majestic tiger on a rock under the moon, glowing eyes. Background: dark brick red #7A1A1C.
99. **Con Mèo Trèo Cây Cau** `public/tranh/giap-4/meo-treo-cau.webp`
   A cat climbing an areca palm trunk, looking up at the nuts. Background: dark brick red #7A1A1C.
100. **Gươm Thuận Thiên** `public/tranh/giap-4/le-loi.webp`
   A hero in armour raising the sword Thuận Thiên, light rays, lake waves below. Background: dark brick red #7A1A1C.
101. **Lạc Long Quân** `public/tranh/giap-4/lac-long-quan.webp`
   Lạc Long Quân, dragon lord with scaled armour, sea waves and dragon behind him. Background: dark brick red #7A1A1C.
102. **Âu Cơ** `public/tranh/giap-4/au-co.webp`
   Âu Cơ, mountain fairy with crane feathers, holding a glowing sack of a hundred eggs. Background: dark brick red #7A1A1C.
103. **Vinh Quy Bái Tổ** `public/tranh/giap-4/vinh-quy.webp`
   A triumphant homecoming procession: scholar on horse, parasol, flags without writing. Background: dark brick red #7A1A1C.
104. **Khuôn Gỗ Đông Hồ** `public/tranh/giap-4/khuon-go.webp`
   A carved pear-wood printing block next to its identical printed pig picture. Background: dark brick red #7A1A1C.
105. **Cá Chép Hóa Rồng** `public/tranh/giap-4/ca-hoa-rong.webp`
   A carp half transformed into a golden dragon bursting through the clouds. Background: dark brick red #7A1A1C.

## Khách hạng Thần

106. **Vua Hùng** `public/tranh/giap-4/hung-vuong.webp`
   King Hùng on a throne with a feather crown and bronze drum behind him. Background: near-black ink #221A18 with a thin golden halo behind the subject.
107. **Bà Chúa Liễu Hạnh** `public/tranh/giap-4/lieu-hanh.webp`
   Mother Goddess Liễu Hạnh in red robes and golden headdress, fan in hand, clouds. Background: near-black ink #221A18 with a thin golden halo behind the subject.
108. **Thần Trụ Trời** `public/tranh/giap-4/tru-troi.webp`
   A colossal giant lifting the sky with both hands, building a pillar of rocks. Background: near-black ink #221A18 with a thin golden halo behind the subject.
109. **Ông Trời** `public/tranh/giap-4/ong-troi.webp`
   The Jade Emperor of Vietnamese folklore smiling down from clouds, sun disc behind. Background: near-black ink #221A18 with a thin golden halo behind the subject.
110. **Nữ Thần Lúa** `public/tranh/giap-4/than-lua.webp`
   The rice goddess in golden robes, rice stalks growing from her open hands. Background: near-black ink #221A18 with a thin golden halo behind the subject.

## Lá phép

111. **Nhuộm Đỏ** `public/tranh/giap-4/nhuom-hoa.webp`
   A hand pouring red dye, a flame shape forming in the splash. Background: olive green #5F7A2A.
112. **Nhuộm Vàng** `public/tranh/giap-4/nhuom-kim.webp`
   A hand pouring golden dye, a round coin shape forming in the splash. Background: olive green #5F7A2A.
113. **Nhuộm Nâu** `public/tranh/giap-4/nhuom-tho.webp`
   A hand pouring brown dye, a mountain shape forming in the splash. Background: olive green #5F7A2A.
114. **Nhuộm Chàm** `public/tranh/giap-4/nhuom-thuy.webp`
   A hand pouring indigo dye, a wave shape forming in the splash. Background: olive green #5F7A2A.
115. **Nhuộm Xanh** `public/tranh/giap-4/nhuom-moc.webp`
   A hand pouring green dye, a leaf shape forming in the splash. Background: olive green #5F7A2A.
116. **Đầu Thai** `public/tranh/giap-4/dau-thai.webp`
   A mouse and a buffalo chasing each other in a glowing circle of rebirth. Background: olive green #5F7A2A.
117. **Phân Thân** `public/tranh/giap-4/phan-than.webp`
   One cat splitting into two identical cats, smoke swirl between them. Background: olive green #5F7A2A.
118. **Hóa Vàng Mã** `public/tranh/giap-4/hoa-vang.webp`
   Paper votive offerings burning in a clay basin, ashes flying up. Background: olive green #5F7A2A.
119. **Gọi Bầy** `public/tranh/giap-4/dong-loai.webp`
   A shepherd's horn being blown, three identical goats running toward it. Background: olive green #5F7A2A.
120. **Thần Tài Gõ Cửa** `public/tranh/giap-4/than-tai.webp`
   The chubby God of Wealth knocking on a wooden door with a gold ingot. Background: olive green #5F7A2A.
121. **Thiếp Mời** `public/tranh/giap-4/moi-khach.webp`
   A red invitation envelope tied with a ribbon, betel leaves and areca nut beside it. Background: olive green #5F7A2A.
122. **Tráng Men** `public/tranh/giap-4/trang-men.webp`
   A brush laying shiny glaze over a small ceramic tiger. Background: olive green #5F7A2A.
123. **Khai Sáng** `public/tranh/giap-4/khai-sang.webp`
   An open blank book with a sun rising out of its pages. Background: olive green #5F7A2A.
124. **Xin Lộc Đầu Năm** `public/tranh/giap-4/xin-loc.webp`
   Hands picking a budding branch hung with red envelopes at a temple gate. Background: olive green #5F7A2A.
