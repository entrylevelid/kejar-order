const { chromium } = require('/usr/local/lib/node_modules/playwright'), fs = require('fs')
const S = __dirname + '/sementara/', bot = fs.readFileSync(__dirname + '/src/dunia.test.js', 'utf8').match(/export function sopir[\s\S]*?\n}\n/)[0].replace('export ', '')
const jepret = async (p, path) => { const lama = await p.evaluate(() => { const l = !!__uji.beku; __uji.beku = true; return l }); await p.waitForTimeout(500); await p.screenshot({ path, timeout: 90000 }); await p.evaluate(l => { __uji.beku = l }, lama) }
let gagal = 0; const cek = (n, ok, x = '') => { console.log(ok ? 'LOLOS' : 'GAGAL', n, x); if (!ok) gagal++ }
;(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: [...(process.env.GPU ? ['--headless=new', '--use-angle=gl-egl'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
  for (const [nama, w, h, hp] of [['hp', 390, 844, 1], ['kecil', 360, 640, 1], ['rebah', 800, 360, 1], ['laptop', 1366, 768, 0]].filter(x => !process.env.UJI || process.env.UJI.split(',').includes(x[0]))) {
    const er = [], c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!hp, isMobile: !!hp }), p = await c.newPage(); p.on('pageerror', e => er.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && er.push(m.text().slice(0, 200)))
    const luar = []; p.on('request', r => /^https?:/.test(r.url()) && luar.push(r.url()))
    await p.addInitScript(() => { window.__uji = {} }); await p.goto('file://' + __dirname + '/dist/kejar-order.html'); await p.waitForFunction(() => window.__game?.mode === 'menu', null, { timeout: 60000 }); await p.waitForTimeout(1800); await jepret(p, S + `u-${nama}-menu.png`)
    cek(nama + ': tidak ada geser samping', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    const muat = await p.evaluate(() => [...document.querySelectorAll('#menu button,#menu h1')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight })); cek(nama + ': tombol menu di dalam layar', muat)
    await p.click('[data-aksi=mulai]'); await p.waitForTimeout(200); await p.evaluate(() => { window.__uji.beku = true })
    const x0 = await p.evaluate(() => __game.d.jalur)
    if (hp) { // geser sungguhan
      const s = await c.newCDPSession(p); const y = h * .7; await p.evaluate(() => { __game.d.jalur = 1 })
      await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w * .6, y }] }); for (let i = 1; i <= 4; i++) await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w * .6 - i * 10, y }] }); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(100)
      cek(nama + ': geser kiri pindah satu lajur', await p.evaluate(() => __game.d.jalur) === 0)
      await p.touchscreen.tap(w * .8, y); await p.waitForTimeout(100); cek(nama + ': ketuk kanan pindah satu lajur', await p.evaluate(() => __game.d.jalur) === 1)
    } else { await p.keyboard.press('ArrowLeft'); cek(nama + ': panah kiri', await p.evaluate(() => __game.d.jalur) === x0 - 1); await p.keyboard.press('ArrowRight'); cek(nama + ': panah kanan', await p.evaluate(() => __game.d.jalur) === x0) }
    // sopir otomatis main 90 detik di halaman asli, dengan semua gambar dan suara
    const h1 = await p.evaluate(async src => { const JALUR = [-3.2, 0, 3.2], PANJANG = { angkot: 3.95, pikap: 4.2, bus: 12.3, mobil: 5, emak: 1.95 }; const sopir = eval('(' + src.trim() + ')'); const g = __game, d = g.d; let w = 0, cpu = 0, n = 0, maks = 0; const c = {}
      for (let i = 0; i < 60 * 90 && !d.tamat; i++) { if ((w += 1 / 60) > .15) { w = 0; sopir(d) } d.langkah(1 / 60); for (const e of d.kejadian.splice(0)) { c[e.jenis] = (c[e.jenis] || 0) + 1; g.kejadian(e) } if (i % 30 === 0) { const t = performance.now(); g.P.lukis(d, 1 / 60); cpu += performance.now() - t; n++; maks = Math.max(maks, g.P.r.info.render.triangles); await new Promise(r => setTimeout(r)) } }
      return { c, uang: d.uang, selesai: d.selesai, rating: d.rating, s: Math.round(d.s), maks, geo: g.P.r.info.memory } }, bot); console.log('   ', JSON.stringify(h1)); cek(nama + ': 90 detik, ada pesanan sampai', h1.selesai >= 1)
    await p.evaluate(() => { const g = __game; g.P.kp = null; g.P.lukis(g.d, .016); __uji.beku = false }); await p.waitForTimeout(500); await jepret(p, S + `u-${nama}-main.png`)
    await p.click('[data-aksi=jeda]'); await p.waitForTimeout(400); cek(nama + ': jeda', await p.evaluate(() => __game.mode) === 'jeda'); const sj = await p.evaluate(() => __game.d.s); await p.waitForTimeout(400); cek(nama + ': benar-benar berhenti', sj === await p.evaluate(() => __game.d.s)); await jepret(p, S + `u-${nama}-jeda.png`); await p.click('[data-aksi=lanjut]'); await p.waitForTimeout(150)
    await p.evaluate(() => { const d = __game.d; d.rating = 1; d.kebal = 0; d.benturan('angkot') }); await p.waitForFunction(() => __game.mode === 'akhir', null, { timeout: 15000 }); await p.waitForTimeout(700); await jepret(p, S + `u-${nama}-akhir.png`)
    cek(nama + ': layar akhir muat', await p.evaluate(() => { const r = document.querySelector('#akhir .kartu').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })); cek(nama + ': rekor tersimpan', await p.evaluate(() => +localStorage.getItem('kejar-order.rekor') > 0))
    await p.click('#main-lagi'); await p.waitForTimeout(300); cek(nama + ': main lagi mulai dari nol', await p.evaluate(() => __game.mode === 'main' && __game.d.rating === 5 && __game.d.s < 60))
    cek(nama + ': tanpa galat', er.length === 0, er.slice(0, 3).join(' | ')); cek(nama + ': tidak memanggil internet', luar.length === 0); await c.close()
  }
  await b.close(); console.log(gagal ? gagal + ' GAGAL' : 'SEMUA LOLOS')
})()
