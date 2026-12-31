import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { criarMensagem, criarLink, lerLink, destino, intencoes } from '../js/mensagens.js';
import { criarSelecao } from '../js/selecao.js';
import { lerCatalogo, carregarCatalogo, recomendar, comparar, estoque, textoPreco, textoEstoque, textoPrazo, textoCondicoes, ficha } from '../js/catalogo.js';
import { criarEventos } from '../js/eventos.js';
import { lerCampanha } from '../js/campanha.js';
import { config } from '../js/config.js';

const cenario = n => lerCatalogo(JSON.parse(readFileSync(new URL(`./cenarios/${n}.json`, import.meta.url))));
const memoria = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('mensagens pedidas no plano', () => {
  assert.equal(criarMensagem('preco'), 'Olá, Barão! Quais modelos de colchão magnético vocês têm e quanto custam?');
  assert.equal(criarMensagem('preco', { tamanho: 'queen', firmeza: 'firme', atendimento: 'fotos' }), 'Olá! Procuro um colchão queen com toque firme. Podem me mandar fotos e valores?');
  assert.equal(criarMensagem('tecnologia'), 'Olá! Vi a demonstração dos ímãs. Quais modelos têm essa tecnologia?');
  assert.equal(criarMensagem('visita'), 'Olá! Quero experimentar um colchão. Quais modelos estão expostos na loja?');
  assert.equal(criarMensagem('comparar'), 'Olá, Barão! Quero comparar os colchões e experimentar diferentes níveis de firmeza. Quais opções posso conhecer na loja?');
  assert.match(criarMensagem('comparar', { tamanho: 'king', firmeza: 'firme' }), /colchões no tamanho king e/);
  assert.equal(criarMensagem('entrega'), 'Olá! Quero saber o prazo e o custo de entrega para a minha região.');
});

test('todas as combinações de tamanho e firmeza', () => {
  const vistas = new Set();
  for (const tamanho of ['', 'solteiro', 'casal', 'queen', 'king']) for (const firmeza of ['', 'macio', 'firme']) {
    const m = criarMensagem('guia', { tamanho, firmeza });
    for (const t of ['solteiro', 'casal', 'queen', 'king']) assert.equal(m.includes(t), t === tamanho, m);
    for (const f of ['macio', 'firme']) assert.equal(m.includes(`toque ${f}`), f === firmeza, m);
    if (!tamanho || !firmeza) assert.match(m, /ajuda/);
    assert.doesNotMatch(m, /undefined|null|\s{2}/);
    vistas.add(m);
  }
  assert.equal(vistas.size, 15);
});

test('valor fora da lista não entra na mensagem', () => {
  assert.equal(criarMensagem('preco', { tamanho: '<script>', outro: 'x' }), criarMensagem('preco'));
});

test('link codifica uma vez e devolve o mesmo texto', () => {
  for (const i of intencoes) for (const nome of [null, 'Ímã & Cia 100% + “Ouro” #1?']) {
    const m = criarMensagem(i, { tamanho: 'queen' }, nome && { nome });
    const l = criarLink('5582996022514', m);
    assert.equal(lerLink(l), m);
    assert.doesNotMatch(l, /%25[0-9A-F]{2}%/);
  }
});

test('destino central, rota futura e número inválido', () => {
  assert.equal(destino(config.contato, 'preco'), '5582996022514');
  assert.equal(destino({ whatsapp: '5582996022514', rotas: { visita: '5582999999999' } }, 'visita'), '5582999999999');
  assert.equal(destino({ whatsapp: '(82) 99602' }, 'preco'), null);
  assert.equal(config.modo, 'demonstracao');
});

test('seleção começa vazia, corrige, limpa e sobrevive ao retorno', () => {
  const m = memoria(), s = criarSelecao(m);
  assert.equal(s.escolheu(), false);
  s.mudar('tamanho', 'queen'); s.mudar('firmeza', 'firme');
  assert.deepEqual(criarSelecao(m).ler(), s.ler());
  s.mudar('tamanho', 'casal');
  assert.doesNotMatch(criarMensagem('preco', s.ler()), /queen/);
  s.mudar('tamanho', 'invalido'); assert.equal(s.ler().tamanho, '');
  s.limpar(); assert.equal(s.escolheu(), false);
  assert.equal(criarSelecao({ getItem: () => '{quebrado', setItem() {} }).escolheu(), false);
});

test('catálogo público vazio, incompleto, esgotado e com falha', async () => {
  assert.equal(lerCatalogo(JSON.parse(readFileSync(new URL('../dados/catalogo.json', import.meta.url)))).estado, 'vazio');
  const [p] = cenario('incompleto').produtos;
  assert.equal(textoPreco(p), 'Consultar valor');
  assert.equal(textoEstoque(p), 'Consultar disponibilidade');
  assert.equal(textoPrazo(p), 'Consultar prazo de entrega');
  const e = cenario('esgotado').produtos;
  assert.equal(estoque(e[0]), 'esgotado');
  assert.deepEqual(recomendar(e, { tamanho: 'queen' }), []);
  assert.equal((await carregarCatalogo('x', async () => { throw new Error(); })).estado, 'falha');
  assert.equal((await carregarCatalogo('x', async () => ({ ok: false, status: 404 }))).estado, 'falha');
  assert.equal(lerCatalogo({}).estado, 'falha');
});

test('recomendação filtra antes de ordenar', () => {
  const { produtos } = cenario('completo');
  assert.equal(produtos.length, 3);
  assert.deepEqual(recomendar(produtos, { tamanho: 'casal' }).map(r => r.produto.id), ['teste-um']);
  const imas = recomendar(produtos, { tamanho: 'queen', interesse: 'imas', firmeza: 'macio' });
  assert.deepEqual(imas.map(r => r.produto.id), ['teste-dois', 'teste-um']); // o terceiro não informa ímãs
  assert.ok(imas[0].razoes.includes('Toque macio'));
  assert.ok(!imas[1].razoes.some(r => r.includes('macio')));
});

test('preço vencido e comparação só com dados equivalentes', () => {
  const [a, b, c] = cenario('completo').produtos;
  assert.equal(textoPreco(b), 'Consultar valor');
  assert.match(textoPreco(a), /^A partir de R\$\s1\.000,00$/);
  assert.equal(comparar([a]), null);
  assert.deepEqual(comparar([a, b], 'queen').map(l => l.nome), ['Toque', 'Altura', 'Ímãs', 'Massageador', 'Garantia']);
  assert.deepEqual(comparar([a, c], 'queen').map(l => l.nome), ['Toque']);
});

test('eventos aceitam só o previsto e nunca o texto', () => {
  const saida = [], r = criarEventos({ saida, relogio: () => 1 });
  r('request_price', { origem: 'guia', intencao: 'preco', modo: 'previa', texto: 'segredo', telefone: '82' });
  r('inventado', {}); r('view_product', { produto: 'Nome Livre <b>' });
  assert.deepEqual(saida, [{ nome: 'request_price', quando: 1, origem: 'guia', intencao: 'preco', modo: 'previa' }, { nome: 'view_product', quando: 1 }]);
  assert.equal(criarEventos({ saida: { push() { throw new Error(); } } })('view_layers'), null);
});

test('campanha valida os parâmetros', () => {
  assert.equal(lerCampanha('?interesse=visita').destaque.ancora, '#loja');
  assert.equal(lerCampanha('?interesse=<img>').destaque, null);
  assert.equal(lerCampanha('?interesse=constructor').destaque, null);
  assert.equal(lerCampanha('?titulo=b').titulo, 'b');
  assert.equal(lerCampanha('?titulo=z').titulo, null);
});

test('sensor: 100% na superfície e queda contínua', async () => {
  const { relativo } = await import('../js/sensor.js');
  assert.equal(relativo(0), 100);
  for (let z = 1; z <= 30; z++) assert.ok(relativo(z) < relativo(z - 1) && relativo(z) > 0);
});

test('horário da loja no fuso de Maceió', async () => {
  const { situacao } = await import('../js/horario.js');
  const em = iso => situacao(config.horario, new Date(`${iso}:00-03:00`))?.texto;
  assert.equal(em('2027-01-04T08:29'), 'Abre hoje às 8h30'); // segunda
  assert.equal(em('2027-01-04T08:30'), 'Aberta até 18h');
  assert.equal(em('2027-01-04T18:00'), 'Abre amanhã às 8h30');
  assert.equal(em('2027-01-08T19:00'), 'Abre amanhã às 8h30'); // sexta à noite
  assert.equal(em('2027-01-09T13:59'), 'Aberta até 14h'); // sábado
  assert.equal(em('2027-01-09T14:00'), 'Abre segunda às 8h30');
  assert.equal(em('2027-01-10T10:00'), 'Abre amanhã às 8h30'); // domingo
  assert.equal(em('2027-01-01T10:00'), 'Feriado: confirme o horário');
  assert.equal(em('2026-12-31T19:00'), 'Feriado amanhã: confirme');
  assert.equal(em('2026-12-31T10:00'), 'Aberta até 18h');
  assert.equal(em('2026-10-10T15:00'), 'Confirme o horário de segunda'); // 12/10 é feriado
  assert.equal(situacao({}, new Date('2027-01-04T12:00:00-03:00')), null);
});

test('parcelas, valor à vista e ficha só com dado válido', () => {
  const v = { tamanho: 'casal', preco: 1000, precoAVista: 900, parcelas: { vezes: 10, valor: 100, semJuros: true }, precoValidoAte: '2027-01-31' };
  const p = { nome: 'Teste', variantes: [v], ficha: [{ nome: 'A', valor: '1' }, { nome: 'B', valor: null }], garantia: null };
  const dia = new Date('2027-01-10');
  assert.equal(textoCondicoes(p, 'casal', dia).replace(/\s/g, ' '), 'R$ 900,00 à vista ou 10x de R$ 100,00 sem juros');
  assert.equal(textoCondicoes(p, '', dia), '');
  assert.equal(textoCondicoes(p, 'casal', new Date('2027-02-10')), '');
  const q = { variantes: [{ ...v, precoAVista: null, parcelas: { vezes: 10, valor: 110 } }] };
  assert.doesNotMatch(textoCondicoes(q, 'casal', dia), /sem juros|à vista/);
  assert.equal(textoCondicoes({ variantes: [{ tamanho: 'casal', preco: 1000 }] }, 'casal', dia), '');
  assert.deepEqual(ficha(p).map(l => l.nome), ['A']);
  assert.deepEqual(ficha({}), []);
});

test('guia do sono: conta certa e isolada do atendimento', async () => {
  const { anosDormidos, anos, numero, descreverVista } = await import('../js/sono.js');
  assert.equal(anosDormidos(30, 8), 10);
  assert.equal(anosDormidos(40, 6), 10);
  assert.equal(anos(anosDormidos(1, 2)), '0,1 anos');
  assert.equal(anos(1), '1 ano');
  assert.equal(numero(7.5), '7,5');
  assert.deepEqual([0, 100, 30].map(descreverVista), ['Após descanso', 'Pouco sono', '30% pouco sono e 70% após descanso']);
  const codigo = readFileSync(new URL('../js/sono.js', import.meta.url), 'utf8');
  assert.doesNotMatch(codigo, /^import|fetch\(|Storage|sendBeacon|baraoEventos|location|history/m);
});
