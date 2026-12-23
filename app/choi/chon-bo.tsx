import type { MouseEvent } from "react";
import { anh } from "./kho-tranh.ts";

const BO = [
  { so: 1, duong: "/choi", ten: "Giáp 1", mota: "Ghép bộ Nhị Hợp, Tam Hợp, Tứ Hành Xung và gom lá cùng hành.", con: 9, nen: "hoa" },
  { so: 2, duong: "/choi/giap-2", ten: "Giáp 2", mota: "Rước đoàn con giáp nối nhau theo vòng ngũ hành. Dễ học hơn.", con: 5, nen: "moc" },
  { so: 3, duong: "/choi/giap-3", ten: "Giáp 3", mota: "Gọi 7 con vào ghế, đủ hàng dọc, xéo, ngang thì nhân điểm.", con: 1, nen: "kim" },
  { so: 4, duong: "/choi/giap-4", ten: "Giáp 4", mota: "Sâu nhất: 130 khách, 20 tích xưa, 8 bộ bài. Mỗi ván một lối chơi khác.", con: 3, nen: "thuy" },
  { so: 5, duong: "/choi/giap-5", ten: "Giáp 5", mota: "Tự chọn ghế, xếp kín hàng đúng kiểu mới ăn điểm.", con: 7, nen: "tho" },
  { so: 6, duong: "/choi/giap-6", ten: "Giáp 6", mota: "Con giáp qua sông đúng thứ tự Tí, Sửu, Dần. Đoàn càng dài càng lắm điểm.", con: 2, nen: "hoa" },
];

// Tải lại hẳn trang khi đổi bộ. Dùng <Link> thì CSS của bộ vừa rời vẫn còn trong trang
// và đè lên bộ mới, vì các bộ có tên lớp trùng nhau.
function doiBo(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  location.replace(e.currentTarget.href);
}

/** Các bộ chơi ở màn mở đầu. Bấm vào bộ khác thì sang trang của bộ đó. */
export function ChonBo({ dang }: { dang: 1 | 2 | 3 | 4 | 5 | 6 }) {
  return (
    <nav className="chon-bo" aria-label="Chọn bộ">
      {BO.map((b) => (
        <a key={b.so} href={b.duong} onClick={doiBo} aria-current={b.so === dang ? "page" : undefined}>
          <span className="bo-hinh" style={{ backgroundImage: `url("${anh(`khung/nen/${b.nen}.webp`)}")` }}><img src={anh(`con/${b.con}.webp`)} alt="" /></span>
          <span><b>{b.ten}</b><span className="mo-ta-bo-choi">{b.mota}</span></span>
        </a>
      ))}
    </nav>
  );
}
