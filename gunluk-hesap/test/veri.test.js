import test from 'node:test';
import assert from 'node:assert/strict';
import { dogrula } from '../src/dogrula.js';
import { yenile, yukle } from '../src/veri.js';
import * as H from '../src/hesap.js';
const depo = () => { const d = {}; globalThis.localStorage = { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); } }; };
const kopya = () => structuredClone(H.gomulu);
const sun = v => async () => ({ ok: true, json: async () => v });
test('gömülü veri geçerli', () => assert.deepEqual(dogrula(H.gomulu), []));
test('yeni geçerli veri alınır, saklanır ve hesabı değiştirir', async () => {
  depo(); const v = kopya(); v.surum++; v.kidemTavan.push(['2027-01-01', 85000]); v.kidemTavanSon = '2027-06-30';
  assert.equal((await yenile('x', H.gomulu, sun(v))).surum, v.surum); assert.equal(yukle(H.gomulu).surum, v.surum);
  H.veriKur(v); assert.deepEqual(H.kidemTavani('2027-02-01'), { tavan: 85000, guncel: true }); H.veriKur(H.gomulu);
});
test('bozuk, eski ve ulaşılamayan veri reddedilir', async () => {
  for (const boz of [v => { v.yillar[2026].asgariBrut = 330.3; }, v => { v.kidemTavan.at(-1)[1] = 7372987; }, v => { delete v.oran; }, v => { v.surum -= 5; }, v => { v.yillar[2026].dilimler[1][0] = 100; }]) {
    depo(); const v = kopya(); v.surum++; boz(v); assert.equal(await yenile('x', H.gomulu, sun(v)), null); assert.equal(yukle(H.gomulu), H.gomulu);
  }
  depo(); assert.equal(await yenile('x', H.gomulu, async () => { throw new Error('ağ yok'); }), null);
});
test('6 saat dolmadan yeniden sorulmaz', async () => {
  depo(); let n = 0; const g = async () => { n++; return { ok: true, json: async () => H.gomulu }; };
  await yenile('x', H.gomulu, g); await yenile('x', H.gomulu, g); assert.equal(n, 1);
});
