/* Trilhas originais de cada cenário e o som de mola, gerados por código. Cada música só é montada na 1ª vez que toca. */
window.TRILHA = (ac, bufs) => {
const SR = ac.sampleRate, N = 2048;
const tabela = harm => { const t = new Float32Array(N); for (let i = 0; i < N; i++) harm.forEach((a, h) => t[i] += a * Math.sin(6.283185 * (h + 1) * i / N)); return t; };
const T = { flauta: tabela([1, .25, .08]), metal: tabela([1, .7, .55, .4, .28, .18, .1]), corda: tabela([1, .5, .33, .2, .12, .08]),
  sanfona: tabela([.8, .6, .7, .3, .35, .15, .2]), pizz: tabela([1, .6, .2, .15]), baixo: tabela([1, .55, .25, .1]), sino: tabela([1, 0, .4, 0, .25]) };
const hz = n => 220 * Math.pow(2, n / 12);
function nota(o, ini, dur, n, som, vol, decai = 0, vib = 0, ataque = .012) {
  const t_ = T[som], a = Math.round(ini * SR), q = Math.round(dur * SR), f = hz(n) * N / SR; let fase = 0;
  for (let i = 0; i < q; i++) { const t = i / SR, env = Math.min(1, t / ataque, (dur - t) / .05) * Math.exp(-decai * t);
    fase += f * (vib && t > .15 ? 1 + .006 * Math.sin(34 * t) : 1); o[(a + i) % o.length] += t_[(fase | 0) % N] * env * vol; }
}
function bate(o, ini, tipo, vol) {
  const dur = { b: .28, c: .16, h: .05, T: .7, x: 1.4 }[tipo], a = Math.round(ini * SR); let ant = 0;
  for (let i = 0; i < dur * SR; i++) { const t = i / SR, r = Math.random() * 2 - 1;
    const s = tipo === 'b' ? Math.sin(6.283 * (110 - 150 * t) * t) : tipo === 'T' ? Math.sin(6.283 * (70 - 20 * t) * t) + r * .15
      : tipo === 'c' ? r * .7 + Math.sin(6.283 * 190 * t) * .4 : (r - ant) * .5; ant = r;
    o[(a + i) % o.length] += s * vol * Math.exp(-t * 4 / dur); }
}
const m = txt => txt.trim().split(/\s+/).map(x => x === '.' ? null : x === '-' ? '-' : +x);
// forma: A (tema), A (com harmonia), B (refrão, oitava e arpejo), A (tudo junto)
function musica(M) {
  const s = 30 / M.bpm, C = M.compasso, parte = C * 4, b = ac.createBuffer(1, Math.round(parte * 4 * s * SR), SR), o = b.getChannelData(0);
  [[M.A, M.cA, 1], [M.A, M.cA, 2], [M.B, M.cB, 3], [M.A, M.cA, 3]].forEach(([mel, ac_, forca], p) => {
    for (let i = 0; i < parte; i++) {
      const t = (p * parte + i) * s, k = i % C, ch = ac_[Math.floor(i / C)];
      if (typeof mel[i] === 'number') {
        let j = i + 1; while (mel[j] === '-' || (mel[j] === null && M.liga > 1 && j < i + 4)) j++;
        const d = (j - i) * s * Math.min(1, M.liga);
        nota(o, t, d, mel[i], M.voz, .3, M.decai, M.vib);
        if (forca > 1) nota(o, t, d, mel[i] - (ch.includes(((mel[i] - 4) % 12 + 12) % 12) ? 4 : 5), M.voz, .12, M.decai, M.vib);
        if (forca > 2) nota(o, t, d, mel[i] + 12, M.voz2, .09, M.decai, M.vib);
      }
      if (M.baixo[k] !== '.') nota(o, t, s * 1.5, ch[+M.baixo[k]] - 24 + (+M.baixo[k] ? 0 : 0), 'baixo', .34, 3);
      if (k === 0) for (const n of ch) nota(o, t, C * s, n - 12, M.fundo, .055, 0, 1, M.lento || .08);
      if (M.base[k] === 'x') for (const n of ch) nota(o, t, s * .8, n, M.toque, .06, 7);
      if (forca > 2) nota(o, t, s, ch[k % 3] + 12, 'sino', .06, 9);
      for (const d in M.bat) if (M.bat[d][k] === 'x') bate(o, t, d, { b: .6, c: .26, h: .16, T: .7 }[d]);
      if (i >= parte - 4 && p % 2) { bate(o, t, 'c', .12 + (i - parte + 4) * .05); bate(o, t + s / 2, 'c', .1); }   // virada
    }
    if (p > 1) bate(o, p * parte * s, 'x', .3);
  });
  const eco = Math.round(s * 1.5 * SR);
  for (let i = 0; i < o.length; i++) o[(i + eco) % o.length] += o[i] * .18;
  // iguala o volume ao da música do chefão
  let soma = 0; for (const v of o) soma += v * v; const g = M.rms / Math.sqrt(soma / o.length);
  for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * g);
  return b;
}
const Am = [0, 3, 7], Dm = [-7, -4, 0], E = [-5, -1, 2], F = [-4, 0, 3], G = [-2, 2, 5], C = [3, 7, 10], A = [0, 4, 7], D = [-7, -3, 0], Bm = [2, 5, 9], Em = [-5, -2, 2];
const F7 = [-4, 0, 7], C7 = [3, 7, 14];
const RMS = window.TRILHA.rms;
const faixas = {
  // 1: manhã nas ruas do Recife, começo de aventura
  t1: { bpm: 124, voz: 'flauta', voz2: 'sino', fundo: 'corda', toque: 'pizz', liga: .95, decai: 1.5, vib: 1, cA: [A, D, E, A], cB: [D, E, Bm, E], baixo: '0..2..1.', base: '..x..x.x', bat: { b: 'x...x...', c: '..x...x.', h: 'xxxxxxxx' },
    A: m('7 . 12 . 16 - 14 12  17 - - 14 . 12 14 .  14 . 19 . 17 16 14 11  12 - - - . . . .'), B: m('21 - 19 17 . 14 17 .  23 - 21 19 . 16 19 .  21 . 21 . 19 17 14 17  19 - - - - - . .') },
  // 2: fim de tarde, bueiros e ratos: passos sorrateiros
  t2: { bpm: 108, voz: 'pizz', voz2: 'flauta', fundo: 'corda', toque: 'pizz', liga: .7, decai: 5, vib: 0, cA: [Am, Am, Dm, E], cB: [F, Dm, E, E], baixo: '0.1.2.1.', base: '..x...x.', bat: { b: 'x...x..x', h: '..x.x.xx' },
    A: m('12 . 15 . 18 19 . .  15 . 12 . 11 12 . .  17 . 20 . 23 24 20 17  16 . 15 16 11 . . .'), B: m('20 . . 19 20 . 24 .  17 . . 16 17 . 20 .  23 22 23 . 20 . 16 .  19 18 17 16 15 14 12 11') },
  // 3: tempestade à noite: tensão e coragem
  t3: { bpm: 92, voz: 'corda', voz2: 'metal', fundo: 'corda', toque: 'corda', liga: 1.2, decai: .2, vib: 1, lento: .4, cA: [Am, F, C, E], cB: [Dm, Am, F, E], baixo: '0...0.0.', base: '........', bat: { T: 'x.....x.', b: '....x...', h: 'xxxxxxxx' },
    A: m('12 - - - 19 - 15 -  20 - - - 19 - 15 -  19 - - - 22 - 19 -  16 - - - - - . .'), B: m('24 - 20 - 17 - 24 -  24 - 19 - 15 - 19 -  27 - - 26 24 - 20 -  23 - - - - - - -') },
  // 4: praia de Boa Viagem: sol e brisa
  t4: { bpm: 116, voz: 'flauta', voz2: 'sino', fundo: 'flauta', toque: 'pizz', liga: 1.1, decai: 1, vib: 1, cA: [C, Am, Dm, G], cB: [F, Em, Dm, G], baixo: '0..20..2', base: 'x..x..x.', bat: { b: 'x..xx..x', h: 'x.xxx.xx', c: '...x..x.' },
    A: m('19 . 22 - 19 17 . 15  12 - - 15 19 - . .  17 . 20 - 17 15 . 12  14 - - 17 14 - . .'), B: m('24 - 20 . 24 22 20 .  22 - 17 . 22 20 17 .  20 . 17 . 24 - 22 20  22 - - - 14 17 19 22') },
  // 5: mangue: tambores de maracatu
  t5: { bpm: 102, voz: 'sanfona', voz2: 'flauta', fundo: 'corda', toque: 'pizz', liga: .9, decai: 1.5, vib: 1, cA: [Am, G, F, G], cB: [Am, C, G, Am], baixo: '0..0..2.', base: '....x...', bat: { T: 'x..x..x.', c: '..x.x.xx', h: 'xxxxxxxx' },
    A: m('12 . 12 15 . 17 . 15  14 - 10 . 14 . . .  15 . 15 12 . 8 . 12  14 . 17 . 14 - . .'), B: m('19 - 19 17 19 - 24 -  22 - 19 . 15 - . .  17 . 17 19 . 22 . 17  19 - 15 - 12 - - .') },
  // 6: carnaval: frevo
  t6: { bpm: 156, voz: 'metal', voz2: 'metal', fundo: 'corda', toque: 'metal', liga: .8, decai: 1.5, vib: 0, cA: [C, G, G, C], cB: [F, C, G, C], baixo: '0...2...', base: '..x...x.', bat: { b: 'x...x...', c: 'x.xxx.xx', h: '..x...x.' },
    A: m('15 19 22 19 15 19 22 24  26 . 22 . 17 19 22 .  17 14 10 14 17 21 22 21  19 . 15 . 15 - . .'), B: m('24 - 20 24 27 - 24 .  22 - 19 22 27 - 22 .  26 24 22 21 22 . 17 .  27 . 27 . 15 - . .') },
  // 7: barco no Capibaribe: valsa que balança
  t7: { bpm: 108, compasso: 6, voz: 'flauta', voz2: 'sino', fundo: 'corda', toque: 'sino', liga: 1.1, decai: .4, vib: 1, lento: .3, cA: [A, D, E, A], cB: [D, A, Bm, E], baixo: '0.....', base: '..x.x.', bat: { h: '..x.x.' },
    A: m('12 - 16 - 19 -  17 - - - 21 -  19 - 14 - 17 -  16 - - - - -'), B: m('21 - - 24 - 21  19 - - 16 - 12  21 - 17 - 14 -  23 - - - 19 -') },
  // 8: Feira de São José: baião
  t8: { bpm: 120, voz: 'sanfona', voz2: 'flauta', fundo: 'sanfona', toque: 'sanfona', liga: .9, decai: .8, vib: 1, cA: [A, A, D, A], cB: [D, A, E, A], baixo: '0..20...', base: '..x...x.', bat: { b: 'x..xx..x', c: '..x...x.', h: 'xxxxxxxx' },
    A: m('12 . 16 19 . 19 22 19  16 . 12 . 14 16 . .  17 . 21 24 . 22 21 17  19 16 14 . 12 - . .'), B: m('21 21 . 24 . 21 17 .  19 19 . 22 . 19 16 .  19 . 17 . 14 17 19 22  16 . 19 . 12 - . .') },
};
for (const [nome, M] of Object.entries(faixas)) { let pronta;
  Object.defineProperty(bufs, nome, { enumerable: true, get: () => pronta || (pronta = musica({ compasso: 8, rms: RMS, ...M })) }); }
const mola = bufs.mola = ac.createBuffer(1, Math.round(SR * .45), SR), o = mola.getChannelData(0); let fase = 0;
for (let i = 0; i < o.length; i++) { const t = i / SR; fase += (170 + 520 * t + 110 * Math.sin(6.283 * 17 * t) * Math.exp(-3 * t)) / SR;
  o[i] = (1 - 4 * Math.abs((fase % 1) - .5)) * Math.exp(-6 * t) * Math.min(1, t / .008); }
};
window.TRILHA.rms = .25;
