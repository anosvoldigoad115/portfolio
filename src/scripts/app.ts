// Script klien untuk semua halaman. HTML sudah dirender saat build (Astro);
// file ini hanya menambahkan interaksi: tema, terminal, command palette, boot log, efek, feed GitHub, latar 3D.
import type { ClientData } from "../data/client";
import { decrypt, decryptHeadings, flash, shake, onKonami, consoleHello } from "./fx";
import { initTrace } from "./trace";
import { initTies } from "./ties";
import type { SceneHandle } from "./scene";

const D: ClientData = JSON.parse(document.getElementById("pf-data")?.textContent ?? "{}");
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const t = (k: string, v: Record<string, string | number> = {}) => {
  let s = D.ui[k] ?? k;
  for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, String(b));
  return s;
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ tema
// Urutan = urutan di menu. Yang pertama = default. Warna tiap tema ada di global.css.
const THEMES: Record<string, { swatch: string[]; note: string }> = {
  signal: { swatch: ["#080808", "#e5232d", "#ece8e4"], note: "red · CRT · default" },
  midnight: { swatch: ["#0a0e13", "#56e3b5", "#7aa2ff"], note: "calm" },
  amber: { swatch: ["#0c0d0b", "#ffb000", "#e4e2d6"], note: "phosphor" },
  green: { swatch: ["#0c0d0b", "#6cff9e", "#e4e2d6"], note: "classic" },
  ice: { swatch: ["#0c0d0b", "#7fd8ff", "#e4e2d6"], note: "cold" },
  paper: { swatch: ["#f1eee4", "#b3361b", "#1b1a16"], note: "light" },
};
const THEME_KEYS = Object.keys(THEMES);
let theme = THEME_KEYS[0]!;
try { const s = localStorage.getItem("pf:theme"); if (s && THEMES[s]) theme = s; } catch { /* storage diblokir */ }
let scene: SceneHandle | null = null;

function applyTheme(tn: string): boolean {
  if (!THEMES[tn]) return false;
  if (tn !== theme && scene) shake();
  theme = tn;
  root.dataset.theme = tn;
  const btn = $("#theme-btn"); if (btn) btn.textContent = `[${tn}]`;
  document.querySelectorAll<HTMLElement>("#theme-menu button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.theme === tn)));
  try { localStorage.setItem("pf:theme", tn); } catch { /* */ }
  const cs = getComputedStyle(root);
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'); if (meta) meta.content = cs.getPropertyValue("--bg").trim();
  scene?.setAccent(cs.getPropertyValue("--acc").trim(), cs.getPropertyValue("--fg").trim(), cs.getPropertyValue("--bg").trim());
  return true;
}
function sweepTheme(tn: string) {
  if (reduced || !document.startViewTransition || tn === theme) { applyTheme(tn); return; }
  const r = $("#theme-btn")?.getBoundingClientRect();
  root.style.setProperty("--tx", `${r ? r.left + r.width / 2 : innerWidth}px`); root.style.setProperty("--ty", `${r ? r.top + r.height / 2 : 0}px`);
  root.classList.add("theming");
  document.startViewTransition(() => { applyTheme(tn); }).finished.finally(() => root.classList.remove("theming"));
}
function buildThemeMenu() {
  const menu = $("#theme-menu"), btn = $("#theme-btn");
  if (!menu || !btn) return;
  menu.innerHTML = THEME_KEYS.map((k) => `<button type="button" role="menuitemradio" data-theme="${k}" aria-checked="false">
    <span class="sw">${THEMES[k]!.swatch.map((c) => `<i style="background:${c}"></i>`).join("")}</span>${k}<span class="dim">${THEMES[k]!.note}</span></button>`).join("");
  const close = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden)); });
  menu.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>("button"); if (b?.dataset.theme) { close(); sweepTheme(b.dataset.theme); } });
  addEventListener("click", (e) => { if (!(e.target as Element).closest(".menu-wrap")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

// ------------------------------------------------------------------ filter + tilt kartu proyek
function initProjects() {
  const filters = $("#filters");
  filters?.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button"); if (!b) return;
    const k = b.dataset.k ?? "all";
    filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll<HTMLElement>(".proj").forEach((p) => p.classList.toggle("hide", k !== "all" && p.dataset.kind !== k));
  });
  if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll<HTMLElement>(".proj").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      c.style.setProperty("--mx", `${(x + 0.5) * 100}%`); c.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  });
}

// nama di hero "didekripsi" sekali setelah intro: karakter acak mengunci dari kiri ke kanan (~1 dtk)
async function decryptName() {
  const h = $("#hero-name"); if (!h || reduced) return;
  const name = h.dataset.text ?? h.textContent ?? "", CH = "ABCDEFGHKLMNPRSTUVXYZ0123456789#$%&@";
  h.setAttribute("aria-label", name);
  for (let k = 0; k <= 24; k++) {
    const lock = (k / 24) * name.length;
    h.textContent = [...name].map((c, i) => (c === " " || i < lock ? c : CH[(Math.random() * CH.length) | 0])).join("");
    await sleep(42);
  }
  h.textContent = name; h.removeAttribute("aria-label");
  h.classList.add("run"); setTimeout(() => h.classList.remove("run"), 1200);
}

// ------------------------------------------------------------------ boot log
async function boot() {
  const el = $("#boot"); if (!el) return;
  let skip = reduced;
  try { skip ||= sessionStorage.getItem("pf:booted") === "1"; } catch { /* */ }
  const lines: [string, string, string][] = [
    ["[    0.000] ", `mounting /home/${D.profile.handle}`, "ok"],
    ["[    0.214] ", "loading modules: python sql ansible wazuh", "ok"],
    ["[    0.388] ", "starting pipeline.service (food-prices)", "ok"],
    ["[    0.512] ", "starting wazuh-agent.service", "ok"],
    ["[    0.640] ", "wg0: handshake with gw.lab", "ok"],
    ["[    0.801] ", "recruiter detected. rendering portfolio", "warn"],
  ];
  const fmt = ([ts, m, s]: [string, string, string]) => `${ts}${esc(m)} <span class="${s}">[${s === "ok" ? " OK " : "INFO"}]</span>`;
  if (skip) { el.innerHTML = lines.map(fmt).join("\n"); return; }
  for (const l of lines) { el.insertAdjacentHTML("beforeend", fmt(l) + "\n"); await sleep(70 + Math.random() * 90); }
  const h1 = $("#hero-name"); h1?.classList.add("run"); setTimeout(() => h1?.classList.remove("run"), 1200);
  try { sessionStorage.setItem("pf:booted", "1"); } catch { /* */ }
}

// ------------------------------------------------------------------ terminal
const body = $("#term-body");
const input = $<HTMLInputElement>("#term-in");
const hist: string[] = [];
let hIdx = 0;
let isRoot = false;
let tailing = false;
let irc: { handle: (s: string) => void; quit: () => void } | null = null;
let ircTab: string[] = [];
const who = () => (isRoot ? "root" : D.profile.handle);
const sym = () => (isRoot ? "#" : "$");
const print = (html: string, cls = "out") => { if (!body) return; body.insertAdjacentHTML("beforeend", `<p class="${cls}">${html}</p>`); body.scrollTop = body.scrollHeight; };
const SECTIONS: Record<string, string> = { projects: "projects", skills: "skills", certs: "certs", trace: "trace", log: "log", contact: "contact", about: "about" };
const goto = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  else location.href = `${D.home}#${id}`;
};

type Cmd = { d?: string; hidden?: boolean; f: (a: string[]) => void | Promise<void> };
const COMMANDS: Record<string, Cmd> = {
  help: { d: "c_help", f: (a) => {
    if (a[0] === "-a") return print(Object.keys(COMMANDS).filter((k) => COMMANDS[k]!.hidden && !["whisper", "stats"].includes(k)).map((k) => `<span class="hi">${k}</span>`).join("  ") + `\n<span class="dim">try: tail -f /var/log/career · grep python · git log · neofetch · htop · irssi</span>`);
    print(Object.entries(COMMANDS).filter(([, c]) => !c.hidden).map(([k, c]) => `<span class="hi">${k.padEnd(10)}</span>${esc(t(c.d ?? ""))}`).join("\n"));
    print(t("tip"));
    print(`<span class="dim">more hidden commands:</span> <span class="hi">help -a</span>`);
  } },
  whoami: { d: "c_whoami", f: () => { print(`<span class="hi">${esc(D.profile.name)}</span> · ${esc(D.profile.role)}`); D.about.forEach((p) => print(esc(p))); } },
  ls: { d: "c_ls", f: () => print(D.projects.filter((p) => !p.title.startsWith("TODO")).map((p) => `<span class="hi">${p.id.padEnd(14)}</span>${esc(p.kind.padEnd(10))}${esc(p.title)}`).join("\n") + `\n\n${t("cat_more")}`) },
  cat: { d: "c_cat", f: (a) => {
    if (a[0] === "cv.pdf" || a[0] === "cv") return COMMANDS.cv!.f([]);
    if (a[0] === "photo.jpg" || a[0] === "photo") {
      if (!D.profile.photo) return print("cat: photo.jpg: not found (yet)", "err");
      return print(`<img class="term-photo" src="${esc(D.profile.photo)}" alt="${esc(D.profile.name)}" width="120" height="120">`);
    }
    const p = D.projects.find((x) => x.id === a[0]);
    if (!p) return print(`cat: ${esc(a[0] ?? "")}: ${esc(t("not_found"))} <span class="hi">ls</span>`, "err");
    print(`<span class="hi"># ${esc(p.title)}</span>\n${esc(p.summary)}\n\nstack: ${esc(p.stack.join(", "))}\n${p.metrics.map(([k, v]) => `  ${esc(k)}: ${esc(v ?? t("na"))}`).join("\n")}`);
    print(`<a href="${esc(p.url)}">${esc(t("to_case"))}</a>`);
  } },
  intro: { d: "c_intro", f: () => { try { sessionStorage.removeItem("pf:intro"); sessionStorage.setItem("pf:intro-replay", "1"); } catch { /* */ } location.href = D.home; } },
  motd: { hidden: true, f: () => print(`<span class="hi">motd:</span> ${esc(D.motd[Math.floor(Math.random() * D.motd.length)] ?? "")}`) },
  skills: { d: "c_skills", f: () => Object.entries(D.skills).forEach(([g, l]) => print(`<span class="hi">${esc(g)}</span>\n  ${l.map((s) => esc(s.name)).join(" · ")}`)) },
  open: { d: "c_open", f: (a) => {
    const id = SECTIONS[a[0] ?? ""];
    if (!id) return print(`open: ${esc(t("pick_one"))}: ${Object.keys(SECTIONS).join(", ")}`, "err");
    print(`${esc(t("opening"))} ${esc(a[0])}...`, "okc"); goto(id);
  } },
  contact: { d: "c_contact", f: () => {
    const rows: [string, string, string][] = [["email", `mailto:${D.profile.email}`, D.profile.email], ...D.profile.socials.map((s): [string, string, string] => [s.label.toLowerCase(), s.url, s.url.replace(/^https?:\/\/(www\.)?/, "")])];
    print(rows.map(([k, h, l]) => `${esc(k.padEnd(13))}<a href="${esc(h)}" target="_blank" rel="noopener">${esc(l)}</a>`).join("\n"));
  } },
  cv: { d: "c_cv", f: () => { print(`<span class="dim">decrypting personnel record…</span> <a href="${esc(D.profile.cv)}" target="_blank" rel="noopener">${esc(D.profile.cv)}</a>`); openCv(); } },
  theme: { d: "c_theme", f: (a) => {
    if (!a[0]) return print(`${esc(t("theme_now"))}: <span class="hi">${theme}</span>. ${esc(t("choices"))}: ${THEME_KEYS.join(", ")}`);
    if (applyTheme(a[0])) print(`theme → ${esc(a[0])}`, "okc"); else print(`theme: ${esc(t("unknown"))}: ${esc(a[0])}`, "err");
  } },
  lang: { d: "c_lang", f: (a) => {
    const l = D.langs.find((x) => x.code === a[0]);
    if (!l) return print(`${esc(t("lang_now"))}: <span class="hi">${D.lang}</span>. ${esc(t("choices"))}: ${D.langs.map((x) => x.code).join(", ")}`);
    print(`lang → ${esc(l.code)} (${esc(l.name)})`, "okc"); location.href = l.url;
  } },
  trace: { d: "c_trace", f: () => { goto("trace"); document.getElementById("trace-run")?.click(); } },
  history: { d: "c_history", f: () => print(hist.map((h, i) => `${String(i + 1).padStart(4)}  ${esc(h)}`).join("\n") || esc(t("empty"))) },
  clear: { d: "c_clear", f: () => { if (body) body.innerHTML = ""; } },
  date: { hidden: true, f: () => print(new Date().toString()) },
  pwd: { hidden: true, f: () => print(`/home/${esc(D.profile.handle)}`) },
  echo: { hidden: true, f: (a) => print(esc(a.join(" "))) },
  uname: { hidden: true, f: () => print(`PortfolioOS 2.0 ${esc(D.profile.handle)}-lab x86_64 astro`) },
  ping: { hidden: true, f: async (a) => {
    const host = a[0] ?? "recruiter";
    for (let i = 0; i < 3; i++) { print(`64 bytes from ${esc(host)}: icmp_seq=${i + 1} ttl=64 time=${(Math.random() * 20 + 4).toFixed(1)} ms`); await sleep(350); }
    print(`--- ${esc(host)} ping statistics ---\n3 packets transmitted, 3 received, 0% packet loss`, "okc");
  } },
  sudo: { hidden: true, f: (a) => {
    if (a.join(" ").includes("rm -rf")) return print(esc(t("sudo_rm")), "err");
    if (isRoot) return print(esc(t("already_root")), "okc");
    print(`${esc(D.profile.handle)} is not in the sudoers file. This incident will be reported.`, "err");
    print("psst: ↑ ↑ ↓ ↓ ← → ← → b a");
  } },
  su: { hidden: true, f: () => COMMANDS.sudo!.f(["su"]) },
  nmap: { hidden: true, f: () => print("PORT      STATE  SERVICE\n22/tcp    open   ssh       (contact: email)\n80/tcp    open   http      (portfolio)\n443/tcp   open   https     (portfolio)\n31337/tcp closed elite     (not today)") },
  exit: { hidden: true, f: () => { if (isRoot) return setRoot(false); print(esc(t("logout"))); goto("about"); input?.blur(); } },
  whisper: { hidden: true, f: () => { if (!isRoot) return print(`whisper: ${esc(t("denied"))}`, "err"); print("trust nothing. verify everything.", "hi"); flash("verify everything", 120); } },
  stats: { hidden: true, f: () => {
    if (!isRoot) return print(`stats: ${esc(t("denied"))}`, "err");
    const n = Object.values(D.skills).flat(), m = D.projects.flatMap((p) => p.metrics);
    print(`projects   ${D.projects.length}\nskills     ${n.length} (${n.filter((x) => x.level === "daily").length} daily)\nmeasured   ${m.filter(([, v]) => v != null).length}/${m.length}\ncerts      ${D.certs}\nframework  astro + typescript\nuptime     ${Math.round(performance.now() / 1000)}s`);
  } },
  // ---- extra linux-ish commands (hidden; listed by `help -a`)
  tail: { hidden: true, f: async (a) => {
    const file = a.filter((x) => !x.startsWith("-")).pop() ?? "";
    if (!/career|log/.test(file)) return print(`tail: ${esc(file || "missing file operand")}: try <span class="hi">tail -f /var/log/career</span>`, "err");
    const ts = (d: string) => `${d}-01T00:00:00`;
    const rows = [
      ...D.timeline.map((x) => `${ts(x.date)}  [${x.tag.padEnd(5)}] ${esc(x.text)}`),
      ...D.projects.map((p) => `                     [SHIP ] ${esc(p.title)} <span class="dim">(${esc(p.kind)})</span>`),
      `${new Date().toISOString().slice(0, 19)}  [STAT ] open_to_work=<span class="hi">true</span> role="${esc(D.profile.role)}"`,
    ];
    tailing = true;
    for (const r of rows) { if (!tailing) return; print(r); await sleep(260); }
    if (tailing && a.includes("-f")) print(`<span class="dim">-- following. next entry could be your offer: </span><span class="hi">contact</span><span class="dim"> · Ctrl+C to stop</span>`);
    tailing = false;
  } },
  grep: { hidden: true, f: (a) => {
    const q = a.filter((x) => !x.startsWith("-"))[0]?.toLowerCase();
    if (!q) return print("usage: grep &lt;word&gt;   e.g. grep python", "err");
    const hits = [
      ...Object.entries(D.skills).flatMap(([g, l]) => l.filter((s) => s.name.toLowerCase().includes(q)).map((s) => `skills/${g}: <span class="hi">${esc(s.name)}</span> (${esc(s.level)})`)),
      ...D.projects.filter((p) => [p.title, p.summary, ...p.stack].join(" ").toLowerCase().includes(q)).map((p) => `projects/${p.id}: <span class="hi">${esc(p.title)}</span>`),
    ];
    print(hits.length ? hits.join("\n") : `grep: no match for "${esc(q)}"`, hits.length ? "out" : "err");
  } },
  git: { hidden: true, f: (a) => {
    if (a[0] !== "log") return print("usage: git log", "err");
    const h = () => Math.random().toString(16).slice(2, 9);
    print(D.projects.map((p) => `<span class="hi">${h()}</span> feat(${esc(p.id)}): ${esc(p.title)}`).join("\n") + `\n<span class="hi">${h()}</span> init: hello world`);
  } },
  neofetch: { hidden: true, f: () => {
    const n = Object.values(D.skills).flat().length;
    print(`<span class="hi">${esc(D.profile.handle)}@lab</span>\n----------\nOS       PortfolioOS 2.0 x86_64\nRole     ${esc(D.profile.role)}\nProjects ${D.projects.filter((p) => !p.title.startsWith("TODO")).length}\nSkills   ${n}\nUptime   ${Math.round(performance.now() / 1000)}s\nTheme    ${theme}`);
  } },
  id: { hidden: true, f: () => print(isRoot ? "uid=0(root) gid=0(root) groups=0(root)" : `uid=1000(${esc(D.profile.handle)}) gid=1000(${esc(D.profile.handle)}) groups=1000(${esc(D.profile.handle)}),27(sudo?no),998(blue-team),999(data)`) },
  uptime: { hidden: true, f: () => print(` ${new Date().toTimeString().slice(0, 8)} up ${Math.round(performance.now() / 1000)}s,  1 user (you),  load average: 0.42, 0.13, 0.37`) },
  ps: { hidden: true, f: () => print("  PID TTY      CMD\n    1 ?        /sbin/init\n  101 ?        wazuh-agentd\n  202 ?        dbt run --select harga_pangan\n  303 ?        ansible-playbook site.yml\n  404 pts/0    zsh\n  405 pts/0    ps") },
  ifconfig: { hidden: true, f: () => print("wg0: flags=209&lt;UP,POINTOPOINT,RUNNING&gt;  mtu 1420\n        inet 10.13.37.2  netmask 255.255.255.0\nlo:  inet 127.0.0.1\n<span class=\"dim\">(fake values. your real IP is never read here.)</span>") },
  cd: { hidden: true, f: () => print("cd: this is a portfolio, not a real shell. try <span class=\"hi\">open projects</span>") },
  ssh: { hidden: true, f: () => print(`ssh: connect to host ${esc(D.profile.handle)}@lab port 22: use <span class="hi">contact</span> instead`, "err") },
  man: { hidden: true, f: (a) => { const c = a[0] && COMMANDS[a[0]]; print(c ? `${esc(a[0]!)}: ${esc(t(c.d ?? "") || "easter egg. try it.")}` : "what manual page do you want? try <span class=\"hi\">help -a</span>"); } },
  vim: { hidden: true, f: () => print("you are now stuck in vim. just kidding. <span class=\"hi\">:q!</span>") },
  rm: { hidden: true, f: () => print("rm: refusing to remove portfolio: Operation not permitted", "err") },
  curl: { hidden: true, f: () => print("curl: outbound requests disabled in this sandbox (CSP connect-src). privacy first.", "err") },
  htop: { hidden: true, f: async () => {
    const { startHtop } = await import("./htop");
    if (!$("#term .ht")) startHtop({ D, esc, onQuit: () => input?.focus({ preventScroll: true }) });
  } },
  irssi: { hidden: true, f: async () => {
    const { startIrc, IRC_TAB } = await import("./irc");
    if (irc) return;
    ircTab = IRC_TAB;
    irc = startIrc({ D, esc, openCv, onQuit: () => { irc = null; print("irssi: connection closed", "okc"); } });
  } },
  sl: { hidden: true, f: () => print("      ====        ________\n  _D _|  |_______/        \\__I_I_____\n   |(_)---  |   H\\________/ |   |\n   /     |  |   H  |  |     |   |\n  |      |  |   H  |__-----------------|\n  | ________|___H__/__|_____/[][]~\\_______|\n  |/ |   |-----------I_____I [][] []  D   |\n<span class=\"dim\">you meant ls.</span>") },
};
const ALIASES: Record<string, string> = { "?": "help", irc: "irssi", bitchx: "irssi", bx: "irssi", weechat: "irssi", projects: "ls", proyek: "ls", ll: "ls", top: "htop", ip: "ifconfig", vi: "vim", nano: "vim", ":q": "vim", ":q!": "vim", cls: "clear", language: "lang", bahasa: "lang" };

function setRoot(on: boolean) {
  isRoot = on;
  root.classList.toggle("root", on);
  const p = $("#term-prompt"); if (p) p.textContent = `${who()}@lab:~${sym()}`;
  const hl = $("#sb-hl"); if (hl) hl.textContent = on ? "[lab] 0:root#" : "[lab] 0:main*";
  if (on) {
    shake(); flash("root", 110);
    print(esc(t("root_in")), "hi");
    print(`${esc(t("root_cmds"))}: <span class="hi">stats</span>, <span class="hi">whisper</span>. <span class="hi">exit</span> ${esc(t("root_exit"))}.`);
  } else print(esc(t("root_out")), "okc");
}
function run(line: string) {
  const raw = line.trim();
  if (irc) { if (raw) { hist.push(raw); hIdx = hist.length; } return irc.handle(raw); }
  print(`<b>${esc(who())}@lab:~${sym()}</b> ${esc(raw)}`, "cmd");
  if (!raw) return;
  hist.push(raw); hIdx = hist.length;
  const [first = "", ...args] = raw.split(/\s+/);
  const cmd = ALIASES[first.toLowerCase()] ?? first.toLowerCase();
  if (cmd === "ls" && args[0] && !["projects", "~/projects"].includes(args[0])) return print(`ls: ${esc(args[0])}: Permission denied`, "err");
  const c = COMMANDS[cmd];
  if (!c) return print(`zsh: ${esc(t("cmd_nf"))}: ${esc(cmd)}. ${esc(t("type_help"))} <span class="hi">help</span>`, "err");
  void c.f(args);
}
function complete() {
  if (!input) return;
  const parts = input.value.split(/\s+/);
  if (irc) { const h = parts.length === 1 && parts[0] ? ircTab.filter((k) => k.startsWith(parts[0]!)) : []; if (h.length === 1) input.value = h[0]! + " "; return; }
  const pools: Record<string, string[]> = {
    cat: D.projects.map((p) => p.id).concat("cv.pdf"), open: Object.keys(SECTIONS), theme: THEME_KEYS, lang: D.langs.map((l) => l.code),
  };
  const pool = parts.length <= 1 ? Object.keys(COMMANDS).filter((k) => !COMMANDS[k]!.hidden) : pools[parts[0] ?? ""];
  if (!pool) return;
  const cur = parts[parts.length - 1] ?? "";
  const hits = pool.filter((p) => p.startsWith(cur));
  if (hits.length === 1) { parts[parts.length - 1] = hits[0]!; input.value = parts.join(" ") + " "; }
  else if (hits.length > 1) print(hits.join("  "));
}
function initTerminal() {
  if (!input || !body) return;
  $("#term-form")?.addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); complete(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hIdx > 0) input.value = hist[--hIdx] ?? ""; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); input.value = hist[hIdx] ?? ""; }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); body.innerHTML = ""; }
    else if (e.key === "c" && e.ctrlKey && input.selectionStart === input.selectionEnd && !getSelection()?.toString()) { e.preventDefault(); if (irc) { irc.quit(); input.value = ""; return; } if (tailing) tailing = false; print("^C"); input.value = ""; }
  });
  $("#term")?.addEventListener("click", (e) => { if (!(e.target as Element).closest("a") && !getSelection()?.toString()) input.focus({ preventScroll: true }); });
  $("#focus-term")?.addEventListener("click", () => { $("#term")?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }); input.focus({ preventScroll: true }); });
  print(`Last login: ${new Date().toLocaleString("en-GB")} on ttys001`);
  print(t("term_intro"));
  void demoTerminal();
}
// mengetik dua perintah asli sendiri supaya terminal hero tidak kosong; batal begitu pengunjung memakainya
async function demoTerminal() {
  const term = $("#term");
  if (!input || !body || !term) return;
  let stop = false; const cancel = () => { if (!stop) { stop = true; input.value = ""; } };
  ["pointerdown", "keydown", "focusin"].forEach((e) => term.addEventListener(e, cancel, { once: true }));
  await sleep(400); // beri waktu blok intro memutuskan tampil atau tidak
  while (document.querySelector("#intro") && !document.querySelector<HTMLElement>("#intro")!.hidden) await sleep(300);
  await sleep(700);
  if (stop) return;
  body.setAttribute("aria-live", "off"); body.innerHTML = "";
  for (const cmd of ["neofetch", "ls"]) {
    for (let i = 1; i <= cmd.length && !stop && !reduced; i++) { input.value = cmd.slice(0, i); await sleep(70 + Math.random() * 60); }
    if (!reduced) await sleep(250);
    if (stop) break;
    input.value = ""; run(cmd); hist.pop(); hIdx = hist.length;
    if (!reduced) await sleep(700);
  }
  body.setAttribute("aria-live", "polite");
}

// ------------------------------------------------------------------ command palette (Ctrl+K / ⌘K)
type Action = { g: string; label: string; run: () => void };
function initPalette() {
  const pal = $("#palette"), palIn = $<HTMLInputElement>("#palette-in"), palList = $("#palette-list");
  if (!pal || !palIn || !palList) return;
  let items: Action[] = [], sel = 0;
  const actions = (): Action[] => [
    ...Object.entries(SECTIONS).map(([k, id]) => ({ g: t("p_go"), label: k, run: () => goto(id) })),
    ...D.projects.map((p) => ({ g: t("p_project"), label: p.title, run: () => { location.href = p.url; } })),
    ...THEME_KEYS.map((k) => ({ g: t("p_theme"), label: k, run: () => { sweepTheme(k); } })),
    ...D.langs.map((l) => ({ g: t("p_lang"), label: l.name, run: () => { location.href = l.url; } })),
    { g: "", label: t("c_intro"), run: () => COMMANDS.intro!.f([]) },
    { g: "", label: t("p_copy"), run: () => { navigator.clipboard.writeText(D.profile.email).then(() => toast(t("p_copied")), () => { location.href = `mailto:${D.profile.email}`; }); } },
    { g: "", label: t("p_cv"), run: () => { openCv(); } },
    ...D.profile.socials.filter((s) => !s.url.includes("TODO")).map((s) => ({ g: t("p_social"), label: s.label, run: () => { window.open(s.url, "_blank", "noopener"); } })),
  ];
  const render = () => {
    const q = palIn.value.trim().toLowerCase();
    const all = actions();
    items = q ? all.filter((a) => `${a.g} ${a.label}`.toLowerCase().includes(q)) : all;
    sel = Math.min(sel, Math.max(0, items.length - 1));
    palList.innerHTML = items.map((a, i) => `<li role="option" id="po-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="dim">${esc(a.g)}</span> ${esc(a.label)}</li>`).join("") || `<li class="dim">∅</li>`;
    palIn.setAttribute("aria-activedescendant", `po-${sel}`);
    palList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  };
  const open = () => { pal.hidden = false; palIn.value = ""; sel = 0; render(); palIn.focus(); };
  const close = () => { pal.hidden = true; };
  const runAt = (i: number) => { const a = items[i]; close(); a?.run(); };
  palIn.addEventListener("input", () => { sel = 0; render(); });
  palIn.addEventListener("keydown", (e) => {
    const n = Math.max(1, items.length);
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % n; render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + n) % n; render(); }
    else if (e.key === "Enter") { e.preventDefault(); runAt(sel); }
    else if (e.key === "Escape") close();
  });
  palList.addEventListener("click", (e) => { const li = (e.target as Element).closest<HTMLElement>("li[data-i]"); if (li) runAt(Number(li.dataset.i)); });
  pal.addEventListener("click", (e) => { if (e.target === pal) close(); });
  $("#palette-btn")?.addEventListener("click", open);
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (pal.hidden) open(); else close(); return; }
    const tag = (document.activeElement as HTMLElement | null)?.tagName ?? "";
    if (e.key === "/" && pal.hidden && !/INPUT|TEXTAREA/.test(tag) && $("#term")) { e.preventDefault(); $("#focus-term")?.click(); }
  });
}
function toast(msg: string) {
  const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = msg;
  document.body.append(d); setTimeout(() => d.remove(), 1800);
}

// ------------------------------------------------------------------ feed commit GitHub (live)
// API publik tanpa token: 60 request/jam per IP pengunjung. Cache 10 menit di sessionStorage.
type Commit = { repo: string; msg: string; sha: string; at: string; url: string };
async function gitlog() {
  const box = $("#gitlog"), list = $("#gitlog-list");
  if (!D.profile.githubUser || !box || !list) return;
  const key = `pf:gh:${D.profile.githubUser}`;
  let events: Commit[] | undefined;
  try { const c = JSON.parse(sessionStorage.getItem(key) ?? "null"); if (c && Date.now() - c.t < 600_000) events = c.d; } catch { /* */ }
  try {
    if (!events) {
      const r = await fetch(`https://api.github.com/users/${encodeURIComponent(D.profile.githubUser)}/events/public?per_page=30`, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(String(r.status));
      const json: { type: string; repo: { name: string }; created_at: string; payload: { commits?: { sha: string; message: string }[] } }[] = await r.json();
      events = json.filter((e) => e.type === "PushEvent").flatMap((e) => (e.payload.commits ?? []).map((c) => ({
        repo: e.repo.name, msg: c.message.split("\n")[0] ?? "", sha: c.sha.slice(0, 7), at: e.created_at, url: `https://github.com/${e.repo.name}/commit/${c.sha}`,
      }))).slice(0, 6);
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: events })); } catch { /* */ }
    }
    if (!events.length) return;
    const rtf = new Intl.RelativeTimeFormat(D.lang, { numeric: "auto" });
    const units: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86400], ["hour", 3600], ["minute", 60]];
    const ago = (iso: string) => { const s = (new Date(iso).getTime() - Date.now()) / 1000; const u = units.find(([, n]) => Math.abs(s) >= n) ?? ["second", 1]; return rtf.format(Math.round(s / u[1]), u[0]); };
    list.innerHTML = events.map((c) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener"><span class="sha">${esc(c.sha)}</span> ${esc(c.msg)}</a><span class="dim">${esc(c.repo.split("/")[1])} · ${esc(ago(c.at))}</span></li>`).join("");
    box.hidden = false;
  } catch (e) { console.info("gitlog off:", (e as Error).message); }
}

// ------------------------------------------------------------------ status bar + reveal
function initObservers() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => (reduced ? el.classList.add("in") : io.observe(el)));
  // animasi muncul saat scroll: hanya elemen yang belum terlihat saat halaman dibuka (tanpa kedip konten di layar pertama)
  if (!reduced) {
    const sel = ".about-main > *, .proj, .skill, .legend, .certs > *, .log li, .gitlog, .trace-grid > *, .contact > *";
    const vh = innerHeight;
    const parents = new Map<Element, number>();
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("rv-in"); ro.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      if (el.getBoundingClientRect().top < vh) return;
      const par = el.parentElement!; const i = parents.get(par) ?? 0; parents.set(par, i + 1);
      el.style.setProperty("--rv-d", `${Math.min(i, 10) * 45}ms`);
      el.classList.add("rv"); ro.observe(el);
    });
  }
  const sb = $("#sb-section");
  if (!sb || !$("#top")) return;
  const names: Record<string, string> = { top: "~/", about: "~/whoami", projects: "~/projects", skills: "~/skills", certs: "/etc/certs", log: "/var/log/career", trace: "/proc/self", contact: "~/contact" };
  const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) sb.textContent = names[e.target.id] ?? "~/"; }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main > section[id], main#top").forEach((s) => so.observe(s));
}
function clock() {
  const el = $("#sb-clock"); if (!el) return;
  el.textContent = `${new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date())} WIB`;
}

// ------------------------------------------------------------------ start
buildThemeMenu();
applyTheme(theme);
initProjects();
initTies();
initTerminal();
initPalette();
initTrace(t, reduced);
initObservers();
decryptHeadings();
// subliminal(() => theme);  // kilatan teks acak dimatikan atas permintaan
onKonami(() => { if (!isRoot && $("#term")) { $("#term")?.scrollIntoView({ block: "center" }); setRoot(true); } });
consoleHello(D.profile);
clock(); setInterval(clock, 15_000);
void boot();
// About: teks tersensor (klik = decrypt) + facts yang ter-decrypt saat terlihat
document.querySelectorAll<HTMLButtonElement>(".redact").forEach((b) => b.addEventListener("click", () => {
  if (b.classList.contains("open")) return;
  b.classList.add("open"); b.removeAttribute("aria-label");
  const s = b.dataset.secret ?? "";
  if (reduced) b.textContent = s; else decrypt(b, s, 600);
}, { once: true }));
{
  const dd = [...document.querySelectorAll<HTMLElement>(".facts-strip .dec")];
  if (dd.length && !reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const el = e.target as HTMLElement; decrypt(el, el.dataset.final ?? "", 900); io.unobserve(el); } }), { threshold: 0.6 });
    dd.forEach((el) => io.observe(el));
  }
}
{ const m = $("#motd-text"); if (m && D.motd.length) m.textContent = D.motd[Math.floor(Math.random() * D.motd.length)]!; }
void gitlog();

// Intro 3D: sekali per sesi, hanya di beranda, dilewati untuk reduced motion / hemat data.
// Konten situs sudah ada di HTML di belakang overlay, jadi SEO dan pembaca layar tidak terpengaruh.
{
  const ov = $<HTMLDivElement>("#intro");
  const cv = $<HTMLCanvasElement>("#intro-cv");
  let seen = false, returning = false;
  try {
    seen = sessionStorage.getItem("pf:intro") === "1";
    // pernah menonton versi penuh (tab lain / hari lain) -> versi pendek: handshake SSH lalu masuk, tanpa suara
    returning = localStorage.getItem("pf:intro-full") === "1" && sessionStorage.getItem("pf:intro-replay") !== "1";
    sessionStorage.removeItem("pf:intro-replay");
  } catch { /* */ }
  const lp = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (ov && cv && !seen && !reduced && !lp) {
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    // Zoom selesai: monitor 3D berubah jadi terminal beranda. Salinan #term mulai dari kotak monitor lalu mengecil ke tempat aslinya.
    const land = (from: { left: number; top: number; width: number; height: number }) => {
      const term = $("#term"), to = term?.getBoundingClientRect();
      if (!term || !to || !to.width || to.top > innerHeight - 80 || to.bottom < 80 || !term.animate) return false;
      const g = term.cloneNode(true) as HTMLElement;
      g.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id")); g.removeAttribute("id"); g.removeAttribute("role");
      g.className = "term intro-ghost"; g.inert = true; g.setAttribute("aria-hidden", "true");
      const gb = g.querySelector(".term-body"); if (gb) gb.innerHTML = `<p class="cmd"><span class="prompt">${esc(D.profile.handle)}@lab:~$</span> ssh ${esc(D.profile.handle)}@lab</p><p>ACCESS GRANTED</p><p class="cmd"><span class="prompt">${esc(D.profile.handle)}@lab:~$</span> ./portfolio</p>`;
      document.body.appendChild(g); term.style.visibility = "hidden";
      const px = (r: { left: number; top: number; width: number; height: number }) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      const opt: KeyframeAnimationOptions = { duration: 1050, fill: "forwards" };
      if (gb) { // ukuran huruf mulai dari ukuran teks di monitor, supaya perpindahannya terasa menyambung
        const small = getComputedStyle(term.querySelector(".term-body")!).fontSize, big = `${Math.min(30, from.width * 0.0232)}px`;
        gb.animate([{ fontSize: big }, { fontSize: big, offset: 0.2, easing: "cubic-bezier(.6,0,.2,1)" }, { fontSize: small }], opt);
      }
      const done = () => { term.style.visibility = ""; g.remove(); };
      g.animate([{ ...px(from), opacity: 0 }, { ...px(from), opacity: 1, offset: 0.2, easing: "cubic-bezier(.6,0,.2,1)" }, { ...px(to), opacity: 1 }], opt).finished.then(done, done);
      return true;
    };
    let closed = false;
    // suara baru boleh mulai setelah lampu dan semua monitor menyala
    let isLit = false, setLit = () => {}; const lit = new Promise<void>((ok) => { setLit = () => {
      isLit = true; ov.classList.add("lit"); ok();
      const st = $("#intro-status"); if (st) st.innerHTML = "&gt; connection established. welcome, visitor";
    }; });
    const close = (rect?: { left: number; top: number; width: number; height: number }) => {
      closed = true;
      try { sessionStorage.setItem("pf:intro", "1"); if (txStarted) localStorage.setItem("pf:intro-full", "1"); } catch { /* */ }
      // mendarat di beranda: biarkan suara menyelesaikan "Look around.", hanya subtitle & gelombang yang berhenti. Esc: suara memudar
      if (rect && audio && !audio.paused) { running = false; cancelAnimationFrame(raf); ov.classList.remove("tx"); audio = null; } else stopTx();
      document.body.style.overflow = "";
      const landed = rect ? land(rect) : false;
      setTimeout(() => { ov.classList.add("out"); void decryptName(); }, landed ? 230 : 0);
      setTimeout(() => ov.remove(), landed ? 1200 : 900);
      removeEventListener("keydown", onKey);
    };
    let ctl: { enter(): void; skip(): void; focus(i: number): void; wave(d: Uint8Array | null): void } | null = null;
    // handshake SSH singkat sebelum zoom (randomart = algoritma "drunken bishop" OpenSSH, dari byte acak)
    let entering = false;
    const randomart = () => {
      const W = 17, H = 9, g = new Array(W * H).fill(0); let x = 8, y = 4;
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      for (const b of bytes) for (let k = 0; k < 4; k++) { const m = (b >> (k * 2)) & 3; x = Math.max(0, Math.min(W - 1, x + (m & 1 ? 1 : -1))); y = Math.max(0, Math.min(H - 1, y + (m & 2 ? 1 : -1))); g[y * W + x]++; }
      const C = " .o+=*BOX@%&#/^"; const rows = [];
      for (let r = 0; r < H; r++) { let line = "|"; for (let c = 0; c < W; c++) line += r === 4 && c === 8 ? "S" : r === y && c === x ? "E" : C[Math.min(g[r * W + c], C.length - 1)]; rows.push(line + "|"); }
      const fp = btoa(String.fromCharCode(...bytes)).replace(/=+$/, "").slice(0, 43);
      return { fp, art: ["+--[ED25519 256]--+", ...rows, "+----[SHA256]-----+"] };
    };
    const enter = (keepVoice = false) => {
      if (entering) return; entering = true; if (!keepVoice) stopTx();
      const box = document.createElement("pre"); box.className = "intro-ssh"; box.setAttribute("aria-hidden", "true"); ov.appendChild(box);
      ov.classList.add("ssh");
      const { fp, art } = randomart();
      const lines = [`$ ssh ${D.profile.handle}@lab`, `ED25519 key fingerprint is SHA256:${fp}`, ...art, "Authenticated using \"publickey\".", "__GRANTED__"];
      let i = 0;
      const tick = () => {
        if (i < lines.length) {
          // tahan baris ACCESS GRANTED sampai suara benar-benar mengucapkannya
          if (keepVoice && lines[i] === "__GRANTED__" && clock() < GRANT_AT && clock() > 0) { setTimeout(tick, 30); return; }
          const l = lines[i++]!;
          box.insertAdjacentHTML("beforeend", l === "__GRANTED__" ? `<b class="granted">ACCESS GRANTED</b>` : `${esc(l)}\n`);
          setTimeout(tick, i <= 2 ? (keepVoice ? 120 : 160) : l === "__GRANTED__" ? 0 : keepVoice ? 30 : 45);
        } else setTimeout(() => { ov.classList.add("zoom"); box.classList.add("fade"); if (ctl) ctl.enter(); else close(); }, 520);
      };
      tick();
    };
    // transmisi suara (opsional, hanya setelah klik: browser memblokir autoplay suara)
    const CUES: [number, string][] = [
      [0, "Greetings, recruiter."], [2.75, "You came looking for talent..."], [6.28, "I came prepared."],
      [8.67, "I break my own systems..."], [11.03, "so attackers can't break yours."], [14.75, "Logs."],
      [16.4, "Pipelines."], [18.0, "Detections."], [19.95, "Measured..."], [21.38, "not guessed."],
      [23.9, "Access granted."], [26.35, "Look around."],
    ];
    const GRANT_AT = 23.9;
    const sub = $("#intro-subtitle"), enterBtn = $<HTMLButtonElement>("#intro-enter");
    let audio: HTMLAudioElement | null = null, cue = -1, raf = 0, txStarted = false, silentT0 = 0, running = false;
    // jam transmisi: waktu audio kalau bersuara, atau jam virtual kalau browser memblokir suara (subtitle tetap jalan)
    let analyser: AnalyserNode | null = null; const waveBuf = new Uint8Array(1024);
    // kekerasan suara transmission.mp3 tiap 50 ms (0-z), dihitung dari file aslinya. Dengan ini gelombangnya tetap pas walau AudioContext diblokir
    const ENV = "09hzzzxvxmga778c72rybinzztvusp5311110000000000000000000swlgtrrxzzscrtt7ir66aepmonc9326753100000000000000000000000000000000000ikjgboyusm9lm59cpsqlm978852000000000000000000000imqpezyuapxonnorswxe9bni955db94378841000000000036nprq9cfsnmacrmibc3ihosqg47srkbcbtvrlda56787300000000000000000000000000001uzyzzumhc6ba997410000000000000001fnmo98rupjf932466420000000000000pu6bero9mlilea74677310000000000000000017mzzppoklnb86931000000000000omspqn72fzsac86643721000000000000000000000000000002orv3fbgznfh5dturmbaa96865320000000000000000000002vzcwsrsnoof86631000";
    const amp = (t: number) => { const x = Math.max(0, t * 20), i = Math.floor(x), v = (k: number) => (t < 0 ? 0 : parseInt(ENV[k] ?? "0", 36) / 35); return v(i) + (v(i + 1) - v(i)) * (x - i); };
    const wcv = $<HTMLCanvasElement>("#intro-wave"), wg = wcv?.getContext("2d") ?? null;
    // batang suara keluar dari tombol ke kiri dan kanan: yang paling dekat tombol = suara saat ini, makin jauh = sesaat sebelumnya
    const drawWave = (t: number) => {
      if (!wcv || !wg || !enterBtn) return;
      const r = Math.min(2, devicePixelRatio || 1), W = wcv.clientWidth, H = wcv.clientHeight;
      if (wcv.width !== Math.round(W * r)) { wcv.width = Math.round(W * r); wcv.height = Math.round(H * r); }
      wg.setTransform(r, 0, 0, r, 0, 0); wg.clearRect(0, 0, W, H); wg.fillStyle = "#e5232d";
      const x0 = wcv.offsetTop < 0 ? 2 : enterBtn.offsetWidth / 2 + 12, // HP: di atas tombol, jadi mulai dari tengah
         n = Math.floor((W / 2 - x0) / 6);
      for (let k = 0; k < n; k++) {
        const q = 1 - k / n, h = Math.max(2, amp(t - k * 0.03) * (H - 4) * (0.35 + 0.65 * q));
        wg.globalAlpha = 0.95 * Math.pow(q, 1.3);
        wg.fillRect(W / 2 + x0 + k * 6, (H - h) / 2, 3, h); wg.fillRect(W / 2 - x0 - k * 6 - 3, (H - h) / 2, 3, h);
      }
    };
    const clock = () => (audio ? audio.currentTime : silentT0 ? (performance.now() - silentT0) / 1000 : 0);
    const subLoop = () => {
      if (!running || !sub) return;
      const t = clock(); let i = -1;
      // handshake dimulai ~1,6 dtk sebelum "Access granted" supaya baris ACCESS GRANTED muncul tepat bersamaan
      if (!entering && t >= GRANT_AT - 1.6) enter(true);
      for (let k = 0; k < CUES.length; k++) if (t >= CUES[k]![0]) i = k;
      drawWave(t);
      if (analyser && audio && !audio.paused) { analyser.getByteTimeDomainData(waveBuf); ctl?.wave(waveBuf); }
      if (i >= 0) {
        const [t0, txt] = CUES[i]!; const n = Math.min(txt.length, Math.ceil((t - t0) * 28));
        if (i !== cue || sub.dataset.n !== String(n)) { sub.innerHTML = `<span class="p">&gt;</span> ${esc(txt.slice(0, n))}<span class="c">_</span>`; sub.dataset.n = String(n); cue = i; }
      }
      raf = requestAnimationFrame(subLoop);
    };
    const stopTx = (fade = true) => {
      running = false; cancelAnimationFrame(raf); ov.classList.remove("tx"); ctl?.wave(null); ctl?.focus(-1);
      if (!audio) return; const a = audio; audio = null;
      if (!fade) { a.pause(); return; }
      const v0 = a.volume, t0 = performance.now();
      const step = () => { const k = (performance.now() - t0) / 600; if (k >= 1) { a.pause(); return; } a.volume = v0 * (1 - k); requestAnimationFrame(step); };
      step();
    };
    const onEnded = () => { stopTx(false); if (!entering) setTimeout(() => enter(), 700); };
    const playFrom = (at: number, gesture = false) => {
      const a = new Audio("/audio/transmission.mp3"); a.volume = 0.9; a.currentTime = at;
      // analyser untuk gelombang suara: hanya saat ada klik (AudioContext tanpa klik = suara bisa senyap)
      if (gesture && "AudioContext" in window) {
        try {
          const ac = new AudioContext(); const src = ac.createMediaElementSource(a);
          analyser = ac.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser); analyser.connect(ac.destination); void ac.resume();
        } catch { analyser = null; }
      }
      // diklik saat ruangan masih gelap: "buka kunci" suara di dalam klik ini (syarat Safari), lalu tunggu monitor menyala
      if (!isLit) { a.muted = true; a.play().catch(() => { /* dijeda tepat di bawah */ }); a.pause(); }
      return lit.then(() => { if (closed || entering) throw 0; a.muted = false; a.currentTime = at; return a.play(); }).then(() => { audio = a; a.addEventListener("ended", onEnded); return true; }).catch(() => false);
    };
    const run = () => { running = true; cue = -1; ov.classList.add("tx"); cancelAnimationFrame(raf); subLoop(); };
    // Klik pertama = mulai transmisi (suara + subtitle bersamaan), lalu masuk sendiri saat "Access granted".
    // Selama transmisi, klik diabaikan supaya tidak melompat; Esc tetap untuk skip.
    // Kalau browser mengizinkan autoplay, transmisi langsung mulai tanpa klik.
    const setBtn = (txt: string, live = false) => { if (enterBtn) { enterBtn.textContent = txt; enterBtn.classList.toggle("live", live); } };
    const begin = (silentFallback: boolean) => {
      if (txStarted || entering) return;
      txStarted = true;
      if (!isLit) setBtn("[ powering on... ]", true);
      void playFrom(0, silentFallback).then((ok) => {
        if (entering || closed) return;
        if (!ok) { if (!silentFallback) { txStarted = false; return; } silentT0 = performance.now(); }
        setBtn("[ receiving transmission ]", true); run();
      });
    };
    if (!returning) void lit.then(() => { if (!closed) begin(false); });
    // selama transmisi: klik = jeda, klik lagi = lanjut (subtitle & "Access granted" ikut berhenti)
    let paused = false, pausedAt = 0;
    const togglePause = () => {
      if (!running && !paused) return;
      if (!paused) {
        paused = true; pausedAt = performance.now(); running = false; cancelAnimationFrame(raf); audio?.pause();
        setBtn("[ paused · click to resume ]"); enterBtn?.classList.add("paused");
      } else {
        paused = false; if (silentT0) silentT0 += performance.now() - pausedAt;
        enterBtn?.classList.remove("paused"); setBtn("[ receiving transmission ]", true);
        const go = () => { running = true; subLoop(); };
        if (audio) void audio.play().then(go).catch(go); else go();
      }
    };
    const connectOrEnter = () => { if (entering) return; if (!txStarted) begin(true); else togglePause(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") (ctl ? ctl.skip() : close()); else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); connectOrEnter(); } };
    addEventListener("keydown", onKey);
    enterBtn?.addEventListener("click", connectOrEnter);
    cv.addEventListener("click", connectOrEnter);
    $<HTMLButtonElement>("#intro-enter")?.focus();
    import("./intro")
      .then(({ startIntro }) => {
        if (closed) return;
        const acc = getComputedStyle(root).getPropertyValue("--acc").trim() || "#e5232d";
        ctl = startIntro(cv, { accent: acc, onDone: close, onLit: () => setLit() });
        if (returning) { ov.classList.add("short"); setTimeout(() => enter(), 450); }
      })
      .catch((e) => { console.warn("intro off:", e); close(); });
  } else ov?.remove();
}

// Latar 3D: dimuat terakhir (setelah load + idle) supaya teks tampil dulu. Gagal = konten tetap utuh.
const canvas = $<HTMLCanvasElement>("#net");
const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
const lowPower = conn?.saveData || (navigator.hardwareConcurrency || 8) <= 2;
if (canvas && !lowPower) {
  const idle = (fn: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 1200));
  const go = () => idle(() => {
    import("./scene")
      .then(({ startScene }) => { scene = startScene(canvas, { reduced, calm: canvas.hasAttribute("data-calm") }); applyTheme(theme); })
      .catch((e) => { console.warn("scene off:", e); canvas.remove(); });
  });
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
} else canvas?.remove();

// ---------- CV pop-up "classified file" ----------
function openCv() {
  const dlg = document.querySelector<HTMLDialogElement>("#cv-dlg");
  if (!dlg || typeof dlg.showModal !== "function") { window.open(D.profile.cv, "_blank", "noopener"); return; }
  if (dlg.open) return;
  dlg.classList.remove("in"); dlg.showModal(); void dlg.offsetWidth; dlg.classList.add("in");
}
(() => {
  const dlg = document.querySelector<HTMLDialogElement>("#cv-dlg");
  document.querySelectorAll<HTMLAnchorElement>("a[data-cv]").forEach((a) => a.addEventListener("click", (e) => { if (!dlg) return; e.preventDefault(); openCv(); }));
  if (dlg) {
    dlg.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  }
})();

// menu bahasa: tutup saat klik di luar atau Esc
(() => {
  const m = document.querySelector<HTMLDetailsElement>(".lang-menu");
  if (!m) return;
  document.addEventListener("click", (e) => { if (m.open && !m.contains(e.target as Node)) m.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.open) { m.open = false; m.querySelector("summary")?.focus(); } });
})();

// halaman proyek: daftar 01-06 menandai bagian yang sedang dibaca
{ const links = [...document.querySelectorAll<HTMLAnchorElement>(".cs-rail a")];
  if (links.length) {
    const secs = links.map((a) => document.querySelector<HTMLElement>(a.getAttribute("href")!)!);
    const mark = () => { let k = 0; secs.forEach((x, i) => { if (x.getBoundingClientRect().top < innerHeight * 0.4) k = i; }); if (innerHeight + scrollY >= document.body.scrollHeight - 4) k = secs.length - 1; links.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); }); };
    addEventListener("scroll", mark, { passive: true }); mark();
  } }
// map kecil di bawah halaman proyek: gambarnya yang membesar ke halaman berikutnya, bukan gambar utama halaman ini
{ const hero = $(".cs-art .vt"), name = hero?.style.viewTransitionName ?? "";
  document.querySelectorAll<HTMLElement>(".fold").forEach((a) => a.addEventListener("click", () => {
    const art = a.querySelector<SVGElement>(".art"); if (!hero || !art) return;
    hero.style.viewTransitionName = "none"; art.style.viewTransitionName = `art-${a.dataset.p}`;
  }));
  addEventListener("pageshow", (e) => { if (e.persisted && hero) { hero.style.viewTransitionName = name; document.querySelectorAll<SVGElement>(".fold .art").forEach((x) => { x.style.viewTransitionName = "none"; }); } });
}
