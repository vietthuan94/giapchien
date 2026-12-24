/**
 * Khuôn chung của lá con giáp và thẻ khách: một hình SVG 440 × 617, mọi phần đặt theo đơn vị của khuôn.
 * Lá con giáp in sẵn hai dấu cạnh tên: tròn là Nhị Hợp, tam giác là Tam Hợp.
 * To hay nhỏ thì cả khối co giãn cùng nhau, nên viền, ô góc và chữ không bao giờ lệch khỏi nhau.
 */
const RONG = 440;
const CAO = 617;
const BE = "#ceaf73";
const MUC = "#23140a";

/** Ô tranh, có hoặc không khoét góc trên trái. Phần khung bê vẽ đè lên tranh nên tranh không lòi ra ngoài được. */
const oTranh = (goc: boolean, day: number) =>
  `${goc ? "M112 22H402a16 16 0 0 1 16 16" : "M38 22H402a16 16 0 0 1 16 16"}V${day}H22V${goc ? "100H96a16 16 0 0 0 16-16Z" : "38a16 16 0 0 1 16-16Z"}`;

/** Tên dài thì chia hai dòng, chỗ ngắt làm hai dòng gần bằng nhau nhất. */
export function chiaTen(ten: string): string[] {
  if (ten.length <= 11) return [ten];
  const tu = ten.split(" ");
  let hay = [ten];
  let lech = Infinity;
  for (let i = 1; i < tu.length; i++) {
    const hai = [tu.slice(0, i).join(" "), tu.slice(i).join(" ")];
    const d = Math.abs(hai[0].length - hai[1].length);
    if (d < lech) [hay, lech] = [hai, d];
  }
  return hay;
}

const Cham = ({ n }: { n: number }) => {
  const cho = n === 4 ? [[44, 44], [74, 44], [44, 74], [74, 74]] : Array.from({ length: n }, (_, i) => [59 + (i - (n - 1) / 2) * 28, 59]);
  return <path fill={MUC} d={cho.map(([x, y]) => `M${x} ${y - 14}l12 14l-12 14l-12-14Z`).join("")} />;
};

export type HinhLa = { href: string; kieu: "kin" | "vua" | "tron" };

export function KhungLa({ nen, hinh, so, cham, ten, cong = 0, dau }: { nen: string; hinh?: HinhLa; so?: number; cham?: number; ten: string; cong?: number; dau?: string[] }) {
  const laGiap = so !== undefined;
  const day = laGiap ? 500 : 476;
  const o = oTranh(laGiap || !!cham, day);
  const dong = laGiap ? [] : chiaTen(ten);
  return (
    <svg className="khung-la" viewBox={`0 0 ${RONG} ${CAO}`} preserveAspectRatio="none" aria-hidden="true">
      {laGiap ? <image href={nen} x="20" y="20" width="400" height="482" preserveAspectRatio="xMidYMid slice" /> : <image href={nen} width={RONG} height={CAO} preserveAspectRatio="none" />}
      {hinh?.kieu === "kin" && <image href={hinh.href} width={RONG} height={CAO} preserveAspectRatio="xMidYMin slice" />}
      {hinh?.kieu === "vua" && <image href={hinh.href} {...(laGiap ? { x: 48, y: 48, width: 344, height: 430 } : { x: 57, y: 74, width: 326, height: 386 })} preserveAspectRatio="xMidYMid meet" />}
      {hinh?.kieu === "tron" && (
        <>
          <circle cx="220" cy="258" r="178" fill="#f0e2c0" stroke={MUC} strokeWidth="6" />
          <svg x="52" y="90" width="336" height="336" viewBox="0 0 100 100" className="tranh-tron"><image href={hinh.href} width="100" height="100" preserveAspectRatio="xMidYMid slice" /></svg>
        </>
      )}
      <path fill={BE} fillRule="evenodd" d={`M0 0H${RONG}V${CAO}H0Z${o}`} />
      <path fill="none" stroke={MUC} strokeWidth="6" strokeLinejoin="round" d={o} />
      {cham && <Cham n={cham} />}
      {laGiap ? (
        <g fill={MUC} textAnchor="middle" className="chu-la">
          <text x="59" y="84" fontSize="74">{so}</text>
          <text className="ten-con" x="220" y="580" fontSize="68">{ten}</text>
          {dau?.map((d, i) => <image key={d} href={d} x={i ? 330 : 26} y={i ? 512 : 514} width="86" height="86" preserveAspectRatio="xMidYMid meet" />)}
        </g>
      ) : (
        <>
          <path fill="#f0e2c0" stroke={MUC} strokeWidth="6" strokeLinejoin="round" d={`M22 ${day}H418V581a14 14 0 0 1-14 14H36a14 14 0 0 1-14-14Z`} />
          <g fill={MUC} textAnchor="middle" className="chu-la">
            {dong.length === 1 ? <text x="220" y="558" fontSize="62">{dong[0]}</text> : dong.map((d, i) => <text key={i} x="220" y={528 + i * 52} fontSize="50">{d}</text>)}
          </g>
        </>
      )}
      {cong > 0 && (
        <g className="chu-la" textAnchor="middle">
          <rect x={402 - 40 - `${cong}`.length * 30} y="428" width={40 + `${cong}`.length * 30} height="60" rx="14" fill="#c4161f" />
          <text x={402 - (40 + `${cong}`.length * 30) / 2} y="475" fontSize="50" fill="#fff">+{cong}</text>
        </g>
      )}
    </svg>
  );
}
