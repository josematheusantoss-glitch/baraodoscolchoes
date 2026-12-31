/* Mensagem do WhatsApp */
const $ = id => document.getElementById(id);
const form = $('form'), previa = $('previa'), tamanhos = $('tamanhos');
function mensagem() {
  const d = new FormData(form), item = d.get('item'), tam = d.get('tam');
  const semTamanho = item === 'travesseiros';
  tamanhos.hidden = semTamanho;
  const parte = semTamanho ? '' : tam ? `, tamanho ${tam}` : ' (ainda não sei o tamanho)';
  return `Olá! Vim pelo site e procuro ${item}${parte}. ${d.get('ver')} Qual é o preço?`;
}
const atualizar = () => { previa.textContent = mensagem(); };
form.addEventListener('change', atualizar);
form.addEventListener('submit', e => {
  e.preventDefault();
  window.open($('zap-link').href + '?text=' + encodeURIComponent(mensagem()), '_blank', 'noopener');
});
document.querySelectorAll('[data-item]').forEach(a => a.addEventListener('click', () => {
  form.elements.namedItem('item').value = a.dataset.item;
  atualizar();
}));
atualizar();

/* Controle da massagem */
const liga = $('liga'), forca = $('forca');
let ligado = false;
const treme = ms => { if (navigator.vibrate) navigator.vibrate(ms); };
liga.addEventListener('click', () => {
  ligado = !ligado;
  liga.setAttribute('aria-pressed', ligado);
  liga.querySelector('span').textContent = ligado ? 'Desligar massagem' : 'Ligar massagem';
  if (ligado) treme(250);
  desenhar();
});
forca.addEventListener('input', () => {
  $('nivel').textContent = forca.value;
  if (ligado) treme(forca.value * 30);
  desenhar();
});

/* Tecido matelassê em WebGL. Sem WebGL, a abertura fica em preto liso. */
const tela = $('colchao'), gl = tela.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let desenhar = () => {};
if (gl) {
  const frag = `
precision highp float;
uniform vec2 r; uniform float t, f;
vec2 malha(vec2 p){ return vec2(p.x + p.y, p.x - p.y) * 1.55; }
float altura(vec2 p){
  vec2 q = abs(sin(3.14159 * malha(p)));
  float h = pow(q.x * q.y, .42) * .2;
  float a = length(p - vec2(-1.1, 2.6)), b = length(p - vec2(1.4, 3.6)), c = length(p - vec2(.5, 1.7));
  h += f * .034 * (sin(a * 15. - t * 17.) * exp(-a * .5) + sin(b * 17. - t * 20.) * exp(-b * .5) + sin(c * 19. - t * 23.) * exp(-c * .7));
  return h;
}
void main(){
  vec2 s = (gl_FragCoord.xy - .5 * r) / min(r.y, r.x * 1.25);
  float z = 1. / (1.02 - s.y * .72);
  vec2 p = vec2(s.x * z * 2.1, z * 2.1 + .35);
  float e = .006 * z;
  float h = altura(p);
  vec3 n = normalize(vec3(h - altura(p + vec2(e, 0.)), h - altura(p + vec2(0., e)), e * 1.5));
  vec3 l = normalize(vec3(.75 + .15 * sin(t * .22), .5, .55));
  vec3 l2 = normalize(vec3(-.8, .7, .3));
  float d = max(dot(n, l), 0.), k = pow(max(dot(n, normalize(l + vec3(0., -.55, .8))), 0.), 26.);
  float k2 = pow(max(dot(n, normalize(l2 + vec3(0., -.55, .8))), 0.), 18.);
  vec3 ouro = vec3(.95, .67, .16);
  vec3 cor = vec3(.05, .05, .056) + ouro * d * .15 + vec3(1., .84, .5) * k * .62 + vec3(.5, .55, .68) * k2 * .16;
  vec2 m = malha(p), g = abs(fract(m + .5) - .5);
  float larg = .013 * z;
  float ponto = smoothstep(larg, larg * .3, g.x) * step(.35, fract(m.y * 9.)) + smoothstep(larg, larg * .3, g.y) * step(.35, fract(m.x * 9.));
  cor = mix(cor, ouro * .8, clamp(ponto, 0., 1.) * .75);
  cor *= smoothstep(5.8, 2.2, z * 1.6);
  float u = gl_FragCoord.x / r.x, v = gl_FragCoord.y / r.y;
  cor *= mix(1., mix(.3, 1., smoothstep(.12, .75, max(u, v * .95))), .85);
  cor *= mix(1., .22, smoothstep(.8, .97, v));
  gl_FragColor = vec4(cor, 1.);
}`;
  const prog = gl.createProgram();
  const add = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); };
  add(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }');
  add(gl.FRAGMENT_SHADER, frag);
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); gl.useProgram(prog);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, 'r'), uT = gl.getUniformLocation(prog, 't'), uF = gl.getUniformLocation(prog, 'f');
  let atual = 0, visivel = true, quadro = 0, tempo = 0, ultimo = 0;
  const pinta = agora => {
    quadro = 0;
    const dt = Math.min((agora - ultimo) / 1000, .05); ultimo = agora;
    const alvo = ligado ? forca.value / 5 : 0;
    if (calmo.matches) atual = alvo; else { atual += (alvo - atual) * Math.min(dt * 5, 1); tempo += dt; }
    gl.viewport(0, 0, tela.width, tela.height);
    gl.uniform2f(uR, tela.width, tela.height); gl.uniform1f(uT, tempo); gl.uniform1f(uF, atual);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (visivel && !calmo.matches) desenhar();
  };
  desenhar = () => { if (!quadro) quadro = requestAnimationFrame(pinta); };
  new ResizeObserver(() => {
    const e = Math.min(devicePixelRatio || 1, 1.5);
    tela.width = Math.round(tela.clientWidth * e); tela.height = Math.round(tela.clientHeight * e);
    desenhar();
  }).observe(tela);
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; if (visivel) desenhar(); }).observe(tela);
}
