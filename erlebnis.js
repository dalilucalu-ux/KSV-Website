// KSV-Startseite: rund 1500 Perlen bilden je Abschnitt eine andere Form (Logo, Schulen, Kreis, Themen, Zahl, Weg, Wort).
// Jede .platz-Fläche im HTML sagt, wo eine Form steht; das Scrollen baut die Perlen um. Nichts wird gespeichert oder gesendet.
import * as THREE from 'three';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], wurzel = document.documentElement;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Bedienung, auch ohne 3D ----------
const menue = $('.leiste details');
menue.addEventListener('click', (e) => { if (e.target.closest('a')) menue.open = false; });
addEventListener('pointerdown', (e) => { if (!menue.contains(e.target)) menue.open = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menue.open) { menue.open = false; $('summary', menue).focus(); } });
$$('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); $('.meldung', f).textContent = f.dataset.demo; }));
$$('.person button').forEach((b) => { const seiten = (um) => { b.setAttribute('aria-pressed', um); $('.vorn', b).setAttribute('aria-hidden', um); $('.hinten', b).setAttribute('aria-hidden', !um); }; seiten(false); b.addEventListener('click', () => seiten(b.getAttribute('aria-pressed') !== 'true')); });
{ // Vorstand: Karten schieben, Ränder drehen sich weg
  const reihe = $('.personen'), karten = $$('.person');
  const neigen = () => { if (ruhig) return; const m = reihe.clientWidth / 2; const w = karten.map((k) => (k.offsetLeft - reihe.scrollLeft + k.offsetWidth / 2 - m) / m); karten.forEach((k, i) => { const d = Math.max(-1.4, Math.min(1.4, w[i])); k.style.setProperty('--k', `${-d * 24}deg`); k.style.setProperty('--t', `${-Math.abs(d) * 90}px`); }); };
  reihe.addEventListener('scroll', neigen, { passive: true }); addEventListener('resize', neigen); neigen();
  $$('.pfeile button').forEach((b) => b.addEventListener('click', () => reihe.scrollBy({ left: b.dataset.weg * (karten[1].offsetLeft - karten[0].offsetLeft), behavior: ruhig ? 'auto' : 'smooth' })));
}
{ // Zettel verschieben (Maus und Stift)
  let oben = 1;
  $$('.wand li').forEach((z) => { let x = 0, y = 0, sx, sy; z.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.button) return; sx = e.clientX - x; sy = e.clientY - y; z.setPointerCapture(e.pointerId); z.classList.add('zieht'); z.style.zIndex = ++oben; });
    z.addEventListener('pointermove', (e) => { if (!z.classList.contains('zieht')) return; x = e.clientX - sx; y = e.clientY - sy; z.style.setProperty('--x', x + 'px'); z.style.setProperty('--y', y + 'px'); });
    for (const t of ['pointerup', 'pointercancel']) z.addEventListener(t, () => z.classList.remove('zieht')); });
}

try { await starten(); } catch (e) { console.warn('Ohne 3D:', e); wurzel.classList.remove('drei'); $('#buehne')?.remove(); $$('.grund').forEach((g) => g.remove()); }

async function starten() {
  const klein = Math.min(innerWidth, screen.width) < 761, N = 1500, E = 100; // 100 px sind eine Einheit
  const klemm = (x) => x < 0 ? 0 : x > 1 ? 1 : x, weich = (x) => { x = klemm(x); return x * x * (3 - 2 * x); };
  let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const leinwand = renderer.domElement; leinwand.id = 'buehne'; leinwand.setAttribute('aria-hidden', 'true');
  const logo = new Image(); logo.src = 'assets/ksv-logo.png';
  await Promise.all([logo.decode(), document.fonts.load('80px "KSV Sans"'), document.fonts.load('500 18px Outfit')]);

  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(28, 1, .5, 200);
  szene.add(new THREE.HemisphereLight(0xffffff, 0xcfdcc8, 1.5));
  const sonne = new THREE.DirectionalLight(0xfff6e0, 2.3); sonne.position.set(-5, 9, 14); szene.add(sonne, sonne.target);
  const perlen = new THREE.InstancedMesh(new THREE.SphereGeometry(1, klein ? 14 : 20, klein ? 10 : 14), new THREE.MeshStandardMaterial({ roughness: .34, envMap: new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture, envMapIntensity: .55 }), N);
  perlen.frustumCulled = false; perlen.instanceMatrix.setUsage(THREE.DynamicDrawUsage); perlen.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); szene.add(perlen);
  const schatten = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: 0x0b2a1f, opacity: .13 })); schatten.position.z = -.75;
  if (!klein) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.radius = 5; sonne.shadow.bias = -.001; perlen.castShadow = true; schatten.receiveShadow = true; szene.add(schatten); }
  document.body.prepend(leinwand);
  leinwand.addEventListener('webglcontextlost', () => { wurzel.classList.remove('drei'); leinwand.remove(); $$('.grund').forEach((g) => g.remove()); });

  // ---------- Formen ----------
  const FARBE = {}; for (const [n, h] of Object.entries({ gruen: '#07724a', gelb: '#fcc314', hell: '#f3f6e6', linde: '#a9cf5f', blass: '#cfdcc9', tinte: '#16352a', holz: '#a8743a' })) { const c = new THREE.Color(h); FARBE[n] = [c.r, c.g, c.b]; }
  const rgb = new THREE.Color();
  // Zeichnung abtasten: versetztes Raster, so dicht, dass die Perlen gerade reichen
  function tasten(malen, b, h, max = N) {
    const q = 2, c = document.createElement('canvas'); c.width = Math.max(2, b * q); c.height = Math.max(2, h * q); const x = c.getContext('2d', { willReadFrequently: true }); x.scale(q, q); malen(x, b, h);
    const d = x.getImageData(0, 0, c.width, c.height).data; let voll = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 128) voll++;
    if (!voll) return [[0, 0, 0, 0, 0, 0, 0]];
    let a = Math.sqrt(voll * 4 / q / q / max / .866), p; 
    do { p = []; const zh = a * .866; for (let z = 0, y = zh / 2; y < h; y += zh, z++) for (let u = (z % 2 ? a : a / 2); u < b; u += a) { const i = ((y * q | 0) * c.width + (u * q | 0)) * 4; if (d[i + 3] > 128) { rgb.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, THREE.SRGBColorSpace); p.push([u - b / 2, y - h / 2, 0, a * .485, rgb.r, rgb.g, rgb.b]); } } a *= 1.015; } while (p.length > max);
    return p;
  }
  const kugel = (x, y, r, f, z = 0) => [x, y, z, r, ...FARBE[f]];
  const strecke = (p, x0, y0, x1, y1, ab, r, f, rand = 0) => { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round((l - 2 * rand) / ab)); for (let i = 0; i <= n; i++) { const t = (rand + (l - 2 * rand) * i / n) / l; p.push(kugel(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, f)); } };
  function schrift(text, b, h, f) { return tasten((x) => { let g = h * 1.1; x.font = `${g}px "KSV Sans"`; x.letterSpacing = '0px'; const w = x.measureText(text).width; g = Math.min(g, g * b * .98 / w); x.font = `${g}px "KSV Sans"`; x.fillStyle = f; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(text, b / 2, h / 2 + g * .33); }, b, h); }

  const STAEDTE = [['Castrop-Rauxel', 7.311, 51.549], ['Datteln', 7.342, 51.654], ['Dorsten', 6.964, 51.660], ['Gladbeck', 6.986, 51.571], ['Haltern am See', 7.182, 51.742], ['Herten', 7.136, 51.596], ['Marl', 7.090, 51.657], ['Oer-Erkenschwick', 7.250, 51.643], ['Recklinghausen', 7.198, 51.614], ['Waltrop', 7.397, 51.624]];
  const karte = $('.karte'), info = $('.stadtinfo'); let gewaehlt = -1;
  const knoepfe = STAEDTE.map(([name], i) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'stadt' + (/Oer|Haltern|Datteln/.test(name) ? ' oben' : /Reck/.test(name) ? ' rechts' : ''); k.setAttribute('aria-pressed', 'false'); k.innerHTML = '<span></span>'; k.firstChild.textContent = name; karte.append(k);
    k.addEventListener('click', () => { gewaehlt = gewaehlt === i ? -1 : i; knoepfe.forEach((o, j) => o.setAttribute('aria-pressed', j === gewaehlt)); info.hidden = gewaehlt < 0; if (gewaehlt >= 0) { info.innerHTML = '<b></b>Welche Schülervertretungen hier mitmachen, tragen wir noch ein.'; info.firstChild.textContent = name; } bauen(platz.findIndex((p) => p.form === 'kreis')); wecken(); }); return k; });
  let wort = 'Mitreden';
  const MALEN = {
    logo: (b, h) => tasten((x) => { const s = Math.min(b / 745, h / 672); x.translate(b / 2, h / 2); x.scale(s, s); x.drawImage(logo, -517, -379); }, b, h).map((p) => { p[2] = p[4] > .6 ? p[3] * 1.7 : 0; return p; }),
    svs: (b, h) => { const p = [], sp = 9, ze = 8, a = Math.min(b / sp, h / ze * 1.12), zh = a * .87; for (let i = 0; i < 67; i++) { const z = i / sp | 0, s = i % sp; p.push(kugel((s - (sp - 1) / 2 + (z % 2 ? .25 : -.25)) * a, (z - (ze - 1) / 2) * zh, a * .43, i < 36 ? (i % 4 === 1 ? 'gelb' : 'gruen') : 'blass')); } return p; },
    kreis: (b, h) => {
      const p = [], s = Math.min((b - (klein ? 76 : 150)) / .269, (h - 70) / .193 / (klein ? 1.5 : 1)), sy = Math.min(s * (klein ? 1.75 : 1.15), (h - 70) / .193), o = STAEDTE.map(([, l, w]) => [(l - 7.1805) * .62 * s, -(w - 51.6455) * sy]), r = klein ? 12 : 21;
      const drin = [8], k = []; while (drin.length < 10) { let m = 1e9, w; for (const a of drin) for (let c = 0; c < 10; c++) { const l = Math.hypot(o[a][0] - o[c][0], o[a][1] - o[c][1]); if (!drin.includes(c) && l < m) { m = l; w = [a, c]; } } drin.push(w[1]); k.push(w); }
      for (const [a, c] of [...k, [4, 6], [0, 9], [3, 5], [4, 7], [2, 3]]) { const an = a === gewaehlt || c === gewaehlt; strecke(p, ...o[a], ...o[c], klein ? 7 : 10.5, klein ? 2.4 : an ? 4.4 : 3.2, an ? 'gelb' : 'linde', r * 1.35); }
      o.forEach(([x, y], i) => { p.push(kugel(x, y, i === gewaehlt ? r * 1.4 : r, i === gewaehlt ? 'gelb' : 'hell', i === gewaehlt ? 30 : 8)); knoepfe[i].style.left = x + b / 2 + 'px'; knoepfe[i].style.top = y + h / 2 + 'px'; }); return p; },
    baum: (b, h) => tasten((x) => { const s = Math.min(b, h) / 100; x.translate(b / 2, h / 2); x.scale(s, s); x.fillStyle = '#a8743a'; x.beginPath(); x.moveTo(-5, 48); x.quadraticCurveTo(-3, 20, -4, 5); x.lineTo(4, 5); x.quadraticCurveTo(3, 20, 6, 48); x.fill(); x.fillStyle = '#07724a'; for (const [u, v, r] of [[-22, 0, 18], [22, -2, 18], [0, 4, 15], [-13, -22, 19], [14, -24, 19], [0, -32, 16]]) { x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); } x.fillStyle = '#fcc314'; for (const [u, v] of [[-24, 3], [18, -6], [-8, -27], [24, -28], [2, 6]]) { x.beginPath(); x.arc(u, v, 3.6, 0, 7); x.fill(); } }, b, h).map((p) => { p[2] = Math.cos(p[0] / Math.min(b, h) * 3) * 55 * (p[4] > .3 && p[5] < .3 ? 0 : 1); return p; }),
    gleich: (b, h) => tasten((x) => { const s = Math.min(b / 110, h / 74); x.translate(b / 2, h / 2); x.scale(s, s); x.fillStyle = '#07724a'; x.beginPath(); x.roundRect(-50, -30, 100, 22, 11); x.fill(); x.fillStyle = '#fcc314'; x.beginPath(); x.roundRect(-50, 8, 100, 22, 11); x.fill(); }, b, h),
    rad: (b, h) => { const s = Math.min(b / 176, h / 116), p = [], ab = 3.4 * s, r = 1.6 * s, L = (...a) => strecke(p, ...a.slice(0, 4).map((v) => v * s), ab, r, a[4]);
      for (const cx of [-47, 47]) { for (const [q, f] of [[36, 'tinte'], [32.4, 'tinte']]) { const n = Math.round(6.283 * q / 3.4); for (let i = 0; i < n; i++) p.push(kugel((cx + q * Math.cos(i / n * 6.283)) * s, (18 + q * Math.sin(i / n * 6.283)) * s, r, f)); } for (let i = 0; i < 8; i++) L(cx + 6 * Math.cos(i * .785), 18 + 6 * Math.sin(i * .785), cx + 28 * Math.cos(i * .785), 18 + 28 * Math.sin(i * .785), 'blass'); p.push(kugel(cx * s, 18 * s, 4 * s, 'gelb')); }
      for (const d of [0, 2.9]) { L(-47, 18 - d, -8, 20 - d, 'gruen'); L(-47 + d, 18, -20 + d, -28, 'gruen'); L(-20 + d, -28, -8 + d, 20, 'gruen'); L(-20, -28 + d, 32, -32 + d, 'gruen'); L(-8 + d, 20, 33 + d, -30, 'gruen'); L(47 + d, 18, 31 + d, -42, 'gelb'); }
      L(-20, -28, -23, -40, 'tinte'); for (const d of [0, 3]) L(-34, -42 - d, -12, -42 - d, 'tinte'); L(31, -42, 28, -48, 'tinte'); for (const d of [0, 3]) L(28, -48 - d, 46, -50 - d, 'tinte'); L(-8, 20, -2, 32, 'tinte'); p.push(kugel(-8 * s, 20 * s, 6.5 * s, 'gelb', 6)); return p; },
    zahl: (b, h) => schrift('140+', b, h, '#07724a'),
    weg: (b, h) => { const p = [], hoch = h > b * 1.5, L = hoch ? h : b, q = hoch ? b : h, st = L / 5, m = (k) => (k - 2) * st, R = Math.min(st * .3, q * .36), P = (k, a, c, r, f, z) => p.push(hoch ? kugel(c, m(k) + a, r, f, z) : kugel(m(k) + a, c, r, f, z));
      const rund = (k, n, r, f) => { for (let i = 0; i < n; i++) { const w = i * 2.39996, e = Math.sqrt((i + .5) / n) * R; P(k, e * Math.cos(w), e * Math.sin(w), r, typeof f === 'string' ? f : f(i)); } };
      rund(0, 67, R * .1, (i) => i % 3 ? 'gruen' : 'gelb'); rund(1, 24, R * .15, 'gelb'); for (let i = 0; i < 26; i++) P(2, R * .86 * Math.cos(i / 26 * 6.283), R * .86 * Math.sin(i / 26 * 6.283), R * .1, i % 2 ? 'gruen' : 'gelb'); P(2, 0, 0, R * .3, 'gruen'); rund(3, 10, R * .2, 'gruen'); for (let i = 0; i < 3; i++) P(3, R * 1.02 * Math.cos(i * 2.094 - 1.57), R * 1.02 * Math.sin(i * 2.094 - 1.57), R * .15, 'gelb'); P(4, 0, 0, R * .82, 'gelb', 10);
      for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { const a = R * 1.25 + (st - 2.5 * R) * i / 8; P(k, a, 0, Math.max(1.8, R * .045), 'tinte'); } return p; },
    wort: (b, h) => schrift(wort, b, h, '#16352a'),
  };

  // ---------- Plätze ----------
  const platz = $$('.platz').map((el) => ({ el, form: el.dataset.form, d: new Float32Array(N * 7) }));
  const folge = Array.from({ length: N }, () => [zufall(), zufall() * 2 - 1, zufall() * 2 - 1, zufall()]);
  function bauen(i) {
    const o = platz[i], p = MALEN[o.form](o.b, o.h), n = Math.min(p.length, N); o.n = n;
    // von links nach rechts sortiert, damit die Perlen in Ruhe ziehen statt zu wirbeln; überzählige verschwinden in einer anderen
    p.sort((a, b) => a[0] + a[1] * .35 - b[0] - b[1] * .35);
    for (let k = 0; k < N; k++) { const j = k * n / N | 0, erste = k === Math.ceil(j * N / n), s = p[j], a = k * 7; o.d[a] = s[0] / E; o.d[a + 1] = -s[1] / E; o.d[a + 2] = s[2] / E; o.d[a + 3] = erste ? s[3] / E : 0; o.d[a + 4] = s[4]; o.d[a + 5] = s[5]; o.d[a + 6] = s[6]; }
  }
  let VW = 0, VH = 0, breiteAlt = 0;
  function messen() {
    VW = wurzel.clientWidth; VH = leinwand.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, klein ? 2 : 1.75)); renderer.setSize(VW, VH, false);
    const H = VH / E, W = VW / E; kamera.aspect = W / H; kamera.position.set(0, 0, H / 2 / Math.tan(14 * Math.PI / 180)); kamera.far = kamera.position.z + 20; kamera.updateProjectionMatrix();
    schatten.scale.set(W * 1.3, H * 1.3, 1); Object.assign(sonne.shadow.camera, { left: -W * .62, right: W * .62, top: H * .68, bottom: -H * .68, near: 1, far: 60 }); sonne.shadow.camera.updateProjectionMatrix();
    const y0 = scrollY; platz.forEach((o, i) => { const r = o.el.getBoundingClientRect(); o.cx = r.left + r.width / 2; o.cy = r.top + y0 + r.height / 2; const neu = o.b !== r.width || o.h !== r.height; o.b = r.width; o.h = r.height; if (neu) bauen(i); });
    gruende.forEach((g) => { g.y = g.el.getBoundingClientRect().top + y0; }); wecken();
  }

  // ---------- Gründe: aus einer Perle wird die nächste Fläche ----------
  const TON = { gruen: '#0a6a47', linde: '#dcebc0', hell: '#f4f7f1', gelb: '#fcc314' };
  const gruende = $$('[data-grund]').map((el, i) => { const f = document.createElement('div'); f.className = 'grund'; f.style.background = TON[el.dataset.grund]; leinwand.before(f); return { el, f, y: 0, x: [.72, .25, .7, .3, .62][i % 5], alt: '' }; });
  function gruenden(s) {
    gruende.forEach((g, i) => {
      const oben = g.y - s, naechster = gruende[i + 1], ganz = naechster && naechster.y - s < -VH * .1; let c;
      if (oben > VH || ganz) c = ''; else { const t = klemm((VH - oben) / (VH * .8)), r = ruhig ? 1e5 : VW * .09 * Math.pow(160, t); c = t >= 1 ? 'inset(0)' : `circle(${r.toFixed(0)}px at ${(g.x * 100).toFixed(0)}% ${(oben + r).toFixed(0)}px)`; if (ruhig) c = `inset(${Math.max(0, oben).toFixed(0)}px 0 0 0)`; }
      if (c !== g.alt) { g.alt = c; g.f.style.visibility = c ? 'visible' : 'hidden'; if (c) g.f.style.clipPath = c; }
    });
  }

  // ---------- Bild ----------
  const off = new Float32Array(N * 3), v = new Float32Array(N * 3), M = perlen.instanceMatrix.array, C = perlen.instanceColor.array;
  let mx = 1e5, my = 1e5, stoss = 0, px = 0, py = 0, tx = 0, ty = 0, laeuft = false, zuletzt = 0, wach = 0, beginn = performance.now(), altS = -1;
  const wecken = (ms = 900) => { wach = Math.max(wach, performance.now() + ms); if (!laeuft) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(bild); } };
  function bild(jetzt) {
    const dt = Math.min(.033, Math.max(.001, (jetzt - zuletzt) / 1000)); zuletzt = jetzt; const s = scrollY; gruenden(s);
    const mitte = s + innerHeight / 2; let k = 0; while (k < platz.length - 1 && mitte > platz[k + 1].cy) k++;
    const A = platz[k], B = platz[Math.min(k + 1, platz.length - 1)], luecke = Math.max(1, B.cy - A.cy), halb = Math.min(.36, innerHeight * .36 / luecke);
    let t = B === A ? 0 : klemm(((mitte - A.cy) / luecke - .5 + halb) / (2 * halb)); if (mitte < A.cy) t = 0; if (ruhig) t = t < .5 ? 0 : 1;
    const ein = ruhig ? 1 : klemm((jetzt - beginn) / 2600);
    px += (tx - px) * Math.min(1, dt * 5); py += (ty - py) * Math.min(1, dt * 5);
    const ax = (A.cx - VW / 2) / E, ay = -(A.cy - s - VH / 2) / E, bx = (B.cx - VW / 2) / E, by = -(B.cy - s - VH / 2) / E, da = A.d, db = B.d, sicht = VH / E / 2 + 2, kx = px * .22, ky = py * .16;
    let unruhe = 0; const weit = luecke > innerHeight * 1.3; const R = klein ? .75 : .85;
    for (let i = 0; i < N; i++) {
      const f = folge[i], a = i * 7, q = i * 3, u = t <= 0 ? 0 : t >= 1 ? 1 : weich(t * 1.45 - f[0] * .45), w = 1 - u, bogen = Math.sin(u * Math.PI);
      let z = da[a + 2] * w + db[a + 2] * u, x = (ax + da[a]) * w + (bx + db[a]) * u, y = (ay + da[a + 1]) * w + (by + db[a + 1]) * u, g = da[a + 3] * w + db[a + 3] * u;
      if (bogen > .001) { x += bogen * f[1] * .7; y += bogen * f[2] * .7; z += bogen * f[3] * 1.6; g *= 1 - bogen * (weit ? 1 : .25); if (!weit && g < .025) g = Math.min(.025, bogen * .03) * (da[a + 3] + db[a + 3] > 0 ? 1 : 0); }
      if (ein < 1) { const e = 1 - Math.pow(1 - klemm(ein * 1.7 - f[0] * .7), 4), r = 1 - e; x += r * f[1] * VW / E * .55; y += r * (f[2] * VH / E * .5 + 1); z += r * f[3] * 5; g *= .35 + .65 * e; }
      if (!ruhig) {
        const ex = x + off[q] - mx, ey = y + off[q + 1] - my, l2 = ex * ex + ey * ey; let fx = -off[q] * 70, fy = -off[q + 1] * 70, fz = -off[q + 2] * 70;
        if (l2 < R * R) { const l = Math.sqrt(l2) + .001, n = (1 - l / R) * (stoss > 0 ? 260 : 46); fx += ex / l * n; fy += ey / l * n; fz += n * (.6 + f[3] * .6); }
        v[q] = (v[q] + fx * dt) * (1 - 7 * dt); v[q + 1] = (v[q + 1] + fy * dt) * (1 - 7 * dt); v[q + 2] = (v[q + 2] + fz * dt) * (1 - 7 * dt);
        off[q] += v[q] * dt; off[q + 1] += v[q + 1] * dt; off[q + 2] += v[q + 2] * dt; unruhe += Math.abs(v[q]) + Math.abs(v[q + 1]) + Math.abs(v[q + 2]);
      }
      x += off[q] + kx * z; y += off[q + 1] + ky * z; z += off[q + 2]; if (y > sicht || y < -sicht) g = 0;
      const m = i * 16; M[m] = M[m + 5] = M[m + 10] = g; M[m + 15] = 1; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z;
      C[q] = da[a + 4] * w + db[a + 4] * u; C[q + 1] = da[a + 5] * w + db[a + 5] * u; C[q + 2] = da[a + 6] * w + db[a + 6] * u;
    }
    stoss = Math.max(0, stoss - dt); if (stoss === 0 && finger) { mx = my = 1e5; finger = false; }
    perlen.instanceMatrix.needsUpdate = perlen.instanceColor.needsUpdate = true; sonne.position.set(-5 + px * 2, 9 - py * 2, 14); renderer.render(szene, kamera);
    if (s !== altS) { altS = s; wach = Math.max(wach, jetzt + 250); }
    if (ein < 1 || jetzt < wach || unruhe > N * .012 || Math.abs(tx - px) + Math.abs(ty - py) > .004) requestAnimationFrame(bild); else laeuft = false;
  }
  let finger = false; const ort = (e) => { mx = (e.clientX - VW / 2) / E; my = -(e.clientY - VH / 2) / E; };
  addEventListener('scroll', () => wecken(200), { passive: true });
  if (!ruhig) {
    addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ort(e); tx = e.clientX / VW * 2 - 1; ty = e.clientY / VH * 2 - 1; wecken(200); }, { passive: true });
    document.addEventListener('pointerleave', () => { mx = my = 1e5; tx = ty = 0; wecken(); });
    addEventListener('click', (e) => { if (e.target.closest('a,button,input,textarea,label,summary') || !e.clientX) return; ort(e); stoss = .12; finger = !matchMedia('(hover: hover)').matches; wecken(); });
  }
  $('#wort').addEventListener('input', (e) => { wort = e.target.value.trim() || 'Mitreden'; const i = platz.findIndex((p) => p.form === 'wort'); const alt = platz[i].d.slice(); bauen(i); const neu = platz[i].d;
    if (!ruhig) for (let k = 0; k < N; k++) for (let j = 0; j < 3; j++) off[k * 3 + j] += alt[k * 7 + j] - neu[k * 7 + j]; wecken(); }); // von der alten Stelle zur neuen federn
  $('#wort').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });

  wurzel.classList.add('drei'); messen(); beginn = performance.now(); gruenden(scrollY);
  let warten; new ResizeObserver(() => { clearTimeout(warten); warten = setTimeout(messen, 80); }).observe(document.body); addEventListener('resize', () => { if (wurzel.clientWidth !== breiteAlt) { breiteAlt = wurzel.clientWidth; messen(); } });
  if (location.hash) $(location.hash)?.scrollIntoView();
}
