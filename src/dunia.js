// Aturan main, tanpa gambar. Bisa diuji di Node.
// s = jarak di jalan (meter). Semua rintangan disusun menurut "titik temu" m:
// tempat pemain akan bertemu benda itu. Kendaraan ikut bergerak, jadi posisinya dihitung mundur dari m.
export const JALUR = [-3.2, 0, 3.2]
export const PANJANG = { angkot: 3.95, pikap: 4.2, bus: 12.3, mobil: 5, emak: 1.95 }
const LEBAR = { angkot: .88, pikap: .9, bus: 1.28, mobil: .98, emak: .46 }
export const TENDA = 4.7                  // setengah panjang tenda hajatan
const KACAU = ['emak', 'anjing', 'hajatan', 'ayam', 'hujan']
const RASIO = .42            // laju lalu lintas dibanding laju pemain
const CAKRAWALA = 255
const MAKANAN = ['Nasi goreng', 'Bakso urat', 'Ayam geprek', 'Mie ayam', 'Soto ayam', 'Nasi padang', 'Pecel lele', 'Gado-gado', 'Martabak', 'Sate ayam', 'Seblak', 'Nasi uduk']
const WARGA = ['Bu Siti', 'Pak Joko', 'Mbak Rina', 'Mas Dedi', 'Bu Wati', 'Pak Udin', 'Kak Putri', 'Bang Jali', 'Bu Yanti', 'Mas Bayu']

export function acak(b) { let a = b >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

export class Dunia {
  constructor(benih = Date.now()) {
    this.r = acak(benih); this.s = 0; this.t = 0; this.v = 0; this.jalur = 1; this.x = 0; this.vx = 0
    this.kebal = 0; this.rating = 5; this.uang = 0; this.selesai = 0; this.tabrak = 0; this.tamat = false
    this.kendaraan = []; this.statis = []; this.koin = []; this.kejadian = []; this.no = 0
    this.kursor = 46; this.barisLalu = null; this.tehTerakhir = 0; this.pelan = 0
    this.kacauS = 118; this.tas = []; this.pemicu = []; this.hujan = 0; this.anjing = null; this.lolos = 0; this.nyaris = 0; this.nyarisT = 0
    this.pesan = null; this.titik(105, 'ambil'); this.isi()
  }
  pilih(a) { return a[Math.floor(this.r() * a.length)] }
  lapor(jenis, d = {}) { this.kejadian.push({ jenis, ...d }) }
  get vNom() { return 13 + 12 * (1 - Math.exp(-this.t / 115)) }
  get vLalu() { return RASIO * this.vNom }
  temu(k) { return this.s + (k.s - this.s) / (1 - RASIO) }          // titik temu kendaraan k pada laju normal
  titik(s, fase) {
    const lama = this.pesan, sisi = this.r() < .5 ? -1 : 1
    this.pesan = { fase, s, sisi, lajur: sisi < 0 ? 0 : 2, no: ++this.no, makanan: fase === 'ambil' ? this.pilih(MAKANAN) : lama.makanan, warga: fase === 'ambil' ? this.pilih(WARGA) : lama.warga, awal: s - this.s }
    if (fase === 'antar') {
      this.pesan.batas = (s - this.s) / this.vNom + Math.max(3.2, 5.5 - this.selesai * .2); this.pesan.waktu = this.pesan.batas
      this.pesan.ongkir = 8000 + Math.round((s - this.s) / 50) * 1000
    }
    // benda yang sudah telanjur ada di titik itu disingkirkan dari lajur pesanan
    this.statis = this.statis.filter(o => !(o.lajur === this.pesan.lajur && Math.abs(o.s - s) < 16))
    this.kendaraan = this.kendaraan.filter(k => !(k.lajur === this.pesan.lajur && Math.abs(this.temu(k) - s) < 15 && k.s - this.s > 95))
  }
  // satu putaran berisi kelima kejadian, urutannya diacak, tidak pernah sama dua kali berturut-turut
  kacauBaru() {
    if (!this.tas.length) { this.tas = [...KACAU]; for (let i = 4; i > 0; i--) { const j = Math.floor(this.r() * (i + 1));[this.tas[i], this.tas[j]] = [this.tas[j], this.tas[i]] } if (this.tas[4] === this.kacauLalu) this.tas.reverse() }
    return this.kacauLalu = this.tas.pop()
  }
  pasangKacau(m) {                                                    // kembalikan jarak ke baris berikutnya
    const sblm = this.kacauLalu, k = this.kacauBaru(), dekat = Math.abs(m - this.pesan.s) < 40
    const tunda = () => { this.tas.unshift(k); this.kacauLalu = sblm; this.kacauS = m + 12; return 0 }      // tempatnya belum pas: coba kejadian lain dulu
    this.kacauS = m + 105 + this.r() * 50
    if (dekat && ['hajatan', 'ayam', 'emak'].includes(k)) return tunda()
    if (k === 'hajatan') {
      const kiri = this.r() < .5, l = kiri ? [0, 1] : [1, 2], buka = kiri ? 2 : 0, c = m + 16
      this.statis.push({ id: ++this.no, jenis: 'hajatan', lajurs: l, buka, x: kiri ? -1.6 : 1.6, s: c }); this.pemicu.push({ s: c - 105, jenis: 'hajatan', buka })
      for (let i = 0; i < 4; i++) this.koin.push({ id: ++this.no, x: JALUR[buka], s: c - 4 + i * 2.6, teh: false })
      this.koin.push({ id: ++this.no, x: JALUR[buka], s: c + 8.5, nasi: true })
      return 16 + 34
    }
    if (k === 'ayam') { const a = this.r() < .5 ? 1 : -1; for (let i = 0; i < 4; i++) this.statis.push({ id: ++this.no, jenis: 'ayam', arah: a, x: -a * (6.1 + i * 1.15 + this.r() * .4), s: m + 8 + (i % 2) * 1.5 + this.r(), laju: 2 + this.r() * .35 }); this.pemicu.push({ s: m - 60, jenis: 'ayam' }); return 32 }
    if (k === 'emak') {
      const l = this.r() < .5 ? 0 : 1, sv = this.s + (m + 6 - this.s) * (1 - RASIO)
      if (this.adaTutup(l, sv) || this.adaTutup(l + 1, sv)) return tunda()
      this.kendaraan.push({ id: ++this.no, tipe: 'emak', lajur: l, x: JALUR[l], s: sv, warna: 0, arah: 1, rencana: true, sein: 0, pindah: 0 }); return 34
    }
    this.pemicu.push({ s: m, jenis: k }); return 0
  }
  adaTutup(l, sv) { return this.statis.some(o => (o.jenis === 'galian' && o.lajur === l && o.s > sv - 8) || (o.jenis === 'hajatan' && o.lajurs.includes(l) && o.s > sv - 14)) }
  dekatTitik(m) { return this.pesan && Math.abs(m - this.pesan.s) < 17 ? this.pesan.lajur : -1 }

  isi() {                                                             // susun rintangan sampai cakrawala
    while (this.kursor - this.s < CAKRAWALA) {
      if (this.kursor >= this.kacauS) { const n = this.pasangKacau(this.kursor); if (n) { this.kursor += n; continue } }
      const maju = Math.min(1, this.t / 150), jeda = 2.75 - 1.35 * maju           // detik antar-baris
      const m = this.kursor, terlarang = this.dekatTitik(m); let panjang = 5, bebas = [0, 1, 2]
      if (this.r() < .9) {
        const n = this.r() < .16 + .4 * maju ? 2 : 1, sv = this.s + (m - this.s) * (1 - RASIO), adaGalian = l => this.adaTutup(l, sv), urut = [0, 1, 2].filter(l => l !== terlarang && !adaGalian(l)).sort(() => this.r() - .5).slice(0, n)
        for (const l of urut) {
          const u = this.r(), tipe = u < .34 ? 'angkot' : u < .7 ? 'mobil' : u < .9 ? 'pikap' : 'bus'
          panjang = Math.max(panjang, PANJANG[tipe])
          this.kendaraan.push({ id: ++this.no, tipe, lajur: l, x: JALUR[l] + (this.r() - .5) * .3, s: this.s + (m - this.s) * (1 - RASIO), warna: Math.floor(this.r() * 6), arah: -1, rencana: tipe === 'angkot' && n === 1 && l > 0 && terlarang < 0 && !adaGalian(l - 1) && this.r() < .3 + .35 * maju, sein: 0, pindah: 0 })
        }
        bebas = bebas.filter(l => !urut.includes(l))
      }
      const sela = this.vNom * jeda + panjang * 1.7, tengah = m + sela / 2 + panjang * .5
      // di sela dua baris: lubang, galian, koin, atau es teh
      const lt = this.dekatTitik(tengah), u = this.r()
      if (this.t > 6 || this.s > 0 || m > 120) {
        if (u < .3) { const l = this.pilih([0, 1, 2].filter(q => q !== lt)); this.statis.push({ id: ++this.no, jenis: 'lubang', lajur: l, x: JALUR[l] + (this.r() - .5) * .7, s: tengah, putar: this.r() * 6.28 }) }
        else if (u < .3 + .16 * maju + .05 && jeda * this.vNom > 24) {
          const l = this.pilih([0, 1, 2].filter(q => q !== lt))
          this.statis.push({ id: ++this.no, jenis: 'galian', lajur: l, x: JALUR[l], s: tengah })
          for (const k of this.kendaraan) if (k.lajur + k.arah === l) k.rencana = false
        }
      }
      const lk = this.pilih(bebas)
      if (this.r() < .62) { const n = 5; for (let i = 0; i < n; i++) this.koin.push({ id: ++this.no, x: JALUR[lk], s: m - 4.6 + i * 2.3, teh: false }) }
      else if (m - this.tehTerakhir > 620 && this.rating < 5) { this.tehTerakhir = m; this.koin.push({ id: ++this.no, x: JALUR[lk], s: m, teh: true }) }
      this.kursor = m + sela
    }
  }
  geser(arah) { const j = Math.max(0, Math.min(2, this.jalur + arah)); if (j !== this.jalur) {
      for (const k of this.kendaraan) { const sisa = k.s - this.s - PANJANG[k.tipe] / 2 - .8; if (sisa > 0 && sisa < Math.max(3.4, (this.v - this.vLalu) * .5) && Math.abs(k.x - this.x) < LEBAR[k.tipe] + .3) k.nyaris = true }
      this.jalur = j; this.lapor('geser'); if (this.anjing) this.anjing.j = Math.min(5.2, this.anjing.j + .5)
    } }
  bintang(d, sebab) { this.rating = Math.max(0, Math.min(5, this.rating + d)); if (this.rating === 0) { this.tamat = true; this.lapor('tamat', { sebab }) } }

  langkah(dt) {
    if (this.tamat) return
    this.t += dt; const vn = this.vNom
    this.v += Math.sign(vn - this.v) * Math.min(Math.abs(vn - this.v), (this.v < vn ? 9 : 14) * dt)
    this.s += this.v * dt; this.kebal = Math.max(0, this.kebal - dt)
    const tuju = JALUR[this.jalur], dx = tuju - this.x, lajuX = 17.5
    if (this.hujan > 0) { this.hujan -= dt; if (this.hujan <= 0) { this.hujan = 0; this.lolos++; this.lapor('reda') } }
    if (this.hujan > 0) { this.vx += (dx * 150 - this.vx * 11.5) * dt; this.x += this.vx * dt }       // jalan licin: motor bablas sedikit sebelum lurus
    else { const g = Math.sign(dx) * Math.min(Math.abs(dx), lajuX * dt); this.x += g; this.vx = g / dt }
    for (const p of this.pemicu) if (!p.sudah && this.s >= p.s) {
      p.sudah = true
      if (p.jenis === 'hujan') this.hujan = 13
      if (p.jenis === 'anjing') this.anjing = { j: 4.6, x: this.x + (this.r() < .5 ? -3 : 3), t: 9 }
      this.lapor('kacau', { apa: p.jenis, buka: p.buka })
    }
    this.pemicu = this.pemicu.filter(p => !p.sudah); if ((this.nyarisT -= dt) <= 0) this.nyaris = 0
    this.urusAnjing(dt)
    for (const k of this.kendaraan) {
      // kendaraan berhenti di belakang galian, bukan menembusnya
      const depan = this.statis.some(o => o.s > k.s && (o.jenis === 'galian' && o.lajur === k.lajur && o.s - k.s < PANJANG[k.tipe] / 2 + 6 || o.jenis === 'hajatan' && o.lajurs.includes(k.lajur) && o.s - k.s < PANJANG[k.tipe] / 2 + TENDA + 3))
      if (!depan) k.s += this.vLalu * dt
      const d = k.s - this.s
      if (k.rencana && d < (k.tipe === 'emak' ? 33 : 46) && d > (k.tipe === 'emak' ? 20 : 24)) { k.rencana = false; k.sein = .001; if (k.tipe === 'emak') this.lapor('kacau', { apa: 'emak' }) }
      if (k.sein) { k.sein += dt; if (k.sein > .75 && !k.pindah) { k.pindah = 1; k.lajur += k.arah; this.lapor('klakson', { emak: k.tipe === 'emak' }) } if (k.sein > 2.4) k.sein = 0 }
      if (k.pindah) { const q = JALUR[k.lajur] - k.x; k.x += Math.sign(q) * Math.min(Math.abs(q), 3.4 * dt) }
      if (!this.kebal && Math.abs(d) < PANJANG[k.tipe] / 2 + .8 && Math.abs(k.x - this.x) < LEBAR[k.tipe] + .3) { k.kena = true; this.benturan(k.tipe) }
      if (!k.lewat && d < -PANJANG[k.tipe] / 2) {
        k.lewat = true; if (k.tipe === 'emak' && !k.kena) this.lolos++
        if (k.nyaris && !k.kena) { this.nyaris = Math.min(5, this.nyaris + 1); this.nyarisT = 7; const u = 500 * this.nyaris; this.uang += u; this.lapor('nyaris', { kali: this.nyaris, dapat: u }) }
      }
    }
    for (const o of this.statis) {
      const d = o.s - this.s
      if (o.jenis === 'ayam') {
        if (d < 62) o.x += o.arah * o.laju * dt * (o.kena ? 3 : 1)
        if (!o.kena && Math.abs(d) < .9 && Math.abs(o.x - this.x) < .62) { o.kena = true; const p = Math.min(2000, this.uang); this.uang -= p; this.lapor('ayam', { potong: p, x: o.x }) }
        continue
      }
      if (o.jenis === 'hajatan') {
        if (!o.kena && !this.kebal && Math.abs(d) < TENDA + .9 && (o.x < 0 ? this.x < 1.75 : this.x > -1.75)) { o.kena = true; this.jalur = o.buka; this.benturan('hajatan') }
        else if (!o.lewat && d < -TENDA) { o.lewat = true; if (!o.kena) this.lolos++ }
        continue
      }
      if (o.kena || Math.abs(d) > 2) continue
      if (o.jenis === 'lubang') { if (Math.abs(d) < .9 && Math.abs(o.x - this.x) < .85) { o.kena = true; this.v *= .62; const p = Math.min(1000, this.uang); this.uang -= p; this.lapor('lubang', { potong: p }) } }
      else if (!this.kebal && Math.abs(d) < 1.3 && Math.abs(o.x - this.x) < 1.25) { o.kena = true; this.benturan('galian') }
    }
    for (const c of this.koin) if (!c.kena && Math.abs(c.s - this.s) < 1.3 && Math.abs(c.x - this.x) < 1.1) {
      c.kena = true; if (c.nasi) { this.uang += 3000; this.lapor('nasi', { dapat: 3000 }) } else if (c.teh) { this.bintang(1); this.lapor('teh') } else { this.uang += 500; this.lapor('koin') }
    }
    this.urusPesanan(dt)
    this.kendaraan = this.kendaraan.filter(k => k.s > this.s - 16); this.statis = this.statis.filter(o => o.s > this.s - 14); this.koin = this.koin.filter(c => !c.kena && c.s > this.s - 8)
    this.isi()
  }
  urusAnjing(dt) {                    // anjing mendekat kalau motor lurus terus, tertinggal kalau motor pindah lajur
    const a = this.anjing; if (!a) return
    a.t -= dt; const q = this.x - a.x; a.x += Math.sign(q) * Math.min(Math.abs(q), 4.6 * dt)
    const sempit = this.statis.some(o => o.jenis === 'hajatan' && Math.abs(o.s - this.s) < 32)      // di samping tenda tidak bisa pindah lajur
    a.j += (Math.abs(q) < .9 ? sempit ? 0 : -.86 : 1.5) * dt; a.j = Math.min(5.2, a.j)
    if (a.j < 1.05) { const p = Math.min(3000, this.uang); this.uang -= p; this.anjing = null; this.lapor('gigit', { potong: p }) }
    else if (a.t <= 0) { this.anjing = null; this.uang += 3000; this.lolos++; this.lapor('lolosAnjing', { dapat: 3000 }) }
  }
  benturan(apa) {
    this.tabrak++; this.nyaris = 0; this.v *= .22; this.kebal = 2.6; this.lapor('tabrak', { apa }); this.bintang(-1, 'tabrak')
    // setelah melambat, susunan bisa bergeser: buang galian jauh yang kini menutup jalan terakhir
    this.statis = this.statis.filter(o => o.jenis !== 'galian' || o.s - this.s < 45 || this.kendaraan.filter(k => Math.abs(this.temu(k) - 4 - o.s) < 24).length < 1)
    for (const o of this.statis) if (o.jenis === 'hajatan' && o.s - this.s > 45) this.kendaraan = this.kendaraan.filter(k => k.s - this.s < 45 || o.lajurs.includes(k.lajur) || Math.abs(this.temu(k) - 4 - o.s) > 26)
  }
  urusPesanan(dt) {
    const p = this.pesan, d = p.s - this.s
    if (p.fase === 'antar') { p.waktu -= dt; if (p.waktu <= 0) { this.lapor('telat', { p }); this.bintang(-1, 'telat'); return this.titik(this.kursor + 14, 'ambil') } }
    if (Math.abs(d) < 4.5 && Math.abs(this.x - JALUR[p.lajur]) < 1.3) {
      if (p.fase === 'ambil') { this.lapor('ambil', { p }); this.titik(this.s + 330 + this.r() * 170 + Math.min(150, this.selesai * 15), 'antar') }
      else {
        const tip = Math.max(0, Math.round(p.waktu)) * 500; this.uang += p.ongkir + tip; this.selesai++
        this.lapor('sampai', { p, dapat: p.ongkir + tip, tip }); this.titik(this.kursor + 14, 'ambil')
      }
    } else if (d < -4.5) {
      if (p.fase === 'ambil') { this.lapor('lewat', { p }); this.titik(this.kursor + 14, 'ambil') }
      else { this.lapor('lewatAntar', { p }); this.bintang(-1, 'lewat'); this.titik(this.kursor + 14, 'ambil') }
    }
  }
}
