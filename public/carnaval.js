/* Fase 6: Carnaval no Recife Antigo. Só roda quando a fase tem carnival:true. */
window.CARNAVAL = (() => {
const W = 960, CHAO = 488;
let dono, stage, lives, bonecos = [], bonecoT, sombrinha, sombraT, quem = null;
const rnd = (a, b) => a + Math.random() * (b - a);
const CORES = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#f97316'];
function antes(A) {
  const p = A.p, dt = A.dt; quem = p;
  if (dono !== p) { dono = p; stage = -1; }
  if (stage !== A.stage || lives !== A.lives) {      // nova missão ou perdeu vida: recomeça
    stage = A.stage; lives = A.lives; bonecos = []; bonecoT = 2.5; sombrinha = null; sombraT = 4; p.frevo = 0;
  }
  if (p.frevo > 0) p.frevo -= dt;
  // bonecos gigantes: vêm pela direita; é preciso pular a saia
  bonecoT -= dt;
  if (bonecoT <= 0 && p.x > 450 && p.x < A.bin - 500) { bonecoT = rnd(3.5, 5.5); bonecos.push({ x: A.camX + W + 80, cor: CORES[Math.random() * 6 | 0] }); }
  for (const b of bonecos) {
    b.x -= 110 * dt;
    if (Math.abs(p.x - b.x) < 45 && p.y > CHAO - 68) { A.penalty('O boneco gigante te derrubou! Volta pro começo do trecho'); return true; }
  }
  bonecos = bonecos.filter(b => b.x > A.camX - 120);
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
function boneco(g, b, camX, t) {
  const x = b.x - camX, ginga = Math.sin(t * 5 + b.x * .02);
  g.save(); g.translate(x, CHAO + 4); g.rotate(ginga * .05);
  g.fillStyle = b.cor; g.beginPath(); g.moveTo(-46, 0); g.lineTo(46, 0); g.lineTo(24, -150); g.lineTo(-24, -150); g.fill();   // saia e tronco
  for (let i = 0; i < 9; i++) bola(g, -32 + i * 8, -18 - i % 3 * 24, 5, '#fff');
  g.strokeStyle = b.cor; g.lineWidth = 14; g.lineCap = 'round';
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 22, -138); g.lineTo(d * 52, -90 + d * ginga * 16); g.stroke(); bola(g, d * 52, -90 + d * ginga * 16, 9, '#f2c29b'); }
  bola(g, 0, -184, 36, '#f2c29b');                                  // cabeção
  g.fillStyle = '#3b2314'; g.beginPath(); g.arc(0, -192, 37, Math.PI, 0); g.fill();
  bola(g, -12, -188, 4, '#111'); bola(g, 12, -188, 4, '#111'); bola(g, -20, -172, 6, '#f28b82'); bola(g, 20, -172, 6, '#f28b82');
  g.strokeStyle = '#b91c1c'; g.lineWidth = 4; g.beginPath(); g.arc(0, -176, 14, .3, Math.PI - .3); g.stroke();
  g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(-30, -222); g.lineTo(30, -222); g.lineTo(0, -262); g.fill();
  g.restore();
}
function guarda(g, x, y, r, giro) {                             // sombrinha de frevo
  g.save(); g.translate(x, y); g.rotate(giro);
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, r + 8); g.stroke();
  for (let i = 0; i < 6; i++) { g.fillStyle = CORES[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); g.fill(); }
  g.restore();
}
function frente(g, camX, t) {
  for (const b of bonecos) boneco(g, b, camX, t);
  if (sombrinha) { g.save(); g.shadowColor = '#fff'; g.shadowBlur = 18; guarda(g, sombrinha.x - camX, CHAO - 52 + Math.sin(t * 4) * 6, 30, Math.sin(t * 3) * .2); g.restore(); }
  if (quem && quem.frevo > 0) guarda(g, quem.x - camX + quem.face * 22, quem.y - 160, 34, Math.sin(t * 9) * .25);
  for (let i = 0; i < 60; i++) {                                // confete
    const x = ((i * 173 - camX * .3 + Math.sin(t * 2 + i) * 20) % 1000 + 1000) % 1000 - 20, y = (i * 97 + t * (50 + i % 5 * 14)) % 540;
    g.fillStyle = CORES[i % 6]; g.fillRect(x, y, 7, 4 + Math.abs(Math.sin(t * 6 + i)) * 5);
  }
}
return { antes, fundo, frente, chao: true };
})();
