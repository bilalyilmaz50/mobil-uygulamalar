// Eğitim tahtası (5x5) için adımlar. bekle: 'devam' düğme, 'carpi', 'fener', 'ipucu', 'bitir'.
const satir = r => [0, 1, 2, 3, 4].map(k => r * 5 + k), sutun = k => [0, 1, 2, 3, 4].map(r => r * 5 + k);
export const ADIMLAR = [
  { ad: 'deniz', bekle: 'devam' },
  { ad: 'sira', bekle: 'devam', vur: [...satir(2), ...sutun(2)] },
  { ad: 'carpi', bekle: 'carpi', carpi: [5], vur: [5] },
  { ad: 'surukle', bekle: 'carpi', carpi: [6, 7], vur: [6, 7] },
  { ad: 'ilk', bekle: 'fener', fener: 12, vur: [12] },
  { ad: 'nokta', bekle: 'devam', vur: [...satir(2), ...sutun(2)] },
  { ad: 'capraz', bekle: 'devam', vur: [6, 8, 12, 16, 18] },
  { ad: 'ikinci', bekle: 'fener', fener: 9, vur: [8, 9] },
  { ad: 'ucuncu', bekle: 'fener', fener: 23, vur: [23, 24] },
  { ad: 'ipucu', bekle: 'ipucu' },
  { ad: 'son', bekle: 'bitir' },
];
