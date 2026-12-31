/* Guia de escolha: formulário, desenho da cama e resumo. */
const $ = id => document.getElementById(id);
const medidas = { solteiro: [88, 188], casal: [138, 188], queen: [158, 198], king: [193, 203] };

export function iniciarGuia({ selecao, registrar }) {
  const form = $('guia');
  let comecou = false;
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => {
    if (!comecou) { comecou = true; registrar('start_quiz', { origem: 'guia' }); }
    selecao.mudar(e.target.name, e.target.value);
  });
  $('limpar').addEventListener('click', () => {
    selecao.limpar();
    form.querySelector('input').focus();
  });

  selecao.ouvir(s => {
    for (const [campo, valor] of Object.entries(s)) form.elements.namedItem(campo).value = valor;
    if (s.interesse || s.conjunto || s.atendimento) $('mais').open = true;
    $('limpar').hidden = !Object.values(s).some(Boolean);
    const [w, h] = medidas[s.tamanho] || medidas.casal, x = 99 - w / 2, um = s.tamanho === 'solteiro', tv = um ? w - 10 : (w - 16) / 2;
    const por = (id, v) => Object.entries(v).forEach(([k, n]) => $(id).setAttribute(k, n));
    por('cama', { x, width: w, height: h });
    por('tv1', { x: x + 5, width: tv });
    por('tv2', { x: x + 11 + tv, width: tv });
    $('tv2').style.opacity = um ? 0 : 1;
    $('cama').classList.toggle('vaga', !s.tamanho);
    $('medida').textContent = s.tamanho
      ? `${s.tamanho[0].toUpperCase()}${s.tamanho.slice(1)}: ${w} × ${h} cm, medida de referência.`
      : 'Do solteiro ao king, temos todos os tamanhos. O tracejado é o king.';
  });
}
