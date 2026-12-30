import test from 'node:test'
import assert from 'node:assert/strict'
import { Dunia, JALUR, PANJANG, TENDA } from './dunia.js'
// pengemudi otomatis: melihat ke depan dan memilih lajur yang aman, lalu lajur pesanan
export function sopir(d, reaksi) {
  const risiko = l => {
    let n = 0; const T = 1.5
    for (const k of d.kendaraan) { const dd = k.s - d.s; if (dd < -8) continue; const lj = k.sein && !k.pindah ? [k.lajur, k.lajur + k.arah] : [k.lajur]; const t = (dd - PANJANG[k.tipe] / 2 - 1) / Math.max(1, d.v - d.vLalu); if (lj.includes(l) || Math.abs(k.x - JALUR[l]) < 1.5) if (t < T) n = Math.max(n, 10 - 3 * Math.max(0, t)) }
    for (const o of d.statis) { if (o.jenis === 'ayam') { const ta = (o.s - d.s) / Math.max(1, d.v); if (ta > -.1 && ta < 1.2 && Math.abs(o.x + o.arah * o.laju * ta - JALUR[l]) < 1.1) n = Math.max(n, 3); continue } if (o.jenis === 'hajatan') { if (o.lajurs.includes(l) && o.s + 4.7 > d.s - 1 && (o.s - d.s - 4.7) / Math.max(1, d.v) < 2.2) n = Math.max(n, 11); continue } const t = (o.s - d.s - 1.5) / Math.max(1, d.v); if (o.lajur === l && o.s > d.s - 2 && t < T) n = Math.max(n, (o.jenis === 'galian' ? 10 : 4) - 2 * Math.max(0, t)) }
    return n }
  const mau = l => risiko(l) + (Math.abs(l - d.jalur)) * .2 + (d.pesan.s - d.s < 40 && d.pesan.s > d.s ? Math.abs(l - d.pesan.lajur) * 1.5 : 0)
  let b = d.jalur; for (const l of [d.jalur - 1, d.jalur + 1, d.jalur - 2, d.jalur + 2]) if (l >= 0 && l <= 2 && mau(l) < mau(b) - .3) b = l
  const sebelah = d.jalur + Math.sign(b - d.jalur)
  if (b !== d.jalur && d.kendaraan.some(k => (k.lajur === sebelah || Math.abs(k.x - JALUR[sebelah]) < 1.6) && k.s - d.s > -PANJANG[k.tipe] / 2 - 1.2 && k.s - d.s < PANJANG[k.tipe] / 2 + 1.5 + (d.v - d.vLalu) * .25)) return
  if (b !== d.jalur) d.geser(Math.sign(b - d.jalur))
}
function main(benih, detik, tiap = .15) {
  const d = new Dunia(benih), c = {}; let t = 0, w = 0
  while (t < detik && !d.tamat) { if ((w += 1 / 60) > tiap) { w = 0; sopir(d) } d.langkah(1 / 60); t += 1 / 60; for (const e of d.kejadian) c[e.jenis] = (c[e.jenis] || 0) + 1; d.kejadian = [] }
  return { d, c, t }
}
test('sopir hati-hati bisa bertahan: tidak pernah buntu', () => {
  let tabrak = 0, menit = 0, sampai = 0, telat = 0, tamat = 0, lewat = 0
  for (let b = 1; b <= 60; b++) { const { d, c, t } = main(b, 300); tabrak += d.tabrak; menit += t / 60; sampai += d.selesai; telat += c.telat || 0; lewat += (c.lewat || 0) + (c.lewatAntar || 0); tamat += d.tamat }
  console.log({ menit: menit.toFixed(0), tabrakPerMenit: (tabrak / menit).toFixed(2), sampaiPerMenit: (sampai / menit).toFixed(2), telat, lewat, tamat })
  assert.ok(tabrak / menit < .5, 'terlalu sering menabrak'); assert.ok(sampai / menit > 1)
})
test('selalu ada lajur kosong di tiap titik temu', () => {
  let buntu = 0, cek = 0
  for (let b = 100; b < 160; b++) { const d = new Dunia(b); d.kebal = 1e9
    for (let i = 0; i < 60 * 200; i++) { d.langkah(1 / 60); d.kebal = 1e9; d.rating = 5; d.tamat = false
      if (i % 10) continue; cek++
      const tutup = new Set(); for (const k of d.kendaraan) if (Math.abs(k.s - d.s) < PANJANG[k.tipe] / 2 + 1) tutup.add(k.lajur); for (const o of d.statis) if (o.jenis === 'hajatan' && Math.abs(o.s - d.s) < TENDA + 1) o.lajurs.forEach(l => tutup.add(l)); for (const o of d.statis) if (o.jenis === 'galian' && Math.abs(o.s - d.s) < 1.5) tutup.add(o.lajur)
      if (tutup.size === 3) buntu++ } }
  console.log({ cek, buntu }); assert.equal(buntu, 0)
})
test('diam saja pasti kalah', () => { let n = 0; for (let b = 1; b <= 20; b++) { const d = new Dunia(b); for (let i = 0; i < 60 * 240 && !d.tamat; i++) d.langkah(1 / 60); n += d.tamat } assert.equal(n, 20) })
test('kendaraan tidak menembus galian', () => {
  let n = 0; for (let b = 1; b <= 60; b++) { const d = new Dunia(b); for (let i = 0; i < 60 * 180; i++) { d.langkah(1 / 60); d.rating = 5; d.tamat = false; for (const o of d.statis) if (o.jenis === 'galian' && o.s > d.s) for (const k of d.kendaraan) if (Math.abs(k.x - o.x) < 1.6 && Math.abs(k.s - o.s) < 1) n++ } }
  console.log({ tembus: n }); assert.equal(n, 0)
})
test('uang, tip, dan bintang', () => {
  const d = new Dunia(3); d.kendaraan = []; d.statis = []; d.koin = []; d.isi = () => { }
  d.jalur = d.pesan.lajur; while (d.pesan.fase === 'ambil') d.langkah(1 / 60); d.kendaraan = []; d.statis = []
  const p = d.pesan; assert.equal(p.fase, 'antar'); d.jalur = p.lajur; while (d.pesan === p) d.langkah(1 / 60)
  assert.equal(d.selesai, 1); assert.ok(d.uang >= p.ongkir); assert.equal(d.rating, 5)
  const q = d.pesan; d.titik(d.s + 5000, 'antar'); d.pesan.waktu = .1; for (let i = 0; i < 20; i++) d.langkah(1 / 60); assert.equal(d.rating, 4)
})

test('kelima kejadian kacau muncul sejak awal permainan', () => {
  let lama = 0, rata = 0; for (let b = 1; b <= 80; b++) { const d = new Dunia(b), ada = new Set(); let t = 0
    while (ada.size < 5 && t < 200) { sopir(d); d.langkah(1 / 60); d.rating = 5; d.tamat = false; t += 1 / 60; for (const e of d.kejadian.splice(0)) if (e.jenis === 'kacau') ada.add(e.apa) }
    assert.equal(ada.size, 5, 'benih ' + b); lama = Math.max(lama, t); rata += t / 80 }
  console.log({ rata: rata.toFixed(0) + ' dtk', palingLama: lama.toFixed(0) + ' dtk' }); assert.ok(rata < 65 && lama < 180)
})
test('kendaraan tidak menembus tenda, emak sein kiri belok kanan', () => {
  let n = 0, kanan = 0, kiri = 0; for (let b = 1; b <= 60; b++) { const d = new Dunia(b), awal = {}; for (let i = 0; i < 60 * 180; i++) { d.langkah(1 / 60); d.rating = 5; d.tamat = false
    for (const o of d.statis) if (o.jenis === 'hajatan') for (const k of d.kendaraan) if (o.lajurs.includes(k.lajur) && Math.abs(k.s - o.s) < TENDA) n++
    for (const k of d.kendaraan) if (k.tipe === 'emak') { awal[k.id] ??= k.lajur; if (k.pindah && !k.cek) { k.cek = 1; k.lajur > awal[k.id] ? kanan++ : kiri++ } } } }
  console.log({ tembus: n, kanan, kiri }); assert.equal(n, 0); assert.equal(kiri, 0); assert.ok(kanan > 50)
})
test('anjing: lurus terus digigit, pindah lajur lolos', () => {
  for (const pindah of [0, 1]) { const d = new Dunia(5); d.isi = () => { }; d.kendaraan = []; d.statis = []; d.koin = []; d.pemicu = [{ s: 0, jenis: 'anjing' }]; d.uang = 9000; const c = []
    for (let i = 0; i < 60 * 10; i++) { if (pindah && i % 110 === 100) d.geser(d.jalur ? -1 : 1); d.langkah(1 / 60); c.push(...d.kejadian.splice(0).map(e => e.jenis)) }
    assert.ok(c.includes(pindah ? 'lolosAnjing' : 'gigit'), c.join()) }
})
test('hujan: motor bablas tapi tetap di jalan', () => {
  const d = new Dunia(5); d.isi = () => { }; d.kendaraan = []; d.statis = []; d.koin = []; d.pemicu = []; d.hujan = 5; d.jalur = 2; let maks = 0; for (let i = 0; i < 120; i++) { d.langkah(1 / 60); maks = Math.max(maks, d.x) }
  console.log({ bablas: (maks - 3.2).toFixed(2) }); assert.ok(maks > 3.4 && maks < 4.2); assert.ok(Math.abs(d.x - 3.2) < .05)
})
