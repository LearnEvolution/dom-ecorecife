/* Fase 8: Feira de São José. Lonas que fazem o Pedrinho quicar, carrinhos e lixo caindo das barracas. */
window.FEIRA = (() => {
const W = 960, CHAO = 488, LONA = CHAO - 130, PASSO = 620, LARG = 190;
let dono, stage, lives, carros = [], quedas = [], carroT, quedaT, antesY = CHAO, amassa = {};
const rnd = (a, b) => a + Math.random() * (b - a);
const barraca = x => { const n = Math.floor((x - 500) / PASSO), a = 500 + n * PASSO; return n >= 0 && x >= a - 12 && x <= a + LARG + 12 ? n : -1; };
function antes(A) {
  const p = A.p, dt = A.dt;
  if (dono !== p) { dono = p; stage = -1; }
  if (stage !== A.stage || lives !== A.lives) {        // nova missão ou perdeu vida
    stage = A.stage; lives = A.lives; carros = []; quedas = []; carroT = 2.5; quedaT = 1; antesY = p.y;
  }
  // lona: caiu em cima, quica mais alto
  const n = barraca(p.x);
  if (n >= 0 && p.vy > 0 && antesY <= LONA && p.y >= LONA) { p.y = LONA; p.vy = -940; p.ground = false; amassa[n] = .25; A.play('mola', .8); }
  antesY = p.y;
  for (const k in amassa) if ((amassa[k] -= dt) <= 0) delete amassa[k];
  // lixo jogado das barracas: dá para pegar no ar ou no chão
  if ((quedaT -= dt) <= 0) {
    quedaT = rnd(.9, 1.5);
    const prox = Math.max(0, Math.ceil((p.x - 500) / PASSO)), x = 500 + prox * PASSO + rnd(20, LARG - 20);
    if (x < A.bin - 150) { const tp = Math.random() < .5 ? A.missao : A.tipos[Math.random() * 4 | 0];
      quedas.push({ type: tp, im: A.lixo(tp), x, y: CHAO - 270, vx: rnd(-70, 40), vy: -160, chao: 0 }); }
  }
  for (const o of quedas) {
    if (o.y < CHAO - 20) { o.vy += 500 * dt; o.y = Math.min(CHAO - 20, o.y + o.vy * dt); o.x += o.vx * dt; } else o.chao += dt;
    if (Math.abs(o.x - p.x) < 45 && o.y > p.y - 150 && o.y < p.y + 5) { o.fim = true; A.pontua(o.type, o.x, o.y); }
  }
  quedas = quedas.filter(o => !o.fim && o.chao < 2.5);
  // carrinhos de feira: vêm pela frente e, às vezes, por trás
  if ((carroT -= dt) <= 0 && p.x > 450 && p.x < A.bin - 350) {
    carroT = rnd(2.8, 4.5); const d = Math.random() < .7 ? -1 : 1;
    carros.push({ x: d < 0 ? A.camX + W + 60 : A.camX - 70, d });
    if (d > 0) A.toast('Carrinho vindo por trás!');
  }
  for (const c of carros) {
    c.x += c.d * (c.d < 0 ? 200 : 520) * dt;
    if (Math.abs(p.x - c.x) < 52 && p.y > CHAO - 58) { A.penalty('O carrinho te atropelou! Volta pro começo do trecho'); return true; }
  }
  carros = carros.filter(c => c.x > A.camX - 120 && c.x < A.camX + W + 120);
  return false;
}
const bola = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const FRUTAS = ['#f97316', '#ef4444', '#facc15', '#65a30d'], TOLDOS = ['#dc2626', '#2563eb', '#16a34a', '#d97706'];
function fundo(g, camX) {
  // mercado de ferro ao fundo
  g.fillStyle = '#e7d3b0'; g.fillRect(0, 250, W, 206);
  for (let x = -((camX * .35) % 160) - 160; x < W + 160; x += 160) {
    g.fillStyle = '#7c4a2d'; g.beginPath(); g.moveTo(x, 252); g.lineTo(x + 80, 196); g.lineTo(x + 160, 252); g.fill();
    g.fillStyle = '#5b6b63'; g.beginPath(); g.roundRect(x + 30, 300, 100, 156, [50, 50, 0, 0]); g.fill();
    g.fillStyle = '#3f4b45'; g.fillRect(x + 76, 300, 8, 156); g.fillRect(x, 252, 10, 204);
  }
  g.fillStyle = '#9a8c7a'; g.fillRect(0, 456, W, 84); g.fillStyle = '#857766'; for (let x = -(camX % 70); x < W; x += 70) g.fillRect(x, 456, 3, 84);
  for (let n = Math.max(0, Math.floor((camX - 700) / PASSO)); 500 + n * PASSO < camX + W + 50; n++) {
    const x = 500 + n * PASSO - camX, afunda = amassa[n] ? 14 : 0, cor = TOLDOS[n % 4];
    g.fillStyle = '#78350f'; g.fillRect(x + 8, LONA, 8, CHAO - LONA); g.fillRect(x + LARG - 16, LONA, 8, CHAO - LONA);
    g.fillRect(x + 4, CHAO - 62, LARG - 8, 40);                                                  // balcão
    for (let i = 0; i < 27; i++) bola(g, x + 18 + (i % 9) * 19, CHAO - 68 - (i % 3 === 0 ? 8 : 0), 9, FRUTAS[(n + Math.floor(i / 9 * 3)) % 4]);
    for (let i = 0; i < 8; i++) {                                                               // lona listrada
      const a = x - 12 + i * (LARG + 24) / 8, w = (LARG + 24) / 8, meio = afunda * Math.sin((i + .5) / 8 * Math.PI);
      g.fillStyle = i % 2 ? '#fff7ed' : cor; g.beginPath(); g.moveTo(a, LONA + meio); g.lineTo(a + w, LONA + meio); g.lineTo(a + w, LONA + 18 + meio); g.arc(a + w / 2, LONA + 18 + meio, w / 2, 0, Math.PI); g.lineTo(a, LONA + meio); g.fill(); }
  }
}
function frente(g, camX, t) {
  for (const o of quedas) { const k = 54 / Math.max(o.im.width, o.im.height), w = o.im.width * k, h = o.im.height * k;
    g.save(); g.globalAlpha = Math.min(1, (2.5 - o.chao) * 2); g.shadowColor = '#fff'; g.shadowBlur = 10; g.drawImage(o.im, o.x - camX - w / 2, o.y - h / 2, w, h); g.restore(); }
  for (const c of carros) { const x = c.x - camX;
    g.save(); g.translate(x, CHAO); g.scale(-c.d, 1);
    g.fillStyle = '#92400e'; g.fillRect(-40, -44, 80, 28);
    for (let i = 0; i < 8; i++) bola(g, -32 + i % 4 * 21, -48 - (i > 3 ? 11 : 0), 11, i % 2 ? '#65a30d' : '#f97316');
    g.strokeStyle = '#44260f'; g.lineWidth = 6; g.beginPath(); g.moveTo(38, -36); g.lineTo(68, -58); g.stroke();
    for (const rx of [-24, 24]) { bola(g, rx, -12, 12, '#1c1917'); g.strokeStyle = '#d6d3d1'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx - 9 * Math.cos(t * 12), -12 - 9 * Math.sin(t * 12)); g.lineTo(rx + 9 * Math.cos(t * 12), -12 + 9 * Math.sin(t * 12)); g.stroke(); }
    g.restore(); }
}
return { antes, fundo, frente, chao: true, LARG, PASSO, estado: () => ({ carros, quedas }) };
})();
