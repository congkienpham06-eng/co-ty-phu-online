/* Tìm 8 màu quân cờ: tối đa hoá khoảng cách OKLab của CẶP GẦN NHẤT,
   đồng thời giữ tương phản >= 3:1 trên nền trắng và chroma đủ để không xám. */
const srgb = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function oklab(hex) {
  const n = hex.replace("#", "");
  const r = srgb(parseInt(n.slice(0, 2), 16) / 255);
  const g = srgb(parseInt(n.slice(2, 4), 16) / 255);
  const b = srgb(parseInt(n.slice(4, 6), 16) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}
const dE = (a, b) => {
  const x = oklab(a), y = oklab(b);
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) * 100;
};
const lum = hex => {
  const n = hex.replace("#", "");
  const c = [0, 2, 4].map(i => srgb(parseInt(n.slice(i, i + 2), 16) / 255));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrastWhite = hex => (1.05) / (lum(hex) + 0.05);
const chroma = hex => { const [, a, b] = oklab(hex); return Math.hypot(a, b); };

// mo phong mu mau (Brettel/Vienot don gian hoa, dung de do khoang cach)
function cvd(hex, kind) {
  const n = hex.replace("#", "");
  let [r, g, b] = [0, 2, 4].map(i => srgb(parseInt(n.slice(i, i + 2), 16) / 255));
  let L = 17.8824 * r + 43.5161 * g + 4.11935 * b;
  let M = 3.45565 * r + 27.1554 * g + 3.86714 * b;
  let S = 0.0299566 * r + 0.184309 * g + 1.46709 * b;
  if (kind === "protan") L = 2.02344 * M - 2.52581 * S;
  if (kind === "deutan") M = 0.494207 * L + 1.24827 * S;
  if (kind === "tritan") S = -0.395913 * L + 0.801109 * M;
  const rr = 0.080944 * L - 0.130504 * M + 0.116721 * S;
  const gg = -0.0102485 * L + 0.0540194 * M - 0.113615 * S;
  const bb = -0.000365294 * L - 0.00412163 * M + 0.693513 * S;
  const to = v => {
    v = Math.max(0, Math.min(1, v));
    const s = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(s * 255).toString(16).padStart(2, "0");
  };
  return "#" + to(rr) + to(gg) + to(bb);
}

// luoi ung vien: quay quanh banh xe mau, nhieu do sang / do dam
const cand = [];
for (let h = 0; h < 360; h += 6)
  for (const L of [38, 46, 54, 62, 70])
    for (const C of [45, 60, 75, 90]) {
      // HSL xap xi de sinh hex hop le
      const s = C, l = L;
      const a = s / 100 * Math.min(l, 100 - l) / 100;
      const f = k => {
        const kk = (k + h / 30) % 12;
        const v = l / 100 - a * Math.max(-1, Math.min(kk - 3, Math.min(9 - kk, 1)));
        return Math.round(255 * v).toString(16).padStart(2, "0");
      };
      const hex = "#" + f(0) + f(8) + f(4);
      if (contrastWhite(hex) >= 3.0 && chroma(hex) >= 0.095) cand.push(hex);
    }

function minPair(set, mapFn) {
  let m = Infinity;
  for (let i = 0; i < set.length; i++)
    for (let j = i + 1; j < set.length; j++)
      m = Math.min(m, dE(mapFn(set[i]), mapFn(set[j])));
  return m;
}
// tham lam: moi buoc chon mau lam cap gan nhat xa nhat
function greedy(seed) {
  const set = [seed];
  while (set.length < 8) {
    let best = null, bestScore = -1;
    for (const c of cand) {
      if (set.includes(c)) continue;
      const t = [...set, c];
      const s = minPair(t, x => x);
      if (s > bestScore) { bestScore = s; best = c; }
    }
    set.push(best);
  }
  return set;
}
let win = null, winScore = -1;
for (const seed of cand.filter((_, i) => i % 37 === 0)) {
  const s = greedy(seed), sc = minPair(s, x => x);
  if (sc > winScore) { winScore = sc; win = s; }
}
console.log("Bộ 8 màu tối ưu:", win.join(","));
console.log("  cặp gần nhất, mắt thường : ΔE " + minPair(win, x => x).toFixed(1) + "  (ngưỡng tốt 15)");
for (const k of ["protan", "deutan", "tritan"])
  console.log("  cặp gần nhất, " + k.padEnd(7) + ": ΔE " + minPair(win, x => cvd(x, k)).toFixed(1) + "  (ngưỡng tốt 8)");
console.log("  tương phản nền trắng     : " + win.map(c => contrastWhite(c).toFixed(1)).join(" / "));
