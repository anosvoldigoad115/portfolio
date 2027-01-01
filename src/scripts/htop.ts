// "htop" di terminal beranda: skill tampil seperti daftar proses. Tidak ada persentase kemampuan:
// panjang batang = jumlah alat per kategori, kolom PROJ = jumlah proyek di situs ini yang memakainya.
import type { ClientData } from "../data/client";

interface Api { D: ClientData; esc: (s: string) => string; onQuit: () => void }
const STATE: Record<string, [string, string]> = { daily: ["R", "running"], project: ["S", "sleeping"], learning: ["D", "loading"] };
const RANK: Record<string, number> = { daily: 0, project: 1, learning: 2 };

export function startHtop({ D, esc, onQuit }: Api) {
  const term = document.getElementById("term")!, body = document.getElementById("term-body")!, form = document.getElementById("term-form")!;
  const title = term.querySelector(".term-title"), oldTitle = title?.textContent ?? "";
  if (title) title.textContent = "htop";
  const groups = Object.keys(D.skills), max = Math.max(...groups.map((g) => D.skills[g]!.length));
  const rows = groups.flatMap((g) => D.skills[g]!.map((s) => ({ ...s, g, used: Object.keys(D.usedIn).filter((p) => D.usedIn[p]!.includes(s.name)) }))).map((r, i) => ({ ...r, pid: 101 + i * 7 }));
  const SORTS = ["S", "PROJ", "PID"] as const;
  let sort = 0, filter = -1, sel = 0;
  const box = document.createElement("div"); box.className = "ht"; box.tabIndex = 0; box.setAttribute("aria-label", "htop: skills as processes");
  body.hidden = form.hidden = true; body.after(box); term.classList.add("htop");
  const list = () => rows.filter((r) => filter < 0 || r.g === groups[filter]).sort((a, b) => [RANK[a.level]! - RANK[b.level]! || b.used.length - a.used.length, b.used.length - a.used.length || RANK[a.level]! - RANK[b.level]!, 0][sort]! || a.pid - b.pid);
  const meter = (g: string) => {
    const l = D.skills[g]!, n = (k: string) => l.filter((s) => s.level === k).length;
    const seg = (k: string) => `<i class="h-${k}" style="width:${(n(k) / max) * 100}%"></i>`;
    return `<div class="hm"><span>${esc(g)}</span><b>${seg("daily")}${seg("project")}${seg("learning")}</b><em>${l.length}</em></div>`;
  };
  const up = () => { const s = Math.round(performance.now() / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const count = (k: string) => rows.filter((r) => r.level === k).length;
  const render = () => {
    const l = list(); sel = Math.max(0, Math.min(sel, l.length - 1)); const top = box.querySelector(".hl")?.scrollTop ?? 0, cur = l[sel]!;
    box.innerHTML = `<div class="hh"><div>${groups.map(meter).join("")}</div><div class="hs">Tasks: <b>${rows.length}</b> tools<br><u class="h-daily">R</u> ${count("daily")} daily · <u class="h-project">S</u> ${count("project")} project<br><u class="h-learning">D</u> ${count("learning")} learning<br>Uptime: <b id="ht-up">${up()}</b></div></div>
<div class="hr hhd"><span>PID</span><span>USER</span><span class="${sort === 0 ? "on" : ""}">S</span><span class="${sort === 1 ? "on" : ""}">PROJ</span><span>GROUP</span><span>Command</span></div>
<div class="hl" role="listbox">${l.map((r, i) => `<div class="hr${i === sel ? " sel" : ""}" role="option" aria-selected="${i === sel}" data-i="${i}"><span>${r.pid}</span><span>${esc(D.profile.handle)}</span><span class="h-${r.level}">${STATE[r.level]![0]}</span><span>${r.used.length || "-"}</span><span>${esc(r.g)}</span><span>${esc(r.name)}</span></div>`).join("")}</div>
<div class="hd"><b>${esc(cur.name)}</b> ${esc(cur.level)}${cur.used.length ? ` · used in: ${cur.used.map((id) => { const p = D.projects.find((x) => x.id === id); return p ? `<a href="${esc(p.url)}">${esc(id)}</a>` : esc(id); }).join(", ")}` : " · not used in a listed project"}</div>
<div class="hf"><button data-k="f"><i>F4</i>${filter < 0 ? "all" : esc(groups[filter]!)}</button><button data-k="s"><i>F6</i>sort:${SORTS[sort]}</button><button data-k="q"><i>F10</i>quit</button><span>bars = tool count</span></div>`;
    const hl = box.querySelector<HTMLElement>(".hl")!, on = hl.querySelector<HTMLElement>(".sel"); hl.scrollTop = top;
    if (on) { const y = on.offsetTop - hl.offsetTop; if (y < hl.scrollTop) hl.scrollTop = y; else if (y + on.offsetHeight > hl.scrollTop + hl.clientHeight) hl.scrollTop = y + on.offsetHeight - hl.clientHeight; }
  };
  const tick = setInterval(() => { const e = document.getElementById("ht-up"); if (e) e.textContent = up(); }, 1000);
  const quit = () => { clearInterval(tick); box.remove(); body.hidden = form.hidden = false; term.classList.remove("htop"); if (title) title.textContent = oldTitle; onQuit(); };
  const act = (k: string) => {
    if (k === "q") return quit();
    if (k === "f") { filter = filter + 1 >= groups.length ? -1 : filter + 1; sel = 0; } else if (k === "s") { sort = (sort + 1) % SORTS.length; sel = 0; } else if (k === "u") sel--; else if (k === "d") sel++; else return;
    render();
  };
  box.addEventListener("keydown", (e) => {
    const k = ({ q: "q", F10: "q", Escape: "q", F4: "f", f: "f", F6: "s", s: "s", ArrowUp: "u", k: "u", ArrowDown: "d", j: "d" } as Record<string, string>)[e.key] ?? (e.ctrlKey && e.key === "c" ? "q" : "");
    if (k) { e.preventDefault(); act(k); box.focus({ preventScroll: true }); }
  });
  box.addEventListener("click", (e) => {
    const el = e.target as Element, b = el.closest<HTMLElement>("button"), r = el.closest<HTMLElement>("[data-i]"); e.stopPropagation();
    if (b) act(b.dataset.k!); else if (r) { sel = Number(r.dataset.i); render(); }
    if (!el.closest("a") && box.isConnected) box.focus({ preventScroll: true });
  });
  render(); box.focus({ preventScroll: true });
}
