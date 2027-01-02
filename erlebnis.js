// KSV-Startseite: eine Kamerafahrt durch sechs Akte. Der Scrollstand steuert alles, jeder Übergang endet in einer
// Fläche, die zugleich der Grund des nächsten Akts ist. Nichts wird gespeichert oder gesendet.
import * as THREE from 'three';
import { GLTFLoader } from './assets/vendor/GLTFLoader.js';
import { TTFLoader } from './assets/vendor/TTFLoader.js';
import { Font } from './assets/vendor/FontLoader.js';
import { RoundedBoxGeometry } from './assets/vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './assets/vendor/RoomEnvironment.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const menue = $('.leiste details');
menue.addEventListener('click', (e) => { if (e.target.closest('a')) menue.open = false; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menue.open) { menue.open = false; $('summary', menue).focus(); } });
$$('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); $('.meldung', f).textContent = f.dataset.demo; }));

const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!ruhig) await starten().catch((e) => { console.warn('Ohne 3D:', e); document.documentElement.classList.remove('drei'); $('#buehne')?.remove(); $('.faser')?.remove(); });

async function starten() {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const klemm = (x) => Math.min(1, Math.max(0, x)), weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); }, misch = (a, b, t) => a + (b - a) * t;
  const feder = (t) => t <= 0 ? 0 : 1 - Math.exp(-6.5 * t) * Math.cos(11 * t);
  let saat = 11; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const F = { filz: 0x0d4431, papier: 0xf1eee0, gelb: 0xfcc314, strasse: 0x1d2b27, tinte: 0x12332a };

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const leinwand = renderer.domElement; leinwand.id = 'buehne'; leinwand.setAttribute('aria-hidden', 'true');
  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(35, 1, .05, 80), blick = V();
  const umgebung = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .03).texture;
  szene.add(new THREE.HemisphereLight(0xffffff, 0x8a9a86, 1.25));
  const sonne = new THREE.DirectionalLight(0xfff0d0, 2.1); sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .03; sonne.shadow.radius = 4;
  Object.assign(sonne.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); szene.add(sonne, sonne.target);

  const lader = new GLTFLoader();
  const [modelle, ttf] = await Promise.all([lader.loadAsync('assets/3d/modelle.glb'), new TTFLoader().loadAsync('assets/schrift/KSVHalle-Regular.ttf'), document.fonts.load('40px "KSV Halle"'), document.fonts.load('600 20px Outfit')]);
  const schrift = new Font(ttf), EM = schrift.data.resolution;
  const teil = (n) => modelle.scene.getObjectByName(n);
  modelle.scene.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.material.envMap = umgebung; m.material.envMapIntensity = /Laub|Pappe|Holz/.test(m.material.name) ? .15 : .5; m.material.side = THREE.DoubleSide; } });
  const stoff = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const netz = (g, m, e) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; e?.add(x); return x; };

  // Stofffasern: einmal gezeichnet, als Relief der Wand und als feines Gewebe über allem
  const faser = document.createElement('canvas'); faser.width = faser.height = 512;
  { const x = faser.getContext('2d'); for (let i = 0; i < 11000; i++) { const a = zufall() * 6.28, l = 4 + zufall() * 13, px = zufall() * 512, py = zufall() * 512, h = zufall() > .5 ? 255 : 0; x.strokeStyle = `rgba(${h},${h},${h},${.05 + zufall() * .1})`; for (const ox of [0, px > 490 ? -512 : px < 22 ? 512 : 0]) for (const oy of [0, py > 490 ? -512 : py < 22 ? 512 : 0]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); x.stroke(); } } }
  const gewebe = document.createElement('div'); gewebe.className = 'faser'; gewebe.style.cssText = `background:url(${faser.toDataURL()}) 0 0/340px;opacity:.2`;
  const grund = document.createElement('canvas'); grund.width = grund.height = 512; { const x = grund.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512); x.drawImage(faser, 0, 0); }
  const filzbild = new THREE.CanvasTexture(grund); filzbild.wrapS = filzbild.wrapT = THREE.RepeatWrapping; filzbild.repeat.set(1, 1); const wandbild = filzbild.clone(); wandbild.repeat.set(42, 28);

  const G = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(); szene.add(g); return g; });
  const schattenflaeche = (e, groesse = 90) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.ShadowMaterial({ opacity: .24, color: 0x12332a })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; e.add(m); return m; };
  let W = 16, breit = true; const H = 10, KZ = H / 2 / Math.tan(17.5 * Math.PI / 180);

  // ---------- Megafon ----------
  const megafon = teil('Megafon'); const loch = new THREE.Mesh(new THREE.CircleGeometry(.345, 40), new THREE.MeshBasicMaterial({ color: F.papier })); loch.rotation.x = -Math.PI / 2; loch.position.y = .06; megafon.add(loch);
  const lack = teil('Trichter').material, innen = teil('Innenwand').material, faerben = (a, b) => { lack.color.set(a); innen.color.set(b); };
  const ruf = new THREE.Group(); ruf.add(megafon);
  const richten = (g, a) => { const y = a.clone().normalize(), z = V(0, -1, 0).addScaledVector(y, y.y).normalize(); if (Math.abs(y.y) > .99) z.set(0, 0, 1); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
  const buchstabe = (() => { const c = new Map(); return (z) => { if (!c.has(z)) { const g = new THREE.ExtrudeGeometry(schrift.generateShapes(z, 1), { depth: .13, bevelEnabled: true, bevelThickness: .018, bevelSize: .012, bevelSegments: 2 }); g.computeBoundingBox(); const m = g.boundingBox.getCenter(V()); g.translate(-m.x, -.49, -.065); g.userData.m = m.x; c.set(z, g); } return c.get(z); }; })();
  const vorschub = (z) => (schrift.data.glyphs[z]?.ha ?? EM * .3) / EM * (schrift.generateShapes('H', 1) ? 1 : 1);
  const pappe = [stoff(F.papier, { roughness: .95, emissive: F.papier, emissiveIntensity: .16 }), stoff(0xc9c3a8)];

  // Akt 1: Wand und Buchstaben
  const wand = netz(new THREE.PlaneGeometry(240, 160), stoff(0x0c6b49, { map: wandbild, bumpMap: wandbild, bumpScale: 2, roughness: 1 }), G[0]); wand.castShadow = false;
  const zeichen = []; let rufzeit = 0;
  for (const z of 'STRUKTUREN SCHAFFEN. MITBESTIMMUNG WAGEN.') { const m = z === ' ' ? null : netz(buchstabe(z), pappe, G[0]); zeichen.push({ z, m, ziel: V(), dreh: (zufall() - .5) * .07, s: 1, heb: 0 }); }
  const achse = V(), fuss = V(); let mgr = 1;
  function setzen() {
    const worte = [[0, 10], [11, 20], [21, 34], [35, 41]], zeilen = breit ? [[0, 20], [21, 41]] : worte;
    const lang = (a, b) => zeichen.slice(a, b).reduce((s, o) => s + vorschub(o.z), 0), w = Math.max(...zeilen.map((z) => lang(...z)));
    const s = Math.min((W * (breit ? .9 : .9)) / w, breit ? 1.75 : 1.2), oben = H / 2 - (breit ? 1.35 : 1.5) - s * .5;
    zeilen.forEach(([a, b], i) => { let x = -lang(a, b) * s / 2; if (!breit) x = -W * .45; else x = -w * s / 2; for (let k = a; k < b; k++) { const o = zeichen[k], v = vorschub(o.z); if (o.m) { o.ziel.set(x + o.m.geometry.userData.m * s, oben - i * s * 1.2, .07 * s); o.s = s; o.m.scale.setScalar(s); } x += v * s; } });
  }

  // ---------- Akt 2: Kreiskarte ----------
  const STAEDTE = [['Castrop-Rauxel', 7.311, 51.549], ['Datteln', 7.342, 51.654], ['Dorsten', 6.964, 51.660], ['Gladbeck', 6.986, 51.571], ['Haltern am See', 7.182, 51.742], ['Herten', 7.136, 51.596], ['Marl', 7.090, 51.657], ['Oer-Erkenschwick', 7.250, 51.643], ['Recklinghausen', 7.198, 51.614], ['Waltrop', 7.397, 51.624]];
  const tisch = new THREE.Group(); G[1].add(tisch); schattenflaeche(G[1]);
  const saeule = new RoundedBoxGeometry(1, 1, 1, 3, .06); saeule.translate(0, .5, 0);
  const halt2 = $('.a2 .halt');
  const orte = STAEDTE.map(([name, lon, lat], i) => {
    const g = new THREE.Group(), m = netz(new THREE.CylinderGeometry(.5, .5, 1, 48).translate(0, .5, 0), [stoff(0x14805a), stoff(0x1a9166), stoff(0x0c5a3e)], g);
    const k = netz(new THREE.SphereGeometry(.17, 28, 20), new THREE.MeshStandardMaterial({ color: F.gelb, roughness: .25, envMap: umgebung, envMapIntensity: .6 }), g);
    g.position.set((lon - 7.18) * .62 * 31, 0, -(lat - 51.64) * 31); tisch.add(g); m.userData.stadt = i; k.userData.stadt = i;
    const el = document.createElement('button'); el.type = 'button'; el.className = 'stadt'; el.setAttribute('aria-expanded', 'false'); el.innerHTML = '<span></span><small>Die aktiven SVen und ihre Kontakte tragen wir hier noch ein.</small>'; el.firstChild.textContent = name; halt2.append(el);
    el.addEventListener('click', () => waehlen(i));
    return { g, m, k, el, heb: 0, an: false, h: .7 + (i * 37 % 10) * .06 };
  });
  const waehlen = (i) => { orte.forEach((o, k) => { o.an = k === i && !o.an; o.el.setAttribute('aria-expanded', o.an); }); wecken(900); };
  const garn = stoff(0xe9dfbf); const kanten = [];
  { const drin = [8]; while (drin.length < 10) { let b = null, w = 1e9; for (const a of drin) for (let c = 0; c < 10; c++) if (!drin.includes(c)) { const l = orte[a].g.position.distanceTo(orte[c].g.position); if (l < w) { w = l; b = [a, c]; } } drin.push(b[1]); kanten.push({ a: orte[b[0]], b: orte[b[1]], m: netz(new THREE.BufferGeometry(), garn, tisch) }); } for (const [a, c] of [[4, 6], [0, 9], [3, 5]]) kanten.push({ a: orte[a], b: orte[c], m: netz(new THREE.BufferGeometry(), garn, tisch) }); }

  // ---------- Akt 3: Vorstandskarten ----------
  schattenflaeche(G[2]).position.y = -2.9;
  const ring = new THREE.Group(); G[2].add(ring); const kartenform = new RoundedBoxGeometry(2.5, 3.5, .07, 3, .03);
  function kartenbild(i, hinten) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 716; const x = c.getContext('2d'), rolle = ['Kreisschüler-/sprecher/in', 'Koordination'][i] || 'Vorstand', f = ['#fcc314', '#1a8a61', '#e9e3cc'][i % 3];
    x.fillStyle = '#f6f3e7'; x.fillRect(0, 0, 512, 716); x.textBaseline = 'top';
    if (!hinten) {
      x.fillStyle = f; x.fillRect(30, 30, 452, 480); x.save(); x.beginPath(); x.rect(30, 30, 452, 480); x.clip();
      x.shadowColor = 'rgba(6,30,22,.45)'; x.shadowBlur = 16; x.shadowOffsetX = 9; x.shadowOffsetY = 12; x.fillStyle = i % 3 === 0 ? '#0d4431' : i % 3 === 1 ? '#fcc314' : '#14805a';
      const b = (i * 29 % 7 - 3) * 6; x.beginPath(); x.ellipse(256 + b, 400, 170, 130, 0, Math.PI, 0); x.lineTo(426 + b, 560); x.lineTo(86 + b, 560); x.fill(); x.beginPath(); x.ellipse(256 + b, 215, 78 + i % 3 * 5, 96, b * .008, 0, 7); x.fill(); x.restore();
      x.fillStyle = '#12332a'; const z = rolle.split('-/').length > 1 ? ['KREISSCHÜLER-', 'SPRECHER/IN'] : [rolle.toUpperCase()]; x.font = `${z.length > 1 ? 46 : 58}px "KSV Halle"`; z.forEach((t, k) => x.fillText(t, 32, 540 + k * 50)); x.font = '500 29px Outfit'; x.fillText('Name und Porträt folgen', 32, z.length > 1 ? 652 : 622);
    } else {
      x.fillStyle = '#12332a'; x.font = '52px "KSV Halle"'; x.fillText('STECKBRIEF', 36, 44); ['Name', 'Schule', 'Funktion', 'Motivation', 'Fun Fact'].forEach((t, k) => { x.font = '600 30px Outfit'; x.fillStyle = '#12332a'; x.fillText(t, 36, 140 + k * 108); x.fillStyle = 'rgba(18,51,42,.35)'; for (let p = 36; p < 476; p += 16) x.fillRect(p, 218 + k * 108, 9, 3); });
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const hinten = new THREE.MeshStandardMaterial({ map: kartenbild(0, true), roughness: .9 });
  const karten = Array.from({ length: 10 }, (_, i) => { const g = new THREE.Group(), d = new THREE.Group(); netz(kartenform, stoff(0xe4dfc9), d); const v = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 3.42), new THREE.MeshStandardMaterial({ map: kartenbild(i), roughness: .9 })), h = new THREE.Mesh(v.geometry, hinten); v.position.z = .038; h.position.z = -.038; h.rotation.y = Math.PI; for (const m of [v, h, d.children[0]]) { m.userData.karte = i; } d.add(v, h); g.add(d); ring.add(g); return { g, d, um: 0, soll: 0 }; });
  const deckel = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.5), new THREE.MeshBasicMaterial({ color: F.papier })); G[2].add(deckel);

  // ---------- Akt 4: Themen ----------
  schattenflaeche(G[3], 160); const AB = 13;
  const scheibe = (x, c) => { const m = netz(new THREE.CylinderGeometry(3.1, 3.1, .22, 80), stoff(c, { bumpMap: wandbild, bumpScale: 1 }), G[3]); m.position.set(x, .11, 0); return m; };
  scheibe(0, 0x1a8a61).userData.thema = 0; scheibe(AB, 0xf2b90f).userData.thema = 1;
  const baum = teil('Baum'); baum.position.y = .2; G[3].add(baum); const laub = baum.children.filter((o) => o.name.startsWith('Laub')).map((o) => ({ o, p: o.position.clone() }));
  const runde = teil('Tisch'); runde.position.set(AB, .2, 0); G[3].add(runde);
  const stuhl = teil('Stuhl'), stuehle = Array.from({ length: 6 }, (_, i) => { const s = stuhl.clone(); G[3].add(s); s.userData.w = i / 6 * 6.283 + .3; return s; });
  // jeder Stuhl ein anderer Ton
  stuehle.forEach((s, i) => { const c = new THREE.Color([0xfcc314, 0x1a8a61, 0xf1eee0, 0x0d4431, 0x8fc06a, 0xe08a2c][i]); s.traverse((m) => { if (m.isMesh && m.material.name === 'Lack') { m.material = m.material.clone(); m.material.color = c; } }); });
  const asphalt = netz(new THREE.BoxGeometry(6.4, .2, 4.4), stoff(F.strasse), G[3]); asphalt.position.set(AB * 2, .1, 0); asphalt.userData.thema = 2;
  const decke = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: F.strasse })); decke.rotation.x = -Math.PI / 2; decke.position.set(AB * 2, .215, 0); G[3].add(decke);
  const streifen = Array.from({ length: 5 }, (_, i) => { const m = netz(new THREE.BoxGeometry(.62, .05, 3), stoff(F.papier), G[3]); m.position.set(AB * 2 + (i - 2) * 1.12, .24, 0); return m; });
  const hops = [0, 0, 0];

  // ---------- Akt 6: das eigene Wort ----------
  let wort = [], faellt = []; const gruen = [stoff(0x0d4431), stoff(0x092f22)], eingabe = $('#wort'); let wortZeit = 0;
  function rufen(t) {
    faellt.push(...wort.filter((o) => o.m).map((o) => ({ ...o, v: V((zufall() - .5) * 3, 2 + zufall() * 2, 2), t: 0 })));
    wort = [...(t || 'Deine Idee').toUpperCase().replace(/[^A-ZÄÖÜß0-9.:!,/ -]/g, '')].map((z) => ({ z, m: z === ' ' ? null : netz(buchstabe(z), gruen, G[5]) })); wortZeit = zeit; wortSetzen(); wecken(3000);
  }
  function wortSetzen() { const l = wort.reduce((s, o) => s + vorschub(o.z), 0) || 1, platz = breit ? W * .42 : W * .8, s = Math.min(platz / l, breit ? 1.9 : 1), m = breit ? W * .24 : 0; let x = m - l * s / 2; wort.forEach((o, i) => { const v = vorschub(o.z) * s; o.ziel = V(x + (o.m?.geometry.userData.m ?? 0) * s, (breit ? 1.9 : 2.95) + Math.sin(i * 1.7) * .09, .4); o.s = s; x += v; }); }
  eingabe.addEventListener('input', () => rufen(eingabe.value.trim()));

  // ---------- Scrollstand ----------
  const akte = $$('.akt').map((el) => ({ el, halt: $('.halt', el), text: $('.text', el) })); let oben = [], ziel = 0, ist = -1, zeit = 0, zuletzt = 0, wach = 0, laeuft = false, akt = -1, AP = 0;
  const maus = new THREE.Vector2(), mausIst = new THREE.Vector2();
  const themen = $$('.a4 article'), infos = $$('.info');
  function messen() {
    const b = innerWidth, h = innerHeight; breit = b >= 900; renderer.setPixelRatio(Math.min(devicePixelRatio, breit ? 1.5 : 1.75)); renderer.setSize(b, h, false); kamera.aspect = b / h; kamera.updateProjectionMatrix(); W = H * kamera.aspect;
    oben = akte.map(({ el }) => ({ a: el.offsetTop, l: el.offsetHeight - h })); setzen(); wortSetzen(); wecken(600);
  }
  const wo = (y) => { let i = 0; while (i < 5 && y >= oben[i + 1].a) i++; return [i, klemm((y - oben[i].a) / oben[i].l)]; };
  const ANKER = { start: 0, 'ueber-uns': .45, vorstand: .28, themen: .14, termine: .22, mitmachen: .75 };
  addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.hash.slice(1), i = akte.findIndex((k) => k.el.id === id); if (i < 0) return; e.preventDefault(); scrollTo({ top: oben[i].a + oben[i].l * ANKER[id], behavior: Math.abs(oben[i].a - scrollY) > innerHeight * 6 ? 'instant' : 'smooth' }); history.replaceState(null, '', a.hash); });

  const q = new THREE.Quaternion(), v1 = V(), v2 = V(), v3 = V();
  const hellAn = (x) => document.body.classList.toggle('hell', x);
  const textBlende = (el, a) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .02 ? 'hidden' : ''; };
  const hintergrund = new THREE.Color(); szene.background = hintergrund;
  const licht = (x, y, z, tx = 0, ty = 0) => { sonne.position.set(x + tx, y, z); sonne.target.position.set(tx, ty, 0); };

  function akt1(p) {
    hintergrund.set(F.filz); hellAn(p > .9); licht(-7, 9, 14); loch.material.color.set(F.papier); faerben(0xf9bb0f, 0xf2ab0c);
    if (ruf.parent !== G[0]) G[0].add(ruf);
    mgr = breit ? 1.12 : .6; achse.set(breit ? -.8 : -.62, .4, .5).normalize(); fuss.set(breit ? W * .27 : .75, breit ? -2.55 : -1.1, 1.9);
    const t = zeit - rufzeit; let schlag = 0;
    zeichen.forEach((o, i) => { if (o.m) { const s = (t - .5 - i * .045); if (s > 0 && s < .2) schlag = Math.max(schlag, 1 - s / .2); } });
    ruf.position.copy(fuss).addScaledVector(achse, -schlag * .16); ruf.scale.setScalar(mgr * (1 + schlag * .035)); richten(ruf, v1.copy(achse).add(v2.set(-mausIst.x * .12, -mausIst.y * .1, 0))); if (p > .2) richten(ruf, achse);
    v3.copy(fuss).addScaledVector(achse, 2.4 * mgr);
    zeichen.forEach((o, i) => {
      if (!o.m) return; const f = klemm((t - .5 - i * .045) / .75), e = 1 - (1 - f) ** 3; o.m.visible = f > 0;
      o.m.position.lerpVectors(v3, o.ziel, e); o.m.position.z += Math.sin(f * Math.PI) * 4.2; o.m.scale.setScalar(o.s * misch(.25, 1, e));
      o.heb += ((o.an ? 1 : 0) - o.heb) * .2; o.m.position.z += o.heb * .5; o.m.rotation.set((1 - e) * 5 + o.heb * -.25, (1 - e) * -4, o.dreh + (1 - e) * 2);
    });
    // Fahrt durch den Trichter
    const u = weich(.3, 1, p); v1.copy(fuss).addScaledVector(achse, 9 * mgr); v2.copy(fuss).addScaledVector(achse, 3.1 * mgr); v3.copy(fuss).addScaledVector(achse, (.06 + .28 / Math.max(1, kamera.aspect)) * mgr);
    const a = weich(0, .5, u), b = weich(.38, .78, u), c = weich(.7, 1, u);
    kamera.position.set(mausIst.x * .5, mausIst.y * .3, KZ).lerp(v1, a).lerp(v2, b).lerp(v3, c); blick.set(0, 0, 0).lerp(fuss, weich(0, .42, u));
    textBlende(akte[0].text, 1 - weich(.22, .36, p)); akte[0].text.style.transform = `translateY(${weich(.2, .4, p) * 60}px)`;
    if (t < 3.2) wecken(200);
  }
  function akt2(p) {
    hintergrund.set(F.papier); hellAn(true); licht(-8, 15, 7);
    const weg = weich(.8, 1, p), dreh = (1 - weich(0, .5, p)) * -.9 + mausIst.x * .12 * (1 - weg); tisch.rotation.y = dreh;
    const sk = breit ? 1 : Math.min(1, W / 11.5); tisch.scale.setScalar(sk); tisch.position.set(breit ? W * .17 : .1, 0, breit ? .6 : .9);
    orte.forEach((o, i) => {
      o.heb += ((o.an ? .8 : 0) - o.heb) * .16; const s = feder((p - .004 - i * .016) * 9), ab = weich(.8 + i * .008, .96, p);
      const h = Math.max(.001, o.h * s + o.heb) + ab * 9, r = misch(1, 6.5, ab * ab); o.m.scale.set(r, h, r); o.g.visible = s > .01; o.k.position.y = h + .12; o.k.visible = ab < .3;
      o.m.material.forEach((m, k) => { m.emissive.set(F.filz).multiplyScalar(weich(.3, .9, ab)); m.color.set([0x14805a, 0x1a9166, 0x0c5a3e][k]).multiplyScalar(1 - weich(.3, .9, ab)); });
    });
    kanten.forEach((k, i) => {
      const s = weich(.2 + i * .018, .28 + i * .018, p), ab = weich(.78, .82, p); k.m.visible = s > .01 && ab < .9; if (!k.m.visible) return;
      const A = v1.copy(k.a.g.position), B = v2.copy(k.b.g.position); A.y = k.a.k.position.y; B.y = k.b.k.position.y; const pkt = []; for (let j = 0; j <= 10; j++) { const u = j / 10 * s, d = A.clone().lerp(B, u); d.y -= 4 * u * (1 - u) * .22; pkt.push(d); }
      k.m.geometry.dispose(); k.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt), 22, .035, 6);
    });
    const e = weich(0, .45, p); kamera.position.set(0, misch(19, 11.5, e), misch(4, 12.5, e)).lerp(v1.set(0, 15, 5), weg); blick.set(0, 0, breit ? .2 : -.8).lerp(v2.set(0, 3, 0), weg);
    textBlende(akte[1].text, weich(.1, .22, p) * (1 - weich(.74, .82, p))); akte[1].text.style.transform = `translateY(${(1 - weich(.08, .26, p)) * 50 - weich(.74, .84, p) * 60}px)`;
  }
  function namen(p) { const s = weich(.24, .32, p) * (1 - weich(.74, .79, p)); for (const o of orte) { o.k.getWorldPosition(v1); v1.y += .2; v1.project(kamera); o.el.style.opacity = s; o.el.style.visibility = s < .02 ? 'hidden' : ''; o.el.style.transform = `translate(${((v1.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v1.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-125%)`; } }
  let vorne = 0;
  function akt3(p) {
    hintergrund.set(F.filz); hellAn(p > .95); licht(-6, 11, 15);
    const auf = weich(-.03, .17, p), zu = weich(.84, .93, p), lauf = klemm((p - .2) / .62) * 9, R = (breit ? 6.3 : 5.2); vorne = Math.round(lauf);
    karten.forEach((k, i) => {
      const w = (i - lauf) * .6283; k.um += (k.soll - k.um) * .16; const nah = Math.max(0, Math.cos(w)) ** 6;
      v1.set(Math.sin(w) * R, Math.sin(w * 2) * .12 + nah * .1, Math.cos(w) * R - R + 1.5); v2.set((i - 4.5) * .25, -9 - i * .6, -2); k.g.position.lerpVectors(v2, v1, feder((auf * 1.5 - i * .05) * 1.1) > 1 ? 1 : klemm(feder((auf * 1.5 - i * .05) * 1.1)));
      const f = (i - 9) * .012; v3.set(0, .1, 1.5 + f); k.g.position.lerp(v3, zu); k.g.rotation.set(0, w * (1 - zu) + (1 - auf) * 3, misch(Math.sin(i * 2.4) * .03, Math.sin(i * 5) * .05, zu)); k.d.rotation.y = k.um * Math.PI + mausIst.x * .25 * nah * (1 - zu); k.d.position.z = Math.sin(k.um * Math.PI) * 1.2;
      if (Math.abs(k.soll - k.um) > .002) wecken(100);
    });
    const d = weich(.92, 1, p); deckel.visible = d > 0; deckel.position.set(0, .1, 1.62 + d * 2); deckel.rotation.set(0, (1 - d) * Math.PI * .5, 0); deckel.scale.setScalar(1 + d * d * 7);
    const z = breit ? 11.4 : 11.8; kamera.position.set(mausIst.x * .6, .55 + mausIst.y * .3, z); blick.set(0, breit ? .35 : .1, 0);
    textBlende(akte[2].text, weich(.08, .18, p) * (1 - zu)); $('.a3 .knopfreihe').style.opacity = auf * (1 - zu); $('.a3 .knopfreihe').style.visibility = auf * (1 - zu) < .1 ? 'hidden' : '';
  }
  function akt4(p) {
    const ende = weich(.84, .97, p); hintergrund.set(F.papier); hellAn(p < .93);
    const s = weich(.3, .42, p) + weich(.56, .68, p), x = s * AB; licht(-6, 13, 8, x);
    hops.forEach((h, i) => { hops[i] = h * .93; if (h > .01) wecken(100); });
    laub.forEach((l, i) => { const g = feder((p - .012 - i * .012) * 9), b = Math.sin(zeit * 14 + i * 2) * hops[0] * .12; l.o.scale.setScalar(Math.max(.001, g)); l.o.position.copy(l.p).multiplyScalar(misch(.6, 1, klemm(g))); l.o.position.x += b; }); baum.scale.set(1, Math.max(.01, feder((p + .01) * 9)), 1); baum.rotation.y = p * 2.2 + mausIst.x * .3;
    const ran = weich(.36, .5, p); stuehle.forEach((o, i) => { const w = o.userData.w, r = misch(6.5, 2.25, feder(klemm(ran * 1.5 - i * .08) * 1.2)) + hops[1] * .5; o.position.set(AB + Math.sin(w) * r, .2 + Math.abs(Math.sin(hops[1] * 6 + i)) * hops[1] * .5, Math.cos(w) * r); o.rotation.y = w + (1 - ran) * 3; o.scale.setScalar(Math.max(.001, weich(.3, .38, p))); });
    streifen.forEach((o, i) => { const g = Math.max(.001, feder((p - .64 - i * .02) * 8)); o.scale.set(1, 1, g); o.position.z = (1 - g) * -1.5; o.position.y = .24 + hops[2] * .8 * Math.abs(Math.sin(hops[2] * 5 + i)); });
    decke.visible = ende > 0; decke.scale.setScalar(1 + ende ** 2 * 60); decke.material.transparent = true; decke.material.opacity = klemm(ende * 5); asphalt.castShadow = ende < .2;
    streifen.forEach((o) => { o.castShadow = ende < .5; o.material.emissive.set(F.papier).multiplyScalar(ende); o.material.color.set(F.papier).multiplyScalar(1 - ende); });
    const seit = breit ? -2.7 : 0; kamera.position.set(x + seit * .5 + mausIst.x * .7, breit ? 5.6 : 6.8, breit ? 13.6 : 17.5).lerp(v1.set(AB * 2, 12.26, .02), ende); blick.set(x + seit, breit ? 1.95 : 1.2, 0).lerp(v2.set(AB * 2, .26, 0), ende);
    textBlende(akte[3].text, weich(.03, .1, p) * (1 - weich(.8, .86, p)));
    themen.forEach((el, i) => { const nah = 1 - klemm(Math.abs(s - i) * 2.6); textBlende(el, nah * (i ? 1 : weich(.08, .14, p)) * (1 - weich(.8, .86, p))); el.style.transform = `translateX(${(i - s) * 120}px)`; });
  }
  function akt5(p) {
    hintergrund.set(F.strasse); hellAn(p > .965); licht(-5, 8, 16);
    const rein = weich(.0, .13, p), lauf = klemm((p - .16) / .64) * 4, raus = weich(.83, .93, p), rein2 = weich(.9, 1, p), h = innerHeight, mass = h / (2 * Math.tan(17.5 * Math.PI / 180) * 12);
    AP = lauf; const el0 = infos[0], kb = el0.offsetWidth, kh = el0.offsetHeight, abst = breit ? kb * .86 : kb * .8;
    infos.forEach((el, i) => {
      const d = i - lauf, a = Math.abs(d), sx = (i - 2) * 1.12 * mass, sy = -h * .04, o = klemm(raus * 1.4 - a * .08);
      const X = misch(sx, d * abst / (1 + a * .16), rein) * (1 - o), Y = misch(sy, a * 8, rein) + o * h * .02, Z = misch(0, -a * 150 + (a < .5 ? 40 : 0), rein) - o * 700;
      el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${(-Math.max(-2, Math.min(2, d)) * 24 * rein).toFixed(2)}deg) rotateZ(${(Math.sin(i * 3) * 1.4 * rein + o * (i - 2) * 50).toFixed(2)}deg) scale(${(misch(.62 * mass / kb, 1, rein) * (1 - o * .97)).toFixed(4)},${(misch(3 * mass / kh, 1, rein) * (1 - o * .97)).toFixed(4)})`;
      el.style.zIndex = 10 - Math.round(a); el.style.setProperty('--i', weich(.55, 1, rein).toFixed(2)); el.style.visibility = o > .98 ? 'hidden' : ''; el.inert = a > .6;
    });
    if (ruf.parent !== G[4]) G[4].add(ruf); loch.material.color.set(F.gelb); faerben(0xf9bb0f, 0xf2ab0c); ruf.visible = p > .72; const n = weich(.74, .9, p); richten(ruf, v1.set(mausIst.x * .1 * (1 - rein2), (1 - n) * -.9, 1)); ruf.scale.setScalar(1); ruf.position.set(0, misch(-9, 0, n), 0);
    const e = .06 + .28 / Math.max(1, kamera.aspect); kamera.position.set(0, 0, misch(KZ, e, rein2 ** .8)); blick.set(0, 0, -5);
    textBlende(akte[4].text, weich(.1, .2, p) * (1 - raus));
  }
  function akt6(p) {
    hintergrund.set(F.gelb); hellAn(true); licht(-7, 9, 14); if (ruf.parent !== G[5]) { G[5].add(ruf); ruf.visible = true; }
    const n = feder(klemm((p - .05) / .5)), t = zeit - wortZeit, schlag = Math.max(0, ...wort.map((o, i) => { const s = t - i * .07; return o.m && s > 0 && s < .2 ? 1 - s / .2 : 0; }));
    loch.material.color.set(0x0a3526); faerben(0x0d5a40, 0x1a8a61); const gr = breit ? 1.05 : .36; v1.set(breit ? -.12 : -.3, .62, .6).normalize(); ruf.scale.setScalar(gr * (1 + schlag * .05)); ruf.position.set(breit ? W * .25 : W * .2, misch(-9, breit ? -3.1 : 1.15, n), 0).addScaledVector(v1, -schlag * .2); richten(ruf, v1.add(v2.set(-mausIst.x * .12, 0, 0)));
    v3.copy(ruf.position).addScaledVector(v1.normalize(), 2.6 * gr);
    wort.forEach((o, i) => { if (!o.m) return; const f = klemm((t - i * .07) / .6) * (p > .25 ? 1 : 0), e = 1 - (1 - f) ** 3; o.m.visible = f > 0; o.m.position.lerpVectors(v3, o.ziel, e); o.m.position.z += Math.sin(f * 3.14) * 2; o.m.scale.setScalar(o.s * misch(.2, 1, e)); o.m.rotation.set((1 - e) * 4, (1 - e) * 3, Math.sin(i * 2.1) * .06 + (1 - e)); });
    for (const o of faellt) { o.t += .016; o.v.y -= .3; o.m.position.addScaledVector(o.v, .016); o.m.rotation.x += .08; o.m.rotation.z += .05; if (o.t > 1.6) G[5].remove(o.m); } faellt = faellt.filter((o) => o.t <= 1.6);
    if (t < 2 || faellt.length) wecken(200);
    kamera.position.set(mausIst.x * .5, mausIst.y * .3, KZ); blick.set(0, 0, 0); textBlende(akte[5].text, weich(.2, .5, p)); akte[5].text.style.transform = `translateY(${(1 - weich(.15, .55, p)) * 60}px)`;
  }
  const spielen = [akt1, akt2, akt3, akt4, akt5, akt6];
  function bild(t) {
    t /= 1000; const dt = Math.min(.05, t - zuletzt || .016); zuletzt = t; zeit = t;
    ist += (ziel - ist) * (1 - Math.exp(-dt * 11)); if (Math.abs(ziel - ist) < .4) ist = ziel; mausIst.lerp(maus, 1 - Math.exp(-dt * 6));
    const [i, p] = wo(ist);
    if (i !== akt) { if (i === 5 && akt !== 5) { wortZeit = t; if (!wort.length) rufen(''); } akt = i; G.forEach((g, k) => { g.visible = k === i; }); akte.forEach((a, k) => a.halt.classList.toggle('an', k === i)); ruf.visible = true; }
    spielen[i](p); kamera.lookAt(blick); kamera.updateMatrixWorld(); if (i === 1) namen(p); renderer.render(szene, kamera);
    if (ist !== ziel || mausIst.distanceTo(maus) > .004) wach = Math.max(wach, t * 1000 + 250);
    if (t * 1000 < wach && !document.hidden) requestAnimationFrame(bild); else laeuft = false;
  }
  function wecken(ms = 400) { wach = Math.max(wach, performance.now() + ms); if (!laeuft) { laeuft = true; zuletzt = performance.now() / 1000; requestAnimationFrame(bild); } }

  // ---------- Bedienung ----------
  addEventListener('scroll', () => { ziel = scrollY; wecken(); }, { passive: true }); document.addEventListener('visibilitychange', () => wecken());
  const strahl = new THREE.Raycaster(), zeiger = new THREE.Vector2(); const treffer = (e) => { zeiger.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); strahl.setFromCamera(zeiger, kamera); return strahl.intersectObject(G[akt], true)[0]?.object; };
  const weiter = (n) => { const [i] = wo(scrollY), teile = i === 2 ? [.2, .62, 9] : [.16, .64, 4], p = (scrollY - oben[i].a) / oben[i].l, jetzt = Math.round((p - teile[0]) / teile[1] * teile[2]); scrollTo({ top: oben[i].a + oben[i].l * (teile[0] + teile[1] * Math.min(teile[2], Math.max(0, jetzt + n)) / teile[2]) + 1, behavior: 'smooth' }); };
  $$('[data-weg]').forEach((b) => b.addEventListener('click', () => weiter(+b.dataset.weg)));
  addEventListener('keydown', (e) => { if ((akt === 2 || akt === 4) && !e.target.closest('input,textarea') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); weiter(e.key === 'ArrowRight' ? 1 : -1); } });
  let griff = null;
  addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('a,button,input,textarea,label,header')) return; griff = { x: e.clientX, y: e.clientY, s: scrollY, zug: false, maus: e.pointerType === 'mouse' }; if (griff.maus && (akt === 2 || akt === 4)) e.preventDefault(); });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { maus.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); wecken(); if (akt === 0 && ist < innerHeight * .5) { const o = treffer(e); zeichen.forEach((z) => { z.an = z.m && z.m === o; }); leinwand.style.cursor = ''; } }
    if (griff && (akt === 2 || akt === 4)) { const dx = e.clientX - griff.x; if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - griff.y)) griff.zug = true; if (griff.zug) scrollTo(0, Math.min(oben[akt].a + oben[akt].l * .82, Math.max(oben[akt].a + oben[akt].l * .17, griff.s - dx * oben[akt].l * (akt === 2 ? .069 : .16) / (breit ? 300 : 210)))); }
  });
  addEventListener('pointerup', (e) => {
    const g = griff; griff = null; if (!g) return; if (g.zug) { weiter(0); return; } if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) return;
    const karteEl = e.target.closest('.info'); if (akt === 4 && karteEl) { weiter(infos.indexOf(karteEl) - Math.round(AP)); return; }
    let o = treffer(e); if (!o) return; const d = o.userData;
    if (akt === 0) { let m = o; while (m && m !== ruf) m = m.parent; if (m) { rufzeit = performance.now() / 1000 - .45; wecken(3500); } }
    if (akt === 1 && d.stadt !== undefined) waehlen(d.stadt);
    if (akt === 2 && d.karte !== undefined) { if (d.karte === vorne) { karten[vorne].soll = karten[vorne].soll ? 0 : 1; wecken(900); } else weiter(d.karte - vorne); }
    if (akt === 3) { const i = Math.round(o.getWorldPosition(v1).x / AB); hops[Math.min(2, Math.max(0, i))] = 1; wecken(900); }
    if (akt === 5) rufen(eingabe.value.trim());
  });
  addEventListener('pointercancel', () => { griff = null; });

  document.documentElement.classList.add('drei'); document.body.prepend(leinwand, gewebe);
  messen(); addEventListener('resize', messen); new ResizeObserver(messen).observe($('main'));
  if (location.hash) { const i = akte.findIndex((k) => '#' + k.el.id === location.hash); if (i >= 0) scrollTo(0, oben[i].a + oben[i].l * ANKER[akte[i].el.id]); }
  ziel = ist = scrollY; G.forEach((g) => { g.visible = true; }); renderer.compile(szene, kamera); rufzeit = performance.now() / 1000; wecken(3500);
}
