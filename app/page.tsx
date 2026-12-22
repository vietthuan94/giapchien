import Link from "next/link";
import XoeBai from "./xoe-bai";

export default function TrangChu() {
  return (
    <main>
      <VanGo />
      <header>
        <h1>Giáp</h1>
        <p>Game thẻ bài mười hai con giáp cho một người chơi, chơi ngay trên trình duyệt.</p>
        <Link className="vao-choi" href="/choi">Chơi ngay</Link>
      </header>
      <XoeBai />
      <footer>
        <p>Làm lại từ boardgame Giáp Chiến</p>
      </footer>
    </main>
  );
}

/** Vân đồng tâm, lấy ý từ mặt sau lá bài. */
function VanGo() {
  const vong = Array.from({ length: 13 }, (_, i) => 60 + i * 46);
  return (
    <svg className="van" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {[
        [130, 160, 0.72],
        [1490, 330, 0.8],
      ].map(([x, y, det]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(-14) scale(1 ${det})`}>
          {vong.map((r) => (
            <path
              key={r}
              d={`M${-r} 0C${-r} ${-r * 0.62} ${-r * 0.5} ${-r * 1.02} 0 ${-r * 0.94}S${r * 1.06} ${-r * 0.5} ${r} 0S${r * 0.48} ${r * 1.05} 0 ${r}S${-r} ${r * 0.52} ${-r} 0Z`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
