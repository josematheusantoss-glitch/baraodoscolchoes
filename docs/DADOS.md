# Como atualizar os dados

## Contato, modo e loja: `js/config.js`

| Campo | O que faz |
|---|---|
| `modo` | `'demonstracao'` mostra a mensagem na tela. `'comercial'` abre o WhatsApp. |
| `contato.whatsapp` | Número com 55 e DDD, só dígitos. |
| `contato.whatsappVisivel` | Número escrito para leitura. Atualize junto, também no fim do `index.html`. |
| `horario` | Controla o aviso "Aberta até 18h" do cabeçalho. Em feriado nacional de data fixa, ele pede para confirmar. Carnaval, Sexta-feira Santa e feriados locais não são reconhecidos. Mude junto com o `index.html`. |
| `recursos.sensor`, `recursos.massagem` | `false` remove a demonstração. |
| `titulo` | `'a'` ou `'b'`. Para ver sem trocar: `?titulo=b`. |

Endereço, horário, pagamento e "Segue o líder" ficam no `index.html`. O endereço e o horário aparecem em dois lugares: na seção da loja e no bloco `application/ld+json`, lido pelo Google.

## Produtos: `dados/catalogo.json`

Cada produto publicado ganha um espaço em tela cheia, na ordem do arquivo. A primeira foto vira o fundo; as outras abrem em "Ver fotos de perto".
Para ver um exemplo pronto: `node ferramentas/servidor.mjs --porta 4175 --catalogo testes/cenarios/exemplo.json`.

Um produto só aparece com `"publicado": true`, `id` e `nome`. Para tirar do site, use `false`.
Campo desconhecido fica `null`: o site mostra "Consultar valor", "Consultar disponibilidade" ou "Consultar prazo de entrega".
O exemplo abaixo mostra o formato, não um produto real.

```json
{
  "atualizadoEm": "AAAA-MM-DD",
  "produtos": [{
    "id": "codigo-sem-espacos",
    "nome": "Nome comercial",
    "frase": null,
    "publicado": false,
    "firmeza": "macio ou firme",
    "altura": null,
    "tecnologias": { "imas": null, "massageador": null },
    "conjunto": ["colchao", "base", "completo"],
    "garantia": null,
    "ficha": [{ "nome": "Densidade", "valor": "conforme o fabricante" }],
    "prazo": null,
    "fotos": [{ "src": "img/arquivo.webp", "titulo": "Vista geral", "alt": "Descrição", "largura": 1600, "altura": 1067, "ilustrativa": false }],
    "variantes": [
      { "tamanho": "casal", "preco": null, "precoAVista": null, "parcelas": { "vezes": null, "valor": null, "semJuros": null },
        "precoValidoAte": "AAAA-MM-DD", "estoque": null }
    ]
  }]
}
```

- `tamanho`: `solteiro`, `casal`, `queen` ou `king`.
- `tecnologias`: `true`, `false` ou `null`. `null` nunca conta como "tem".
- `estoque`: `"disponivel"`, `"esgotado"` ou `null`.
- `preco`: número sem R$. Depois de `precoValidoAte`, volta a "Consultar valor".
- `precoAVista` e `parcelas` aparecem só com o tamanho escolhido e o preço dentro da validade. "Sem juros" só aparece com `semJuros: true`.
- `ficha` e `garantia` abrem em "Ficha técnica". Na comparação, a garantia só aparece se todos os modelos a informam.
- Este arquivo é público. Fonte e responsável por cada dado ficam em controle interno.

## Links de campanha

`?interesse=tecnologia`, `visita` ou `modelos` muda o segundo botão da abertura. Outro valor mostra a página padrão.
`?depurar=1` mostra os eventos no console. Nada é enviado para fora.
