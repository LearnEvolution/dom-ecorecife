/* Fase 9 (final): o Monstro do Lixo. Junte 3 lixos da missão e entregue na lixeira para arrancar um pedaço dele. */
window.MONSTRO = (() => {
const W = 960, CHAO = 488, MX = 800;
let dono, stage, lives, itens = [], bolas = [], sacos = [], tItem, tBola, tSaco, tremor = 0, raio = 0, partes = null, abriu = 0, avisou, fim = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
function antes(A) {
  const p = A.p, dt = A.dt, novo = dono !== p;
  if (novo) { dono = p; stage = lives = null; partes = null; fim = 0; }
  if (!partes) partes = Array.from({ length: 16 }, (_, i) => ({ im: A.lixo(A.tipos[i % 4]), a: i * 2.4, r: 25 + i * 37 % 95 }));
  if (stage !== A.stage || lives !== A.lives) {
    if (!novo && stage !== A.stage) { tremor = 1.2; raio = .9; A.toast('Arrancou um pedaço do monstro!'); }
    stage = A.stage; lives = A.lives; itens = []; bolas = []; sacos = []; p.col = 0; tItem = .6; tBola = 3; tSaco = 4; avisou = false;
  }
  tremor = Math.max(0, tremor - dt); raio = Math.max(0, raio - dt); abriu = Math.max(0, abriu - dt);
  p.x = Math.min(p.x, 640);
  const boca = MX - 60;
  // o monstro cospe lixo pela arena
  if ((tItem -= dt) <= 0) {
    tItem = rnd(.7, 1.1); abriu = .25;
    const tp = Math.random() < .5 ? A.missao : A.tipos[Math.random() * 4 | 0], alvo = rnd(190, 600), voo = 1.1;
    itens.push({ tp, im: A.lixo(tp), x: boca, y: CHAO - 190, vx: (alvo - boca) / voo, vy: -220, chao: 0 });
  }
  for (const o of itens) {
    if (o.y < CHAO - 18) { o.vy += 700 * dt; o.y = Math.min(CHAO - 18, o.y + o.vy * dt); o.x += o.vx * dt; } else o.chao += dt;
    if (o.chao > 0 && Math.abs(o.x - p.x) < 36 && o.y > p.y - 135 && o.y < p.y + 5) { o.fim = true; A.pontua(o.tp, o.x, o.y); }
  }
  itens = itens.filter(o => !o.fim && o.chao < 3.5);
  // bolas de entulho rolando: pule
  if ((tBola -= dt) <= 0) { tBola = rnd(3, 4.4) - A.stage * .35; bolas.push({ x: boca, v: 230 + A.stage * 35 }); }
  for (const b of bolas) { b.x -= b.v * dt; if (Math.abs(b.x - p.x) < 40 && p.y > CHAO - 48) { A.penalty('A bola de entulho te pegou!'); return true; } }
  bolas = bolas.filter(b => b.x > -60);
  // a partir do 2º pedaço: saco caindo, com aviso no chão
  if (A.stage > 0 && (tSaco -= dt) <= 0) { tSaco = rnd(3.5, 5) - A.stage * .3; sacos.push({ x: Math.max(180, p.x), t: 1.3 }); }
  for (const s of sacos) { s.t -= dt; if (s.t < .08 && s.t > -.1 && Math.abs(s.x - p.x) < 48 && p.y > CHAO - 150) { A.penalty('Saia da mira: saco de lixo!'); return true; } }
  sacos = sacos.filter(s => s.t > -.35);
  // lixeira só aceita com 3 lixos
  if (p.col >= 3 && !avisou) { avisou = true; A.toast('Leve até a lixeira!'); }
  p.naLixeira = p.col >= 3 && p.x < A.bin + 35;
  return false;
}
const bola = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function fundo(g, camX, t) {
  const ceu = g.createLinearGradient(0, 0, 0, CHAO); ceu.addColorStop(0, '#1e1b4b'); ceu.addColorStop(.6, '#7c2d12'); ceu.addColorStop(1, '#f59e0b');
  g.fillStyle = ceu; g.fillRect(0, 0, W, 456);
  g.fillStyle = '#1c1917'; for (let i = 0; i < 16; i++) { const h = 60 + i * 47 % 110; g.fillRect(i * 62, 456 - h, 56, h); }
  g.fillStyle = '#fde68a'; for (let i = 0; i < 40; i++) if ((i * 7 + Math.floor(t)) % 5) g.fillRect(14 + i % 16 * 62 + (i % 3) * 10, 420 - i % 4 * 18, 5, 7);
  g.fillStyle = '#44403c'; g.fillRect(0, 456, W, 84);
}
function lixao(g, t, delivered) {
  const feitos = delivered.filter(Boolean).length, k = 1 - feitos * .17;
  if (feitos === 4) return;
  const x = MX + (tremor ? Math.sin(t * 60) * 9 : 0);
  g.save(); g.translate(x, CHAO + 8); g.scale(k, k + Math.sin(t * 2) * .015);
  g.fillStyle = '#3f3a2e'; g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(-160, -190, -60, -270); g.quadraticCurveTo(20, -340, 100, -250); g.quadraticCurveTo(180, -170, 170, 0); g.fill();
  for (const q of partes || []) { const px = Math.cos(q.a) * q.r, py = -130 + Math.sin(q.a) * q.r; g.save(); g.translate(px, py); g.rotate(q.a); const s = 52 / Math.max(q.im.width, q.im.height); g.drawImage(q.im, -q.im.width * s / 2, -q.im.height * s / 2, q.im.width * s, q.im.height * s); g.restore(); }
  for (const d of [-1, 1]) { g.strokeStyle = '#3f3a2e'; g.lineWidth = 36; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 130, -150); g.lineTo(d * 185, -90 + Math.sin(t * 3 + d) * 40); g.stroke(); }
  for (const ex of [-75, 5]) { bola(g, ex, -225, 27, '#fef08a'); bola(g, ex - 8, -222, 11, tremor ? '#ef4444' : '#111'); }
  g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(-108, -268); g.lineTo(-50, -246); g.moveTo(38, -268); g.lineTo(-20, -246); g.stroke();
  g.fillStyle = '#1a0f0a'; g.beginPath(); g.ellipse(-40, -165, 52, abriu ? 38 : 16, 0, 0, 7); g.fill();
  g.fillStyle = '#e7e5e4'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-86 + i * 16, -178 - (abriu ? 14 : 0)); g.lineTo(-78 + i * 16, -162 - (abriu ? 14 : 0)); g.lineTo(-70 + i * 16, -178 - (abriu ? 14 : 0)); g.fill(); }
  g.restore();
}
function frente(g, camX, t, delivered) {
  lixao(g, t, delivered);
  const feitos = delivered.filter(Boolean).length;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(MX - 92, 128, 184, 18);                     // vida do monstro
  g.fillStyle = '#ef4444'; for (let i = 0; i < 4 - feitos; i++) g.fillRect(MX - 88 + i * 45, 132, 41, 10);
  if (feitos === 4) { fim += 1 / 60; for (let i = 0; i < 70; i++) { const a = i * 2.4, r = fim * (120 + i * 7); bola(g, MX + Math.cos(a) * r, CHAO - 150 + Math.sin(a) * r, 7, ['#22c55e', '#60a5fa', '#facc15', '#ef4444'][i % 4]); } }
  if (raio > 0) { g.strokeStyle = `rgba(134,239,172,${raio})`; g.lineWidth = 26 * raio; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, CHAO - 80); g.quadraticCurveTo(450, 90, MX - 40, CHAO - 180); g.stroke(); }
  for (const o of itens) { const s = 52 / Math.max(o.im.width, o.im.height); g.save(); g.globalAlpha = Math.min(1, 3.5 - o.chao); g.shadowColor = '#fff'; g.shadowBlur = 12; g.drawImage(o.im, o.x - o.im.width * s / 2, o.y - o.im.height * s / 2, o.im.width * s, o.im.height * s); g.restore(); }
  for (const b of bolas) { g.save(); g.translate(b.x, CHAO - 24); g.rotate(-t * 9); bola(g, 0, 0, 27, '#57534e'); bola(g, 10, -6, 8, '#a16207'); bola(g, -10, 9, 7, '#15803d'); g.fillStyle = '#d6d3d1'; g.fillRect(-18, -14, 12, 7); g.restore(); }
  for (const s of sacos) {
    if (s.t > 0) { g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.beginPath(); g.ellipse(s.x, CHAO + 4, 46, 11, 0, 0, 7); g.stroke(); }
    const y = s.t > .45 ? -60 : CHAO - 30 - Math.max(0, s.t) / .45 * 480; bola(g, s.x, y, 30, '#111827'); g.fillStyle = '#111827'; g.fillRect(s.x - 8, y - 42, 16, 16); }
}
return { antes, fundo, frente, META: 3, estado: () => ({ itens, bolas, sacos }) };
})();
