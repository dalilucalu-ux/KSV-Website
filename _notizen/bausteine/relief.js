// Die Übersicht als eine 3D-Szene nach der Vorlage "Kartenring": acht gebogene Glaskarten stehen auf einem
// Ring, die Kamera schaut schräg von oben darauf, das KSV-Logo (Blender-Relief, GLB) steht in der Mitte.
// Ring, Logo und Kartengröße sind so bemessen, dass sich auf dem Bildschirm nichts überschneidet:
// Karten hinten liegen über dem Logo, Karten vorn darunter.
// Beim Scrollen lösen sich die Karten vom Ring und reihen sich unten als Raster auf; das Logo rückt nach oben.
// Ziehen dreht den Ring (mit Schwung), Antippen öffnet das Ziel der Karte (über window.ksvDeck.fly).
// Ohne WebGL bleiben das flache Logo und die Karten als normale Glaskarten stehen.
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

// ---------- Maße (Szeneneinheiten) ----------
const N = 8;                 // Karten im Ring
const R = 4.25;               // Ringradius
const CW = 1.4, CH = 1.86;  // Karte: Bogenlänge und Höhe
// Blick von oben. Bedingung gegen Überschneidung der seitlichen Nachbarn: CH·cos(PHI) < Tiefenabstand·sin(PHI).
const PHI = THREE.MathUtils.degToRad(45);
const LOGO = 2.8;         // größte Kante des Logos
const VFOV = 22; // enges Blickfeld: weniger perspektivische Verzerrung, seitliche Karten rücken nicht zusammen
const TEX_W = 640, TEX_H = Math.round(TEX_W * CH / CW);
const SPEED = 0.11;          // Ringdrehung in rad/s

const CARDS = [
  { key: 'pts', href: '#/mitmachen' },
  { key: 'ziel', href: '#/mitmachen' },
  { key: 'termin', href: '#/kalender' },
  { key: 'kalender', href: '#/kalender' },
  { key: 'rang', href: '#/rangliste' },
  { key: 'eintraege', href: '#/eintraege' },
  { key: 'aufgaben', href: '#/mitmachen' },
  { key: 'mitmachen', href: '#/mitmachen', cta: true },
];

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

// Gebogene Kartenfläche: ein Stück Zylindermantel mit Radius R, Mitte im Ursprung, Wölbung zur Kamera.
function curvedCard() {
  const SEG = 28, a = CW / R;
  const pos = [], uv = [], idx = [];
  for (let ix = 0; ix <= SEG; ix++) {
    const u = (ix / SEG - 0.5) * a;
    for (let iy = 0; iy <= 1; iy++) {
      pos.push(R * Math.sin(u), (iy - 0.5) * CH, R * Math.cos(u) - R);
      uv.push(ix / SEG, iy);
    }
  }
  for (let ix = 0; ix < SEG; ix++) {
    const p = ix * 2, q = (ix + 1) * 2;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

// ---------- Kartenbilder ----------
function roundPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
// Zeilenumbruch nach Breite, höchstens maxLines Zeilen, sonst mit Auslassungspunkten.
function wrap(ctx, text, maxW, maxLines) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const tryLine = cur ? cur + ' ' + words[i] : words[i];
    if (ctx.measureText(tryLine).width <= maxW || !cur) { cur = tryLine; continue; }
    lines.push(cur); cur = words[i];
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  const used = lines.join(' ').split(/\s+/).length;
  if (used < words.length && lines.length) {
    let l = lines[lines.length - 1];
    while (l && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1);
    lines[lines.length - 1] = l.trimEnd() + '…';
  }
  // Ein einzelnes zu langes Wort kürzen.
  return lines.map((l) => {
    if (ctx.measureText(l).width <= maxW) return l;
    while (l.length > 1 && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1);
    return l + '…';
  });
}

function cardData() {
  const d = window.ksvHomeData || {};
  const total = d.total || 0, goal = d.goal || 60;
  const pct = Math.min(100, Math.round(total / goal * 100));
  return {
    pts: { label: 'Punktestand', value: String(total), sub: d.ptsNext || '' },
    ziel: { label: 'Jahresziel', value: pct + ' %', sub: total + ' von ' + goal + ' Punkten', bar: pct / 100 },
    termin: { label: 'Nächster Termin', value: d.nextTitle || 'Kein Termin', sub: d.nextWhen || '', text: true },
    kalender: { label: 'Kalender', value: String(d.upcoming || 0), sub: (d.upcoming === 1 ? 'Termin steht' : 'Termine stehen') + ' an' },
    rang: { label: 'Rangliste', value: (d.rank || '–') + '.', sub: 'Platz von ' + (d.rankOf || 12) + ' Mitgliedern' },
    eintraege: { label: 'Einträge', value: String(d.entries || 0), sub: d.lastEntry ? 'Zuletzt: ' + d.lastEntry : 'Noch nichts eingetragen' },
    aufgaben: { label: 'Offene Aufgaben', value: String(d.openTasks || 0), sub: d.nextTask ? 'Als Nächstes: ' + d.nextTask : 'Alles erledigt' },
    mitmachen: { label: 'Mitmachen', value: 'Eintragen', sub: 'Aufgabe wählen, Zeit eintragen', text: true },
  };
}

function drawCard(canvas, d, cta, body) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, pad = 52, rad = 54;
  ctx.clearRect(0, 0, W, H);
  // Glasgrund: halbdurchsichtig, damit Ring und Logo durchscheinen.
  roundPath(ctx, 4, 4, W - 8, H - 8, rad);
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  if (cta) { g.addColorStop(0, 'rgba(6,120,78,0.9)'); g.addColorStop(1, 'rgba(2,84,54,0.82)'); }
  else { g.addColorStop(0, 'rgba(255,255,255,0.66)'); g.addColorStop(1, 'rgba(206,236,220,0.40)'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  // Glanzstreifen schräg über die Karte
  const s = ctx.createLinearGradient(0, 0, W, H * 0.55);
  s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.42, 'rgba(255,255,255,0)');
  s.addColorStop(0.5, cta ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.42)'); s.addColorStop(0.62, 'rgba(255,255,255,0)');
  ctx.fillStyle = s; ctx.fillRect(0, 0, W, H);
  // weiche Lichtkante unten
  const b = ctx.createLinearGradient(0, H * 0.75, 0, H);
  b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(1, cta ? 'rgba(160,240,200,0.18)' : 'rgba(255,255,255,0.35)');
  ctx.fillStyle = b; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // Kanten: helle Außenkante, feine Innenlinie
  roundPath(ctx, 4, 4, W - 8, H - 8, rad);
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
  roundPath(ctx, 18, 18, W - 36, H - 36, rad - 14);
  ctx.lineWidth = 2; ctx.strokeStyle = cta ? 'rgba(255,255,255,0.22)' : 'rgba(2,99,64,0.16)'; ctx.stroke();

  const ink = cta ? '#ffffff' : '#0b3d26', accent = cta ? 'rgba(255,255,255,0.82)' : '#026340';
  const maxW = W - pad * 2;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = accent;
  ctx.font = '700 36px ' + body; ctx.letterSpacing = '3px';
  ctx.fillText(d.label.toUpperCase(), pad, pad + 34);
  ctx.letterSpacing = '0px';

  // Hauptwert: Zahl groß, Text in bis zu drei Zeilen
  const display = '"KSV Halle", ' + body;
  ctx.fillStyle = ink;
  if (d.text) {
    let size = 92;
    let lines;
    do { ctx.font = '400 ' + size + 'px ' + display; lines = wrap(ctx, d.value, maxW, 3); size -= 6; }
    while (size > 54 && lines.some((l) => l.endsWith('…')));
    const lh = (size + 6) * 1.0;
    const top = H * 0.40;
    lines.forEach((l, i) => ctx.fillText(l, pad, top + i * lh));
  } else {
    let size = 250;
    ctx.font = '400 ' + size + 'px ' + display;
    while (size > 80 && ctx.measureText(d.value).width > maxW) { size -= 10; ctx.font = '400 ' + size + 'px ' + display; }
    ctx.fillText(d.value, pad - 4, H * 0.58);
  }
  if (d.bar != null) {
    const y = H * 0.66;
    roundPath(ctx, pad, y, maxW, 18, 9); ctx.fillStyle = 'rgba(2,99,64,0.14)'; ctx.fill();
    if (d.bar > 0) { roundPath(ctx, pad, y, Math.max(18, maxW * d.bar), 18, 9); ctx.fillStyle = '#026340'; ctx.fill(); }
  }
  // Unterzeile, höchstens zwei Zeilen
  ctx.font = '600 40px ' + body; ctx.fillStyle = cta ? 'rgba(255,255,255,0.92)' : '#14181c';
  const sub = wrap(ctx, d.sub, maxW - 90, 2);
  const subTop = H - 134 - (sub.length - 1) * 48;
  sub.forEach((l, i) => ctx.fillText(l, pad, subTop + i * 48));
  // Pfeil in Kreis unten rechts
  const cx = W - pad - 34, cy = H - pad - 34;
  ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.fillStyle = cta ? '#ffffff' : '#026340'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 9, cy - 17); ctx.lineTo(cx + 9, cy); ctx.lineTo(cx - 9, cy + 17);
  ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = cta ? '#026340' : '#ffffff'; ctx.stroke();
}

// ---------- Szene ----------
function start(host) {
  const deckEl = host.closest('.deck');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(VFOV, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb8a6, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(3, 6, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ff0b8, 0.8);
  rim.position.set(-4, 1, -3);
  scene.add(rim);

  // Weicher grüner Schatten unter dem Ring: erdet die Szene.
  const shCanvas = document.createElement('canvas');
  shCanvas.width = shCanvas.height = 256;
  {
    const c = shCanvas.getContext('2d');
    const gr = c.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, 'rgba(2,99,64,0.22)'); gr.addColorStop(0.7, 'rgba(2,99,64,0.08)'); gr.addColorStop(1, 'rgba(2,99,64,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  }
  const shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCanvas), transparent: true, depthWrite: false, toneMapped: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2 * R + 3, 2 * R + 3), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -CH / 2 - 0.55;
  shadow.renderOrder = -1;
  scene.add(shadow);

  // Zustand (vor allen Funktionen, die wake() aufrufen)
  let raf = 0, visible = true, last = 0, t = 0;
  let spin = 0, spinVel = 0, drag = null, hoverKey = null, focusKey = null, speedK = 1;
  let scrollP = 0, slotsLatched = false, latchedCols = 0, SPEED_OFF = false, failed = false;

  // Logo
  const pivot = new THREE.Group();
  scene.add(pivot);
  const END_Y = -0.28, END_X = -PHI * 0.8;
  const FROM_Y = -1.6, FROM_X = 0.3;
  const INTRO_MS = 1800;

  // Karten
  const geo = curvedCard();
  const body = getComputedStyle(document.body).fontFamily;
  const cards = CARDS.map((c, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_W; canvas.height = TEX_H;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    // Innenseite: dasselbe Bild gespiegelt, damit hintere Karten (von innen gesehen) lesbar bleiben.
    const texIn = tex.clone();
    texIn.wrapS = THREE.RepeatWrapping; texIn.repeat.x = -1; texIn.offset.x = 1;
    const outMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.FrontSide, toneMapped: false });
    const inMat = new THREE.MeshBasicMaterial({ map: texIn, transparent: true, depthWrite: false, side: THREE.BackSide, toneMapped: false, color: 0xe6f1ea });
    const g = new THREE.Group();
    g.userData.key = c.key;
    g.add(new THREE.Mesh(geo, outMat), new THREE.Mesh(geo, inMat));
    scene.add(g);
    return { ...c, i, g, canvas, tex, texIn, outMat, inMat, base: (i / N) * Math.PI * 2, hover: 0, slot: i, back: false, op: 1 };
  });

  function refreshCards() {
    const data = cardData();
    cards.forEach((c) => {
      drawCard(c.canvas, data[c.key], !!c.cta, body);
      c.tex.needsUpdate = true; c.texIn.needsUpdate = true;
    });
    wake();
  }
  window.addEventListener('ksv:home', refreshCards);
  const fontsReady = (document.fonts && document.fonts.load)
    ? Promise.all([document.fonts.load('400 120px "KSV Halle"'), document.fonts.load('500 34px ' + body)]).catch(() => {})
    : Promise.resolve();
  fontsReady.then(refreshCards);

  let ready = false, introStart = 0;
  new GLTFLoader().load('assets/logo-relief.glb', (gltf) => {
    const model = gltf.scene;
    model.rotation.x = Math.PI / 2; // Blender ist Z-oben: Relief aufrichten
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const ctr = box.getCenter(new THREE.Vector3());
    model.position.sub(ctr); // Logo genau in die Ringmitte
    pivot.add(model);
    pivot.userData.base = LOGO / Math.max(box.max.x - box.min.x, box.max.y - box.min.y);
    pivot.scale.setScalar(pivot.userData.base);
    ready = true;
    host.classList.add('is-3d');
    if (deckEl) deckEl.classList.remove('no3d'); // falls die Ersatzansicht wegen langsamen Ladens schon griff
    introStart = reduce.matches ? -INTRO_MS : performance.now();
    wake();
  }, undefined, () => {
    failed = true;
    host.classList.add('is-flat');
    if (deckEl) deckEl.classList.add('no3d');
    renderer.domElement.remove();
  });

  // ---------- Größe und Kamera ----------
  let dist = 14, hh = 3.7, hw = 5.5, aspect = 1, deckDocTop = 0, logoY = 0.32;
  // In Bewegung (Scrollen, Ziehen) mit 70 % Auflösung zeichnen, danach wieder scharf.
  let baseDpr = 1, lowTimer = 0;
  function lowRes() {
    if (!lowTimer) renderer.setPixelRatio(baseDpr * 0.7);
    clearTimeout(lowTimer);
    lowTimer = setTimeout(() => { lowTimer = 0; renderer.setPixelRatio(baseDpr); wake(); }, 220);
  }
  const scrollerEl = document.querySelector('.stage');
  const scrollPos = () => Math.max(window.scrollY, scrollerEl ? scrollerEl.scrollTop : 0);
  const camDir = new THREE.Vector3(0, Math.sin(PHI), Math.cos(PHI));
  // Immersiv: Die Zeichenfläche reicht über die ganze Fensterbreite (Karten dürfen seitlich und unten
  // aus dem Bild laufen). Die Bildmitte bleibt per setViewOffset über der Mitte der Inhaltsspalte.
  function resize() {
    const dr = deckEl ? deckEl.getBoundingClientRect() : host.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const h = host.clientHeight;
    if (!dr.width || !h) return;
    const L = Math.max(0, dr.left), Rr = Math.max(0, vw - dr.right);
    host.style.left = (-L) + 'px';
    host.style.width = vw + 'px';
    const w = vw;
    // Große Fläche: Auflösung begrenzen (höchstens etwa 0,72 Mio. Bildpunkte), damit die Bildrate hält.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(0.72e6 / Math.max(1, vw * h)));
    baseDpr = Math.max(0.5, dpr);
    renderer.setPixelRatio(lowTimer ? baseDpr * 0.7 : baseDpr);
    renderer.setSize(w, h, false);
    const E = Math.max(L, Rr), VW = dr.width + 2 * E;
    aspect = dr.width / h;                 // Seitenverhältnis der Inhaltsspalte (für Raster und Spalten)
    camera.aspect = VW / h;
    camera.setViewOffset(VW, h, E - L, 0, w, h);
    const tv = Math.tan(THREE.MathUtils.degToRad(VFOV / 2));
    const top = R * Math.sin(PHI) + CH * 0.5 * Math.cos(PHI); // Oberkante der hinteren Karten über der Mitte
    // Groß: der Ring ist höher als die Szene, die vorderen Karten laufen unten aus dem Bild.
    const needH = (top + 0.75) / tv;
    dist = needH * (aspect < 0.9 ? 0.9 : 0.8) + R * 0.2;
    deckDocTop = dr.top + scrollPos();
    hh = dist * tv; hw = hh * aspect;
    camera.position.copy(camDir).multiplyScalar(dist);
    // Ringmitte auf etwa 45 % der Szenenhöhe: Logo ist schon beim Laden zu sehen; hintere Karten dürfen
    // oben weich (Maske), vordere unten aus dem Bild laufen.
    const ty = -0.1 * hh / Math.cos(PHI);
    camera.position.y += ty;
    camera.lookAt(0, ty, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    scrollP = calcP(); // Lage der Szene hat sich verschoben: Scrollanteil neu bestimmen
    wake();
  }
  // Scrollanteil: zuerst kommt der Ring ganz ins Bild (bis die Szene oben unter der Leiste liegt),
  // danach lösen sich die Karten und reihen sich unten auf (über etwa 35 % der Szenenhöhe).
  function calcP() {
    const start = Math.max(0, deckDocTop - 96);
    const span = Math.max(220, host.clientHeight * 0.35);
    return Math.max(0, Math.min(1, (scrollPos() - start) / span));
  }
  host.appendChild(renderer.domElement);
  const canvasEl = renderer.domElement;
  canvasEl.setAttribute('aria-hidden', 'true');
  resize();
  new ResizeObserver(resize).observe(deckEl || host); // deckt auch Fenstergrößen ab

  // ---------- Bewegung ----------

  const tmpV = new THREE.Vector3(), orbitQ = new THREE.Quaternion(), gridQ = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0);

  // Rasterplätze werden beim Loslösen nach der aktuellen Lage vergeben (hinten nach oben, vorn nach unten,
  // jeweils von links nach rechts). So fliegen die Karten auf kurzen Wegen und kreuzen sich nicht.
  function latchSlots(cols) {
    const order = cards.map((c) => {
      const th = c.base + spin;
      // Nur bei einer einzigen Reihe fliegen die vorderen Karten; im Raster mit mehreren Reihen würden sich
      // die Bahnen kreuzen, dort blenden alle Karten um.
      c.back = cols < N || Math.cos(th) < -0.05;
      return { c, x: Math.sin(th), z: Math.cos(th) };
    }).sort((a, b) => a.z - b.z);
    for (let r = 0; r * cols < order.length; r++) {
      order.slice(r * cols, r * cols + cols).sort((a, b) => a.x - b.x).forEach((o, k) => { o.c.slot = r * cols + k; });
    }
  }

  function layout() {
    // Breit: alle acht in einer Reihe; mittel: 4 × 2; schmal: 2 × 4.
    // Nur sehr breite Flächen (etwa Ultrawide) bekommen alle acht in einer Reihe; am Vollbild-PC sind es zwei Reihen zu vier.
    const cols = aspect >= 1.6 ? 8 : aspect >= 0.75 ? 4 : 2, rows = Math.ceil(N / cols);
    const gap = 0.24;
    const areaH = hh * (rows > 1 ? 0.95 : 1.1), areaW = hw * 1.88;
    logoY = rows > 1 ? 0.5 : 0.2;
    const s = Math.min(1.9, (areaW - gap * (cols - 1)) / (cols * CW), (areaH - gap * (rows - 1)) / (rows * CH));
    if (scrollP > 0 && (!slotsLatched || latchedCols !== cols)) { latchSlots(cols); slotsLatched = true; latchedCols = cols; }
    if (scrollP === 0) slotsLatched = false;
    gridQ.copy(camera.quaternion);
    const blockH = rows * CH * s + (rows - 1) * gap;
    const gridTop = -hh * 0.92 + blockH;
    cards.forEach((c) => {
      // Gestaffelt: Karten weiter links lösen sich etwas früher; Abstände werden kleiner (keine gleichmäßige Kette).
      // Vordere Karten kommen gemeinsam an (sonst holt eine Nachbarin die andere ein); nur die hinteren
      // tauchen gestaffelt auf, mit kleiner werdenden Abständen.
      const delay = c.back ? 0.05 * c.slot * (1 - c.slot / 16) : 0;
      const e = smooth((scrollP - delay) / (1 - 0.3));
      const th = c.base + spin;
      const ox = R * Math.sin(th), oz = R * Math.cos(th);
      orbitQ.setFromAxisAngle(yAxis, th);
      const col = c.slot % cols, row = Math.floor(c.slot / cols);
      const gx = (col - (cols - 1) / 2) * (CW * s + gap);
      const gy = gridTop - (row + 0.5) * CH * s - row * gap;
      tmpV.set(gx, gy, -dist).applyQuaternion(camera.quaternion).add(camera.position);
      // Eigenbewegung im Ring: jede Karte schwebt mit eigener Phase, klingt beim Loslösen ab.
      const bob = reduce.matches ? 0 : 0.16 * Math.sin(t * 1.2 + c.base * 1.7) * (1 - e);
      if (!c.back || e <= 0) {
        // Vordere Karten gleiten direkt an ihren Platz; ihre Reihenfolge links-rechts bleibt, also kreuzen sie sich nie.
        // Erst seitlich auseinander, dann nach unten und nach vorn: so rücken Nachbarn nie zusammen.
        // Absinken: eigene, spätere und sanftere Kurve als die Spreizung, damit es in einer Bewegung nach unten läuft.
        const ex = smooth(Math.min(1, e * 2.2));
        const ey = smooth(Math.min(1, Math.max(0, (e - 0.12) / 0.88)));
        c.g.position.set(ox + (tmpV.x - ox) * ex, tmpV.y * ey + bob, oz + (tmpV.z - oz) * ey);
        c.g.quaternion.copy(orbitQ).slerp(gridQ, e);
        c.op = 1;
      } else if (e < 0.5) {
        // Hintere Karten blenden am Ring aus (kein Flug durch Logo oder Nachbarn) ...
        c.g.position.set(ox, bob, oz);
        c.g.quaternion.copy(orbitQ);
        c.op = 1 - smooth(e / 0.35);
      } else {
        // ... und tauchen an ihrem Platz in der Reihe wieder auf, mit kurzem Anheben von unten.
        const k = smooth((e - 0.68) / 0.32);
        tmpV.set(gx, gy - 0.35 * (1 - k), -dist).applyQuaternion(camera.quaternion).add(camera.position);
        c.g.position.copy(tmpV);
        c.g.quaternion.copy(gridQ);
        c.op = k;
      }
      c.outMat.opacity = c.inMat.opacity = c.op;
      c.g.visible = c.op > 0.01;
      const target = (hoverKey === c.key || focusKey === c.key) ? 1 : 0;
      c.hover += (target - c.hover) * 0.18;
      // Wachsen erst gegen Ende, wenn die Nachbarn schon auseinandergerückt sind.
      c.g.scale.setScalar((1 + (s - 1) * e * e * e) * (1 + c.hover * 0.06));
    });
    // Logo rückt beim Scrollen nach oben und wird kleiner, damit das Raster darunter frei liegt.
    // Logo steigt erst, wenn die hinteren Karten ausgeblendet sind.
    const e = smooth((scrollP - 0.2) / 0.55);
    tmpV.set(0, hh * logoY, -dist).applyQuaternion(camera.quaternion).add(camera.position);
    // Startlage: Logo sitzt oberhalb der Ringmitte (Anhebung klingt mit dem Scrollen ab).
    pivot.position.set(0, hh * 0.1 * (1 - e), 0).lerp(tmpV, e);
    if (pivot.userData.base) pivot.scale.setScalar(pivot.userData.base * (1 - 0.48 * e));
    // Schatten gehört nur zum Ring: früh ausblenden, sonst zeichnet sich seine Fläche hinter der Reihe ab.
    shadowMat.opacity = 1 - smooth(Math.min(1, scrollP / 0.2));
    shadow.visible = shadowMat.opacity > 0.01;
  }

  function draw(now) {
    if (!ready) return;
    const introT = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - introStart) / INTRO_MS));
    const ie = easeOut(introT);
    const sway = reduce.matches ? 0 : 0.08 * Math.sin(t * 0.5);
    pivot.rotation.set(FROM_X + (END_X - FROM_X) * ie, FROM_Y + (END_Y - FROM_Y) * ie + sway * ie, 0);
    layout();
    renderer.render(scene, camera);
  }

  function shortAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  function tick(now) {
    raf = 0;
    if (SPEED_OFF) { draw(now); return; }
    if (document.hidden || !visible) { last = 0; return; }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    // Drehung bremst ab, wenn der Zeiger auf einer Karte ruht. Sobald die Karten sich lösen (scrollP > 0),
    // steht der Ring still: die beim Loslösen vergebenen Plätze bleiben dann gültig und die Bahnen kreuzen sich nicht.
    const frozen = scrollP > 0;
    if (frozen) { speedK = 0; spinVel = 0; }
    const want = (hoverKey || focusKey || drag || reduce.matches || frozen) ? 0 : 1;
    speedK += (want - speedK) * Math.min(1, dt * 4);
    if (!drag && !frozen) {
      spin += (SPEED * speedK + spinVel) * dt;
      spinVel *= Math.exp(-dt * 2.4);
      if (Math.abs(spinVel) < 0.0005) spinVel = 0;
    }
    // Tastatur: fokussierte Karte nach vorn holen (bei reduzierter Bewegung sofort).
    let turning = false;
    if (focusKey && !drag && !frozen) {
      const c = cards.find((k) => k.key === focusKey);
      const d = shortAngle(-c.base - spin);
      if (reduce.matches || Math.abs(d) < 0.002) spin += d; else { spin += d * Math.min(1, dt * 5); turning = true; }
    }
    t += dt;
    draw(now);
    const settling = cards.some((c) => Math.abs(c.hover - ((hoverKey === c.key || focusKey === c.key) ? 1 : 0)) > 0.01);
    const introOn = ready && !reduce.matches && now - introStart < INTRO_MS;
    if (failed) return;
    if (!reduce.matches || drag || spinVel || turning || settling || introOn || !ready) raf = requestAnimationFrame(tick);
  }
  function wake() {
    if (raf || !visible || document.hidden) return;
    raf = requestAnimationFrame(tick);
  }

  // Unsichtbar (andere Ansicht): Zeiger- und Fokuszustand lösen, sonst bleibt der Ring angehalten.
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) resize(); else { hoverKey = null; focusKey = null; drag = null; }
  }).observe(host);
  window.addEventListener('ksv:home', () => { hoverKey = null; if (!deckEl || !deckEl.contains(document.activeElement)) focusKey = null; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

  // ---------- Zeigen, Ziehen, Antippen ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const groups = cards.map((c) => c.g);
  function pick(e) {
    const r = canvasEl.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(groups, true);
    // Durchsichtige Karten: die vorderste getroffene zählt.
    for (let i = 0; i < hits.length; i++) {
      let o = hits[i].object;
      while (o && !o.userData.key) o = o.parent;
      if (o && o.visible && cards.find((c) => c.g === o).op > 0.5) return o.userData.key;
    }
    return null;
  }
  function screenRect(keyName) {
    const box = new THREE.Box3().setFromObject(cards.find((c) => c.key === keyName).g);
    const r = canvasEl.getBoundingClientRect();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      p.project(camera);
      const x = r.left + (p.x + 1) / 2 * r.width, y = r.top + (1 - p.y) / 2 * r.height;
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  }

  let downX = 0, downY = 0, lastX = 0, lastT = 0, moved = false;
  canvasEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    downX = lastX = e.clientX; downY = e.clientY; lastT = e.timeStamp; moved = false;
    drag = { id: e.pointerId };
    spinVel = 0;
    canvasEl.setPointerCapture(e.pointerId);
    wake();
  });
  canvasEl.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) {
      if (e.pointerType === 'mouse') {
        const k = pick(e);
        if (k !== hoverKey) { hoverKey = k; canvasEl.style.cursor = k ? 'pointer' : 'grab'; wake(); }
      }
      return;
    }
    const dx = e.clientX - lastX;
    if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 8) { moved = true; canvasEl.style.cursor = 'grabbing'; }
    if (!moved || scrollP > 0) return; // sobald die Karten sich lösen, wird nicht gedreht
    // 1:1 – eine Ringbreite Zug entspricht etwa einer halben Umdrehung
    const k = Math.PI / Math.max(300, canvasEl.clientWidth * 0.6);
    spin += dx * k;
    const dtm = Math.max(8, e.timeStamp - lastT);
    spinVel = spinVel * 0.5 + 0.5 * (dx * k) / (dtm / 1000);
    lastX = e.clientX; lastT = e.timeStamp;
    lowRes();
    wake();
  });
  canvasEl.addEventListener('pointerleave', () => { if (!drag && hoverKey) { hoverKey = null; wake(); } });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    canvasEl.style.cursor = hoverKey ? 'pointer' : 'grab';
    // Kurz stehen geblieben vor dem Loslassen: kein alter Schwung.
    if (e.timeStamp - lastT > 80) spinVel = 0;
    if (e.type === 'pointerup' && !moved && window.ksvDeck) {
      const k = pick(e);
      const card = cards.find((c) => c.key === k);
      if (card) { window.ksvDeck.fly(card.href, screenRect(k)); spinVel = 0; }
    }
    spinVel = Math.max(-2.5, Math.min(2.5, spinVel));
    if (reduce.matches) spinVel = 0;
    wake();
  };
  canvasEl.addEventListener('pointerup', release);
  canvasEl.addEventListener('pointercancel', release);
  canvasEl.addEventListener('lostpointercapture', (e) => { if (drag && e.pointerId === drag.id) { drag = null; spinVel = 0; wake(); } });

  // Tastatur: die verborgenen Links holen ihre Karte nach vorn und heben sie an.
  if (deckEl) {
    deckEl.addEventListener('focusin', (e) => {
      const a = e.target.closest && e.target.closest('.deck-card');
      if (a) { focusKey = a.getAttribute('data-card'); wake(); }
    });
    deckEl.addEventListener('focusout', () => { focusKey = null; wake(); });
  }

  // Scrollen: zuerst kommt der Ring ganz ins Bild (bis die Szene oben unter der Leiste liegt),
  // danach lösen sich die Karten und reihen sich unten auf (über etwa 35 % der Szenenhöhe).
  const scroller = scrollerEl;
  const onScroll = () => {
    const p = calcP();
    if (p === scrollP) return; // außerhalb der Szene nichts neu zeichnen
    scrollP = p;
    lowRes();
    wake();
  };
  if (scroller) scroller.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Messhilfe nur mit ?pruefen: setzt Drehung und Scrollanteil und meldet sich schneidende Bildschirmflächen.
  // Gemessen wird die sichtbare Kartenkontur (Ecken der gebogenen Fläche), nicht die Hüllbox.
  if (/[?&]pruefen\b/.test(location.search)) {
    const outline = (obj) => {
      const pts = [];
      obj.updateMatrixWorld(true);
      obj.traverse((o) => {
        if (!o.isMesh || !o.geometry.attributes.position) return;
        const p = o.geometry.attributes.position;
        const step = Math.max(1, Math.floor(p.count / 400));
        for (let i = 0; i < p.count; i += step) {
          const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(camera);
          pts.push(v);
        }
      });
      const W = canvasEl.clientWidth, H = canvasEl.clientHeight;
      const P = pts.map((v) => [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [], up = [];
      P.forEach((p) => { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
      P.slice().reverse().forEach((p) => { while (up.length > 1 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
      return lo.slice(0, -1).concat(up.slice(0, -1));
    };
    // Trennachsen-Test für zwei konvexe Polygone; Rückgabe: Eindringtiefe in Pixeln (0 = getrennt).
    const depth = (A, B) => {
      let min = Infinity;
      for (const poly of [A, B]) for (let i = 0; i < poly.length; i++) {
        const p = poly[i], q = poly[(i + 1) % poly.length];
        let nx = q[1] - p[1], ny = p[0] - q[0]; const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
        const pr = (S) => { let a = Infinity, b = -Infinity; S.forEach((s) => { const d = s[0] * nx + s[1] * ny; a = Math.min(a, d); b = Math.max(b, d); }); return [a, b]; };
        const [a1, b1] = pr(A), [a2, b2] = pr(B);
        const o = Math.min(b1, b2) - Math.max(a1, a2);
        if (o <= 0) return 0;
        min = Math.min(min, o);
      }
      return min;
    };
    window.ksvSzene = { scene, shadow, render: () => renderer.render(scene, camera) };
    window.ksvPruefen = (spinVal, p, hoverAll) => {
      spin = spinVal; scrollP = p; slotsLatched = false;
      cards.forEach((c) => { c.hover = hoverAll ? 1 : 0; });
      SPEED_OFF = true;
      layout();
      const items = cards.filter((c) => c.g.visible && c.op > 0.15).map((c) => ({ k: c.key, h: outline(c.g) }));
      if (pivot.children.length) items.push({ k: 'logo', h: outline(pivot) });
      const hits = [];
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const d = depth(items[i].h, items[j].h);
        if (d > 1) hits.push(items[i].k + '/' + items[j].k + ' ' + d.toFixed(1) + 'px');
      }
      return hits;
    };
  }
  wake();
}

const host = document.getElementById('relief');
if (host && 'WebGLRenderingContext' in window) {
  try { start(host); } catch (err) {
    console.error('KSV Szene:', err);
    host.classList.add('is-flat');
    const d = host.closest('.deck'); if (d) d.classList.add('no3d');
  }
} else if (host) {
  host.classList.add('is-flat');
  const d = host.closest('.deck'); if (d) d.classList.add('no3d');
}
