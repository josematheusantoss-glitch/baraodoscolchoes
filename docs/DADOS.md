# Como atualizar os dados

## Contato, modo e loja: `js/config.js`

| Campo | O que faz |
|---|---|
| `modo` | `'demonstracao'` mostra a mensagem na tela. `'comercial'` abre o WhatsApp. |
| `contato.whatsapp` | Número com 55 e DDD, só dígitos. |
| `contato.whatsappVisivel` | Número escrito para leitura. Atualize junto, também no fim do `index.html`. |
| `loja.endereco`, `loja.horario`, `loja.clientes` | `null` esconde. Um texto entre aspas mostra. |
| `recursos.sensor`, `recursos.massagem` | `false` remove a demonstração. |
| `titulo` | `'a'` ou `'b'`. Para ver sem trocar: `?titulo=b`. |

## Produtos: `dados/catalogo.json`

Um produto só aparece com `"publicado": true`, `id` e `nome`. Para tirar do site, use `false`.
Campo desconhecido fica `null`: o site mostra "Consultar valor", "Consultar disponibilidade" ou "Consultar entrega".
O exemplo abaixo mostra o formato, não um produto real.

```json
{
  "atualizadoEm": "AAAA-MM-DD",
  "produtos": [{
    "id": "codigo-sem-espacos",
    "nome": "Nome comercial",
    "publicado": false,
    "firmeza": "macio ou firme",
    "altura": null,
    "tecnologias": { "imas": null, "massageador": null },
    "conjunto": ["colchao", "base", "completo"],
    "garantia": null,
    "prazo": null,
    "foto": { "src": "img/arquivo.webp", "alt": "Descrição", "largura": 800, "altura": 600, "ilustrativa": false },
    "variantes": [
      { "tamanho": "casal", "preco": null, "precoValidoAte": "AAAA-MM-DD", "estoque": null }
    ]
  }]
}
```

- `tecnologias`: `true`, `false` ou `null`. `null` nunca conta como "tem".
- `estoque`: `"disponivel"`, `"esgotado"` ou `null`.
- `preco`: número sem R$. Depois de `precoValidoAte`, volta a "Consultar valor".
- A garantia só aparece na comparação, quando todos os modelos comparados a informam.
- Parcelamento e ficha técnica ainda não têm lugar na página: aguardam as condições da loja.
- Este arquivo é público. Fonte e responsável por cada dado ficam em controle interno.

## Links de campanha

`?interesse=tecnologia`, `visita` ou `modelos` muda o segundo botão da abertura. Outro valor mostra a página padrão.
`?depurar=1` mostra os eventos no console. Nada é enviado para fora.
