/* Transforma as escolhas do visitante na mensagem do WhatsApp. Só entra o que a pessoa escolheu. */
export const opcoes = {
  tamanho: ['solteiro', 'casal', 'queen', 'king'],
  firmeza: ['macio', 'firme'],
  interesse: ['imas', 'massageador', 'ambos'],
  conjunto: ['colchao', 'base', 'completo'],
  atendimento: ['fotos', 'visita'],
};
export const intencoes = ['preco', 'guia', 'visita', 'tecnologia', 'entrega', 'condicoes', 'disponibilidade', 'comparar', 'contato'];

const interesses = {
  imas: 'Tenho interesse nos ímãs.',
  massageador: 'Tenho interesse no massageador.',
  ambos: 'Tenho interesse nos ímãs e no massageador.',
};
const conjuntos = {
  colchao: 'Preciso só do colchão.',
  base: 'Quero com a base.',
  completo: 'Quero com base e cabeceira.',
};

/* "um colchão", "um colchão queen", "um colchão queen com toque firme" */
function colchao({ tamanho, firmeza }) {
  return 'um colchão' + (tamanho ? ` ${tamanho}` : '') + (firmeza ? ` com toque ${firmeza}` : '');
}
const junta = partes => partes.filter(Boolean).join(' ');

export function criarMensagem(intencao, escolhas = {}, produto = null) {
  const e = {};
  for (const [campo, validas] of Object.entries(opcoes)) if (validas.includes(escolhas[campo])) e[campo] = escolhas[campo];
  const extras = [interesses[e.interesse], conjuntos[e.conjunto]];
  const escolheu = Object.keys(e).length > 0;
  const nome = produto?.nome;

  switch (intencao) {
    case 'visita':
      return junta([`Olá! Quero experimentar ${nome ? `o colchão ${nome}` : colchao(e)}.`, ...extras, nome ? 'Ele está exposto na loja?' : 'Quais modelos estão expostos na loja?']);
    case 'tecnologia':
      return 'Olá! Vi a demonstração dos ímãs. Quais modelos têm essa tecnologia?';
    case 'entrega':
      return nome || e.tamanho
        ? `Olá! Quero saber o prazo e o custo de entrega ${nome ? `do ${nome}` : `de um colchão ${e.tamanho}`} para a minha região.`
        : 'Olá! Quero saber o prazo e o custo de entrega para a minha região.';
    case 'condicoes':
      return 'Olá! Qual é o desconto à vista e a garantia dos colchões?';
    case 'disponibilidade':
      return `Olá! ${nome ? `O ${nome} está disponível` : e.tamanho ? `Quais colchões no tamanho ${e.tamanho} vocês têm disponíveis` : 'Quais colchões vocês têm disponíveis'}?`;
    case 'comparar':
      return `Olá, Barão! Quero comparar os colchões${e.tamanho ? ` no tamanho ${e.tamanho}` : ''} e experimentar diferentes níveis de firmeza. Quais opções posso conhecer na loja?`;
    case 'contato':
      return 'Olá, Barão! Vim pelo site e quero falar com a equipe.';
  }

  const pedido = {
    fotos: 'Podem me mandar fotos e valores?',
    visita: 'Quero ver na loja. Quais modelos estão expostos?',
  }[e.atendimento];

  if (nome) return junta([`Olá! Quero saber o valor do ${nome}${e.tamanho ? ` no tamanho ${e.tamanho}` : ''}.`, pedido || 'Ele está disponível?']);
  if (!escolheu) {
    return intencao === 'guia'
      ? 'Olá! Quero ajuda para escolher um colchão. Podem me orientar sobre tamanho e firmeza?'
      : 'Olá, Barão! Quais modelos de colchão magnético vocês têm e quanto custam?';
  }
  const ajuda = !e.tamanho && !e.firmeza ? 'Preciso de ajuda com o tamanho e a firmeza.'
    : !e.tamanho ? 'Preciso de ajuda com o tamanho.'
    : !e.firmeza ? 'Preciso de ajuda com a firmeza.' : '';
  return junta([`Olá! Procuro ${colchao(e)}.`, ajuda, ...extras, pedido || 'Quais modelos e valores vocês têm?']);
}

export function destino(contato, intencao) {
  const numero = contato.rotas?.[intencao] || contato.whatsapp;
  return /^\d{12,13}$/.test(numero || '') ? numero : null;
}
export function criarLink(numero, texto) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
export const lerLink = link => new URL(link).searchParams.get('text');
