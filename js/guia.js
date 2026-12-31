/* Guia de escolha: formulário, desenho da cama e resumo. */
const $ = id => document.getElementById(id);
const medidas = { casal: [138, 188], queen: [158, 198] };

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
    const [w, h] = medidas[s.tamanho] || medidas.casal, x = 99 - w / 2, tv = (w - 16) / 2;
    const por = (id, v) => Object.entries(v).forEach(([k, n]) => $(id).setAttribute(k, n));
    por('cama', { x, width: w, height: h });
    por('tv1', { x: x + 5, width: tv });
    por('tv2', { x: x + 11 + tv, width: tv });
    $('cama').classList.toggle('vaga', !s.tamanho);
    $('medida').textContent = s.tamanho
      ? `${s.tamanho === 'casal' ? 'Casal' : 'Queen'}: ${w} × ${h} cm, medida de referência.`
      : 'Medidas de referência: casal com 138 × 188 cm e queen com 158 × 198 cm.';
  });
}
