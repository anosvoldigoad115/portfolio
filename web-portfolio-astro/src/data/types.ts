// Tipe data konten. Editor (VS Code) akan memberi peringatan kalau ada field yang salah ketik.
export const LANGS = ["en", "id", "zh", "es", "fr", "de", "ja", "ko", "ru", "pt"] as const;
export type Lang = (typeof LANGS)[number];

/** Teks biasa (sama untuk semua bahasa) atau per bahasa. Bahasa yang kosong jatuh ke "en". */
export type Localized = string | ({ en: string } & Partial<Record<Lang, string>>);

export interface Social { label: string; url: string; icon: string }
export interface Profile {
  handle: string; name: string; fullName?: string; role: Localized; location: Localized; tagline: Localized; status: Localized;
  email: string; cv: string; photo: string; githubUser: string; socials: Social[];
}
/** [label, nilai]. nilai null = belum diukur. */
export type Metric = [Localized, Localized | null];
export interface CaseStudy {
  problem?: Localized; approach?: Localized[]; architecture?: string; results?: Localized; lessons?: Localized[]; next?: Localized[];
}
export interface Project {
  id: string; title: Localized; kind: string; year: string; summary: Localized; stack: string[];
  metrics: Metric[]; repo: string; demo: string; caseStudy?: CaseStudy;
}
export interface Cert { name: Localized; issuer: Localized; date: string; status: "earned" | "progress"; url: string }
export type SkillLevel = "daily" | "project" | "learning";
export interface Skill { name: string; icon: string; level: SkillLevel }
export interface TimelineItem { date: string; tag: string; text: Localized }
