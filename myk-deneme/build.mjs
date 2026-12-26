import { build } from 'esbuild';
import { readFileSync as oku, writeFileSync as yaz, mkdirSync } from 'node:fs';
const font = (f, w) => ['latin', 'latin-ext'].map(s => `@font-face{font-family:"${f.ad}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${oku(`node_modules/@fontsource/${f.paket}/files/${f.paket}-${s}-${w}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${s === 'latin' ? 'U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212' : 'U+0100-0130,U+0132-0151,U+0154-02C5,U+02C7-02D9,U+02DB,U+02DD-02FF,U+1E00-1EFF,U+20A0-20AB,U+20AD-20C0'}}`).join('');
const { fontlar } = JSON.parse(oku('font.json'));
const js = (await build({ entryPoints: ['src/app.js'], bundle: true, write: false, format: 'iife', target: 'chrome70', charset: 'utf8', loader: { '.png': 'dataurl' }, define: { __YAYIN__: process.env.YAYIN === '1' ? 'true' : 'false' } })).outputFiles[0].text;
const css = fontlar.agirlik.map(w => font(fontlar, w)).join('') + oku('src/stil.css', 'utf8');
const html = oku('src/index.html', 'utf8').replace('/*STIL*/', () => css).replace('/*KOD*/', () => js.replace(/<\/script/g, '<\\/script'));
mkdirSync('www', { recursive: true }); yaz('www/index.html', html);
console.log('www/index.html', (html.length / 1024 | 0) + ' KB');
