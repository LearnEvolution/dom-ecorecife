/* Fase 5: Ventania no parque (outono). Só roda quando a fase tem wind:true. */
window.VENTO = (() => {
const CHAO = 488, META = 5, W = 960;
let dono, stage, lives, itens = [], galhos = [], spawn, galhoT, ciclo, fase, dir = 1, vx = 30, recado;
const rnd = (a, b) => a + Math.random() * (b - a);
function antes(A) {
  const p = A.p, dt = A.dt;
  if (dono !== p) { dono = p; stage = -1; recado = 0; }
  if (stage !== A.stage || lives !== A.lives) {      // nova missão ou perdeu vida: recomeça
    stage = A.stage; lives = A.lives; p.col = 0; itens = []; galhos = []; spawn = .2; galhoT = 3; ciclo = 0; fase = 'brisa'; vx = 30;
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
    if (Math.abs(o.x - p.x) < 44 && o.y > p.y - 150 && o.y < p.y + 5) { o.fim = true; A.pontua(o.type, o.x, o.y); }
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
  recado -= dt;
  if (p.col < META && p.x > A.bin - 90) { p.x = A.bin - 90; if (recado <= 0) { recado = 3; A.toast(`Faltam ${META - p.col}! Apanhe mais no ar`); } }
  return false;
}
const el = (g, x, y, rx, ry, cor, a = 0) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const FOLHAS = ['#ea580c', '#f59e0b', '#b91c1c', '#ca8a04'];
function fundo(g, camX) {
  g.fillStyle = 'rgba(255,140,50,.24)'; g.fillRect(0, 0, W, 540);             // luz de outono
  const gr = g.createLinearGradient(0, 390, 0, 540); gr.addColorStop(0, '#a3882f'); gr.addColorStop(1, '#5c4a1c');
  g.fillStyle = gr; g.fillRect(0, 390, W, 150);
  for (let i = 0; i < 5; i++) { const x = ((i * 330 + 90 - camX * .5) % 1650 + 1650) % 1650 - 150;
    g.fillStyle = '#6b4226'; g.fillRect(x - 11, 300, 22, 140);
    [[0, -40, 62], [-48, 0, 46], [48, 4, 46], [0, 12, 52]].forEach(([dx, dy, r], k) => el(g, x + dx, 295 + dy, r, r * .8, FOLHAS[(i + k) % 4])); }
  g.fillStyle = '#c9a57a'; g.fillRect(0, 456, W, 70);                           // calçada do parque
  g.fillStyle = '#a8845c'; for (let x = -(camX % 80); x < W; x += 80) g.fillRect(x, 456, 3, 70);
  for (let i = 0; i < 60; i++) el(g, (i * 149 - camX % 960 + 960) % 960, 462 + i * 37 % 62, 7, 3, FOLHAS[i % 4], i);
}
function frente(g, camX, t) {
  for (const o of itens) { const k = 44 / Math.max(o.im.width, o.im.height), w = o.im.width * k, h = o.im.height * k;
    g.save(); g.globalAlpha = Math.min(1, (1.4 - o.chao) * 2); g.translate(o.x - camX, o.y); g.rotate(Math.sin(o.giro) * .5);
    g.shadowColor = A_COR[o.type]; g.shadowBlur = 14; g.drawImage(o.im, -w / 2, -h / 2, w, h); g.restore(); }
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
