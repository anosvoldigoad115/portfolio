// "irssi" di terminal beranda: klien IRC gaya lama (bracket + warna ANSI), sepenuhnya lokal.
// Tidak ada server, tidak ada yang dikirim. Satu-satunya penghuni channel adalah bot kata kunci, dan itu dikatakan terang-terangan.
import type { ClientData } from "../data/client";

interface Api { D: ClientData; esc: (s: string) => string; openCv: () => void; onQuit: () => void }
const CH = "#putu-lab", BOT = "labbot";
const BANNER = [
  "█▀█ █ █ ▀█▀ █ █   █ █▀█ █▀▀",
  "█▀▀ █ █  █  █ █ ▄ █ █▀▄ █  ",
  "▀   ▀▀▀  ▀  ▀▀▀   ▀ ▀ ▀ ▀▀▀",
];

export const IRC_TAB = ["/help", "/join", "/me", "/names", "/nick", "/topic", "/whois", "/clear", "/quit", "!help", "!about", "!projects", "!skills", "!contact", "!cv"];

export function startIrc({ D, esc, openCv, onQuit }: Api) {
  const term = document.getElementById("term")!, body = document.getElementById("term-body")!, prompt = document.getElementById("term-prompt")!;
  const title = term.querySelector(".term-title"), oldTitle = title?.textContent ?? "";
  if (title) title.textContent = "irssi: #putu-lab";
  const oldPrompt = prompt.textContent, kept = [...body.childNodes];
  body.replaceChildren(); term.classList.add("irc");
  const bar = document.createElement("div"); bar.className = "irc-bar"; body.after(bar);
  let nick = `guest${100 + Math.floor(Math.random() * 900)}`, joined = true, alive = true;
  const hm = () => new Date().toTimeString().slice(0, 5);
  const c = (k: string, s: string) => `<span class="i${k}">${s}</span>`;
  const put = (html: string) => { body.insertAdjacentHTML("beforeend", `<p>${html}</p>`); body.scrollTop = body.scrollHeight; };
  const sys = (html: string) => put(`${c("d", hm())} ${c("b", "-")}${c("c", ":")}${c("b", "-")} ${html}`);
  const say = (who: string, html: string, bot = false) => put(`${c("d", hm())} ${c("b", "&lt;")}${bot ? c("g", "@") : ""}${c(bot ? "c" : "w", esc(who))}${c("b", "&gt;")} ${html}`);
  const paint = () => {
    prompt.textContent = `[${joined ? CH : "status"}]`;
    bar.innerHTML = `<span>[${hm()}] [${esc(nick)}(+i)] [${joined ? `${CH}(+nt)` : "no channel"}]</span><span>[local only] [/help] [/quit]</span>`;
  };
  const clock = setInterval(paint, 15000);
  const bot = (lines: string[]) => lines.forEach((l, i) => setTimeout(() => { if (alive && joined) say(BOT, l, true); }, 260 + i * 110));
  const link = (href: string, text: string) => `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ""}>${esc(text)}</a>`;
  const names = () => sys(`${c("m", CH)} ${c("b", "[")}${c("g", "@")}${BOT}${c("b", "]")} ${c("b", "[")}${esc(nick)}${c("b", "]")} ${c("d", "(1 bot, 1 you)")}`);
  const join = () => {
    joined = true; paint();
    sys(`${c("w", esc(nick))} ${c("b", "[")}${c("c", "you@your-browser")}${c("b", "]")} has joined ${c("m", CH)}`);
    sys(`topic: ${esc(D.profile.role)}`);
    names();
    bot([`hi ${c("w", esc(nick))}. I'm a keyword bot, not a person. try ${c("y", "!projects")}, ${c("y", "!contact")} or ${c("y", "!help")}`]);
  };
  const ASK: Record<string, () => string[]> = {
    help: () => [`${c("y", "!about !projects !skills !contact !cv")}`, `client commands: ${c("y", "/help")}`],
    about: () => [`${c("w", esc(D.profile.name))}: ${esc(D.profile.role)}`, esc(D.about[0] ?? "")],
    projects: () => D.projects.filter((p) => !p.title.startsWith("TODO")).map((p) => `${link(p.url, p.title)} ${c("d", `[${esc(p.kind)}]`)} ${esc(p.stack.join(", "))}`),
    skills: () => Object.entries(D.skills).map(([g, l]) => `${c("c", esc(g))}: ${l.map((s) => esc(s.name)).join(", ")}`),
    contact: () => [`email: ${link(`mailto:${D.profile.email}`, D.profile.email)}`, ...D.profile.socials.map((s) => `${esc(s.label.toLowerCase())}: ${link(s.url, s.url.replace(/^https?:\/\/(www\.)?/, ""))}`)],
    cv: () => { openCv(); return [`opening ${link(D.profile.cv, D.profile.cv)}`]; },
  };
  const quit = () => {
    if (!alive) return; alive = false; clearInterval(clock); bar.remove(); term.classList.remove("irc"); prompt.textContent = oldPrompt; if (title) title.textContent = oldTitle;
    body.replaceChildren(...kept); onQuit(); body.scrollTop = body.scrollHeight;
  };
  const need = () => { if (!joined) sys(`you are not in a channel. ${c("y", `/join ${CH}`)}`); return joined; };
  const CMD: Record<string, (a: string[]) => void> = {
    help: () => { sys(`${c("y", "/join /part /names /topic /nick &lt;name&gt; /me &lt;text&gt; /whois &lt;nick&gt; /clear /quit")}`); sys(`ask the bot: ${c("y", "!help")}`); },
    join: (a) => { if (a[0] && a[0].toLowerCase() !== CH) return sys(`${esc(a[0])}: only ${c("m", CH)} exists here`); if (joined) return sys(`already on ${c("m", CH)}`); join(); },
    part: () => { if (!need()) return; joined = false; sys(`${c("w", esc(nick))} has left ${c("m", CH)}`); paint(); },
    names: () => { if (need()) names(); },
    topic: () => { if (need()) sys(`topic: ${esc(D.profile.role)}`); },
    nick: (a) => {
      const n = (a[0] ?? "").slice(0, 16);
      if (!/^[A-Za-z[\]\\`_^{|}][\w[\]\\`^{|}-]*$/.test(n)) return sys(`${c("r", "erroneous nickname")}`);
      if (n.toLowerCase() === BOT) return sys(c("r", "nickname is already in use"));
      sys(`${c("w", esc(nick))} is now known as ${c("w", esc(n))}`); nick = n; paint();
    },
    me: (a) => { if (need() && a.length) put(`${c("d", hm())} ${c("m", "*")} ${c("w", esc(nick))} ${esc(a.join(" "))}`); },
    whois: (a) => {
      const n = (a[0] ?? nick).toLowerCase();
      if (n === BOT) sys(`${BOT} is a keyword bot. it reads this site's own data and nothing else`);
      else if (n === nick.toLowerCase()) sys(`${esc(nick)} is you. nothing about you is sent or stored`);
      else if (n === D.profile.handle.toLowerCase()) { sys(`${c("w", esc(D.profile.handle))} is ${esc(D.profile.name)}, ${esc(D.profile.role)}`); sys(`currently away. ${c("y", "!contact")} reaches the human`); }
      else sys(`${esc(a[0] ?? "")}: no such nick`);
    },
    clear: () => body.replaceChildren(),
    quit,
  };
  const SAME: Record<string, string> = { exit: "quit", bye: "quit", q: "quit", who: "names", leave: "part", h: "help", j: "join" };

  put(`<span class="ibanner" aria-hidden="true">${BANNER.map((l, i) => c(["c", "b", "m"][i]!, l)).join("\n")}</span>`);
  put(`${c("b", "░▒▓")} ${c("w", "putu.irc")} ${c("d", "·")} old-school client, local channel ${c("b", "▓▒░")}`);
  sys(c("d", "simulation: no server, nothing you type leaves this page"));
  join();

  return {
    quit,
    handle(raw: string) {
      const s = raw.trim(); if (!s) return;
      if (/^(exit|quit|:q!?)$/i.test(s)) return quit();
      if (s[0] === "/") {
        const [k = "", ...a] = s.slice(1).split(/\s+/), f = CMD[SAME[k.toLowerCase()] ?? k.toLowerCase()];
        return f ? f(a) : sys(`${c("r", `unknown command: /${esc(k)}`)} ${c("d", "try /help")}`);
      }
      if (!need()) return;
      say(nick, esc(s));
      const key = s.match(/^!(\w+)/)?.[1]?.toLowerCase();
      if (key) return bot(Object.hasOwn(ASK, key) ? ASK[key]!() : [`no such trigger. ${c("y", "!help")}`]);
      bot([`I only know keywords. ${c("y", "!help")} lists them, ${c("y", "!contact")} reaches the human.`]);
    },
  };
}
