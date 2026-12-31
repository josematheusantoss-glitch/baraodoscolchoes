/* Configuração da loja. É o único lugar para trocar contato, modo e recursos. */
export const config = {
  /* 'demonstracao': mostra a mensagem na tela e não abre conversa.
     'comercial': os botões abrem o WhatsApp. Troque só depois de aprovar a publicação. */
  modo: 'demonstracao',

  contato: {
    whatsapp: '5582996022514', // só dígitos, com 55 e DDD
    whatsappVisivel: '(82) 99602-2514',
    /* Para dividir o atendimento no futuro: { visita: '55...' }. Sem regra, tudo vai para o número central. */
    rotas: {},
  },

  loja: {
    cidade: 'Maceió, AL',
    endereco: null, // null = não aparece no site
    horario: null,
    clientes: null, // ex.: 'Mais de 12 mil clientes'. Preencha só com fonte confirmada.
  },

  recursos: {
    sensor: true, // demonstração do campo magnético
    massagem: true, // simulação visual, sem ligação com produto
  },

  /* Títulos da abertura. Para comparar: ?titulo=b */
  titulo: 'a',
  titulos: {
    a: ['Durma como um ', 'Barão.'],
    b: ['Encontre seu colchão ', 'magnético em Maceió.'],
  },
};
