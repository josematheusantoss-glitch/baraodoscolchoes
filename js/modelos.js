/* Mostra o catálogo. Todo texto vindo dos dados entra como texto, nunca como HTML. */
import { recomendar, comparar, textoPreco, textoEstoque, textoPrazo, estoque } from './catalogo.js';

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

const consultas = () => el('ul', { className: 'consultas' },
  el('li', {}, el('span', { textContent: 'Quais modelos existem e quanto custam' }), acao('Consultar valor', 'preco')),
  el('li', {}, el('span', { textContent: 'O que está disponível agora' }), acao('Consultar disponibilidade', 'disponibilidade')),
  el('li', {}, el('span', { textContent: 'Prazo e custo para receber em casa' }), acao('Consultar entrega para minha região', 'entrega')));

export function mostrarCatalogo(raiz, catalogo, escolhas, { registrar = () => {}, aoMudar = () => {} } = {}) {
  const { estado, produtos } = catalogo;
  if (estado !== 'pronto') {
    raiz.replaceChildren(el('p', { textContent: estado === 'falha'
      ? 'Não conseguimos carregar os modelos agora. A equipe responde pelo WhatsApp.'
      : 'As fichas e os valores por modelo ainda não estão no site. A equipe responde o que você quiser saber.' }), consultas());
    return aoMudar();
  }

  const escolheu = Object.values(escolhas).some(Boolean);
  const achados = recomendar(produtos, escolhas);
  const lista = achados.length ? achados : escolheu ? [] : produtos.slice(0, 3).map(produto => ({ produto, razoes: [] }));
  if (!lista.length) {
    raiz.replaceChildren(el('p', { textContent: 'Nenhum modelo publicado atende a tudo o que você marcou. Suas escolhas continuam salvas, e a equipe pode sugerir alternativas.' }), consultas());
    return aoMudar();
  }

  const marcados = new Set(), saida = el('div', { className: 'comparacao' });
  const podeComparar = lista.length > 1 && comparar(lista.map(x => x.produto).slice(0, 2), escolhas.tamanho);
  const redesenhar = () => {
    const itens = lista.map(x => x.produto).filter(p => marcados.has(p.id));
    const linhas = comparar(itens, escolhas.tamanho);
    saida.replaceChildren(...(linhas ? [el('table', {},
      el('caption', { textContent: 'Comparação com os dados informados pela loja' }),
      el('thead', {}, el('tr', {}, el('td'), ...itens.map(p => el('th', { scope: 'col', textContent: p.nome })))),
      el('tbody', {}, ...linhas.map(l => el('tr', {}, el('th', { scope: 'row', textContent: l.nome }), ...l.valores.map(v => el('td', { textContent: v }))))))]
      : [el('p', { textContent: marcados.size > 1 ? 'Estes modelos ainda não têm dados equivalentes para comparar.' : 'Marque dois ou três modelos para comparar.' })]));
  };

  raiz.replaceChildren(el('ul', { className: 'produtos' }, ...lista.map(({ produto: p, razoes }) => {
    const caixa = el('input', { type: 'checkbox' });
    caixa.addEventListener('change', () => {
      caixa.checked ? marcados.add(p.id) : marcados.delete(p.id);
      registrar('view_product', { origem: 'modelos', produto: p.id });
      redesenhar();
    });
    return el('li', {},
      p.foto?.src ? el('img', { src: p.foto.src, alt: p.foto.alt || p.nome, loading: 'lazy', width: p.foto.largura || 800, height: p.foto.altura || 600 }) : null,
      p.foto?.ilustrativa ? el('small', { textContent: 'Imagem ilustrativa' }) : null,
      el('h3', { textContent: p.nome }),
      razoes.length ? el('p', { textContent: `${razoes.join('. ')}.` }) : null,
      el('p', { className: 'valor', textContent: textoPreco(p, escolhas.tamanho) }),
      el('p', { textContent: textoEstoque(p, escolhas.tamanho) }),
      el('p', { textContent: textoPrazo(p) }),
      acao(estoque(p, escolhas.tamanho) === 'esgotado' ? 'Consultar reposição' : 'Perguntar sobre este modelo', estoque(p, escolhas.tamanho) === 'esgotado' ? 'disponibilidade' : 'preco', 'bt preto', p.id),
      podeComparar ? el('label', { className: 'marcar' }, caixa, el('span', { textContent: 'Comparar' })) : null);
  })), podeComparar ? saida : '');
  if (podeComparar) redesenhar();
  aoMudar();
}
