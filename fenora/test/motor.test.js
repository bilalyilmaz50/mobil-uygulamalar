import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { adim, kur, mantikla, cozumler, cozumMu, cakisan } from '../src/motor.js';
const v = JSON.parse(readFileSync(new URL('../src/bolumler.json', import.meta.url)));
test('her bölüm: bağlı bölgeler, tek çözüm, tahminsiz çözüm', () => {
  const hepsi = [v.egitim, ...v.yol, ...v.gunluk]; assert.equal(new Set(hepsi).size, hepsi.length);
  for (const s of hepsi) {
    const b = [...s].map(Number), p = kur(b), l = cozumler(p.n, b, 3), m = mantikla(p);
    assert.equal(p.n % 1, 0); assert.equal(new Set(b).size, p.n); assert.equal(l.length, 1, s); assert.deepEqual(m.cozum, l[0]); assert.ok(cozumMu(p, new Set(l[0])));
    for (let g = 0; g < p.n; g++) { const h = b.flatMap((x, c) => x === g ? [c] : []), z = new Set([h[0]]), q = [h[0]]; while (q.length) { const c = q.pop(); for (const d of h) if (!z.has(d) && ((Math.abs(c - d) === 1 && Math.floor(c / p.n) === Math.floor(d / p.n)) || Math.abs(c - d) === p.n)) { z.add(d); q.push(d); } } assert.equal(z.size, h.length); }
  }
});
test('yanlış yerleşim kazandırmaz, çakışma bulunur', () => { const p = kur([...v.yol[0]].map(Number)); assert.ok(!cozumMu(p, new Set([0, 6]))); assert.equal(cakisan(p, new Set([0, 6])).size, 2); });
test('eğitim adımları tahtanın çözümüyle uyumlu', async () => {
  const { ADIMLAR } = await import('../src/egitim.js'); const { DIL } = await import('../src/dil.js'); const p = kur([...v.egitim].map(Number)), coz = mantikla(p).cozum;
  for (const a of ADIMLAR) { if (a.fener !== undefined) assert.ok(coz.includes(a.fener)); if (a.carpi) a.carpi.forEach(c => assert.ok(!coz.includes(c))); for (const d of Object.values(DIL)) assert.ok(d.egt[a.ad], a.ad); }
  assert.deepEqual(Object.keys(DIL.tr).sort(), Object.keys(DIL.en).sort());
  const f = new Set(), kapali = () => new Set([...f].flatMap(c => p.gor[c])); // anlatılan gerekçeler doğru mu?
  assert.equal(p.birim.find(u => u.t === 'bolge' && u.h.includes(12)).h.length, 1); f.add(12);
  for (const c of [9, 23]) { assert.deepEqual(p.birim.find(u => u.t === 'bolge' && u.h.includes(c)).h.filter(x => !kapali().has(x)), [c]); f.add(c); }
  assert.ok(adim(p, f, kapali()).koy !== undefined);
});
