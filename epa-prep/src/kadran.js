// Manifold göstergesi: 240 derecelik kadran, ibre ve isteğe bağlı geçme eşiği.
const A = -120, B = 120, nok = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(100 + r * Math.cos(t)).toFixed(1)} ${(96 + r * Math.sin(t)).toFixed(1)}`; };
const yay = (r, a, b) => `M${nok(r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${nok(r, b)}`;
export function kadran({ deger, max, adim, ara, esik, buyuk, alt, ozel = 0 }) {
  const aci = v => A + (B - A) * Math.min(1, v / max); let c = '';
  for (let i = 0; i <= max / adim * ara; i++) { const v = i * adim / ara, ana = i % ara === 0, a = aci(v); c += `<path d="M${nok(80, a)}L${nok(ana ? 69 : 75, a)}" class="${ana ? 'cn' : 'ci'}"/>`; if (ana) { const [x, y] = nok(58, a).split(' '); c += `<text x="${x}" y="${+y + 4}">${v}</text>`; } }
  const ib = ozel ? A + ozel * 22 : aci(deger); // vakum: sıfırın solu
  return `<svg class="kadran" viewBox="4 0 192 192" role="img" aria-label="${buyuk} ${alt}"><circle cx="100" cy="96" r="92" class="kas"/><circle cx="100" cy="96" r="86" class="yuz"/>${esik ? `<path d="${yay(83, aci(esik), B)}" class="esik"/>` : ''}${ozel ? `<path d="${yay(83, A - 22, A)}" class="vak"/>` : ''}${c}<path d="M${nok(50, ib)}L${nok(14, ib - 150)}L${nok(14, ib + 150)}Z" class="ibre"/><circle cx="100" cy="96" r="8" class="gobek"/><text x="100" y="140" class="buyuk">${buyuk}</text><text x="100" y="155" class="alty">${alt}</text></svg>`;
}
