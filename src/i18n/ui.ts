// Teks antarmuka per bahasa. Tambah bahasa: tambahkan kodenya di LANGS (src/data/types.ts), lalu salin blok "en".
import { LANGS, type Lang, type Localized } from "../data/types";
export { LANGS, type Lang };

export const LANG_NAMES: Record<Lang, string> = { en: "English", id: "Bahasa Indonesia", de: "Deutsch", ru: "Русский" };
export const DEFAULT_LANG: Lang = "en";

export const UI: Record<Lang, Record<string, string>> = {
  en: {
    trace_btn: "run scan", trace_rerun: "scan again", trace_note: "Everything below is read by your own browser and never leaves it. It's roughly what any website can see without asking.",
    trace_k_tz: "timezone", trace_k_lang: "languages", trace_k_platform: "platform", trace_k_screen: "screen", trace_k_cpu: "CPU threads", trace_k_mem: "device memory",
    trace_k_touch: "touch", trace_k_scheme: "color scheme", trace_k_motion: "reduced motion", trace_k_net: "network", trace_k_gpu: "GPU (WebGL)", trace_k_ref: "came from",
    trace_k_fp: "fingerprint (hash)", trace_k_dnt: "Do Not Track", trace_unknown: "hidden", trace_direct: "direct / none", trace_yes: "yes", trace_no: "no",
    trace_sum: "{n} signals collected without a permission prompt.",
    case_file: "case file", declassified: "declassified",
    skip: "Skip to projects", nav_projects: "projects", nav_skills: "skills", nav_certs: "certs", nav_log: "log", nav_contact: "contact",
    cta_projects: "./view-projects", cta_term: "open terminal", scroll: "scroll",
    facts_location: "location", facts_role: "role", facts_projects: "projects", facts_tools: "tools", facts_status: "status",
    n_projects: "{n} public repos", n_tools: "{n} listed",
    all: "all", source: "source", source_soon: "source: soon", case_study: "case study →", na: "not measured yet",
    lv_daily: "daily: used routinely", lv_project: "project: used in a project", lv_learning: "learning: currently learning",
    contact_big: "Have a role or project that fits? <a id=\"mail-link\" href=\"#\">Send an email</a>.",
    gitlog_title: "live: latest public commits", gitlog_off: "GitHub feed unavailable right now.",
    cert_earned: "earned", cert_progress: "in progress", cert_verify: "verify ↗",
    palette_ph: "Type a command or search…", palette_hint: "↑↓ move · Enter run · Esc close",
    p_go: "Go to", p_theme: "Theme", p_lang: "Language", p_project: "Case study", p_copy: "Copy email", p_copied: "email copied", p_cv: "Download CV", p_social: "Open",
    term_intro: "Type <span class=\"hi\">help</span> to start, or try <span class=\"hi\">ls</span>, <span class=\"hi\">whoami</span>, <span class=\"hi\">cat soc-lab</span>.",
    redact_hint: "classified lines: click to decrypt", c_help: "list commands", c_whoami: "who am I", c_ls: "list projects", c_cat: "project details: cat soc-lab", c_skills: "skills by category",
    c_open: "jump to section: open projects|skills|certs|trace|log|contact", c_trace: "what this page can see about you", c_contact: "contact & socials", c_cv: "download CV",
    c_theme: "change colors: theme <name>", c_lang: "language: lang en|id|de|ru", c_history: "command history", c_clear: "clear screen",
    tip: "tip: <span class=\"hi\">Tab</span> autocompletes, <span class=\"hi\">↑ ↓</span> history, <span class=\"hi\">Ctrl+K</span> command palette.",
    cat_more: "type <span class=\"hi\">cat &lt;name&gt;</span> for details.", not_found: "not found. try", cmd_nf: "command not found", type_help: "type",
    to_card: "→ project card", to_case: "→ read case study", opening: "opening", pick_one: "pick one of",
    theme_now: "current theme", choices: "options", unknown: "unknown", lang_now: "language",
    root_in: "privilege escalated. welcome, root.", root_cmds: "root commands", root_exit: "to leave", root_out: "logged out of root.",
    denied: "permission denied (root required)", already_root: "already root. no sudo needed.", sudo_rm: "nice try. this attempt was logged to /var/log/auth.log",
    logout: "logout. (scroll down for the plain version)", empty: "(empty)",
    case_problem: "problem", case_approach: "approach", case_arch: "architecture", case_results: "results", case_lessons: "lessons", case_next: "next",
    case_back: "back to projects", case_nf: "Project not found.", repo_soon: "repo: soon",
  },
  id: {
    trace_btn: "jalankan scan", trace_rerun: "scan ulang", trace_note: "Semua data di bawah dibaca oleh browser Anda sendiri dan tidak dikirim ke mana pun. Kira-kira inilah yang bisa dilihat situs mana pun tanpa minta izin.",
    trace_k_tz: "zona waktu", trace_k_lang: "bahasa", trace_k_platform: "platform", trace_k_screen: "layar", trace_k_cpu: "thread CPU", trace_k_mem: "memori perangkat",
    trace_k_touch: "layar sentuh", trace_k_scheme: "mode warna", trace_k_motion: "kurangi animasi", trace_k_net: "jaringan", trace_k_gpu: "GPU (WebGL)", trace_k_ref: "datang dari",
    trace_k_fp: "fingerprint (hash)", trace_k_dnt: "Do Not Track", trace_unknown: "tersembunyi", trace_direct: "langsung / tidak ada", trace_yes: "ya", trace_no: "tidak",
    trace_sum: "{n} sinyal terkumpul tanpa satu pun permintaan izin.",
    case_file: "berkas kasus", declassified: "dideklasifikasi",
    skip: "Lewati ke proyek", nav_projects: "proyek", nav_skills: "skill", nav_certs: "sertifikat", nav_log: "log", nav_contact: "kontak",
    cta_projects: "./lihat-proyek", cta_term: "buka terminal", scroll: "gulir",
    facts_location: "lokasi", facts_role: "peran", facts_projects: "proyek", facts_tools: "tools", facts_status: "status",
    n_projects: "{n} repo publik", n_tools: "{n} tercatat",
    all: "semua", source: "source", source_soon: "source: segera", case_study: "studi kasus →", na: "belum diukur",
    lv_daily: "daily: dipakai rutin", lv_project: "project: dipakai di proyek", lv_learning: "learning: sedang dipelajari",
    contact_big: "Ada posisi atau proyek yang cocok? <a id=\"mail-link\" href=\"#\">Kirim email</a>.",
    gitlog_title: "live: commit publik terbaru", gitlog_off: "Feed GitHub sedang tidak tersedia.",
    cert_earned: "lulus", cert_progress: "sedang berjalan", cert_verify: "verifikasi ↗",
    palette_ph: "Ketik perintah atau cari…", palette_hint: "↑↓ pilih · Enter jalankan · Esc tutup",
    p_go: "Ke", p_theme: "Tema", p_lang: "Bahasa", p_project: "Studi kasus", p_copy: "Salin email", p_copied: "email disalin", p_cv: "Unduh CV", p_social: "Buka",
    term_intro: "Ketik <span class=\"hi\">help</span> untuk mulai, atau coba <span class=\"hi\">ls</span>, <span class=\"hi\">whoami</span>, <span class=\"hi\">cat soc-lab</span>.",
    redact_hint: "baris rahasia: klik untuk decrypt", c_help: "daftar perintah", c_whoami: "siapa saya", c_ls: "daftar proyek", c_cat: "detail proyek: cat soc-lab", c_skills: "skill per kategori",
    c_open: "buka bagian: open projects|skills|certs|trace|log|contact", c_trace: "apa yang bisa dilihat situs ini tentang Anda", c_contact: "kontak & sosmed", c_cv: "unduh CV",
    c_theme: "ganti warna: theme <nama>", c_lang: "bahasa: lang en|id|de|ru", c_history: "riwayat perintah", c_clear: "bersihkan layar",
    tip: "tip: <span class=\"hi\">Tab</span> autocomplete, <span class=\"hi\">↑ ↓</span> riwayat, <span class=\"hi\">Ctrl+K</span> command palette.",
    cat_more: "ketik <span class=\"hi\">cat &lt;nama&gt;</span> untuk detail.", not_found: "tidak ada. coba", cmd_nf: "command not found", type_help: "ketik",
    to_card: "→ kartu proyek", to_case: "→ baca studi kasus", opening: "membuka", pick_one: "pilih salah satu",
    theme_now: "tema sekarang", choices: "pilihan", unknown: "tidak dikenal", lang_now: "bahasa",
    root_in: "privilege escalated. selamat datang, root.", root_cmds: "perintah root", root_exit: "untuk keluar", root_out: "logout dari root.",
    denied: "permission denied (butuh root)", already_root: "sudah root. tidak perlu sudo.", sudo_rm: "nice try. percobaan ini dicatat di /var/log/auth.log",
    logout: "logout. (gulir ke bawah untuk versi biasa)", empty: "(kosong)",
    case_problem: "masalah", case_approach: "pendekatan", case_arch: "arsitektur", case_results: "hasil", case_lessons: "pelajaran", case_next: "berikutnya",
    case_back: "kembali ke proyek", case_nf: "Proyek tidak ditemukan.", repo_soon: "repo: segera",
  },
  // DE dan RU: terjemahan mesin oleh asisten AI. Minta penutur asli mengecek sebelum dipakai melamar.
  de: {
    skip: "Zu den Projekten springen", nav_projects: "projekte", nav_skills: "skills", nav_certs: "zertifikate", nav_log: "log", nav_contact: "kontakt",
    cta_projects: "./projekte-ansehen", cta_term: "terminal öffnen", scroll: "scrollen",
    facts_location: "ort", facts_role: "rolle", facts_projects: "projekte", facts_tools: "tools", facts_status: "status",
    n_projects: "{n} öffentliche Repos", n_tools: "{n} gelistet",
    all: "alle", source: "quellcode", source_soon: "quellcode: bald", case_study: "fallstudie →", na: "noch nicht gemessen",
    lv_daily: "daily: täglich im Einsatz", lv_project: "project: in Projekten genutzt", lv_learning: "learning: lerne ich gerade",
    contact_big: "Passende Stelle oder Projekt? <a id=\"mail-link\" href=\"#\">Schreib mir eine E-Mail</a>.",
    gitlog_title: "live: neueste öffentliche Commits", gitlog_off: "GitHub-Feed gerade nicht verfügbar.",
    cert_earned: "erworben", cert_progress: "in Arbeit", cert_verify: "prüfen ↗",
    palette_ph: "Befehl eingeben oder suchen…", palette_hint: "↑↓ wählen · Enter ausführen · Esc schließen",
    p_go: "Gehe zu", p_theme: "Theme", p_lang: "Sprache", p_project: "Fallstudie", p_copy: "E-Mail kopieren", p_copied: "E-Mail kopiert", p_cv: "Lebenslauf laden", p_social: "Öffnen",
    term_intro: "Tippe <span class=\"hi\">help</span>, oder probiere <span class=\"hi\">ls</span>, <span class=\"hi\">whoami</span>, <span class=\"hi\">cat soc-lab</span>.",
    c_help: "Befehle anzeigen", c_whoami: "wer ich bin", c_ls: "Projekte auflisten", c_cat: "Projektdetails: cat soc-lab", c_skills: "Skills nach Kategorie",
    c_open: "Abschnitt öffnen: open projects|skills|certs|log|contact", c_contact: "Kontakt & Socials", c_cv: "Lebenslauf laden",
    c_theme: "Farben: theme <name>", c_lang: "Sprache: lang en|id|de|ru", c_history: "Befehlsverlauf", c_clear: "Bildschirm leeren",
    tip: "Tipp: <span class=\"hi\">Tab</span> vervollständigt, <span class=\"hi\">↑ ↓</span> Verlauf, <span class=\"hi\">Strg+K</span> Befehlspalette.",
    cat_more: "<span class=\"hi\">cat &lt;name&gt;</span> für Details.", not_found: "nicht gefunden. versuch", cmd_nf: "command not found", type_help: "tippe",
    to_card: "→ Projektkarte", to_case: "→ Fallstudie lesen", opening: "öffne", pick_one: "wähle eins von",
    theme_now: "aktuelles Theme", choices: "Optionen", unknown: "unbekannt", lang_now: "Sprache",
    root_in: "Rechte erweitert. Willkommen, root.", root_cmds: "root-Befehle", root_exit: "zum Verlassen", root_out: "root abgemeldet.",
    denied: "Zugriff verweigert (root nötig)", already_root: "bereits root.", sudo_rm: "netter Versuch. Wurde in /var/log/auth.log protokolliert",
    logout: "logout. (nach unten scrollen für die normale Ansicht)", empty: "(leer)",
    case_problem: "problem", case_approach: "ansatz", case_arch: "architektur", case_results: "ergebnisse", case_lessons: "erkenntnisse", case_next: "nächste schritte",
    case_back: "zurück zu den Projekten", case_nf: "Projekt nicht gefunden.", repo_soon: "repo: bald",
  },
  ru: {
    skip: "Перейти к проектам", nav_projects: "проекты", nav_skills: "навыки", nav_certs: "сертификаты", nav_log: "лог", nav_contact: "контакты",
    cta_projects: "./смотреть-проекты", cta_term: "открыть терминал", scroll: "листать",
    facts_location: "город", facts_role: "роль", facts_projects: "проекты", facts_tools: "инструменты", facts_status: "статус",
    n_projects: "публичных репо: {n}", n_tools: "в списке: {n}",
    all: "все", source: "код", source_soon: "код: скоро", case_study: "кейс →", na: "ещё не измерено",
    lv_daily: "daily: использую постоянно", lv_project: "project: использовал в проекте", lv_learning: "learning: изучаю сейчас",
    contact_big: "Есть подходящая вакансия или проект? <a id=\"mail-link\" href=\"#\">Напишите на почту</a>.",
    gitlog_title: "live: последние публичные коммиты", gitlog_off: "Лента GitHub сейчас недоступна.",
    cert_earned: "получен", cert_progress: "в процессе", cert_verify: "проверить ↗",
    palette_ph: "Введите команду или поиск…", palette_hint: "↑↓ выбор · Enter выполнить · Esc закрыть",
    p_go: "Перейти", p_theme: "Тема", p_lang: "Язык", p_project: "Кейс", p_copy: "Скопировать email", p_copied: "email скопирован", p_cv: "Скачать CV", p_social: "Открыть",
    term_intro: "Введите <span class=\"hi\">help</span>, или попробуйте <span class=\"hi\">ls</span>, <span class=\"hi\">whoami</span>, <span class=\"hi\">cat soc-lab</span>.",
    c_help: "список команд", c_whoami: "кто я", c_ls: "список проектов", c_cat: "детали проекта: cat soc-lab", c_skills: "навыки по категориям",
    c_open: "перейти: open projects|skills|certs|log|contact", c_contact: "контакты и соцсети", c_cv: "скачать CV",
    c_theme: "цвета: theme <имя>", c_lang: "язык: lang en|id|de|ru", c_history: "история команд", c_clear: "очистить экран",
    tip: "совет: <span class=\"hi\">Tab</span> автодополнение, <span class=\"hi\">↑ ↓</span> история, <span class=\"hi\">Ctrl+K</span> палитра команд.",
    cat_more: "<span class=\"hi\">cat &lt;имя&gt;</span> для деталей.", not_found: "не найдено. попробуйте", cmd_nf: "command not found", type_help: "введите",
    to_card: "→ карточка проекта", to_case: "→ читать кейс", opening: "открываю", pick_one: "выберите одно из",
    theme_now: "текущая тема", choices: "варианты", unknown: "неизвестно", lang_now: "язык",
    root_in: "права повышены. добро пожаловать, root.", root_cmds: "команды root", root_exit: "чтобы выйти", root_out: "выход из root.",
    denied: "доступ запрещён (нужен root)", already_root: "уже root.", sudo_rm: "хорошая попытка. записано в /var/log/auth.log",
    logout: "logout. (листайте вниз для обычной версии)", empty: "(пусто)",
    case_problem: "проблема", case_approach: "подход", case_arch: "архитектура", case_results: "результаты", case_lessons: "выводы", case_next: "дальше",
    case_back: "назад к проектам", case_nf: "Проект не найден.", repo_soon: "репо: скоро",
  },
};


/** Fungsi terjemahan untuk satu bahasa: t("key", { n: 3 }) */
export function useT(lang: Lang) {
  return (key: string, vars: Record<string, string | number> = {}) => {
    let s = UI[lang]?.[key] ?? UI.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}
/** Ambil teks lokal dari konten. */
export function L(v: Localized | null | undefined, lang: Lang): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  return v[lang] ?? v.en;
}
/** Path untuk bahasa tertentu: English di root, lainnya di /id/, /de/, /ru/. */
export function localePath(lang: Lang, path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return lang === DEFAULT_LANG ? p : `/${lang}${p === "/" ? "/" : p}`;
}
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
