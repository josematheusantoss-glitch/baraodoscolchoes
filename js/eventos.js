/* Medição local. Nada sai do navegador: os eventos ficam em window.baraoEventos e, com ?depurar=1, no console.
   Só passam nomes e categorias previstos aqui. Texto de mensagem e dado pessoal nunca entram. */
import { intencoes } from './mensagens.js';

const nomes = ['view_layers', 'view_product', 'start_quiz', 'finish_quiz', 'request_price', 'request_visit', 'click_whatsapp'];
const permitidos = {
  origem: ['topo', 'abertura', 'guia', 'modelos', 'camadas', 'imas', 'loja', 'toque', 'duvidas', 'contato', 'atalho', 'previa'],
  intencao: intencoes,
  modo: ['previa', 'real'],
};
export function criarEventos({ saida = [], depurar = false, relogio = () => Date.now() } = {}) {
  return function registrar(nome, dados = {}) {
    try {
      if (!nomes.includes(nome)) return null;
      const evento = { nome, quando: relogio() };
      for (const [campo, lista] of Object.entries(permitidos)) if (lista.includes(dados[campo])) evento[campo] = dados[campo];
      if (/^[a-z0-9-]{1,40}$/.test(dados.produto || '')) evento.produto = dados.produto;
      saida.push(evento);
      if (depurar) console.info('[medição]', evento);
      return evento;
    } catch { return null; } // a medição nunca interrompe o atendimento
  };
}
