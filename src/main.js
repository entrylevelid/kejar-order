import { Dunia } from './dunia.js'
import { Panggung, muat } from './gambar.js'
import { Suara } from './suara.js'

const $ = q => document.querySelector(q), rp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID')
const simpan = { ambil(k, a) { try { return JSON.parse(localStorage.getItem('kejar-order.' + k)) ?? a } catch { return a } }, taruh(k, v) { try { localStorage.setItem('kejar-order.' + k, JSON.stringify(v)) } catch { } } }
const suara = new Suara(); suara.nyala = simpan.ambil('suara', true)
let P, d, mode = 'muat', lalu = 0, uangTampil = 0, beruntun = 0, beruntunT = 0, sudahGeser = simpan.ambil('tahu', false), tikAkhir = 0, awalSuasana = 0, hudLama = {}

const ambilAset = async (n, jenis) => {
  const A = window.__ASET?.[n]
  if (A) { const b = Uint8Array.from(atob(A), c => c.charCodeAt(0)); return jenis === 'biner' ? b.buffer : URL.createObjectURL(new Blob([b], { type: 'image/webp' })) }
  const j = await fetch('aset/' + n); return jenis === 'biner' ? j.arrayBuffer() : URL.createObjectURL(await j.blob())
}
function layar(n) { mode = n; document.body.dataset.mode = n; for (const e of document.querySelectorAll('.layar')) { const on = e.id === n; e.hidden = !on } $('#hud').hidden = !(n === 'main' || n === 'jeda') }
function kabar(teks, kelas = '', lama = 1500) { const k = $('#kabar'), e = document.createElement('p'); e.className = kelas; e.textContent = teks; k.replaceChildren(e); clearTimeout(kabar.t); kabar.t = setTimeout(() => e.classList.add('pergi'), lama) }

function siapkanMenu() { const b = Date.now(); d = new Dunia(b); d.menu = true; d.awalSuasana = awalSuasana; P.ulang(b); P.kp = P.kt = null; $('#rekor').textContent = simpan.ambil('rekor', 0) ? 'Rekor ' + rp(simpan.ambil('rekor', 0)) : ''; layar('menu') }
function mulai() {
  suara.mulai(); const b = Date.now(); d = new Dunia(b); awalSuasana = [0, 750, 1500][Math.floor(Math.random() * 3)] ; d.awalSuasana = awalSuasana; P.ulang(b); P.guncang = 0; uangTampil = 0; beruntun = 0; hudLama = {}; layar('main'); hud(0); bintang(5); ukuran()
  $('#petunjuk').hidden = sudahGeser; $('#kabar').replaceChildren(); lalu = performance.now(); $('#main-lagi')?.blur(); document.activeElement?.blur?.()
}
function tamat(sebab) {
  suara.main('tamat'); suara.mesin(0, false); const r = simpan.ambil('rekor', 0), baru = d.uang > r; if (baru) simpan.taruh('rekor', d.uang)
  $('#a-uang').textContent = rp(d.uang); $('#a-pesan').textContent = d.selesai; $('#a-kacau').textContent = d.lolos; $('#a-jarak').textContent = (d.s / 1000).toFixed(1).replace('.', ',') + ' km'; $('#a-rekor').textContent = baru && d.uang ? 'Rekor baru!' : 'Rekor ' + rp(Math.max(r, d.uang)); $('#a-rekor').className = baru && d.uang ? 'baru' : ''
  $('#a-sebab').textContent = { tabrak: 'Terlalu sering menabrak.', telat: 'Pesanan terlalu sering telat.', lewat: 'Rumah pelanggan kelewatan.' }[sebab] || ''
  setTimeout(() => { if (mode === 'main') { layar('akhir'); $('#main-lagi').focus({ preventScroll: true }) } }, 1150)
}
function bintang(n) { $('#bintang').setAttribute('aria-label', `Rating ${n} dari 5`); [...$('#bintang').children].forEach((e, i) => e.classList.toggle('mati', i >= n)) }
let gonggong = 0
const NAMA = { emak: 'emak-emak', hajatan: 'tenda hajatan', angkot: 'angkot', pikap: 'pikap', bus: 'bus', mobil: 'mobil', galian: 'galian' }
function kejadian(e) {
  if (e.jenis === 'geser') { suara.main('geser'); if (!sudahGeser) { sudahGeser = true; simpan.taruh('tahu', true); setTimeout(() => $('#petunjuk').hidden = true, 900) } }
  if (e.jenis === 'klakson') suara.main(e.emak ? 'emak' : 'klakson')
  if (e.jenis === 'kacau') {
    if (e.apa === 'hajatan') kabar(`Ada hajatan! Lewat ${e.buka ? 'kanan' : 'kiri'}`, 'acara', 2300)
    if (e.apa === 'emak') kabar('Emak-emak sein kiri. Awas belok kanan!', 'acara', 1900)
    if (e.apa === 'ayam') { suara.main('ayam'); kabar('Awas ayam nyebrang!', 'acara', 1700) }
    if (e.apa === 'anjing') { suara.main('gonggong'); gonggong = 1.1; kabar('Dikejar anjing! Pindah-pindah lajur', 'acara', 2300) }
    if (e.apa === 'hujan') { suara.main('guntur'); kabar('Hujan mendadak! Jalan licin', 'acara', 2000) }
  }
  if (e.jenis === 'gigit') { suara.main('gonggong'); suara.main('gagal'); P.guncang = .5; kabar(e.potong ? `Sandal digigit, ganti ${rp(e.potong)}` : 'Sandal digigit anjing', 'buruk', 1800); P.semprot(d.x, .4, .6, 12, ['#b9783f', '#f1e3c8', '#3a3d45'], 4); navigator.vibrate?.(60) }
  if (e.jenis === 'lolosAnjing') { suara.main('ambil'); kabar(`Anjingnya capek! +${rp(e.dapat)}`, 'baik') }
  if (e.jenis === 'ayam') { suara.main('ayam'); kabar(e.potong ? `Nabrak ayam, ganti rugi ${rp(e.potong)}` : 'Nabrak ayam', 'buruk', 1400); P.semprot(e.x, .5, -.5, 20, ['#ffffff', '#f6f0e4', '#a5501f'], 4) }
  if (e.jenis === 'nasi') { suara.main('ambil'); kabar(`Dapat nasi kotak hajatan! +${rp(e.dapat)}`, 'baik', 1700); P.semprot(d.x, 1.2, -.5, 14, ['#ff2f92', '#fff', '#ffc31a'], 4) }
  if (e.jenis === 'nyaris') { suara.main('nyaris', e.kali); kabar(`Nyaris!${e.kali > 1 ? ' x' + e.kali : ''} +${rp(e.dapat)}`, 'nyaris', 900) }
  if (e.jenis === 'koin') { beruntun = beruntunT > 0 ? beruntun + 1 : 0; beruntunT = .7; suara.main('koin', beruntun); P.semprot(d.x, 1, -.6, 4, ['#ffd45e', '#ffb51f'], 2.4) }
  if (e.jenis === 'teh') { suara.main('teh'); bintang(d.rating); kabar('Es teh! Rating naik', 'baik'); P.semprot(d.x, 1.2, -.5, 14, ['#c4581a', '#fff', '#ffc31a'], 4) }
  if (e.jenis === 'lubang') { suara.main('lubang'); P.guncang = .55; P.loncat = 1; kabar(e.potong ? `Kena lubang, ${rp(e.potong)} hilang` : 'Kena lubang', 'buruk', 1100); P.semprot(d.x, .2, -.4, 10, ['#6d5a48', '#8ea6b8'], 4); navigator.vibrate?.(40) }
  if (e.jenis === 'tabrak') { suara.main('tabrak'); P.guncang = 1.15; bintang(d.rating); kabar(e.apa === 'emak' ? 'Nabrak emak-emak! Tetap emak yang benar' : `Nabrak ${NAMA[e.apa]}! Rating turun`, 'buruk'); P.semprot(d.x, .9, -1, 26, ['#ff2f92', '#fff', '#ffc31a', '#3a3d45'], 7); navigator.vibrate?.([70, 40, 90]) }
  if (e.jenis === 'ambil') { suara.main('ambil'); kabar(`${e.p.makanan} siap diantar`, 'baik'); P.semprot(d.x, 1.4, -.5, 18, ['#ff2f92', '#fff'], 5) }
  if (e.jenis === 'sampai') { suara.main('sampai'); kabar(`Sampai! +${rp(e.dapat)}`, 'uang', 1900); P.semprot(d.x, 1.6, -.5, 34, ['#ffc31a', '#ff2f92', '#fff', '#2ec27e'], 7) }
  if (e.jenis === 'lewat') { kabar('Warungnya kelewatan', '', 1300) }
  if (e.jenis === 'lewatAntar') { suara.main('gagal'); bintang(d.rating); kabar('Rumahnya kelewatan. Rating turun', 'buruk') }
  if (e.jenis === 'telat') { suara.main('gagal'); bintang(d.rating); kabar('Telat! Pesanan dibatalkan', 'buruk') }
  if (e.jenis === 'tamat') tamat(e.sebab)
}
const tulis = (q, v) => { if (hudLama[q] !== v) { hudLama[q] = v; $(q).textContent = v } }
function hud(dt) {
  uangTampil += (d.uang - uangTampil) * Math.min(1, dt * 12); if (Math.abs(d.uang - uangTampil) < 30) uangTampil = d.uang; tulis('#uang', rp(uangTampil))
  const p = d.pesan, m = Math.max(0, Math.round((p.s - d.s) / 10) * 10), k = $('#pesanan'), am = p.fase === 'ambil'
  if (hudLama.no !== p.no) { hudLama.no = p.no; k.className = am ? 'ambil' : 'antar'; tulis('#p-apa', am ? 'Ambil ' + p.makanan.toLowerCase() : 'Antar ke ' + p.warga); k.classList.remove('baru'); void k.offsetWidth; k.classList.add('baru') }
  tulis('#p-jarak', `${m} m, ${p.sisi < 0 ? 'lajur kiri' : 'lajur kanan'}`)
  const f = am ? Math.max(0, Math.min(1, 1 - (p.s - d.s) / p.awal)) : Math.max(0, p.waktu / p.batas); $('#p-isi').style.transform = `scaleX(${f.toFixed(3)})`
  tulis('#p-waktu', am ? '' : Math.ceil(p.waktu) + ' dtk'); const genting = !am && p.waktu < 5; k.classList.toggle('genting', genting); if (genting && Math.ceil(p.waktu) !== tikAkhir) { tikAkhir = Math.ceil(p.waktu); suara.main('tik') } if (!genting) tikAkhir = 0
}
// mutu gambar turun sendiri kalau perangkatnya kewalahan
const ukur = { n: 0, t: 0, cek(dt) { if (dt > .3) return; this.n++; this.t += dt; if (this.t > 2.5) { const fps = this.n / this.t; if (fps < 42 && P.mutu > 0 && !window.__uji) P.setMutu(P.mutu - 1); this.n = this.t = 0 } } }

function bingkai(kini) {
  requestAnimationFrame(bingkai); const asli = Math.max(0, Math.min(.25, (kini - lalu) / 1000)); lalu = kini; const dt = Math.min(.05, asli)
  if (window.__uji?.beku) return
  if (mode === 'jeda') return
  if (mode === 'main') {
    let sisa = dt; while (sisa > 0) { const h = Math.min(1 / 60, sisa); window.__uji?.sopir?.(d, h); d.langkah(h); sisa -= h } beruntunT -= dt; if (d.anjing && (gonggong -= dt) <= 0) { gonggong = 1 + Math.random() * .7; suara.main('gonggong') }
    if (d.tamat) d.v *= Math.exp(-dt * 3); for (const e of d.kejadian.splice(0)) kejadian(e); hud(dt); P.lukis(d, dt); ukur.cek(asli)
  } else if (mode === 'menu') {
    d.s += 9 * dt; d.v = 9; d.x = -3.2; d.vx = 0; d.kendaraan = []; d.statis = []; d.koin = []; const t = kini / 1000 * .25, teg = P.kam.aspect < 1, g = Math.sin(t) * .5
    P.lukis(d, dt, teg ? { p: [d.x + 3.4 + g * .4, 1.55 + g * .2, -4.3 + g], t: [d.x - .1, .98, .1], f: 50, cepat: 5 } : { p: [d.x + 2.6 + g * .4, 1.35 + g * .2, -4.4 + g], t: [d.x - .55, 1.05, .1], f: 40, cepat: 5 })
  } else if (mode === 'akhir') { d.v *= Math.exp(-dt * 3); d.s += 0; P.lukis(d, dt) }
  suara.mesin(d?.v || 0, mode === 'main' && !d.tamat); suara.hujan(mode === 'main' && !d.tamat && d.hujan > 0)
}
function jeda(on) { if (on && mode === 'main' && !d.tamat) { layar('jeda'); suara.mesin(0, false); suara.c?.suspend?.() } else if (!on && mode === 'jeda') { suara.c?.resume?.(); layar('main'); lalu = performance.now() } }
function ukuran() { P?.ukuran(innerWidth, innerHeight) }

// kendali
addEventListener('keydown', e => {
  if (mode === 'main') { if (['ArrowLeft', 'a', 'A'].includes(e.key)) { if (!e.repeat) d.geser(-1); e.preventDefault() } if (['ArrowRight', 'd', 'D'].includes(e.key)) { if (!e.repeat) d.geser(1); e.preventDefault() } if (['Escape', 'p', 'P'].includes(e.key)) jeda(true) }
  else if (mode === 'jeda' && ['Escape', 'p', 'P'].includes(e.key)) jeda(false)
  else if ((mode === 'menu' || mode === 'akhir') && (e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('button,a,summary')) { e.preventDefault(); mulai() }
})
{ const k = $('#kanvas'); let x0 = null, y0, id, t0, geserSudah
  k.addEventListener('pointerdown', e => { if (mode !== 'main') return; x0 = e.clientX; y0 = e.clientY; id = e.pointerId; t0 = e.timeStamp; geserSudah = false; try { k.setPointerCapture(id) } catch { } })
  k.addEventListener('pointermove', e => { if (x0 === null || e.pointerId !== id || mode !== 'main') return; const dx = e.clientX - x0; if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(e.clientY - y0) * .8) { d.geser(Math.sign(dx)); x0 = e.clientX; y0 = e.clientY; geserSudah = true } })
  const naik = e => { if (x0 !== null && !geserSudah && e.type === 'pointerup' && mode === 'main' && e.timeStamp - t0 < 260) d.geser(e.clientX < innerWidth / 2 ? -1 : 1); x0 = null }   // ketuk sisi kiri/kanan juga bisa
  k.addEventListener('pointerup', naik); k.addEventListener('pointercancel', naik) }
document.addEventListener('visibilitychange', () => { if (document.hidden) jeda(true) }); addEventListener('blur', () => { if (!window.__uji) jeda(true) }); addEventListener('resize', ukuran); document.addEventListener('contextmenu', e => e.preventDefault())
for (const b of document.querySelectorAll('[data-aksi]')) b.addEventListener('click', () => ({ mulai, jeda: () => jeda(true), lanjut: () => jeda(false), menu: () => { suara.c?.resume?.(); siapkanMenu() }, suara: () => { suara.nyala = !suara.nyala; suara.atur(suara.nyala); simpan.taruh('suara', suara.nyala); tandaSuara() } })[b.dataset.aksi]())
function tandaSuara() { for (const b of document.querySelectorAll('[data-aksi=suara]')) { b.setAttribute('aria-pressed', suara.nyala); b.setAttribute('aria-label', suara.nyala ? 'Matikan suara' : 'Nyalakan suara') } } tandaSuara()

;(async () => {
  try {
    const [aset] = await Promise.all([muat(ambilAset, f => $('#m-isi').style.transform = `scaleX(${f})`), document.fonts.load('40px Bowlby', 'AMBIL'), document.fonts.load('700 20px Baloo')])
    P = new Panggung($('#kanvas'), aset); ukuran(); siapkanMenu(); lalu = performance.now(); window.__game = { get d() { return d }, get P() { return P }, get mode() { return mode }, mulai, layar, kejadian }; requestAnimationFrame(bingkai)
  } catch (e) { console.error(e); $('#muat p').textContent = 'Gamenya tidak bisa dibuka di browser ini. Coba pakai Chrome versi terbaru.' }
})()
