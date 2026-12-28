import test from 'node:test';
import assert from 'node:assert/strict';
import v from '../../veri/epa.json' with { type: 'json' };
import { dogrula } from '../src/dogrula.js';
import * as S from '../src/sinav.js';
import { gecerli } from '../src/uyelik.js';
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
test('geçme sınırı: 25 soruda 18; Universal sınavda her bölüm ayrı', () => {
  const l = S.deneme(v.sorular, v.testler[0]), p = n => S.puanla({ sorular: l, cevap: l.map((s, i) => i < n ? s.dogru : null) });
  assert.equal(p(18).bolum.core.gerek, 18); assert.ok(p(18).gecti); assert.ok(!p(17).gecti);
  const u = v.testler.flatMap(t => S.deneme(v.sorular, t)), bos = u.findIndex(s => s.grup === 'type3');
  assert.equal(u.length, 100); const r = S.puanla({ sorular: u, cevap: u.map((s, i) => i >= bos && i < bos + 8 ? null : s.dogru) }); assert.equal(r.yuzde, 92); assert.ok(!r.gecti);
});
test('basınç tablosu bilinen değerleri verir', () => {
  const b = (ad, f, a) => S.basinc(v.pt, v.pt.gaz.find(g => g.ad === ad), f, a), yakin = (x, y, n = 2) => assert.ok(Math.abs(x - y) <= n, `${x} ${y}`);
  yakin(b('R-22', 75), 132); yakin(b('R-134a', 70), 71); yakin(b('R-410A', 100), 317, 3); yakin(b('R-454B', 40), 112); yakin(b('R-454B', 40, 'd'), 107); yakin(b('R-22', 77), 136.7, 1);
  assert.equal(S.psigYaz(-14.696), '29.9 in. Hg vacuum'); assert.match(S.psigYaz(b('R-123', 40)), /^18\.\d in\. Hg vacuum$/);
});
test('üyelik: yalnız tamamlanmış satın alma geçerli', () => {
  assert.ok(gecerli([{ productIdentifier: 'pro_monthly', purchaseState: '1' }])); assert.ok(!gecerli([{ productIdentifier: 'pro_monthly', purchaseState: '2' }])); assert.ok(!gecerli([{ productIdentifier: 'baska', purchaseState: '1' }])); assert.ok(!gecerli([]));
});
test('çalışma sırası: yeni, görülmemiş, yanlış, bilinen', () => {
  const x = structuredClone(v.sorular.filter(s => s.grup === 'type1')); x.forEach(s => { delete s.eklendi; }); x.slice(0, 4).forEach(s => { s.eklendi = '2030-01-01'; });
  const d = Object.fromEntries(x.slice(4).map((s, i) => [s.id, i % 2])), t = S.calis(x, d, '2029-12-25');
  assert.equal(t.length, 10); assert.equal(t.filter(s => s.eklendi).length, 4); assert.ok(t.filter(s => !s.eklendi).every(s => d[s.id] === 0));
});
test('şık yeri tahmin ettirmez', () => { const n = [0, 0, 0, 0]; for (let i = 0; i < 10000; i++) n[S.hazirla(v.sorular[i % v.sorular.length]).dogru]++; assert.ok(n.every(x => x > 2300 && x < 2700), String(n)); });
