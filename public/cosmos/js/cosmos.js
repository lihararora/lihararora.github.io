import { atlasLayout, tilt } from './atlas.js';
// The WebGL universe: stars, threads, nebulae, camera flights, path and journey trails.
// One draw call for all stars, one for all threads, so it scales to thousands of nodes.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SEG = 8;              // segments per curved thread
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const ERA_TINTS = ['#C9B8FF', '#F6E3A1', '#F2B06B', '#5FC7B4', '#7FA6F0', '#E79BC4'];

export class Cosmos {
  constructor(container, graph, { mobile }) {
    this.graph = graph;
    this.mobile = mobile;
    this.N = graph.N;
    this.container = container;
    this.listeners = {};
    this.time = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.75 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x03020a, 1);
    container.appendChild(renderer.domElement);
    this.renderer = renderer;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 1, 40000);
    this.camera.position.set(0, 420, 1500);

    const controls = new OrbitControls(this.camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = mobile ? 0.55 : 0.45;
    controls.zoomSpeed = 0.9;
    controls.panSpeed = 0.7;
    controls.screenSpacePanning = true;
    controls.minDistance = 18;
    controls.maxDistance = 3200;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.22;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    this.controls = controls;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.reducedMotion) controls.autoRotate = false;
    this.lastInteraction = performance.now();
    controls.addEventListener('start', () => { this.userActive = true; this.cancelFlight(); this.setIdle(false); });
    controls.addEventListener('end', () => { this.userActive = false; this.lastInteraction = performance.now(); });

    // state arrays
    this.layoutKey = 'galaxy';
    this.pos = new Float32Array(this.N * 3);
    this.from = new Float32Array(this.N * 3);
    this.to = new Float32Array(this.N * 3);
    this.vis = new Float32Array(this.N).fill(0);        // animated visibility
    this.visTarget = new Float32Array(this.N).fill(1);  // filters
    this.dimTarget = new Float32Array(this.N).fill(1);  // focus dimming
    this.dim = new Float32Array(this.N).fill(1);
    this.hi = new Float32Array(this.N);                 // highlight pulse 0..1
    this.hiTarget = new Float32Array(this.N);
    this.edgeHi = new Float32Array(graph.edges.length);
    this.morph = null;

    this.galaxies = graph.data.layouts.find(l=>l.key==='galaxy');
    this.lastAtlasAspect=this.camera.aspect;
    this.atlas = atlasLayout(this.galaxies,graph.nodes,this.camera.aspect);
    this.buildSky();
    this.buildDust();
    this.applyLayoutImmediate('galaxy');
    this.buildStars();
    this.buildEdges();
    this.buildNebulae();
    this.buildSelectionRing();
    this.trailGroup = new THREE.Group();
    this.scene.add(this.trailGroup);
    this.trails = [];

    this.clock = new THREE.Clock();
    window.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    renderer.setAnimationLoop(this.loop);
  }

  // Stop drawing while a full-screen view covers the sky (saves battery), and resume without a time jump.
  setPaused(on) {
    if (on === !!this.paused) return;
    this.paused = on;
    this.renderer.setAnimationLoop(on ? null : this.loop);
    if (!on) this.clock.getDelta();
  }

  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach((f) => f(...a)); }

  // ------------------------------------------------------------------ sky
  buildSky() {
    // Paint a subtle nebula sky once into an equirectangular texture (GPU, one pass), then show it on a
    // huge sphere through a raw shader so colours appear exactly as authored, with no gamma lift.
    const W = this.mobile ? 2048 : 4096, H = W / 2;
    const rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const paint = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        float hash(vec3 p){ p = fract(p*0.3183099 + .1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float fbm(vec3 p){ float v=0.0, a=0.5; for(int i=0;i<6;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
        void main(){
          float lon = (vUv.x - 0.5) * 6.2831853, lat = (vUv.y - 0.5) * 3.14159265;
          vec3 d = vec3(cos(lat)*cos(lon), sin(lat), cos(lat)*sin(lon));
          float b = (d.y+.72)*5.0 - 0.85*sin(d.x*3.4);
          float band = exp(-b*b);
          float n = fbm(d*2.6 + vec3(3.1, 0.7, 1.9));
          float m = fbm(d*5.5 + vec3(n*1.5));
          float neb = smoothstep(0.45, 0.95, n*0.75 + m*0.45);
          float clouds=fbm(d*19.0 + vec3(3.0*m,2.4*n,n*2.0));
          float filament=fbm(d*64.0+vec3(5.5*clouds));
          float haze=clamp(0.27 + 1.5*neb + (clouds-.51)*1.6 + (filament-.5)*.65,0.,1.4);
          vec3 col = vec3(.008,.021,.056);
          col += vec3(.068,.16,.26)*haze*(.15+.74*band);
          col += vec3(.18,.054,.117)*smoothstep(.39,.88,n)*haze;
          col += vec3(.20,.115,.044)*pow(haze,2.5)*band*.38;
          float s=hash(floor(d*886.0));
          col += vec3(.91,.89,1.)*step(.988,s)*(.12+.24*band)*hash(floor(d*886.0)+.24);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), paint);
    const sc = new THREE.Scene(); sc.add(quad);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.renderer.setRenderTarget(rt);
    this.renderer.render(sc, cam);
    this.renderer.setRenderTarget(null);
    paint.dispose(); quad.geometry.dispose();
    rt.texture.wrapS = THREE.RepeatWrapping;
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false,
      uniforms: { uSky: { value: rt.texture } },
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: `uniform sampler2D uSky; varying vec3 vDir;
        void main(){ vec3 d = normalize(vDir); vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
          gl_FragColor = vec4(texture2D(uSky, uv).rgb, 1.0); }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(30000, 64, 32), skyMat);
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    this.scene.add(this.sky);
  }

  buildDust() {
    const count = this.mobile ? 4500 : 9600;
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3), s = new Float32Array(count), ph = new Float32Array(count);
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      const rad = 1800 + r() * 6000, th = r() * Math.PI * 2, u = r() * 2 - 1;
      const k = Math.sqrt(1 - u * u);
      p[i * 3] = rad * k * Math.cos(th); p[i * 3 + 1] = rad * u * 0.7; p[i * 3 + 2] = rad * k * Math.sin(th);
      s[i] = 0.6 + Math.pow(r(), 4) * 3.5; ph[i] = r() * 6.28;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(s, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
    this.dustMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: this.renderer.getPixelRatio() } },
      vertexShader: `attribute float aSize; attribute float aPhase; uniform float uTime; uniform float uPR; varying float vA;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
          gl_PointSize = aSize*uPR; vA = 0.45 + 0.35*sin(uTime*0.6 + aPhase); }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5)*2.0; float a = exp(-d*d*5.0)*vA; gl_FragColor = vec4(vec3(0.82,0.80,1.0)*a, a); }`,
    });
    this.dust = new THREE.Points(g, this.dustMat);
    this.dust.frustumCulled = false;
    this.scene.add(this.dust);
  }

  // ------------------------------------------------------------------ layout
  layoutData(key) { return key==="galaxy" ? this.atlas : this.graph.data.layouts.find((l) => l.key === key); }

  applyLayoutImmediate(key) {
    const L = this.layoutData(key);
    this.layoutKey = key;
    for (let i = 0; i < this.N * 3; i++) this.pos[i] = L.positions[i];
  }

  setLayout(key) {
    if (key === this.layoutKey && !this.morph) return;
    const L = this.layoutData(key);
    this.from.set(this.pos);
    for (let i = 0; i < this.N * 3; i++) this.to[i] = L.positions[i];
    this.morph = { t0: performance.now(), dur: this.reducedMotion ? 1 : 1400 };
    this.layoutKey = key;
    this.fadeNebulae(key);
    this.emit('layout', key);
  }

  stepMorph(now) {
    if (!this.morph) return false;
    const t = clamp01((now - this.morph.t0) / this.morph.dur);
    const N = this.N;
    for (let i = 0; i < N; i++) {
      // stagger by index so the cosmos flows rather than snapping
      const local = easeInOut(clamp01(t * 1.25 - (i % 97) / 97 * 0.25));
      for (let k = 0; k < 3; k++) this.pos[i * 3 + k] = this.from[i * 3 + k] + (this.to[i * 3 + k] - this.from[i * 3 + k]) * local;
    }
    if (t >= 1) this.morph = null;
    return true;
  }

  // ------------------------------------------------------------------ stars
  buildStars() {
    const N = this.N, g = new THREE.BufferGeometry();
    const color = new Float32Array(N * 3), size = new Float32Array(N), phase = new Float32Array(N);
    const tmp = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const n = this.graph.nodes[i];
      tmp.set(this.graph.types.get(n.type).color);
      color[i * 3] = tmp.r; color[i * 3 + 1] = tmp.g; color[i * 3 + 2] = tmp.b;
      size[i] = 6.5 + 3.9 * Math.sqrt(n.deg);
      phase[i] = (i * 2.399) % 6.283;
    }
    this.posAttr = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.posAttr);
    g.setAttribute('color', new THREE.BufferAttribute(color, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    this.alphaAttr = new THREE.BufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage);
    this.hiAttr = new THREE.BufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aAlpha', this.alphaAttr);
    g.setAttribute('aHi', this.hiAttr);
    const idx = new Float32Array(N); for (let i = 0; i < N; i++) idx[i] = i;
    g.setAttribute('aIndex', new THREE.BufferAttribute(idx, 1));
    this.starSize = size;
    this.starColor = color;
    this.starMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      uniforms: {
        uTime: { value: 0 }, uScale: { value: 1 }, uPR: { value: this.renderer.getPixelRatio() },
        uHover: { value: -1 }, uSel: { value: -1 },
      },
      vertexShader: `
        attribute float aSize; attribute float aPhase; attribute float aAlpha; attribute float aHi; attribute float aIndex;
        uniform float uTime; uniform float uScale; uniform float uPR; uniform float uHover; uniform float uSel;
        varying vec3 vColor; varying float vAlpha; varying float vHi; varying float vSpike;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 1.0 + 0.06*sin(uTime*1.3 + aPhase*3.0);
          float hov = abs(aIndex - uHover) < 0.5 ? 1.0 : 0.0;
          float sel = abs(aIndex - uSel) < 0.5 ? 1.0 : 0.0;
          float pulse = aHi * (1.0 + 0.25*sin(uTime*3.0 + aPhase));
          float s = aSize * tw * (1.0 + 0.55*hov + 0.6*sel + 0.9*pulse);
          gl_PointSize = clamp(s * uScale / -mv.z * 1.45, 5.8, 78.0) * uPR;
          vColor = color; vAlpha = aAlpha; vHi = max(max(hov, sel), aHi);
          vSpike = smoothstep(9.0, 22.0, aSize) + vHi*0.6;
        }`,
      fragmentShader: `
        varying vec3 vColor; varying float vAlpha; varying float vHi; varying float vSpike;
        void main(){
          vec2 p = gl_PointCoord - 0.5;
          float d = length(p) * 2.0;
          if (d > 1.0) discard;
          float core = exp(-d*d*30.0);
          float halo = exp(-d*d*5.0) * 0.62;
          float outer = exp(-d*d*1.6) * 0.2 * (0.7 + vHi);
          float spikes = (exp(-abs(p.x)*90.0) + exp(-abs(p.y)*90.0)) * (1.0 - d) * 0.22 * vSpike;
          float a = (core + halo + outer + spikes) * vAlpha;
          vec3 c = mix(vColor, vec3(1.0, 0.98, 0.93), clamp(core*0.85 + vHi*0.15, 0.0, 1.0));
          gl_FragColor = vec4(c * a, a);
        }`,
    });
    this.stars = new THREE.Points(g, this.starMat);
    this.stars.frustumCulled = false;
    this.scene.add(this.stars);
  }

  // ------------------------------------------------------------------ threads
  buildEdges() {
    const E = this.graph.edges.length, V = E * SEG * 2;
    const g = new THREE.BufferGeometry();
    this.edgePos = new Float32Array(V * 3);
    const col = new Float32Array(V * 3), t = new Float32Array(V);
    for (let k = 0; k < E; k++) {
      const { s, t: tt } = this.graph.edges[k];
      for (let j = 0; j < SEG; j++) for (let h = 0; h < 2; h++) {
        const v = (k * SEG + j) * 2 + h, u = (j + h) / SEG;
        for (let c = 0; c < 3; c++) col[v * 3 + c] = this.starColor[s * 3 + c] * (1 - u) + this.starColor[tt * 3 + c] * u;
        t[v] = u;
      }
    }
    this.edgePosAttr = new THREE.BufferAttribute(this.edgePos, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.edgePosAttr);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aT', new THREE.BufferAttribute(t, 1));
    this.edgeAlphaAttr = new THREE.BufferAttribute(new Float32Array(V), 1).setUsage(THREE.DynamicDrawUsage);
    this.edgeHiAttr = new THREE.BufferAttribute(new Float32Array(V), 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aAlpha', this.edgeAlphaAttr);
    g.setAttribute('aHi', this.edgeHiAttr);
    this.edgeMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
      uniforms: { uTime: { value: 0 }, uBase: { value: 0.26 } },
      vertexShader: `attribute float aT; attribute float aAlpha; attribute float aHi;
        varying float vT; varying float vA; varying float vHi; varying vec3 vC; varying float vFar;
        void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
          vT = aT; vA = aAlpha; vHi = aHi; vC = color; vFar = 1.0-smoothstep(900.0, 5200.0, -mv.z); }`,
      fragmentShader: `uniform float uTime; uniform float uBase;
        varying float vT; varying float vA; varying float vHi; varying vec3 vC; varying float vFar;
        void main(){
          float flow = vHi * pow(fract(vT - uTime*0.45), 14.0) * 0.85;
          float a = vA * (uBase * (1.0 - vHi) + vHi * 0.3) * (0.55 + 0.45*vFar) + flow * vA;
          vec3 c = mix(vC, vec3(1.0, 0.86, 0.55), vHi*0.35 + flow*0.6);
          gl_FragColor = vec4(c * a, a);
        }`,
    });
    this.edgeMesh = new THREE.LineSegments(g, this.edgeMat);
    this.edgeMesh.frustumCulled = false;
    this.scene.add(this.edgeMesh);
    this.updateEdgeGeometry();
  }

  // Quadratic arc between two stars, bowed away from the local galaxy centre so threads read as orbits.
  arcControl(s, t, out) {
    const P = this.pos;
    const ax = P[s * 3], ay = P[s * 3 + 1], az = P[s * 3 + 2], bx = P[t * 3], by = P[t * 3 + 1], bz = P[t * 3 + 2];
    const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    let ox = mx, oy = my + 1e-3, oz = mz;
    const gs = this.graph.nodes[s].galaxy, gt = this.graph.nodes[t].galaxy;
    const groups = this.layoutData(this.layoutKey).groups;
    if (this.layoutKey === 'galaxy' && gs === gt && groups[gs]) { const c = groups[gs].c; ox -= c[0]; oy -= c[1]; oz -= c[2]; }
    const ol = Math.hypot(ox, oy, oz) || 1;
    const bow = len * 0.16;
    out[0] = mx + (ox / ol) * bow; out[1] = my + (oy / ol) * bow; out[2] = mz + (oz / ol) * bow;
    return out;
  }

  updateEdgeGeometry() {
    const P = this.pos, out = this.edgePos, c = [0, 0, 0];
    const E = this.graph.edges;
    for (let k = 0; k < E.length; k++) {
      const s = E[k].s, t = E[k].t;
      this.arcControl(s, t, c);
      let px = P[s * 3], py = P[s * 3 + 1], pz = P[s * 3 + 2];
      for (let j = 1; j <= SEG; j++) {
        const u = j / SEG, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u;
        const x = a * P[s * 3] + b * c[0] + d * P[t * 3];
        const y = a * P[s * 3 + 1] + b * c[1] + d * P[t * 3 + 1];
        const z = a * P[s * 3 + 2] + b * c[2] + d * P[t * 3 + 2];
        const v = (k * SEG + j - 1) * 2 * 3;
        out[v] = px; out[v + 1] = py; out[v + 2] = pz; out[v + 3] = x; out[v + 4] = y; out[v + 5] = z;
        px = x; py = y; pz = z;
      }
    }
    this.edgePosAttr.needsUpdate = true;
  }

  curvePoints(s, t, n = 48) {
    const c = this.arcControl(s, t, [0, 0, 0]), P = this.pos, pts = [];
    for (let j = 0; j <= n; j++) {
      const u = j / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u;
      pts.push(new THREE.Vector3(a * P[s * 3] + b * c[0] + d * P[t * 3], a * P[s * 3 + 1] + b * c[1] + d * P[t * 3 + 1], a * P[s * 3 + 2] + b * c[2] + d * P[t * 3 + 2]));
    }
    return pts;
  }

  // ------------------------------------------------------------------ nebulae
  buildNebulae() {
    this.nebulaGroups = {};
    this.nebulaRoot = new THREE.Group();
    this.scene.add(this.nebulaRoot);
    this.nebulaMat = (color, seed) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uOpacity: { value: 0 }, uSeed: { value: seed } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uColor; uniform float uTime; uniform float uOpacity; uniform float uSeed; varying vec2 vUv;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.1; a*=0.5; } return v; }
        void main(){
          vec2 p = vUv - 0.5; float r = length(p)*2.0; if (r > 1.0) discard;
          float ang = atan(p.y, p.x);
          float arms = 0.5 + 0.5*cos(3.0*ang - r*13.0 + uSeed*6.283 + uTime*0.015);
          float n = fbm(vec2(ang*1.6 + uSeed*10.0, r*4.0 - uTime*0.01) + p*3.0);
          float fall = pow(1.0 - smoothstep(0.0, 1.0, r), 1.7);
          float core = exp(-r*r*14.0)*0.55;
          float a = (fall * (0.25 + 0.75*arms) * (0.35 + 0.9*n) + core) * uOpacity;
          gl_FragColor = vec4(mix(uColor,vec3(.94,.87,.74),core*.48) * a, min(1.0,a+.13));
        }`,
    });
    this.ensureNebulae(this.layoutKey);
    this.fadeNebulae(this.layoutKey);
  }

  groupColor(layoutKey, g) {
    if (layoutKey === 'galaxy') return this.graph.galaxies.get(g)?.color || '#8888ff';
    if (layoutKey === 'type') return this.graph.types.get(g)?.color || '#8888ff';
    const i = this.graph.schema.eras.findIndex((e) => e.key === g);
    return ERA_TINTS[i % ERA_TINTS.length];
  }

  ensureNebulae(key) {
    if (this.nebulaGroups[key]) return this.nebulaGroups[key];
    const L = this.layoutData(key), group = new THREE.Group();
    let k = 0;
    for (const [g, info] of Object.entries(L.groups)) {
      const mat = this.nebulaMat(this.groupColor(key, g), (k++ * 0.37) % 1);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mesh.position.set(...info.c);
      const s = Math.max(60, info.r * 3.65);
      mesh.scale.set(s, s, 1);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...info.n).normalize());
      group.add(mesh);
    }
    this.nebulaRoot.add(group);
    this.nebulaGroups[key] = group;
    return group;
  }

  fadeNebulae(key) {
    this.ensureNebulae(key);
    this.nebulaTargetKey = key;
  }

  // ------------------------------------------------------------------ selection ring
  buildSelectionRing() {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; uniform float uOpacity; varying vec2 vUv;
        void main(){ vec2 p = vUv-0.5; float r = length(p)*2.0; float ang = atan(p.y,p.x);
          float ring = exp(-pow((r-0.82)*28.0, 2.0));
          float ticks = smoothstep(0.6, 1.0, cos(ang*24.0 + uTime*0.4)) * exp(-pow((r-0.93)*40.0,2.0)) * 0.7;
          float inner = exp(-pow((r-0.66)*60.0, 2.0)) * 0.35 * (0.5+0.5*sin(ang*3.0 - uTime*1.2));
          float a = (ring*0.75 + ticks + inner) * uOpacity;
          gl_FragColor = vec4(vec3(0.96,0.80,0.48)*a, a); }`,
    });
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    this.ring.renderOrder = 10;
    this.ring.visible = false;
    this.scene.add(this.ring);
  }

  // ------------------------------------------------------------------ state setters
  setFilterVisibility(mask) { for (let i = 0; i < this.N; i++) this.visTarget[i] = mask[i] ? 1 : 0; }

  /** focusSet: Set of node indices to keep bright (others dim); null clears. */
  setFocus(focusSet, dimLevel = 0.22) {
    for (let i = 0; i < this.N; i++) this.dimTarget[i] = !focusSet || focusSet.has(i) ? 1 : dimLevel;
  }

  setEdgeHighlight(edgeSet) {
    this.edgeHi.fill(0);
    if (edgeSet) for (const k of edgeSet) this.edgeHi[k] = 1;
    const a = this.edgeHiAttr.array;
    for (let k = 0; k < this.edgeHi.length; k++) a.fill(this.edgeHi[k], k * SEG * 2, (k + 1) * SEG * 2);
    this.edgeHiAttr.needsUpdate = true;
  }

  setHighlights(set) { this.hiTarget.fill(0); if (set) for (const i of set) this.hiTarget[i] = 1; }

  select(i) {
    this.selected = i;
    this.starMat.uniforms.uSel.value = i ?? -1;
    this.ring.visible = i != null;
  }

  setHover(i) { this.starMat.uniforms.uHover.value = i ?? -1; }

  /** Push animated per-star state into GPU attributes; returns true while anything is still moving. */
  stepState(dt) {
    const k = 1 - Math.pow(0.0025, dt), N = this.N;
    let moving = false;
    const A = this.alphaAttr.array, H = this.hiAttr.array;
    for (let i = 0; i < N; i++) {
      const v = this.vis[i] + (this.visTarget[i] - this.vis[i]) * k;
      const d = this.dim[i] + (this.dimTarget[i] - this.dim[i]) * k;
      const h = this.hi[i] + (this.hiTarget[i] - this.hi[i]) * k;
      if (Math.abs(v - this.vis[i]) > 1e-4 || Math.abs(d - this.dim[i]) > 1e-4 || Math.abs(h - this.hi[i]) > 1e-4) moving = true;
      this.vis[i] = v; this.dim[i] = d; this.hi[i] = h;
      A[i] = v * d; H[i] = h;
    }
    this.alphaAttr.needsUpdate = true; this.hiAttr.needsUpdate = true;
    if (moving || this.edgeAlphaDirty) {
      const EA = this.edgeAlphaAttr.array, E = this.graph.edges;
      for (let e = 0; e < E.length; e++) {
        const s = E[e].s, t = E[e].t;
        const a = Math.min(this.vis[s], this.vis[t]) * Math.min(this.dim[s], this.dim[t]) * (this.edgeHi[e] ? 1 : 1);
        EA.fill(a, e * SEG * 2, (e + 1) * SEG * 2);
      }
      this.edgeAlphaAttr.needsUpdate = true;
      this.edgeAlphaDirty = moving;
    }
    return moving;
  }

  // ------------------------------------------------------------------ camera
  starWorld(i, v = new THREE.Vector3()) { return v.set(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]); }

  flyTo(target, distance, { duration, keepDirection = true, onDone, _dir } = {}) {
    const cam = this.camera, ctl = this.controls;
    const fromPos = cam.position.clone(), fromTarget = ctl.target.clone();
    const toTarget = target.clone();
    let dir = _dir ? _dir.clone() : fromPos.clone().sub(fromTarget).normalize();
    if ((!keepDirection && !_dir) || !isFinite(dir.x)) dir = new THREE.Vector3(0.3, 0.75, 1).normalize();
    // nudge slightly above the plane for a pleasing angle
    if (!_dir) { dir.y = Math.max(dir.y, 0.18); dir.normalize(); }
    const toPos = toTarget.clone().add(dir.multiplyScalar(distance));
    const travel = fromTarget.distanceTo(toTarget);
    const dur = this.reducedMotion ? 1 : duration ?? Math.min(2600, 1100 + travel * 1.1);
    this.flight = { t0: performance.now(), dur, fromPos, fromTarget, toPos, toTarget, lift: Math.min(travel * 0.35, 700), onDone };
    this.setIdle(false);
  }

  flyToNode(i, opts = {}) {
    const d = opts.distance ?? (this.mobile ? 150 : 120) + Math.sqrt(this.graph.nodes[i].deg) * 9;
    this.flyTo(this.starWorld(i), d, opts);
  }

  frameNodes(indices, opts = {}) {
    if (!indices.length) return;
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    for (const i of indices) box.expandByPoint(this.starWorld(i, v));
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const fov = (this.camera.fov * Math.PI) / 180;
    const aspect = Math.min(1, this.camera.aspect);
    const d = Math.max(140, (sphere.radius * (opts.pad ?? 1.35)) / Math.sin(fov / 2) / Math.max(0.55, aspect));
    this.flyTo(sphere.center, d, opts);
  }

  /** Distance at which the whole current layout fits the view. */
  overviewDistance() {
    if(this.layoutKey === "galaxy") return this.atlas.distance;
    const L = this.layoutData(this.layoutKey).positions;
    let r = 0;
    for (let i = 0; i < L.length; i += 3) r = Math.max(r, Math.hypot(L[i], L[i + 1] * 1.4, L[i + 2]));
    const fov = (this.camera.fov * Math.PI) / 180;
    return (r * 0.78) / Math.sin(fov / 2) / Math.max(0.62, Math.min(1, this.camera.aspect));
  }

  flyHome(opts = {}) {
    // look down on the cosmos at a gentle angle so the galaxies separate
    const d = this.overviewDistance();
    const dir = this.camera.position.clone().sub(this.controls.target);
    dir.y = 0; if (dir.lengthSq() < 1) dir.set(0.3, 0, 1);
    dir.normalize().multiplyScalar(Math.cos(0.62)).setY(Math.sin(0.62));
    if(this.layoutKey === "galaxy") dir.set(0,Math.sin(tilt),Math.cos(tilt));
    this.flyTo(new THREE.Vector3(0, 0, 0), d, { ...opts, keepDirection: true, _dir: dir });
  }

  cancelFlight() { if (this.flight) { this.flight = null; } }

  stepFlight(now) {
    const f = this.flight;
    if (!f) return;
    const t = clamp01((now - f.t0) / f.dur), e = easeInOut(t);
    const cam = this.camera, ctl = this.controls;
    ctl.target.lerpVectors(f.fromTarget, f.toTarget, e);
    cam.position.lerpVectors(f.fromPos, f.toPos, e);
    // arc outward on long journeys, like drawing back to see the way
    const lift = Math.sin(Math.PI * e) * f.lift;
    const out = cam.position.clone().sub(ctl.target).normalize().multiplyScalar(lift);
    cam.position.add(out);
    if (t >= 1) { this.flight = null; this.lastInteraction = performance.now(); f.onDone && f.onDone(); }
  }

  setIdle(on) { this.controls.autoRotate = on && !this.pauseIdle && !this.reducedMotion; }

  // ------------------------------------------------------------------ picking / projection
  project(i, out) {
    const v = this.starWorld(i, this._pv || (this._pv = new THREE.Vector3()));
    v.project(this.camera);
    out.x = (v.x * 0.5 + 0.5) * this.width;
    out.y = (-v.y * 0.5 + 0.5) * this.height;
    out.z = v.z;
    return out;
  }

  pixelSize(i) {
    const v = this.starWorld(i, this._ps || (this._ps = new THREE.Vector3())).applyMatrix4(this.camera.matrixWorldInverse);
    return (this.starSize[i] * this.starMat.uniforms.uScale.value) / Math.max(1, -v.z);
  }

  pick(x, y, radius = 16) {
    let best = -1, bestD = Infinity;
    const o = {};
    for (let i = 0; i < this.N; i++) {
      if (this.vis[i] < 0.3) continue;
      this.project(i, o);
      if (o.z > 1 || o.z < -1) continue;
      const r = Math.max(radius, this.pixelSize(i) * 0.35);
      const d = Math.hypot(o.x - x, o.y - y);
      // closest centre wins; dimmed (out-of-focus) stars are slightly harder to hit
      const score = d * (this.dim[i] > 0.5 ? 1 : 1.6);
      if (d < r && score < bestD) { bestD = score; best = i; }
    }
    return best >= 0 ? best : null;
  }

  // ------------------------------------------------------------------ trails (path + journey)
  clearTrails() {
    for (const t of this.trails) { t.mesh.geometry.dispose(); t.mesh.material.dispose(); this.trailGroup.remove(t.mesh); if (t.comet) this.trailGroup.remove(t.comet); }
    this.trails = [];
  }

  trailMaterial(color, opacity) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uReveal: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform float uReveal; uniform float uTime; uniform vec3 uColor; uniform float uOpacity;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          if (vUv.x > uReveal) discard;
          float rim = pow(1.0 - abs(dot(vN, vV)), 1.5);
          float body = 0.35 + 0.65*(1.0 - rim);
          float head = exp(-pow((uReveal - vUv.x)*14.0, 2.0)) * step(uReveal, 0.999) * 2.0;
          float shimmer = 0.75 + 0.25*sin(vUv.x*40.0 - uTime*3.0);
          float a = (body*shimmer + head) * uOpacity;
          gl_FragColor = vec4(mix(uColor, vec3(1.0,0.97,0.88), head*0.5 + (1.0-rim)*0.25) * a, a);
        }`,
    });
  }

  addTrail(s, t, { color = '#F2C66D', opacity = 0.9, radius = 0.8, duration = 900, delay = 0, scale = 1 } = {}) {
    radius *= scale;
    const pts = this.curvePoints(s, t, 64);
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 96, radius, 8, false);
    const mat = this.trailMaterial(color, opacity);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    this.trailGroup.add(mesh);
    const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.cometTexture(), color: new THREE.Color(color), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    comet.scale.set(radius * 22, radius * 22, 1);
    this.trailGroup.add(comet);
    const trail = { mesh, comet, curve, t0: performance.now() + delay, duration, done: false };
    this.trails.push(trail);
    return trail;
  }

  cometTexture() {
    if (this._comet) return this._comet;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,250,235,1)'); grd.addColorStop(0.18, 'rgba(255,225,160,0.85)'); grd.addColorStop(0.5, 'rgba(240,180,90,0.18)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    this._comet = new THREE.CanvasTexture(c);
    return this._comet;
  }

  stepTrails(now) {
    for (const tr of this.trails) {
      tr.mesh.material.uniforms.uTime.value = this.time;
      const t = clamp01((now - tr.t0) / tr.duration);
      const e = easeOut(t);
      tr.mesh.material.uniforms.uReveal.value = now < tr.t0 ? 0 : e;
      if (now >= tr.t0 && t < 1) {
        tr.comet.material.opacity = 1;
        tr.curve.getPointAt(Math.min(0.999, e), tr.comet.position);
      } else {
        tr.comet.material.opacity = Math.max(0, tr.comet.material.opacity - 0.04);
      }
      if (t >= 1 && !tr.done) { tr.done = true; this.emit('trail-done', tr); }
    }
  }

  /** Shift the visual centre by (x right, y up) pixels so focus sits in the space panels leave free. */
  setViewShift(x, y = 0) { this.shiftTarget = [x, y]; }

  stepViewShift() {
    const [tx, ty] = this.shiftTarget || [0, 0];
    const [cx, cy] = this.shift || [0, 0];
    if (Math.abs(tx - cx) < 0.3 && Math.abs(ty - cy) < 0.3 && !this._shiftDirty) return;
    const nx = cx + (tx - cx) * 0.08, ny = cy + (ty - cy) * 0.08;
    this.shift = [nx, ny];
    this._shiftDirty = Math.abs(tx - nx) >= 0.3 || Math.abs(ty - ny) >= 0.3;
    this.applyViewOffset();
  }

  applyViewOffset() {
    const [x, y] = this.shift || [0, 0];
    if (Math.abs(x) < 0.3 && Math.abs(y) < 0.3) this.camera.clearViewOffset();
    else this.camera.setViewOffset(this.width, this.height, -x, y, this.width, this.height);
  }

  // ------------------------------------------------------------------ frame
  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.width = w; this.height = h;
    const previousAspect = this.lastAtlasAspect ?? this.camera.aspect;
    this.camera.aspect = w / h;
    if(Math.abs(previousAspect - w/h) > .015){
      this.lastAtlasAspect=w/h;
      const distance=this.camera.position.distanceTo(this.controls.target);
      const home=Math.abs(this.atlas.distance-distance)<15 && this.controls.target.length()<2;
      this.atlas=atlasLayout(this.galaxies,this.graph.nodes,w/h);
      this.nebulaGroups.galaxy.children.forEach((mesh,i)=>{
        const info=Object.values(this.atlas.groups)[i];
        mesh.position.set(...info.c);
        mesh.scale.set(info.r*3.65,info.r*3.65,1);
      });
      if(this.layoutKey==='galaxy'){
        if(this.morph) this.to.set(this.atlas.positions);
        else { this.applyLayoutImmediate('galaxy'); this.posAttr.needsUpdate=true; this.updateEdgeGeometry(); }
        if(home) this.flyHome({ duration:240 });
        else if(this.selected!=null) this.flyToNode(this.selected,{duration:240});
      }
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.applyViewOffset();
    this.starMat.uniforms.uScale.value = h / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
  }

  loop() {
    const now = performance.now();
    const dt = Math.min(0.05, this.clock.getDelta());
    this.time += dt;
    if (!this.width) this.resize();
    const morphing = this.stepMorph(now);
    if (morphing) { this.posAttr.needsUpdate = true; this.updateEdgeGeometry(); }
    this.stepState(dt);
    this.stepFlight(now);
    this.stepViewShift();
    if (!this.flight && !this.userActive && !this.controls.autoRotate && now - this.lastInteraction > 24000) this.setIdle(true);
    this.controls.update();

    const u = this.reducedMotion ? 0 : this.time;
    this.starMat.uniforms.uTime.value = u;
    this.edgeMat.uniforms.uTime.value = u;
    this.dustMat.uniforms.uTime.value = u;
    // nebula cross-fade between layouts
    for (const [key, grp] of Object.entries(this.nebulaGroups)) {
      const target = key === this.nebulaTargetKey ? (this.mobile ? 0.66 : 0.74) : 0;
      grp.children.forEach((m, j) => {
        const un = m.material.uniforms;
        un.uOpacity.value += (target - un.uOpacity.value) * Math.min(1, dt * (target ? 0.9 : 2.2));
        un.uTime.value = u;
        if (key === this.nebulaTargetKey && this.morph) {
          // drift the nebula along with its stars during a morph
          const info = this.layoutData(key).groups[Object.keys(this.layoutData(key).groups)[j]];
          m.position.lerp(new THREE.Vector3(...info.c), 0.05);
        }
      });
      grp.visible = grp.children.some((m) => m.material.uniforms.uOpacity.value > 0.003);
    }
    // selection ring follows the selected star and faces the camera
    if (this.selected != null) {
      const p = this.starWorld(this.selected);
      this.ring.position.copy(p);
      this.ring.quaternion.copy(this.camera.quaternion);
      const s = this.starSize[this.selected] * 2.2 + this.camera.position.distanceTo(p) * (this.mobile ? 0.026 : 0.032);
      this.ring.scale.set(s, s, 1);
      this.ring.material.uniforms.uOpacity.value = Math.min(1, this.ring.material.uniforms.uOpacity.value + dt * 2);
    } else this.ring.material.uniforms.uOpacity.value = 0;
    this.ring.material.uniforms.uTime.value = u;
    this.sky.position.copy(this.camera.position);
    this.stepTrails(now);
    this.emit('frame', now);
    this.renderer.render(this.scene, this.camera);
  }
}
