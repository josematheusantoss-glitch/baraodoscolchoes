import { config } from './config.js';
import { criarSelecao } from './selecao.js';
import { criarEventos } from './eventos.js';
import { lerCampanha } from './campanha.js';
import { carregarCatalogo } from './catalogo.js';
import { mostrarCatalogo } from './modelos.js';
import { iniciarContato, iniciarAtalho } from './contato.js';
import { iniciarGuia } from './guia.js';
import { iniciarCamadas } from './camadas.js';
import { iniciarAmpliacao } from './ampliacao.js';
import { iniciarSensor } from './sensor.js';
import { iniciarMassagem } from './massagem.js';

const $ = id => document.getElementById(id);

let memoria = null;
try { memoria = sessionStorage; } catch { /* bloqueada: segue sem lembrar */ }
const campanha = lerCampanha(location.search);
window.baraoEventos = [];
const registrar = criarEventos({ saida: window.baraoEventos, depurar: campanha.depurar });
const selecao = criarSelecao(memoria);

/* Um recurso opcional com defeito não pode derrubar o contato. */
const tentar = f => { try { return f(); } catch (e) { console.error(e); } };

let catalogo = { estado: 'vazio', produtos: [] };
const contato = iniciarContato({ config, selecao, registrar, produtoPorId: id => catalogo.produtos.find(p => p.id === id) || null });
iniciarGuia({ selecao, registrar });
const atalho = tentar(iniciarAtalho);

const redesenhar = () => mostrarCatalogo($('catalogo'), catalogo, selecao.ler(), {
  registrar, aoMudar: () => { contato.atualizar($('catalogo')); atalho?.observar(); },
});
carregarCatalogo().then(c => { catalogo = c; selecao.ouvir(redesenhar); });

/* Textos que dependem da configuração */
tentar(() => {
  $('numero').textContent = config.contato.whatsappVisivel;
  const [a, b] = config.titulos[campanha.titulo || config.titulo];
  $('titulo').replaceChildren(a, Object.assign(document.createElement('em'), { textContent: b }));
  if (campanha.destaque) { $('destaque').textContent = campanha.destaque.texto; $('destaque').href = campanha.destaque.ancora; }
  const onde = [config.loja.endereco, config.loja.horario].filter(Boolean).join('. ');
  if (onde) { $('endereco').textContent = onde; $('endereco').hidden = false; }
  if (config.loja.clientes) { $('clientes').textContent = config.loja.clientes; $('clientes').hidden = false; }
});

tentar(() => iniciarCamadas({ registrar }));
tentar(iniciarAmpliacao);

/* Demonstrações opcionais: só começam quando a pessoa abre */
for (const [id, ativo, iniciar] of [['demo-sensor', config.recursos.sensor, iniciarSensor], ['demo-massagem', config.recursos.massagem, iniciarMassagem]]) {
  if (!ativo) $(id).remove();
  else $(id).addEventListener('toggle', () => tentar(iniciar), { once: true });
}

$('luz').addEventListener('click', () => {
  const noite = $('inicio').classList.toggle('noite');
  $('luz').setAttribute('aria-pressed', !noite);
});
$('foco').addEventListener('pointermove', e => {
  const r = $('foco').getBoundingClientRect();
  $('foco').style.setProperty('--x', `${e.clientX - r.left}px`);
  $('foco').style.setProperty('--y', `${e.clientY - r.top}px`);
});
const fotos = [...document.querySelectorAll('.galeria img')], botoes = [...document.querySelectorAll('.fotos button')];
botoes.forEach((b, i) => b.addEventListener('click', () => {
  fotos.forEach((f, n) => f.classList.toggle('on', n === i));
  botoes.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
}));
const menu = document.querySelector('.menu');
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
menu.addEventListener('keydown', e => { if (e.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
