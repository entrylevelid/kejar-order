const { chromium } = require('/usr/local/lib/node_modules/playwright')
const S = __dirname + '/sementara/'
;(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), er = []
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), p = await c.newPage()
  p.on('pageerror', e => er.push(e.message)); p.on('console', m => ['error', 'warning'].includes(m.type()) && er.push(m.text().slice(0, 300)))
  await p.addInitScript(() => { window.__uji = {} })
  await p.goto('file://' + __dirname + '/dist/kejar-order.html'); await p.waitForFunction(() => window.__game?.mode === 'menu', null, { timeout: 60000 }).catch(e => er.push('muat ' + e.message)); await p.waitForTimeout(4000)
  await p.screenshot({ path: S + 'g-menu.png' })
  await p.click('[data-aksi=mulai]'); await p.waitForTimeout(300)
  // majukan permainan tanpa menggambar, lalu potret pada jarak tertentu
  const ke = async (n, s) => { await p.evaluate(s => { const g = window.__game; window.__uji.beku = true; const d = g.d; while (d.s < s) { d.kebal = 9; d.langkah(1 / 60); d.rating = 5; d.tamat = false; d.kejadian = [] } d.kebal = 0; g.P.kp = null; g.P.lukis(d, .016); window.__uji.beku = false }, s); await p.waitForTimeout(900); await p.screenshot({ path: S + `g-${n}.png` }) }
  await ke('a', 40); await ke('b', 95); await ke('c', 330); await ke('d', 900); await ke('e', 1700); await ke('f', 2500)
  console.log(await p.evaluate(() => { const i = window.__game.P.r.info.render; return { tri: i.triangles, panggil: i.calls, mutu: window.__game.P.mutu } })); console.log('GALAT', er); await b.close()
})()
