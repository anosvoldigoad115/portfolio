# Arsitektur (versi Astro)

Dokumen ini untuk Anda di masa depan, atau siapa pun yang meneruskan proyek ini. Isinya: cara situs bekerja, di mana mengubah apa, dan aturan yang menjaga situs tetap cepat dan aman.

## 1. Gambaran besar

```
src/data/content.ts ──┐
src/i18n/ui.ts ───────┼──> Astro (build time) ──> dist/  (HTML statis per bahasa + /_astro/*.js,css)
src/components/*.astro┘                               │
                                                      └─> browser: app.ts membaca <script id="pf-data">
                                                                    lalu menyalakan terminal, palette, tema, 3D
```

- **Build time** (`npm run build`): Astro merender semua halaman menjadi HTML jadi. Konten (proyek, skill, about) sudah ada di HTML, jadi Google dan pratinjau link membacanya tanpa menjalankan JavaScript. Ini perbedaan terbesar dari versi vanilla, yang mengisi halaman lewat JS.
- **Run time** (browser): hanya bagian interaktif yang berjalan. Data yang dibutuhkan JS dikirim sebagai JSON di `<script type="application/json" id="pf-data">` (dibuat oleh `src/data/client.ts`). JSON bukan script yang dieksekusi, jadi tetap lolos CSP ketat.

Hasilnya 21 halaman statis: 4 bahasa × (1 beranda + 4 studi kasus) + 404.

## 2. Routing dan bahasa

| File | URL yang dihasilkan |
| --- | --- |
| `src/pages/[...lang]/index.astro` | `/`, `/id/`, `/de/`, `/ru/` |
| `src/pages/[...lang]/projects/[id].astro` | `/projects/<id>/`, `/id/projects/<id>/`, ... |
| `src/pages/404.astro` | `/404.html` |

`getStaticPaths()` di kedua file mengulang `LANGS`. Bahasa default (`en`) diberi `lang: undefined`, sehingga tidak punya prefix.

**Teks UI** (tombol, judul section) ada di `src/i18n/ui.ts`. Key yang tidak ada di suatu bahasa otomatis memakai teks `en`.
**Teks konten** (judul proyek, ringkasan) ada di `content.ts` dengan tipe `Localized`: boleh string biasa, atau `{ en: "...", id: "..." }`. Bahasa yang kosong jatuh ke `en`.

Helper:
- `useT(lang)` → fungsi `t("key")` untuk teks UI.
- `L(value, lang)` → ambil teks konten sesuai bahasa.
- `localePath(lang, "/projects/x/")` → URL dengan prefix bahasa yang benar.

### Resep: mematikan bahasa (misalnya DE dan RU)

DE dan RU hasil terjemahan mesin. Kalau belum dicek penutur asli, lebih aman dimatikan:
1. `src/data/types.ts`: `LANGS = ["en", "id"] as const`.
2. `astro.config.mjs`: hapus `de` dan `ru` dari `locales` sitemap.
3. `npm run build`. TypeScript akan menunjuk sisa yang perlu dibersihkan (misalnya entri di `LANG_NAMES` dan `UI`).

### Resep: menambah bahasa
Kebalikannya: tambah kode ke `LANGS`, `LANG_NAMES`, `UI` (boleh sebagian), dan `locales` sitemap.

## 3. Komponen

Satu section = satu file di `src/components/`:

| Komponen | Isi |
| --- | --- |
| `Header` | brand, nav, link bahasa (`aria-current`), menu tema, tombol palette |
| `Hero` | nama, peran, CTA, boot log, terminal |
| `About`, `Projects`, `Skills`, `Certs`, `Log`, `Trace`, `Contact` | section beranda, urutan 00 sampai 06 |
| `Socials` | ikon sosmed. Link berisi `TODO` disembunyikan |
| `StatusBar` | bar bawah ala tmux |
| `Palette` | Ctrl+K |

`src/layouts/Base.astro` mengurus seluruh `<head>`: title, description, canonical, hreflang, Open Graph, Twitter card, JSON-LD, preload font, dan `<meta name="generator">` (yang dibaca Wappalyzer).

## 4. Script di browser (`src/scripts/`)

| File | Tugas |
| --- | --- |
| `app.ts` | titik masuk: tema, terminal dan semua perintahnya, palette, filter proyek, feed GitHub, status bar, Konami (root mode). Setiap fitur dicek dulu elemennya ada, jadi halaman studi kasus memakai file yang sama |
| `scene.ts` | latar three.js. Di-import dinamis setelah `load` dan `requestIdleCallback`, jadi tidak menghambat tampilan pertama. Mati kalau reduced motion, hemat data, atau tanpa WebGL |
| `trace.ts` | panel `trace --self`: membaca info yang memang tersedia untuk situs mana pun (zona waktu, bahasa, layar, GPU, dsb.) dan hash SHA-256-nya. Semua dihitung di browser, **tidak ada yang dikirim** |
| `fx.ts` | efek kecil: decrypt judul, glitch, shake, pesan console |

### Resep: menambah perintah terminal
Cari objek perintah di `app.ts` (tempat `help`, `whoami`, `ls` didefinisikan), tambahkan entri baru dengan pola yang sama, lalu tambahkan deskripsinya di `ui.ts` kalau ingin muncul di `help`.

### Resep: menambah tema
1. `src/styles/global.css`: tambah blok `:root[data-theme="nama"] { --acc: ...; --acc-rgb: ...; --acc-2: ...; }` (lihat tema `green` sebagai contoh paling sederhana).
2. `src/scripts/app.ts`: tambah `nama` di objek `THEMES` (warna swatch + catatan).

Tema `signal` (merah CRT) punya aturan tambahan sendiri di CSS (scanline, kilatan subliminal).

## 5. Konten

Semua di `src/data/content.ts`, bentuknya ditentukan `src/data/types.ts`. Kalau field salah ketik atau terlupa, `npm run build` gagal dan menunjuk barisnya. Itu fitur, bukan gangguan.

Aturan isi:
- `metrics`: `[label, nilai]`. Nilai `null` tampil sebagai "belum diukur". Jangan isi angka karangan; orang teknis akan bertanya cara mengukurnya.
- `repo` kosong tampil sebagai "segera".
- Proyek baru otomatis mendapat halaman studi kasus di semua bahasa.
- Ikon skill: file SVG di `public/icons/<nama>.svg`, dirujuk dengan `icon: "<nama>"`. Huruf besar/kecil harus persis sama.

## 6. SEO

- HTML statis per bahasa, jadi konten terbaca tanpa JS.
- `canonical` dan `hreflang` (plus `x-default` ke EN) di setiap halaman.
- `sitemap-index.xml` dibuat otomatis oleh `@astrojs/sitemap`, sudah dirujuk di `robots.txt`.
- JSON-LD `Person` di beranda, `CreativeWork` di studi kasus.
- `og.png` 1200×630 untuk pratinjau LinkedIn/WhatsApp.
- Semua ini bergantung pada `SITE` di `astro.config.mjs`. Selama masih `USERNAME`, canonical dan sitemap salah.

Yang belum ada dan akan menambah nilai: daftar di Google Search Console, dan isi About yang nyata (halaman dengan teks "TODO" tidak akan bersaing di pencarian nama Anda).

## 7. Performa

Ukuran yang terukur (Lighthouse mobile, build lokal): **92 / 100 / 100 / 100**, LCP sekitar 0,8 detik, total sekitar 285 KB termasuk font dan three.js. Angka di hosting asli bisa berbeda.

Aturan yang menjaga angka itu:
- Jangan beri `opacity: 0` pada teks hero saat load (menunda LCP). Animasi pakai `transform` saja.
- three.js harus tetap di-import dinamis.
- Font hanya 4 file woff2 yang di-preload 2. Menambah weight = menambah unduhan.
- Gambar baru: pakai komponen `<Image>` dari `astro:assets` supaya otomatis dikompres.

## 8. Keamanan

- CSP ketat di `vercel.json` dan `netlify.toml`: `script-src 'self'`, tanpa inline script. Karena itu 404 memakai `public/404.js`, bukan script inline.
- Kalau menambah layanan luar (analytics, font, embed), domainnya harus ditambahkan ke CSP di kedua file. Kalau tidak, browser memblokirnya diam-diam.
- `connect-src` hanya mengizinkan `api.github.com` (feed commit).
- `public/.well-known/security.txt` untuk pelaporan celah. `.nojekyll` membuat GitHub Pages menyajikan folder bertitik.
- GitHub Pages tidak bisa mengirim header ini. Itu alasan Vercel atau Netlify disarankan.

## 9. Aksesibilitas

- Skip link, landmark (`header`, `main`, `footer`), `aria-live` pada output terminal.
- Semua fitur bisa dipakai dengan keyboard (`/` fokus terminal, Ctrl+K palette, Esc menutup).
- `prefers-reduced-motion` mematikan 3D, glitch, dan animasi ketik.
- Kontras warna tema default lolos audit Lighthouse. Tema lain belum diaudit satu per satu.

## 10. Checklist rilis

1. `npm run build` lolos tanpa error.
2. `npm run preview`, cek beranda, satu studi kasus, `/id/`, dan terminal (`help`, `ls`, `trace`).
3. Cek lebar HP (DevTools, 360 px) dan tidak ada scroll horizontal.
4. Commit dengan prefix yang jelas, push.
5. Setelah deploy: Lighthouse dan securityheaders.com sekali lagi.

## 11. Yang sengaja tidak dipakai

- **React/Vue/Svelte**: tidak perlu. Interaksinya cukup TypeScript biasa, dan framework UI akan menambah puluhan KB JS.
- **Tailwind**: CSS sudah memakai token tema (custom properties). Mengganti ke Tailwind tidak menambah fungsi.
- **CMS**: satu orang, satu file konten. CMS baru masuk akal kalau Anda rutin menulis blog. Kalau iya, langkah berikutnya adalah Astro Content Collections (Markdown di `src/content/`).
