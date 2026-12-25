// =====================================================================
//  SEMUA KONTEN ADA DI SINI. Edit file ini saja, tidak perlu menyentuh komponen.
//
//  Teks boleh berupa string biasa (sama untuk semua bahasa), atau objek
//  { en: "...", id: "...", de: "...", ru: "..." }. Bahasa yang kosong
//  otomatis memakai "en". Bahasa default situs: English.
//
//  Tanda TODO = ganti dengan data asli. Jangan isi angka yang belum diukur:
//  tulis null, nanti tampil "not measured yet" / "belum diukur".
// =====================================================================

import type { Profile, Project, Cert, Skill, TimelineItem, Localized } from "./types";

export const profile: Profile = {
  handle: "putu",                        // dipakai di prompt: putu@lab:~$
  name: "Putu",                          // TODO: ganti dengan nama lengkap
  role: "Data Engineer · SysAdmin · Blue Team",
  location: "Jakarta, Indonesia",        // dari CV
  tagline: {
    en: "I build data pipelines that run on their own, labs that rebuild from scratch, and attack detections you can actually measure.",
    id: "Saya membangun pipeline data yang jalan sendiri, lab yang bisa dibangun ulang dari nol, dan deteksi serangan yang bisa diukur.",
    de: "Ich baue Datenpipelines, die von selbst laufen, Labore, die sich von Grund auf neu aufbauen lassen, und Angriffserkennung, die man messen kann.",
    ru: "Я строю дата-пайплайны, которые работают сами, лаборатории, которые пересобираются с нуля, и детектирование атак, которое можно измерить.",
  },
  status: { en: "open to work", id: "terbuka untuk kerja", de: "offen für Angebote", ru: "открыт к предложениям" },
  email: "you@example.com",              // TODO
  photo: "/me.jpg",                            // TODO: foto Anda di public/me.jpg lalu isi "/me.jpg". Kosong = avatar siluet sementara.
  cv: "/cv.pdf",                        // versi web: nomor HP disensor. Halaman pop-up: public/cv/cv-1.jpg, cv-2.jpg
  githubUser: "anosvoldigoad115",        // TODO: cek. Dipakai untuk feed commit live. Kosongkan "" untuk mematikan.

  // Sosmed. 'icon' = nama file di public/icons (Simple Icons). Hapus baris yang tidak dipakai.
  // LinkedIn tidak ada di Simple Icons, jadi tampil sebagai "in".
  socials: [
    { label: "GitHub",      url: "https://github.com/anosvoldigoad115", icon: "github" }, // TODO: cek
    { label: "LinkedIn",    url: "https://www.linkedin.com/in/iwarman/", icon: "" },
    { label: "TryHackMe",   url: "https://tryhackme.com/p/TODO",        icon: "tryhackme" },
    { label: "Hack The Box",url: "https://app.hackthebox.com/profile/TODO", icon: "hackthebox" },
    { label: "Kaggle",      url: "https://www.kaggle.com/TODO",         icon: "kaggle" },
    { label: "Medium",      url: "https://medium.com/@TODO",            icon: "medium" },
    { label: "X",           url: "https://x.com/TODO",                  icon: "x" },
    { label: "Instagram",   url: "https://www.instagram.com/warman26_/", icon: "instagram" },
  ],
};

// Teks About. DRAFT dari Claude: ganti dengan cerita Anda sendiri.
// [[teks]] = disensor (blok hitam); pengunjung klik untuk "decrypt". Pakai secukupnya, 1 sampai 3 per paragraf.
export const about: Localized[] = [
  {
    en: "I started where most sysadmins do: fixing [[other people's computers]] and wanting to know why things break. That curiosity turned into a habit of building things I can rebuild from scratch, measure, and explain.",
    id: "Saya mulai dari tempat yang sama dengan kebanyakan sysadmin: membetulkan [[komputer orang lain]] dan penasaran kenapa sesuatu bisa rusak. Rasa penasaran itu jadi kebiasaan membangun hal yang bisa dibangun ulang dari nol, diukur, dan dijelaskan.",
  },
  {
    en: "Right now I run a home SOC lab where I attack my own machines and check what [[Wazuh actually catches]], a data pipeline that tracks Indonesian food prices every day, and a homelab that rebuilds itself with [[one command]].",
    id: "Saat ini saya menjalankan home SOC lab tempat saya menyerang mesin sendiri dan mengecek apa yang [[benar-benar tertangkap Wazuh]], pipeline data yang melacak harga pangan Indonesia setiap hari, dan homelab yang bisa dibangun ulang dengan [[satu perintah]].",
  },
  {
    en: "Most of what I know came from breaking my own setups on purpose: misconfiguring a firewall to see what [[leaks through]], killing a database mid-load to test recovery, and writing down what went wrong so the next rebuild goes faster.",
    id: "Sebagian besar yang saya tahu datang dari sengaja merusak setup sendiri: salah konfigurasi firewall untuk melihat apa yang [[bocor keluar]], mematikan database di tengah proses untuk menguji pemulihan, lalu mencatat apa yang salah supaya pembangunan ulang berikutnya lebih cepat.",
  },
  {
    en: "I'm looking for a junior role in [[security operations]], data, or infrastructure, where careful logs and honest numbers matter more than buzzwords.",
    id: "Saya mencari posisi junior di [[security operations]], data, atau infrastruktur, di tempat yang lebih menghargai log yang rapi dan angka yang jujur daripada buzzword.",
  },
];

// Proyek. metrics: [label, nilai]. nilai null = belum diukur.
export const projects: Project[] = [
  {
    id: "soc-lab",
    title: "Home SOC Lab",
    kind: "security",
    year: "2026",
    summary: {
      en: "A home SOC built on Wazuh. Attacks are simulated with Atomic Red Team, and detection is measured before and after my own custom rules.",
      id: "Lab SOC rumahan dengan Wazuh. Serangan disimulasikan dengan Atomic Red Team, lalu deteksi diukur sebelum dan sesudah rule buatan sendiri.",
      de: "Ein Heim-SOC auf Basis von Wazuh. Angriffe werden mit Atomic Red Team simuliert, die Erkennung wird vor und nach eigenen Regeln gemessen.",
      ru: "Домашний SOC на Wazuh. Атаки моделируются через Atomic Red Team, обнаружение измеряется до и после собственных правил.",
    },
    stack: ["Wazuh", "Atomic Red Team", "Sysmon", "Kali Linux", "VMware"],
    metrics: [
      [{ en: "detection rate (before → after)", id: "detection rate (sebelum → sesudah)" }, null],
      [{ en: "false positives / day (baseline)", id: "false positive / hari (baseline)" }, null],
      [{ en: "median time-to-detect", id: "median time-to-detect" }, null],
    ],
    repo: "", // TODO: link repo
    demo: "",
    // Studi kasus: tampil di project.html?id=soc-lab. Semua field opsional.
    caseStudy: {
      problem: {
        en: "Home SOC labs usually stop at \"Wazuh is installed\". The more useful question: how many common attack techniques are actually detected, and how many slip through?",
        id: "Lab SOC rumahan biasanya berhenti di 'Wazuh sudah terpasang'. Pertanyaan yang lebih berguna: berapa banyak teknik serangan umum yang benar-benar terdeteksi, dan berapa yang terlewat?",
      },
      approach: [
        { en: "Wazuh manager on its own VM; agents on a Windows target (with Sysmon) and Ubuntu.", id: "Wazuh manager di VM terpisah, agen di target Windows (dengan Sysmon) dan Ubuntu." },
        { en: "Simulate 20–30 MITRE ATT&CK techniques with Atomic Red Team, one at a time, timestamped.", id: "Simulasikan 20 sampai 30 teknik MITRE ATT&CK dengan Atomic Red Team, satu per satu, dengan catatan waktu." },
        { en: "Measure the baseline: which techniques fire an alert with the default rules.", id: "Ukur baseline: teknik mana yang memicu alert dengan rule bawaan." },
        { en: "Write custom rules for the misses, then rerun the whole test set.", id: "Tulis rule kustom untuk yang terlewat, lalu ulangi seluruh pengujian." },
      ],
      architecture: `TODO: draw your actual lab topology. Example:

  Kali (attacker, optional) ──┐
                              ├── host-only network ──> Wazuh manager
  Windows 11 + Sysmon ────────┤                          (indexer + dashboard)
  Ubuntu 24.04 ───────────────┘`,
      results: { en: "TODO: before/after detection table, once measured.", id: "TODO: tabel deteksi sebelum/sesudah. Isi setelah diukur." },
      lessons: [{ en: "TODO: what turned out hard to detect, and why.", id: "TODO: apa yang ternyata sulit dideteksi, dan kenapa." }],
      next: ["TODO"],
    },
  },
  {
    id: "harga-pangan",
    title: "Indonesian Food Price Pipeline",
    kind: "data",
    year: "2026",
    summary: {
      en: "A daily pipeline that collects strategic food prices for Indonesian cities, models them with dbt, tests data quality on every run, and serves a dashboard.",
      id: "Pipeline harian yang mengumpulkan harga pangan strategis kota-kota di Indonesia, dimodelkan dengan dbt, dites tiap run, dan disajikan sebagai dashboard.",
      de: "Eine tägliche Pipeline, die Lebensmittelpreise indonesischer Städte sammelt, mit dbt modelliert, bei jedem Lauf die Datenqualität testet und ein Dashboard bereitstellt.",
      ru: "Ежедневный пайплайн: собирает цены на продукты в городах Индонезии, моделирует их в dbt, проверяет качество данных при каждом запуске и строит дашборд.",
    },
    stack: ["Python", "dbt", "PostgreSQL", "Metabase", "systemd", "GitHub Actions"],
    metrics: [
      [{ en: "days running unattended", id: "hari jalan tanpa disentuh" }, null],
      [{ en: "run success rate", id: "run success rate" }, null],
      [{ en: "data tests", id: "data tests" }, "20"],
    ],
    repo: "",
    demo: "",
    caseStudy: {
      problem: {
        en: "Indonesian food prices are published daily, but scattered and hard to compare across cities over time. Goal: clean, tested daily data that runs without being touched.",
        id: "Harga pangan di Indonesia dipublikasikan setiap hari, tapi tersebar dan sulit dibandingkan antarkota dari waktu ke waktu. Tujuannya: data harian yang bersih, teruji, dan jalan sendiri tanpa disentuh.",
      },
      approach: [
        { en: "Python ingest (httpx, retries only on timeouts/429/5xx); raw responses are stored.", id: "Ingest dengan Python (httpx + retry hanya untuk timeout/429/5xx), respons mentah disimpan." },
        { en: "dbt models raw → staging → marts, with an incremental fact table.", id: "Model raw → staging → marts dengan dbt, fact table incremental." },
        { en: "20 data tests: uniqueness, referential integrity, price ranges, daily spikes, city coverage.", id: "20 data test: unik, integritas referensial, rentang harga, lonjakan harian, cakupan kota." },
        { en: "Scheduled by a systemd timer on one Ubuntu VM; every run is logged to ops.run_log.", id: "Dijadwalkan dengan systemd timer di satu VM Ubuntu, setiap run dicatat di ops.run_log." },
      ],
      architecture: `PIHPS (BI) ─┐                       ┌──────── PostgreSQL ────────┐
            ├─> Python ingest ─────>│ raw ─dbt─> staging ─dbt─> marts │──> Metabase
BPS WebAPI ─┘   retry, rate limit   └────────────────────────────┘
        ^                                ops.run_log (every run)
        └── systemd timer, weekdays 14:30 WIB`,
      results: { en: "TODO: the headline finding with real numbers, plus days running, success rate, freshness.", id: "TODO: temuan utama dengan angka asli, plus tabel hari jalan, success rate, dan freshness." },
      lessons: [{ en: "TODO: a real data issue the tests caught.", id: "TODO: masalah data nyata yang tertangkap oleh test." }],
      next: ["TODO"],
    },
  },
  {
    id: "homelab",
    title: "Homelab as Code",
    kind: "infra",
    year: "2026",
    summary: {
      en: "A 6-VM lab (DNS, VPN, monitoring, Git, backups) rebuilt from scratch with two commands, with backup restores that are tested and timed.",
      id: "Lab 6 VM (DNS, VPN, monitoring, Git, backup) yang dibangun ulang dari nol dengan dua perintah, dengan restore backup yang diuji dan diukur.",
      de: "Ein Labor mit 6 VMs (DNS, VPN, Monitoring, Git, Backups), mit zwei Befehlen von Grund auf neu gebaut, mit getesteten und gemessenen Restores.",
      ru: "Лаборатория из 6 ВМ (DNS, VPN, мониторинг, Git, бэкапы), пересобирается с нуля двумя командами; восстановление из бэкапа проверено и замерено.",
    },
    stack: ["Ansible", "Vagrant", "WireGuard", "Prometheus", "Grafana", "restic"],
    metrics: [
      [{ en: "full rebuild time", id: "waktu rebuild total" }, null],
      [{ en: "RTO, Forgejo restore", id: "RTO restore Forgejo" }, null],
      ["RPO", { en: "24 h", id: "24 jam" }],
    ],
    repo: "",
    demo: "",
    caseStudy: {
      problem: {
        en: "Hand-configured homelabs are hard to rebuild and their backups are rarely tested. Goal: the whole lab rebuilds from zero with two commands, and restores are timed.",
        id: "Homelab yang dikonfigurasi manual susah dibangun ulang dan backup-nya jarang diuji. Tujuannya: seluruh lab bisa dibangun dari nol dengan dua perintah, dan restore-nya diukur.",
      },
      approach: [
        { en: "Vagrant creates 6 VMs; Ansible configures all of them from one inventory.", id: "Vagrant membuat 6 VM, Ansible mengonfigurasi semuanya dari satu inventory." },
        { en: "DNS zone, Prometheus targets and firewall rules are generated from that same inventory.", id: "Zona DNS, target Prometheus, dan aturan firewall dihasilkan dari inventory yang sama." },
        { en: "restic backups over SFTP, with a timed restore drill.", id: "Backup restic lewat SFTP, dengan restore drill yang diukur waktunya." },
      ],
      architecture: `Windows laptop: Git repo + Vagrant + VMware Workstation
        |
        +-- host-only 10.10.10.0/24, domain lab.home.arpa
              mgmt   .10  Ansible (control node)
              ns1    .11  Unbound
              gw     .12  WireGuard + nftables
              mon    .13  Prometheus, Alertmanager, Grafana
              svc    .14  Forgejo + PostgreSQL
              backup .15  restic (SFTP)`,
      results: { en: "TODO: rebuild time, idempotence, restore RTO (from docs/drills/measurements.log).", id: "TODO: waktu rebuild, idempotensi, RTO restore. Isi dari docs/drills/measurements.log." },
      lessons: ["TODO"],
      next: ["TODO"],
    },
  },
  {
    id: "scraper",
    title: { en: "TODO: Scraping Project", id: "TODO: Proyek Scraping" },
    kind: "data",
    year: "2026",
    summary: {
      en: "TODO: one sentence on what is scraped, why, and what the output is for. Mention how you respect robots.txt and rate limits.",
      id: "TODO: satu kalimat apa yang di-scrape, kenapa, dan hasilnya untuk apa. Sebut juga cara Anda menghormati robots.txt / rate limit.",
    },
    stack: ["Python", "Scrapy", "Playwright"],
    metrics: [[{ en: "pages / hour", id: "halaman / jam" }, null]],
    repo: "",
    demo: "",
  },
];

// Sertifikat & badge. status: "earned" atau "progress". url = link verifikasi (Credly, dll.)
// Hanya tulis yang benar-benar Anda punya / sedang jalani.
export const certs: Cert[] = [
  { name: "TODO: CompTIA Security+", issuer: "CompTIA", date: "20xx", status: "progress", url: "" },
  { name: "TODO: Google Data Analytics", issuer: "Google / Coursera", date: "20xx", status: "progress", url: "" },
  { name: "TODO: TryHackMe SOC Level 1", issuer: "TryHackMe", date: "20xx", status: "progress", url: "" },
];

// Skill. 'icon' = nama file di public/icons (Simple Icons, CC0). Kosongkan kalau tidak ada ikon.
// 'level' jujur saja: "daily" (dipakai rutin), "project" (pernah dipakai di proyek), "learning".
export const skills: Record<string, Skill[]> = {
  "data": [
    { name: "Python", icon: "python", level: "daily" },
    { name: "pandas", icon: "pandas", level: "daily" },
    { name: "NumPy", icon: "numpy", level: "project" },
    { name: "Jupyter", icon: "jupyter", level: "daily" },
    { name: "scikit-learn", icon: "scikitlearn", level: "learning" },
    { name: "PostgreSQL", icon: "postgresql", level: "project" },
    { name: "DuckDB", icon: "duckdb", level: "project" },
    { name: "dbt", icon: "", level: "project" },
    { name: "Airflow", icon: "apacheairflow", level: "learning" },
    { name: "Streamlit", icon: "streamlit", level: "project" },
    { name: "Scrapy", icon: "scrapy", level: "project" },
    { name: "Selenium", icon: "selenium", level: "project" },
  ],
  "sysadmin": [
    { name: "Linux", icon: "linux", level: "daily" },
    { name: "Ubuntu", icon: "ubuntu", level: "daily" },
    { name: "Debian", icon: "debian", level: "project" },
    { name: "Bash", icon: "gnubash", level: "daily" },
    { name: "Ansible", icon: "ansible", level: "project" },
    { name: "Vagrant", icon: "vagrant", level: "project" },
    { name: "Docker", icon: "docker", level: "project" },
    { name: "VMware", icon: "vmware", level: "daily" },
    { name: "WireGuard", icon: "wireguard", level: "project" },
    { name: "NGINX", icon: "nginx", level: "learning" },
    { name: "Prometheus", icon: "prometheus", level: "project" },
    { name: "Grafana", icon: "grafana", level: "project" },
    { name: "Git", icon: "git", level: "daily" },
    { name: "GitHub Actions", icon: "githubactions", level: "project" },
    { name: "Forgejo", icon: "forgejo", level: "project" },
  ],
  "security": [
    { name: "Kali Linux", icon: "kalilinux", level: "project" },
    { name: "Wireshark", icon: "wireshark", level: "project" },
    { name: "Wazuh", icon: "", level: "project" },
    { name: "Elastic", icon: "elastic", level: "learning" },
    { name: "Splunk", icon: "splunk", level: "learning" },
    { name: "Metasploit", icon: "metasploit", level: "learning" },
    { name: "OWASP", icon: "owasp", level: "learning" },
    { name: "MITRE ATT&CK", icon: "", level: "project" },
    { name: "TryHackMe", icon: "tryhackme", level: "learning" },
    { name: "Hack The Box", icon: "hackthebox", level: "learning" },
  ],
};

// Riwayat / log. Format seperti log sistem. Paling baru di atas.
export const timeline: TimelineItem[] = [
  { date: "2026-11", tag: "BUILD", text: { en: "Started the Home SOC Lab and Homelab as Code.", id: "Mulai Home SOC Lab dan Homelab as Code." } },
  { date: "2026-xx", tag: "CERT", text: { en: "TODO: certification / course.", id: "TODO: sertifikasi / kursus." } },
  { date: "20xx-xx", tag: "EDU", text: { en: "TODO: education.", id: "TODO: pendidikan." } },
  { date: "20xx-xx", tag: "WORK", text: { en: "TODO: work / internship / organization.", id: "TODO: pengalaman kerja / magang / organisasi." } },
];

// Pesan "motd" di hero, berganti setiap halaman dibuka. Kalimat sendiri, bukan kutipan film/serial.
// Ganti dengan prinsip kerja Anda. Biarkan dalam bahasa Inggris (gaya terminal).
export const motd: string[] = [
  "assume breach. verify everything.",
  "every system has a weakest link. find it before they do.",
  "logs don't lie. people forget.",
  "if it isn't measured, it didn't happen.",
  "automate the boring part. audit the automation.",
  "rebuildable beats repairable.",
  "trust the alert, then verify the alert.",
  "the quiet log line is the one that matters.",
];
