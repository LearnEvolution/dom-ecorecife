/* Fase 7: Barco no Capibaribe. O barco anda sozinho; Pedrinho pula dele para as plataformas e volta. */
window.BARCO = (() => {
const W = 960, CHAO = 488, TOPO = CHAO - 132, CORRENTE = 70, REMO = 170, ANDA = 270;
let dono, lives, barco = 0, plat = [], troncos = [], urubus = [], troncoT, boiaT, urubuT, quem = null, avisou, recado = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const sobre = x => plat.find(q => x > q.a - 12 && x < q.b + 12);
function antes(A) {
  const p = A.p, dt = A.dt; quem = p;
  if (dono !== p) {                                   // fase nova: monta as plataformas
    dono = p; lives = null; plat = [];
    A.binX.forEach((bin, s) => { const ini = s ? A.binX[s - 1] : 120;
      for (const d of [800, 1700]) plat.push({ a: ini + d - 120, b: ini + d + 120 });
      plat.push({ a: bin - 170, b: bin + 60, bin }); });
  }
  if (lives !== A.lives) {                            // começo ou perdeu vida: volta para o barco
    lives = A.lives; barco = p.x = A.inicio + 180; p.y = CHAO; p.vy = 0; p.ground = true; p.noBarco = true; p.deck = null; p.crouch = false;
    troncos = []; urubus = []; troncoT = 3; boiaT = 2; urubuT = 1.5; avisou = null;
  }
  recado -= dt;
  for (let i = A.trash.length - 1; i >= 0; i--) if (sobre(A.trash[i].x)) A.trash.splice(i, 1);
  const mv = A.mv;
  // o barco: obedece só quando o Pedrinho está nele; sozinho, segue a correnteza
  barco += (CORRENTE + (p.noBarco ? mv * REMO : 0)) * dt;
  barco = Math.max(A.inicio + 80, Math.min(A.bin + 30, barco));   // espera embaixo da lixeira até a entrega
  if (p.daLixeira) barco = p.x;                     // vale já neste quadro, antes de testar a queda
  if (mv) p.face = mv;
  p.protegido = p.protegido && p.noBarco && !!sobre(barco);
  p.crouch = (A.baixo || p.protegido) && p.ground;

  if (p.noBarco) {
    p.x = barco; p.y = CHAO; p.vy = 0; p.ground = true;
    if (A.pular && !sobre(p.x)) { p.vy = -820; p.ground = false; p.noBarco = false; p.doBarco = true; p.crouch = false; }
  } else if (p.deck) {
    p.x += mv * 200 * dt;
    if (A.baixo) { p.ground = false; p.deck = null; p.doBarco = false; p.y += 2; }   // ▼ na plataforma: desce
    else if (A.pular) { p.vy = -820; p.ground = false; p.deck = null; p.doBarco = false; }
    else if (p.x < p.deck.a - 12 || p.x > p.deck.b + 12) { p.ground = false; p.deck = null; p.doBarco = false; }
  } else {                                            // no ar
    p.x += (p.doBarco ? (mv < 0 ? 60 : ANDA) : mv * ANDA) * dt;
    if (p.doBarco) barco = Math.max(barco, Math.min(A.bin + 30, p.x));
    const antesY = p.y; p.vy += 2200 * dt; p.y += p.vy * dt;
    const q = sobre(p.x) || (p.doBarco && plat.find(k => p.x < k.a && p.x > k.a - 75));   // pulo quase na beirada: Pedrinho se agarra
    if (p.vy > 0 && q && antesY <= TOPO && p.y >= TOPO) { p.x = Math.max(p.x, q.a); p.y = TOPO; p.vy = 0; p.ground = true; p.deck = q; urubuT = 1.3; }
    else if (p.vy > 0 && p.y >= CHAO) {
      if (Math.abs(p.x - barco) < 80) { p.y = CHAO; p.vy = 0; p.ground = true; p.noBarco = true; p.x = barco; if (sobre(barco)) { p.protegido = true; p.crouch = true; } }
      else { A.penalty('Caiu no rio! Volta pro começo do trecho'); return true; }
    }
  }
  p.x = Math.max(60, p.x);
  // qualquer plataforma de lixeira é segura, mesmo depois da entrega; o barco fica sempre embaixo do Pedrinho
  if (p.noBarco || (p.deck && !p.deck.bin)) p.daLixeira = false;
  if (p.deck && p.deck.bin) p.daLixeira = true;
  const seguro = !!(p.deck && p.deck.bin);
  if (seguro) urubus = [];
  if (p.daLixeira) barco = p.x;
  p.walk = !!p.deck && mv !== 0;
  p.naLixeira = !!(p.deck && p.deck.bin === A.bin);

  // ponte: em pé no barco bate; abaixado passa
  const frente_ = plat.find(q => q.a - barco > 0 && q.a - barco < 330);
  if (p.noBarco && frente_ && avisou !== frente_) { avisou = frente_; A.toast(frente_.bin ? 'Lixeira em cima! Pule na plataforma' : 'Plataforma! Abaixe (▼) ou pule em cima'); }
  if (p.noBarco && !p.crouch && !p.protegido && sobre(barco)) { A.penalty('Bateu na plataforma! Abaixe ou pule'); return true; }
  // o barco foi embora
  if (p.deck && barco > p.deck.b + 180) { A.penalty('O barco foi embora!'); return true; }
  if (p.deck && barco > p.deck.b + 20 && recado <= 0) { recado = 2.5; A.toast('O barco está passando! Pule nele'); }

  // lixo boiando: desce devagar o rio, no mesmo sentido do toco (os fixos continuam)
  for (const l of A.trash) if (l.boia) l.x -= 55 * dt;
  if ((boiaT -= dt) <= 0) {
    boiaT = rnd(2, 3.5); const x = A.camX + W + 40;
    if (!sobre(x) && x < A.bin && !A.trash.some(l => Math.abs(l.x - x) < 220)) {
      const tp = Math.random() < .55 ? A.missao : A.tipos[Math.random() * A.tipos.length | 0];
      A.trash.push({ type: tp, im: A.lixo(tp), x, boia: true });
    }
  }
  // toco: atravessa o rio inteiro; só tira vida de quem está no barco
  troncoT -= dt;
  if (troncoT <= 0) { troncos.push(A.camX + W + 60); troncoT = rnd(3, 4.8); }
  troncos = troncos.map(x => x - 200 * dt).filter(x => x > A.camX - 100);
  // debaixo da plataforma não dá para pular, então ali o toco não machuca
  if (p.noBarco && !sobre(barco) && troncos.some(x => Math.abs(x - barco) < 40)) { A.penalty('Bateu no toco! Volta pro começo do trecho'); return true; }
  // urubu: aparece para quem está na plataforma, na altura da cintura
  if (p.deck && !seguro && (urubuT -= dt) <= 0) { urubuT = rnd(2.6, 3.8); urubus.push({ x: A.camX + W + 40, y: TOPO - 55 }); }
  for (const u of urubus) u.x -= 230 * dt;
  urubus = urubus.filter(u => u.x > A.camX - 80);
  if (urubus.some(u => Math.abs(u.x - p.x) < 40 && u.y + 14 > p.y - 130 && u.y - 14 < p.y)) { A.penalty('O urubu te acertou!'); return true; }
  return false;
}
function fundo(g, camX, t) {
  g.fillStyle = '#2f6b3a'; for (let x = -((camX * .25) % 60) - 60; x < W + 60; x += 60) { g.beginPath(); g.ellipse(x, 400, 46, 26, 0, 0, 7); g.fill(); }
  const agua = g.createLinearGradient(0, 400, 0, 540); agua.addColorStop(0, '#4d8f8a'); agua.addColorStop(1, '#173f4a');
  g.fillStyle = agua; g.fillRect(0, 400, W, 140);
  g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { const x = ((i * 137 - camX * (.5 + i % 4 * .12) - t * 30) % 1000 + 1000) % 1000 - 20, y = 412 + i * 29 % 120; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 4, x + 28, y); g.stroke(); }
  for (const q of plat) { if (q.b - camX < -50 || q.a - camX > W + 50) continue;                       // pilares
    g.fillStyle = '#6b5d52'; g.fillRect(q.a - camX + 6, TOPO, 12, 168); g.fillRect(q.b - camX - 18, TOPO, 12, 168); }
}
function urubu(g, x, y, t) {
  const asa = Math.sin(t * 12) * 16;
  g.fillStyle = '#18181b';
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 6, y); g.lineTo(x + d * 40, y - asa - 6); g.lineTo(x + d * 26, y + 8); g.fill(); }
  g.beginPath(); g.ellipse(x, y + 2, 18, 11, 0, 0, 7); g.fill();
  g.fillStyle = '#a8a29e'; g.beginPath(); g.arc(x - 20, y - 4, 7, 0, 7); g.fill();
  g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(x - 26, y - 6); g.lineTo(x - 36, y - 2); g.lineTo(x - 25, y); g.fill();
}
function frente(g, camX, t) {
  { const x = barco - camX, y = CHAO + Math.sin(t * 4) * 3;                                             // barco
    g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(x - 80, y - 20); g.lineTo(x + 86, y - 20); g.quadraticCurveTo(x + 66, y + 22, x + 30, y + 22); g.lineTo(x - 46, y + 22); g.quadraticCurveTo(x - 72, y + 14, x - 80, y - 20); g.fill();
    g.fillStyle = '#fde047'; g.fillRect(x - 80, y - 23, 166, 7); g.fillStyle = '#fff'; g.font = '14px Arcade'; g.textAlign = 'center'; g.fillText('CAPIBARIBE', x, y + 7); }
  for (const tx of troncos) { const x = tx - camX, y = CHAO - 8 + Math.sin(t * 3 + tx * .02) * 3;
    g.fillStyle = '#6b4423'; g.beginPath(); g.roundRect(x - 34, y - 14, 68, 28, 13); g.fill();
    g.fillStyle = '#d6a76c'; g.beginPath(); g.ellipse(x - 30, y, 8, 12, 0, 0, 7); g.fill(); }
  for (const q of plat) { const x = q.a - camX, w = q.b - q.a; if (x + w < -50 || x > W + 50) continue;   // plataforma
    g.fillStyle = q.bin ? '#a16207' : '#a8a29e'; g.fillRect(x, TOPO, w, 24);
    g.fillStyle = '#facc15'; for (let d = 6; d < w - 14; d += 28) g.fillRect(x + d, TOPO + 17, 14, 6); }
  for (const u of urubus) urubu(g, u.x - camX, u.y, t);
}
return { antes, fundo, frente, chao: true, ALTURA: 132, estado: () => ({ barco, plat, troncos, urubus }) };
})();
