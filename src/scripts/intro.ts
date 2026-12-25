// Intro 3D (desain original): ruang gelap dengan lantai grid, tiga monitor melengkung yang
// menjalankan pekerjaan nyata pemilik situs (alert SOC, log pipeline, terminal), dan siluet
// berhoodie dari belakang. Klik / Enter = kamera "masuk" ke monitor tengah, lalu situs tampil.
// Dimuat dinamis hanya saat intro perlu tampil. Esc / tombol skip = langsung masuk.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, MeshPhysicalMaterial, RepeatWrapping, BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry,
  GridHelper, AmbientLight, PointLight, SpotLight, CanvasTexture, Vector3, Vector2, SRGBColorSpace,
  LatheGeometry, CapsuleGeometry, Points, PointsMaterial, BufferGeometry, BufferAttribute,
  AdditiveBlending, PCFSoftShadowMap, ACESFilmicToneMapping, Sprite, SpriteMaterial,
} from "three";

// tekstur radial lembut untuk "bloom" palsu (cahaya layar) dan debu
function glowTex(rgb: string) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export interface IntroOpts { accent: string; onDone: () => void }

// isi terminal: perintah & output Linux sungguhan dari lab Putu sendiri (bukan salinan layar film/serial)
const FEEDS: { title: string; lines: string[] }[] = [
  { title: "root@soc-lab: /var/ossec/logs", lines: [
    "root@soc-lab:~# tail -f alerts/alerts.json | jq -c '.rule'",
    '{"level":10,"id":"5712","desc":"sshd brute force"}',
    '{"level":12,"id":"100210","mitre":["T1110.001"]}',
    "root@soc-lab:~# tcpdump -nni eth1 port 22 -c 3",
    "IP 10.0.20.41.51544 > 10.0.20.10.22: Flags [S]",
    "IP 10.0.20.41.51546 > 10.0.20.10.22: Flags [S]",
    "root@soc-lab:~# iptables -L INPUT -n | grep DROP",
    "DROP  all  --  10.0.20.41  0.0.0.0/0",
    "root@soc-lab:~# ",
  ] },
  { title: "putu@lab: ~", lines: [
    "putu@lab:~$ nmap -sV -T4 10.0.20.0/24 --open",
    "Nmap scan report for lab-web-01 (10.0.20.10)",
    "PORT     STATE SERVICE  VERSION",
    "22/tcp   open  ssh      OpenSSH 9.6p1 Ubuntu",
    "443/tcp  open  https    nginx 1.24.0",
    "1514/tcp open  wazuh    Wazuh agent comm",
    "Nmap done: 256 IP addresses (6 hosts up)",
    "putu@lab:~$ ssh -i ~/.ssh/lab_ed25519 gw.lab",
    "putu@gw:~$ ",
  ] },
  { title: "putu@lab: ~/harga-pangan", lines: [
    "putu@lab:~/harga-pangan$ dbt build -s +fct_harga",
    "04:00:12  1 of 6 OK created view stg_prices [1.3s]",
    "04:00:13  2 of 6 OK created table int_daily [0.8s]",
    "04:00:15  3 of 6 PASS not_null_price ...... [0.2s]",
    "04:00:17  6 of 6 OK created table fct_harga [2.1s]",
    "Done. PASS=6 WARN=0 ERROR=0 SKIP=0 TOTAL=6",
    "putu@lab:~/harga-pangan$ psql -c 'select count(*) from fct_harga'",
    " count: 48212",
    "putu@lab:~/harga-pangan$ ",
  ] },
];

function screen({ title, lines }: { title: string; lines: string[] }, accent: string) {
  const c = document.createElement("canvas");
  c.width = 1640; c.height = 640;
  const g = c.getContext("2d")!; g.scale(2, 2);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  let shown = lines.length - 2, chars = 0, wait = 0;
  const draw = () => {
    g.fillStyle = "#020302"; g.fillRect(0, 0, 820, 320);
    g.fillStyle = "#1b1b1b"; g.fillRect(0, 0, 820, 30);
    g.font = "16px 'JetBrains Mono', monospace"; g.fillStyle = "#9a9a9a"; g.textAlign = "center"; g.fillText(title, 410, 21); g.textAlign = "left";
    g.fillStyle = "rgba(255,255,255,.035)";
    for (let y = 30; y < 320; y += 4) g.fillRect(0, y, 820, 0.5);
    g.font = "600 19px 'JetBrains Mono', monospace";
    for (let i = 0; i <= shown && i < lines.length; i++) {
      const t = i < shown ? lines[i]! : lines[i]!.slice(0, chars);
      const pm = t.match(/^(\S+@\S+?:[^$#]*[$#])(.*)$/);
      const y = 58 + i * 30;
      if (pm) { g.fillStyle = "#4ee06e"; g.fillText(pm[1]!, 14, y); const w = g.measureText(pm[1]!).width; g.fillStyle = "#f4f4f4"; g.fillText(pm[2]!, 14 + w, y); }
      else { g.fillStyle = /DROP|level":1[0-9]|ERROR=[1-9]/.test(t) ? "#ff5a5f" : /PASS|OK created| open /.test(t) ? "#b9f5c4" : "#c8c8c8"; g.fillText(t, 14, y); }
    }
    if (shown >= lines.length - 1 && Math.floor(performance.now() / 500) % 2) { const last = lines[lines.length - 1]!; g.fillStyle = "#f4f4f4"; g.fillRect(14 + g.measureText(last).width, 58 + (lines.length - 1) * 30 - 17, 11, 21); }
    tex.needsUpdate = true;
  };
  draw();
  return {
    tex,
    step() {
      if (shown >= lines.length - 1) { draw(); if (++wait < 60) return; wait = 0; shown = 0; chars = 0; }
      chars += 3;
      if (chars >= (lines[shown]?.length ?? 0)) { shown++; chars = 0; }
      draw();
    },
  };
}

export function startIntro(canvas: HTMLCanvasElement, { accent, onDone }: IntroOpts) {
  const mobile = matchMedia("(max-width: 700px)").matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.background = null; renderer.setClearColor(0x000000, 0);
  // latar: hujan karakter ASCII/hex (efek generik ala cmatrix), warna aksen tema
  const rain = document.createElement("canvas"); rain.className = "intro-rain"; rain.setAttribute("aria-hidden", "true");
  canvas.parentElement!.insertBefore(rain, canvas);
  const rg = rain.getContext("2d")!; const FS = mobile ? 13 : 15; let drops: number[] = [];
  const CH = "0123456789abcdef{}[]<>/\\|=+-*#$%&@!?;:ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const sizeRain = () => { rain.width = innerWidth; rain.height = innerHeight; drops = Array.from({ length: Math.ceil(innerWidth / FS) }, () => Math.random() * (innerHeight / FS) * 1.2 - 10); rg.fillStyle = "#040405"; rg.fillRect(0, 0, rain.width, rain.height); };
  sizeRain(); addEventListener("resize", sizeRain);
  const stepRain = () => {
    rg.fillStyle = "rgba(4,4,5,0.12)"; rg.fillRect(0, 0, rain.width, rain.height);
    rg.font = `${FS}px 'JetBrains Mono', monospace`;
    drops.forEach((d, i) => {
      const ch = CH[(Math.random() * CH.length) | 0]!, x = i * FS, y = d * FS;
      rg.fillStyle = "#4a3a3b"; rg.fillText(ch, x, y - FS);
      rg.fillStyle = Math.random() < 0.08 ? "#ffd7d9" : accent; rg.fillText(ch, x, y);
      drops[i] = y > rain.height && Math.random() > 0.975 ? 0 : d + 1;
    });
  };
  scene.fog = new Fog(0x040405, 5, 14);
  const camera = new PerspectiveCamera(mobile ? 74 : 50, 1, 0.05, 50);
  const look = new Vector3(0, mobile ? 0.95 : 0.78, -0.6);
  const start = new Vector3(0, mobile ? 1.72 : 1.6, mobile ? 4.6 : 3.7);
  camera.position.copy(start);

  // lantai grid
  const grid = new GridHelper(24, 48, new Color(accent), 0x1a1414);
  const gm = grid.material as unknown as { transparent: boolean; opacity: number };
  gm.transparent = true; gm.opacity = 0.35;
  grid.position.y = 0.001;
  scene.add(grid);
  const floor = new Mesh(new PlaneGeometry(30, 30), new MeshStandardMaterial({ color: 0x08080a, roughness: 0.35, metalness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const dark = new MeshStandardMaterial({ color: 0x111113, roughness: 0.9, metalness: 0.1 });
  // meja: pelat hitam tipis di atas dua kaki panel
  const desk = new Mesh(new BoxGeometry(3.3, 0.06, 1.1), dark);
  desk.position.set(0, 0.76, -0.35); desk.receiveShadow = true; desk.castShadow = true; scene.add(desk);
  // keyboard + mouse dengan sedikit cahaya tombol
  const kb = new Mesh(new BoxGeometry(0.62, 0.022, 0.2), new MeshStandardMaterial({ color: 0x0e0e10, roughness: 0.6, emissive: new Color(accent), emissiveIntensity: 0.08 }));
  kb.position.set(0, 0.8, 0.03); kb.castShadow = true; scene.add(kb);
  const mouse = new Mesh(new CapsuleGeometry(0.03, 0.05, 4, 10), dark); mouse.rotation.x = Math.PI / 2; mouse.scale.y = 0.6; mouse.position.set(0.45, 0.8, 0.02); scene.add(mouse);
  for (const x of [-1.58, 1.58]) { const leg = new Mesh(new BoxGeometry(0.06, 0.76, 1.0), dark); leg.position.set(x, 0.38, -0.35); scene.add(leg); }

  // tiga monitor melengkung
  const screens = FEEDS.map((f) => screen(f, accent));
  const aniso = renderer.capabilities.getMaxAnisotropy(); screens.forEach((sc) => { sc.tex.anisotropy = aniso; });
  const haloTex = glowTex("190,215,255");
  const mons = new Group();
  const angles = [0.62, 0, -0.62], W = 1.12, H = 0.6;
  screens.forEach((s, i) => {
    const m = new Group();
    const frame = new Mesh(new BoxGeometry(W + 0.05, H + 0.05, 0.035), dark);
    const glass = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: s.tex, toneMapped: false }));
    glass.position.z = 0.022;
    const stand = new Mesh(new BoxGeometry(0.06, 0.16, 0.05), dark); stand.position.set(0, -H / 2 - 0.08, -0.03);
    frame.castShadow = true;
    const halo = new Sprite(new SpriteMaterial({ map: haloTex, color: 0xbfd8ff, transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false }));
    halo.scale.set(2.3, 1.4, 1); halo.position.z = -0.06;
    m.add(frame, glass, stand, halo);
    const a = angles[i]!;
    const half = W / 2 + 0.03, sx = Math.sign(-a);
    m.position.set(a === 0 ? 0 : sx * (half + half * Math.cos(a)), 1.2, -0.62 + (a === 0 ? 0 : half * Math.sin(Math.abs(a))));
    m.rotation.y = a;
    mons.add(m);
  });
  scene.add(mons);

  // siluet berhoodie dari belakang: badan & tudung dari profil putar (lathe), sedikit membungkuk
  const knit = document.createElement("canvas"); knit.width = knit.height = 128;
  const kg = knit.getContext("2d")!; kg.fillStyle = "#808080"; kg.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) { const v = 110 + ((x + y * 3) % 8) * 6 + Math.random() * 40; kg.fillStyle = `rgb(${v},${v},${v})`; kg.fillRect(x, y, 2, 1); }
  const knitTex = new CanvasTexture(knit); knitTex.wrapS = knitTex.wrapT = RepeatWrapping; knitTex.repeat.set(10, 6);
  const cloth = new MeshPhysicalMaterial({ color: 0x17171c, roughness: 0.88, metalness: 0, bumpMap: knitTex, bumpScale: 0.9, sheen: 1, sheenColor: new Color(0x5a5a6e), sheenRoughness: 0.7 });
  const folds = (geo: LatheGeometry, amp: number) => {
    const pos = geo.attributes.position!; const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const ang = Math.atan2(v.z, v.x), k = 1 + amp * (Math.sin(ang * 7 + v.y * 9) * 0.6 + Math.sin(ang * 13 - v.y * 17) * 0.4);
      pos.setXYZ(i, v.x * k, v.y, v.z * k);
    }
    geo.computeVertexNormals(); return geo;
  };
  const fig = new Group();
  const bodyProfile = [[0, 0], [0.37, 0.0], [0.41, 0.16], [0.4, 0.42], [0.39, 0.62], [0.33, 0.74], [0.2, 0.81], [0.0, 0.83]].map(([x, y]) => new Vector2(x!, y!));
  const body = new Mesh(folds(new LatheGeometry(bodyProfile, 48), 0.025), cloth); body.position.y = 0.66; body.scale.set(1.22, 1, 0.8); body.rotation.x = -0.12;
  const hoodProfile = [[0, 0], [0.15, 0.01], [0.22, 0.09], [0.245, 0.21], [0.235, 0.32], [0.19, 0.41], [0.11, 0.47], [0.03, 0.5], [0.0, 0.5]].map(([x, y]) => new Vector2(x!, y!));
  const hood = new Mesh(folds(new LatheGeometry(hoodProfile, 48), 0.03), cloth); hood.position.set(0, 1.43, -0.06); hood.rotation.x = -0.3; hood.scale.set(1, 1, 1.12);
    // lengan ditekuk: bahu -> siku -> tangan di keyboard (koordinat lokal figur, skala 0.7)
  const limb = (a: Vector3, b: Vector3, r: number, mat: MeshStandardMaterial | MeshPhysicalMaterial) => {
    const m = new Mesh(new CapsuleGeometry(r, a.distanceTo(b), 8, 14), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m;
  };
  const skin = new MeshStandardMaterial({ color: 0x6b4a3a, roughness: 0.7 });
  const arms: Mesh[] = [];
  for (const sx of [-1, 1]) {
    const sh = new Vector3(sx * 0.4, 1.33, -0.02), el = new Vector3(sx * 0.44, 1.02, -0.22), wr = new Vector3(sx * 0.17, 1.13, -0.62);
    const upper = limb(sh, el, 0.095, cloth), fore = limb(el, wr, 0.085, cloth);
    const cuff = limb(wr.clone().add(new Vector3(-sx * 0.02, 0, 0.04)), wr, 0.09, cloth);
    const hand = new Mesh(new BoxGeometry(0.11, 0.04, 0.15), skin); hand.position.copy(wr).add(new Vector3(-sx * 0.02, -0.02, -0.1)); hand.rotation.y = sx * 0.25;
    arms.push(upper, fore, cuff, hand);
  }
  const hands = arms.filter((_, k) => k % 4 === 3); const handY = hands.map((h) => h.position.y);
  const seat = new Mesh(new BoxGeometry(0.62, 0.06, 0.6), dark); seat.position.y = 0.62;
  const back = new Mesh(new BoxGeometry(0.56, 0.62, 0.05), dark); back.position.set(0, 0.98, 0.3); back.rotation.x = 0.08;
  const post = new Mesh(new CylinderGeometry(0.03, 0.03, 0.55, 10), dark); post.position.y = 0.33;
  const drapeP = [[0, 0], [0.2, 0.0], [0.26, 0.04], [0.22, 0.09], [0.0, 0.1]].map(([x, y]) => new Vector2(x!, y!));
  const drape = new Mesh(folds(new LatheGeometry(drapeP, 40), 0.05), cloth); drape.position.set(0, 1.42, 0.02); drape.scale.set(1.25, 1, 1.05);
  fig.add(body, hood, drape, ...arms, seat, back, post);
  fig.traverse((o) => { (o as Mesh).castShadow = true; });
  fig.position.set(0, 0, 0.5); fig.scale.setScalar(0.7);
  scene.add(fig);

  // cahaya: layar menerangi dari depan (siluet), aksen dari samping, sedikit ambient
  scene.add(new AmbientLight(0xffffff, 0.08));
  const glow = new PointLight(0xcfe3ff, 2.2, 4, 1.6); glow.position.set(0, 1.2, -0.3); scene.add(glow);
  const beam = new SpotLight(0xd6e6ff, 6, 6, 0.85, 0.6, 1.4); beam.position.set(0, 1.2, -0.45); beam.target.position.set(0, 0.5, 1.6);
  beam.castShadow = !mobile; beam.shadow.mapSize.set(1024, 1024); beam.shadow.bias = -0.0005; scene.add(beam, beam.target);
  // debu melayang di cahaya layar
  const DN = mobile ? 120 : 260, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * 3.2; dp[i * 3 + 1] = 0.6 + Math.random() * 1.6; dp[i * 3 + 2] = -0.5 + Math.random() * 2.4; }
  const dg = new BufferGeometry(); dg.setAttribute("position", new BufferAttribute(dp, 3));
  const dust = new Points(dg, new PointsMaterial({ size: 0.012, map: glowTex("255,255,255"), transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending }));
  scene.add(dust);
  const rim = new PointLight(new Color(accent), 7, 6, 1.3); rim.position.set(-1.3, 1.6, 1.3); scene.add(rim);
  const rim2 = new PointLight(0x9fb8ff, 2.6, 5, 1.4); rim2.position.set(1.3, 1.6, 1.3); scene.add(rim2);

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize(); addEventListener("resize", resize);

  let raf = 0, last = performance.now(), acc = 0, t = 0;
  let zoom: { t0: number; from: Vector3; fov0: number } | null = null;
  const target = new Vector3(0, 1.4, 0.15);
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; acc += dt;
    if (acc > 0.05) { acc = 0; stepRain(); screens.forEach((s) => s.step()); }
    glow.intensity = 2.1 + Math.sin(t * 9) * 0.08 + Math.random() * 0.06;
    dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.3) * 0.03;
    hood.rotation.z = Math.sin(t * 0.6) * 0.015;
    body.scale.y = 1 + Math.sin(t * 1.6) * 0.008;
    hands.forEach((h, k) => { h.position.y = handY[k]! + Math.max(0, Math.sin(t * 13 + k * 2.3)) * 0.018; });
    if (zoom) {
      const k = Math.min(1, (now - zoom.t0) / 1500), e = ease(k);
      camera.position.lerpVectors(zoom.from, target, e);
      camera.fov = zoom.fov0 + (34 - zoom.fov0) * e; camera.updateProjectionMatrix();
      camera.lookAt(look.x, look.y + (1.2 - look.y) * e, look.z);
      if (k >= 1) { finish(); return; }
    } else {
      camera.position.set(start.x + Math.sin(t * 0.25) * 0.12, start.y + Math.sin(t * 0.4) * 0.04, start.z);
      camera.lookAt(look);
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  let done = false;
  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf); removeEventListener("resize", resize);
    onDone();
    setTimeout(() => {
      scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); const mat = m.material as MeshBasicMaterial | undefined; mat?.map?.dispose(); mat?.dispose?.(); });
      renderer.dispose(); renderer.forceContextLoss(); rain.remove(); removeEventListener("resize", sizeRain);
    }, 900);
  }
  return {
    enter() { if (!zoom && !done) zoom = { t0: performance.now(), from: camera.position.clone(), fov0: camera.fov }; },
    skip: finish,
  };
}
