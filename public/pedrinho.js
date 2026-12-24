/* Pedrinho: só os quadros do sprite (linha 0 andar, 1 correr, 2 pular, 3 abaixar), na ordem da folha. */
window.PEDRINHO = (() => {
const folha = new Image(); folha.src = 'assets/pedrinho.png?v=30';
const CW = 110, CH = 154, PASSO = 22;            // PASSO = pixels andados por quadro
let antes = 0, xAntes = 0, dist = 0, pouso = 0, noChao = true, parado = 0;
return (g, t, e) => {
  const dt = Math.max(0, Math.min(.05, t - antes)); antes = t;
  let dx = Math.abs((e.x || 0) - xAntes); xAntes = e.x || 0; if (dx > 40) dx = 0;
  if (e.ground && !noChao) pouso = .22; noChao = e.ground; pouso = Math.max(0, pouso - dt);
  parado = e.walk || !e.ground || e.prep || e.baixo || dx > .3 ? 0 : parado + dt;
  let linha = 0, q = 3, resp = 0;                                       // em pé: pernas juntas
  if (!e.ground) { linha = 2;
    q = e.vy < -600 ? 2 : e.vy < -420 ? 3 : e.vy < -250 ? 4 : e.vy < -90 ? 5 : e.vy < 90 ? 6 : e.vy < 300 ? 7 : e.vy < 520 ? 8 : e.vy < 700 ? 9 : 10;
  } else if (e.prep) { linha = 2; q = 1; }
  else if (pouso > 0 && !e.walk) { linha = 2; q = pouso > .11 ? 11 : 12; }
  else if (e.baixo) { linha = 3; q = 6; }
  else if (e.walk) { dist += dx; linha = 1; q = Math.floor(dist / PASSO) % 5; }
  else if (parado > 10) { linha = 3;                                     // abaixa e descansa até você se mexer
    q = parado < 10.6 ? Math.floor((parado - 10) / .12) : 4; resp = Math.sin(t * 2.4) * .008;
  } else resp = Math.sin(t * 2.4) * .008;
  if (!folha.complete || !folha.naturalWidth) return;
  g.save(); g.scale(1 - resp, 1 + resp); g.drawImage(folha, q * CW, linha * CH, CW, CH, -CW / 2, -CH, CW, CH); g.restore();
};
})();
