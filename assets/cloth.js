// 風にゆれる7枚の染め布（WebGL。ライブラリなし）。動かせないときは、布なしの背景だけで成り立つ。
(() => {
  const cv = document.getElementById('cloth');
  const gl = cv && cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // 淡い色から深い色へ。染め重ねの順
  const C = ['A0D8EF', '89C3EB', '00A3AF', '2792C3', '4C6CB3', '165E83', '1E50A2']
    .map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const VS = `attribute vec2 a;uniform mat4 P;uniform float T,W,H,F,G,Y,A;uniform vec3 O;varying vec2 u;varying vec3 n,p;
vec3 at(vec2 q){float v=q.y,d=pow(v,1.25),x=q.x-.5;
 float z=A*d*(.20*sin(q.x*2.6+v*2.4-T*.9+F)+.10*sin(q.x*5.8-v*3.2+T*1.45+F*2.1))+A*(.02+.045*v)*sin(q.x*15.+F*3.+sin(v*3.+T*.5)*.5)+d*G*.32;
 vec3 r=vec3(x*W+d*(.06*sin(T*.7+F)+G*.16),-v*H+d*d*abs(G)*.12,z);
 float c=cos(Y),s=sin(Y);return vec3(c*r.x+s*r.z,r.y,-s*r.x+c*r.z)+O;}
void main(){vec3 o=at(a),x=at(a+vec2(.01,0.)),y=at(a+vec2(0.,.01));n=cross(y-o,x-o);p=o;u=a;gl_Position=P*vec4(o,1.);}`;
  const FS = `precision highp float;uniform vec3 K;uniform float D,M;uniform sampler2D S;varying vec2 u;varying vec3 n,p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 N=normalize(n),L=normalize(vec3(-.55,.6,.75));if(N.z<0.)N=-N;
 float f=dot(N,L),lit=.60+.52*max(f,0.)+.16*pow(1.-abs(N.z),2.);
 float dye=smoothstep(-.1,.75,u.y+.05*sin(u.x*9.+K.r*20.));
 vec3 c=mix(mix(K,vec3(1.),.42),K,dye);
 vec2 m=(u-vec2(.5,.62))*vec2(1.,max(M,1.))/.72+.5,i=step(vec2(0.),m)*step(m,vec2(1.));c=mix(c,vec3(.97,.985,1.),texture2D(S,m).a*.96*i.x*i.y*step(.5,M));
 float g=h(floor(u*vec2(230.,230.*3.2)))-.5;c*=lit+g*.075;
 c+=vec3(1.,.97,.9)*pow(max(f,0.),14.)*.10;
 c=mix(c,c*vec3(.60,.66,.76),D);
 float e=smoothstep(0.,.012,u.x)*smoothstep(0.,.012,1.-u.x);c*=.88+.12*e;
 gl_FragColor=vec4(c,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const U = {}; for (const k of 'PTWHFGYAOKDMS') U[k] = gl.getUniformLocation(pr, k);
  // 布の網目
  const NX = 30, NY = 48, v = [], ix = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(i / NX, j / NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = j * (NX + 1) + i; ix.push(q, q + 1, q + NX + 1, q + 1, q + NX + 2, q + NX + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
  const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  // いちばん手前の布に、しるしを白く染め抜く
  const t = document.createElement('canvas'); t.width = t.height = 512; const x = t.getContext('2d'); x.scale(.512, .512);
  x.beginPath(); x.arc(500, 500, 484, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 84; x.lineCap = 'round';
  for (const d of ['M222 905C300 728 400 510 474 305', 'M270 797C345 640 600 385 862 385C920 385 965 392 1030 408', 'M222 905L170 1023']) x.stroke(new Path2D(d));
  x.beginPath(); x.arc(511, 168, 46, 0, 7); x.fill();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let vw = 1, vh = 1, gust = 0, aim = 0, on = true, raf = 0, dark = 0;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.75 : 2);
    cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; gl.viewport(0, 0, cv.width, cv.height);
    const a = cv.width / cv.height, n = 1, f = 30, z = 8, k = 1 / Math.tan(.28);  // カメラは z=8
    vh = 2 * z * Math.tan(.28); vw = vh * a;
    gl.uniformMatrix4fv(U.P, false, [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (-z * (f + n) + 2 * f * n) / (n - f), z]);
  };
  const draw = ms => {
    const s = ms / 1000; gust += (aim - gust) * .04; aim *= .985;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const wide = vw > vh * 1.1, x0 = wide ? vw * .045 : -vw * .40, x1 = wide ? vw * .405 : vw * .33, w = wide ? Math.min(vw * .135, 1.15) : vw * .27;
    gl.uniform1f(U.T, s); gl.uniform1f(U.D, dark); gl.uniform1i(U.S, 0); gl.uniform1f(U.W, w);
    for (let i = 0; i < 7; i++) {
      const q = i / 6, H = vh * (wide ? .66 + .17 * q + (i % 2) * .035 : .40 + .10 * q + (i % 2) * .02);
      gl.uniform3f(U.O, x0 + (x1 - x0) * q, vh * .56, -1.3 + 1.7 * q); gl.uniform1f(U.H, H); gl.uniform1f(U.F, i * 1.37);
      gl.uniform1f(U.G, gust + .22 * Math.sin(s * .42 - q * 1.6)); gl.uniform1f(U.Y, wide ? .52 - .30 * q : .42 - .24 * q);
      gl.uniform3fv(U.K, C[i]); gl.uniform1f(U.M, i === 6 ? H / w : 0); gl.uniform1f(U.A, i === 6 ? .55 : 1);  // しるしの布は、ゆがみを小さく
      gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
    }
  };
  const loop = ms => { raf = 0; draw(ms); if (on && !still.matches && !document.hidden) raf = requestAnimationFrame(loop); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(still.matches ? () => { raf = 0; draw(2600); } : loop); };
  const theme = () => { dark = document.documentElement.dataset.theme === 'dark' ? 1 : 0; kick(); };
  // 画面の外に出たら止める（電池のため）
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) kick(); }).observe(cv);
  new ResizeObserver(() => { size(); kick(); }).observe(cv);
  new MutationObserver(theme).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', kick); still.addEventListener('change', kick);
  // 指やマウスが通ると、風が起きる
  let px = null; addEventListener('pointermove', e => { if (px !== null) aim = Math.max(-1, Math.min(1, aim + (e.clientX - px) * .0035)); px = e.clientX; }, { passive: true });
  let sy = scrollY; addEventListener('scroll', () => { aim = Math.max(-1, Math.min(1, aim + (scrollY - sy) * .0012)); sy = scrollY; }, { passive: true });
  size(); theme(); cv.classList.add('ready');
})();
