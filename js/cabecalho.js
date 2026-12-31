/* Cabeçalho: acompanha a página, marca a seção atual e abre o menu do celular. */
import { situacao } from './horario.js';

export function iniciarCabecalho({ horario }) {
  const topo = document.querySelector('.topo'), menu = document.getElementById('menu'), abrir = document.getElementById('abrir-menu');
  const camadas = document.getElementById('camadas'), pequena = matchMedia('(max-width: 900px)');
  let antes = scrollY, quadro = 0;

  function rolar() {
    quadro = 0;
    const y = Math.max(0, scrollY), passou = y > innerHeight * .7;
    topo.classList.toggle('solto', y > 24);
    topo.classList.toggle('passou', passou);
    /* No celular sai ao descer, volta ao subir e não cobre o colchão que abre em camadas. */
    const r = camadas.getBoundingClientRect(), preso = r.top <= 0 && r.bottom >= innerHeight;
    if (!pequena.matches || y < 80) topo.classList.remove('fora');
    else if (preso) topo.classList.add('fora');
    else if (Math.abs(y - antes) > 6) topo.classList.toggle('fora', y > antes);
    antes = y;
  }
  addEventListener('scroll', () => { if (!quadro) quadro = requestAnimationFrame(rolar); }, { passive: true });
  addEventListener('resize', () => { if (!pequena.matches && menu.open) menu.close(); rolar(); });
  topo.addEventListener('focusin', () => topo.classList.remove('fora'));
  rolar();

  const links = [...document.querySelectorAll('.topo nav a, #menu nav a')];
  const olho = new IntersectionObserver(itens => itens.forEach(x => {
    if (!x.isIntersecting) return;
    const id = x.target.id === 'imas' ? 'camadas' : x.target.id;
    links.forEach(a => { if (a.hash === `#${id}`) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }), { rootMargin: '-45% 0px -54% 0px' });
  document.querySelectorAll('main > section').forEach(s => olho.observe(s));

  abrir.addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', e => { if (e.target.closest('a, .fechar-menu')) menu.close(); });

  const mostrar = () => {
    const s = situacao(horario);
    document.querySelectorAll('[data-situacao]').forEach(el => {
      el.hidden = !s;
      if (s) { el.textContent = s.texto; el.classList.toggle('aberta', s.aberta === true); }
    });
  };
  mostrar();
  setInterval(mostrar, 60000);
}
