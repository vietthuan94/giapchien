import Link from "next/link";
import { anh } from "./kho-tranh.ts";

const BO = [
  { so: 1, duong: "/choi", ten: "Giáp 1", mota: "Ghép bộ Nhị Hợp, Tam Hợp, Tứ Hành Xung và gom lá cùng hành.", con: 9, nen: "hoa" },
  { so: 2, duong: "/choi/giap-2", ten: "Giáp 2", mota: "Rước đoàn con giáp nối nhau theo vòng ngũ hành. Dễ học hơn.", con: 5, nen: "moc" },
  { so: 3, duong: "/choi/giap-3", ten: "Giáp 3", mota: "Lật bài gọi đủ 12 con về hội. Dừng đúng lúc thì ăn điểm, tham quá thì tan.", con: 1, nen: "kim" },
  { so: 4, duong: "/choi/giap-4", ten: "Giáp 4", mota: "Sâu nhất: 130 khách, 20 tích xưa, 8 bộ bài. Mỗi ván một lối chơi khác.", con: 3, nen: "thuy" },
];

/** Các bộ chơi ở màn mở đầu. Bấm vào bộ khác thì sang trang của bộ đó. */
export function ChonBo({ dang }: { dang: 1 | 2 | 3 | 4 }) {
  return (
    <nav className="chon-bo" aria-label="Chọn bộ">
      {BO.map((b) => (
        <Link key={b.so} href={b.duong} replace aria-current={b.so === dang ? "page" : undefined}>
          <span className="bo-hinh" style={{ backgroundImage: `url("${anh(`khung/nen/${b.nen}.webp`)}")` }}><img src={anh(`con/${b.con}.webp`)} alt="" /></span>
          <span><b>{b.ten}</b><span className="mo-ta-bo-choi">{b.mota}</span></span>
        </Link>
      ))}
    </nav>
  );
}
