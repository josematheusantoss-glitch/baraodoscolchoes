/* Liga todos os botões [data-acao] à mensagem certa, com o contexto das escolhas. */
import { criarMensagem, criarLink, lerLink, destino } from './mensagens.js';

const $ = id => document.getElementById(id);

export function iniciarContato({ config, selecao, registrar, produtoPorId }) {
  const real = config.modo === 'comercial';
  const janela = $('conversa');
  let origem = null;

  const montar = el => {
    const intencao = el.dataset.acao;
    const texto = criarMensagem(intencao, selecao.ler(), produtoPorId(el.dataset.produto));
    const numero = destino(config.contato, intencao);
    return { intencao, texto, numero, link: numero && criarLink(numero, texto) };
  };

  function atualizar(raiz = document) {
    raiz.querySelectorAll('[data-acao]').forEach(el => {
      const { link } = montar(el);
      if (real && link) { el.href = link; el.target = '_blank'; el.rel = 'noopener'; }
      else { el.href = '#contato'; el.setAttribute('aria-haspopup', 'dialog'); }
    });
    $('previa').textContent = criarMensagem('guia', selecao.ler());
  }

  function mostrar(el, m) {
    origem = el;
    $('conversa-titulo').textContent = real ? 'Sua mensagem' : 'Prévia da mensagem';
    $('conversa-aviso').textContent = real
      ? 'Se o WhatsApp não abriu, copie a mensagem e envie para o número abaixo.'
      : 'Modo demonstração: nenhuma conversa foi aberta e nada foi enviado. No site publicado, o WhatsApp abre com este texto e a pessoa confirma o envio.';
    $('conversa-texto').textContent = m.link ? lerLink(m.link) : m.texto;
    $('conversa-numero').textContent = m.numero ? config.contato.whatsappVisivel : 'número a confirmar';
    $('conversa-status').textContent = '';
    if (!janela.open) janela.showModal();
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-acao]');
    if (!el) return;
    const m = montar(el), abre = real && Boolean(m.link);
    const dados = { origem: el.dataset.origem, intencao: m.intencao, modo: abre ? 'real' : 'previa', produto: el.dataset.produto };
    if (el.dataset.origem === 'guia') registrar('finish_quiz', dados);
    registrar(['visita', 'comparar'].includes(m.intencao) ? 'request_visit' : ['preco', 'guia'].includes(m.intencao) ? 'request_price' : '', dados);
    if (abre) {
      registrar('click_whatsapp', dados);
      /* Alternativa: se a página continuar à vista, o aplicativo provavelmente não abriu. */
      setTimeout(() => { if (document.visibilityState === 'visible' && document.hasFocus()) mostrar(el, m); }, 2500);
      return; // segue o link nativo
    }
    e.preventDefault();
    mostrar(el, m);
  });

  $('conversa-fechar').addEventListener('click', () => janela.close());
  janela.addEventListener('close', () => origem?.focus({ preventScroll: true }));
  $('conversa-copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('conversa-texto').textContent);
      $('conversa-status').textContent = 'Mensagem copiada.';
    } catch {
      getSelection().selectAllChildren($('conversa-texto'));
      $('conversa-status').textContent = 'Texto selecionado. Use a opção Copiar do aparelho.';
    }
  });

  selecao.ouvir(() => atualizar());
  return { atualizar };
}

/* Atalho do celular: aparece só quando nenhum botão de contato está de fato visível. */
export function iniciarAtalho() {
  const atalho = $('atalho'), visiveis = new Set();
  const decidir = () => {
    const teclado = window.visualViewport && visualViewport.scale === 1 && visualViewport.height < innerHeight * .75;
    atalho.classList.toggle('on', visiveis.size === 0 && !document.querySelector('dialog[open]') && !teclado);
  };
  const olho = new IntersectionObserver(itens => {
    itens.forEach(x => x.isIntersecting ? visiveis.add(x.target) : visiveis.delete(x.target));
    for (const el of visiveis) if (!el.isConnected) visiveis.delete(el);
    decidir();
  }, { threshold: .6 });
  const observar = () => document.querySelectorAll('.bt[data-acao]:not(.atalho)').forEach(el => olho.observe(el));
  /* A prévia do guia fica logo acima do botão: o atalho não pode cobrir o texto. */
  new IntersectionObserver(([x]) => { x.isIntersecting ? visiveis.add(x.target) : visiveis.delete(x.target); decidir(); }).observe(document.querySelector('.resumo'));
  observar();
  /* No guia do sono não há chamada de venda junto ao conteúdo de saúde. */
  new IntersectionObserver(([x]) => { x.isIntersecting ? visiveis.add(x.target) : visiveis.delete(x.target); decidir(); }, { rootMargin: '-35% 0px -35% 0px' }).observe(document.getElementById('sono'));
  document.querySelectorAll('dialog').forEach(d => new MutationObserver(decidir).observe(d, { attributeFilter: ['open'] }));
  window.visualViewport?.addEventListener('resize', decidir);
  return { observar };
}
