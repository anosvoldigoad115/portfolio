// Efek tambahan: teks "dekripsi", kilatan subliminal, glitch layar, root mode.
const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFabcdef";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Teks acak lalu "terkunci" huruf demi huruf, seperti string yang sedang didekripsi.
export function decrypt(el: HTMLElement, final: string, ms = 700) {
  if (reduced) { el.textContent = final; return; }
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / ms);
    const lock = Math.floor(p * final.length);
    let s = final.slice(0, lock);
    for (let i = lock; i < final.length; i++) s += final[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0]!;
    el.textContent = s;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function decryptHeadings() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const t = e.target.querySelector<HTMLElement>(".txt");
    if (t) decrypt(t, t.dataset.final ?? "");
    io.unobserve(e.target);
  }), { threshold: 0.6 });
  document.querySelectorAll<HTMLElement>(".sec").forEach((h) => {
    const num = h.querySelector(".num");
    const text = [...h.childNodes].filter((n) => n !== num).map((n) => n.textContent ?? "").join("").trim();
    [...h.childNodes].forEach((n) => n !== num && n.remove());
    const span = document.createElement("span");
    span.className = "txt"; span.dataset.final = text; span.textContent = text;
    h.append(" ", span);
    io.observe(h);
  });
}

// Kalimat orisinal bertema keamanan. Ganti sesuka Anda.
const WHISPERS = ["assume breach", "read the logs", "trust nothing", "verify everything", "least privilege", "patch tuesday", "who is watching?", "it's always dns"];

// Kilatan satu-dua frame, jarang (30-70 detik sekali), hanya di tema signal, dan mati di reduced-motion.
export function subliminal(getTheme: () => string) {
  if (reduced) return;
  const tick = (): void => {
    setTimeout(() => {
      if (getTheme() === "signal" && !document.hidden && document.activeElement?.id !== "term-in") flash(WHISPERS[(Math.random() * WHISPERS.length) | 0]!);
      tick();
    }, 30000 + Math.random() * 40000);
  };
  tick();
}
export function flash(text: string, ms = 70) {
  if (reduced) return;
  const d = document.createElement("div");
  d.className = "flash"; d.setAttribute("aria-hidden", "true"); d.textContent = text;
  document.body.append(d);
  setTimeout(() => d.remove(), ms);
}
export function shake() {
  if (reduced) return;
  document.body.classList.remove("shake"); void document.body.offsetWidth;
  document.body.classList.add("shake");
  setTimeout(() => document.body.classList.remove("shake"), 400);
}

// Konami code: ↑ ↑ ↓ ↓ ← → ← → b a
export function onKonami(cb: () => void) {
  const seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let i = 0;
  addEventListener("keydown", (e) => { i = e.key === seq[i] ? i + 1 : (e.key === seq[0] ? 1 : 0); if (i === seq.length) { i = 0; cb(); } });
}

// Pesan untuk orang yang membuka DevTools. Recruiter teknis memang suka mengintip.
export function consoleHello(profile: { email: string }) {
  const big = "font: 700 16px monospace; color: #e5232d";
  const sm = "font: 12px monospace; color: #8d8480";
  console.log("%c> you opened devtools.%c\nGood instinct. Built with Astro + TypeScript + three.js. Source is readable.\nTry the terminal: help, ls, cat <project>. There are hidden commands.\nContact: " + profile.email, big, sm);
}
