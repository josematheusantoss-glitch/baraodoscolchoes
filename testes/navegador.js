/* Testes de comportamento. Abra a prévia, cole no console ou importe:
   (await import('/testes/navegador.js')).executar()
   Não abre WhatsApp: em modo comercial os cliques são interceptados. */
import { lerLink } from '../js/mensagens.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const espera = ms => new Promise(r => setTimeout(r, ms));

export async function executar() {
  const res = {}, ok = (n, v) => { res[n] = v === true ? 'ok' : `FALHA ${JSON.stringify(v)}`; };
  const parar = e => { if (e.target.closest('a[href*="wa.me"]')) e.preventDefault(); };
  addEventListener('click', parar, true);
  const { config } = await import('../js/config.js');
  const real = config.modo === 'comercial';
  const marcar = (n, v) => $(`[name=${n}][value="${v}"]`).click();
  $('#limpar').click();

  ok('começa sem escolha', $('[name=tamanho]:checked').value === '' && $('[name=firmeza]:checked').value === '');
  const vistas = new Set();
  let coincide = true;
  for (const t of ['', 'solteiro', 'casal', 'queen', 'king']) for (const f of ['', 'macio', 'firme']) {
    marcar('tamanho', t); marcar('firmeza', f);
    const texto = $('#previa').textContent;
    vistas.add(texto);
    const a = $('[data-acao=guia]');
    if (real) coincide &&= lerLink(a.href) === texto;
    else { a.click(); coincide &&= $('#conversa-texto').textContent === texto && $('#conversa').open; $('#conversa').close(); }
  }
  ok('quinze combinações diferentes', vistas.size === 15);
  ok('prévia igual ao texto do link', coincide);

  marcar('tamanho', 'queen'); marcar('firmeza', 'firme');
  const doTopo = () => { const a = $('.pe [data-acao=preco]'); if (real) return lerLink(a.href); a.click(); const t = $('#conversa-texto').textContent; $('#conversa').close(); return t; };
  ok('escolha chega à abertura', /queen com toque firme/.test(doTopo()));
  marcar('tamanho', 'casal');
  ok('trocar remove queen', /casal/.test(doTopo()) && !/queen/.test(doTopo()));
  $('#limpar').click();
  ok('limpar volta ao padrão', doTopo() === 'Olá, Barão! Quais modelos de colchão magnético vocês têm e quanto custam?');

  if (!real) {
    const b = $('.loja [data-acao=visita]'); b.focus({ preventScroll: true }); b.click(); $('#conversa').close(); await espera(50);
    ok('foco volta ao botão', document.activeElement === b);
    ok('nenhum link do WhatsApp na demonstração', $$('a[href*="wa.me"]').length === 0);
  } else ok('todos os botões têm link nativo', $$('[data-acao]').every(a => a.href.startsWith('https://wa.me/5582996022514?text=')));

  const lupa = $('[data-lupa="1"]'); lupa.click(); await espera(50);
  ok('ampliação abre com zoom', (() => { $('#ampliada-zoom').click(); return /scale\(2\)/.test($('#ampliada-img').style.transform); })());
  $('#janela').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
  ok('setas movem a imagem', /translate\(60px/.test($('#ampliada-img').style.transform));
  $('#ampliada-depois').click(); ok('próxima imagem', $('#ampliada-titulo').textContent === 'Base');
  $('#ampliada').close();

  const antes = window.baraoEventos.length;
  $('.duvidas [data-acao=visita]').click(); if ($('#conversa').open) $('#conversa').close();
  const novos = window.baraoEventos.slice(antes).map(e => e.nome).join();
  ok('um clique, um evento de cada tipo', novos === (real ? 'request_visit,click_whatsapp' : 'request_visit'));
  ok('eventos sem texto livre', !/Olá|colchão/.test(JSON.stringify(window.baraoEventos)));

  /* Guia do sono: nada do que se ajusta aqui chega às mensagens, à medição, à memória ou ao endereço. */
  const retrato = () => JSON.stringify([window.baraoEventos.length, $('#previa').textContent, { ...sessionStorage }, { ...localStorage }, location.href, $$('[data-acao]').map(a => a.href)]);
  const antesSono = retrato(), corte = () => $('.retratos').style.getPropertyValue('--corte');
  const mover = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); };
  const cortes = [100, 0, 50].map(v => { $(`[data-vista="${v}"]`).click(); return corte(); });
  ok('retratos nas duas pontas e no meio', cortes.join() === '100%,0%,50%' || cortes);
  const alto = $('.temas').offsetHeight, lugar = $('.retratos').offsetTop;
  const temas = ['corpo', 'mente', 'pele'].every(t => { $(`[data-tema=${t}]`).click(); return $$('.temas article').filter(a => getComputedStyle(a).visibility === 'visible').map(a => a.id).join() === `tema-${t}` && $('.temas').offsetHeight === alto && $('.retratos').offsetTop === lugar; });
  ok('temas trocam sem mover a página', temas);
  mover('#sono-idade', 40); mover('#sono-horas', 6);
  ok('calculadora: 40 anos e 6 h', $('#sono-total').textContent === '10 anos' && $('#sono-parte').textContent === '25% do tempo');
  mover('#sono-idade', 100); mover('#sono-horas', 14); const cem = $$('.anos i').length === 100 && $('#sono-total').textContent;
  mover('#sono-idade', 30); mover('#sono-horas', 8);
  ok('calculadora: extremos e 30 anos com 8 h', cem === '58,3 anos' && $('#sono-total').textContent === '10 anos' || cem);
  $$('.perguntas summary').forEach(s => { s.click(); s.click(); });
  ok('guia do sono não alimenta venda nem medição', retrato() === antesSono);

  $$('img').forEach(i => { i.loading = 'eager'; }); await espera(900);
  ok('imagens carregam', $$('img').filter(i => i.src && !i.naturalWidth).map(i => i.src).join() || true);
  ok('imagens têm texto alternativo', $$('img').every(i => i.hasAttribute('alt')));
  ok('âncoras existem', $$('a[href^="#"]').every(a => $(a.getAttribute('href'))));
  const ids = $$('[id]').map(e => e.id); ok('ids únicos', new Set(ids).size === ids.length);
  const alvos = $$('a, button, summary').filter(e => e.checkVisibility({ visibilityProperty: true }) && !e.closest('dd, small') && !e.matches('.pular') && !e.querySelector('img'))
    .filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.textContent.trim());
  ok('alvos de toque com 44 px', alvos.length ? alvos : true);
  ok('sem rolagem lateral', document.documentElement.scrollWidth <= innerWidth || document.documentElement.scrollWidth);
  removeEventListener('click', parar, true);
  return { modo: config.modo, catalogo: $('#catalogo').textContent.slice(0, 90), res };
}
