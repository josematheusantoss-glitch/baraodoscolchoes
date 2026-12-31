# Entrega: experiência de vendas

Branch `melhoria/experiencia-vendas`, criada a partir de `c8d92f4` (`site-colchao-magnetico`).

## Rodar e testar

    npm start        # prévia em http://localhost:4174
    npm test         # regras de mensagem, seleção, catálogo e eventos

Outros cenários: `node ferramentas/servidor.mjs --catalogo testes/cenarios/completo.json --modo comercial`.
Testes de tela: no console da prévia, `(await import('/testes/navegador.js')).executar()`.

## O que mudou

- Pedido de valores direto da abertura, guia opcional e escolhas que acompanham a pessoa pela página.
- Uma só função cria as mensagens, conforme o botão. Nada começa marcado.
- Área de modelos com estados vazio, incompleto, esgotado e com falha; recomendação e comparação prontas.
- Camadas com ampliação e atalho para pular. Em tela baixa ou movimento reduzido viram abas.
- Sensor do campo magnético e simulação da vibromassagem, opcionais.
- Guia do sono: retratos comparáveis, temas pele, corpo e mente, calculadora e perguntas com fontes. Isolado do atendimento e da medição.
- Convite para comparar o toque, em seção comercial separada.
- Lugar no catálogo para parcelas, valor à vista e ficha técnica.
- Dúvidas de compra, seções claras, menu no celular e imagens mais leves.

## Resultados (prévia local, navegador embutido, 31/12/2026)

| Verificação | Resultado |
|---|---|
| Testes de regras | 15 de 15 |
| Testes de tela em 320, 390, 740×360, 768, 920 e 1440 px | 24 de 24 em cada um |
| Retratos | Botões, setas do teclado e mouse conferidos. Toque só simulado |
| Modo comercial com cliques interceptados, 390 px | Links corretos nas combinações de tamanho e firmeza |
| Sem JavaScript | Textos e número visíveis |
| Transferência inicial em 390 px, densidade 2 | cerca de 310 KB, medida antes do guia do sono (meta: 700 KB) |
| Deslocamento de layout na abertura | 0 |
| Maior elemento visível (LCP) | cerca de 2,4 s na prévia local, medido antes do guia do sono (meta: 2,5 s) |

720×450 equivale à área útil de 1440×900 com zoom de 200%. Rede lenta não foi simulada, então o LCP pode passar da meta em um celular real.

## Não validado

- Aparelhos Android e iPhone reais, teclado virtual e leitor de tela.
- Preferência de movimento reduzido no sistema: só as abas, que usam o mesmo caminho, foram vistas em tela baixa.
- INP e métricas de usuários reais.
- Abertura do aplicativo WhatsApp e a alternativa quando ele não abre.

## Pendências

| Responsável | Item |
|---|---|
| Barão | Guardar a comprovação de "líder do segmento em Alagoas" e as autorizações de imagem |
| Produtos | Nome, ficha técnica e foto de cada modelo |
| Comercial | Preços, validade, estoque, prazo por modelo, desconto à vista e garantia |
| Digital | Domínio e autorização para publicar |

## Publicar, depois de aprovado

1. Em `js/config.js`, troque `modo` para `'comercial'`. Sem isso, os botões só mostram a prévia.
2. Em `index.html`, remova a linha `noindex` e confira o endereço de `og:image`.
3. Se quiser contato sem JavaScript, transforme o número do fim da página em link `https://wa.me/`.
4. Publique. O `.vercelignore` deixa de fora testes, guias e ferramentas.

## Voltar atrás

`git switch site-colchao-magnetico` devolve a versão anterior, que não foi alterada.

## Depois

CRM, estoque integrado, painel, vários atendentes, 3D e realidade aumentada dependem de catálogo confiável e dados reais de atendimento. Os critérios estão na seção 8 do plano recebido.
