// Latar Three.js: "peta jaringan" node + paket data yang mengalir di antara node.
// Sengaja ringan: satu Points, satu LineSegments, satu Points untuk paket. Tidak ada post-processing.
import {
  Scene, PerspectiveCamera, WebGLRenderer, BufferGeometry, BufferAttribute,
  Points, PointsMaterial, LineSegments, LineBasicMaterial, Color, Group, Fog,
  AdditiveBlending, CanvasTexture, Vector2, Vector3,
} from "three";

export interface SceneHandle { setAccent(hex: string, fg?: string, bg?: string): void }

export function startScene(canvas: HTMLCanvasElement, { reduced = false, calm = false } = {}): SceneHandle {
  const mobile = matchMedia("(max-width: 700px)").matches;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    canvas.remove(); // tanpa WebGL: situs tetap jalan, hanya tanpa latar 3D
    return { setAccent() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5)); // titik & garis tipis tidak butuh DPR 2

  const scene = new Scene();
  scene.fog = new Fog(0x0c0d0b, 9, 26);
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 16);

  const root = new Group();
  scene.add(root);

  // --- node: titik-titik di dalam "cangkang" agak pipih, dengan beberapa cluster (seperti subnet)
  const N = mobile ? 70 : 140;
  const pos = new Float32Array(N * 3);
  const clusters: number[][] = Array.from({ length: 8 }, (_, i) => [-9 + i * 2.6 + rand(-1, 1), rand(-4.5, 4.5), rand(-4, 3)]);
  for (let i = 0; i < N; i++) {
    const c = clusters[i % clusters.length]!;
    const spread = i < clusters.length ? 0 : 2.2; // node pertama tiap cluster = "router" di tengah
    pos[i * 3] = c[0]! + gauss() * spread;
    pos[i * 3 + 1] = c[1]! + gauss() * spread * 0.7;
    pos[i * 3 + 2] = c[2]! + gauss() * spread;
  }
  const nodeGeo = new BufferGeometry();
  nodeGeo.setAttribute("position", new BufferAttribute(pos, 3));
  const dotTex = makeDot();
  const nodeMat = new PointsMaterial({ size: 0.16, map: dotTex, transparent: true, depthWrite: false, color: 0xe4e2d6, opacity: 0.85 });
  root.add(new Points(nodeGeo, nodeMat));

  // --- edge: tiap node ke 2 tetangga terdekat, router antar-cluster saling terhubung
  const edges: [number, number][] = [];
  const seen = new Set();
  const addEdge = (a: number, b: number) => { const k = a < b ? a + "-" + b : b + "-" + a; if (a !== b && !seen.has(k)) { seen.add(k); edges.push([a, b]); } };
  for (let i = 0; i < N; i++) {
    const d: [number, number][] = [];
    for (let j = 0; j < N; j++) if (j !== i) d.push([dist(pos, i, j), j]);
    d.sort((x, y) => x[0] - y[0]);
    addEdge(i, d[0]![1]);
    if (d[1]![0] < 2.6) addEdge(i, d[1]![1]);
    if (i >= clusters.length && Math.random() < 0.12) addEdge(i, i % clusters.length); // ke router
  }
  for (let a = 0; a < clusters.length; a++) { addEdge(a, (a + 1) % clusters.length); if (a % 2 === 0) addEdge(a, (a + 3) % clusters.length); }

  const lp = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], k) => { lp.set(pos.subarray(a * 3, a * 3 + 3), k * 6); lp.set(pos.subarray(b * 3, b * 3 + 3), k * 6 + 3); });
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute("position", new BufferAttribute(lp, 3));
  const lineMat = new LineBasicMaterial({ color: 0x8a8a7c, transparent: true, opacity: 0.22 });
  // Garis antar-node dimatikan (terlalu ramai di belakang teks). Set SHOW_LINES = true untuk menyalakan lagi.
  const SHOW_LINES = true;
  if (SHOW_LINES) root.add(new LineSegments(lineGeo, lineMat));

  // --- paket: titik terang yang berjalan di sepanjang edge
  const P = calm ? 30 : mobile ? 40 : 90;
  const pk = new Float32Array(P * 3);
  const pkState = Array.from({ length: P }, () => ({ e: (Math.random() * edges.length) | 0, t: Math.random(), v: rand(0.25, 0.8), dir: Math.random() < 0.5 ? 1 : -1, boost: 0 }));
  const pkGeo = new BufferGeometry();
  pkGeo.setAttribute("position", new BufferAttribute(pk, 3));
  const pkMat = new PointsMaterial({ size: 0.22, map: dotTex, transparent: true, depthWrite: false, blending: AdditiveBlending, color: 0xffb000 });
  root.add(new Points(pkGeo, pkMat));

  // jaringan memudar di belakang teks hero (kiri layar), tetap terlihat di tepi dan sekitar terminal.
  // Dihitung di shader, bukan mask CSS: mask di kanvas penuh terbukti menurunkan fps.
  const view = { value: new Vector2(1, 1) }, fadeOn = { value: 0 };
  for (const m of [nodeMat, lineMat, pkMat]) m.onBeforeCompile = (sh) => {
    sh.uniforms.uView = view; sh.uniforms.uFade = fadeOn;
    sh.fragmentShader = "uniform vec2 uView; uniform float uFade;\n" + sh.fragmentShader.replace("#include <opaque_fragment>",
      "#include <opaque_fragment>\n  { vec2 q = (gl_FragCoord.xy / uView - vec2(.26, .5)) / vec2(.40, .52); gl_FragColor.a *= mix(1., mix(.1, 1., smoothstep(.55, 1., length(q))), uFade); }");
  };

  // --- interaksi: parallax mouse + scroll
  let mx = 0, my = 0, sy = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const onScroll = () => { sy = scrollY / innerHeight; canvas.classList.toggle("dim-net", sy > 0.6); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // klik di area kosong: "ping" dari node terdekat, paket menyebar dari situ
  const v = new Vector3();
  addEventListener("pointerdown", (e: PointerEvent) => {
    if (reduced || (e.target as Element | null)?.closest?.("a, button, input, .term, .block, nav, .status, .palette")) return;
    root.updateMatrixWorld();
    let best = 0, bd = Infinity;
    for (let i = 0; i < N; i++) {
      v.set(pos[i*3], pos[i*3+1], pos[i*3+2]).applyMatrix4(root.matrixWorld).project(camera);
      const dx = (v.x + 1) / 2 * innerWidth - e.clientX, dy = (1 - v.y) / 2 * innerHeight - e.clientY;
      const d = dx*dx + dy*dy; if (d < bd) { bd = d; best = i; }
    }
    const out = edges.map((ed, k) => [ed, k] as [[number, number], number]).filter(([ed]) => ed[0] === best || ed[1] === best);
    if (!out.length) return;
    for (let j = 0; j < Math.min(P, 24); j++) {
      const s = pkState[(Math.random() * P) | 0]!;
      const [ed, k] = out[j % out.length]!;
      s.e = k; s.dir = ed[0] === best ? 1 : -1; s.t = 0; s.v = rand(1.2, 2.2); s.boost = 1.2;
    }
  });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(view.value); fadeOn.value = !calm && w > 860 ? 1 : 0;
    camera.aspect = w / h;
    camera.position.z = w < 700 ? 22 : 16;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  let running = !reduced, last = performance.now();
  document.addEventListener("visibilitychange", () => { running = !document.hidden && !reduced; if (running) { last = performance.now(); requestAnimationFrame(tick); } });

  function stepPackets(dt: number) {
    for (let i = 0; i < P; i++) {
      const s = pkState[i]!;
      if (s.boost > 0) { s.boost -= dt; if (s.boost <= 0) s.v = rand(0.25, 0.8); }
      s.t += s.v * dt;
      if (s.t >= 1) { // pindah ke edge berikutnya yang bersambung
        const [a, b] = edges[s.e]!;
        const end = s.dir > 0 ? b : a;
        const next = edges.map((ed, k) => [ed, k] as [[number, number], number]).filter(([ed, k]) => k !== s.e && (ed[0] === end || ed[1] === end));
        if (next.length) { const [ed, k] = next[(Math.random() * next.length) | 0]!; s.e = k; s.dir = ed[0] === end ? 1 : -1; }
        else { s.e = (Math.random() * edges.length) | 0; s.dir = 1; }
        s.t = 0;
      }
      const [a, b] = edges[s.e]!;
      const t = s.dir > 0 ? s.t : 1 - s.t;
      for (let c = 0; c < 3; c++) pk[i * 3 + c] = pos[a * 3 + c]! + (pos[b * 3 + c]! - pos[a * 3 + c]!) * t;
    }
    pkGeo.attributes.position!.needsUpdate = true;
  }

  function frame(now: number, dt: number) {
    stepPackets(dt);
    root.rotation.y = now * 0.00004 + mx * 0.35;
    root.rotation.x = -my * 0.2 + sy * 0.25;
    root.position.y = sy * 2.2;
    renderer.render(scene, camera);
  }
  // di luar hero latar hanya tersamar di balik blok konten: 30 fps cukup, hemat GPU/baterai
  let skip = false;
  function tick(now: number) {
    if (!running) return;
    if (scrollY > innerHeight * 0.9) { skip = !skip; if (skip) { requestAnimationFrame(tick); return; } }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame(now, dt);
    requestAnimationFrame(tick);
  }
  frame(0, 0.6); // satu frame statis untuk reduced-motion
  if (running) requestAnimationFrame(tick);

  return {
    setAccent(hex: string, fg?: string, bg?: string) {
      pkMat.color = new Color(hex);
      if (fg) nodeMat.color = new Color(fg);
      if (bg && scene.fog) scene.fog.color = new Color(bg);
      if (!running) frame(0, 0);
    },
  };
}

function rand(a: number, b: number) { return a + Math.random() * (b - a); }
function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
function dist(p: Float32Array, i: number, j: number) { const dx = p[i*3]! - p[j*3]!, dy = p[i*3+1]! - p[j*3+1]!, dz = p[i*3+2]! - p[j*3+2]!; return Math.sqrt(dx*dx+dy*dy+dz*dz); }
function makeDot() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}
