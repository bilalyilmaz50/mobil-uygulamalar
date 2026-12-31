import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { kur, mantikla, cozumler, cozumMu, cakisan } from '../src/motor.js';
const v = JSON.parse(readFileSync(new URL('../src/bolumler.json', import.meta.url)));
test('her bölüm: bağlı bölgeler, tek çözüm, tahminsiz çözüm', () => {
  const hepsi = [...v.yol, ...v.gunluk]; assert.equal(new Set(hepsi).size, hepsi.length);
  for (const s of hepsi) {
    const b = [...s].map(Number), p = kur(b), l = cozumler(p.n, b, 3), m = mantikla(p);
    assert.equal(p.n % 1, 0); assert.equal(new Set(b).size, p.n); assert.equal(l.length, 1, s); assert.deepEqual(m.cozum, l[0]); assert.ok(cozumMu(p, new Set(l[0])));
    for (let g = 0; g < p.n; g++) { const h = b.flatMap((x, c) => x === g ? [c] : []), z = new Set([h[0]]), q = [h[0]]; while (q.length) { const c = q.pop(); for (const d of h) if (!z.has(d) && ((Math.abs(c - d) === 1 && Math.floor(c / p.n) === Math.floor(d / p.n)) || Math.abs(c - d) === p.n)) { z.add(d); q.push(d); } } assert.equal(z.size, h.length); }
  }
});
test('yanlış yerleşim kazandırmaz, çakışma bulunur', () => { const p = kur([...v.yol[0]].map(Number)); assert.ok(!cozumMu(p, new Set([0, 6]))); assert.equal(cakisan(p, new Set([0, 6])).size, 2); });
