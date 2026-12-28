/* The living painting behind the whole page: slow wet paint (WebGL) that changes colour from scene to scene,
   and chips of paint drifting in front of it. Falls back to a plain gradient when WebGL is missing. */
const SKY = (() => {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r,m;uniform float t,s;uniform vec3 a,b,c;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float f(vec2 p){float q=0.,w=.5;for(int i=0;i<4;i++){q+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return q;}
void main(){
  vec2 z=gl_FragCoord.xy/r,u=gl_FragCoord.xy/r.y;u.y-=s;u+=m*.04;
  vec2 w=vec2(f(u*1.25+t*.035),f(u*1.25+7.-t*.028));
  float g=f(u*1.05+w*2.),an=w.x*7.;vec2 d=vec2(cos(an),sin(an));
  float k=n(vec2(dot(u,d)*2.6,dot(u,vec2(-d.y,d.x))*34.)+w*5.)-.5;
  vec3 q=mix(a,b,smoothstep(.3,.74,g+k*.13));
  q=mix(q,c,smoothstep(.56,.86,g+k*.2)*.62);
  float v=length((z-vec2(.5))*vec2(1.05,1.15));
  q*=1.-.62*smoothstep(.28,.86,v);
  gl_FragColor=vec4(q+(h(gl_FragCoord.xy+t)-.5)*.012,1.);
}`;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  let cv, gl, U = {}, W = 1, H = 1, scale = .5, slow = 0, frames = 0, chips = [], front, g;

  function open() {
    cv = document.getElementById('sky'); front = document.getElementById('chips'); g = front.getContext('2d');
    gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      const P = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(P, o); }
      gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) gl = null; else {
        gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        for (const k of ['r', 'm', 't', 's', 'a', 'b', 'c']) U[k] = gl.getUniformLocation(P, k);
      }
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; });
    }
    const r = MF.rng(9); chips = Array.from({ length: 44 }, () => ({ x: r(), y: r(), z: .25 + r() * r() * 1.5, a: r() * 6.3, w: (r() - .5) * 1.4, q: r() * 6.3, k: r(), P: Array.from({ length: 5 }, (_, i) => { const t = i / 5 * 6.283 + r() * .7, d = .45 + r() * .75; return [Math.cos(t) * d * 1.5, Math.sin(t) * d]; }) }));
    size();
  }
  function size() { W = innerWidth; H = innerHeight; if (cv) { const k = Math.min(scale, 900 / Math.max(W, H)); cv.width = Math.max(2, W * k); cv.height = Math.max(2, H * k); front.width = W; front.height = H; if (gl) gl.viewport(0, 0, cv.width, cv.height); } }

  /* tones: three colours [deep, body, light]; way: how far down the page; push: how fast the page is moving */
  function draw(time, dt, tones, way, push, mx, my, calm) {
    const [a, b, c] = tones;
    if (gl) { gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.m, mx, -my); gl.uniform1f(U.t, calm ? 40 : 40 + time); gl.uniform1f(U.s, way * .16); gl.uniform3fv(U.a, a); gl.uniform3fv(U.b, b); gl.uniform3fv(U.c, c); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else { const s = v => `rgb(${v.map(x => x * 255 | 0)})`; cv.style.background = `radial-gradient(circle at 60% 45%, ${s(b)}, ${s(a)} 75%)`; }
    // a weak graphics card gets a coarser painting, not a slower page
    if (dt < .5) { slow += dt; if (++frames === 40) { if (slow / 40 > .024 && scale > .14) { scale *= .62; size(); } frames = slow = 0; } }
    g.clearRect(0, 0, W, H); if (calm) return;
    const light = c.map(x => Math.min(1, x * 1.25 + .1) * 255 | 0), rush = Math.min(5, Math.abs(push) * 34);
    for (const p of chips) {
      p.y -= dt * (.012 + .018 * p.z) + push * p.z * .55; p.x += dt * .012 * Math.sin(time * .5 + p.q) * p.z; p.a += dt * p.w; if (p.y < -.06) p.y += 1.12; if (p.y > 1.06) p.y -= 1.12;
      const s = p.z * 4.6, flip = Math.cos(time * 1.1 * p.w + p.q), x = p.x * W + mx * 26 * p.z, y = p.y * H + my * 18 * p.z, C = Math.cos(p.a), S = Math.sin(p.a);
      g.fillStyle = p.k > .8 ? '#F8F8F5' : p.k > .62 ? '#E3A900' : `rgb(${light})`; g.globalAlpha = Math.min(.85, .22 + p.z * .36); g.beginPath();
      for (const [u, v] of p.P) { const q = v * flip; g.lineTo(x + (u * C - q * S) * s, y + (u * S + q * C) * s * (1 + rush * .8)); } g.fill();
    }
    g.globalAlpha = 1;
  }
  return { open, size, draw, rgb };
})();
