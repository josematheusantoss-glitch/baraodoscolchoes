/* Camadas: abre com a rolagem ou direto pelos botões. Em tela baixa e movimento reduzido vira abas, sem rolagem presa. */
export function iniciarCamadas({ registrar }) {
  const secao = document.getElementById('camadas');
  const pecas = [...secao.querySelectorAll('g[data-p]')], passos = [...secao.querySelectorAll('.passos > div')];
  const botoes = [...secao.querySelectorAll('.indice button')];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let abas = false, largura = 0;
  let quadro = 0, viu = false;

  function aplicar(passo, f) {
    const y = [235 * (1 - f) - 20, -8 * (1 - f) - 20, -230 * (1 - f) - 20];
    pecas.forEach(g => {
      const i = Number(g.dataset.p);
      g.setAttribute('transform', `translate(0 ${y[i]})`);
      g.classList.toggle('on', passo === 0 || passo - 1 === i);
    });
    passos.forEach((el, i) => el.classList.toggle('on', i === passo));
    botoes.forEach((b, i) => b.setAttribute('aria-pressed', i === passo - 1));
  }
  function rolar() {
    quadro = 0;
    if (abas) return;
    const r = secao.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    aplicar(p < .2 ? 0 : p < .47 ? 1 : p < .74 ? 2 : 3, Math.min(1, p / .28));
  }
  function modo() {
    largura = innerWidth;
    abas = calmo.matches || innerHeight <= (innerWidth <= 900 ? 600 : 560);
    secao.classList.toggle('abas', abas);
    if (abas) aplicar(1, 1); else rolar();
  }
  const agendar = () => { if (!quadro) quadro = requestAnimationFrame(rolar); };
  botoes.forEach((b, i) => b.addEventListener('click', () => {
    if (abas) return aplicar(i + 1, 1);
    scrollTo({ top: secao.getBoundingClientRect().top + scrollY + (secao.offsetHeight - innerHeight) * [.34, .6, .88][i] });
  }));
  addEventListener('scroll', agendar, { passive: true });
  /* No celular a barra do navegador muda a altura durante a rolagem: só reavalia quando a largura muda. */
  addEventListener('resize', () => { if (innerWidth !== largura) modo(); else agendar(); });
  calmo.addEventListener('change', modo);
  modo();

  new IntersectionObserver(([x], o) => {
    if (!x.isIntersecting) return;
    document.getElementById('peca').setAttribute('href', 'img/camadas-1000.webp');
    o.disconnect();
  }, { rootMargin: '250% 0px' }).observe(secao);
  new IntersectionObserver(([x], o) => {
    if (x.isIntersecting && !viu) { viu = true; registrar('view_layers', { origem: 'camadas' }); o.disconnect(); }
  }).observe(secao.querySelector('.visual'));
}
