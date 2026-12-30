// node build.mjs -> dist/kejar-order.html (satu berkas, bisa dibuka langsung) dan dist/situs/ (untuk server)
import { readFileSync as b, writeFileSync as t, mkdirSync, readdirSync, copyFileSync, rmSync } from 'fs'
import { rolldown } from 'rolldown'
const r = await rolldown({ input: 'src/main.js' }), { output } = await r.generate({ format: 'es', minify: true }), kode = output[0].code.replaceAll('</script', '<\\/script')
const b64 = (f, m) => `data:${m};base64,` + b(f).toString('base64')
const css = b('src/gaya.css', 'utf8').replace('/*JUDUL*/', () => b64('huruf/judul.woff2', 'font/woff2')).replace('/*ISI*/', () => b64('huruf/isi.woff2', 'font/woff2'))
const html = b('src/index.html', 'utf8').replace('/*GAYA*/', () => css).replace('/*KODE*/', () => kode)
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/situs/aset', { recursive: true })
const aset = readdirSync('aset/jadi').filter(f => f !== 'paket.json'), isi = {}
for (const f of aset) { copyFileSync('aset/jadi/' + f, 'dist/situs/aset/' + f); isi[f] = b('aset/jadi/' + f).toString('base64') }
t('dist/situs/index.html', html.replace('<!--ASET-->', '')); t('dist/kejar-order.html', html.replace('<!--ASET-->', () => `<script>window.__ASET=${JSON.stringify(isi)}</script>`))
console.log('kode', (kode.length / 1024 | 0) + ' KB', 'satu berkas', (b('dist/kejar-order.html').length / 1048576).toFixed(1) + ' MB')
