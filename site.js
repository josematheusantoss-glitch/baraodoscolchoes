const WHATSAPP = '5582996022514';

/* Pedido: a conversa vira a mensagem do WhatsApp */
const form = document.getElementById('form'), resposta = document.getElementById('resposta');
function mensagem() {
  const d = new FormData(form), t = d.get('t'), f = d.get('f');
  const tamanho = t ? `Procuro um colchão ${t}` : 'Procuro um colchão e ainda não sei o tamanho';
  const toque = f ? `, com toque ${f}.` : '. Quero ajuda para escolher a firmeza.';
  return `Olá, Barão! ${tamanho}${toque} Quais modelos e preços vocês têm?`;
}
const medidas = { casal: [138, 188], queen: [158, 198] };
const mede = (id, v) => Object.entries(v).forEach(([k, n]) => document.getElementById(id).setAttribute(k, n));
function desenharCama() {
  const t = new FormData(form).get('t'), [w, h] = medidas[t] || medidas.casal;
  const x = 99 - w / 2, tv = (w - 16) / 2;
  mede('cama', { x, width: w, height: h });
  mede('tv1', { x: x + 5, width: tv });
  mede('tv2', { x: x + 11 + tv, width: tv });
  document.getElementById('medida').textContent = t
    ? `${t === 'casal' ? 'Casal' : 'Queen'}: ${w} × ${h} cm. O tracejado é o tamanho queen.`
    : 'Casal por dentro, queen no tracejado: a queen tem 20 cm a mais na largura.';
}
const atualizar = () => { resposta.textContent = mensagem(); desenharCama(); };
form.addEventListener('change', atualizar);
form.addEventListener('submit', e => {
  e.preventDefault();
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`, '_blank', 'noopener');
});
atualizar();

/* Camadas: o colchão abre conforme a página rola */
const camadas = document.getElementById('camadas');
const pecas = [...camadas.querySelectorAll('g[data-p]')], passos = [...camadas.querySelectorAll('.passos > div')];
const indice = [...camadas.querySelectorAll('.indice button')];
indice.forEach((b, i) => b.addEventListener('click', () => {
  const alcance = camadas.offsetHeight - innerHeight;
  scrollTo({ top: camadas.getBoundingClientRect().top + scrollY + alcance * [.36, .62, .88][i] });
}));
let pedido = 0;
function abrir() {
  pedido = 0;
  const r = camadas.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
  const f = Math.min(1, p / .3), passo = p < .22 ? 0 : p < .48 ? 1 : p < .74 ? 2 : 3;
  const y = [235 * (1 - f) - 20, -8 * (1 - f) - 20, -230 * (1 - f) - 20];
  pecas.forEach(g => {
    const i = Number(g.dataset.p);
    g.setAttribute('transform', `translate(0 ${y[i]})`);
    g.classList.toggle('on', passo === 0 || passo - 1 === i);
  });
  passos.forEach((el, i) => el.classList.toggle('on', i === passo));
  indice.forEach((b, i) => { if (i === passo - 1) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
const agendar = () => { if (!pedido) pedido = requestAnimationFrame(abrir); };
addEventListener('scroll', agendar, { passive: true });
addEventListener('resize', agendar);
abrir();

/* Abertura: apagar e acender a luz do quarto */
const luz = document.getElementById('luz');
luz.addEventListener('click', () => {
  const noite = document.getElementById('inicio').classList.toggle('noite');
  luz.setAttribute('aria-pressed', !noite);
});

/* Ímãs: a luz acompanha o ponteiro */
const foco = document.getElementById('foco');
foco.addEventListener('pointermove', e => {
  const r = foco.getBoundingClientRect();
  foco.style.setProperty('--x', `${e.clientX - r.left}px`);
  foco.style.setProperty('--y', `${e.clientY - r.top}px`);
});

/* Loja: troca de fotos */
const fotos = [...document.querySelectorAll('.galeria img')], botoes = [...document.querySelectorAll('.fotos button')];
botoes.forEach((b, i) => b.addEventListener('click', () => {
  fotos.forEach((f, n) => f.classList.toggle('on', n === i));
  botoes.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
}));

/* Celular: o atalho do WhatsApp some onde já existe um botão à vista */
const atalho = document.getElementById('atalho'), avista = new Set();
const olho = new IntersectionObserver(itens => {
  itens.forEach(x => x.isIntersecting ? avista.add(x.target) : avista.delete(x.target));
  atalho.classList.toggle('on', avista.size === 0);
});
document.querySelectorAll('.abertura, .pedido, .loja, .convite').forEach(x => olho.observe(x));
