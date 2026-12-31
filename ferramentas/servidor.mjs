/* Prévia local: node ferramentas/servidor.mjs [--porta 4174] [--catalogo testes/cenarios/completo.json] [--modo comercial] */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(fileURLToPath(new URL('..', import.meta.url)));
const opcao = nome => { const i = process.argv.indexOf(nome); return i > 0 ? process.argv[i + 1] : null; };
const porta = Number(opcao('--porta')) || 4174, catalogo = opcao('--catalogo'), modo = opcao('--modo');
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
createServer(async (pedido, resposta) => {
  try {
    const caminho = decodeURIComponent(new URL(pedido.url, 'http://local').pathname);
    let arquivo = resolve(raiz, '.' + (caminho.endsWith('/') ? caminho + 'index.html' : caminho));
    if (!arquivo.startsWith(raiz + sep)) throw new Error('fora da pasta');
    if (catalogo && caminho === '/dados/catalogo.json') arquivo = resolve(catalogo);
    let corpo = await readFile(arquivo);
    if (modo === 'comercial' && caminho === '/js/config.js') corpo = String(corpo).replace("modo: 'demonstracao'", "modo: 'comercial'");
    resposta.writeHead(200, { 'content-type': tipos[extname(arquivo)] || 'application/octet-stream', 'cache-control': 'no-store' });
    resposta.end(corpo);
  } catch { resposta.writeHead(404).end('Não encontrado'); }
}).listen(porta, '127.0.0.1', () => console.log(`Prévia em http://localhost:${porta}`));
