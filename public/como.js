/* Tela "Como jogar". Carrega antes do game.js para o Enter não começar o jogo por trás dela. */
(() => {
const tela = document.getElementById('how'), abrir = document.getElementById('btnHow'), voltar = document.getElementById('btnBack');
abrir.onclick = () => { tela.hidden = false; tela.scrollTop = 0; voltar.focus({ preventScroll: true }); };
voltar.onclick = () => { tela.hidden = true; abrir.focus(); };
addEventListener('keydown', e => {
  if (tela.hidden) return;
  e.stopImmediatePropagation();
  if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); voltar.onclick(); }
});
})();
