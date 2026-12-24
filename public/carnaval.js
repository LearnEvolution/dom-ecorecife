/* Fase 6: Carnaval no Recife Antigo. Só roda quando a fase tem carnival:true. */
window.CARNAVAL = (() => {
const W = 960, CHAO = 488;
let dono, stage, lives, moto, aviso, motoT, voando, sombrinha, sombraT, quem = null;
const rnd = (a, b) => a + Math.random() * (b - a);
const CORES = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
function antes(A) {
  const p = A.p, dt = A.dt; quem = p;
  if (dono !== p) { dono = p; stage = -1; }
  if (stage !== A.stage || lives !== A.lives) {      // nova missão ou perdeu vida: recomeça
    stage = A.stage; lives = A.lives; moto = aviso = voando = null; motoT = 2; sombrinha = null; sombraT = 4; p.frevo = 0;
  }
  if (p.frevo > 0) p.frevo -= dt;
  // motos no grau: o farol acende e buzina no lado de onde a moto vem
  if (!aviso && !moto && (motoT -= dt) <= 0 && p.x > 450 && p.x < A.bin - 500) {
    aviso = { lado: Math.random() < .5 ? -1 : 1, t: 1.2, cor: CORES[Math.random() * 6 | 0] }; buzina();
  }
  if (aviso && (aviso.t -= dt) <= 0) {
    moto = { lado: aviso.lado, cor: aviso.cor, x: A.camX + (aviso.lado > 0 ? W + 110 : -110) }; aviso = null; ronco();
  }
  if (moto) {
    moto.x -= moto.lado * (moto.lado > 0 ? 430 : 520) * dt;
    // passou pelo Pedrinho: o motoqueiro joga um lixo, que cai adiante e vem rolando
    if (!moto.jogou && (p.x - moto.x) * moto.lado > 90) {
      moto.jogou = true;
      const tp = Math.random() < .5 ? A.missao : A.tipos[Math.random() * A.tipos.length | 0];
      voando = { tp, im: A.lixo(tp), de: moto.x, ate: Math.max(80, p.x - moto.lado * 260), lado: moto.lado, k: 0 };
    }
    if (Math.abs(p.x - moto.x) < 60 && p.y > CHAO - 65) { A.penalty('A moto te pegou! Pule quando ela chegar'); return true; }
    if (moto.x < A.camX - 180 || moto.x > A.camX + W + 180) { moto = null; motoT = rnd(1.5, 3.5); }
  }
  for (const l of A.trash) if (l.rola) l.x += l.rola * dt;
  if (voando && (voando.k += dt / .7) >= 1) { A.trash.push({ type: voando.tp, im: voando.im, x: voando.ate, rola: voando.lado * 200 }); voando = null; }
  // sombrinha de frevo: pulo mais alto por 8 segundos
  if (!sombrinha && (sombraT -= dt) <= 0 && p.x < A.bin - 600) sombrinha = { x: p.x + 520 };
  if (sombrinha) {
    if (Math.abs(p.x - sombrinha.x) < 45 && p.y > CHAO - 90) { sombrinha = null; sombraT = rnd(9, 13); p.frevo = 8; A.play('LixoOK'); A.toast('Frevo! Pulo mais alto'); }
    else if (sombrinha.x < A.camX - 60) { sombrinha = null; sombraT = 4; }
  }
  return false;
}
const bola = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function fundo(g, camX, t) {
  // sobrados coloridos do Recife Antigo
  const casas = ['#f59e0b', '#0ea5e9', '#e11d48', '#10b981', '#8b5cf6', '#f472b6'];
  for (let i = 0; i < 9; i++) {
    const x = ((i * 150 - camX * .45) % 1350 + 1350) % 1350 - 150, h = 190 + i * 53 % 60, y = 456 - h;
    g.fillStyle = casas[i % 6]; g.fillRect(x, y, 146, h);
    g.fillStyle = '#fff7ed'; g.fillRect(x, y, 146, 9);
    g.beginPath(); g.moveTo(x + 20, y); g.quadraticCurveTo(x + 73, y - 44, x + 126, y); g.fill();
    for (let l = 0; l < 2; l++) for (let c = 0; c < 3; c++) {
      const jx = x + 16 + c * 43, jy = y + 30 + l * 68;
      g.fillStyle = '#fff7ed'; g.beginPath(); g.roundRect(jx - 3, jy - 3, 34, 51, [17, 17, 2, 2]); g.fill();
      g.fillStyle = '#334155'; g.beginPath(); g.roundRect(jx, jy, 28, 45, [14, 14, 0, 0]); g.fill();
    }
  }
  // bandeirolas
  for (const [alto, par] of [[150, .6], [200, .75]]) for (let x = -((camX * par) % 34), n = 0; x < W + 34; x += 34, n++) {
    const y = alto + Math.abs(Math.sin((x + camX * par) / 108)) * 26;
    g.fillStyle = CORES[(Math.floor((x + camX * par) / 34 + .5) + 600) % 6];
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 26, y); g.lineTo(x + 13, y + 24 + Math.sin(t * 5 + n) * 3); g.fill();
  }
  // rua de pedras
  g.fillStyle = '#8d8278'; g.fillRect(0, 456, W, 84);
  for (let l = 0; l < 5; l++) for (let x = -(camX % 48) - (l % 2) * 24; x < W + 48; x += 48) { g.fillStyle = '#a79c90'; g.beginPath(); g.roundRect(x, 460 + l * 17, 43, 13, 6); g.fill(); }
}
function motoqueiro(g, m, camX, t) {
  g.save(); g.translate(m.x - camX, CHAO - 28); g.scale(-m.lado * 1.5, 1.5);
  g.translate(-36, 0); g.rotate(-.42 - Math.sin(t * 7) * .07); g.translate(36, 0);   // grau: empina na roda de trás
  g.lineCap = g.lineJoin = 'round';
  const linha = (cor, w, ...v) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]); g.stroke(); };
  const forma = (cor, ...v) => { g.fillStyle = cor; g.beginPath(); g.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]); g.closePath(); g.fill(); };
  for (const x of [-36, 38]) {                                  // pneus, aros e raios girando
    bola(g, x, 0, 19, '#0b0b0d'); bola(g, x, 0, 13, '#9ca3af'); bola(g, x, 0, 11, '#27272a');
    for (let i = 0; i < 6; i++) { const r = t * 25 + i * Math.PI / 3; linha('#d4d4d8', 1.2, x, 0, x + Math.cos(r) * 11, Math.sin(r) * 11); }
    bola(g, x, 0, 3, '#e5e7eb');
  }
  linha('#52525b', 5, -36, 0, -8, -10);                          // balança
  forma('#3f3f46', -14, -20, 14, -22, 16, 0, -6, 4);             // motor
  for (let y = -16; y < 0; y += 5) linha('#a1a1aa', 1.5, -9, y, 12, y - 1);
  linha('#71717a', 6, 8, 2, -18, 7); linha('#d4d4d8', 8, -18, 7, -52, 4);   // escapamento
  linha('#e5e7eb', 5, 38, 0, 23, -40); linha('#111', 4, 23, -40, 14, -46);  // garfo e guidão
  forma(m.cor, -8, -22, 0, -36, 20, -38, 30, -26, 14, -18);      // tanque
  forma(m.cor, -52, -30, -30, -34, -8, -24, -30, -20);           // rabeta
  linha('#18181b', 7, -30, -29, -4, -27);                        // banco
  g.strokeStyle = m.cor; g.lineWidth = 5; g.beginPath(); g.arc(38, 0, 23, -2.4, -.9); g.stroke();   // paralama
  forma(m.cor, 18, -46, 34, -42, 32, -28, 22, -30); bola(g, 33, -36, 5, '#fef9c3'); bola(g, -51, -28, 3, '#ef4444');
  linha('#1e3a8a', 10, -14, -32, 10, -28, 4, -4); linha('#111', 7, 3, -3, 14, -1);   // perna e bota
  forma('#1f2937', -22, -34, -8, -62, 8, -60, -2, -31);          // jaqueta
  linha(m.cor, 3, -15, -40, -3, -59); linha('#1f2937', 8, 0, -55, 8, -43, 15, -47); bola(g, 15, -47, 4, '#111');
  bola(g, 4, -72, 13, m.cor); forma('#0f172a', 6, -78, 18, -74, 16, -66, 7, -67); linha('#fff', 2, -6, -78, 2, -84);
  g.restore();
}
function farol(g, t) {
  const x = aviso.lado > 0 ? W : 0, r = g.createRadialGradient(x, CHAO - 50, 0, x, CHAO - 50, 280);
  r.addColorStop(0, `rgba(255,250,200,${.65 + Math.sin(t * 18) * .3})`); r.addColorStop(1, 'rgba(255,250,200,0)');
  g.fillStyle = r; g.fillRect(x - 280, CHAO - 330, 560, 382);
}
let som, saida;
function audio() {
  if (!som) { som = new (window.AudioContext || window.webkitAudioContext)(); saida = som.createDynamicsCompressor(); saida.connect(som.destination); }
  som.resume(); return som;
}
// voz: oscilador -> filtro -> volume; "giro" faz o volume pipocar como as explosões do motor
function voz(tipo, curva, quando, dur, vol, corte, giro) {
  const c = audio(), i = c.currentTime + quando, o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(curva[0], i);
  curva.forEach((hz, n) => n && o.frequency.linearRampToValueAtTime(hz, i + dur * n / (curva.length - 1)));
  f.type = 'lowpass'; f.frequency.value = corte;
  v.gain.setValueAtTime(0, i); v.gain.linearRampToValueAtTime(vol, i + .03);
  v.gain.setValueAtTime(vol, i + dur * .75); v.gain.linearRampToValueAtTime(0, i + dur);
  if (giro) {
    const l = c.createOscillator(), a = c.createGain(); l.type = 'square';
    l.frequency.setValueAtTime(giro, i); l.frequency.linearRampToValueAtTime(giro * 2.4, i + dur * .4); l.frequency.linearRampToValueAtTime(giro, i + dur);
    a.gain.value = vol * .45; l.connect(a); a.connect(v.gain); l.start(i); l.stop(i + dur);
  }
  o.connect(f); f.connect(v); v.connect(saida); o.start(i); o.stop(i + dur);
}
const buzina = () => { try { for (const [q, d] of [[0, .16], [.24, .4]]) { voz('sawtooth', [415, 415], q, d, .3, 2600); voz('square', [523, 523], q, d, .18, 2600); } } catch (e) {} };
const ronco = () => { try {
  voz('sawtooth', [110, 260, 330, 170, 90], 0, 1.9, .5, 1800, 28);
  voz('square', [55, 130, 165, 85, 45], 0, 1.9, .28, 900, 28);
  voz('sawtooth', [223, 525, 668, 345, 183], 0, 1.9, .18, 3000, 28);
} catch (e) {} };
function guarda(g, x, y, r, giro) {                             // sombrinha de frevo
  g.save(); g.translate(x, y); g.rotate(giro);
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, r + 8); g.stroke();
  for (let i = 0; i < 6; i++) { g.fillStyle = CORES[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.fill(); }
  g.restore();
}
function frente(g, camX, t) {
  if (moto) motoqueiro(g, moto, camX, t);
  if (aviso) farol(g, t);
  if (voando) {
    const k = voando.k, x = voando.de + (voando.ate - voando.de) * k - camX, y = CHAO - 30 - (1 - k) * 60 - Math.sin(k * Math.PI) * 150;
    g.save(); g.translate(x, y); g.rotate(k * 9 * -voando.lado); g.drawImage(voando.im, -25 * voando.im.width / voando.im.height, -25, 50 * voando.im.width / voando.im.height, 50); g.restore();
  }
  if (sombrinha) { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 18; guarda(g, sombrinha.x - camX, CHAO - 52 + Math.sin(t * 4) * 6, 30, Math.sin(t * 3) * .2); g.restore(); }
  if (quem && quem.frevo > 0) guarda(g, quem.x - camX + quem.face * 22, quem.y - 160, 34, Math.sin(t * 9) * .25);
  for (let i = 0; i < 60; i++) {                                // confete
    const x = ((i * 173 - camX * .3 + Math.sin(t * 2 + i) * 20) % 1000 + 1000) % 1000 - 20, y = (i * 97 + t * (50 + i % 5 * 14)) % 540;
    g.fillStyle = CORES[i % 6]; g.fillRect(x, y, 7, 4 + Math.abs(Math.sin(t * 6 + i)) * 5);
  }
}
return { antes, fundo, frente, chao: true };
})();
