/* Um espaço em tela cheia para cada colchão publicado em dados/catalogo.json.
   Todo texto vindo dos dados entra como texto, nunca como HTML. */
import { recomendar, comparar, textoPreco, textoEstoque, textoPrazo, textoCondicoes, ficha, estoque } from './catalogo.js';

const el = (tag, props = {}, ...filhos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos.filter(Boolean));
  return n;
};
const acao = (texto, intencao, classe = 'texto', produto = '') => {
  const a = el('a', { className: classe, href: '#contato', textContent: texto });
  a.dataset.acao = intencao; a.dataset.origem = 'modelos';
  if (produto) a.dataset.produto = produto;
  return a;
};
const maiuscula = t => t[0].toUpperCase() + t.slice(1);
const textura = () => el('img', { className: 'cena', src: 'tampo.webp', alt: '', loading: 'lazy', width: 1536, height: 1024 });

const marcados = new Set(), vistos = new Set();
let olho = null;

function reservado(estado) {
  return el('article', { className: 'palco' }, textura(), el('div', {},
    el('h3', { textContent: 'O próximo pode ser o seu.' }),
    el('p', { textContent: estado === 'falha'
      ? 'Não conseguimos carregar os modelos agora. A equipe responde pelo WhatsApp.'
      : 'Fotos e valores de cada modelo, por enquanto, direto com a equipe.' }),
    el('div', { className: 'acoes' }, acao('Pedir fotos e valores', 'preco', 'bt ouro'),
      acao('Consultar disponibilidade', 'disponibilidade'), acao('Consultar entrega', 'entrega')),
    el('small', { textContent: 'Imagem ilustrativa' })));
}

function palco(p, escolhas, { ampliar, escolher, podeComparar, comparou }) {
  const fotos = Array.isArray(p.fotos) ? p.fotos.filter(f => f?.src) : [];
  const variantes = Array.isArray(p.variantes) ? p.variantes.filter(v => v?.tamanho) : [];
  const tamanho = variantes.some(v => v.tamanho === escolhas.tamanho) ? escolhas.tamanho : '';
  const acabou = estoque(p, tamanho) === 'esgotado';
  const tec = [p.tecnologias?.imas === true && 'Ímãs', p.tecnologias?.massageador === true && 'Massageador',
    p.firmeza && `Toque ${p.firmeza}`, p.altura && `${p.altura} de altura`].filter(Boolean);
  const capa = fotos[0];

  const tamanhos = variantes.length ? el('div', { className: 'tamanhos', role: 'group', ariaLabel: `Tamanhos do ${p.nome}` },
    ...variantes.map(v => {
      const b = el('button', { type: 'button', textContent: maiuscula(v.tamanho) });
      b.setAttribute('aria-pressed', v.tamanho === tamanho);
      b.dataset.chave = `${p.id}/${v.tamanho}`;
      b.addEventListener('click', () => escolher(v.tamanho === tamanho ? '' : v.tamanho));
      return b;
    })) : null;

  const verDePerto = fotos.length && ampliar ? el('button', { type: 'button', className: 'texto', textContent: fotos.length > 1 ? `Ver ${fotos.length} fotos de perto` : 'Ver de perto' }) : null;
  verDePerto?.addEventListener('click', () => ampliar(fotos.map(f => ({ src: f.src, alt: f.alt || p.nome, titulo: f.titulo || p.nome, ilustrativa: f.ilustrativa === true })), 0, verDePerto));

  const caixa = podeComparar ? el('input', { type: 'checkbox', checked: marcados.has(p.id) }) : null;
  caixa?.addEventListener('change', () => { caixa.checked ? marcados.add(p.id) : marcados.delete(p.id); comparou(); });

  const linhas = ficha(p), condicoes = textoCondicoes(p, tamanho);
  const n = el('article', { className: 'palco', id: `modelo-${p.id}` },
    capa ? el('img', { className: 'cena', src: capa.src, alt: capa.alt || p.nome, loading: 'lazy', width: capa.largura || 1536, height: capa.altura || 1024 }) : textura(),
    el('div', {},
      el('h3', { textContent: p.nome }),
      p.frase ? el('p', { textContent: p.frase }) : null,
      tec.length ? el('ul', { className: 'tec' }, ...tec.map(t => el('li', { textContent: t }))) : null,
      tamanhos,
      el('p', { className: 'valor', textContent: textoPreco(p, tamanho) }),
      condicoes ? el('p', { className: 'condicoes', textContent: condicoes }) : null,
      el('p', { className: 'estado', textContent: `${textoEstoque(p, tamanho)}. ${textoPrazo(p)}.` }),
      el('div', { className: 'acoes' },
        acao(acabou ? 'Consultar reposição' : 'Quero este colchão', acabou ? 'disponibilidade' : 'preco', 'bt ouro', p.id),
        acao('Ver na loja', 'visita', 'texto', p.id), verDePerto),
      linhas.length ? el('details', { className: 'ficha' }, el('summary', { textContent: 'Ficha técnica' }),
        el('ul', {}, ...linhas.map(l => el('li', {}, el('span', { textContent: l.nome }), el('b', { textContent: l.valor }))))) : null,
      caixa ? el('label', { className: 'marcar' }, caixa, el('span', { textContent: 'Comparar com outro' })) : null,
      !capa || capa.ilustrativa ? el('small', { textContent: 'Imagem ilustrativa' }) : null));
  n.dataset.produto = p.id;
  return n;
}

export function mostrarCatalogo(raiz, { estado, produtos }, escolhas, { registrar = () => {}, aoMudar = () => {}, ampliar = null, escolher = () => {} } = {}) {
  if (estado !== 'pronto') { raiz.replaceChildren(reservado(estado)); return aoMudar(); }

  const foco = raiz.contains(document.activeElement) ? document.activeElement.dataset.chave : null;
  const escolheu = Object.values(escolhas).some(Boolean);
  const link = (p, razoes) => el('li', {}, el('a', { href: `#modelo-${p.id}`, textContent: p.nome }), razoes?.length ? el('span', { textContent: razoes.join('. ') }) : null);
  const achados = escolheu ? recomendar(produtos, escolhas) : [];
  const indice = el('div', { className: 'roteiro' },
    el('p', { textContent: achados.length ? 'Combinam com o que você marcou:'
      : escolheu ? 'Nenhum modelo publicado atende a tudo o que você marcou. A equipe pode sugerir alternativas. Conheça todos:'
      : 'Escolha um para entrar:' }),
    el('ul', {}, ...(achados.length ? achados.map(a => link(a.produto, a.razoes)) : produtos.map(p => link(p)))));

  const podeComparar = produtos.length > 1;
  const saida = el('div', { className: 'comparacao', ariaLive: 'polite' });
  const comparou = () => {
    const itens = produtos.filter(p => marcados.has(p.id));
    const linhas = comparar(itens, escolhas.tamanho);
    saida.hidden = !itens.length;
    saida.replaceChildren(linhas ? el('table', {},
      el('caption', { textContent: 'Comparação com os dados informados pela loja' }),
      el('thead', {}, el('tr', {}, el('td'), ...itens.map(p => el('th', { scope: 'col', textContent: p.nome })))),
      el('tbody', {}, ...linhas.map(l => el('tr', {}, el('th', { scope: 'row', textContent: l.nome }), ...l.valores.map(v => el('td', { textContent: v }))))))
      : el('p', { textContent: itens.length > 3 ? 'Compare até três modelos por vez.' : itens.length > 1 ? 'Estes modelos ainda não têm dados equivalentes para comparar.' : 'Marque mais um modelo para comparar.' }));
  };

  raiz.replaceChildren(indice, ...produtos.map(p => palco(p, escolhas, { ampliar, escolher, podeComparar, comparou })), saida);
  comparou();
  if (foco) [...raiz.querySelectorAll('[data-chave]')].find(b => b.dataset.chave === foco)?.focus({ preventScroll: true });

  olho?.disconnect();
  olho = new IntersectionObserver(itens => itens.forEach(x => {
    const id = x.target.dataset.produto;
    if (x.isIntersecting && !vistos.has(id)) { vistos.add(id); registrar('view_product', { origem: 'modelos', produto: id }); }
  }), { threshold: .5 });
  raiz.querySelectorAll('.palco').forEach(n => olho.observe(n));
  aoMudar();
}
