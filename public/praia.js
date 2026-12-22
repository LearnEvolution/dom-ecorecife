/* Fase 4: Maré em Boa Viagem. Só roda quando a fase tem beach:true. */
window.PRAIA = (() => {
const CHAO = 488, TOPO = CHAO - 90, META = 4, CALMA = 6, AVISO = 2.2, ONDA = 2.2;
let dono, stage, lives, ciclo, fase, decks = [], crabs = [], levados = [], crabT, prevY, recado;
const rnd = (a, b) => a + Math.random() * (b - a);

function lixoNaAreia(A) {                       // a onda traz lixo novo: pelo menos metade é o da missão
  const ini = Math.max(A.inicio + 160, A.p.x - 320), fim = Math.min(A.bin - 170, ini + 900);
  for (let i = 0; i < 5; i++) {
    const tp = i < 3 ? A.missao : A.tipos[Math.random() * A.tipos.length | 0];
    const x = ini + (fim - ini) * (i + rnd(.2, .8)) / 5;
    if (Math.abs(x - A.p.x) > 70) A.trash.push({ type: tp, im: A.lixo(tp), x });
  }
}
function antes(A) {
  const p = A.p, dt = A.dt;
  if (dono !== p) {                             // fase começou: monta os decks
    dono = p; stage = -1; p.col = 0; recado = 0;
    decks = []; A.binX.forEach((bx, s) => { const a = s ? A.binX[s - 1] : 120, len = bx - a, n = Math.round(len / 440);
      for (let k = 0; k < n; k++) decks.push({ x: Math.round(a + len * (k + .5) / n), w: 160 }); });
  }
  if (stage !== A.stage || lives !== A.lives) { // nova missão ou perdeu vida: recomeça o ciclo
    stage = A.stage; lives = A.lives; p.col = 0; ciclo = 0; fase = 'calma'; crabs = []; levados = []; crabT = 3; prevY = p.y;
    A.trash.length = 0; lixoNaAreia(A);
  }
  // subir nos decks
  const d = decks.find(d => Math.abs(p.x - d.x) < d.w / 2);
  if (d && p.vy >= 0 && prevY <= TOPO + 1 && p.y >= TOPO) { p.y = TOPO; p.vy = 0; p.ground = true; }
  else if (p.y < CHAO) p.ground = false;
  prevY = p.y;
  // maré
  ciclo += dt;
  if (fase === 'calma' && ciclo >= CALMA) { fase = 'aviso'; ciclo = 0; A.toast('A MARÉ VAI SUBIR! Suba no deck!'); }
  else if (fase === 'aviso' && ciclo >= AVISO) { fase = 'onda'; ciclo = 0; A.play('thunder', .25);
    levados = A.trash.map(t => ({ ...t, y: 0 })); A.trash.length = 0; }
  else if (fase === 'onda' && ciclo >= ONDA) { fase = 'calma'; ciclo = 0; levados = []; lixoNaAreia(A); }
  if (fase === 'onda' && ciclo > .45 && ciclo < ONDA - .4 && p.y > CHAO - 40) { A.penalty('A onda te pegou! Volta pro começo do trecho'); return true; }
  levados.forEach(l => l.y += 40 * dt);
  // caranguejos
  crabT -= dt;
  if (fase === 'calma' && crabT <= 0 && p.x > 450 && p.x < A.bin - 350) { crabT = rnd(3, 5); crabs.push({ x: A.camX + 1000, v: rnd(150, 210) }); }
  if (fase === 'onda') crabs = [];
  for (const c of crabs) { c.x -= c.v * dt;
    if (Math.abs(p.x - c.x) < 40 && p.y > CHAO - 22) { A.penalty('Um caranguejo te beliscou! Volta pro começo do trecho'); return true; } }
  crabs = crabs.filter(c => c.x > A.camX - 80);
  // a lixeira só abre com a coleta completa
  recado -= dt;
  if (p.col < META && p.x > A.bin - 90) { p.x = A.bin - 90; if (recado <= 0) { recado = 3; A.toast(`Faltam ${META - p.col}! Volte e recolha mais`); } }
  return false;
}
const el = (g, x, y, rx, ry, cor) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
function coqueiro(g, x, t) {
  g.strokeStyle = '#8b5a2b'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 440); g.quadraticCurveTo(x + 30, 350, x + 18, 250); g.stroke();
  const s = Math.sin(t * 1.5 + x) * 5;
  g.lineWidth = 11;
  [[-85, 25, '#15803d'], [85, 30, '#15803d'], [-65, -25, '#22a34a'], [68, -22, '#22a34a'], [0, -48, '#16a34a']].forEach(([dx, dy, c]) => {
    g.strokeStyle = c; g.beginPath(); g.moveTo(x + 18, 250); g.quadraticCurveTo(x + 18 + dx * .6, 225 + dy, x + 18 + dx + s, 262 + dy); g.stroke(); });
  el(g, x + 10, 260, 9, 10, '#6b4423'); el(g, x + 28, 261, 9, 10, '#7c5130');
}
function fundo(g, camX, t) {
  const mar = g.createLinearGradient(0, 338, 0, 428); mar.addColorStop(0, '#0e7490'); mar.addColorStop(1, '#5eead4');
  g.fillStyle = mar; g.fillRect(0, 338, 960, 92);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
  for (let r = 0; r < 4; r++) for (let i = -1; i < 9; i++) { const x = i * 140 + r * 47 - (camX * (.15 + r * .06) + t * 14) % 140, y = 354 + r * 21; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 6, x + 36, y); g.stroke(); }
  const areia = g.createLinearGradient(0, 424, 0, 540); areia.addColorStop(0, '#fde7b0'); areia.addColorStop(1, '#d9a760');
  g.fillStyle = areia; g.fillRect(0, 424, 960, 116);
  g.fillStyle = 'rgba(150,100,45,.3)'; for (let i = 0; i < 70; i++) g.fillRect((i * 137 - camX % 960 + 960) % 960, 434 + i * 53 % 100, 3, 2);
  for (let i = 0; i < 4; i++) coqueiro(g, ((i * 420 + 150 - camX * .5) % 1680 + 1680) % 1680 - 200, t);
  for (const d of decks) { const x = d.x - camX; if (x < -120 || x > 1080) continue;
    g.fillStyle = '#7c4a21'; g.fillRect(x - 66, TOPO + 8, 12, 88); g.fillRect(x + 54, TOPO + 8, 12, 88);
    g.fillStyle = '#b7793f'; g.fillRect(x - 80, TOPO, 160, 15); g.fillStyle = '#e0a667'; g.fillRect(x - 80, TOPO, 160, 4); }
}
function frente(g, camX, t) {
  for (const l of levados) { g.globalAlpha = Math.max(0, 1 - l.y / 80); g.drawImage(l.im, l.x - camX - 22, CHAO - 40 - l.y, 40, 40 * l.im.height / l.im.width); } g.globalAlpha = 1;
  for (const c of crabs) { const x = c.x - camX, a = Math.sin(t * 20) * 4;
    g.strokeStyle = '#b91c1c'; g.lineWidth = 4;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + s * 14, 474 + i * 3); g.lineTo(x + s * (30 + i * 3), 486 + (i % 2 ? a : -a) * .6); g.stroke(); }
    el(g, x, 473, 23, 14, '#ef4444');
    for (const s of [-1, 1]) { el(g, x + s * 29, 460 + a * s, 9, 8, '#dc2626'); el(g, x + s * 8, 456, 5, 6, '#fff'); el(g, x + s * 8, 456, 2.5, 3, '#111'); } }
  if (fase !== 'calma') {
    const k = fase === 'aviso' ? .08 + .05 * Math.sin(t * 12) : Math.min(1, ciclo / .5, (ONDA - ciclo) / .5);
    const y = 428 + 30 * Math.max(0, k);
    const topo = fase === 'aviso' ? 420 + k * 60 : 540 - (540 - 424) * Math.max(0, k);
    g.beginPath(); g.moveTo(0, 540);
    if (fase === 'onda') { for (let x = 0; x <= 960; x += 40) g.lineTo(x, topo + 24 + Math.sin(x * .03 + t * 7) * 8); g.lineTo(960, 540); g.closePath(); g.fillStyle = 'rgba(34,190,220,.62)'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }
    else { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 960; x += 30) g.lineTo(x, y + Math.sin(x * .04 + t * 9) * 5); g.stroke();
      g.font = '30px Arcade'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#0e7490'; g.lineWidth = 5; const s = 'MARÉ SUBINDO!'; g.strokeText(s, 480, 190); g.fillText(s, 480, 190); }
  }
}
return { antes, fundo, frente, META };
})();
