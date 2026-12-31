/* Simulação visual da vibromassagem. Desligada por padrão e parada fora da tela.
   Não faz o aparelho vibrar. Com movimento reduzido, mostra uma imagem estática. */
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

export function iniciarMassagem() {
  const $ = id => document.getElementById(id);
  const tela = $('tecido'), liga = $('liga'), nivel = $('nivel');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let ligado = false, visivel = true, quadro = 0, tempo = 0, ultimo = 0, forca = 0;
  const gl = tela.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) { tela.classList.add('sem-webgl'); }

  let pintar = () => {};
  if (gl) {
    const prog = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(prog, n), uR = u('r'), uT = u('t'), uF = u('f');
    pintar = agora => {
      quadro = 0;
      const dt = Math.min((agora - ultimo) / 1000, .05), alvo = ligado ? nivel.value / 5 : 0;
      ultimo = agora;
      if (calmo.matches) forca = alvo; else { forca += (alvo - forca) * Math.min(dt * 5, 1); tempo += dt; }
      gl.viewport(0, 0, tela.width, tela.height);
      gl.uniform2f(uR, tela.width, tela.height); gl.uniform1f(uT, tempo); gl.uniform1f(uF, forca);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visivel && !calmo.matches && (ligado || forca > .01)) pedir();
    };
  }
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(pintar); };
  liga.addEventListener('click', () => {
    ligado = !ligado;
    liga.setAttribute('aria-pressed', ligado);
    liga.textContent = ligado ? 'Desligar simulação' : 'Ligar simulação';
    pedir();
  });
  nivel.addEventListener('input', () => { $('nivel-texto').textContent = nivel.value; pedir(); });
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; if (visivel) pedir(); }).observe(tela);
  pedir();
}
