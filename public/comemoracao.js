/* Comemoração no Marco Zero: só desenha quando a tela de vitória está aberta. Fogos: game.js (canvas fx). */
(() => {
const cv = document.getElementById('festa'), g = cv.getContext('2d'), tela = document.getElementById('win');
const im = src => Object.assign(new Image(), { src:'assets/' + src });
const fundo = im('marcozero.jpg'), onibus = im('bus.png'), folha = im('pedrinho.png');
const E = 960 / 1172, DY = -60;                       // foto -> tela
// copas [x, y, raioX, raioY, força] em pixels da foto
const COPAS = [[48,290,72,52,3],[380,258,90,62,3],[955,292,42,30,4],[962,345,34,26,3],[1076,305,50,32,4],[1075,352,46,26,3]];
const LIXEIRAS = [['papel',120],['plastico',225],['metal',735],['vidro',840]].map(([n,x], i) =>
  ({ x, bin:im(`bins/${n}.png`), lixo:[0,1,2].map(k => im(`lixo/${n}${k}.png`)), y:i === 0 || i === 3 ? 465 : 440 }));
const PULO = [1,1,3,4,5,6,6,5,7,8,10,11];            // quadros de pulo (braços para cima no alto)

function arvores(t) {
  COPAS.forEach(([x, y, rx, ry, f], i) => {
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip();
    g.translate(Math.sin(t * 2 + i) * f, Math.cos(t * 3 + i) * f * .4); g.drawImage(fundo, 0, 0); g.restore();
  });
}
function avenida(t) {
  g.fillStyle = '#6b6f78'; g.fillRect(0, 292, 960, 40);
  g.fillStyle = '#d9d4c7'; g.fillRect(0, 290, 960, 3); g.fillRect(0, 331, 960, 4);
  g.fillStyle = '#f5d24a'; for (let x = 0; x < 960; x += 46) g.fillRect(x, 311, 24, 2);
  const bx = 1100 - (t * 110 + 560) % 1500;           // ônibus indo para a esquerda
  g.drawImage(onibus, bx, 248, 176, 64);
  moto((t * 190) % 1200 - 100, 322, '#e23b3b', t); moto((t * 190 + 520) % 1200 - 100, 326, '#1fa15a', t);
}
function moto(x, y, cor, t) {                         // indo para a direita
  g.save(); g.translate(x, y + Math.sin(t * 25) * .6); g.lineCap = 'round';
  const l = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i+1]); g.stroke(); };
  for (const r of [-15, 15]) { g.fillStyle = '#18181b'; g.beginPath(); g.arc(r, 0, 8, 0, 7); g.fill(); g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(r, 0, 3, 0, 7); g.fill(); }
  l(cor, 8, -14, -9, 8, -9); l('#3f3f46', 3, 15, 0, 8, -18);
  l('#1e3a8a', 5, -6, -13, 4, -11, 6, -2); l('#334155', 9, -5, -15, 0, -28); l('#c98d62', 3, 0, -26, 9, -18);
  g.fillStyle = cor; g.beginPath(); g.arc(2, -35, 7, 0, 7); g.fill(); g.fillStyle = '#0f172a'; g.fillRect(4, -38, 6, 5);
  g.restore();
}
function lixeira(b) {
  const w = 82, h = 105, topo = b.y - h;
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(b.x, b.y, 44, 8, 0, 0, 7); g.fill();
  if (b.bin.complete) g.drawImage(b.bin, b.x - w/2, topo, w, h);
  g.save(); g.beginPath(); g.rect(b.x - 50, topo - 60, 100, 70); g.ellipse(b.x, topo + 10, w/2 - 3, 8, 0, 0, Math.PI); g.clip();
  b.lixo.forEach((s, k) => { if (!s.naturalWidth) return; const m = 34 / Math.max(s.width, s.height);
    g.save(); g.translate(b.x + (k - 1) * 21, topo + 3); g.rotate((k - 1) * .25);
    g.drawImage(s, -s.width*m/2, -s.height*m/2, s.width*m, s.height*m); g.restore(); });
  g.restore();
}
function pedrinho(t) {
  const k = (t % 1) / 1, ar = Math.max(0, Math.min(1, (k - .15) / .7)), alt = Math.sin(ar * Math.PI) * 95;
  g.fillStyle = `rgba(0,0,0,${.3 - alt / 500})`; g.beginPath(); g.ellipse(482, 498, 52 - alt * .25, 10, 0, 0, 7); g.fill();
  if (folha.complete) g.drawImage(folha, PULO[Math.floor(k * PULO.length)] * 110, 308, 110, 154, 482 - 77, 498 - 213 - alt, 154, 216);
}
function quadro(ms) {
  requestAnimationFrame(quadro);
  if (tela.classList.contains('hidden') || !fundo.naturalWidth) return;
  const t = ms / 1000;
  g.save(); g.translate(0, DY); g.scale(E, E); g.drawImage(fundo, 0, 0); arvores(t); g.restore();
  avenida(t); LIXEIRAS.forEach(lixeira); pedrinho(t);
}
requestAnimationFrame(quadro);
})();
