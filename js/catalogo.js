/* Regras do catálogo. Valor ausente (null) nunca vira preço, estoque ou promessa. O formato está em docs/DADOS.md. */
const preenchido = v => v !== null && v !== undefined && v !== '';
const vencido = (validade, hoje) => preenchido(validade) && !(new Date(`${validade}T23:59:59`) >= hoje);

export async function carregarCatalogo(url = 'dados/catalogo.json', buscar = fetch) {
  try {
    const r = await buscar(url);
    if (!r.ok) throw new Error(String(r.status));
    return lerCatalogo(await r.json());
  } catch {
    return { estado: 'falha', produtos: [] };
  }
}

export function lerCatalogo(dados) {
  if (!Array.isArray(dados?.produtos)) return { estado: 'falha', produtos: [] };
  const ids = new Set();
  const produtos = dados.produtos.filter(p => {
    const ok = p && p.publicado === true && preenchido(p.id) && preenchido(p.nome) && !ids.has(p.id);
    if (ok) ids.add(p.id);
    return ok;
  });
  return { estado: produtos.length ? 'pronto' : 'vazio', produtos };
}

const variantes = p => Array.isArray(p.variantes) ? p.variantes : [];
export const variante = (p, tamanho) => variantes(p).find(v => v.tamanho === tamanho) || null;

/* 'disponivel' | 'esgotado' | 'desconhecido' */
export function estoque(p, tamanho = '') {
  const lista = tamanho ? [variante(p, tamanho)].filter(Boolean) : variantes(p);
  const s = lista.map(v => v.estoque);
  if (s.includes('disponivel')) return 'disponivel';
  return s.length && s.every(x => x === 'esgotado') ? 'esgotado' : 'desconhecido';
}

const reais = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export function textoPreco(p, tamanho = '', hoje = new Date()) {
  const lista = (tamanho ? [variante(p, tamanho)].filter(Boolean) : variantes(p))
    .filter(v => typeof v.preco === 'number' && v.preco > 0 && !vencido(v.precoValidoAte, hoje));
  if (!lista.length) return 'Consultar valor';
  const menor = Math.min(...lista.map(v => v.preco));
  return (!tamanho && variantes(p).length > 1 ? 'A partir de ' : '') + reais(menor);
}
/* Só aparecem junto de um preço válido, no tamanho escolhido. */
export function textoCondicoes(p, tamanho, hoje = new Date()) {
  const v = tamanho ? variante(p, tamanho) : null, q = v?.parcelas;
  if (!v || textoPreco(p, tamanho, hoje) === 'Consultar valor') return '';
  return [
    typeof v.precoAVista === 'number' && v.precoAVista > 0 && v.precoAVista < v.preco && `${reais(v.precoAVista)} à vista`,
    q?.vezes > 1 && q.valor > 0 && `${q.vezes}x de ${reais(q.valor)}${q.semJuros === true ? ' sem juros' : ''}`,
  ].filter(Boolean).join(' ou ');
}
export const ficha = p => [...(Array.isArray(p.ficha) ? p.ficha : []), { nome: 'Garantia', valor: p.garantia }]
  .filter(l => preenchido(l?.nome) && preenchido(l?.valor));
export const textoEstoque = (p, tamanho = '') => ({
  disponivel: 'Disponível', esgotado: 'Esgotado. Consulte a reposição', desconhecido: 'Consultar disponibilidade',
})[estoque(p, tamanho)];
export const textoPrazo = p => preenchido(p.prazo) ? p.prazo : 'Consultar prazo de entrega';

const nomesTec = { imas: 'ímãs', massageador: 'massageador' };
const exigidas = i => i === 'ambos' ? ['imas', 'massageador'] : i ? [i] : [];

/* Primeiro elimina o que não atende, depois ordena pelas preferências informadas. */
export function recomendar(produtos, escolhas, limite = 3) {
  const tec = exigidas(escolhas.interesse);
  return produtos
    .filter(p => !escolhas.tamanho || variante(p, escolhas.tamanho))
    .filter(p => estoque(p, escolhas.tamanho) !== 'esgotado')
    .filter(p => tec.every(t => p.tecnologias?.[t] === true)) // não informado não conta como compatível
    .map(p => {
      const razoes = [];
      let pontos = 0;
      if (escolhas.tamanho) razoes.push(`Tem no tamanho ${escolhas.tamanho}`);
      if (escolhas.firmeza && p.firmeza === escolhas.firmeza) { pontos += 35; razoes.push(`Toque ${p.firmeza}`); }
      if (tec.length) { pontos += 30; razoes.push(`Tem ${tec.map(t => nomesTec[t]).join(' e ')}`); }
      if (escolhas.conjunto && p.conjunto?.includes(escolhas.conjunto)) { pontos += 15; razoes.push('Atende ao conjunto que você quer'); }
      return { produto: p, pontos, razoes };
    })
    .sort((a, b) => b.pontos - a.pontos || a.produto.nome.localeCompare(b.produto.nome, 'pt-BR'))
    .slice(0, limite);
}

/* Só entram linhas informadas em todos os modelos comparados. */
export function comparar(produtos, tamanho = '', hoje = new Date()) {
  if (produtos.length < 2 || produtos.length > 3) return null;
  const linhas = [
    ['Toque', p => p.firmeza],
    ['Altura', p => p.altura],
    ['Ímãs', p => typeof p.tecnologias?.imas === 'boolean' ? (p.tecnologias.imas ? 'Sim' : 'Não') : null],
    ['Massageador', p => typeof p.tecnologias?.massageador === 'boolean' ? (p.tecnologias.massageador ? 'Sim' : 'Não') : null],
    ['Garantia', p => p.garantia],
    ['Valor', p => { const t = textoPreco(p, tamanho, hoje); return t === 'Consultar valor' ? null : t; }],
  ].map(([nome, f]) => ({ nome, valores: produtos.map(f) })).filter(l => l.valores.every(preenchido));
  return linhas.length ? linhas : null;
}
