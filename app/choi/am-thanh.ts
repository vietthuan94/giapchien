/** Tiếng gảy đàn ngắn bằng WebAudio, không cần file âm thanh. */
let ctx: AudioContext | undefined;
let bat = true;
export const datAmThanh = (b: boolean) => void (bat = b);

const NGU_CUNG = [0, 2, 5, 7, 9]; // hò xự xang xê cống

function gay(tan: number, dai = 0.35, to = 0.12, sau = 0) {
  if (!bat) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime + sau;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(tan * 1.02, t);
    o.frequency.exponentialRampToValueAtTime(tan, t + 0.05);
    g.gain.setValueAtTime(to, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dai);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dai);
  } catch {
    // Trình duyệt chặn âm thanh thì chơi không tiếng.
  }
}
export const not = (bac: number, sau = 0, dai?: number) =>
  gay(262 * 2 ** ((NGU_CUNG[bac % 5] + 12 * Math.floor(bac / 5)) / 12), dai, undefined, sau);
/** Tiếng trống hội. `gap` càng lớn thì trống càng đanh. */
export function trong(gap = 0, sau = 0, to = 0.3) {
  if (!bat) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime + sau;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150 + gap * 9, t);
    o.frequency.exponentialRampToValueAtTime(52 + gap * 3, t + 0.13);
    g.gain.setValueAtTime(to, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.3);
  } catch {
    // Trình duyệt chặn âm thanh thì chơi không tiếng.
  }
}
export const keuChon = () => gay(420, 0.08, 0.06);
export const keuTien = () => [6, 8].forEach((b, i) => not(b, i * 0.07, 0.2));
export const keuThang = () => [0, 2, 4, 5, 7, 9, 10].forEach((b, i) => not(b, i * 0.09, 0.6));
export const keuThua = () => [5, 3, 2, 0].forEach((b, i) => gay(131 * 2 ** (NGU_CUNG[b % 5] / 12), 0.7, 0.12, i * 0.2));
