import test from 'node:test';
import assert from 'node:assert/strict';
import * as h from '../src/hesap.js';
import sabit from './sabit-veri.json' with { type: 'json' };
h.veriKur(sabit); // testler canlı veriden bağımsızdır; bu dosya güncellenmez
const yakin = (a, b, t = .02) => assert.ok(Math.abs(a - b) <= t, `${a} != ${b}`);

test('asgari ücret 2026 her ay net 28.075,50', () => {
  for (const a of h.bordro(Array(12).fill(33030), 2026)) { yakin(a.net, 28075.5); assert.equal(a.vergi, 0); assert.equal(a.damga, 0); }
});
test('asgari ücret 2027 net 36.521,10; işveren maliyeti 53.170,43', () => {
  const a = h.bordro(Array(12).fill(42966), 2027)[11];
  yakin(a.net, 36521.1); yakin(a.isveren, 53170.43);
});
test('50.000 brüt Ocak 2026 elle hesap', () => {
  const a = h.bordro(Array(12).fill(50000), 2026)[0];
  yakin(a.vergi, 42500 * .15 - 28075.5 * .15); yakin(a.damga, 16970 * .00759); yakin(a.net, 50000 - 7500 - 2163.68 - 128.80);
});
test('vergi tarifesi birikimli tutarlar (332 no.lu tebliğ)', () => {
  const d = [[190000, .15], [400000, .20], [1500000, .27], [5300000, .35], [Infinity, .40]];
  yakin(h.kumulatifVergi(400000, d), 70500); yakin(h.kumulatifVergi(1500000, d), 367500); yakin(h.kumulatifVergi(5300000, d), 1697500);
});
test('SGK tavanı üstünde prim sabit', () => yakin(h.bordro([400000], 2026)[0].sgk, 297270 * .14));
test('netten brüte tersine hesap', () => { for (const n of [28075.5, 40000, 95000, 300000]) for (const a of h.nettenBrute(n, 2026)) yakin(a.net, n); });
test('İş Bankası taşıt kredisi örneği: 400.000 / 24 ay / %3,4', () => {
  const k = h.kredi({ tutar: 400000, faiz: 3.4, vade: 24, tur: 'tasit' });
  yakin(k.taksit, 27374.92); yakin(k.toplam, 656998.08, .5); assert.equal(k.plan.at(-1).kalan, 0);
});
test('faizsiz ve konut kredisi', () => {
  yakin(h.kredi({ tutar: 1200, faiz: 0, vade: 12, tur: 'konut' }).taksit, 100);
  assert.equal(h.kredi({ tutar: 1e6, faiz: 3, vade: 120, tur: 'konut' }).vergi, 0);
});
test('KDV', () => {
  assert.deepEqual(h.kdv(1000, 20, false), { haric: 1000, kdv: 200, dahil: 1200 });
  assert.deepEqual(h.kdv(1200, 20, true), { haric: 1000, kdv: 200, dahil: 1200 });
});
test('süre: tam yıl, ay sonu, artık yıl', () => {
  assert.deepEqual([h.sure('2020-01-01', '2025-12-31')].map(s => [s.yil, s.ay, s.gun])[0], [6, 0, 0]);
  const s = h.sure('2024-01-31', '2024-02-29'); assert.deepEqual([s.ay, s.gun], [1, 1]);
  assert.equal(h.sure('2026-01-02', '2025-01-01'), null);
});
test('kıdem: 10 yıl, tavan üstü 80.000 brüt', () => {
  const k = h.kidemIhbar({ giris: '2016-10-01', cikis: '2026-09-30', brut: 80000 });
  yakin(k.kidemBrut, 737298.70); yakin(k.kidemNet, 731702.60); assert.ok(k.tavanAsildi); assert.equal(k.hafta, 8);
});
test('kıdem: 1 yıldan az hak yok, ihbar 4 hafta', () => {
  const k = h.kidemIhbar({ giris: '2026-01-01', cikis: '2026-08-31', brut: 45000 });
  assert.equal(k.kidemBrut, 0); assert.equal(k.hafta, 4); yakin(k.ihbarBrut, 42000);
});
test('ihbar eşikleri', () => {
  const f = (g, c) => h.ihbarHafta(h.sure(g, c));
  assert.deepEqual([f('2026-01-01', '2026-06-29'), f('2026-01-01', '2026-06-30'), f('2025-01-01', '2026-06-30'), f('2023-01-01', '2025-12-31'), f('2023-01-01', '2026-01-01')], [2, 4, 6, 6, 8]);
});
test('dönem tavanı', () => {
  assert.equal(h.kidemTavani('2026-06-30').tavan, 64948.77); assert.equal(h.kidemTavani('2027-01-05').guncel, false); assert.equal(h.kidemTavani('2022-05-01'), undefined);
});
test('Türkçe sayı okuma', () => {
  assert.deepEqual(['45.000', '45.000,50', '45000.5', '3,49', '3.49', '1.250.000'].map(h.sayi), [45000, 45000.5, 45000.5, 3.49, 3.49, 1250000]);
  assert.ok(Number.isNaN(h.sayi('abc')) && Number.isNaN(h.sayi('')));
});
