/* Fase 5: Ventania no parque (outono). Só roda quando a fase tem wind:true. */
window.VENTO = (() => {
const CHAO = 488, META = 5, W = 960;
let dono, stage, lives, itens = [], galhos = [], spawn, galhoT, ciclo, fase, dir = 1, vx = 30, recado, capi, capiT;
const rnd = (a, b) => a + Math.random() * (b - a);
function antes(A) {
  const p = A.p, dt = A.dt;
  if (dono !== p) { dono = p; stage = -1; recado = 0; }
  if (stage !== A.stage || lives !== A.lives) {      // nova missão ou perdeu vida: recomeça
    stage = A.stage; lives = A.lives; p.col = 0; itens = []; galhos = []; spawn = .2; galhoT = 3; ciclo = 0; fase = 'brisa'; vx = 30; capi = null; capiT = 4;
  }
  // rajadas: avisa, depois sopra e muda a direção da queda
  ciclo += dt;
  if (fase === 'brisa' && ciclo > 5) { fase = 'aviso'; ciclo = 0; dir = Math.random() < .5 ? -1 : 1; A.toast(`RAJADA ${dir > 0 ? '→→→' : '←←←'}`); }
  else if (fase === 'aviso' && ciclo > 1.3) { fase = 'rajada'; ciclo = 0; }
  else if (fase === 'rajada' && ciclo > 2.6) { fase = 'brisa'; ciclo = 0; }
  const alvo = fase === 'rajada' ? 170 * dir : 30 * dir; vx += (alvo - vx) * Math.min(1, dt * 3);
  if (fase === 'rajada') p.x = Math.max(60, p.x + 45 * dir * dt);
  // lixo caindo
  spawn -= dt;
  if (spawn <= 0) { spawn = .55;
    const tp = Math.random() < .5 ? A.missao : A.tipos[Math.random() * 4 | 0];
    const x = Math.max(A.inicio + 80, Math.min(A.bin - 130, p.x + rnd(-260, 480) - vx));
    itens.push({ type: tp, im: A.lixo(tp), x, y: -20, v: rnd(135, 185), chao: 0, giro: rnd(0, 6) });
  }
  for (const o of itens) {
    if (o.y < CHAO - 22) { o.y += o.v * dt; o.x += vx * dt; o.giro += dt * 2; } else o.chao += dt;
    if (Math.abs(o.x - p.x) < 50 && o.y > p.y - 150 && o.y < p.y + 5) { o.fim = true; A.pontua(o.type, o.x, o.y); }
  }
  itens = itens.filter(o => !o.fim && o.chao < 1.4);
  // galhos secos: a marca no chão avisa
  galhoT -= dt;
  if (galhoT <= 0 && p.x > 450 && p.x < A.bin - 250) { galhoT = rnd(3.2, 5); galhos.push({ x: p.x + rnd(0, 230), y: -40, espera: 1 }); }
  for (const g of galhos) {
    if (g.espera > 0) g.espera -= dt; else g.y += 700 * dt;
    if (Math.abs(g.x - p.x) < 48 && g.y > p.y - 135 && g.y < p.y) { A.penalty('Um galho caiu em você! Volta pro começo do trecho'); return true; }
  }
  galhos = galhos.filter(g => g.y < CHAO);
  // capivara: corre, para num ponto aleatório, olha, se coça e sai em disparada
  if (!capi && (capiT -= dt) <= 0 && p.x > 450 && p.x < A.bin - 350) capi = { x: A.camX + 1020, modo: 'corre', tempo: 0, para: rnd(180, 820) };
  if (capi) { const c = capi;
    if (c.modo === 'corre') { c.x -= 330 * dt; if (c.x - A.camX <= c.para && Math.abs(c.x - p.x) > 120) { c.modo = 'olha'; c.tempo = 1.2; } }
    else if (c.modo === 'foge') c.x -= 440 * dt;
    else if ((c.tempo -= dt) <= 0) { c.modo = c.modo === 'olha' ? 'coca' : 'foge'; c.tempo = 1.1; }
    if (Math.abs(p.x - c.x) < 55 && p.y > CHAO - 42) { A.penalty('Trombou na capivara! Volta pro começo do trecho'); return true; }
    if (c.x < A.camX - 90) { capi = null; capiT = rnd(3, 6); }
  }
  recado -= dt;
  if (p.col < META && p.x > A.bin - 90) { p.x = A.bin - 90; if (recado <= 0) { recado = 3; A.toast(`Faltam ${META - p.col}! Apanhe mais no ar`); } }
  return false;
}
const el = (g, x, y, rx, ry, cor, a = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const FOLHAS = ['#ea580c', '#f59e0b', '#b91c1c', '#ca8a04'];
const VERDES = ['#14532d', '#1f6b35', '#2f8540'];
function mangue(g, x, i) {                     // raízes aéreas + copa fechada e volumosa
  const h = 70 + i * 37 % 30;
  g.strokeStyle = '#4a3020'; g.lineCap = 'round';
  g.lineWidth = 8; g.beginPath(); g.moveTo(x, 390); g.lineTo(x + 4, 400 - h); g.stroke();
  g.lineWidth = 4; for (const d of [-52, -32, -14, 16, 34, 54]) { g.beginPath(); g.moveTo(x, 372); g.quadraticCurveTo(x + d * .8, 366, x + d, 418 + Math.abs(d) % 9); g.stroke(); }
  [[-55, 24, 34], [55, 22, 36], [-28, 4, 42], [30, 0, 44], [0, -18, 46], [0, 22, 48]].forEach(([dx, dy, r], k) => {
    const cx = x + dx, cy = 388 - h + dy; el(g, cx, cy, r, r * .72, VERDES[(k + i) % 2]);
    for (let n = 0; n < 7; n++) el(g, cx + Math.cos(n * 2.4 + k) * r * .65, cy - 5 + Math.sin(n * 2.4 + k) * r * .42, 9, 5, VERDES[2], n); });
}
function fundo(g, camX) {
  g.fillStyle = 'rgba(255,150,60,.16)'; g.fillRect(0, 0, W, 540);             // luz de fim de tarde
  const gr = g.createLinearGradient(0, 388, 0, 456); gr.addColorStop(0, '#4f6f62'); gr.addColorStop(.45, '#6b5534'); gr.addColorStop(1, '#4a3822');
  g.fillStyle = gr; g.fillRect(0, 388, W, 70);                                 // maré baixa e lama
  g.fillStyle = 'rgba(255,230,190,.35)'; for (let x = -(camX * .4 % 90); x < W; x += 90) g.fillRect(x, 396, 34, 2);
  for (let i = 0; i < 9; i++) { const x = ((i * 190 + i % 3 * 35 - camX * .45) % 1710 + 1710) % 1710 - 180; mangue(g, x, i); }
  g.fillStyle = '#c9a57a'; g.fillRect(0, 456, W, 84);                           // calçadão
  g.fillStyle = '#a8845c'; g.fillRect(0, 456, W, 4); for (let x = -(camX % 80); x < W; x += 80) g.fillRect(x, 460, 3, 80);
  for (let i = 0; i < 40; i++) el(g, (i * 149 - camX % 960 + 960) % 960, 464 + i * 37 % 60, 7, 3, FOLHAS[i % 4], i);
}
function capivara(g, c, camX, t) {
  const x = c.x - camX, corre = c.modo === 'corre' || c.modo === 'foge', passo = corre ? Math.sin(t * 24) * 9 : 0;
  const olha = c.modo === 'olha' && c.tempo > .6 ? -1 : 1;                      // vira a cabeça para um lado e para o outro
  el(g, x, CHAO + 4, 46, 7, 'rgba(0,0,0,.28)');
  g.save(); g.translate(x, CHAO + (corre ? -Math.abs(passo) * .4 : 0));
  g.strokeStyle = '#5b3a1e'; g.lineWidth = 9; g.lineCap = 'round';
  for (const [lx, k] of [[-24, 1], [-12, -1], [18, -1], [30, 1]]) { g.beginPath(); g.moveTo(lx, -18); g.lineTo(lx + passo * k, 0); g.stroke(); }
  el(g, 6, -28, 39, 23, '#8b5a2b'); el(g, 2, -37, 28, 11, '#a0703c');
  g.translate(-28, -40); g.scale(olha, 1);
  el(g, -9, -4, 20, 16, '#8b5a2b'); el(g, -25, 0, 12, 11, '#74481f');              // cabeça e focinho
  el(g, 0, -18, 5, 7, '#5b3a1e'); el(g, -13, -10, 3, 3, '#111'); el(g, -34, -2, 2.5, 3.5, '#2b1a0c');
  g.restore();
  if (c.modo === 'coca') { const k = Math.sin(t * 34) * 6;                       // coçando com a pata de trás
    g.strokeStyle = '#5b3a1e'; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 30, CHAO - 16); g.quadraticCurveTo(x + 14, CHAO - 14, x - 6, CHAO - 36 + k); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 2; for (const d of [-8, 2, 12]) { g.beginPath(); g.moveTo(x + d, CHAO - 56); g.lineTo(x + d + 4, CHAO - 65); g.stroke(); } }
}
function frente(g, camX, t) {
  for (const o of itens) { const k = 58 / Math.max(o.im.width, o.im.height), w = o.im.width * k, h = o.im.height * k;
    g.save(); g.globalAlpha = Math.min(1, (1.4 - o.chao) * 2); g.translate(o.x - camX, o.y); g.rotate(Math.sin(o.giro) * .5);
    g.shadowColor = A_COR[o.type]; g.shadowBlur = 14; g.drawImage(o.im, -w / 2, -h / 2, w, h); g.restore(); }
  if (capi) capivara(g, capi, camX, t);
  for (const b of galhos) { const x = b.x - camX;
    g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, CHAO + 8, 40, 11, 0, 0, 7); g.stroke();
    g.strokeStyle = '#4a2c17'; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(x - 34, b.y + 6); g.lineTo(x + 34, b.y - 6); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(x - 8, b.y); g.lineTo(x - 18, b.y - 20); g.moveTo(x + 10, b.y - 2); g.lineTo(x + 26, b.y + 15); g.stroke(); }
  for (let i = 0; i < 34; i++) {                                                 // folhas voando
    const x = ((i * 173 + t * (vx * 2 + 20) - camX * .3) % 1000 + 1000) % 1000 - 20, y = (i * 97 + t * (45 + i % 5 * 12)) % 540;
    el(g, x, y + Math.sin(t * 3 + i) * 10, 7, 3.5, FOLHAS[i % 4], t * 3 + i); }
}
const A_COR = { vidro: '#22c55e', plastico: '#ef4444', metal: '#eab308', papel: '#3b82f6' };
return { antes, fundo, frente, META };
})();
