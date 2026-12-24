// Dom - EcoRecife (versão web). Missões de reciclagem em sequência.
(() => {
const W = 960, H = 540, GROUND = 488, SPEED = 270, PX_M = 40; let WORLD = 10000;
const TIPOS = ['papel','vidro','metal','plastico'];
const LEVELS = [
  { missions:['papel','vidro','metal','plastico'], world:10000, bus:[1500,3500,5500,7300,9000], hazards:false, theme:'day', music:'t1' },
  { missions:['plastico','metal','papel','vidro'], world:11000, bus:[1800,4200,6400,8600,10200], hazards:true, theme:'dusk', music:'t2',
    intro:{ sub:'ENTARDECER NO RECIFE', steps:['Pule os <b class="text-amber-300">bueiros</b>','Pule os <b class="text-amber-300">ratos</b>','Cair ou ser pego = perde ♥'] } },
  { missions:['vidro','papel','plastico','metal'], world:12000, bus:[2000,4400,6800,9000,11000], hazards:true, storm:true, stars:true, rain:true, theme:'night', music:'t3',
    intro:{ sub:'NOITE DE CHUVA NO RECIFE', steps:['Lanterna: <b class="text-amber-300">você enxerga pouco</b>','Saia do <b class="text-red-400">círculo vermelho</b>: vem raio!','Poças deixam lento · <b class="text-yellow-300">★</b> no alto valem pontos'] } },
  { missions:['plastico','vidro','papel','metal'], world:9000, bus:[], hazards:false, beach:true, theme:'day', music:'t4',
    intro:{ sub:'VERÃO EM BOA VIAGEM', steps:['Recolha <b class="text-amber-300">4 lixos</b> antes que a onda leve','Maré subindo: <b class="text-sky-300">pule no deck</b>','Pule os <b class="text-red-400">caranguejos</b>'] } },
  { missions:['metal','papel','plastico','vidro'], world:9500, bus:[], hazards:false, wind:true, theme:'day', music:'t5',
    intro:{ sub:'VENTANIA NO MANGUE DO RECIFE', steps:['Apanhe <b class="text-amber-300">5 lixos</b> no ar: ande e pule','Aviso de <b class="text-sky-300">rajada</b>: a queda muda de lado','Fuja dos <b class="text-red-400">galhos</b> e pule a <b class="text-amber-300">capivara</b>'] } },
  { missions:['plastico','metal','vidro','papel'], world:11000, bus:[], hazards:false, carnival:true, theme:'day', music:'t6',
    intro:{ sub:'CARNAVAL NO RECIFE ANTIGO', steps:['Recolha o <b class="text-amber-300">lixo da folia</b>','Viu o farol e a buzina? Pule as <b class="text-red-400">motos no grau</b>','Pegue a <b class="text-sky-300">sombrinha de frevo</b> e pule mais alto'] } },
  { missions:['vidro','plastico','papel','metal'], world:11000, bus:[], hazards:false, boat:true, theme:'day', music:'t7',
    intro:{ sub:'DE BARCO NO CAPIBARIBE', steps:['Pesque o <b class="text-amber-300">lixo do rio</b> de barco','A <b class="text-amber-300">lixeira</b> fica em cima da plataforma','Cuidado com <b class="text-red-400">tocos</b> e <b class="text-sky-300">urubus</b>'] } },
  { missions:['papel','metal','plastico','vidro'], world:11000, bus:[], hazards:false, feira:true, theme:'day', music:'t8',
    intro:{ sub:'FEIRA DE SÃO JOSÉ', steps:['Pule na <b class="text-amber-300">lona</b> e quique alto','Pegue o lixo que <b class="text-sky-300">cai das barracas</b>','Pule os <b class="text-red-400">carrinhos</b>'] } },
  { missions:['papel','plastico','vidro','metal'], world:960, bus:[], hazards:false, boss:true, theme:'day', music:'music2',
    intro:{ sub:'O MONSTRO DO LIXO', steps:['Junte <b class="text-amber-300">3 lixos</b> da missão','Leve até a lixeira e <b class="text-sky-300">arranque um pedaço</b>','Pule o <b class="text-red-400">entulho</b> e fuja dos sacos'] } }
];
const extra = () => LEVELS[lvl].beach ? PRAIA : LEVELS[lvl].wind ? VENTO : LEVELS[lvl].carnival ? CARNAVAL : LEVELS[lvl].boat ? BARCO : LEVELS[lvl].feira ? FEIRA : LEVELS[lvl].boss ? MONSTRO : null;   // lógica própria das fases 4 e 5
let MISSIONS = LEVELS[0].missions;
const NOME = { papel:'PAPEL', vidro:'VIDRO', metal:'METAL', plastico:'PLÁSTICO' };
const COR = { vidro:'#22c55e', plastico:'#ef4444', metal:'#eab308', papel:'#3b82f6' };
const BIN_H = 110;
let BUS_AT = LEVELS[0].bus; const BUS_S = .9;
const cv = document.getElementById('c'), g = cv.getContext('2d'), fxc = document.getElementById('fx'), f = fxc.getContext('2d');
const $ = id => document.getElementById(id);
const img = {};
let manifest, ready = false;

// ---------- sombreamento realista (mantém a cor, só adiciona luz e sombra) ----------
function shade(im, side = .1, cm) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop';
  let gr = x.createLinearGradient(0, 0, 0, c.height);
  gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(10,10,50,.32)');
  x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
  if (side) { gr = x.createLinearGradient(0, 0, c.width, 0); gr.addColorStop(0, `rgba(255,255,255,${side})`); gr.addColorStop(1, `rgba(10,10,50,${side * 1.7})`); x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height); }
  if (cm) c.cm = cm; return c;
}
function dimmed(c) { const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; const x = d.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(15,25,50,.45)'; x.fillRect(0, 0, d.width, d.height); return d; }
// tamanho real relativo (cm): cadeira ~80px; chave/cadeado/lata bem menores
const tsize = im => { const px = Math.max(30, 80 * Math.sqrt((im.cm || 40) / 90)), k = px / Math.max(im.width, im.height); return { w: im.width * k, h: im.height * k }; };

const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = src; });
async function boot() {
  manifest = await (await fetch('assets/lixo/manifest.json')).json();
  const list = { street:'street.png', sky:'skyline.png', c1:'cloud1.png', c2:'cloud2.png', plane:'plane.png', idle:'idle.png', bus:'bus.png', fw1:'fw1.png', fw4:'fw4.png' };
  for (let i=1;i<=9;i++) list['w'+i]=`walk/${i}.png`;
  for (let i=1;i<=10;i++) list['j'+i]=`jump/${i}.png`;
  for (const t of TIPOS) list['bin_'+t]=`bins/${t}.png`;
  for (const t in manifest) manifest[t].forEach((it,k)=>list[`l_${t}${k}`]=`lixo/${it.f}`);
  await Promise.all(Object.entries(list).map(async ([k,v]) => img[k] = await load('assets/'+v)));
  for (const k of ['idle', ...Array.from({length:9},(_, i)=>'w'+(i+1)), ...Array.from({length:10},(_, i)=>'j'+(i+1))]) img[k] = shade(img[k], 0);
  for (const t of TIPOS) { img['bin_'+t] = shade(img['bin_'+t], .1); img['bin_dim_'+t] = dimmed(img['bin_'+t]); }
  for (const t in manifest) manifest[t].forEach((it,k) => img[`l_${t}${k}`] = shade(img[`l_${t}${k}`], .12, it.cm));
  const tint = (im, col) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
  img.skyD = tint(img.sky, 'rgba(45,20,85,.75)'); img.streetD = tint(img.street, 'rgba(70,35,110,.40)'); img.c1D = tint(img.c1, 'rgba(255,110,120,.45)'); img.c2D = tint(img.c2, 'rgba(255,110,120,.45)');
  img.skyN = tint(img.sky, 'rgba(5,10,40,.86)'); img.streetN = tint(img.street, 'rgba(8,16,60,.55)'); img.c1N = tint(img.c1, 'rgba(10,15,45,.72)'); img.c2N = tint(img.c2, 'rgba(10,15,45,.72)');
  TRILHA(ac, bufs);
  await Promise.all(['LixoOK','LixoErrado','DamagePlayer','explosion_Lixo','music','music2','music3','thunder','zap','rain','squeak','fase','win','lose','fireworks'].map(async n => {
    try { const ab = await (await fetch(`assets/snd/${n}.${EXT}`)).arrayBuffer(); bufs[n] = await new Promise((ok, no) => ac.decodeAudioData(ab, ok, no)); }
    catch (e) { console.warn('áudio falhou:', n, e); } }));
  ready = true;
}
// ---------- áudio (Web Audio) ----------
const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), bufs = {};
const EXT = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
let musicSrc = null, musicGain = null;
const play = (n, vol = .8) => { if (!bufs[n] || ac.state !== 'running') return; const s = ac.createBufferSource(), gn = ac.createGain(); s.buffer = bufs[n]; gn.gain.value = vol; s.connect(gn).connect(ac.destination); s.start(); };
let rainSrc = null;
function stopMusic() { try { musicSrc && musicSrc.stop(); } catch (e) {} musicSrc = null; try { rainSrc && rainSrc.stop(); } catch (e) {} rainSrc = null; }
function startRain(vol = .22) { if (!bufs.rain || ac.state !== 'running') return; rainSrc = ac.createBufferSource(); const gn = ac.createGain(); rainSrc.buffer = bufs.rain; rainSrc.loop = true; gn.gain.value = vol; rainSrc.connect(gn).connect(ac.destination); rainSrc.start(); }
function startMusic(vol, nome = 'music') { stopMusic(); if (!bufs[nome] || ac.state !== 'running') return; musicSrc = ac.createBufferSource(); musicGain = ac.createGain(); musicSrc.buffer = bufs[nome]; musicSrc.loop = true; musicGain.gain.value = vol; musicSrc.connect(musicGain).connect(ac.destination); musicSrc.start(); }
function titleMusic() { if (scene === 'title' && !musicSrc) startMusic(.22, 't1'); }
function unlock() { if (ac.state !== 'running') ac.resume().then(() => { if (ready) titleMusic(); }).catch(() => {}); }
['pointerdown','keydown','touchstart'].forEach(ev => addEventListener(ev, unlock, { passive:true }));

// ---------- entrada ----------
const keys = { left:false, right:false, jump:false, down:false }, hit = {};
const map = { ArrowDown:'down', s:'down', S:'down', ArrowLeft:'left', a:'left', A:'left', ArrowRight:'right', d:'right', D:'right', ' ':'jump', ArrowUp:'jump', w:'jump', W:'jump' };
addEventListener('keydown', e => { const k = map[e.key]; if (k) { if (!keys[k]) hit[k] = true; keys[k] = true; e.preventDefault(); }
  if (e.key === 'Enter') { if (scene === 'levelup') nextLevel(); else if (scene === 'title' || scene === 'over' || scene === 'win') start(); } });
addEventListener('keyup', e => { const k = map[e.key]; if (k) keys[k] = false; });
document.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (!keys[k]) hit[k] = true; keys[k] = true; });
  for (const ev of ['pointerup','pointercancel','pointerleave']) b.addEventListener(ev, () => keys[k] = false);
});

// ---------- estado ----------
let scene = 'title', lvl = 0, lvlStartTotal = 0, holes = [], rats = [], ratT = 3, puddles = [], strikes = [], starsL = [], drops = [], flash = 0, flashT = 6, strikeT = 5, splashT = 0, factT = 0, hintStrike = false, p, trash, lives, pts, total, stage, stageStart, binX, delivered, popT, wp, spawnT, camX, t = 0, toastT = 0, bubbleT = 0, clouds, planeX, bus, busDone;
const rnd = (a,b) => a + Math.random()*(b-a);
const miss = () => MISSIONS[stage];
const SCREENS = ['title','over','win','winUI','lvl'];
const STARS = Array.from({ length:70 }, () => ({ x:rnd(0,W), y:rnd(0,250), r:rnd(.6,1.7), p:rnd(0,6) }));

function reset(lv = 0, keep = false) {
  lvl = lv; const L = LEVELS[lv]; MISSIONS = L.missions; WORLD = L.world; BUS_AT = L.bus;
  p = { x:120, y:GROUND, vy:0, face:1, ground:true, walk:false, fall:0 };
  trash = []; wp = []; rats = []; ratT = rnd(3,5); lives = 3; pts = 0; if (!keep) total = 0; stage = 0; stageStart = 120; spawnT = 1; camX = 0; bubbleT = 4;
  binX = MISSIONS.map((_, i) => Math.round(WORLD * (i + 1) / MISSIONS.length)); if (L.boss) binX = MISSIONS.map(() => 110);   // uma lixeira só, à esquerda
  delivered = MISSIONS.map(() => false); popT = MISSIONS.map(() => 0);
  $('btnDown').hidden = !L.boat;
  holes = []; if (L.hazards) binX.forEach((bx, s) => { let x = (s ? binX[s-1] : 120) + 520; while (x < bx - 450) { holes.push({ x:Math.round(x), w:Math.round(rnd(100,125)) }); x += L.storm ? rnd(450, 700) : rnd(520, 820); } });
  puddles = []; starsL = []; strikes = []; flash = 0; flashT = rnd(3,6); strikeT = rnd(5,8); factT = 0; hintStrike = false;
  if (L.storm) binX.forEach((bx, s) => { let x = (s ? binX[s-1] : 120) + 380; while (x < bx - 450) { const w = Math.round(rnd(150,230)); if (!holes.some(h => Math.abs(h.x - x) < (h.w + w)/2 + 80)) puddles.push({ x:Math.round(x), w }); x += rnd(380, 640); } });
  if (L.stars) { let x = 800; while (x < WORLD - 500) { if (!binX.some(b => Math.abs(b - x) < 350)) starsL.push({ x:Math.round(x), y:GROUND - rnd(200, 228), got:false, p:rnd(0,6) }); x += rnd(650, 1000); } }
  drops = Array.from({ length:140 }, () => ({ x:rnd(0,W), y:rnd(0,H), v:rnd(650,900), l:rnd(10,20) }));
  clouds = Array.from({length:8}, () => ({ x:rnd(0,WORLD), y:rnd(20,160), k:Math.random()<.5?'c1':'c2', s:rnd(.3,.5) }));
  planeX = W + 100; bus = { x:-9999, on:false }; busDone = BUS_AT.map(() => false);
  $('marks').innerHTML = binX.map((x,i) => `<i id="mk${i}" style="position:absolute;bottom:0;left:${x/WORLD*100}%;width:10px;height:10px;margin-left:-8px;border-radius:50%;background:${COR[MISSIONS[i]]};box-shadow:0 0 0 2px #fff"></i>`).join('');
  hud();
}
function go(lv) { scene = 'play'; $('hud').classList.remove('invisible'); $('barwrap').classList.remove('invisible'); SCREENS.forEach(i => $(i).classList.add('hidden')); unlock(); startMusic(.3, LEVELS[lv].music); if (LEVELS[lv].rain) startRain(); $('fact').classList.add('hidden'); factT = 0; }
function start() {
  if (!ready) return;
  const lv = scene === 'over' ? lvl : ({ 1:0, 2:1, 3:2, 4:3, 5:4, 6:5, 7:6, 8:7, 9:8 })[new URLSearchParams(location.search).get('fase')] || 0;               // perdeu na fase 2? tenta a fase 2 de novo
  fxStop(); reset(lv, false); if (lv === 0) lvlStartTotal = 0; else total = lvlStartTotal; hud(); go(lv);
}
function nextLevel() { if (scene !== 'levelup') return; fxStop(); lvlStartTotal = total; const nx = lvl + 1; reset(nx, true); go(nx); }
function levelDone() { scene = 'levelup'; stopMusic(); const nx = lvl + 1, I = LEVELS[nx].intro;
  $('lvlDone').textContent = `FASE ${lvl + 1} CONCLUÍDA!`; $('lvlTitle').textContent = `FASE ${nx + 1}`; $('lvlSub').textContent = I.sub; $('btnNext').textContent = `COMEÇAR FASE ${nx + 1}`;
  $('lvlSteps').innerHTML = I.steps.map(s => `<div class="step">${s}</div>`).join(''); $('lvlTotal').textContent = total; $('fact').classList.add('hidden');
  $('lvl').classList.remove('hidden'); play('fase', .9); }
function end(kind) {
  scene = kind; stopMusic();
  if (kind === 'over') { $('over').classList.remove('hidden'); play('lose'); }
  else { $('win').classList.remove('hidden'); $('winUI').classList.remove('hidden'); $('winTotal').textContent = total; $('winLives').textContent = '♥'.repeat(lives);
    play('win', .85); setTimeout(() => scene === 'win' && play('fireworks', .55), 1200); fxFireworks(); }
}
$('btnStart').onclick = start; $('btnNext').onclick = nextLevel;
document.querySelectorAll('.again').forEach(b => b.onclick = start);

function toast(msg) { const e = $('toast'); e.textContent = msg; e.classList.remove('hidden'); toastT = 2; }
function hud() {
  $('score').textContent = pts; $('total').textContent = total;
  $('lives').innerHTML = [0,1,2].map(i => `<span style="color:${i < lives ? '#ef4444' : '#475569'}">♥</span>`).join('');
  const m = miss(), n = $('typeName'); n.textContent = 'SÓ ' + NOME[m]; n.style.color = COR[m]; $('mission').style.borderColor = COR[m];
  $('stageN').textContent = (stage + 1) + '/' + MISSIONS.length; $('lvlN').textContent = lvl + 1;
  $('dist').textContent = 'lixeira a ' + Math.max(0, Math.round((binX[stage] - p.x) / PX_M)) + ' m';
  $('bar').style.width = Math.min(100, p.x / WORLD * 100) + '%';
  if (LEVELS[lvl].boss) $('dist').textContent = `coleta ${Math.min(p.col || 0, 3)}/3`;
  else if (extra() && extra().META) $('dist').textContent = `coleta ${Math.min(p.col || 0, extra().META)}/${extra().META} · ` + $('dist').textContent;
  delivered.forEach((d, i) => { const e = $('mk' + i); if (e) e.style.opacity = d ? .35 : 1; });
}
function burst(x, y, col, n = 30) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(80, 320); wp.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s - 140, life:rnd(.6,1.1), max:1.1, col, r:rnd(2,4.5) }); } }

// ---------- efeitos de vitória / derrota ----------
let fxMode = null, parts = [], rockets = [], sprites = [], fxT = 0, spT = 0;
function fxStop() { fxMode = null; f.clearRect(0,0,W,H); cv.classList.remove('dirty'); }
function fxFireworks() { fxMode = 'fw'; parts = []; rockets = []; sprites = []; fxT = 0; spT = .4; }
function explode(x, y, hue) {
  const kind = Math.random(), n = kind < .35 ? 70 : 54;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, s = kind < .35 ? 190 : rnd(60, 240), h2 = kind > .7 && i % 2 ? hue + 140 : hue;
    parts.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, life:rnd(1,kind > .7 ? 2 : 1.5), hue:h2 + rnd(-12,12), g:kind > .7 ? 70 : 140 }); }
}
function fxStep(dt) {
  if (fxMode !== 'fw') return;
  f.globalCompositeOperation = 'destination-out'; f.fillStyle = 'rgba(0,0,0,.22)'; f.fillRect(0,0,W,H);     // rastro
  f.globalCompositeOperation = 'lighter';
  if ((fxT -= dt) <= 0) { fxT = rnd(.18,.45); rockets.push({ x:rnd(100,W-100), y:H, ty:rnd(70,280), hue:Math.floor(rnd(0,360)) }); }
  if ((spT -= dt) <= 0) { spT = rnd(1.4,2.4); const im = Math.random() < .5 ? img.fw1 : img.fw4; sprites.push({ im, x:rnd(160,W-160), y:rnd(110,300), a:0 }); }
  for (const r of rockets) { r.y -= 520*dt; f.fillStyle = '#fff'; f.fillRect(r.x-1.5, r.y, 3, 14); if (r.y <= r.ty) { r.dead = true; explode(r.x, r.y, r.hue); } }
  rockets = rockets.filter(r => !r.dead);
  for (const s of sprites) { s.a += dt; const k = .35 + Math.min(1, s.a / 1.1) * .85, w = 260 * k, h = w * s.im.height / s.im.width; f.globalAlpha = Math.max(0, 1 - Math.pow(s.a / 2, 2)); f.drawImage(s.im, s.x - w/2, s.y - h/2, w, h); f.globalAlpha = 1; }
  sprites = sprites.filter(s => s.a < 2);
  for (const q of parts) { q.x += q.vx*dt; q.y += q.vy*dt; q.vy += q.g*dt; q.vx *= .992; q.life -= dt; f.fillStyle = `hsla(${q.hue},100%,62%,${Math.max(0,Math.min(1,q.life))})`; f.beginPath(); f.arc(q.x, q.y, 2.6, 0, 7); f.fill(); }
  parts = parts.filter(q => q.life > 0); f.globalCompositeOperation = 'source-over';
}

// ---------- lógica ----------
const FATOS = {
  papel:['Reciclar papel ajuda a poupar árvores, água e energia.','Papel muito sujo de gordura, como caixa de pizza suja, é mais difícil de reciclar.'],
  vidro:['O vidro pode ser reciclado muitas vezes sem perder a qualidade.','Vidro quebrado deve ser embalado com cuidado para não machucar quem faz a coleta.'],
  metal:['Reciclar alumínio gasta bem menos energia do que fabricar a partir do minério.','Uma lata reciclada pode virar uma lata nova em pouco tempo.'],
  plastico:['Plástico jogado na rua pode entupir bueiros e piorar os alagamentos.','Garrafas PET podem virar fibras para roupas, cordas e até vassouras.']
};
function showFact(tp) { const l = FATOS[tp]; $('factTxt').textContent = l[Math.floor(Math.random() * l.length)]; $('fact').classList.remove('hidden'); factT = 6; }
function penalty(msg) {
  lives--; play('DamagePlayer'); toast(msg);
  if (lives <= 0) { hud(); end('over'); return true; }
  p.x = stageStart; p.vy = 0; p.fall = 0; trash = []; rats = []; strikes = []; pts = 0; bubbleT = 3; ratT = rnd(3,5); hud(); return false;
}
function update(dt) {
  if (p.fall > 0) { p.fall -= dt; if (p.fall <= 0) penalty('Caiu no bueiro! Volta pro começo do trecho'); return; }
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (mv) p.face = mv;
  p.walk = mv !== 0;
  const pular = hit.jump, barco = !!LEVELS[lvl].boat;   // na fase do barco, o movimento fica em barco.js
  hit.jump = hit.left = hit.right = false;
  if (!barco) {
  if (pular && p.ground && !p.prep) p.prep = barco || mv ? .001 : .09;          // um instante agachando antes de sair do chão
  if (p.prep > 0 && (p.prep -= dt) <= 0) { p.prep = 0; if (p.ground) { p.vy = p.frevo > 0 ? -1020 : -820; p.ground = false; } }
  const wet = p.ground && puddles.some(q => Math.abs(p.x - q.x) < q.w/2);
  if (wet && mv && (splashT -= dt) <= 0) { splashT = .07; burst(p.x, GROUND - 2, '#bfe0ff', 4); }
  if (p.ground && p.noAr) p.trava = mv ? 0 : .22;                      // caiu do pulo: firma os pés antes de andar
  p.noAr = !p.ground; if (p.trava > 0) p.trava -= dt;
  const vel = !p.ground ? 215 : p.trava > 0 ? 0 : 210;           // anda na moral; no ar vai um pouco mais longe
  p.x = Math.max(60, Math.min(WORLD, p.x + mv * vel * (wet ? .5 : 1) * dt));
  p.vy += 2200 * (Math.abs(p.vy) < 180 ? .65 : 1) * dt; p.y += p.vy * dt;
  if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.ground = true; }
  }
  camX = Math.max(0, Math.min(WORLD - W + 200, p.x - 320));
  if (LEVELS[lvl].boss) camX = 0;                       // arena parada
  if (p.ground) for (const h of holes) if (Math.abs(p.x - h.x) < h.w/2 - 12) { p.fall = .5; play('LixoErrado'); return; }   // caiu no bueiro

  if (extra() && extra().antes({ pontua:(tp, x, y) => { const ok = tp === miss(); pts += ok ? 10 : -10; if (ok) p.col = (p.col || 0) + 1; play(ok ? 'LixoOK' : 'LixoErrado'); burst(x, y, COR[tp], 10); }, p, dt, camX, baixo:keys.down, mv, pular, stage, lives, trash, binX, bin:binX[stage], inicio:stageStart, missao:miss(), tipos:TIPOS, toast, play, penalty,
    lixo:tp => img[`l_${tp}${Math.floor(Math.random() * manifest[tp].length)}`] })) return;

  spawnT -= dt;
  if (spawnT <= 0 && (!extra() || extra().chao)) { spawnT = .9;
    const sx = p.x + 640, last = trash.length ? trash[trash.length-1].x : -9999;
    if ((barco || p.walk && p.face > 0) && sx < binX[stage] - 150 && sx - last > 260 && trash.length < 14 && !holes.some(h => Math.abs(h.x - sx) < h.w/2 + 90)) {
      const tp = Math.random() < .45 ? miss() : MISSIONS[Math.floor(Math.random()*MISSIONS.length)], k = Math.floor(Math.random()*manifest[tp].length);
      trash.push({ type:tp, im:img[`l_${tp}${k}`], x:sx }); } }

  const pw = 46, hh = 130, pr = { x:p.x - pw/2, y:p.y - hh, w:pw, h:hh };
  for (const tr of trash) {
    const s = tsize(tr.im);
    if (pr.x < tr.x + s.w/2 && pr.x + pr.w > tr.x - s.w/2 && pr.y < GROUND && pr.y + pr.h > GROUND - s.h) {
      tr.hit = true; burst(tr.x, GROUND - s.h/2, COR[tr.type], 10);
      if (tr.type === miss()) { pts += 10; p.col = (p.col || 0) + 1; play('LixoOK'); } else { pts -= 10; play('LixoErrado'); }
      hud();
    }
  }
  trash = trash.filter(x => !x.hit && x.x > camX - 300);

  if ((p.x >= binX[stage] - (barco ? 90 : 10) || LEVELS[lvl].boss) && (!barco && !LEVELS[lvl].boss || p.naLixeira)) {
    if (pts <= 0) { if (penalty('Pontos negativos! Volta pro começo do trecho')) return;
    } else {
      delivered[stage] = true; popT[stage] = .5; total += pts; pts = 0; stageStart = binX[stage]; play('explosion_Lixo');
      burst(binX[stage], GROUND - BIN_H, COR[miss()], 40); burst(binX[stage], GROUND - BIN_H, '#ffffff', 16);
      if (stage === MISSIONS.length - 1) { hud(); scene = 'celebrate'; setTimeout(() => { if (scene === 'celebrate') lvl < LEVELS.length - 1 ? levelDone() : end('win'); }, 1500); return; }
      showFact(miss()); stage++; bubbleT = 4; toast('Entregue! Nova missão: ' + NOME[miss()]);
    }
    hud();
  }

  if (LEVELS[lvl].hazards) {                        // ratos aparecem de repente atravessando a rua
    ratT -= dt;
    if (ratT <= 0 && p.x > 500 && p.x < binX[stage] - 300 && rats.length < 2) { ratT = LEVELS[lvl].storm ? rnd(2.2, 4.2) : rnd(2.8, 5.5); rats.push({ x:camX + W + 40, v:rnd(310, 370) + (LEVELS[lvl].storm ? 50 : 0) }); play('squeak', .55); }
    for (const r of rats) { r.x -= r.v * dt;
      if (!r.hit && pr.x < r.x + 24 && pr.x + pr.w > r.x - 24 && p.y > GROUND - 22) { r.hit = true; burst(p.x, GROUND - 20, '#ef4444', 14); if (penalty('Um rato te pegou! Volta pro começo do trecho')) return; break; } }
    rats = rats.filter(r => r.x > camX - 120);
  }
  if (LEVELS[lvl].storm) {                          // raios: círculo vermelho avisa, só adianta sair de baixo
    strikeT -= dt;
    if (strikeT <= 0 && p.x > 600 && p.x < binX[stage] - 260) { strikeT = rnd(4.5, 7.5); strikes.push({ x:Math.round(p.x + rnd(90, 430)), warn:1.4, bolt:0 });
      if (!hintStrike) { hintStrike = true; toast('Cuidado! Saia do círculo vermelho antes do raio!'); } }
    let zapped = false;
    for (const s of strikes) { if (s.bolt > 0) { s.bolt -= dt; if (s.bolt <= 0) s.done = true; } else if (!s.done && (s.warn -= dt) <= 0) {
      s.bolt = .3; flash = 1; play('zap', .9); burst(s.x, GROUND - 10, '#bfe3ff', 26); s.pts = [[0,0]]; for (let y = 40; y < GROUND; y += 40) s.pts.push([rnd(-22,22), y]); s.pts.push([0, GROUND + 6]);
      if (Math.abs(p.x - s.x) < 40) zapped = true; } }
    strikes = strikes.filter(s => !s.done);
    if (zapped && penalty('Um raio te atingiu! Volta pro começo do trecho')) return;
  }
  if (LEVELS[lvl].stars) for (const st of starsL) if (!st.got && pr.x < st.x + 16 && pr.x + pr.w > st.x - 16 && pr.y < st.y + 16 && pr.y + pr.h > st.y - 16) { st.got = true; pts += 20; play('LixoOK'); burst(st.x, st.y, '#fde047', 16); toast('★ +20'); hud(); }
  BUS_AT.forEach((x, i) => { if (!busDone[i] && p.x >= x) { busDone[i] = true; bus = { x:W + 40, on:true }; } });
  if (bus.on) { bus.x -= 420 * dt; if (bus.x < -img.bus.width * BUS_S - 40) bus.on = false; }
  if (bubbleT > 0) bubbleT -= dt;
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').classList.add('hidden');
  hud();
}
function ambient(dt) {   // anima mesmo na tela final
  if (factT > 0 && (factT -= dt) <= 0) $('fact').classList.add('hidden');
  if (flash > 0) flash = Math.max(0, flash - dt * 2.6);
  if (LEVELS[lvl].rain && !['levelup','fase4','win'].includes(scene)) {
    for (const d of drops) { d.y += d.v * dt; d.x -= d.v * .12 * dt; if (d.y > H) { d.y = -20; d.x = rnd(0, W + 60); } }
    if ((flashT -= dt) <= 0) { flashT = rnd(4, 9); flash = 1; setTimeout(() => { flash = Math.max(flash, .8); }, 140); setTimeout(() => play('thunder', .8), rnd(300, 1300)); }
  }
  for (const c of clouds) c.x += c.s * 20 * dt;
  planeX -= 110 * dt; if (planeX < -img.plane.width) planeX = W + 300;
  popT = popT.map(v => Math.max(0, v - dt));
  for (const q of wp) { q.x += q.vx*dt; q.y += q.vy*dt; q.vy += 520*dt; q.life -= dt; }
  wp = wp.filter(q => q.life > 0);
}

// ---------- desenho ----------
function tile(im, par, y) { const w = im.width; if (!w) return; let x = -((camX * par) % w); for (; x < W; x += w) g.drawImage(im, Math.floor(x), y, w + 1, im.height); }
function shadow(x, w, a = .32) {
  g.save(); g.translate(x + w * .1, GROUND + 3); g.scale(1, .17);
  const gr = g.createRadialGradient(0,0,0,0,0,w/2); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w/2, 0, 7); g.fill(); g.restore();
}
function bubble(txt, col, x, y) {
  g.font = '22px Arcade'; const w = g.measureText(txt).width + 28;
  g.fillStyle = 'rgba(15,23,42,.88)'; g.beginPath(); g.roundRect(x - w/2, y - 34, w, 36, 12); g.fill();
  g.beginPath(); g.moveTo(x - 8, y + 2); g.lineTo(x + 8, y + 2); g.lineTo(x, y + 12); g.fill();
  g.fillStyle = col; g.textAlign = 'center'; g.fillText(txt, x, y - 8);
}
function drawBin(i) {
  const m = MISSIONS[i], x = binX[i] - camX; if (x < -200 || x > W + 200) return;
  const cur = i === stage && !delivered[i], done = delivered[i], base = img[(cur || done ? 'bin_' : 'bin_dim_') + m];
  let k = BIN_H / base.height; if (cur) k *= 1 + .035 * Math.sin(t * 5); if (done && popT[i] > 0) k *= 1 + .22 * Math.sin(popT[i] / .5 * Math.PI);
  const w = base.width * k, h = base.height * k, top = GROUND - h;
  shadow(x, w * 1.1, cur || done ? .34 : .22);
  if (cur) {   // feixe de luz + seta saltitante na cor da missão
    const gr = g.createLinearGradient(0, top - 170, 0, top); gr.addColorStop(0, COR[m] + '00'); gr.addColorStop(1, COR[m] + '70');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - 20, top); g.lineTo(x + 20, top); g.lineTo(x + 46, top - 170); g.lineTo(x - 46, top - 170); g.fill();
  }
  g.save(); if (cur) { g.shadowColor = COR[m]; g.shadowBlur = 24 + 10 * Math.sin(t * 5); } else if (done) { g.shadowColor = '#22c55e'; g.shadowBlur = 14; }
  g.drawImage(base, x - w/2, top, w, h); g.restore();
  if (cur) { const by = top - 30 + Math.sin(t * 4) * 7; g.fillStyle = COR[m]; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 15, by - 16); g.lineTo(x + 15, by - 16); g.lineTo(x, by + 6); g.closePath(); g.stroke(); g.fill(); }
  if (done) { const cy = top - 20; g.fillStyle = '#16a34a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, cy, 15, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 7, cy); g.lineTo(x - 2, cy + 6); g.lineTo(x + 8, cy - 6); g.stroke(); }
}
const mkL = (c0, c1, c2) => { const a = g.createLinearGradient(0,0,W,H); a.addColorStop(0,c0); a.addColorStop(.5,c1); a.addColorStop(1,c2); return a; };
const LIGHT = mkL('rgba(255,225,170,.16)','rgba(255,255,255,0)','rgba(20,30,80,.16)'), LIGHT_D = mkL('rgba(255,140,80,.22)','rgba(120,60,160,.06)','rgba(10,10,60,.30)');
const mkV = a => { const v = g.createRadialGradient(W/2,H/2,H*.5,W/2,H/2,H*1.0); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,`rgba(0,0,0,${a})`); return v; };
const VIGN = mkV(.3), VIGN_D = mkV(.5);
function ellipse(x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); }
function cone(x) { const y = GROUND + 8; g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.lineTo(x + 3, y - 28); g.lineTo(x - 3, y - 28); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.fillRect(x - 6.5, y - 17, 13, 5); g.fillStyle = '#c2410c'; g.fillRect(x - 12, y - 2, 24, 4); }
function drawHole(h) {
  const x = h.x - camX; if (x < -160 || x > W + 160) return;
  ellipse(x, GROUND + 8, h.w/2 + 9, 16); g.fillStyle = '#8a8178'; g.fill();               // borda de concreto
  const gr = g.createRadialGradient(x, GROUND + 9, 4, x, GROUND + 9, h.w/2); gr.addColorStop(0, '#000'); gr.addColorStop(1, '#1d1b22');
  ellipse(x, GROUND + 9, h.w/2, 12.5); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.stroke();
  cone(x - h.w/2 - 22); cone(x + h.w/2 + 22);
}
function drawRat(r) {
  const x = r.x - camX, s = .75, st = Math.sin(t * 34 + r.x * .05); shadow(x, 64, .3);
  g.save(); g.translate(x, GROUND); g.scale(s, s);
  g.strokeStyle = '#d99aa6'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, -14); g.quadraticCurveTo(46, -34 + st * 5, 66, -12 + st * 8); g.stroke();   // rabo
  g.fillStyle = '#3f3f46'; for (const [lx, ph] of [[-12, 0], [-4, 2], [10, 1], [18, 3]]) { const m = Math.sin(t * 34 + ph * 1.6) * 5; g.fillRect(lx + m - 2, -8, 5, 8); }   // patinhas
  const bg = g.createLinearGradient(0, -34, 0, -2); bg.addColorStop(0, '#9a9aa3'); bg.addColorStop(1, '#4b4b53');
  ellipse(2, -18, 28, 14); g.fillStyle = bg; g.fill();                                                   // corpo
  ellipse(-28, -17, 13, 9); g.fill();                                                                   // cabeça
  g.beginPath(); g.moveTo(-38, -22); g.lineTo(-52, -15); g.lineTo(-38, -10); g.closePath(); g.fill();   // focinho
  g.fillStyle = '#f4a3b5'; ellipse(-52, -15, 2.6, 2.6); g.fill();                                      // nariz
  g.fillStyle = '#6b6b73'; ellipse(-22, -27, 6, 6.5); g.fill(); g.fillStyle = '#f4a3b5'; ellipse(-22, -27, 3.2, 3.6); g.fill();   // orelha
  g.fillStyle = '#111'; ellipse(-35, -19, 1.8, 1.8); g.fill();                                          // olho
  g.restore();
}
const LIGHT_N = mkL('rgba(120,150,255,.10)','rgba(0,0,0,0)','rgba(0,0,30,.35)'), VIGN_N = mkV(.55);
function drawPuddle(q) {
  const x = q.x - camX; if (x < -200 || x > W + 200) return; const y = GROUND + 12;
  const gr = g.createRadialGradient(x, y, 4, x, y, q.w/2); gr.addColorStop(0, 'rgba(160,200,255,.55)'); gr.addColorStop(1, 'rgba(60,90,160,.28)');
  ellipse(x, y, q.w/2, 11); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; g.stroke();
  for (let k = 0; k < 2; k++) { const ph = (t * .9 + k * .5 + q.x * .013) % 1; ellipse(x + (k ? 20 : -25), y + (k ? 2 : -1), ph * 26, ph * 5); g.strokeStyle = `rgba(255,255,255,${(1 - ph) * .5})`; g.stroke(); }
}
function drawStar(st) {
  if (st.got) return; const x = st.x - camX; if (x < -40 || x > W + 40) return;
  const y = st.y + Math.sin(t * 3 + st.p) * 5, r = 14 + Math.sin(t * 6 + st.p) * 1.5;
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2 + st.p) * .25); g.shadowColor = '#fde047'; g.shadowBlur = 18; g.fillStyle = '#facc15'; g.strokeStyle = '#fff7c2'; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i * Math.PI/5, rr = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
}
function drawStrike(s) {
  const x = s.x - camX;
  if (s.bolt > 0) { g.save(); g.shadowColor = '#9fd0ff'; g.shadowBlur = 30; g.lineJoin = 'round';
    for (const [lw, col] of [[7, 'rgba(160,210,255,.55)'], [3, '#fff']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); s.pts.forEach(([dx, y], i) => i ? g.lineTo(x + dx, y) : g.moveTo(x + dx, y)); g.stroke(); } g.restore(); }
  else { const k = 1 - Math.max(0, s.warn) / 1.4, a = .35 + .35 * Math.sin(t * 18);
    ellipse(x, GROUND + 10, 44, 13); g.fillStyle = `rgba(239,68,68,${a * .5})`; g.fill(); g.strokeStyle = `rgba(255,90,90,${.5 + a})`; g.lineWidth = 3; g.stroke();
    ellipse(x, GROUND + 10, 44 * (1 - k), 13 * (1 - k)); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#fff'; g.font = '26px Arcade'; g.textAlign = 'center'; g.fillText('!', x, GROUND - 12 - 6 * Math.sin(t * 10)); }
}
function draw() {
  const TH = LEVELS[lvl].theme, D = TH === 'dusk', N = TH === 'night', sfx = D ? 'D' : N ? 'N' : '';
  const sky = g.createLinearGradient(0,0,0,H);
  if (D) { sky.addColorStop(0,'#1b1450'); sky.addColorStop(.4,'#6b2f8a'); sky.addColorStop(.75,'#e0624f'); sky.addColorStop(1,'#ffc27a'); }
  else if (N) { sky.addColorStop(0,'#04060f'); sky.addColorStop(.5,'#0b1233'); sky.addColorStop(1,'#1d2b5c'); }
  else { sky.addColorStop(0,'#4aa3ff'); sky.addColorStop(1,'#cfeaff'); }
  g.fillStyle = sky; g.fillRect(0,0,W,H);
  if (D) {
    for (const s of STARS) { g.fillStyle = `rgba(255,255,255,${.35 + .35 * Math.sin(t * 2 + s.p)})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
    const sg = g.createRadialGradient(W*.72, GROUND-200, 10, W*.72, GROUND-200, 230); sg.addColorStop(0,'rgba(255,200,120,.95)'); sg.addColorStop(.35,'rgba(255,130,80,.45)'); sg.addColorStop(1,'rgba(255,100,80,0)');
    g.fillStyle = sg; g.fillRect(0,0,W,H); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(W*.72, GROUND-200, 40, 0, 7); g.fill();
  }
  for (const c of clouds) { const m = WORLD * .4, xx = (((c.x - camX*.04) % m) + m) % m - 100; g.drawImage(img[c.k + sfx], xx, c.y); }
  g.drawImage(img.plane, planeX, 40);
  tile(img['sky' + sfx], .07, GROUND - 350);
  if (extra()) extra().fundo(g, camX, t); else tile(img['street' + sfx], 1, H - img.street.height);
  holes.forEach(drawHole); puddles.forEach(drawPuddle);

  MISSIONS.forEach((_, i) => { g.save(); if (LEVELS[lvl].boat) g.translate(0, -BARCO.ALTURA); if (!LEVELS[lvl].boss || i === stage) drawBin(i); g.restore(); });
  for (const tr of trash) {                         // lixo pulsa e brilha na cor do tipo para chamar atenção
    const s = tsize(tr.im), ph = t * 5 + tr.x * .013, pul = 1 + .08 * Math.sin(ph), w = s.w * pul, h = s.h * pul, x = tr.x - camX;
    shadow(x, s.w * 1.1, .3);
    g.save(); g.shadowColor = COR[tr.type]; g.shadowBlur = 11 + 8 * Math.sin(ph); g.drawImage(tr.im, x - w/2, GROUND - h, w, h); g.restore();
  }
  rats.forEach(drawRat); starsL.forEach(drawStar);

  const fall = p.fall > 0 ? 1 - p.fall / .5 : 0, air = Math.max(0, GROUND - p.y);
  if (!fall && !LEVELS[lvl].boat) shadow(p.x - camX, 78 * (1 - Math.min(.5, air / 330)), .36 * (1 - Math.min(.6, air / 300)));
  if (fall) { g.save(); g.beginPath(); g.rect(0, 0, W, GROUND + 6); g.clip(); }
  g.save(); g.translate(p.x - camX, p.y + 4 + fall * 150); g.scale(p.face, 1); PEDRINHO(g, t, { walk: p.walk && scene === 'play', ground: p.ground, vy: p.vy, prep: p.prep > 0, x: p.x, baixo: p.crouch }); g.restore();
  if (fall) g.restore();
  if (bubbleT > 0 && scene === 'play') bubble('SÓ ' + NOME[miss()], COR[miss()], p.x - camX, p.y - 175);

  if (extra()) extra().frente(g, camX, t, delivered);
  for (const q of wp) { g.globalAlpha = Math.max(0, q.life / q.max); g.fillStyle = q.col; g.beginPath(); g.arc(q.x - camX, q.y, q.r, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (bus.on) { const bh = img.bus.height * BUS_S, bw = img.bus.width * BUS_S; shadow(bus.x + bw/2, bw, .3); g.drawImage(img.bus, bus.x, GROUND + 34 - bh, bw, bh); }
  if (N) {                                           // escuridão com lanterna, chuva, relâmpagos e raios
    const cx = p.x - camX, cy = p.y - 80;
    g.save(); g.translate(cx, cy); g.scale(1.7, 1);
    const dk = g.createRadialGradient(0, 0, 70, 0, 0, 280); dk.addColorStop(0, 'rgba(2,5,20,0)'); dk.addColorStop(.55, `rgba(2,5,20,${.45 * (1 - flash * .9)})`); dk.addColorStop(1, `rgba(2,5,20,${.86 * (1 - flash * .9)})`);
    g.fillStyle = dk; g.fillRect(-1500, -1500, 3000, 3000); g.restore();
    g.strokeStyle = 'rgba(190,210,255,.35)'; g.lineWidth = 1.2; g.beginPath(); for (const d of drops) { g.moveTo(d.x, d.y); g.lineTo(d.x - 3, d.y + d.l); } g.stroke();
    strikes.forEach(drawStrike);
    if (flash > 0) { g.fillStyle = `rgba(210,225,255,${flash * .45})`; g.fillRect(0, 0, W, H); }
  }
  g.fillStyle = D ? LIGHT_D : N ? LIGHT_N : LIGHT; g.fillRect(0,0,W,H); g.fillStyle = D ? VIGN_D : N ? VIGN_N : VIGN; g.fillRect(0,0,W,H);
}

let last = 0;
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; t += dt;
  if (ready) { if (scene === 'play') update(dt); if (p) { ambient(dt); draw(); } fxStep(dt); }
  requestAnimationFrame(loop);
}
boot().then(() => { reset(); titleMusic(); });
window.DOM = { end, levelDone, nextLevel, play, startMusic, stopMusic,
  entrarFase4: () => { scene = 'fase4'; stopMusic(); },
  vencerFase4: (ganho, vidas) => { total += ganho; lives = vidas; end('win'); }, audio: () => ({ estado: ac.state, formato: EXT, sons: Object.keys(bufs) }),
  teste2: () => { fxStop(); reset(1, true); go(1); p.x = holes[0].x - 330; camX = Math.max(0, p.x - 320); rats.push({ x:p.x + 520, v:0 }); },
  teste3: () => { fxStop(); reset(2, true); go(2); p.x = puddles[0].x - 300; camX = Math.max(0, p.x - 320); holes = holes.filter(h => Math.abs(h.x - p.x) > 900); strikes.push({ x:Math.round(p.x + 260), warn:1.0, bolt:0 }); rats.push({ x:p.x + 560, v:0 }); starsL.push({ x:p.x + 140, y:GROUND - 210, got:false, p:0 }); },
  raioNele: () => { strikes.push({ x:Math.round(p.x), warn:.4, bolt:0 }); },
  estado: () => ({ lives, scene, lvl, px: p.x, fall: p.fall, holes: holes.length }) };
requestAnimationFrame(loop);
})();
