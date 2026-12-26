import test from 'node:test';
import assert from 'node:assert/strict';
import v from '../../veri/sorular.json' with { type: 'json' };
import { dogrula } from '../src/dogrula.js';
import * as S from '../src/sinav.js';
test('soru bankası geçerli', () => assert.deepEqual(dogrula(v), []));
test('bozuk banka reddedilir', () => {
  for (const b of [x => { x.sorular[0].sik.pop(); }, x => { x.sorular.length = 100; }, x => { x.sorular[1].id = x.sorular[0].id; }, x => { x.sorular[3].konu = 'yok'; }]) { const x = structuredClone(v); b(x); assert.ok(dogrula(x).length); }
});
test('deneme: 20 farklı soru, 10+10, doğru şık korunur, konular dengeli', () => {
  for (const m of v.meslekler) for (let i = 0; i < 200; i++) {
    const d = S.deneme(v.sorular, m); assert.equal(new Set(d.map(s => s.id)).size, 20); assert.equal(d.filter(s => s.grup === 'ortak').length, m.ortak ?? 10);
    assert.equal(new Set(d.filter(s => s.grup === m.id).map(s => s.konu)).size, Object.keys(m.konular).length);
    for (const s of d) assert.equal(s.sik[s.dogru], v.sorular.find(q => q.id === s.id).sik[0]);
  }
});
test('konu testi önce görülmemiş soruları verir', () => {
  const l = v.sorular.filter(s => s.grup === 'ortak' && s.konu === 'mevzuat'), c = Object.fromEntries(l.slice(0, 10).map(s => [s.id, 1]));
  assert.ok(S.konuTesti(v.sorular, 'ortak', 'mevzuat', c).every(s => !c[s.id]));
});
test('puan ve yanlış listesi', () => {
  const q = S.deneme(v.sorular, v.meslekler[1]), o = { sorular: q, cevap: q.map((s, i) => i < 12 ? s.dogru : null) };
  assert.deepEqual(S.puanla(o), { dogru: 12, toplam: 20, yuzde: 60 });
  const k = { cozulen: {}, yanlis: [] }; S.isle(k, q[0], false); S.isle(k, q[0], false); assert.deepEqual(k.yanlis, [q[0].id]); S.isle(k, q[0], true); assert.deepEqual(k.yanlis, []);
});
test('şık yeri tahmin ettirmez', () => {
  const n = [0, 0, 0, 0]; for (let i = 0; i < 9740; i++) n[S.hazirla(v.sorular[i % v.sorular.length]).dogru]++; assert.ok(n.every(x => x > 2200 && x < 2670), String(n));
});
test('art arda iki denemede soru tekrarı olmaz', () => {
  for (const m of v.meslekler) { const a = S.deneme(v.sorular, m).map(s => s.id), b = S.deneme(v.sorular, m, a).map(s => s.id); assert.equal(b.filter(x => a.includes(x)).length, 0, m.id); }
});
test('karışık test rastgeledir, yeni soruları öne alır, görülmüşleri sona bırakır', () => {
  const m = v.meslekler[0], x = structuredClone(v.sorular); x.slice(0, 6).forEach(s => { s.eklendi = '2030-01-01'; });
  const t = S.karisik(x, m, {}, '2029-12-25'); assert.equal(t.length, 10); assert.equal(new Set(t.map(s => s.id)).size, 10); assert.equal(t.filter(s => s.eklendi === '2030-01-01').length, 4);
  assert.notDeepEqual(S.karisik(x, m, {}, '2031-01-01').map(s => s.id), S.karisik(x, m, {}, '2031-01-01').map(s => s.id));
  const g = Object.fromEntries(x.filter(s => s.grup === 'ortak').map(s => [s.id, 1])); assert.ok(S.karisik(x, m, g, '2031-01-01').every(s => !g[s.id]));
  const y = v.meslekler.find(q => q.id === 'yangin'); assert.ok(S.karisik(x, y, {}, '2031-01-01').every(s => s.grup === 'yangin'));
});
