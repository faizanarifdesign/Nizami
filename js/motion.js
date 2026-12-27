// Motion for photographs and backgrounds, drawn with Three.js.
// Each photo has a depth map, so it shifts like a real room as you move or scroll.
// One hidden renderer draws every visible picture in turn; each picture shows the result in its own canvas.
import * as THREE from '../vendor/three.module.min.js';

const NOISE = `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.03 + 7.) * .3 + noise(p * 4.1 + 3.) * .15; }`;

const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const PHOTO = `
precision highp float; varying vec2 vUv;
uniform sampler2D tA, tB, dA, dB; uniform vec4 cA, cB; uniform vec2 uMove, uTouch;
uniform float uMix, uTime, uAspect, uRipple, uZoom, uSun;
${NOISE}
vec4 view(sampler2D t, sampler2D d, vec4 c, vec2 uv){
  uv = (uv - .5) * uZoom + .5;
  vec2 base = uv * c.xy + c.zw, p = base;
  for (int i = 0; i < 6; i++) p = base + uMove * (texture2D(d, p).r - .45);
  return texture2D(t, clamp(p, .001, .999));
}
void main(){
  vec2 uv = vUv, sq = vec2(uAspect, 1.);
  // A single soft ring, like a drop landing in water
  vec2 away = (uv - uTouch) * sq; float d = length(away), front = uRipple * 1.9;
  uv -= normalize(away + 1e-5) / sq * sin((d - front) * 34.) * exp(-pow((d - front) / .09, 2.)) * .010 * (1. - uRipple) * step(.001, uRipple);
  vec4 col;
  if (uMix <= 0.) col = view(tA, dA, cA, uv);
  else {
    vec2 q = (uv - vec2(.5, .42)) * sq; float r = length(q) + (fbm(uv * 3.2 + uTime * .1) - .5) * .28, edge = uMix * (length(sq) * .5 + .5) - .16;
    float ring = exp(-pow((r - edge) / .10, 2.)); vec2 bend = normalize(q + 1e-5) / sq * ring * .055;
    col = mix(view(tA, dA, cA, uv - bend), view(tB, dB, cB, uv + bend * .6), 1. - smoothstep(edge - .05, edge + .05, r));
    col.rgb += ring * .05;
  }
  // Leaf-filtered sunlight drifting across the bright surfaces
  float leaf = smoothstep(.34, .74, fbm(vUv * vec2(3.4 * uAspect, 3.4) + vec2(uTime * .05, sin(uTime * .22) * .18)));
  float bright = smoothstep(.45, .85, dot(col.rgb, vec3(.3, .59, .11)));
  col.rgb *= 1. + (leaf - .30) * uSun * bright * vec3(1., .93, .78);
  gl_FragColor = vec4(col.rgb, 1.);
}`;

// Threads of light: each ribbon is a fan of fine lines between a bright edge and a second, drifting curve.
// Where the two curves meet, the ribbon twists and the threads gather.
const SILK = `
precision highp float; varying vec2 vUv; uniform float uTime, uAspect; uniform vec2 uTouch, uSize; uniform vec3 uLow, uHigh, uLine; uniform float uInk; uniform vec4 uCalm[6]; // boxes of text, where the light dims
vec3 ribbon(vec2 p, float edge, float slope, float width, float count, vec3 thread, vec3 core, float power){
  float px = 1. / uSize.y, lean = 1. / sqrt(1. + slope * slope), away = (p.y - edge) * lean;
  float w = abs(width) < .004 ? .004 * (width < 0. ? -1. : 1.) : width, s = (p.y - edge) / w;
  float density = count * px / abs(w) / lean;                       // threads per pixel
  float near = abs(fract(s * count + .5) - .5) / max(density, 1e-4); // pixels to the closest thread
  float lines = mix(1. - smoothstep(.35, 1.25, near), .62, smoothstep(.28, .55, density));
  float inside = smoothstep(-.004, .004, s) * (1. - smoothstep(.55, 1., s));
  float fan = lines * inside * mix(.20, .85, pow(clamp(1. - s, 0., 1.), 1.9)) * mix(1., 1.5, smoothstep(.1, .5, density));
  float glow = exp(-abs(away) * 62.) * .42 + exp(-abs(away) * 15.) * .13, spark = exp(-abs(away) * uSize.y * .75);
  return (thread * (fan + glow) + core * (spark * .75 + exp(-abs(away) * 150.) * .35)) * power;
}
void main(){
  vec2 p = vUv; float t = uTime * .16, x = p.x * clamp(uAspect / 2., .42, 1.15); vec2 m = (uTouch - .5) * .10;
  float d = length((p - vec2(.50 + m.x + .05 * sin(t * .7), .74 + m.y)) * vec2(clamp(uAspect * .62, .85, 1.24), 1.05));
  vec3 col = mix(uHigh, uLow, smoothstep(0., .82, d)); col = mix(col, uLow * .55, smoothstep(.55, 1.15, d));
  vec3 mint = vec3(.16, .60, .44), pale = vec3(.80, .98, .88), gold = vec3(1., .55, .14), cream = vec3(1., .80, .46), light = vec3(0.);
  float a, b, k;
  // marigold, falling from the top left
  a = 1.02 - .46 * x + .070 * sin(x * 6.2 + t * 1.3) + .030 * sin(x * 11. - t) + m.y; b = -.46 + .434 * cos(x * 6.2 + t * 1.3) + .33 * cos(x * 11. - t);
  k = smoothstep(-.05, .22, p.x) * mix(.8, 1.15, smoothstep(.2, .8, p.x)); light += ribbon(p, a, b, .20 * sin(x * 3.6 + t * .9 + .5) - .03, 44., gold, cream, k * .74) * uInk;
  // bright mint, rising to the right
  a = -.14 + .92 * x * x + .22 * x + .085 * sin(x * 5.1 - t * 1.1 + 1.) - m.y; b = 1.84 * x + .22 + .4335 * cos(x * 5.1 - t * 1.1 + 1.);
  light += ribbon(p, a, b, .30 * sin(x * 2.9 - t * .7 + .4) + .05, 58., mint, pale, .85 * smoothstep(-.1, .35, p.x)) * uInk;
  // marigold, along the foot
  a = .10 + .16 * x + .060 * sin(x * 4.3 + t + 3.2) + .025 * sin(x * 9.4 - t * 1.2); b = .16 + .258 * cos(x * 4.3 + t + 3.2) + .235 * cos(x * 9.4 - t * 1.2);
  light += ribbon(p, a, b, .15 * sin(x * 3.9 - t * .8 + 2.4), 34., gold, cream, .66 * smoothstep(0., .4, p.x)) * uInk;
  float calm = 1.;
  for (int i = 0; i < 6; i++) { vec2 q = max(abs(p - uCalm[i].xy) - uCalm[i].zw, 0.) * uSize; calm = min(calm, mix(.13, 1., smoothstep(0., uSize.y * .13, length(q)))); }
  light *= calm; col *= mix(.86, 1., calm);
  col = 1. - (1. - col) * (1. - clamp(light, 0., 1.)); // screen blend keeps marigold warm over green
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 170.; // no colour banding
  gl_FragColor = vec4(col, 1.);
}`;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const loader = new THREE.TextureLoader(); loader.setCrossOrigin(undefined);
const kept = new Map();
function texture(url) {
  if (!kept.has(url)) kept.set(url, loader.loadAsync(url).then(t => { t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; }));
  return kept.get(url);
}

export function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.setPixelRatio(1); renderer.setScissorTest(true);
  const source = renderer.domElement, scene = new THREE.Scene(), camera = new THREE.Camera();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  let W = 0, H = 0, lost = false;
  source.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; layers.forEach(l => l.canvas.classList.remove('on')); });

  const layers = [], mouse = { x: 0, y: 0 }, soft = { x: 0, y: 0 };
  const inView = new IntersectionObserver(es => { es.forEach(e => { const l = layers.find(x => x.box === e.target); if (l) l.seen = e.isIntersecting; }); wake(); });

  function layer(box, fragment, uniforms, update) {
    const canvas = document.createElement('canvas'); canvas.className = 'motion'; canvas.setAttribute('aria-hidden', 'true');
    const l = { box, canvas, ctx: canvas.getContext('2d'), seen: false, ready: false, update,
      material: new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false }) };
    layers.push(l); inView.observe(box); return l;
  }

  /* Photographs */
  function photo(box) {
    const imgs = [...box.querySelectorAll('img')], small = matchMedia('(max-width:820px)').matches;
    const u = { tA: { value: null }, tB: { value: null }, dA: { value: null }, dB: { value: null }, cA: { value: new THREE.Vector4() }, cB: { value: new THREE.Vector4() },
      uMove: { value: new THREE.Vector2() }, uTouch: { value: new THREE.Vector2(.5, .5) }, uMix: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 }, uRipple: { value: 0 }, uZoom: { value: 1 }, uSun: { value: +box.dataset.sun || .07 } };
    const depth = +box.dataset.depth || .035;
    let now = 0, next = -1, began = 0, rippled = -9, entered = 0;
    const slide = i => Promise.all([texture(small ? imgs[i].src.replace('.jpg', '-small.jpg') : imgs[i].src), texture(imgs[i].src.replace('.jpg', '-depth.jpg'))]);
    const cover = (v, t, w, h, img) => {
      const r = (t.image.width / t.image.height) / (w / h), [px, py] = getComputedStyle(img).objectPosition.split(' ').map(x => parseFloat(x) / 100);
      const sx = r > 1 ? 1 / r : 1, sy = r > 1 ? 1 : r; v.set(sx, sy, (1 - sx) * px, (1 - sy) * (1 - py));
    };
    let a, b;
    const l = layer(box, PHOTO, u, (time, w, h) => {
      entered ||= time;
      if (next >= 0) { u.uMix.value = ease((time - began) / 1.5); if (time - began > 1.5) { a = b; now = next; next = -1; u.uMix.value = 0; if (want !== now) go(want); } }
      [u.tA.value, u.dA.value] = a; cover(u.cA.value, a[0], w, h, imgs[now]);
      const other = next >= 0 ? b : a; [u.tB.value, u.dB.value] = other; cover(u.cB.value, other[0], w, h, imgs[next >= 0 ? next : now]);
      const r = box.getBoundingClientRect(), travel = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
      u.uMove.value.set((-soft.x + Math.sin(time * .35) * .35) * depth, (soft.y * .6 - travel * .9 + Math.sin(time * .27) * .2) * depth);
      const settle = clamp((time - entered) / 1.8); u.uZoom.value = .94 - (1 - settle) ** 3 * .10;
      u.uTime.value = time; u.uAspect.value = w / h; u.uRipple.value = clamp((time - rippled) / 1.6) % 1;
    });
    let want = 0;
    async function go(i) { want = i; if (i === now || next >= 0) return; try { b = await slide(i); } catch { return; } if (want !== i || next >= 0) return; next = i; began = clock; wake(); }
    slide(0).then(x => { a = x; l.ready = true; wake(); }).catch(() => {});
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; const r = box.getBoundingClientRect(); u.uTouch.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); rippled = clock; });
    if (imgs.length > 1) addEventListener('nizami:step', e => go(e.detail));
    return l;
  }

  /* Threads of light behind the booking form and footer */
  function silk(box) {
    const c = x => new THREE.Vector3(...x.match(/\w\w/g).map(v => parseInt(v, 16) / 255)), [low, high] = box.dataset.silk.split(',');
    const u = { uTime: { value: 0 }, uAspect: { value: 1 }, uTouch: { value: new THREE.Vector2(.5, .5) }, uLow: { value: c(low) }, uHigh: { value: c(high) }, uLine: { value: c('e9a13a') }, uInk: { value: +box.dataset.ink || 1 }, uSize: { value: new THREE.Vector2(1, 1) }, uCalm: { value: Array.from({ length: 6 }, () => new THREE.Vector4(-9, -9, 0, 0)) } };
    const words = [...box.parentElement.querySelectorAll('[data-calm]')].slice(0, 6);
    layer(box, SILK, u, (time, w, h) => { u.uTime.value = time; u.uAspect.value = w / h; u.uSize.value.set(w, h);
      const o = box.getBoundingClientRect(); words.forEach((el, i) => { const b = el.getBoundingClientRect(); u.uCalm.value[i].set((b.left + b.width / 2 - o.left) / o.width, 1 - (b.top + b.height / 2 - o.top) / o.height, b.width / 2 / o.width, b.height / 2 / o.height); });
      u.uTouch.value.set(.5 + soft.x * .5, .5 - soft.y * .5); }).ready = true;
  }

  document.querySelectorAll('[data-photo]').forEach(photo);
  document.querySelectorAll('[data-silk]').forEach(silk);

  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  document.addEventListener('visibilitychange', () => wake()); addEventListener('resize', () => wake());

  let clock = 0, last = 0, raf = 0;
  function frame(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000); last = t; clock += dt;
    soft.x += (mouse.x - soft.x) * Math.min(1, dt * 3.5); soft.y += (mouse.y - soft.y) * Math.min(1, dt * 3.5);
    let any = false;
    for (const l of layers) {
      if (!l.seen || lost) continue; any = true; if (!l.ready) continue;
      const cw = l.box.clientWidth, ch = l.box.clientHeight; if (!cw || !ch) continue;
      const dpr = Math.min(devicePixelRatio, l.box.dataset.silk ? 1.5 : 1.75, 2000 / cw), w = Math.round(cw * dpr), h = Math.round(ch * dpr);
      if (w > W || h > H) { W = Math.max(W, w); H = Math.max(H, h); renderer.setSize(W, H, false); }
      if (l.canvas.width !== w || l.canvas.height !== h) { l.canvas.width = w; l.canvas.height = h; }
      l.update(clock, w, h); quad.material = l.material;
      renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.render(scene, camera);
      l.ctx.drawImage(source, 0, H - h, w, h, 0, 0, w, h);
      if (!l.canvas.isConnected) { l.box.append(l.canvas); requestAnimationFrame(() => l.canvas.classList.add('on')); }
    }
    if (any && !document.hidden) wake();
  }
  function wake() { if (!raf && !lost) raf = requestAnimationFrame(frame); }
  wake();
}
