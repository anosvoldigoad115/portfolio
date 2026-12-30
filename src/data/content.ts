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
  name: "Aditya Warman",                 // nama tampilan (hero, judul)
  fullName: "I Putu Aditya Warman",      // nama lengkap (kartu personnel file)
  role: "Data Engineer · SysAdmin · Blue Team",
  location: "Jakarta, Indonesia",        // dari CV
  tagline: {
    en: "I build data pipelines that run on their own, labs that rebuild from scratch, and attack detections you can actually measure.",
    id: "Saya membangun pipeline data yang jalan sendiri, lab yang bisa dibangun ulang dari nol, dan deteksi serangan yang bisa diukur.",
    de: "Ich baue Datenpipelines, die von selbst laufen, Labore, die sich von Grund auf neu aufbauen lassen, und Angriffserkennung, die man messen kann.",
    ru: "Я строю дата-пайплайны, которые работают сами, лаборатории, которые пересобираются с нуля, и детектирование атак, которое можно измерить.",
    zh: "我构建能自动运行的数据管道、可从零重建的实验环境，以及效果可量化的攻击检测。",
    es: "Construyo pipelines de datos que funcionan solos, laboratorios que se reconstruyen desde cero y detecciones de ataques que se pueden medir.",
    fr: "Je construis des pipelines de données autonomes, des labs reconstructibles de zéro et des détections d'attaques mesurables.",
    ja: "自動で動くデータパイプライン、ゼロから再構築できるラボ、そして効果を測定できる攻撃検知を作っています。",
    ko: "스스로 돌아가는 데이터 파이프라인, 처음부터 다시 구축되는 랩, 그리고 측정 가능한 공격 탐지를 만듭니다.",
    pt: "Construo pipelines de dados que rodam sozinhos, labs que se reconstroem do zero e detecções de ataques que dá para medir.",
  },
  status: { en: "open to work", id: "terbuka untuk kerja", de: "offen für Angebote", ru: "открыт к предложениям", zh: "正在求职", es: "disponible para trabajar", fr: "ouvert aux opportunités", ja: "求職中", ko: "구직 중", pt: "aberto a oportunidades" },
  email: "putuaditya032@gmail.com",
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
    en: "My path into IT started with troubleshooting: understanding why systems fail and how to [[restore them reliably]]. Today I build infrastructure that is reproducible, observable, and documented.",
    id: "Saya masuk IT lewat troubleshooting: memahami kenapa sistem gagal dan cara [[memulihkannya]]. Kini saya membangun infrastruktur yang reproducible, terpantau, dan terdokumentasi.",
  },
  {
    en: "My portfolio covers a Wazuh home SOC that measures [[detection coverage]] against emulated attacks, a daily ELT pipeline for Indonesian food prices with data-quality tests, and a homelab provisioned as code.",
    id: "Portofolio saya mencakup SOC rumahan berbasis Wazuh yang mengukur [[cakupan deteksi]] terhadap serangan yang diemulasikan, pipeline ELT harian harga pangan Indonesia dengan uji kualitas data, dan homelab yang dikelola sebagai kode.",
  },
  {
    en: "I run failure drills on purpose, from firewall misconfigurations that test [[egress controls]] to interrupted database loads that validate recovery, and document each one as a short post-mortem.",
    id: "Saya sengaja menjalankan latihan kegagalan, dari salah konfigurasi firewall untuk menguji [[kontrol egress]] sampai load database yang diputus untuk menguji pemulihan, lalu mencatatnya sebagai post-mortem.",
  },
  {
    en: "At Universitas Bakrie (Informatics) I was a lecture assistant for two years and mentored student research teams, which taught me to explain technical work to [[non-technical stakeholders]].",
    id: "Di Universitas Bakrie (Teknik Informatika) saya dua tahun menjadi asisten dosen dan mentor riset mahasiswa, yang melatih saya menjelaskan pekerjaan teknis kepada [[audiens non-teknis]].",
  },
  {
    en: "I am seeking an entry-level role in [[security operations]], data engineering, or infrastructure, where runbooks and metrics matter more than buzzwords.",
    id: "Saya mencari posisi entry-level di [[security operations]], data engineering, atau infrastruktur, di tempat runbook dan metrik lebih penting daripada buzzword.",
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
      zh: "基于 Wazuh 的家庭 SOC。用 Atomic Red Team 模拟攻击，并在自定义规则前后测量检测效果。",
      es: "Un SOC casero basado en Wazuh. Los ataques se simulan con Atomic Red Team y la detección se mide antes y después de mis propias reglas.",
      fr: "Un SOC maison basé sur Wazuh. Les attaques sont simulées avec Atomic Red Team et la détection est mesurée avant et après mes propres règles.",
      ja: "Wazuh で構築した自宅 SOC。Atomic Red Team で攻撃をシミュレーションし、自作ルールの導入前後で検知率を測定します。",
      ko: "Wazuh 기반 홈 SOC. Atomic Red Team으로 공격을 시뮬레이션하고, 직접 만든 룰 적용 전후의 탐지율을 측정합니다.",
      pt: "Um SOC caseiro com Wazuh. Ataques são simulados com Atomic Red Team e a detecção é medida antes e depois das minhas próprias regras.",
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
      zh: "每日采集印尼各城市食品价格的管道：用 dbt 建模，每次运行都检查数据质量，并提供仪表盘。",
      es: "Un pipeline diario que recoge precios de alimentos en ciudades de Indonesia, los modela con dbt, prueba la calidad de datos en cada ejecución y sirve un dashboard.",
      fr: "Un pipeline quotidien qui collecte les prix alimentaires des villes indonésiennes, les modélise avec dbt, teste la qualité des données à chaque exécution et alimente un tableau de bord.",
      ja: "インドネシア各都市の食品価格を毎日収集し、dbt でモデル化、実行ごとにデータ品質をテストしてダッシュボードに表示するパイプライン。",
      ko: "인도네시아 도시별 식품 가격을 매일 수집해 dbt로 모델링하고, 실행마다 데이터 품질을 검사해 대시보드로 제공하는 파이프라인.",
      pt: "Um pipeline diário que coleta preços de alimentos em cidades da Indonésia, modela com dbt, testa a qualidade dos dados a cada execução e serve um dashboard.",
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
      zh: "由 6 台虚拟机（DNS、VPN、监控、Git、备份）组成的实验环境，两条命令即可从零重建，备份恢复经过测试并计时。",
      es: "Un laboratorio de 6 VMs (DNS, VPN, monitorización, Git, backups) que se reconstruye desde cero con dos comandos, con restauraciones probadas y cronometradas.",
      fr: "Un lab de 6 VM (DNS, VPN, supervision, Git, sauvegardes) reconstruit de zéro en deux commandes, avec des restaurations testées et chronométrées.",
      ja: "6 台の VM (DNS、VPN、監視、Git、バックアップ) を 2 コマンドでゼロから再構築できるラボ。バックアップ復元もテストし時間を計測。",
      ko: "VM 6대(DNS, VPN, 모니터링, Git, 백업)를 명령 두 개로 처음부터 재구축하는 랩. 백업 복원도 테스트하고 시간을 측정합니다.",
      pt: "Um lab com 6 VMs (DNS, VPN, monitoramento, Git, backups) reconstruído do zero com dois comandos, com restaurações testadas e cronometradas.",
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
/** Tools yang benar-benar ada di repo tiap project (dicek dari isi repo). Dipakai untuk benang merah di bagian skills. */
export const usedIn: Record<string, string[]> = {
  "soc-lab": ["Python", "pandas", "Linux", "Ubuntu", "VMware", "Git", "Kali Linux", "Wazuh", "MITRE ATT&CK"],
  "harga-pangan": ["Python", "PostgreSQL", "dbt", "Linux", "Ubuntu", "Bash", "Docker", "Git", "GH Actions"],
  homelab: ["PostgreSQL", "Linux", "Ubuntu", "Bash", "Ansible", "Vagrant", "VMware", "WireGuard", "Prometheus", "Grafana", "Git", "GH Actions", "Forgejo"],
};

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
    { name: "GH Actions", icon: "githubactions", level: "project" },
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
