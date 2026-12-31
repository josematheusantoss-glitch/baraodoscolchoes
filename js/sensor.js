/* Campo no eixo de um disco ideal com raio de 10 mm e espessura de 6 mm, relativo ao valor na superfície. */
export const axial = z => (6 + z) / Math.hypot(10, 6 + z) - z / Math.hypot(10, z);
export const relativo = z => 100 * axial(z) / axial(0);

export function iniciarSensor() {
  const $ = id => document.getElementById(id), faixa = $('distancia'), linhas = $('linhas');
  for (const lado of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = 300 + lado * (62 - 9 * i), r = 300 + lado * (112 + 32 * i), h = 44 + i * 27;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    c.setAttribute('d', `M${x} 250C${x} ${250 - h} ${r} ${250 - h} ${r} 271C${r} ${292 + h * .4} ${x} ${292 + h * .4} ${x} 292`);
    c.setAttribute('opacity', .9 - i * .12);
    linhas.append(c);
  }
  const ler = () => {
    const z = Number(faixa.value), v = `${Math.round(relativo(z))}%`;
    $('mm').textContent = `${z} mm`; $('forca-campo').textContent = v;
    faixa.setAttribute('aria-valuetext', `${z} milímetros, ${v} do campo na superfície`);
    $('sensor').setAttribute('transform', `translate(300 ${250 - z * 7.2})`);
  };
  faixa.addEventListener('input', ler);
  ler();
}
