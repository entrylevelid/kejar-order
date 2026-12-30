import * as T from '../vendor/three.module.min.js'
import { JALUR, PANJANG, acak } from './dunia.js'
import meta from '../aset/jadi/paket.json'

const JAUH = 165, JALAN = 10.8, TROTOAR = 2.7, TEPI = JALAN / 2 + TROTOAR
const warna = h => new T.Color(h)
// suasana berganti pelan tiap jarak tertentu
const LANGIT = [
  { n: 'pagi', atas: '#4fa9ea', bawah: '#ffe6c4', sinar: '#ffe2b8', kuat: 3.6, langit: '#dcebff', tanah: '#c0a98a', isi: 2.5, arah: [.6, .8, -.35], lampu: 0 },
  { n: 'siang', atas: '#2f8fe6', bawah: '#d9f0fb', sinar: '#fff4dc', kuat: 3.7, langit: '#e2f0ff', tanah: '#c8b48f', isi: 2.7, arah: [.45, 1, .3], lampu: 0 },
  { n: 'sore', atas: '#5b6fc4', bawah: '#ffb26b', sinar: '#ffb066', kuat: 3.6, langit: '#ffdcc6', tanah: '#b08a78', isi: 2.2, arah: [-.85, .42, -.35], lampu: .25 },
  { n: 'malam', atas: '#0d1236', bawah: '#4a3a78', sinar: '#9db4ff', kuat: 1.3, langit: '#9aa6ee', tanah: '#5a4a78', isi: 1.9, arah: [-.4, .9, -.3], lampu: 1 },
].map(l => ({ ...l, atas: warna(l.atas), bawah: warna(l.bawah), sinar: warna(l.sinar), langit: warna(l.langit), tanah: warna(l.tanah), arah: new T.Vector3(...l.arah).normalize() }))
const LAMA = 750

export async function muat(ambil, maju) {
  const bin = await ambil('paket.bin', 'biner'); let n = 0
  const daftar = ['pemain', 'angkot', 'pickup_truck', 'city_bus', 'luxury_mpv', 'warung', 'shophouse', 'kampung_house', 'cluster_house', 'closed_kiosk', 'bakso_cart_aluminium', 'kelapa', 'tiang', 'koin', 'kerucut', 'galian', 'pesanan', 'esteh', 'emak', 'anjing', 'ayam', 'tenda', 'emak_r', 'pemain_r', 'angkot_r', 'pickup_truck_r', 'city_bus_r', 'luxury_mpv_r', 'mangga_daun', 'pisang_daun', 'jalan', 'lubang', 'trotoar', 'tanah']
  const tek = {}
  await Promise.all(daftar.map(async k => {
    const url = await ambil(k + '.webp', 'url'), img = new Image(); img.src = url; await img.decode()
    const t = new T.Texture(img); t.flipY = false; t.anisotropy = 4; if (!k.endsWith('_r')) t.colorSpace = T.SRGBColorSpace
    if (['jalan', 'trotoar', 'tanah'].includes(k)) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8 }
    t.needsUpdate = true; tek[k] = t; maju?.(++n / daftar.length)
  }))
  const geo = {}
  for (const [k, bagian] of Object.entries(meta)) for (const b of bagian) {
    const g = new T.BufferGeometry(), p = new Float32Array(b.v * 3), q = new Int16Array(bin, b.p, b.v * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * b.sk
    const u = new Float32Array(b.v * 2), w = new Int16Array(bin, b.u, b.v * 2); for (let i = 0; i < u.length; i++) u[i] = w[i] / 32767 * b.um
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin, b.q, b.v * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(u, 2))
    g.setIndex(new T.BufferAttribute(b.w ? new Uint32Array(bin, b.i, b.t) : new Uint16Array(bin, b.i, b.t), 1)); g.userData = b; geo[k + '/' + b.n] = g; geo[k] ??= g
  }
  return { tek, geo }
}

class Kawanan {                       // satu InstancedMesh untuk banyak benda sejenis
  constructor(adegan, bagian, maks, bayang = true) {
    this.maks = maks; this.n = 0; this.m = bagian.map(([g, m]) => { const i = new T.InstancedMesh(g, m, maks); i.castShadow = bayang; i.frustumCulled = false; i.onBeforeShadow = () => { i.count = this.dekat }; i.onAfterShadow = () => { i.count = this.n }; i.count = 0; adegan.add(i); return i })
  }
  mulai() { this.n = this.dekat = 0 }
  taruh(mt, c) { if (this.n >= this.maks) return; for (const i of this.m) { i.setMatrixAt(this.n, mt); if (c) i.setColorAt(this.n, c) } this.n++; if (mt.elements[14] > -50) this.dekat = this.n }
  selesai() { for (const i of this.m) { i.count = this.n; i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true } }
}

export class Panggung {
  constructor(kanvas, aset) {
    this.aset = aset; const { tek, geo } = aset
    const r = this.r = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' })
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping
    this.mutu = 2; const a = this.a = new T.Scene(); a.fog = new T.Fog('#fff', 55, JAUH - 8); this.kam = new T.PerspectiveCamera(60, 1, .3, 420)
    this.hemi = new T.HemisphereLight('#fff', '#987', 1.4); a.add(this.hemi)
    const m = this.sinar = new T.DirectionalLight('#fff', 2.6); m.castShadow = true; m.shadow.mapSize.set(1024, 1024); Object.assign(m.shadow.camera, { left: -17, right: 17, top: 34, bottom: -12, near: 1, far: 110 }); m.shadow.bias = -.0012; m.shadow.normalBias = .05; a.add(m, m.target)
    this.buatLangit()
    const pmrem = new T.PMREMGenerator(r), ruang = new T.Scene(); ruang.add(new T.Mesh(new T.SphereGeometry(50, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 a;void main(){a=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 a;void main(){float h=normalize(a).y;vec3 c=h>0.?mix(vec3(.95,.93,.9),vec3(.35,.55,.85),pow(h,.6)):vec3(.16,.15,.15);c+=vec3(3.)*smoothstep(.93,.99,dot(normalize(a),normalize(vec3(.5,.7,.3))));gl_FragColor=vec4(c,1.);}' }))); this.env = pmrem.fromScene(ruang, .03).texture; pmrem.dispose()
    const kilap = (k, x = {}) => new T.MeshStandardMaterial({ map: tek[k], roughnessMap: tek[k + '_r'], roughness: 1, metalness: 0, envMap: this.env, envMapIntensity: .55, ...x })
    const datar = (k, x = {}) => new T.MeshLambertMaterial({ map: tek[k], ...x })
    const g = k => geo[k]
    // pemain
    this.motor = new T.Group(); this.miring = new T.Group(); this.motor.add(this.miring); const mp = this.matPemain = kilap('pemain')
    for (const b of meta.pemain) { const x = new T.Mesh(g('pemain/' + b.n), mp); x.position.set(...b.o); x.castShadow = true; this.miring.add(x); if (b.n !== 'badan') (this.roda ??= []).push(x) }
    a.add(this.motor)
    // permukaan
    const bidang = (l, p, t, ul, x, y = 0) => { const q = new T.PlaneGeometry(l, p); q.rotateX(-Math.PI / 2); const n = new T.Mesh(q, new T.MeshLambertMaterial({ map: t })); n.position.set(x, y, 62 - p / 2); n.receiveShadow = true; a.add(n); t.repeat.set(ul, 1); return n }
    const P = 250; this.P = P
    this.jalan = bidang(JALAN, P, tek.jalan, 1, 0); tek.jalan.repeat.y = P / 21.6
    this.trotoarKn = bidang(TROTOAR, P, tek.trotoar, 1, JALAN / 2 + TROTOAR / 2, .14); this.trotoarKr = bidang(TROTOAR, P, tek.trotoar, 1, -JALAN / 2 - TROTOAR / 2, .14); this.trotoarKr.scale.x = -1; this.trotoarKr.material = this.trotoarKn.material.clone(); this.trotoarKr.material.side = T.DoubleSide; tek.trotoar.repeat.y = P / 3
    { const q = new T.BoxGeometry(.02, .15, P); const mk = new T.MeshLambertMaterial({ map: tek.trotoar }); const uv = q.attributes.uv, nr = q.attributes.normal, ps = q.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, .06, (P / 2 - ps.getZ(i)) / P); for (const s of [-1, 1]) { const n = new T.Mesh(q, mk); n.position.set(s * JALAN / 2, .07, 62 - P / 2); a.add(n) } }
    tek.tanah.repeat.set(7, P / 9); { const q = new T.PlaneGeometry(64, P); q.rotateX(-Math.PI / 2); for (const s of [-1, 1]) { const n = new T.Mesh(q, new T.MeshLambertMaterial({ map: tek.tanah })); n.position.set(s * (TEPI + 32), .08, 62 - P / 2); n.receiveShadow = true; a.add(n) } }
    // kawanan
    const K = (b, maks, bay) => new Kawanan(a, b, maks, bay), daun = k => new T.MeshLambertMaterial({ map: tek[k], alphaTest: .45, side: T.DoubleSide })
    this.k = {
      angkot: K([[g('angkot'), kilap('angkot')]], 14), pikap: K([[g('pickup_truck'), kilap('pickup_truck')]], 12), bus: K([[g('city_bus'), kilap('city_bus')]], 8), mobil: K([[g('luxury_mpv'), kilap('luxury_mpv')]], 12),
      warung: K([[g('warung'), datar('warung')]], 8), ruko: K([[g('shophouse'), datar('shophouse')]], 22), rumah: K([[g('kampung_house'), datar('kampung_house')]], 10), rumahTingkat: K([[g('cluster_house'), datar('cluster_house')]], 12), kios: K([[g('closed_kiosk'), datar('closed_kiosk')]], 8), bakso: K([[g('bakso_cart_aluminium'), datar('bakso_cart_aluminium')]], 6),
      kelapa: K([[g('kelapa'), datar('kelapa', { side: T.DoubleSide })]], 16), mangga: K([[g('mangga/daun'), daun('mangga_daun')], [g('mangga/batang'), new T.MeshLambertMaterial({ color: '#7a5c42' })]], 14), pisang: K([[g('pisang/daun'), daun('pisang_daun')], [g('pisang/batang'), new T.MeshLambertMaterial({ color: '#8f9c55' })]], 14),
      tiang: K([[g('tiang'), datar('tiang')]], 8), koin: K([[g('koin'), new T.MeshLambertMaterial({ map: tek.koin, emissive: '#c98a10', emissiveIntensity: .8, emissiveMap: tek.koin })]], 70, false), esteh: K([[g('esteh'), new T.MeshLambertMaterial({ map: tek.esteh, emissive: '#402010' })]], 3),
      galian: K([[g('galian'), datar('galian')]], 6), kerucut: K([[g('kerucut'), datar('kerucut')]], 14),
      emak: K([[g('emak'), kilap('emak')]], 3), tenda: K([[g('tenda'), datar('tenda', { side: T.DoubleSide })]], 2), ayam: K([[g('ayam'), datar('ayam')]], 10), nasi: K([[g('pesanan'), new T.MeshLambertMaterial({ map: tek.pesanan, emissive: '#3a1020' })]], 3),
      anjing: K([[g('anjing/badan'), datar('anjing')]], 1), kakiAnjing: K([[g('anjing/kaki'), datar('anjing')]], 4), ekor: K([[g('anjing/ekor'), datar('anjing')]], 1),
    }
    { const q = new T.PlaneGeometry(2.1, 1.9); q.rotateX(-Math.PI / 2); const ml = new T.MeshLambertMaterial({ map: tek.lubang, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); this.k.lubang = K([[q, ml]], 14, false); this.k.lubang.m[0].receiveShadow = true }
    { // lampu belakang & sein kendaraan: bola kecil menyala
      const q = new T.BoxGeometry(.2, .15, .06); this.k.sein = K([[q, new T.MeshBasicMaterial({ color: '#ffa31a', fog: false })]], 24, false); this.k.rem = K([[q, new T.MeshBasicMaterial({ color: '#ff2b20' })]], 48, false) }
    this.buatKabel(); this.buatPenanda(); this.buatPartikel(); this.buatHujan()
    { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'), im = x.createImageData(128, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 128; i++) { const f = 1 - j / 255, l = .1 + f * .36, u = Math.abs(i / 127 - .5) / l, k = Math.max(0, 1 - u * u) ** 1.5 * Math.min(1, f * 7) * (1 - f) ** 1.1, o = (j * 128 + i) * 4; im.data.set([255, 238, 200, 235 * k], o) } x.putImageData(im, 0, 0); const q = new T.PlaneGeometry(6, 13); q.rotateX(-Math.PI / 2); this.sorot = new T.Mesh(q, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3, fog: false })); this.sorot.position.set(0, .03, -7.6); this.motor.add(this.sorot) }
    this.mt = new T.Matrix4(); this.p = new T.Vector3(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.sk = new T.Vector3(1, 1, 1); this.guncang = 0; this.waktu = 0; this.ulang(1)
  }
  buatLangit() {
    this.uL = { atas: { value: new T.Color() }, bawah: { value: new T.Color() }, sinar: { value: new T.Color() }, arah: { value: new T.Vector3(0, 1, 0) }, malam: { value: 0 }, geser: { value: 0 } }
    this.kubah = new T.Mesh(new T.SphereGeometry(380, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: this.uL, vertexShader: 'varying vec3 a;void main(){a=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 a;uniform vec3 atas,bawah,sinar,arah;uniform float malam,geser;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 d=normalize(a);float h=max(d.y,0.);vec3 c=mix(bawah,atas,pow(smoothstep(0.,.62,h),.62));float s=max(dot(d,arah),0.);c+=sinar*(pow(s,350.)*1.2+pow(s,14.)*.22)*(1.-malam*.5);
      vec2 p=d.xz/(h+.12)*1.5+vec2(geser,0.);float w=n2(p)*.55+n2(p*2.3)*.3+n2(p*5.)*.15;w=smoothstep(.52,.78,w)*smoothstep(.02,.22,h);c=mix(c,mix(bawah,vec3(1.),.65)*(1.-malam*.72),w*.8);
      float b=step(.9985,h2(floor(d.xy*420.)))*malam*smoothstep(.1,.4,h)*(1.-w);c+=b*.8;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); this.kubah.renderOrder = -2; this.a.add(this.kubah)
    // siluet kota di kejauhan
    const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const x = c.getContext('2d'), r = acak(12); x.fillStyle = '#fff'
    for (let i = 0; i < 150; i++) { const w = 14 + r() * 34, X = r() * 2048, h = 22 + r() * r() * 150; x.globalAlpha = 1; x.fillRect(X, 256 - h, w, h); if (r() < .25) x.fillRect(X + w / 2 - 1, 256 - h - 18, 2, 18); if (r() < .2) { x.beginPath(); x.moveTo(X, 256 - h); x.lineTo(X + w / 2, 256 - h - 16); x.lineTo(X + w, 256 - h); x.fill() } }
    x.fillRect(0, 238, 2048, 18); const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.x = 2
    this.kota = new T.Mesh(new T.CylinderGeometry(330, 330, 62, 48, 1, true), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.BackSide, fog: false, depthWrite: false })); this.kota.position.y = 24; this.kota.renderOrder = -1; this.a.add(this.kota)
  }
  buatKabel() {                                   // kabel melendut antar tiang, berulang tiap 30 m
    const v = [], J = 30, U = 7, acuan = [[-.6, 8.25, .05], [.0, 8.3, .05], [.6, 8.2, .05], [-.35, 6.6, .5], [.1, 6.45, .75], [.3, 6.2, .9], [-.15, 5.9, 1.1], [.2, 6.7, .65], [0, 5.5, .8]]
    for (let u = 0; u < U; u++) for (const [x, y, l] of acuan) for (let i = 0; i < 10; i++) for (const k of [i, i + 1]) { const f = k / 10; v.push(x, y - 4 * l * f * (1 - f), -(u + f) * J) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); this.kabel = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#1b1a20' })); this.kabel.position.set(-JALAN / 2 - .75, 0, 0); this.kabel.frustumCulled = false; this.a.add(this.kabel)
  }
  buatPenanda() {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.25, 'rgba(255,255,255,.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 4, 64)
    const P = this.penanda = new T.Group(); this.a.add(P)
    this.tabung = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 4.2, 32, 1, true), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: '#ff2f92', transparent: true, side: T.DoubleSide, depthWrite: false, fog: false })); this.tabung.position.y = 2.1; this.tabung.scale.z = 2.2
    this.matCat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: true }); const q = new T.PlaneGeometry(3, 8); q.rotateX(-Math.PI / 2); this.cat = new T.Mesh(q, this.matCat); this.cat.position.y = .02
    const { tek, geo } = this.aset; this.paket = new T.Mesh(geo.pesanan, new T.MeshLambertMaterial({ map: tek.pesanan, emissive: '#3a1020' })); this.paket.scale.setScalar(1.9)
    const pin = new T.Shape(); pin.moveTo(0, -1); pin.bezierCurveTo(-.2, -.45, -.72, -.2, -.72, .32); pin.absarc(0, .32, .72, Math.PI, 0, true); pin.bezierCurveTo(.72, -.2, .2, -.45, 0, -1); const lb = new T.Path(); lb.absarc(0, .32, .27, 0, Math.PI * 2); pin.holes.push(lb)
    this.pin = new T.Mesh(new T.ExtrudeGeometry(pin, { depth: .28, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 14 }), new T.MeshLambertMaterial({ color: '#ffc31a', emissive: '#7a5200' })); this.pin.geometry.translate(0, 0, -.14)
    P.add(this.tabung, this.cat, this.paket, this.pin); this.catTulis = {}
    for (const [k, w] of [['AMBIL', '#ff2f92'], ['ANTAR', '#ffc31a']]) { const c = document.createElement('canvas'); c.width = 256; c.height = 640; const x = c.getContext('2d'); x.fillStyle = w; x.textAlign = 'center'; x.font = '900 82px Bowlby, sans-serif'; x.save(); x.translate(128, 420); x.scale(.78, 2.1); x.fillText(k, 0, 0); x.restore(); x.lineWidth = 26; x.strokeStyle = w; for (let i = 0; i < 2; i++) { x.beginPath(); x.moveTo(60, 150 - i * 62 + 40); x.lineTo(128, 90 - i * 62 + 40); x.lineTo(196, 150 - i * 62 + 40); x.stroke() } this.catTulis[k] = new T.CanvasTexture(c); this.catTulis[k].colorSpace = T.SRGBColorSpace }
  }
  buatHujan() {                                   // garis air jatuh, dihitung di kartu grafis
    const N = 700, p = new Float32Array(N * 6), u = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = (Math.random() - .5) * 26, y = Math.random() * 14, z = -Math.random() * 34 + 7; p.set([x, y, z, x, y, z], i * 6); u[i * 2 + 1] = 1 }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('ujung', new T.BufferAttribute(u, 1)); this.uH = { w: { value: 0 }, k: { value: 0 }, v: { value: 0 } }
    this.garisHujan = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.uH, vertexShader: 'attribute float ujung;uniform float w,v;varying float a;void main(){vec3 p=position;p.y=mod(p.y-w*19.,14.);p.z=mod(p.z+w*v*.0+27.,34.)-27.;p.y+=ujung*.75;p.z-=ujung*v*.03;a=ujung;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float k;varying float a;void main(){gl_FragColor=vec4(.86,.92,1.,k*(.15+.5*a));}' }))
    this.garisHujan.frustumCulled = false; this.garisHujan.visible = false; this.a.add(this.garisHujan); this.basah = 0; this.abu = new T.Color()
  }
  buatPartikel() {
    const N = 90; this.pt = { N, i: 0, p: new Float32Array(N * 3), v: new Float32Array(N * 3), c: new Float32Array(N * 3), u: new Float32Array(N), h: new Float32Array(N) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pt.p, 3)); g.setAttribute('color', new T.BufferAttribute(this.pt.c, 3)); this.titik = new T.InstancedMesh(new T.BoxGeometry(.13, .13, .13), new T.MeshBasicMaterial({ fog: false }), N); this.titik.frustumCulled = false; this.a.add(this.titik); this.tw = new T.Color()
  }
  semprot(x, y, z, n, warnaList, laju = 5) { const t = this.pt; for (let k = 0; k < n; k++) { const i = t.i = (t.i + 1) % t.N; t.p.set([x, y, z], i * 3); const a = Math.random() * 6.28, e = Math.random(); t.v.set([Math.cos(a) * laju * e, 2 + Math.random() * laju, Math.sin(a) * laju * e], i * 3); this.tw.set(warnaList[k % warnaList.length]); this.titik.setColorAt(i, this.tw); t.h[i] = 1 } if (this.titik.instanceColor) this.titik.instanceColor.needsUpdate = true }

  ulang(benih) { this.ac = acak(benih * 7 + 3); this.pinggir = [{ sisi: -1, s: -60, d: [] }, { sisi: 1, s: -60, d: [] }]; this.titikLama = null; this.sPenanda = 1e9 }
  isiPinggir(sm, titik, belakang = 24) {
    const r = this.ac, L = { warung: 5, ruko: 4.6, rumah: 10.4, rumahTingkat: 8.6, kios: 5.8, bakso: 2.6, kelapa: 5, mangga: 6.5, pisang: 4.5 }, dpn = { warung: 2.6, ruko: 7, rumah: 6.6, rumahTingkat: 7.6, kios: 2.3, bakso: -.5, kelapa: 4, mangga: 4.4, pisang: 3 }
    for (const P of this.pinggir) {
      while (P.d.length && P.d[0].s < sm - belakang) P.d.shift()
      while (P.s < sm + JAUH + 12) {
        let j
        if (titik && titik.no !== P.no && P.sisi === titik.sisi && P.s > titik.s - 7) { P.no = titik.no; if (P.s < titik.s + 9) { j = titik.fase === 'ambil' ? 'warung' : (titik.no % 2 ? 'rumah' : 'rumahTingkat'); const w = L[j]; P.d.push({ j, s: titik.s, x: P.sisi * (TEPI + (j === 'warung' ? 1.9 : dpn[j])), ry: -P.sisi * Math.PI / 2, sk: 1 }); P.s = Math.max(P.s, titik.s + w / 2 + .6); continue } }
        const zona = Math.floor(P.s / 260) % 3, u = r()
        j = zona === 1 ? (u < .22 ? 'rumah' : u < .42 ? 'rumahTingkat' : u < .6 ? 'mangga' : u < .78 ? 'pisang' : u < .92 ? 'kelapa' : 'kios') : (u < .5 ? 'ruko' : u < .6 ? 'warung' : u < .7 ? 'kios' : u < .78 ? 'mangga' : u < .86 ? 'kelapa' : u < .93 ? 'rumahTingkat' : 'bakso')
        const n = j === 'ruko' ? 1 + Math.floor(r() * 3) : 1
        for (let i = 0; i < n; i++) { const w = L[j]; P.d.push({ j, s: P.s + w / 2, x: P.sisi * (TEPI + dpn[j] + (j === 'ruko' ? .1 : r() * .8)), ry: ['kelapa', 'mangga', 'pisang'].includes(j) ? r() * 6.28 : -P.sisi * Math.PI / 2, sk: ['kelapa', 'mangga', 'pisang'].includes(j) ? .8 + r() * .35 : 1, w: j === 'ruko' ? ['#ffffff', '#ffd2a6', '#ffc2cb', '#bfe6dc', '#ffeb9c', '#c3dcff'][Math.floor(r() * 6)] : null }); P.s += w }
        // pohon di belakang supaya cakrawala tidak kosong
        if (r() < .55) P.d.push({ j: r() < .6 ? 'mangga' : 'kelapa', s: P.s - 2, x: P.sisi * (TEPI + 17 + r() * 8), ry: r() * 6.28, sk: 1.1 + r() * .5 })
        P.s += .5 + r() * 2.2
      }
    }
  }
  letak(k, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) { this.p.set(x, y, z); this.q.setFromEuler(this.e.set(rx, ry, rz)); this.sk.setScalar(s); return this.mt.compose(this.p, this.q, this.sk) }
  suasana(s) {
    const f = s / LAMA, i = Math.max(0, Math.floor(f)), h = Math.min(1, Math.max(0, (f - i - .7) / .3)), A = LANGIT[i % 4], B = LANGIT[(i + 1) % 4], t = h * h * (3 - 2 * h), c = this.uL
    c.atas.value.lerpColors(A.atas, B.atas, t); c.bawah.value.lerpColors(A.bawah, B.bawah, t); c.sinar.value.lerpColors(A.sinar, B.sinar, t); c.arah.value.lerpVectors(A.arah, B.arah, t).normalize(); const L = this.lampu = A.lampu + (B.lampu - A.lampu) * t; c.malam.value = Math.max(0, (L - .3) / .7)
    this.a.fog.color.copy(c.bawah.value); this.sinar.color.copy(c.sinar.value); this.sinar.intensity = A.kuat + (B.kuat - A.kuat) * t; this.hemi.color.lerpColors(A.langit, B.langit, t); this.hemi.groundColor.lerpColors(A.tanah, B.tanah, t); this.hemi.intensity = A.isi + (B.isi - A.isi) * t
    const b = this.basah; if (b > 0) {              // mendung
      const t = 1 - L * .8, r = b * .82; this.abu.setRGB(.36 * t + .02, .41 * t + .03, .48 * t + .06); c.atas.value.lerp(this.abu, r); this.abu.multiplyScalar(1.35); c.bawah.value.lerp(this.abu, r); c.sinar.value.multiplyScalar(1 - b * .8); this.a.fog.color.copy(c.bawah.value); this.sinar.intensity *= 1 - b * .68; this.hemi.intensity *= 1 - b * .22 }
    this.jalan.material.color.setScalar(1 - b * .42); this.trotoarKn.material.color.setScalar(1 - b * .25); this.trotoarKr.material.color.setScalar(1 - b * .25)
    this.sinar.position.copy(c.arah.value).multiplyScalar(50); this.sinar.position.z -= 9; this.sinar.target.position.set(0, 0, -9)
    this.kota.material.color.copy(c.bawah.value).lerp(c.atas.value, .33); this.sorot.material.opacity = L * .75
    for (const k of ['warung', 'ruko', 'rumah', 'rumahTingkat']) { const m = this.k[k].m[0].material; m.emissiveMap ??= m.map; m.emissive.set('#ffb45e'); m.emissiveIntensity = L * (k === 'warung' ? .5 : .16) }
  }
  lukis(d, dt, kamera) {
    this.waktu += dt; const w = this.waktu, s = d.s, K = this.k, hj = d.hujan > 0 && !d.menu ? Math.min(1, d.hujan / 1.2) : 0; this.basah += (hj - this.basah) * Math.min(1, dt * 1.8); if (this.basah < .004) this.basah = 0
    this.garisHujan.visible = this.basah > .02; this.garisHujan.position.x = d.x * .6; this.uH.w.value = w; this.uH.k.value = this.basah; this.uH.v.value = d.v || 0; this.suasana(s + (d.awalSuasana || 0))
    const { tek } = this.aset
    // tekstur bergulir: v bertambah ke arah pemain, jadi geser sesuai jarak
    tek.jalan.offset.y = (s / 21.6) % 1; tek.trotoar.offset.y = (s / 3) % 1; tek.tanah.offset.y = (s / 9) % 1; this.uL.geser.value = w * .004
    if (d.pesan) this.isiPinggir(s, d.pesan, d.menu ? 75 : 24); for (const k in K) K[k].mulai()
    for (const dekat of [1, 0]) for (const P of this.pinggir) for (const b of P.d) if (b.s - s < JAUH + 8 && b.s - s > (d.menu ? -75 : -20) && (b.s - s < 48) == dekat) K[b.j].taruh(this.letak(b, b.x, b.j === 'bakso' ? .14 : .08, -(b.s - s), b.ry, b.sk), b.w ? this.tw.set(b.w) : K[b.j].m[0].instanceColor ? this.tw.set('#fff') : null)
    const J = 30, o = s % J; for (let i = d.menu ? -2 : 0; i < 7; i++) K.tiang.taruh(this.letak(0, -JALAN / 2 - .75, .1, -(i * J - o), 0)); this.kabel.position.z = o
    const cat = ['#ffffff', '#c9ccd2', '#3a3d45', '#c4453a', '#7fa7c9', '#d9c7a2'], catA = ['#ffffff', '#fff2c4', '#d7f0ff', '#ffffff', '#ffd9d0', '#ffffff']
    for (const k of [...d.kendaraan].sort((a, b) => a.s - b.s)) {
      const z = -(k.s - s); if (z < -JAUH || z > 16) continue; const goyang = Math.sin(w * 9 + k.id) * .012, belok = k.pindah ? (JALUR[k.lajur] - k.x) : 0, ry = Math.max(-.16, Math.min(.16, -belok * .14)), rz = k.tipe === 'emak' ? Math.max(-.3, Math.min(.3, -belok * .2)) + Math.sin(w * 3 + k.id) * .035 : 0
      K[k.tipe].taruh(this.letak(0, k.x, k.tipe === 'emak' ? 0 : goyang, z, ry, 1, 0, rz), this.tw.set(k.tipe === 'mobil' ? cat[k.warna] : k.tipe === 'emak' ? '#ffffff' : catA[k.warna]))
      if (z > -90) { const L = { angkot: [.7, .62, 1.96], pikap: [.75, .6, 2.2], bus: [1.15, .75, 6.1], mobil: [.95, .95, 2.42], emak: [.17, .72, .8] }[k.tipe]
        if (this.lampu > .2 && k.tipe !== 'emak') for (const q of [-1, 1]) K.rem.taruh(this.letak(0, k.x + q * L[0], L[1], z + L[2] + .03))
        if (k.sein && Math.sin(w * 16) > -.2) { if (k.tipe === 'emak') { K.sein.taruh(this.letak(0, k.x - .2, .72, z + 1, 0, 1.5)); continue } K.sein.taruh(this.letak(0, k.x - L[0], L[1] + .2, z + L[2] + .06, 0, 1.9)); K.sein.taruh(this.letak(0, k.x - L[0] - .12, L[1] + .5, z - L[2] * .7, 0, 1.4)) } }
    }
    for (const q of d.statis) { const z = -(q.s - s); if (z < -JAUH) continue
      if (q.jenis === 'hajatan') { K.tenda.taruh(this.letak(0, q.x, .01, z)); continue }
      if (q.jenis === 'ayam') { const jln = q.s - s < 62; K.ayam.taruh(this.letak(0, q.x, q.kena ? Math.max(0, Math.sin(Math.min(1, (q.lama = (q.lama || 0) + dt) / .8) * Math.PI)) * 1.5 : jln ? Math.abs(Math.sin(w * 13 + q.id)) * .07 : 0, z, -q.arah * Math.PI / 2 + (jln ? Math.sin(w * 9 + q.id) * .16 : q.id), 1.25, 0, jln ? Math.sin(w * 13 + q.id) * .1 : 0)); continue }
      if (q.jenis === 'lubang') K.lubang.taruh(this.letak(0, q.x, .012, z, q.putar)); else { K.galian.taruh(this.letak(0, q.x, 0, z)); K.kerucut.taruh(this.letak(0, q.x - 1.05, 0, z + 1.3)); K.kerucut.taruh(this.letak(0, q.x + 1.05, 0, z + 1.3)); if (q.kena) q.jatuh = 1 } }
    for (const c of d.koin) { const z = -(c.s - s); if (z < -JAUH) continue; if (c.nasi) K.nasi.taruh(this.letak(0, c.x, .75 + Math.sin(w * 4) * .12, z, w * 2, 1.25)); else if (c.teh) K.esteh.taruh(this.letak(0, c.x, .55 + Math.sin(w * 4) * .12, z, w * 2, 1.5)); else K.koin.taruh(this.letak(0, c.x, .85 + Math.sin(w * 4 + c.s) * .07, z, w * 3.4 + c.s * .25, 1)) }
    if (d.anjing) {                               // lari di belakang motor: badan memantul, kaki berayun
      const a = d.anjing, l = w * 17, n = Math.abs(Math.sin(l * .5)) * .11, z = a.j, sk = 1.15, q = Math.max(-.4, Math.min(.4, (a.x - d.x) * .3)), tx = (x, zz) => a.x + (x * Math.cos(q) + zz * Math.sin(q)) * sk, tz = (x, zz) => z + (zz * Math.cos(q) - x * Math.sin(q)) * sk
      K.anjing.taruh(this.letak(0, a.x, n, z, q, sk, Math.sin(l) * .07)); K.ekor.taruh(this.letak(0, tx(0, .42), n + .60 * sk, tz(0, .42), q + Math.sin(w * 22) * .5, sk))
      for (const [x, zz, f] of [[-.09, -.29, 0], [.09, -.29, .5], [-.09, .29, 3.1], [.09, .29, 3.6]]) K.kakiAnjing.taruh(this.letak(0, tx(x, zz), n + .42 * sk, tz(x, zz), q, sk, Math.sin(l + f) * .85))
    }
    for (const k in K) K[k].selesai()
    // penanda pesanan
    const p = d.pesan, ada = p && p.s - s < JAUH && !d.menu; this.penanda.visible = !!ada
    if (ada) { const am = p.fase === 'ambil'; this.penanda.position.set(JALUR[p.lajur], 0, -(p.s - s)); this.tabung.material.color.set(am ? '#ff2f92' : '#ffc31a'); this.tabung.material.opacity = .72 + .2 * Math.sin(w * 6); this.matCat.map = this.catTulis[am ? 'AMBIL' : 'ANTAR']; this.cat.position.z = 7.5; this.paket.visible = am; this.pin.visible = !am; const b = am ? this.paket : this.pin; b.position.y = 3.1 + Math.sin(w * 3.2) * .22; b.rotation.y = w * 1.7 }
    // motor
    const mm = this.motor; mm.position.x = d.x; this.mx = (this.mx || 0) + ((d.vx || 0) * -.024 - (this.mx || 0)) * Math.min(1, dt * 13); this.miring.rotation.z = this.mx; this.miring.rotation.y = this.mx * .32
    this.miring.position.y = Math.sin(w * 31) * .006 * Math.min(1, d.v / 10) + (this.loncat > 0 ? Math.sin(this.loncat * Math.PI) * .22 : 0); this.miring.rotation.x = this.loncat > 0 ? Math.sin(this.loncat * 6.28) * .09 : 0; if (this.loncat > 0) this.loncat = Math.max(0, this.loncat - dt * 3)
    for (const r of this.roda) r.rotation.x -= d.v * dt / .285
    mm.visible = !(d.kebal > 0 && Math.sin(w * 28) > .35) || d.tamat || d.menu
    // serpihan
    const t = this.pt; for (let i = 0; i < t.N; i++) { if (t.h[i] > 0) { t.h[i] -= dt * 1.5; t.v[i * 3 + 1] -= 13 * dt; for (let a = 0; a < 3; a++) t.p[i * 3 + a] += t.v[i * 3 + a] * dt; t.p[i * 3 + 2] += d.v * dt * .45 } const q = Math.max(0, t.h[i]); this.titik.setMatrixAt(i, this.letak(0, t.p[i * 3], t.p[i * 3 + 1], t.p[i * 3 + 2], i + w * 6, q, i)) } this.titik.instanceMatrix.needsUpdate = true
    // kamera
    const g = this.guncang = Math.max(0, this.guncang - dt * 1.9), gx = (Math.random() - .5) * g * .5, gy = (Math.random() - .5) * g * .4, c = this.kam, tg = kamera || this.arahMain(d)
    const f = this.potong ? 1 : 1 - Math.exp(-dt * (tg.cepat || 7)); this.potong = false; this.kp ??= new T.Vector3(...tg.p); this.kt ??= new T.Vector3(...tg.t); this.kf = (this.kf ?? tg.f) + (tg.f - (this.kf ?? tg.f)) * f
    this.kp.lerp(this.p.set(...tg.p), f); this.kt.lerp(this.p.set(...tg.t), f); c.position.set(this.kp.x + gx, this.kp.y + gy, this.kp.z); c.lookAt(this.kt); if (Math.abs(c.fov - this.kf) > .01) { c.fov = this.kf; c.updateProjectionMatrix() }
    this.kubah.position.copy(c.position); this.kota.position.x = c.position.x; this.kota.position.z = c.position.z
    this.r.render(this.a, c)
  }
  arahMain(d) { const tegak = this.kam.aspect < 1, n = d.v / 25; if (d.anjing) return tegak ? { p: [d.x * .72, 5.9, 11.2], t: [d.x * .62, .4, -5], f: 62 + n * 7, cepat: 3.2 } : { p: [d.x * .55, 4.7, 10.2], t: [d.x * .5, .5, -6], f: 54 + n * 8, cepat: 3.2 }      // mundur supaya anjingnya kelihatan
    return tegak ? { p: [d.x * .78, 4.7, 8.3], t: [d.x * .62, .75, -7.5], f: 62 + n * 7 } : { p: [d.x * .6, 3.5, 6.6], t: [d.x * .5, 1, -8], f: 54 + n * 8 } }
  ukuran(w, h) { const px = Math.min(devicePixelRatio || 1, [1, 1.4, 1.9][this.mutu]); this.r.setPixelRatio(px); this.r.setSize(w, h, false); this.kam.aspect = w / h; this.kam.updateProjectionMatrix() }
  setMutu(m) { this.mutu = m; this.r.shadowMap.enabled = this.sinar.castShadow = m > 0; this.a.traverse(o => { if (o.material) o.material.needsUpdate = true }); this.ukuran(innerWidth, innerHeight) }
}
