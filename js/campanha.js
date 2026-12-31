/* ?interesse= muda só o segundo botão da abertura. Valor desconhecido mostra a página padrão. */
const destaques = {
  tecnologia: { texto: 'Ver os ímãs por dentro', ancora: '#camadas' },
  visita: { texto: 'Conhecer a loja', ancora: '#loja' },
  modelos: { texto: 'Ver modelos e valores', ancora: '#modelos' },
};
export function lerCampanha(busca) {
  const p = new URLSearchParams(busca), i = p.get('interesse'), t = p.get('titulo');
  return {
    destaque: Object.hasOwn(destaques, i ?? '') ? destaques[i] : null,
    titulo: ['a', 'b'].includes(t) ? t : null,
    depurar: p.get('depurar') === '1',
  };
}
