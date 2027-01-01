// Intro 3D (desain original): ruang gelap dengan lantai grid, tiga monitor melengkung yang
// menjalankan pekerjaan nyata pemilik situs (alert SOC, log pipeline, terminal), dan siluet
// berhoodie dari belakang. Klik / Enter = kamera "masuk" ke monitor tengah, lalu situs tampil.
// Dimuat dinamis hanya saat intro perlu tampil. Esc / tombol skip = langsung masuk.
import {
  Scene, PerspectiveCamera, WebGLRenderer, Color, Fog, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, MeshPhysicalMaterial, RepeatWrapping, BoxGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry,
  GridHelper, AmbientLight, PointLight, SpotLight, CanvasTexture, Vector3, Vector2, SRGBColorSpace,
  LatheGeometry, CapsuleGeometry, TubeGeometry, CatmullRomCurve3, TorusGeometry, Points, PointsMaterial, BufferGeometry, BufferAttribute,
  AdditiveBlending, PCFShadowMap, ACESFilmicToneMapping, Sprite, SpriteMaterial,
  DoubleSide, ConeGeometry, InstancedMesh, Matrix4, MeshLambertMaterial,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// tekstur radial lembut untuk "bloom" palsu (cahaya layar) dan debu
function glowTex(rgb: string) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

/** Kotak monitor tengah di layar saat zoom selesai (px); dipakai app.ts untuk mendaratkannya di terminal beranda. */
export interface LandRect { left: number; top: number; width: number; height: number }
export interface IntroOpts {
  accent: string;
  onDone: (land?: LandRect) => void;
  /** lampu dan ketiga monitor sudah menyala */
  onLit?: () => void;
}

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
  { title: "putu@lab: ~/trace", lines: [] }, // diisi visitorLines() saat runtime
  { title: "putu@lab: ~/harga-pangan", lines: [
    "putu@lab:~/harga-pangan$ dbt build -s +fct_harga",
    "04:00:12  1 of 6 OK created view stg_prices [1.3s]",
    "04:00:13  2 of 6 OK created table int_daily [0.8s]",
    "04:00:15  3 of 6 PASS not_null_price ...... [0.2s]",
    "04:00:17  6 of 6 OK created table fct_harga [2.1s]",
    "Done. PASS=6 WARN=0 ERROR=0 SKIP=0 TOTAL=6",
    "putu@lab:~/harga-pangan$ dbt docs generate",
    "04:00:21  Catalog written to target/catalog.json",
    "putu@lab:~/harga-pangan$ ",
  ] },
];

// data browser pengunjung sendiri, dibaca lokal; tidak ada yang dikirim ke mana pun
function visitorLines(): string[] {
  const ua = navigator.userAgent, p2 = (n: number) => String(n).padStart(2, "0"), d = new Date();
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "unknown";
  const br = (ua.match(/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/) || []) as string[];
  const bname = ({ Edg: "Edge", OPR: "Opera", Firefox: "Firefox", Chrome: "Chrome", Version: "Safari" } as Record<string, string>)[br[1] ?? ""] ?? "browser";
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "?";
  const off = -d.getTimezoneOffset() / 60;
  return [
    "putu@lab:~$ ./trace --visitor",
    `[+] new connection  ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`,
    `os ........ ${os}`,
    `browser ... ${bname} ${br[2] ?? ""}`.trimEnd(),
    `screen .... ${window.screen.width}x${window.screen.height} @${devicePixelRatio}x`,
    `timezone .. ${tz} (UTC${off >= 0 ? "+" : ""}${off})`,
    `cpu ....... ${navigator.hardwareConcurrency || "?"} cores · ${navigator.language}`,
    "[i] read locally. nothing leaves your browser.",
    "putu@lab:~$ ",
  ];
}

// boot singkat saat monitor baru menyala, lalu layar bersih dan terminal mulai dari nol
const BOOT: string[][] = [
  ["Linux version 6.8.0 (gcc 13.2.0) #1 SMP", "[  OK  ] Mounted /var/ossec", "[  OK  ] Reached target Network", "[  OK  ] Started sshd.service", "[  OK  ] Started wazuh-indexer.service", "[  OK  ] Started filebeat.service", "[  OK  ] Started wazuh-manager.service", "soc-lab login: root"],
  ["Linux version 6.8.0 (gcc 13.2.0) #1 SMP", "[  OK  ] Mounted /home", "[  OK  ] Reached target Local File Systems", "[  OK  ] Started systemd-resolved.service", "[  OK  ] Started wg-quick@wg0.service", "[  OK  ] Started sshd.service", "[  OK  ] Reached target Multi-User System", "lab login: putu"],
  ["Linux version 6.8.0 (gcc 13.2.0) #1 SMP", "[  OK  ] Mounted /srv/data", "[  OK  ] Reached target Network", "[  OK  ] Started docker.service", "[  OK  ] Started postgresql.service", "[  OK  ] Started metabase.service", "[  OK  ] Started harga-pangan.timer", "lab login: putu"],
];

function screen({ title, lines }: { title: string; lines: string[] }, accent: string, bootLines: string[] = []) {
  const c = document.createElement("canvas");
  c.width = 1230; c.height = 480;
  const g = c.getContext("2d")!; g.scale(1.5, 1.5);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  let boot = bootLines.length ? 0 : -1; // >= 0: jumlah baris boot yang sudah tampil
  let shown = 0, chars = 0, wait = 0, lastBlink = -1, wave: Uint8Array | null = null;
  // baris berawalan prompt = perintah (diketik huruf demi huruf), selain itu = output (muncul sebaris utuh)
  const promptLen = (t = "") => (t.match(/^\S+@\S+?:[^$#]*[$#] ?/) ?? [""])[0].length;
  const begin = (i: number) => { shown = i; chars = promptLen(lines[i]); wait = chars ? 6 : 2 + ((Math.random() * 7) | 0); };
  begin(0);
  const draw = () => {
    g.fillStyle = "#020302"; g.fillRect(0, 0, 820, 320);
    g.fillStyle = "#1b1b1b"; g.fillRect(0, 0, 820, 30);
    g.font = "16px 'JetBrains Mono', monospace"; g.fillStyle = "#9a9a9a"; g.textAlign = "center"; g.fillText(title, 410, 21); g.textAlign = "left";
    g.fillStyle = "rgba(255,255,255,.035)";
    for (let y = 30; y < 320; y += 4) g.fillRect(0, y, 820, 0.5);
    g.font = "600 19px 'JetBrains Mono', monospace";
    if (boot >= 0) {
      bootLines.slice(0, boot).forEach((t, i) => {
        const y = 58 + i * 30, ok = t.startsWith("[  OK  ]");
        g.fillStyle = "#c8c8c8"; g.fillText(t, 14, y);
        if (ok) { g.fillStyle = "#020302"; g.fillRect(14 + g.measureText("[").width, y - 16, g.measureText("  OK  ").width, 21); g.fillStyle = "#4ee06e"; g.fillText("  OK  ", 14 + g.measureText("[").width, y); }
      });
      tex.needsUpdate = true; return;
    }
    for (let i = 0; i <= shown && i < lines.length; i++) {
      const t = i < shown ? lines[i]! : lines[i]!.slice(0, chars);
      const pm = t.match(/^(\S+@\S+?:[^$#]*[$#])(.*)$/);
      const y = 58 + i * 30;
      if (pm) { g.fillStyle = "#4ee06e"; g.fillText(pm[1]!, 14, y); const w = g.measureText(pm[1]!).width; g.fillStyle = "#f4f4f4"; g.fillText(pm[2]!, 14 + w, y); }
      else { g.fillStyle = /DROP|level":1[0-9]|ERROR=[1-9]/.test(t) ? "#ff5a5f" : /PASS|OK created| open |^\[\+\]/.test(t) ? "#b9f5c4" : /^\[i\]/.test(t) ? "#ff8a8f" : "#c8c8c8"; g.fillText(t, 14, y); }
    }
    if (shown < lines.length - 1 || Math.floor(performance.now() / 500) % 2) { // kursor: diam saat mengetik, berkedip saat menunggu
      const i = Math.min(shown, lines.length - 1); g.fillStyle = "#f4f4f4"; g.fillRect(14 + g.measureText(lines[i]!.slice(0, chars)).width, 58 + i * 30 - 17, 11, 21);
    }
    if (wave) { // gelombang suara transmisi (data asli dari audio yang diputar)
      const X = 560, Y = 44, BW = 246, BH = 104;
      g.fillStyle = "rgba(2,3,2,.92)"; g.fillRect(X, Y, BW, BH); g.strokeStyle = "rgba(229,35,45,.55)"; g.lineWidth = 1; g.strokeRect(X + 0.5, Y + 0.5, BW - 1, BH - 1);
      g.font = "600 12px 'JetBrains Mono', monospace"; g.fillStyle = accent; g.fillText("● RX  voice/transmission", X + 8, Y + 16);
      g.strokeStyle = "rgba(255,255,255,.08)"; g.beginPath(); g.moveTo(X + 6, Y + 62); g.lineTo(X + BW - 6, Y + 62); g.stroke();
      g.strokeStyle = accent; g.lineWidth = 2; g.beginPath();
      const n = wave.length, step = Math.max(1, Math.floor(n / 120));
      for (let k = 0, j = 0; k < n; k += step, j++) { const x = X + 6 + (k / n) * (BW - 12), y = Y + 62 + ((wave[k]! - 128) / 128) * 36; if (j) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    }
    tex.needsUpdate = true;
  };
  draw();
  return {
    tex,
    /** ganti isi layar lalu ketik dari awal (dipakai saat kamera masuk) */
    take(next: string[]) { boot = -1; lines = next; begin(0); wait = 0; draw(); },
    /** tampilkan semua baris sekarang juga (perangkat lambat belum sempat selesai mengetik) */
    flush() { shown = lines.length - 1; chars = lines[shown]!.length; draw(); },
    setWave(d: Uint8Array | null) { if (!d && !wave) return; wave = d; if (!d) draw(); },
    step(): boolean {
      if (boot >= 0) { if (++boot > bootLines.length + 5) { boot = -1; begin(0); } draw(); return false; }
      if (wave) { draw(); }
      if (shown >= lines.length - 1) { // selesai: kursor berkedip sekitar 5 detik, lalu mulai lagi dari layar kosong
        const blink = Math.floor(performance.now() / 500) % 2; if (blink !== lastBlink) { lastBlink = blink; draw(); }
        if (++wait >= 100) { begin(0); draw(); }
        return false;
      }
      if (wait > 0) { wait--; return false; }
      const line = lines[shown]!, cmd = promptLen(line) > 0;
      chars = cmd ? chars + 1 + ((Math.random() * 2) | 0) : line.length;
      if (chars >= line.length) { begin(shown + 1); if (shown >= lines.length - 1) { chars = lines[shown]!.length; wait = 0; } }
      draw(); return cmd;
    },
  };
}

export function startIntro(canvas: HTMLCanvasElement, { accent, onDone, onLit }: IntroOpts) {
  const mobile = matchMedia("(max-width: 700px)").matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: "high-performance" });
  let dpr = Math.min(devicePixelRatio, mobile ? 1.25 : 1.5); renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  scene.background = null; renderer.setClearColor(0x000000, 0);
  // latar: hujan karakter ASCII/hex (efek generik ala cmatrix), warna aksen tema
  const rain = document.createElement("canvas"); rain.className = "intro-rain"; rain.setAttribute("aria-hidden", "true");
  canvas.parentElement!.insertBefore(rain, canvas);
  const rg = rain.getContext("2d")!; const FS = mobile ? 13 : 15; let drops: number[] = [];
  const CH = "0123456789abcdef{}[]<>/\\|=+-*#$%&@!?;:ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const sizeRain = () => { rain.width = innerWidth; rain.height = innerHeight; drops = Array.from({ length: Math.ceil(innerWidth / FS) }, () => Math.random() * (innerHeight / FS) * 1.2 - 10); rg.fillStyle = "#040405"; rg.fillRect(0, 0, rain.width, rain.height); };
  sizeRain(); addEventListener("resize", sizeRain);
  let cutY = innerHeight;
  const stepRain = () => {
    rg.fillStyle = "rgba(4,4,5,0.09)"; rg.fillRect(0, 0, rain.width, rain.height);
    rg.font = `${FS}px 'JetBrains Mono', monospace`;
    drops.forEach((d, i) => {
      const ch = CH[(Math.random() * CH.length) | 0]!, x = i * FS, y = d * FS;
      rg.fillStyle = "#4a3a3b"; rg.fillText(ch, x, y - FS);
      rg.fillStyle = Math.random() < 0.12 ? "#ffe3e4" : accent; rg.fillText(ch, x, y);
      drops[i] = y > cutY && Math.random() > 0.95 ? 0 : d + 1;
    });
    // pudar halus ~80 px di atas batas (papan meja), lalu bersih di bawahnya
    const fade = rg.createLinearGradient(0, cutY - 80, 0, cutY);
    fade.addColorStop(0, "rgba(4,4,5,0)"); fade.addColorStop(1, "rgba(4,4,5,1)");
    rg.fillStyle = fade; rg.fillRect(0, cutY - 80, rain.width, 80);
    rg.fillStyle = "#040405"; rg.fillRect(0, cutY, rain.width, rain.height - cutY);
  };
  scene.fog = new Fog(0x040405, 5, 14);
  const camera = new PerspectiveCamera(mobile ? 74 : 50, 1, 0.05, 50);
  const look = new Vector3(0, mobile ? 0.95 : 0.78, -0.6);
  const start = new Vector3(0, mobile ? 1.72 : 1.6, mobile ? 4.6 : 3.7);
  camera.position.copy(start);

  // lantai grid
  const grid = new GridHelper(24, 48, new Color(accent), 0x1a1414);
  const gm = grid.material as unknown as { transparent: boolean; opacity: number };
  gm.transparent = true; gm.opacity = 0.0; grid.visible = false;
  grid.position.y = 0.001;
  scene.add(grid);
  // lantai ruang server: ubin raised-floor 60 cm, tepi bevel, panel berlubang (perforated)
  const tc = document.createElement("canvas"); tc.width = tc.height = 256; const tg = tc.getContext("2d")!;
  tg.fillStyle = "#2a2b31"; tg.fillRect(0, 0, 256, 256);
  tg.fillStyle = "#050506"; tg.fillRect(0, 0, 256, 4); tg.fillRect(0, 0, 4, 256);
  tg.fillStyle = "#44464e"; tg.fillRect(4, 4, 248, 3); tg.fillRect(4, 4, 3, 248);
  tg.fillStyle = "#0a0a0c"; for (let y = 40; y < 220; y += 12) for (let x = 40; x < 220; x += 12) { tg.beginPath(); tg.arc(x, y, 3, 0, 7); tg.fill(); }
  const tileTex = new CanvasTexture(tc); tileTex.colorSpace = SRGBColorSpace; tileTex.wrapS = tileTex.wrapT = RepeatWrapping; tileTex.repeat.set(50, 50); tileTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // lantai memudar jadi tembus pandang di belakang rak, supaya hujan karakter di belakang adegan terlihat turun sampai setinggi meja
  const fc = document.createElement("canvas"); fc.width = fc.height = 1024; const fgc = fc.getContext("2d")!;
  const fgr = fgc.createRadialGradient(512, 512, 0, 512, 512, 512); // 1024 px = 30 m; 2,6 m -> 4,2 m dari tengah
  fgr.addColorStop(0, "#fff"); fgr.addColorStop(3.0 / 15, "#fff"); fgr.addColorStop(4.6 / 15, "#000"); fgr.addColorStop(1, "#000");
  fgc.fillStyle = fgr; fgc.fillRect(0, 0, 1024, 1024);
  const floor = new Mesh(new PlaneGeometry(30, 30), new MeshStandardMaterial({ map: tileTex, color: 0xd0d0d8, roughness: 0.5, metalness: 0.35, alphaMap: new CanvasTexture(fc), transparent: true }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const dark = new MeshStandardMaterial({ color: 0x111113, roughness: 0.9, metalness: 0.1 });
  // meja: pelat hitam tipis di atas dua kaki panel
  const desk = new Mesh(new BoxGeometry(3.3, 0.06, 1.1), dark);
  desk.position.set(0, 0.76, -0.35); desk.receiveShadow = true; desk.castShadow = true; scene.add(desk);
  // Alas meja, lalu keyboard mekanikal 65%: 67 tombol = 2 InstancedMesh (tutup tombol + cahaya di bawahnya), jadi cuma 2 draw call
  const kbd = new Group(); const kbW = 0.48, kbU = kbW / 16.4, kbR = 0.031;
  const pad = new Mesh(new BoxGeometry(1.12, 0.003, 0.4), new MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.95 })); pad.position.set(0.1, 0.7915, -0.01); pad.receiveShadow = true; scene.add(pad);
  const padEdge = new MeshBasicMaterial({ color: new Color(accent).multiplyScalar(0.45), toneMapped: false });
  for (const [w, d, x, z] of [[1.12, 0.003, 0.1, -0.208], [1.12, 0.003, 0.1, 0.188], [0.003, 0.4, -0.459, -0.01], [0.003, 0.4, 0.659, -0.01]] as const) { const m = new Mesh(new BoxGeometry(w, 0.0032, d), padEdge); m.position.set(x, 0.7916, z); scene.add(m); }
  const caseM = new Mesh(new BoxGeometry(kbW + 0.02, 0.018, kbR * 5 + 0.022), new MeshLambertMaterial({ color: 0x0a0a0d })); caseM.castShadow = true; kbd.add(caseM);
  const o1 = (n: number) => Array<number>(n).fill(1);
  const rows = [[...o1(13), 2], [1.5, ...o1(12), 1.5, 1], [1.75, ...o1(11), 2.25, 1], [2.25, ...o1(10), 1.75, 1, 1], [1.25, 1.25, 1.25, 6.25, ...o1(6)]];
  const legends = ["` 1 2 3 4 5 6 7 8 9 0 - = ←", "tab Q W E R T Y U I O P [ ] \\ del", "ctrl A S D F G H J K L ; ' enter pg", "shift Z X C V B N M , . / shift ↑ pg", "fn ⌘ alt _ alt fn ctrl ← ↓ →"].map((l) => l.split(" "));
  const keys: { x: number; z: number; w: number }[] = [];
  const lc = document.createElement("canvas"); lc.width = 1024; lc.height = 340; const lg = lc.getContext("2d")!; lg.textAlign = "center"; lg.textBaseline = "middle"; lg.fillStyle = "#fff";
  rows.forEach((row, ri) => { let u = 0; row.forEach((w, ki) => {
    const x = (u + w / 2 - 8) * kbU, z = (ri - 2) * kbR; keys.push({ x, z, w }); u += w;
    const lb = legends[ri]![ki] ?? ""; if (lb !== "_") { lg.font = `600 ${lb.length > 1 ? 17 : 30}px 'JetBrains Mono', monospace`; lg.fillText(lb, (x / (16 * kbU) + 0.5) * 1024, ((ri + 0.5) / 5) * 340); }
  }); });
  // tutup tombol: kotak yang mengecil ke atas
  const capGeo = new BoxGeometry(1, 0.012, kbR * 0.84); { const q = capGeo.attributes.position!; for (let n = 0; n < q.count; n++) if (q.getY(n) > 0) { q.setX(n, q.getX(n) * 0.84); q.setZ(n, q.getZ(n) * 0.8 - 0.001); } capGeo.computeVertexNormals(); }
  const caps = new InstancedMesh(capGeo, new MeshLambertMaterial({ color: 0x0b0b0e }), keys.length);
  const under = new InstancedMesh(new PlaneGeometry(1, kbR), new MeshBasicMaterial({ toneMapped: false }), keys.length);
  const flat = new Matrix4().makeRotationX(-Math.PI / 2), km = new Matrix4(), kcol = new Color();
  keys.forEach((k, n) => {
    caps.setMatrixAt(n, km.makeScale(k.w * kbU - 0.0036, 1, 1).setPosition(k.x, 0.0175, k.z));
    under.setMatrixAt(n, km.makeScale(k.w * kbU, 1, 1).multiply(flat).setPosition(k.x, 0.0095, k.z)); under.setColorAt(n, kcol.set(accent));
  });
  kbd.add(caps, under);
  const legTex = new CanvasTexture(lc); legTex.colorSpace = SRGBColorSpace; legTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const leg = new Mesh(new PlaneGeometry(16 * kbU, 5 * kbR), new MeshBasicMaterial({ map: legTex, color: new Color(accent).lerp(new Color(0xffffff), 0.25), transparent: true, depthWrite: false, toneMapped: false })); leg.rotation.x = -Math.PI / 2; leg.position.y = 0.0239; if (!mobile) kbd.add(leg);
  // kenop volume di pojok kanan atas
  const knob = new Mesh(new CylinderGeometry(0.0115, 0.0125, 0.018, 24), new MeshStandardMaterial({ color: 0x3a3b42, roughness: 0.3, metalness: 0.9 })); knob.position.set(7.5 * kbU, 0.018, -2 * kbR); kbd.add(knob);
  kbd.position.set(0, 0.806, 0.03); kbd.rotation.x = 0.06; scene.add(kbd);
  // kabel spiral dari keyboard ke belakang meja
  const coilPts = Array.from({ length: 181 }, (_, n) => {
    const u = n / 180, a = Math.min(1, Math.max(0, (u - 0.12) / 0.7)), end = Math.max(0, u - 0.82) / 0.18, r = 0.011 * Math.min(1, u / 0.12, (1 - u) / 0.18), th = a * Math.PI * 2 * 15;
    return new Vector3(-0.14 - 0.2 * a - 0.03 * end, 0.806 + Math.cos(th) * r, -0.075 - Math.min(1, u / 0.12) * 0.075 - 0.3 * end + Math.sin(th) * r);
  });
  const coil = new Mesh(new TubeGeometry(new CatmullRomCurve3(coilPts), 260, 0.0032, 5), new MeshLambertMaterial({ color: new Color(accent).multiplyScalar(0.3) })); if (!mobile) scene.add(coil);
  // lampu tombol: gelombang warna di sekitar warna tema, tombol yang diketik menyala putih lalu padam
  const hsl = { h: 0, s: 0, l: 0 }; new Color(accent).getHSL(hsl); const hit = new Float32Array(keys.length), white = new Color(0xffffff);
  const stepKeys = (time: number, side: number) => {
    if (side >= 0) for (let n = 0; n < 2; n++) { const pick = (Math.random() * keys.length) | 0; if (Math.sign(keys[pick]!.x) === (side ? 1 : -1)) hit[pick] = 1; }
    keys.forEach((k, n) => {
      const ph = k.x * 11 + k.z * 7 - time * 2.4, v = 0.5 + 0.5 * Math.sin(ph);
      kcol.setHSL((hsl.h + 1 + 0.045 * Math.sin(ph * 0.7 + 1)) % 1, hsl.s, 0.24 + 0.36 * v).lerp(white, hit[n]! * 0.8); under.setColorAt(n, kcol); hit[n]! *= 0.72;
    });
    under.instanceColor!.needsUpdate = true;
  };
  stepKeys(0, -1);
  const mouse = new Mesh(new CapsuleGeometry(0.03, 0.05, 4, 10), dark); mouse.rotation.x = Math.PI / 2; mouse.scale.y = 0.6; mouse.position.set(0.45, 0.8, 0.02); scene.add(mouse);
  for (const x of [-1.58, 1.58]) { const leg = new Mesh(new BoxGeometry(0.06, 0.76, 1.0), dark); leg.position.set(x, 0.38, -0.35); scene.add(leg); }

  // tiga monitor melengkung
  const screens = FEEDS.map((f) => screen(f.lines.length ? f : { ...f, lines: visitorLines() }, accent, BOOT[FEEDS.indexOf(f)]));
  const aniso = renderer.capabilities.getMaxAnisotropy(); screens.forEach((sc) => { sc.tex.anisotropy = aniso; });
  const haloTex = glowTex("190,215,255");
  const mons = new Group();
  const angles = [0.62, 0, -0.62], W = 1.12, H = 0.6;
  const glassMats: MeshBasicMaterial[] = [], monWorld: Vector3[] = [];
  screens.forEach((s, i) => {
    const m = new Group();
    const frame = new Mesh(new BoxGeometry(W + 0.05, H + 0.05, 0.035), dark);
    const glass = new Mesh(new PlaneGeometry(W, H), new MeshBasicMaterial({ map: s.tex, toneMapped: false }));
    glass.position.z = 0.022; glassMats.push(glass.material as MeshBasicMaterial);
    const stand = new Group();
    const post = new Mesh(new BoxGeometry(0.05, 0.36, 0.03), dark); post.position.set(0, -0.31, -0.07); stand.add(post);
    const neck = new Mesh(new BoxGeometry(0.11, 0.08, 0.03), dark); neck.position.set(0, -0.08, -0.045); stand.add(neck);
    const base = new Mesh(new BoxGeometry(0.26, 0.012, 0.18), dark); base.position.set(0, -0.483, -0.04); stand.add(base);
    stand.traverse((o) => { (o as Mesh).castShadow = true; });
    frame.castShadow = true;
    const halo = new Sprite(new SpriteMaterial({ map: haloTex, color: 0xbfd8ff, transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false }));
    halo.scale.set(2.3, 1.4, 1); halo.position.z = -0.06;
    void halo; m.add(frame, glass, stand); // halo sprite dilepas: tampak sebagai trapesium terang di sela monitor
    if (i === 1) { // webcam generik di atas monitor tengah: badan, lensa kaca, LED merah, klip
      const cam = new Group();
      const body = new Mesh(new BoxGeometry(0.11, 0.034, 0.034), dark); cam.add(body);
      const ring = new Mesh(new CylinderGeometry(0.013, 0.013, 0.006, 20), new MeshStandardMaterial({ color: 0x2a2b30, roughness: 0.3, metalness: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.z = 0.018; cam.add(ring);
      const lens = new Mesh(new CylinderGeometry(0.008, 0.008, 0.003, 20), new MeshStandardMaterial({ color: 0x05070c, roughness: 0.05, metalness: 0.9, emissive: 0x0a1020 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.021; cam.add(lens);
      const rec = new Mesh(new PlaneGeometry(0.005, 0.005), new MeshBasicMaterial({ color: new Color(accent).getHex(), toneMapped: false })); rec.position.set(0.035, 0, 0.0175); cam.add(rec);
      const clip = new Mesh(new BoxGeometry(0.04, 0.012, 0.05), dark); clip.position.set(0, -0.02, -0.012); cam.add(clip);
      cam.scale.setScalar(1.35); cam.position.set(0, H / 2 + 0.05, 0.006); m.add(cam);
    }
    const a = angles[i]!;
    const half = W / 2 + 0.03, sx = Math.sign(-a);
    m.position.set(a === 0 ? 0 : sx * (half + half * Math.cos(a)), 1.28, -0.62 + (a === 0 ? 0 : half * Math.sin(Math.abs(a))));
    m.rotation.y = a; monWorld.push(m.position.clone());
    mons.add(m);
  });
  scene.add(mons);

  // siluet berhoodie dari belakang: badan & tudung dari profil putar (lathe), sedikit membungkuk
  const knit = document.createElement("canvas"); knit.width = knit.height = 128;
  const kg = knit.getContext("2d")!; kg.fillStyle = "#808080"; kg.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) { const v = 110 + ((x + y * 3) % 8) * 6 + Math.random() * 40; kg.fillStyle = `rgb(${v},${v},${v})`; kg.fillRect(x, y, 2, 1); }
  const knitTex = new CanvasTexture(knit); knitTex.wrapS = knitTex.wrapT = RepeatWrapping; knitTex.repeat.set(10, 6);
  const cloth = new MeshLambertMaterial({ color: 0x2d2d33, bumpMap: knitTex, bumpScale: 0.9 });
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
  const rib = new MeshLambertMaterial({ color: 0x19191d, bumpMap: knitTex, bumpScale: 1.4 });
  // torso ramping berbentuk V (pinggang kecil, bahu lebar), bukan tong
  const bodyProfile = [[0, 0], [0.245, 0.0], [0.235, 0.1], [0.25, 0.26], [0.29, 0.44], [0.315, 0.57], [0.3, 0.66], [0.22, 0.73], [0.11, 0.78], [0.0, 0.79]].map(([x, y]) => new Vector2(x!, y!));
  const body = new Mesh(folds(new LatheGeometry(bodyProfile, 56), 0.02), cloth); body.position.y = 0.66; body.scale.set(1.18, 1, 0.66); body.rotation.x = -0.14;
  // rib bawah hoodie + kerah tempat tudung menyambung
  const hem = new Mesh(new CylinderGeometry(0.25, 0.25, 0.07, 40, 1, true), rib); hem.position.set(0, 0.69, 0); hem.scale.set(1.18, 1, 0.66);
  // Bahu dan tudung dibentuk dari irisan elips bertumpuk: [tinggi, setengah lebar, setengah tebal, geser z]
  const loft = (rings: number[][], seg: number, wob: number, back = 0) => {
    const pts: number[] = [], uv: number[] = [], idx: number[] = [], M = 7;
    const curve = new CatmullRomCurve3(rings.map(([y, x]) => new Vector3(x!, y!, 0))), depth = new CatmullRomCurve3(rings.map(([, , d, z]) => new Vector3(d!, z!, 0)));
    const rows = (rings.length - 1) * M;
    for (let a = 0; a <= rows; a++) {
      const p = curve.getPoint(a / rows), q = depth.getPoint(a / rows), low = 1 - a / rows;
      for (let b = 0; b <= seg; b++) {
        const th = (b / seg) * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th);
        const k = 1 + wob * (0.35 + low) * (Math.sin(th * 5 + p.y * 14) * 0.6 + Math.sin(th * 9 - p.y * 23) * 0.4);
        pts.push(p.x * sn * k, p.y - back * low * low * Math.max(0, cs), q.x * cs * k + q.y); uv.push(b / seg, a / rows);
        if (a < rows && b < seg) { const n = a * (seg + 1) + b; idx.push(n, n + 1, n + seg + 1, n + 1, n + seg + 2, n + seg + 1); }
      }
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const shoulders = [new Mesh(loft([[1.0, 0.36, 0.2, 0], [1.12, 0.41, 0.215, 0], [1.21, 0.425, 0.21, 0], [1.285, 0.385, 0.2, 0], [1.335, 0.3, 0.19, 0], [1.375, 0.215, 0.18, -0.01], [1.42, 0.16, 0.15, -0.02]], 48, 0.018), cloth)];
  // tudung: tepi bawah melebar dan jatuh di punggung, menyempit di leher, puncak sedikit meruncing ke belakang
  const hood = new Mesh(loft([[-0.075, 0.262, 0.25, 0.02], [-0.02, 0.25, 0.245, 0.02], [0.04, 0.222, 0.225, 0.01], [0.12, 0.222, 0.232, 0], [0.21, 0.226, 0.24, 0], [0.3, 0.208, 0.228, 0.01], [0.375, 0.165, 0.19, 0.03], [0.425, 0.1, 0.125, 0.055], [0.448, 0.0, 0.0, 0.075]], 56, 0.022, 0.075), cloth);
  hood.position.set(0, 1.4, -0.03);
    // lengan ditekuk: bahu -> siku -> tangan di keyboard (koordinat lokal figur, skala 0.7)
  const limb = (a: Vector3, b: Vector3, r: number, mat: MeshStandardMaterial | MeshPhysicalMaterial | MeshLambertMaterial) => {
    const m = new Mesh(new CapsuleGeometry(r, a.distanceTo(b), 6, r > 0.04 ? 26 : 10), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m;
  };
  const skin = new MeshLambertMaterial({ color: 0x3d271d }), gloveMat = new MeshLambertMaterial({ color: 0x08080a });
  // tangan: telapak pipih + empat jari menekuk ke tombol + jempol, dengan sarung tangan tanpa jari (satuan meter dunia, depan = -z)
  const handGeo = (sx: number) => {
    const parts: BufferGeometry[] = [], glove: BufferGeometry[] = [];
    const seg = (a: Vector3, b: Vector3, rad: number, to = parts) => { const m = limb(a, b, rad, skin); m.updateMatrix(); to.push(m.geometry.applyMatrix4(m.matrix)); };
    const palm = new SphereGeometry(1, 20, 14); palm.scale(0.04, 0.017, 0.048); palm.translate(0, 0, -0.042); glove.push(palm);
    [[-0.029, 0.9], [-0.01, 1.06], [0.01, 1], [0.028, 0.8]].forEach(([fx, len]) => {
      const x = sx * fx!, l = len!, k0 = new Vector3(x, 0.004, -0.07), k1 = new Vector3(x * 1.12, 0.011, -0.07 - 0.032 * l), k2 = new Vector3(x * 1.16, 0.0, -0.07 - 0.054 * l), k3 = new Vector3(x * 1.16, -0.015, -0.07 - 0.062 * l);
      seg(k0, k0.clone().lerp(k1, 0.6), 0.0098, glove); seg(k0, k1, 0.0084); seg(k1, k2, 0.0078); seg(k2, k3, 0.007);
    });
    seg(new Vector3(-sx * 0.03, -0.002, -0.03), new Vector3(-sx * 0.048, -0.007, -0.062), 0.0095); seg(new Vector3(-sx * 0.048, -0.007, -0.062), new Vector3(-sx * 0.046, -0.014, -0.086), 0.008);
    return [mergeGeometries(parts, false)!, mergeGeometries(glove, false)!] as const;
  };
  const arms: Mesh[] = [];
  for (const sx of [-1, 1]) {
    const sh = new Vector3(sx * 0.345, 1.2, -0.02), el = new Vector3(sx * 0.49, 1.12, -0.24), wr = new Vector3(sx * 0.2, 1.215, -0.585);
    const upper = limb(sh, el, 0.078, cloth), fore = limb(el, wr.clone().lerp(el, 0.12), 0.064, cloth);
    const cuff = limb(wr.clone().add(new Vector3(sx * 0.03, -0.006, 0.055)), wr, 0.052, rib);
    const [fingers, glove] = handGeo(sx), hand = new Mesh(fingers, skin); hand.add(new Mesh(glove, gloveMat)); hand.scale.setScalar(1 / 0.7); hand.position.copy(wr).add(new Vector3(-sx * 0.012, -0.004, -0.03)); hand.rotation.y = sx * 0.2;
    arms.push(upper, fore, cuff, hand);
  }
  const armY = arms.map((a) => a.position.y);
  const seat = new Mesh(new BoxGeometry(0.62, 0.06, 0.6), dark); seat.position.y = 0.62;
  const back = new Mesh(new BoxGeometry(0.5, 0.42, 0.05), dark); back.position.set(0, 0.9, 0.3); back.rotation.x = 0.08;
  const post = new Mesh(new CylinderGeometry(0.025, 0.03, 0.5, 10), dark); post.position.y = 0.36;
  // kaki kursi bintang 5 dengan roda kastor
  const chairBase: Mesh[] = [];
  const hub = new Mesh(new CylinderGeometry(0.06, 0.07, 0.06, 14), dark); hub.position.y = 0.09; chairBase.push(hub);
  const wheelMat = new MeshStandardMaterial({ color: 0x1a1a1d, roughness: 0.6, metalness: 0.3 });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3, cx = Math.cos(a), cz = Math.sin(a);
    const leg = new Mesh(new BoxGeometry(0.34, 0.035, 0.055), dark); leg.position.set(cx * 0.19, 0.075, cz * 0.19); leg.rotation.y = -a; leg.rotation.z = 0; chairBase.push(leg);
    const wheel = new Mesh(new CylinderGeometry(0.035, 0.035, 0.03, 12), wheelMat); wheel.rotation.x = Math.PI / 2; wheel.rotation.y = -a; wheel.position.set(cx * 0.34, 0.035, cz * 0.34); chairBase.push(wheel);
    const fork = new Mesh(new CylinderGeometry(0.008, 0.008, 0.04, 6), dark); fork.position.set(cx * 0.34, 0.065, cz * 0.34); chairBase.push(fork);
  }
  const arm = [-1, 1].map((sx) => { const m = new Mesh(new BoxGeometry(0.05, 0.03, 0.3), dark); m.position.set(sx * 0.34, 0.86, 0.06); return m; });
  const armPost = [-1, 1].map((sx) => { const m = new Mesh(new BoxGeometry(0.03, 0.22, 0.03), dark); m.position.set(sx * 0.34, 0.74, 0.12); return m; });
  fig.add(body, hem, ...shoulders, hood, ...arms, seat, back, post, ...chairBase, ...arm, ...armPost);
  fig.traverse((o) => { (o as Mesh).castShadow = true; });
  fig.position.set(0, 0, 0.5); fig.scale.setScalar(0.7);
  scene.add(fig);

  // dua rak server (kiri menghadap depan, kanan menghadap samping), LED berkedip
  const leds: Mesh[] = [];
  const ledCol = [0x3dff7a, 0x3dff7a, 0x3dff7a, 0xffb020, new Color(accent).getHex()];
  const metal = new MeshStandardMaterial({ color: 0x1d1e23, roughness: 0.45, metalness: 0.55, emissive: 0x0b0b0e });
  const unitMat = new MeshStandardMaterial({ color: 0x2a2b31, roughness: 0.35, metalness: 0.6, emissive: 0x15161b });
  const stripMat = new MeshBasicMaterial({ color: new Color(accent), toneMapped: false });
  const ventMatR = new MeshStandardMaterial({ color: 0x0e0e11, roughness: 0.9 });
  // panel depan rak: drive bay, ventilasi, port jaringan. Satu tekstur dipakai semua rak (satu draw call per rak)
  const panelTex = (() => {
    const c = document.createElement("canvas"); c.width = 432; c.height = 1224; const g = c.getContext("2d")!;
    const U = 136; // 1 unit = 0,17 m
    for (let u = 0; u < 9; u++) {
      const y = u * U + 16, h = U - 32;
      const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "#34363e"); gr.addColorStop(0.12, "#22232a"); gr.addColorStop(1, "#131419");
      g.fillStyle = "#050506"; g.fillRect(0, u * U, 432, U); g.fillStyle = gr; g.fillRect(4, y, 424, h);
      g.fillStyle = "#4a4d57"; for (const sx of [12, 416]) for (const sy of [y + 14, y + h - 14]) { g.beginPath(); g.arc(sx, sy, 3.5, 0, 7); g.fill(); }
      if (u % 3 === 0) for (let k = 0; k < 6; k++) { // drive bay
        const x = 28 + k * 40; g.fillStyle = "#08080a"; g.fillRect(x, y + 12, 36, h - 24); g.fillStyle = "#2f313a"; g.fillRect(x + 3, y + 15, 30, h - 30);
        g.fillStyle = "#0b0b0e"; for (let v = 0; v < 5; v++) g.fillRect(x + 8, y + 24 + v * 10, 20, 4);
      } else if (u % 3 === 1) for (let k = 0; k < 12; k++) for (let q = 0; q < 2; q++) { // switch
        const x = 28 + k * 20; g.fillStyle = "#4b4e58"; g.fillRect(x, y + 20 + q * 32, 17, 24); g.fillStyle = "#040405"; g.fillRect(x + 3, y + 24 + q * 32, 11, 14);
      } else for (let k = 0; k < 24; k++) for (let q = 0; q < 6; q++) { // ventilasi
        g.fillStyle = "#040405"; g.beginPath(); g.arc(34 + k * 10 + (q % 2) * 5, y + 20 + q * 13, 3.6, 0, 7); g.fill();
      }
    }
    const tx = new CanvasTexture(c); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 4; return tx;
  })();
  const panelMat = new MeshStandardMaterial({ map: panelTex, roughness: 0.45, metalness: 0.35, emissive: 0xffffff, emissiveMap: panelTex, emissiveIntensity: 0.5 });
  // semua LED rak dibagi ke 14 kelompok (hijau/kuning/aksen) yang berkedip sendiri-sendiri; tiap kelompok digabung jadi satu draw call
  const ledGroups = [...Array<number>(8).fill(ledCol[0]!), ...Array<number>(3).fill(ledCol[3]!), ...Array<number>(3).fill(ledCol[4]!)].map((c) => ({ m: new MeshBasicMaterial({ color: c, toneMapped: false }), c: new Color(c), on: true }));
  const ledPick = (i: number) => { const r = (Math.random() * 97) | 0; return ledGroups[i < 3 ? r % 8 : i === 3 ? 8 + (r % 3) : 11 + (r % 3)]!.m; };
  const makeRack = (x: number, z: number, rotY: number) => {
    const rack = new Group();
    const rb = new Mesh(new BoxGeometry(0.6, 1.9, 0.6), metal); rb.position.y = 0.95; rb.castShadow = true; rack.add(rb);
    for (let u = 0; u < 9; u++) {
      const unit = new Mesh(new BoxGeometry(0.54, 0.13, 0.01), unitMat); unit.position.set(0, 0.35 + u * 0.17, 0.301); rack.add(unit);
      for (let k = 0; k < 4; k++) {
        const led = new Mesh(new PlaneGeometry(0.016, 0.016), ledPick((u + k * 3 + (x > 0 ? 1 : 0)) % ledCol.length));
        led.position.set(0.17 + k * 0.03, 0.35 + u * 0.17, 0.311); rack.add(led);
      }
    }
    const front = new Mesh(new PlaneGeometry(0.54, 1.53), panelMat); front.position.set(0, 1.03, 0.3085); rack.add(front);
    // garis lampu tipis di tepi depan + panel ventilasi atas/bawah, supaya siluet rak terbaca di ruang gelap
    for (const sx of [-1, 1]) { const st = new Mesh(new BoxGeometry(0.008, 1.8, 0.008), stripMat); st.position.set(sx * 0.296, 0.95, 0.305); rack.add(st); }
    const top = new Mesh(new BoxGeometry(0.54, 0.16, 0.01), ventMatR); top.position.set(0, 1.78, 0.301); rack.add(top);
    const bot = new Mesh(new BoxGeometry(0.54, 0.2, 0.01), ventMatR); bot.position.set(0, 0.14, 0.301); rack.add(bot);
    rack.position.set(x, 0, z); rack.rotation.y = rotY; scene.add(rack); return rack;
  };
  // dua rak di tiap sisi, simetris, menghadap sedikit ke tengah
  makeRack(-2.3, -0.6, 0.38); makeRack(-1.9, -1.45, 0.3);
  makeRack(2.3, -0.6, -0.38); makeRack(1.9, -1.45, -0.3);
  // sisi luar: barisan rak berlanjut ke arah kamera seperti lorong pusat data.
  if (!mobile) {
    for (const sx of [-1, 1]) { makeRack(sx * 2.85, 0.1, -sx * 0.62); makeRack(sx * 3.2, 0.78, -sx * 0.8); }
  }


  // PC tower di lantai kanan meja: kaca samping menghadap kamera, kipas RGB + GPU terlihat
  const tower = new Group();
  const tb = new Mesh(new BoxGeometry(0.24, 0.5, 0.48), metal); tb.position.y = 0.25; tb.castShadow = true; tower.add(tb);
  const inside = new Mesh(new PlaneGeometry(0.42, 0.44), new MeshStandardMaterial({ color: 0x050506, roughness: 0.8 })); inside.rotation.y = -Math.PI / 2; inside.position.set(-0.1, 0.26, 0); tower.add(inside);
  const fanMat = new MeshBasicMaterial({ color: new Color(accent), toneMapped: false });
  const fans: Mesh[] = [];
  for (const z of [-0.12, 0.12]) { const ring = new Mesh(new TorusGeometry(0.055, 0.006, 8, 32), fanMat); ring.rotation.y = -Math.PI / 2; ring.position.set(-0.105, 0.36, z); tower.add(ring); fans.push(ring); }
  const gpu = new Mesh(new BoxGeometry(0.03, 0.05, 0.3), new MeshStandardMaterial({ color: 0x1a1a1e, metalness: 0.6, roughness: 0.35 })); gpu.position.set(-0.09, 0.2, -0.02); tower.add(gpu);
  const gpuLine = new Mesh(new PlaneGeometry(0.28, 0.006), fanMat); gpuLine.rotation.y = -Math.PI / 2; gpuLine.position.set(-0.106, 0.19, -0.02); tower.add(gpuLine);
  const glassP = new Mesh(new PlaneGeometry(0.44, 0.46), new MeshStandardMaterial({ color: 0x223344, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.9 })); glassP.rotation.y = -Math.PI / 2; glassP.position.set(-0.121, 0.26, 0); tower.add(glassP);
  const strip = new Mesh(new PlaneGeometry(0.01, 0.42), fanMat); strip.position.set(0.0, 0.26, 0.241); tower.add(strip);
  tower.rotation.y = Math.PI / 2 + 0.35; // sisi kaca menghadap kamera
  tower.position.set(1.05, 0, -0.05); scene.add(tower);
  // kabel dari PC naik ke meja (ke monitor)
  for (let k = 0; k < 3; k++) { const c = new CatmullRomCurve3([[1.0, 0.45, -0.2 - k * 0.03], [0.95, 0.5, -0.65], [0.6 + k * 0.1, 0.6, -0.85], [0.3 - k * 0.3, 0.78, -0.82]].map(([a, b, cz]) => new Vector3(a, b, cz))); scene.add(new Mesh(new TubeGeometry(c, 40, 0.008, 6), metal)); }
  // kotak UPS di bawah meja kiri, biar seimbang
  const ups = new Mesh(new BoxGeometry(0.4, 0.22, 0.3), metal); ups.position.set(-0.95, 0.11, -0.5); scene.add(ups);
  const upsLed = new Mesh(new PlaneGeometry(0.02, 0.02), new MeshBasicMaterial({ color: 0x3dff7a, toneMapped: false })); upsLed.position.set(-0.85, 0.16, -0.349); scene.add(upsLed); leds.push(upsLed);

  // kabel: banyak, beberapa warna (hitam, biru LAN, kuning, merah), dari rak menyusur lantai ke PC/UPS
  const cm = (c: number, e = 0) => new MeshStandardMaterial({ color: c, roughness: 0.4, metalness: 0.25, emissive: c, emissiveIntensity: e });
  const cols = [cm(0x26262c), cm(0x1e4fa8, 0.12), cm(0x26262c), cm(new Color(accent).getHex(), 0.18), cm(0xc9a227, 0.1), cm(0x26262c), cm(0x1e4fa8, 0.12), cm(0x3a3a42)];
  const flows: CatmullRomCurve3[] = []; // jalur yang dilewati titik cahaya
  const cable = (pts: number[][], mat: MeshStandardMaterial, r = 0.011) => {
    const c = new CatmullRomCurve3(pts.map(([a, b, cz]) => new Vector3(a, b, cz)));
    const m = new Mesh(new TubeGeometry(c, 28, r, 6), mat); m.receiveShadow = true; scene.add(m); if (r !== 0.009) flows.push(c); // kabel di balik meja tidak kelihatan
  };
  for (let k = 0; k < 8; k++) {
    const o = (k - 3.5) * 0.028, h = 0.25 + k * 0.07;
    cable([[-2.12, h, -0.6], [-2.0, 0.015, -0.32 + o], [-1.55, 0.015, -0.12 + o * 1.4], [-1.15, 0.015, -0.2 + o], [-1.0, 0.06 + k * 0.012, -0.4]], cols[k]!);
    cable([[2.12, h, -0.6], [1.9, 0.015, 0.06 + o], [1.45, 0.015, 0.12 + o * 1.4], [1.12, 0.015, -0.02 + o], [1.07, 0.08 + k * 0.03, -0.32]], cols[(k + 3) % cols.length]!);
  }
  for (let k = 0; k < 7; k++) {
    const x = -1.2 + k * 0.4;
    cable([[x, 0.77, -0.86], [x + 0.04, 0.45, -0.93], [x + 0.08 * (k % 2 ? 1 : -1), 0.015, -0.82], [x * 0.55, 0.015, -0.55]], cols[(k * 2) % cols.length]!, 0.009);
  }
  // 3b: jalur kabel tangga di langit-langit + kabel menjuntai ke atap rak
  {
    const rails = [-1, 1].map((sz) => { const m = new Mesh(new BoxGeometry(4.9, 0.03, 0.02), metal); m.position.set(0, 2.62, -1.05 + sz * 0.11); return m; });
    rails.forEach((m) => scene.add(m));
    for (let k = 0; k < 20; k++) { const r = new Mesh(new BoxGeometry(0.02, 0.02, 0.22), metal); r.position.set(-2.4 + k * 0.25, 2.62, -1.05); scene.add(r); }
    for (const [rx, rz] of [[-2.3, -0.6], [-1.9, -1.45], [2.3, -0.6], [1.9, -1.45]] as const) {
      for (let k = 0; k < 3; k++) {
        const o = (k - 1) * 0.06;
        cable([[rx * 0.92 + o, 2.62, -1.05 + o], [rx * 0.97 + o, 2.35 - k * 0.05, (rz - 1.05) / 2], [rx + o * 0.5, 1.92, rz]], cols[(k * 3 + (rx > 0 ? 1 : 0)) % cols.length]!, 0.01);
      }
    }
    // kabel kendur yang menggantung di antara rak
    for (let k = 0; k < 4; k++) { const x0 = -2.2 + k * 1.1; cable([[x0, 2.6, -1.0], [x0 + 0.55, 2.38 - (k % 2) * 0.06, -1.02], [x0 + 1.1, 2.6, -1.0]], cols[(k * 2 + 1) % cols.length]!, 0.008); }
  }

  const wallMats: (MeshStandardMaterial | MeshBasicMaterial)[] = []; // papan & jendela: ikut gelap saat lampu belum menyala
  // 1: dinding investigasi (papan gabus, kertas, foto, catatan, benang merah) — isi dari lab sendiri
  {
    const bc = document.createElement("canvas"); bc.width = 1024; bc.height = 620; const b = bc.getContext("2d")!;
    const cg = b.createLinearGradient(0, 0, 1024, 620); cg.addColorStop(0, "#7a5a36"); cg.addColorStop(1, "#5e4327"); b.fillStyle = cg; b.fillRect(0, 0, 1024, 620);
    for (let k = 0; k < 2600; k++) { b.fillStyle = `rgba(${Math.random() < 0.5 ? "30,18,8" : "160,120,80"},${Math.random() * 0.25})`; b.fillRect(Math.random() * 1024, Math.random() * 620, 2, 2); }
    b.strokeStyle = "#2a1c0e"; b.lineWidth = 18; b.strokeRect(9, 9, 1006, 602);
    type Card = { x: number; y: number; w: number; h: number; r: number; bg: string; lines: string[]; fg?: string };
    const cards: Card[] = [
      { x: 70, y: 60, w: 210, h: 150, r: -0.05, bg: "#efeae0", lines: ["NETWORK MAP", "10.10.10.0/24", "gw  .12  wg0", "mon .13", "svc .14"] },
      { x: 360, y: 48, w: 190, h: 120, r: 0.04, bg: "#f6f1e6", lines: ["T1110.001", "ssh brute force", "rule: sshd"] },
      { x: 640, y: 70, w: 230, h: 140, r: -0.03, bg: "#efeae0", lines: ["dbt build", "fct_harga", "PASS not_null", "PASS unique"] },
      { x: 110, y: 330, w: 200, h: 140, r: 0.06, bg: "#f6f1e6", lines: ["egress test", "nft drop :4444", "post-mortem #3"] },
      { x: 420, y: 300, w: 150, h: 150, r: -0.07, bg: "#d9d4ca", lines: [] },
      { x: 680, y: 330, w: 220, h: 130, r: 0.05, bg: "#efeae0", lines: ["T1059.004", "unix shell", "detected?  ?"] },
    ];
    const notes = [[300, 220, "#f2d64b", "who?"], [560, 210, "#f29f4b", "MTTD?"], [860, 250, "#f2d64b", "restic ok"], [320, 500, "#9fe07a", "assume breach"]] as const;
    const pins: [number, number][] = [];
    for (const c of cards) {
      b.save(); b.translate(c.x + c.w / 2, c.y + c.h / 2); b.rotate(c.r);
      b.fillStyle = "rgba(0,0,0,.35)"; b.fillRect(-c.w / 2 + 6, -c.h / 2 + 8, c.w, c.h);
      b.fillStyle = c.bg; b.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      if (!c.lines.length) { // "foto": siluet berhoodie generik
        b.fillStyle = "#1a1a1c"; b.fillRect(-c.w / 2 + 12, -c.h / 2 + 12, c.w - 24, c.h - 40);
        b.fillStyle = "#3a3a40"; b.beginPath(); b.arc(0, -8, 30, Math.PI, 0); b.lineTo(36, 40); b.lineTo(-36, 40); b.fill();
        b.fillStyle = "#c0222a"; b.font = "700 16px 'JetBrains Mono', monospace"; b.textAlign = "center"; b.fillText("UNKNOWN", 0, c.h / 2 - 10); b.textAlign = "left";
      } else {
        b.fillStyle = "#1d1a15"; b.font = "700 19px 'Courier New', monospace";
        c.lines.forEach((l, k) => { b.fillStyle = k === 0 ? "#8f1219" : "#1d1a15"; b.fillText(l, -c.w / 2 + 14, -c.h / 2 + 30 + k * 26); });
      }
      b.restore(); pins.push([c.x + c.w / 2, c.y + 10]);
    }
    for (const [x, y, col, txt] of notes) { b.save(); b.translate(x, y); b.rotate((x % 7 - 3) * 0.03); b.fillStyle = col; b.fillRect(-55, -40, 110, 80); b.fillStyle = "#2a2310"; b.font = "700 18px 'Courier New', monospace"; b.textAlign = "center"; b.fillText(txt, 0, 6); b.restore(); }
    b.strokeStyle = "#c0141c"; b.lineWidth = 3; b.shadowColor = "rgba(0,0,0,.5)"; b.shadowBlur = 3; b.shadowOffsetY = 2;
    for (const [a, c] of [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [1, 4], [2, 5]] as const) { b.beginPath(); b.moveTo(pins[a]![0], pins[a]![1]); b.lineTo(pins[c]![0], pins[c]![1]); b.stroke(); }
    b.shadowBlur = 0; b.shadowOffsetY = 0;
    for (const [x, y] of pins) { b.fillStyle = "#e0262e"; b.beginPath(); b.arc(x, y, 7, 0, 7); b.fill(); b.fillStyle = "rgba(255,255,255,.6)"; b.beginPath(); b.arc(x - 2, y - 2, 2, 0, 7); b.fill(); }
    const btex = new CanvasTexture(bc); btex.colorSpace = SRGBColorSpace; btex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // foto di papan = foto profil situs (public/me.jpg), ditempel di kartu foto setelah gambarnya termuat
    { const pc = cards.find((c) => !c.lines.length)!; const img = new Image();
      img.onload = () => {
        b.save(); b.translate(pc.x + pc.w / 2, pc.y + pc.h / 2); b.rotate(pc.r);
        const pw = pc.w - 24, ph = pc.h - 40, sc = Math.max(pw / img.width, ph / img.height), sw = pw / sc, sh = ph / sc;
        b.drawImage(img, (img.width - sw) / 2, (img.height - sh) * 0.25, sw, sh, -pc.w / 2 + 12, -pc.h / 2 + 12, pw, ph);
        b.fillStyle = pc.bg; b.fillRect(-pc.w / 2, pc.h / 2 - 28, pc.w, 28);
        b.fillStyle = "#c0222a"; b.font = "700 15px 'JetBrains Mono', monospace"; b.textAlign = "center"; b.fillText("SUBJECT", 0, pc.h / 2 - 10); b.textAlign = "left";
        b.restore();
        const [px, py] = pins[cards.indexOf(pc)]!; b.fillStyle = "#e0262e"; b.beginPath(); b.arc(px, py, 7, 0, 7); b.fill();
        btex.needsUpdate = true;
      };
      img.src = "/me.jpg"; }
    const board = new Mesh(new PlaneGeometry(1.5, 0.91), new MeshStandardMaterial({ map: btex, roughness: 0.95, emissive: 0xffffff, emissiveMap: btex, emissiveIntensity: 0.16 })); wallMats.push(board.material);
    board.position.set(0.3, 2.08, -1.55); scene.add(board);
  }

  // 2: jendela dengan kerai, lampu kota malam di baliknya
  {
    const wc = document.createElement("canvas"); wc.width = 512; wc.height = 560; const w = wc.getContext("2d")!;
    const sky = w.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, "#05070f"); sky.addColorStop(1, "#1a1424"); w.fillStyle = sky; w.fillRect(0, 0, 512, 560);
    for (let k = 0; k < 14; k++) { const bw = 30 + Math.random() * 60, bh = 160 + Math.random() * 320, bx = Math.random() * 512; w.fillStyle = "#07080c"; w.fillRect(bx, 560 - bh, bw, bh);
      for (let y = 560 - bh + 8; y < 556; y += 12) for (let x = bx + 4; x < bx + bw - 4; x += 9) if (Math.random() < 0.28) { w.fillStyle = ["#ffcf7a", "#ffe9b8", "#9ec8ff", "#ff6a5a"][(Math.random() * 4) | 0]!; w.globalAlpha = 0.5 + Math.random() * 0.5; w.fillRect(x, y, 4, 5); w.globalAlpha = 1; } }
    for (let k = 0; k < 40; k++) { const x = Math.random() * 512, y = 380 + Math.random() * 180, r = 6 + Math.random() * 14; const g = w.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,190,120,.55)"); g.addColorStop(1, "rgba(255,190,120,0)"); w.fillStyle = g; w.fillRect(x - r, y - r, r * 2, r * 2); }
    // bilah kerai: gelap dengan celah tipis tempat kota terlihat
    for (let y = 0; y < 560; y += 28) { w.fillStyle = "rgba(10,10,13,.9)"; w.fillRect(0, y, 512, 19); w.fillStyle = "rgba(160,170,190,.12)"; w.fillRect(0, y + 17, 512, 2); }
    w.fillStyle = "rgba(10,10,13,.95)"; w.fillRect(250, 0, 3, 560);
    const wtex = new CanvasTexture(wc); wtex.colorSpace = SRGBColorSpace;
    const win = new Mesh(new PlaneGeometry(0.86, 0.94), new MeshBasicMaterial({ map: wtex, toneMapped: false })); wallMats.push(win.material);
    win.position.set(-0.95, 2.1, -1.6); scene.add(win);
    const wf = new Mesh(new BoxGeometry(0.94, 1.02, 0.03), dark); wf.position.set(-0.95, 2.1, -1.625); scene.add(wf);
    const sill = new Mesh(new BoxGeometry(1.0, 0.03, 0.1), dark); sill.position.set(-0.95, 1.6, -1.57); scene.add(sill);
  }

  // 5: lampu gantung redup di atas meja (sesekali berkedip, ikut meredupkan lampu sorot lantai)
  const lampMat = new MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  {
    const cord = new Mesh(new CylinderGeometry(0.004, 0.004, 1.2, 6), dark); cord.position.set(-0.2, 2.95, 0.45); scene.add(cord);
    const shade = new Mesh(new ConeGeometry(0.2, 0.17, 24, 1, true), new MeshStandardMaterial({ color: 0x18181b, roughness: 0.6, metalness: 0.4, side: DoubleSide })); shade.position.set(-0.2, 2.3, 0.45); scene.add(shade);
    const bulb = new Mesh(new SphereGeometry(0.04, 14, 10), lampMat); bulb.position.set(-0.2, 2.24, 0.45); scene.add(bulb);
  }
  // tray kabel di lantai belakang meja
  const tray = new Mesh(new BoxGeometry(2.6, 0.04, 0.16), metal); tray.position.set(0, 0.02, -0.7); scene.add(tray);

  // perangkat audit Wi-Fi generik di meja kiri: kotak kecil + 4 antena, LED status
  const wifi = new Group();
  const wb = new Mesh(new BoxGeometry(0.2, 0.035, 0.13), new MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.4, metalness: 0.3 })); wifi.add(wb);
  for (let k = 0; k < 4; k++) { const ant = new Mesh(new CylinderGeometry(0.006, 0.008, 0.2, 8), metal); ant.position.set(-0.075 + k * 0.05, 0.11, -0.05); ant.rotation.z = (k - 1.5) * 0.18; wifi.add(ant); }
  for (let k = 0; k < 3; k++) { const l = new Mesh(new PlaneGeometry(0.008, 0.008), new MeshBasicMaterial({ color: k === 2 ? new Color(accent).getHex() : 0x3dff7a, toneMapped: false })); l.position.set(-0.05 + k * 0.025, 0, 0.066); wifi.add(l); leds.push(l); }
  wifi.position.set(-0.85, 0.81, -0.08); wifi.rotation.y = 0.4; scene.add(wifi);
  // board mikrokontroler generik (PCB hijau, chip, pin header, LED) di kanan keyboard
  const pcb = new Group();
  pcb.add(new Mesh(new BoxGeometry(0.16, 0.008, 0.11), new MeshStandardMaterial({ color: 0x0d5a35, roughness: 0.55, metalness: 0.2 })));
  const chip = new Mesh(new BoxGeometry(0.045, 0.008, 0.045), new MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.4 })); chip.position.set(0.01, 0.008, 0); pcb.add(chip);
  const pinMat = new MeshStandardMaterial({ color: 0x111111, roughness: 0.5 }), gold = new MeshStandardMaterial({ color: 0xc9a227, metalness: 0.9, roughness: 0.3 });
  for (const z of [-0.045, 0.045]) { const hdr = new Mesh(new BoxGeometry(0.13, 0.012, 0.01), pinMat); hdr.position.set(0, 0.01, z); pcb.add(hdr); for (let k = 0; k < 12; k++) { const pin = new Mesh(new BoxGeometry(0.003, 0.012, 0.003), gold); pin.position.set(-0.06 + k * 0.011, 0.022, z); pcb.add(pin); } }
  const usbPort = new Mesh(new BoxGeometry(0.03, 0.014, 0.025), new MeshStandardMaterial({ color: 0x9a9aa2, metalness: 0.9, roughness: 0.25 })); usbPort.position.set(-0.075, 0.011, 0); pcb.add(usbPort);
  const pcbLed = new Mesh(new PlaneGeometry(0.008, 0.008), new MeshBasicMaterial({ color: 0x3dff7a, toneMapped: false })); pcbLed.rotation.x = -Math.PI / 2; pcbLed.position.set(0.055, 0.0045, 0.03); pcb.add(pcbLed); leds.push(pcbLed);
  pcb.position.set(0.52, 0.795, -0.18); pcb.rotation.y = -0.4; scene.add(pcb);
  // USB stick generik (casing hitam, LED merah) di kiri keyboard
  const usb = new Group();
  usb.add(new Mesh(new BoxGeometry(0.06, 0.012, 0.022), new MeshStandardMaterial({ color: 0x141416, roughness: 0.35, metalness: 0.2 })));
  const plug = new Mesh(new BoxGeometry(0.018, 0.007, 0.016), new MeshStandardMaterial({ color: 0xb8b8c0, metalness: 0.9, roughness: 0.2 })); plug.position.x = 0.039; usb.add(plug);
  const usbLed = new Mesh(new PlaneGeometry(0.006, 0.006), new MeshBasicMaterial({ color: new Color(accent).getHex(), toneMapped: false })); usbLed.rotation.x = -Math.PI / 2; usbLed.position.set(-0.018, 0.0065, 0); usb.add(usbLed); leds.push(usbLed);
  usb.position.set(-0.42, 0.796, 0.1); usb.rotation.y = 0.5; scene.add(usb);
  // mug "sudo" di kanan meja (teks dari kanvas, menghadap kamera)
  const mc = document.createElement("canvas"); mc.width = 512; mc.height = 128; const mg = mc.getContext("2d")!;
  mg.fillStyle = "#121214"; mg.fillRect(0, 0, 512, 128);
  mg.font = "700 46px 'JetBrains Mono', monospace"; mg.textBaseline = "middle"; mg.textAlign = "left";
  // teks di tengah kanvas (u = 0,5); badan diputar PI supaya bagian itu menghadap kamera
  mg.fillStyle = "#e5232d"; mg.fillText("$", 180, 66); mg.fillStyle = "#ece8e4"; mg.fillText("sudo", 216, 66);
  const mugTex = new CanvasTexture(mc); mugTex.colorSpace = SRGBColorSpace;
  const mug = new Group();
  const mugBody = new Mesh(new CylinderGeometry(0.042, 0.04, 0.095, 28, 1, true), new MeshStandardMaterial({ map: mugTex, roughness: 0.35, side: DoubleSide }));
  mugBody.rotation.y = Math.PI; mug.add(mugBody);
  const mugBottom = new Mesh(new CylinderGeometry(0.04, 0.04, 0.006, 28), new MeshStandardMaterial({ color: 0x121214, roughness: 0.4 })); mugBottom.position.y = -0.045; mug.add(mugBottom);
  const coffee = new Mesh(new CylinderGeometry(0.038, 0.038, 0.004, 28), new MeshStandardMaterial({ color: 0x1b0f08, roughness: 0.15 })); coffee.position.y = 0.035; mug.add(coffee);
  const handle = new Mesh(new TorusGeometry(0.024, 0.007, 8, 18, Math.PI), new MeshStandardMaterial({ color: 0x121214, roughness: 0.35 })); handle.rotation.z = -Math.PI / 2; handle.position.x = 0.043; mug.add(handle);
  mug.position.set(0.72, 0.79 + 0.048, -0.06); mug.rotation.y = -0.2; scene.add(mug);

  // ubin lantai berventilasi yang menyala (cold aisle) di depan kedua rak
  const ventMat = new MeshBasicMaterial({ map: tileTex, color: new Color(accent).multiplyScalar(0.55), transparent: true, opacity: 0.4, toneMapped: false, depthWrite: false });
  const ventTex = tileTex.clone(); ventTex.repeat.set(1, 1); ventTex.needsUpdate = true; ventMat.map = ventTex;
  for (const [x, z] of [[-2.0, -0.2], [-2.0, 0.4], [2.0, 0.3], [2.0, 0.9], [-1.4, 0.4], [1.4, 0.9]] as const) {
    const v = new Mesh(new PlaneGeometry(0.6, 0.6), ventMat); v.rotation.x = -Math.PI / 2; v.position.set(x, 0.004, z); scene.add(v);
  }

  // Raspberry Pi kecil di sebelahnya
  const pi = new Mesh(new BoxGeometry(0.09, 0.02, 0.06), new MeshStandardMaterial({ color: 0x0f3d24, roughness: 0.6 })); pi.position.set(-0.62, 0.8, 0.02); pi.rotation.y = -0.3; scene.add(pi);
  const piLed = new Mesh(new PlaneGeometry(0.008, 0.008), new MeshBasicMaterial({ color: new Color(accent).getHex(), toneMapped: false })); piLed.position.set(-0.6, 0.812, 0.051); scene.add(piLed); leds.push(piLed);


  // pantulan cahaya layar di permukaan meja + sorot hangat lampu gantung. Tepinya memudar penuh, tanpa garis
  const lightTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
    const tx = new CanvasTexture(c); tx.colorSpace = SRGBColorSpace; return tx;
  };
  const blob = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rgb: string, a: number) => {
    g.save(); g.translate(x, y); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.4})`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
  };
  const addMat = (map: CanvasTexture, opacity: number) => new MeshBasicMaterial({ map, transparent: true, opacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const deskMat = addMat(lightTex(512, 170, (g) => {
    blob(g, 92, 60, 92, 60, "255,120,120", 0.5); blob(g, 256, 60, 100, 60, "190,215,255", 0.8); blob(g, 420, 60, 92, 60, "140,255,185", 0.5);
    blob(g, 225, 120, 90, 50, "255,205,140", 0.5);
  }), 0.85);
  const deskGlow = new Mesh(new PlaneGeometry(3.3, 1.1), deskMat); deskGlow.rotation.x = -Math.PI / 2; deskGlow.position.set(0, 0.7915, -0.35); scene.add(deskGlow);
  const lampGlowMat = addMat(lightTex(256, 256, (g) => { blob(g, 128, 60, 60, 60, "255,214,150", 0.9); blob(g, 128, 110, 118, 146, "255,196,120", 0.32); }), 0.55);
  const lampGlow = new Mesh(new PlaneGeometry(1.1, 1.1), lampGlowMat); lampGlow.position.set(-0.2, 1.95, 0.46); scene.add(lampGlow);

  // kerucut cahaya lampu gantung: satu bidang transparan bertepi lembut (bukan volumetrik sungguhan, jadi murah)
  const coneMat = addMat(lightTex(256, 256, (g) => {
    const im = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const v = y / 255, half = 0.1 + v * 0.36, d = Math.abs(x / 255 - 0.5) / half;
      const a = d >= 1 ? 0 : Math.pow(1 - d * d, 1.6) * Math.pow(1 - v, 1.25) * Math.min(1, v * 14);
      const o = (y * 256 + x) * 4; im.data[o] = 255; im.data[o + 1] = 208; im.data[o + 2] = 145; im.data[o + 3] = a * 255;
    }
    g.putImageData(im, 0, 0);
  }), 0.44);
  const cone = new Mesh(new PlaneGeometry(1.9, 1.5), coneMat); cone.position.set(-0.2, 1.47, 0.3); if (!mobile) scene.add(cone); // HP: dilewati, hemat GPU
  // pantulan tiga layar di lantai mengilap di depan meja
  const reflMat = addMat(lightTex(512, 256, (g) => {
    blob(g, 120, 96, 78, 96, "255,96,96", 0.42); blob(g, 256, 110, 96, 110, "190,210,240", 0.42); blob(g, 392, 96, 78, 96, "120,235,165", 0.3);
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.4)"; for (let y = 0; y < 256; y += 48) g.fillRect(0, y, 512, 3); // sela ubin
  }), 0.85);
  const refl = new Mesh(new PlaneGeometry(3.4, 2.1), reflMat); refl.rotation.x = -Math.PI / 2; refl.position.set(0, 0.006, 1.25); if (!mobile) scene.add(refl);

  // cahaya: layar menerangi dari depan (siluet), aksen dari samping, sedikit ambient
  scene.add(new AmbientLight(0xffffff, 0.08));
  const glow = new PointLight(0xcfe3ff, 2.2, 4, 1.6); glow.position.set(0, 1.2, -0.3); scene.add(glow);
  const beam = new SpotLight(0xd6e6ff, 6, 6, 0.85, 0.6, 1.4); beam.position.set(0, 1.2, -0.45); beam.target.position.set(0, 0.5, 1.6);
  beam.castShadow = !mobile; beam.shadow.mapSize.set(768, 768); beam.shadow.bias = -0.0005; scene.add(beam, beam.target);
  // debu melayang di cahaya layar
  const DN = mobile ? 120 : 260, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * 3.2; dp[i * 3 + 1] = 0.6 + Math.random() * 1.6; dp[i * 3 + 2] = -0.5 + Math.random() * 2.4; }
  const dg = new BufferGeometry(); dg.setAttribute("position", new BufferAttribute(dp, 3));
  const dust = new Points(dg, new PointsMaterial({ size: 0.012, map: glowTex("255,255,255"), transparent: true, opacity: 0.55, depthWrite: false, blending: AdditiveBlending }));
  scene.add(dust);
  const floorLight = new SpotLight(0x9fb0c8, 16, 10, 1.15, 0.75, 1.0); floorLight.position.set(0, 3.6, 1.6); floorLight.target.position.set(0, 0, 0.6); scene.add(floorLight, floorLight.target);
  const rim = new PointLight(new Color(accent), 7, 6, 1.3); rim.position.set(-1.3, 1.6, 1.3); scene.add(rim);

  // data mengalir: beberapa titik cahaya sesekali berjalan di sepanjang kabel (satu draw call)
  const PN = mobile ? 2 : 4, TAIL = 5, pulsePos = new Float32Array(PN * TAIL * 3).fill(-50);
  const pulses = Array.from({ length: PN }, (_, k) => ({ c: flows[0]!, u: -0.3 - k * 0.5, v: 0.6 }));
  const pulseGeo = new BufferGeometry(); pulseGeo.setAttribute("position", new BufferAttribute(pulsePos, 3));
  pulseGeo.setAttribute("color", new BufferAttribute(new Float32Array(PN * TAIL * 3).map((_, i) => Math.pow(1 - Math.floor((i / 3) % TAIL) / TAIL, 1.6)), 3)); // ekor memudar
  const pulseMat = new PointsMaterial({ size: 0.17, vertexColors: true, map: glowTex("255,214,206"), transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  const pulsePts = new Points(pulseGeo, pulseMat); pulsePts.frustumCulled = false; scene.add(pulsePts);
  const pv = new Vector3(), pc = new Vector3();
  const stepPulses = (dt: number) => {
    pulses.forEach((p, k) => {
      const was = p.u; p.u += dt * (p.u < 0 ? 0.3 : p.v);
      if (p.u >= 1) p.u = -0.15 - Math.random() * 0.9; // jeda 0,5 sampai 3,5 detik
      else if (was < 0 && p.u >= 0) { p.c = flows[(Math.random() * flows.length) | 0]!; p.v = 0.45 + Math.random() * 0.35; }
      for (let j = 0; j < TAIL; j++) {
        const u = p.u - j * 0.022;
        if (u < 0) pv.set(0, -50, 0); else { p.c.getPoint(u, pv); pv.add(pc.copy(camera.position).sub(pv).setLength(0.05)); }
        pulsePos.set([pv.x, pv.y, pv.z], (k * TAIL + j) * 3);
      }
    });
    pulseGeo.attributes.position!.needsUpdate = true;
  };

  // gabungkan semua mesh statis per material jadi satu (ratusan draw call -> belasan)
  {
    scene.updateMatrixWorld(true);
    const skip = new Set<object>(leds);
    fig.traverse((o) => skip.add(o)); kbd.traverse((o) => skip.add(o));
    const groups = new Map<string, { mat: Mesh["material"]; geos: BufferGeometry[]; meshes: Mesh[] }>();
    scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh || skip.has(m) || Array.isArray(m.material) || (m.material as MeshBasicMaterial).map) return;
      const g = m.geometry; if (!g.index || !g.attributes.uv || !g.attributes.normal) return;
      const key = (m.material as MeshBasicMaterial).uuid;
      const e = groups.get(key) ?? { mat: m.material, geos: [], meshes: [] };
      e.geos.push(g.clone().applyMatrix4(m.matrixWorld)); e.meshes.push(m); groups.set(key, e);
    });
    groups.forEach((e) => {
      if (e.meshes.length < 2) { e.geos.forEach((g) => g.dispose()); return; }
      const merged = mergeGeometries(e.geos, false); e.geos.forEach((g) => g.dispose());
      if (!merged) return;
      const mm = new Mesh(merged, e.mat); mm.castShadow = true; mm.receiveShadow = true; scene.add(mm);
      e.meshes.forEach((m) => { m.parent?.remove(m); m.geometry.dispose(); });
    });
  }

  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  resize(); addEventListener("resize", resize);

  let raf = 0, last = performance.now(), acc = 0, t = 0;
  let zoom: { t0: number; from: Vector3; fov0: number } | null = null;
  // jalur masuk: maju lurus ke monitor tengah; tingginya cukup untuk lewat tepat di atas tudung tanpa naik dulu
  const wayA = new Vector3(0, start.y - 0.05, 2.3), wayB = new Vector3(0, 1.45, 0.75), target = new Vector3(0, 1.28, 0.17);
  const bez = (out: Vector3, a: Vector3, u: number) => {
    const w = 1 - u; return out.set(0, 0, 0).addScaledVector(a, w * w * w).addScaledVector(wayA, 3 * w * w * u).addScaledVector(wayB, 3 * w * u * u).addScaledVector(target, u * u * u);
  };
  const landRect = (): LandRect => {
    camera.updateMatrixWorld();
    const a = new Vector3(-W / 2, 1.28 + H / 2, -0.598).project(camera), b = new Vector3(W / 2, 1.28 - H / 2, -0.598).project(camera);
    const x0 = Math.max(0, (a.x + 1) / 2 * innerWidth), x1 = Math.min(innerWidth, (b.x + 1) / 2 * innerWidth), y0 = Math.max(0, (1 - a.y) / 2 * innerHeight), y1 = Math.min(innerHeight, (1 - b.y) / 2 * innerHeight);
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  };
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  const edge = new Vector3();
  let tapSide = 0; const tapAt = [-1, -1];
  let fpsT = 0, fpsN = 0, degraded = false, focusIdx = -1, focusAmt = 0; const focusPt = new Vector3(); const lookNow = new Vector3();
  // ruangan menyala bertahap: lampu gantung berkedip, rak & LED, lalu monitor kiri, kanan, tengah (sekitar 2 detik)
  const PW = { lamp: 0.25, rack: 0.75, mon: [1.2, 1.9, 1.5] as const, end: 2.6 };
  let pw = 0, powered = false, lit = false;
  const base = [stripMat, fanMat, padEdge, leg.material, caps.material].map((m) => ({ m, c: m.color.clone() }));
  const up = (a: number, d: number) => { const u = Math.min(1, Math.max(0, (pw - a) / d)); return u * u * (3 - 2 * u); };
  const flick = (a: number) => (pw < a ? 0 : pw < a + 0.07 ? 0.8 : pw < a + 0.16 ? 0.08 : pw < a + 0.22 ? 0.6 : pw < a + 0.32 ? 0.15 : 1);
  let rackK = 0; const paintLeds = () => ledGroups.forEach((g) => g.m.color.copy(g.c).multiplyScalar((g.on ? 1 : 0.07) * rackK));
  paintLeds();
  const power = (real: number) => {
    pw += Math.min(0.25, real) * (zoom ? 6 : 1);
    const k = up(PW.rack, 0.5), m = PW.mon.map((a) => flick(a) * (0.6 + 0.4 * up(a, 0.5))), avg = (m[0]! + m[1]! + m[2]!) / 3;
    base.forEach((b, n) => b.m.color.copy(b.c).multiplyScalar(n < base.length - 2 && n !== 2 ? k : m[1]!));
    rackK = k; panelMat.emissiveIntensity = 0.06 + 0.44 * k; rim.intensity = 7 * k;
    leds.forEach((l) => { if (pw < PW.rack + 0.4) l.visible = false; });
    glassMats.forEach((g, n) => g.color.setScalar(m[n]!));
    glow.intensity *= m[1]!; beam.intensity = 6 * avg; deskMat.opacity = 0.85 * avg; reflMat.opacity = 0.85 * avg; under.visible = m[1]! > 0.5;
    const l = flick(PW.lamp); wallMats.forEach((w, n) => { w.color.setScalar(n ? 0.45 + 0.55 * l : 0.12 + 0.88 * l); if (!n) (w as MeshStandardMaterial).emissiveIntensity = 0.02 + 0.14 * l; }); floorLight.intensity *= l; lampMat.color.setScalar(0.05 + 0.95 * l); lampGlowMat.opacity *= l; coneMat.opacity *= l;
    if (!lit && pw > Math.max(...PW.mon) + 0.45) { lit = true; onLit?.(); }
    if (pw > PW.end) powered = true;
  };
  const loop = (now: number) => {
    const real = (now - last) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; acc += dt;
    if (acc > 0.05) { acc = 0; ledGroups.forEach((g) => { if (Math.random() < (g.on ? 0.1 : 0.28)) g.on = !g.on; }); paintLeds(); edge.set(0, 0.79, 0.2).project(camera); cutY = Math.round((1 - edge.y) / 2 * innerHeight); stepRain(); let side = -1; screens.forEach((s, k) => { if (!powered && pw < PW.mon[k]! + 0.4) return; const typed = s.step(); if (typed && side < 0) { tapSide ^= 1; tapAt[tapSide] = t; side = tapSide; } }); stepKeys(t, side); }
    if (zoom) pulsePts.visible = false; else if (powered) stepPulses(dt);
    glow.intensity = 3.4 + Math.sin(t * 9) * 0.08 + Math.random() * 0.06;
    dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.3) * 0.03;
    hood.rotation.z = Math.sin(t * 0.6) * 0.015;
    body.scale.y = 1 + Math.sin(t * 1.6) * 0.008;
    // mengetik: tiap sisi (lengan atas, bawah, manset, tangan) naik-turun bergantian, bahu ikut bergoyang
    arms.forEach((a, k) => {
      const side = k < 4 ? 0 : 1, part = k % 4;
      const tap = Math.max(0, 1 - (t - tapAt[side]!) / 0.09); // turun cepat lalu naik lagi setelah tiap ketukan
      const lift = 1 - tap;
      a.position.y = armY[k]! + lift * (t - tapAt[side]! < 0.6 ? 1 : 0.4) * [0.008, 0.016, 0.022, 0.026][part]!;
    });
    hood.rotation.x = -0.1 + Math.sin(t * 2.2) * 0.02;
    { const fl = Math.random() < 0.012 ? 0.25 : 1; floorLight.intensity = 16 * fl; lampMat.color.setScalar(fl < 1 ? 0.35 : 1); const out = zoom ? Math.max(0, 1 - (now - zoom.t0) / 700) : 1; lampGlowMat.opacity = 0.55 * fl * out; coneMat.opacity = 0.44 * fl * out; }
    body.rotation.z = Math.sin(t * 6) * 0.012;
    leds.forEach((l) => { if (Math.random() < 0.06) l.visible = !l.visible; });
    if (zoom) {
      const k = Math.min(1, (now - zoom.t0) / 1900), e = ease(k);
      bez(camera.position, zoom.from, e);
      camera.fov = zoom.fov0 + (50 - zoom.fov0) * e; camera.updateProjectionMatrix();
      camera.lookAt(look.x, look.y + (1.28 - look.y) * Math.min(1, e * 1.5), look.z);
      if (k >= 1) { screens[1]!.flush(); renderer.render(scene, camera); finish(landRect()); return; }
    } else {
      // sorot monitor yang sedang disebut suara: monitor lain meredup, kamera bergeser pelan ke arahnya
      focusAmt += ((focusIdx >= 0 ? 1 : 0) - focusAmt) * Math.min(1, dt * 3);
      if (focusIdx >= 0) focusPt.copy(monWorld[focusIdx]!).add(mons.position);
      glassMats.forEach((gm, k) => { const v = 1 - (k === focusIdx ? 0 : 0.6) * focusAmt; gm.color.setScalar(v); });
      camera.position.set(start.x + Math.sin(t * 0.25) * 0.12 + focusPt.x * 0.22 * focusAmt, start.y + Math.sin(t * 0.4) * 0.04, start.z - 0.25 * focusAmt);
      lookNow.copy(look).lerp(focusPt.set(focusPt.x, 1.2, focusPt.z), 0.35 * focusAmt);
      camera.lookAt(lookNow);
    }
    if (!degraded && t > 0.5) { fpsT += dt; fpsN++; if (fpsT > 2) { if (fpsN / fpsT < 40) { degraded = true; dpr = 1; renderer.setPixelRatio(1); resize(); renderer.shadowMap.enabled = false; scene.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (m && "needsUpdate" in m) m.needsUpdate = true; }); } else degraded = true; } }
    if (!powered) power(real);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  let done = false;
  function finish(land?: LandRect) {
    if (done) return; done = true;
    cancelAnimationFrame(raf); removeEventListener("resize", resize);
    onDone(land);
    setTimeout(() => {
      scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); const mat = m.material as MeshBasicMaterial | undefined; mat?.map?.dispose(); mat?.dispose?.(); });
      renderer.dispose(); renderer.forceContextLoss(); rain.remove(); removeEventListener("resize", sizeRain);
    }, 900);
  }
  return {
    enter() { if (!zoom && !done) { focusIdx = -1; glassMats.forEach((gm) => gm.color.setScalar(1)); screens[1]!.setWave(null); screens[1]!.take(["putu@lab:~$ ssh putu@lab", "ACCESS GRANTED", "putu@lab:~$ ./portfolio", "putu@lab:~$ "]); zoom = { t0: performance.now(), from: camera.position.clone(), fov0: camera.fov }; } },
    focus(i: number) { focusIdx = i; },
    wave(d: Uint8Array | null) { screens[1]!.setWave(d); },
    skip: () => finish(),
  };
}
