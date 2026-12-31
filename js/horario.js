/* Diz se a loja está aberta, sempre no fuso de Maceió. */
const FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const minutos = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const falado = h => { const [a, b] = h.split(':').map(Number); return `${a}h${b ? String(b).padStart(2, '0') : ''}`; };

export function situacao(horario, agora = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Maceio', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(agora).map(x => [x.type, x.value]));
  const hoje = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), m = p.hour * 60 + Number(p.minute);
  if (FERIADOS.includes(`${p.month}-${p.day}`)) return { aberta: null, texto: 'Feriado: confirme o horário' };
  const h = horario[hoje];
  if (h && m >= minutos(h[0]) && m < minutos(h[1])) return { aberta: true, texto: `Aberta até ${falado(h[1])}` };
  for (let i = 0; i < 8; i++) {
    const d = (hoje + i) % 7, prox = horario[d];
    if (!prox || (i === 0 && m >= minutos(prox[0]))) continue;
    const data = new Date(Date.UTC(p.year, p.month - 1, Number(p.day) + i)).toISOString().slice(5, 10);
    if (FERIADOS.includes(data)) return { aberta: false, texto: i === 1 ? 'Feriado amanhã: confirme' : `Confirme o horário de ${dias[d]}` };
    return { aberta: false, texto: `Abre ${i === 0 ? 'hoje' : i === 1 ? 'amanhã' : dias[d]} às ${falado(prox[0])}` };
  }
  return null;
}
