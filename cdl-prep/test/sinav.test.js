import test from 'node:test';
import assert from 'node:assert/strict';
import v from '../../veri/cdl.json' with { type: 'json' };
import { dogrula } from '../src/dogrula.js';
import * as S from '../src/sinav.js';
test('soru bankası geçerli', () => assert.deepEqual(dogrula(v), []));
test('bozuk banka reddedilir', () => {
  for (const b of [x => { x.sorular[0].sik.pop(); }, x => { x.sorular.length = 100; }, x => { x.sorular[1].id = x.sorular[0].id; }, x => { x.sorular[3].konu = 'yok'; }, x => { delete x.sayilar; }, x => { x.testler.pop(); }]) { const x = structuredClone(v); b(x); assert.ok(dogrula(x).length); }
});
test('sınav: doğru sayıda farklı soru, bütün konular, doğru şık korunur', () => {
  for (const t of v.testler) for (let i = 0; i < 100; i++) {
    const d = S.deneme(v.sorular, t); assert.equal(new Set(d.map(s => s.id)).size, t.soru); assert.ok(d.every(s => s.grup === t.id));
    assert.equal(new Set(d.map(s => s.konu)).size, Object.keys(t.konular).length);
    for (const s of d) assert.equal(s.sik[s.dogru], v.sorular.find(q => q.id === s.id).sik[0]);
  }
});
test('geçme sınırı %80: 50 soruda 40', () => {
  const l = S.deneme(v.sorular, v.testler[0]), p = n => S.puanla({ sorular: l, cevap: l.map((s, i) => i < n ? s.dogru : null) });
  assert.equal(p(40).gerek, 40); assert.equal(p(40).yuzde, 80); assert.equal(p(39).yuzde, 78);
});
test('çalışma sırası: yeni, görülmemiş, yanlış, bilinen', () => {
  const x = structuredClone(v.sorular.filter(s => s.grup === 'air')); x.forEach(s => { delete s.eklendi; }); x.slice(0, 4).forEach(s => { s.eklendi = '2030-01-01'; });
  const d = Object.fromEntries(x.slice(4).map((s, i) => [s.id, i % 2])), t = S.calis(x, d, '2029-12-25');
  assert.equal(t.length, 10); assert.equal(t.filter(s => s.eklendi).length, 4); assert.ok(t.filter(s => !s.eklendi).every(s => d[s.id] === 0));
});
test('şık yeri tahmin ettirmez', () => { const n = [0, 0, 0, 0]; for (let i = 0; i < 10000; i++) n[S.hazirla(v.sorular[i % v.sorular.length]).dogru]++; assert.ok(n.every(x => x > 2300 && x < 2700), String(n)); });
