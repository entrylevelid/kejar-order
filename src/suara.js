// Semua suara dibuat langsung di browser, tanpa berkas audio. Tanpa musik, hanya efek dan mesin.
export class Suara {
  constructor() { this.nyala = true; this.siap = false }
  mulai() {
    if (this.c) { this.c.resume?.(); return }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return
    const c = this.c = new A(); this.utama = c.createGain(); this.utama.gain.value = this.nyala ? .9 : 0; const k = c.createDynamicsCompressor(); this.utama.connect(k).connect(c.destination)
    this.efek = c.createGain(); this.efek.gain.value = .5; this.efek.connect(this.utama)
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.derau = n
    // mesin motor bebek
    this.m1 = c.createOscillator(); this.m1.type = 'sawtooth'; this.m2 = c.createOscillator(); this.m2.type = 'square'; this.mf = c.createBiquadFilter(); this.mf.type = 'lowpass'; this.mf.frequency.value = 420; this.mg = c.createGain(); this.mg.gain.value = 0; const g2 = c.createGain(); g2.gain.value = .35
    this.m1.connect(this.mf); this.m2.connect(g2).connect(this.mf); this.mf.connect(this.mg).connect(this.utama); this.m1.start(); this.m2.start(); this.siap = true
  }
  atur(n) { this.nyala = n; if (this.c) this.utama.gain.setTargetAtTime(n ? .9 : 0, this.c.currentTime, .03) }
  hujan(k) {                            // suara air, menyala hanya saat hujan
    if (!this.siap) return; if (!this.hg) { if (!k) return; const s = this.c.createBufferSource(), f = this.c.createBiquadFilter(); s.buffer = this.derau; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4; this.hg = this.c.createGain(); this.hg.gain.value = 0; s.connect(f).connect(this.hg).connect(this.utama); s.start() }
    if (k !== this.hk) { this.hk = k; this.hg.gain.setTargetAtTime(k ? .13 : 0, this.c.currentTime, .4) }
  }
  mesin(v, main) { if (!this.siap) return; const t = this.c.currentTime, f = 46 + v * 3.1; this.m1.frequency.setTargetAtTime(f, t, .08); this.m2.frequency.setTargetAtTime(f * .5, t, .08); this.mf.frequency.setTargetAtTime(260 + v * 24, t, .1); this.mg.gain.setTargetAtTime(main ? .045 : 0, t, .12) }
  nada(f, w, l, tipe = 'triangle', vol = .5, ke = this.efek, f2) { if (!this.siap) return; const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, w); if (f2) o.frequency.exponentialRampToValueAtTime(f2, w + l); g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(vol, w + .008); g.gain.exponentialRampToValueAtTime(.0008, w + l); o.connect(g).connect(ke); o.start(w); o.stop(w + l + .02) }
  desis(w, l, f, vol, ke = this.efek, q = 1, tipe = 'bandpass') { if (!this.siap) return; const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.derau; b.type = tipe; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, w); g.gain.exponentialRampToValueAtTime(.0008, w + l); s.connect(b).connect(g).connect(ke); s.start(w, Math.random() * .5); s.stop(w + l + .02) }
  main(n, k = 0) {
    if (!this.siap) return; const t = this.c.currentTime, N = (f, d, l, ...x) => this.nada(f, t + d, l, ...x)
    if (n === 'koin') { const f = 990 * Math.pow(2, Math.min(k, 7) / 12); N(f, 0, .07, 'square', .13); N(f * 1.5, .055, .16, 'square', .13) }
    if (n === 'geser') this.desis(t, .13, 1500, .16)
    if (n === 'ambil') [523, 659, 784].forEach((f, i) => N(f, i * .08, .2, 'triangle', .5))
    if (n === 'sampai') [523, 659, 784, 1047, 1319].forEach((f, i) => N(f, i * .085, .34, 'triangle', .5))
    if (n === 'teh') [784, 988, 1175, 1568].forEach((f, i) => N(f, i * .06, .22, 'sine', .5))
    if (n === 'gagal') { N(330, 0, .22, 'sawtooth', .2); N(247, .18, .4, 'sawtooth', .2) }
    if (n === 'lubang') { N(120, 0, .2, 'sine', .9, this.efek, 48); this.desis(t, .12, 500, .5) }
    if (n === 'tabrak') { N(150, 0, .45, 'sine', 1, this.efek, 38); this.desis(t, .4, 900, .9, this.efek, .5); this.desis(t + .03, .7, 3800, .28) }
    if (n === 'klakson') for (const d of [0, .17]) { N(415, d, .13, 'square', .13); N(523, d, .13, 'square', .13) }
    if (n === 'gonggong') for (const d of [0, .2]) { N(420, d, .13, 'sawtooth', .3, this.efek, 170); this.desis(t + d, .1, 900, .35, this.efek, 1.5) }
    if (n === 'ayam') for (const d of [0, .11, .22, .36]) N(d > .3 ? 980 : 760, d, d > .3 ? .24 : .07, 'square', .1, this.efek, d > .3 ? 520 : 600)
    if (n === 'emak') for (const d of [0, .12, .24, .36, .48]) N(880, d, .08, 'square', .12)
    if (n === 'guntur') { this.desis(t, 1.6, 130, .9, this.efek, .5, 'lowpass'); this.desis(t + .12, .9, 300, .4, this.efek, .6, 'lowpass') }
    if (n === 'nyaris') { const f = 660 * Math.pow(2, Math.min(k, 5) / 6); this.desis(t, .22, 1100, .3); N(f, .03, .09, 'triangle', .35); N(f * 1.33, .1, .14, 'triangle', .35) }
    if (n === 'tamat') [392, 349, 311, 262].forEach((f, i) => N(f, i * .19, .42, 'triangle', .5))
    if (n === 'tik') N(1250, 0, .05, 'square', .12)
  }
}
