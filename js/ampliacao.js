/* Ampliação das camadas: zoom, arraste, setas, Escape e retorno do foco. */
const $ = id => document.getElementById(id);
const camadas = [
  { src: 'tampo.webp', titulo: 'Tampo', alt: 'Costura e relevo do tecido, de perto' },
  { src: 'imas.webp', titulo: 'Ímãs', alt: 'Discos magnéticos presos à manta, de perto' },
  { src: 'base.webp', titulo: 'Base', alt: 'Espuma e acabamento lateral, de perto' },
];
export function iniciarAmpliacao() {
  const d = $('ampliada'), area = $('janela'), img = $('ampliada-img');
  let imagens = camadas, atual = 0, zoom = 1, x = 0, y = 0, toque = null, origem = null;

  function mover(nx, ny) {
    const lx = area.clientWidth * (zoom - 1) / 2, ly = area.clientHeight * (zoom - 1) / 2;
    x = Math.max(-lx, Math.min(lx, nx)); y = Math.max(-ly, Math.min(ly, ny));
    img.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
  }
  function aproximar(z) {
    zoom = z; area.classList.toggle('zoom', z > 1);
    $('ampliada-zoom').textContent = z >= 3 ? 'Ver inteira' : 'Aproximar';
    mover(z === 1 ? 0 : x, z === 1 ? 0 : y);
  }
  const proximoZoom = () => aproximar(zoom >= 3 ? 1 : zoom + 1);
  function mostrar(i) {
    atual = (i + imagens.length) % imagens.length;
    const m = imagens[atual];
    img.src = m.src; img.alt = m.alt; $('ampliada-titulo').textContent = m.titulo;
    $('ampliada-nota').hidden = m.ilustrativa === false;
    $('ampliada-antes').hidden = $('ampliada-depois').hidden = imagens.length < 2;
    aproximar(1);
  }
  const abrir = (lista, i, botao) => { imagens = lista; origem = botao; mostrar(i); d.showModal(); };
  document.querySelectorAll('[data-lupa]').forEach(b => b.addEventListener('click', () => abrir(camadas, Number(b.dataset.lupa), b)));
  $('ampliada-fechar').addEventListener('click', () => d.close());
  d.addEventListener('close', () => origem?.focus({ preventScroll: true }));
  $('ampliada-antes').addEventListener('click', () => mostrar(atual - 1));
  $('ampliada-depois').addEventListener('click', () => mostrar(atual + 1));
  $('ampliada-zoom').addEventListener('click', proximoZoom);
  area.addEventListener('keydown', e => {
    const passo = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (passo && zoom > 1) { e.preventDefault(); mover(x + passo[0], y + passo[1]); }
    else if (e.key === 'ArrowLeft') mostrar(atual - 1);
    else if (e.key === 'ArrowRight') mostrar(atual + 1);
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); proximoZoom(); }
  });
  area.addEventListener('pointerdown', e => { area.setPointerCapture(e.pointerId); toque = { px: e.clientX, py: e.clientY, x, y }; });
  area.addEventListener('pointermove', e => { if (toque && zoom > 1) mover(toque.x + e.clientX - toque.px, toque.y + e.clientY - toque.py); });
  area.addEventListener('pointerup', e => {
    if (toque && Math.hypot(e.clientX - toque.px, e.clientY - toque.py) < 6) proximoZoom();
    toque = null;
  });
  area.addEventListener('pointercancel', () => { toque = null; });
  return abrir;
}
