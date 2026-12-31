/* Guia do sono: comparador de retratos, temas e calculadora.
   Privacidade: este arquivo não importa nada do contato, da medição ou da seleção, não guarda e não envia o que a pessoa vê ou ajusta. */

export const anosDormidos = (idade, horas) => idade * horas / 24;
export const numero = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
export const anos = n => `${numero(n)} ${numero(n) === '1' ? 'ano' : 'anos'}`;
export const descreverVista = n => n === 0 ? 'Após descanso' : n === 100 ? 'Pouco sono' : `${n}% pouco sono e ${100 - n}% após descanso`;

export function iniciarSono() {
  const $ = s => document.querySelector(`#sono ${s}`), $$ = s => [...document.querySelectorAll(`#sono ${s}`)];

  /* Retratos */
  const quadro = $('.retratos'), controle = $('#divisor');
  const dividir = (n, suave = false) => {
    n = Math.round(Math.min(100, Math.max(0, n)));
    controle.value = n;
    controle.setAttribute('aria-valuetext', descreverVista(n));
    quadro.classList.toggle('suave', suave);
    quadro.style.setProperty('--corte', `${n}%`);
    $$('[data-vista]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.vista) === n));
  };
  controle.addEventListener('input', () => dividir(Number(controle.value)));
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => dividir(Number(b.dataset.vista), true)));

  /* Arrastar funciona em qualquer ponto. No toque, só o gesto horizontal move a divisão: o vertical rola a página. */
  let ativo = null;
  const seguir = e => { const r = quadro.getBoundingClientRect(); dividir((e.clientX - r.left) / r.width * 100); };
  quadro.addEventListener('pointerdown', e => {
    if (e.button) return;
    ativo = e.pointerId;
    quadro.setPointerCapture(ativo);
    if (e.pointerType === 'mouse') { e.preventDefault(); controle.focus({ preventScroll: true }); seguir(e); }
  });
  quadro.addEventListener('pointermove', e => { if (e.pointerId === ativo) seguir(e); });
  quadro.addEventListener('pointerup', e => { if (e.pointerId === ativo) { seguir(e); ativo = null; } });
  quadro.addEventListener('pointercancel', () => { ativo = null; });
  dividir(50);

  /* Temas: os três ocupam o mesmo espaço, então nada se move ao trocar. */
  const tema = id => {
    $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === id));
    $$('.temas article').forEach(a => a.classList.toggle('on', a.id === `tema-${id}`));
  };
  $$('[data-tema]').forEach(b => b.addEventListener('click', () => tema(b.dataset.tema)));
  tema('pele');

  /* Calculadora */
  const idade = $('#sono-idade'), horas = $('#sono-horas'), pontos = $('.anos');
  const calcular = () => {
    const i = Number(idade.value), h = Number(horas.value), total = anosDormidos(i, h);
    $('#sono-idade-texto').textContent = anos(i);
    $('#sono-horas-texto').textContent = `${numero(h)} h`;
    idade.setAttribute('aria-valuetext', anos(i));
    horas.setAttribute('aria-valuetext', `${numero(h)} ${h === 1 ? 'hora' : 'horas'}`);
    $('#sono-total').textContent = anos(total);
    $('#sono-parte').textContent = `${numero(100 * h / 24)}% do tempo`;
    pontos.replaceChildren(...Array.from({ length: i }, (_, n) => {
      const p = document.createElement('i');
      p.style.setProperty('--cheio', `${Math.min(1, Math.max(0, total - n)) * 100}%`);
      return p;
    }));
  };
  idade.addEventListener('input', calcular);
  horas.addEventListener('input', calcular);
  calcular();
}
