/* Estado compartilhado das escolhas. Vale para a aba aberta e sobrevive ao botão Voltar. */
import { opcoes } from './mensagens.js';

const CHAVE = 'barao-escolhas';
const vazio = () => ({ tamanho: '', firmeza: '', interesse: '', conjunto: '', atendimento: '' });

export function criarSelecao(memoria = null) {
  let atual = vazio();
  const ouvintes = new Set();
  const limpar = dados => {
    const novo = vazio();
    for (const campo of Object.keys(novo)) if (opcoes[campo].includes(dados?.[campo])) novo[campo] = dados[campo];
    return novo;
  };
  try { atual = limpar(JSON.parse(memoria?.getItem(CHAVE))); } catch { /* sem memória: começa vazio */ }
  const avisar = () => {
    try { memoria?.setItem(CHAVE, JSON.stringify(atual)); } catch { /* navegação privada */ }
    ouvintes.forEach(f => f({ ...atual }));
  };
  return {
    ler: () => ({ ...atual }),
    escolheu: () => Object.values(atual).some(Boolean),
    mudar(campo, valor) { atual = limpar({ ...atual, [campo]: valor }); avisar(); },
    limpar() { atual = vazio(); avisar(); },
    ouvir(f) { ouvintes.add(f); f({ ...atual }); return () => ouvintes.delete(f); },
  };
}
