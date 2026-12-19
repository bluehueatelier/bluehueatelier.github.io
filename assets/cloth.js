// 風にゆれる7枚の染め布（WebGL。ライブラリなし）。動かせないときは、布なしの背景だけで成り立つ。
(() => {
  const cv = document.getElementById('cloth');
  const gl = cv && cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // 淡い色から深い色へ。染め重ねの順
  const C = ['A0D8EF', '89C3EB', '00A3AF', '2792C3', '4C6CB3', '165E83', '1E50A2']
    .map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const VS = `attribute vec2 a;uniform mat4 P;uniform float T,W,H,F,G,Y,A,B;uniform vec3 E;uniform vec3 O;uniform vec4 R[3];varying vec2 u;varying vec3 n,p;
vec3 at(vec2 q){float v=q.y,d=pow(v,1.25),x=q.x-.5;
 float z=A*d*(.20*sin(q.x*2.6+v*2.4-T*.9+F)+.10*sin(q.x*5.8-v*3.2+T*1.45+F*2.1))+A*(.02+.045*v)*sin(q.x*15.+F*3.+sin(v*3.+T*.5)*.5)+d*G*.32;
 float y=length((q-E.xy)*vec2(W,H));z-=E.z*.34*exp(-y*y*5.)*min(1.,v*4.);z+=d*B*.10;
 for(int i=0;i<3;i++){float t=R[i].z,e=length((q-R[i].xy)*vec2(W,H));
  z+=R[i].w*min(1.,v*4.)*(.15*sin(e*8.-t*8.)*smoothstep(0.,.35,t*1.7-e)*exp(-e*.9-t*1.5)-.42*exp(-e*e*5.)*sin(min(t*5.,3.1416))*exp(-t*.8));}
 vec3 r=vec3(x*W+d*(.06*sin(T*.7+F)+G*.16+B*.34),-v*H+d*d*(abs(G)*.12+B*B*.07),z);
 float c=cos(Y),s=sin(Y);return vec3(c*r.x+s*r.z,r.y,-s*r.x+c*r.z)+O;}
void main(){vec3 o=at(a),x=at(a+vec2(.01,0.)),y=at(a+vec2(0.,.01));n=cross(y-o,x-o);p=o;u=a;gl_Position=P*vec4(o,1.);}`;
  const FS = `precision highp float;uniform vec3 K;uniform float D,M,W,H;uniform vec4 R[3];uniform sampler2D S;varying vec2 u;varying vec3 n,p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 N=normalize(n),L=normalize(vec3(-.55,.6,.75));if(N.z<0.)N=-N;
 float f=dot(N,L),lit=.60+.52*max(f,0.)+.16*pow(1.-abs(N.z),2.);
 float dye=smoothstep(-.1,.75,u.y+.05*sin(u.x*9.+K.r*20.));
 vec3 c=mix(mix(K,vec3(1.),.42),K,dye);
 float x=max(K.r,max(K.g,K.b)),sat=1.-min(K.r,min(K.g,K.b))/x;vec3 deep=pow(K/x,vec3(2.9-2.3*sat))*mix(.74,.56,sat);
 for(int i=0;i<3;i++){float t=R[i].z;vec2 b=(u-R[i].xy)*vec2(W,H);float o=atan(b.y,b.x),
  e=length(b)*(1.+.05*sin(o*2.+R[i].x*20.)+.035*sin(o*5.+R[i].y*30.)+.02*sin(o*11.+R[i].x*50.)),w=.50*(1.-exp(-t*1.6))+.05,k=R[i].w*smoothstep(0.,.15,t)*exp(-max(t-1.4,0.)*.55);
  float a=k*(.80*(1.-smoothstep(w*.25,w,e))+.20*(1.-smoothstep(w*.84,w,e)));c*=mix(vec3(1.),deep,a);}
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
  const U = {}; for (const k of 'PTWHFGYAOKDMSRBE') U[k] = gl.getUniformLocation(pr, k);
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

  let vw = 1, vh = 1, gust = 0, aim = 0, last = 0, on = true, raf = 0, dark = 0;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.75 : 2);
    cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; gl.viewport(0, 0, cv.width, cv.height);
    const a = cv.width / cv.height, n = 1, f = 30, z = 8, k = 1 / Math.tan(.28);  // カメラは z=8
    vh = 2 * z * Math.tan(.28); vw = vh * a;
    gl.uniformMatrix4fv(U.P, false, [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (-z * (f + n) + 2 * f * n) / (n - f), z]);
  };
  // 布ごとのゆれ（ばね）と、落とした染料。now は、さわった場所をさがすための今の形
  const sw = C.map(() => 0), ve = C.map(() => 0), now = []; const fg = C.map(() => [.5, .5, 0, 0]); let drops = [];  // fg：指の場所と、へこみの深さ（今・めざす）
  // 触れた布はすぐに、となりの布は少しおくれて、つられてゆれる（pull にためて、少しずつ渡す）
  const pull = C.map(() => 0), push = (i, f) => { ve[i] += f; for (const [k, g] of [[1, .62], [2, .22]]) for (const j of [i - k, i + k]) if (j >= 0 && j < 7) pull[j] += f * g; };
  const draw = ms => {
    const s = ms / 1000, dt = Math.min(.04, Math.max(0, s - last)); last = s; gust += (aim - gust) * .04; aim *= .985;
    for (let n = 0; n < 2; n++) {
      const a = sw.map((x, i) => -11 * x - 1.5 * ve[i] + 2 * ((i ? sw[i - 1] - x : 0) + (i < 6 ? sw[i + 1] - x : 0)));
      for (let i = 0; i < 7; i++) { ve[i] = Math.max(-7, Math.min(7, ve[i] + a[i] * dt / 2)); sw[i] += ve[i] * dt / 2; }
    }
    for (let i = 0; i < 7; i++) { const m = pull[i] * Math.min(1, dt * 7); pull[i] -= m; ve[i] += m; }
    for (const f of fg) { f[2] += (f[3] - f[2]) * Math.min(1, dt * 9); f[3] *= Math.exp(-dt * 3.5); }
    drops = drops.filter(d => ms - d.t < 9000);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const wide = vw > vh * 1.1, x0 = wide ? vw * .045 : -vw * .40, x1 = wide ? vw * .405 : vw * .33, w = wide ? Math.min(vw * .135, 1.15) : vw * .27;
    gl.uniform1f(U.T, s); gl.uniform1f(U.D, dark); gl.uniform1i(U.S, 0); gl.uniform1f(U.W, w);
    for (let i = 0; i < 7; i++) {
      const q = i / 6, H = vh * (wide ? .66 + .17 * q + (i % 2) * .035 : .40 + .10 * q + (i % 2) * .02);
      gl.uniform3f(U.O, x0 + (x1 - x0) * q, vh * .56, -1.3 + 1.7 * q); gl.uniform1f(U.H, H); gl.uniform1f(U.F, i * 1.37);
      const G = gust + .22 * Math.sin(s * .42 - q * 1.6), Y = wide ? .52 - .30 * q : .42 - .24 * q, A = i === 6 ? .55 : 1;  // しるしの布は、ゆがみを小さく
      now[i] = { O: [x0 + (x1 - x0) * q, vh * .56, -1.3 + 1.7 * q], T: s, W: w, H, F: i * 1.37, G, Y, A, B: sw[i] };
      const my = drops.filter(d => d.i === i).slice(-3), R = new Float32Array(12);
      my.forEach((d, j) => { R.set([d.u, d.v, Math.max(0, ms - d.t) / 1000, 1], j * 4); });
      gl.uniform4fv(U.R, R); gl.uniform1f(U.B, sw[i]); gl.uniform3f(U.E, fg[i][0], fg[i][1], fg[i][2]); gl.uniform1f(U.G, G); gl.uniform1f(U.Y, Y);
      gl.uniform3fv(U.K, C[i]); gl.uniform1f(U.M, i === 6 ? H / w : 0); gl.uniform1f(U.A, A);
      gl.depthRange((6 - i) / 7, (7 - i) / 7);  // 手前の布はいつも手前（ゆれても突きぬけない）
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
  // 画面の点が、どの布のどこに当たるか（手前の布から）。頂点の計算 at() と同じ形
  const hit = (cx, cy) => {
    const b = cv.getBoundingClientRect(), X = ((cx - b.left) / b.width - .5) * vw, Yy = (.5 - (cy - b.top) / b.height) * vh;
    for (let i = 6; i >= 0 && now[i]; i--) {
      const o = now[i], c = Math.cos(o.Y), n = Math.sin(o.Y); let best = .13, at = null;
      for (let a = 0; a <= 12; a++) for (let e = 0; e <= 28; e++) {
        const u = a / 12, v = e / 28, d = Math.pow(v, 1.25);
        const z = o.A * d * (.20 * Math.sin(u * 2.6 + v * 2.4 - o.T * .9 + o.F) + .10 * Math.sin(u * 5.8 - v * 3.2 + o.T * 1.45 + o.F * 2.1)) + d * (o.G * .32 + o.B * .10);
        const x = (u - .5) * o.W + d * (.06 * Math.sin(o.T * .7 + o.F) + o.G * .16 + o.B * .34), y = -v * o.H + d * d * (Math.abs(o.G) * .12 + o.B * o.B * .07);
        const k = 8 / (8 - (-n * x + c * z + o.O[2])), m = Math.hypot((c * x + n * z + o.O[0]) * k - X, (y + o.O[1]) * k - Yy);
        if (m < best) { best = m; at = { i, u, v }; }
      }
      if (at) return at;
    }
    return null;
  };
  const lim = f => Math.max(-1, Math.min(1, f));
  // 指やカーソルが通ると、通った布がゆれる（となりにも少し伝わる）
  let px = null, dn = null;
  addEventListener('pointermove', e => {
    const dx = px === null ? 0 : e.clientX - px; px = e.clientX; if (!on || !dx || still.matches) return;
    const h = hit(e.clientX, e.clientY); if (h) { const f = fg[h.i]; f[0] = h.u; f[1] = h.v; f[3] = 1; push(h.i, lim(dx * .03) * 2.1 * (.45 + h.v)); } else aim = lim(aim + dx * .0012);
  }, { passive: true });
  addEventListener('pointerdown', e => { px = e.clientX; dn = e.isPrimary && !e.button && !(e.target.closest && e.target.closest('a,button,header')) ? [e.clientX, e.clientY] : null; }, { passive: true });
  addEventListener('pointercancel', () => { dn = px = null; });
  // 押すと、そこだけ布の色が濃く染まり、波紋が広がる。布の外なら、そこから風が吹く
  addEventListener('pointerup', e => {
    const d = dn; dn = null; if (e.pointerType !== 'mouse') px = null;
    if (!d || !on || still.matches || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 10) return;
    const b = cv.getBoundingClientRect(); if (e.clientY > b.bottom) return;
    const h = hit(e.clientX, e.clientY);
    if (!h) { aim = lim(aim + (e.clientX < b.left + b.width * .6 ? .9 : -.9)); return; }
    drops.push({ ...h, t: performance.now() }); push(h.i, h.u < .5 ? 3 : -3);
  }, { passive: true });
  let sy = scrollY; addEventListener('scroll', () => { aim = Math.max(-1, Math.min(1, aim + (scrollY - sy) * .0012)); sy = scrollY; }, { passive: true });
  size(); theme(); cv.classList.add('ready');
})();
