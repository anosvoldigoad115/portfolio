// Data ringkas yang dikirim ke browser (terminal, palette). Dibuat saat build, per bahasa.
import { profile, about, projects, skills, certs, motd, timeline, usedIn } from "./content";
import { UI, L, localePath, LANGS, LANG_NAMES, type Lang } from "../i18n/ui";

export function clientData(lang: Lang, path: string) {
  return {
    lang,
    ui: { ...UI.en, ...UI[lang] },
    profile: { handle: profile.handle, name: profile.name, role: L(profile.role, lang), email: profile.email, cv: profile.cv, photo: profile.photo, githubUser: profile.githubUser, socials: profile.socials },
    about: about.map((a) => L(a, lang)),
    projects: projects.map((p) => ({
      id: p.id, title: L(p.title, lang), kind: p.kind, summary: L(p.summary, lang), stack: p.stack,
      metrics: p.metrics.map(([k, v]) => [L(k, lang), v == null ? null : L(v, lang)]),
      url: localePath(lang, `/projects/${p.id}/`),
    })),
    skills: Object.fromEntries(Object.entries(skills).map(([g, l]) => [g, l.map((s) => ({ name: s.name, level: s.level }))])),
    usedIn,
    certs: certs.length,
    langs: LANGS.map((l) => ({ code: l, name: LANG_NAMES[l], url: localePath(l, path) })),
    home: localePath(lang, "/"),
    motd,
    timeline: timeline.filter((t) => !/x/.test(t.date) && !/^TODO/.test(L(t.text, lang))).map((t) => ({ date: t.date, tag: t.tag, text: L(t.text, lang) })),
  };
}
export type ClientData = ReturnType<typeof clientData>;
/** Serialisasi aman untuk <script type="application/json">. */
export const toJson = (d: unknown) => JSON.stringify(d).replace(/</g, "\\u003c");
