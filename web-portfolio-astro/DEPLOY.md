# Panduan deploy (versi Astro)

Ditulis untuk Windows + CMD. Nama tombol di GitHub, Vercel, dan Netlify kadang berubah. Kalau tulisannya sedikit beda, cari yang artinya sama.

Ganti `USERNAME` di semua contoh dengan username GitHub Anda.

---

## 0. Persiapan (sekali saja)

1. **Node.js 22 LTS**: unduh installer Windows dari https://nodejs.org (pilih LTS), install dengan pilihan default. `npm` ikut terpasang.
2. **Git for Windows**: https://git-scm.com/download/win, pilihan default.
3. Cek di CMD (tutup dan buka CMD baru setelah install):
   ```
   node --version
   npm --version
   git --version
   ```
   `node` harus versi 22.23.4 ke atas (syarat Astro 7). Versi 20 akan gagal.
4. Identitas Git:
   ```
   git config --global user.name "Nama Anda"
   git config --global user.email "....@users.noreply.github.com"
   ```
   Alamat noreply ada di GitHub → Settings → Emails (centang "Keep my email addresses private").

---

## 1. Jalankan di laptop

```
cd C:\Users\Warman\web-portfolio-astro
npm install
npm run dev
```
Buka http://localhost:4321. Setiap kali Anda menyimpan file, halaman langsung ter-refresh.

`npm install` hanya perlu sekali (dan lagi kalau `package.json` berubah). Folder `node_modules` yang muncul jangan di-commit, sudah diabaikan oleh `.gitignore`.

Sebelum publish, tes versi produksi:
```
npm run build
npm run preview
```
`npm run build` menjalankan type check dulu. Kalau ada kesalahan di `content.ts` (misalnya field terlupa), build berhenti dan menyebut baris yang salah. Itu disengaja.

---

## 2. Isi konten

Checklist sebelum link pertama disebar:

- [ ] `src/data/content.ts`: semua `TODO` (nama, email, sosmed, about, repo, metrics, case study).
- [ ] `public/cv.pdf`: taruh CV (nama persis `cv.pdf`).
- [ ] Proyek scraping: isi atau hapus dari array `projects`.
- [ ] `metrics`: hanya angka yang benar-benar diukur.
- [ ] `public/humans.txt`, `LICENSE`: ganti "TODO".
- [ ] `public/.well-known/security.txt`: ganti email.
- [ ] Cek tampilan /id/, /de/, /ru/. DE dan RU hasil terjemahan mesin, sebaiknya dicek penutur asli atau dimatikan (lihat docs/ARCHITECTURE.md).

---

## 3. Upload ke GitHub

1. https://github.com/new → nama repo `USERNAME.github.io`, **Public**, jangan centang README/.gitignore/license → **Create repository**.
2. Di `astro.config.mjs`, ganti `site: "https://USERNAME.github.io"`. Ganti juga di `public/robots.txt`.
3. Push:
   ```
   cd C:\Users\Warman\web-portfolio-astro
   git init
   git add .
   git status
   ```
   Pastikan `node_modules` dan `dist` **tidak** ada di daftar. Lalu:
   ```
   git commit -m "feat: astro portfolio"
   git branch -M main
   git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
   git push -u origin main
   ```

---

## 4. Pilih hosting

Rekomendasi: **Vercel** (Jalur B), karena security headers dari `vercel.json` aktif. GitHub Pages tidak bisa mengatur header, jadi skor di https://securityheaders.com akan rendah walaupun situsnya aman. Untuk orang security, itu terlihat.

### Jalur A: GitHub Pages lewat GitHub Actions

Beda dengan versi lama: Astro perlu di-build dulu, jadi **jangan** pakai "Deploy from a branch".

1. Repo → **Settings** → **Pages** → **Build and deployment** → **Source**: pilih **GitHub Actions**.
2. Workflow `.github/workflows/deploy.yml` sudah ada. Setiap push ke `main` akan build dan deploy otomatis.
3. Pantau di tab **Actions**. Hijau = online di `https://USERNAME.github.io`.
4. Kalau workflow gagal di langkah `uses: actions/...@v4`: versi action mungkin sudah naik. Cek versi terbaru di halaman marketplace masing-masing action (checkout, setup-node, upload-pages-artifact, deploy-pages). Versi di file ini saya tulis dari ingatan, jadi perlu diverifikasi.

### Jalur B: Vercel (disarankan)

1. https://vercel.com → **Continue with GitHub**.
2. **Add New…** → **Project** → pilih repo → **Import**.
3. Framework Preset terdeteksi **Astro**. Build command `npm run build`, output `dist`. Biarkan default.
4. **Deploy**. Situs ada di `https://<nama-project>.vercel.app`.
5. Ganti `site` di `astro.config.mjs` ke URL itu (atau domain Anda), lalu push lagi supaya canonical dan sitemap benar.

### Jalur C: Netlify

1. https://app.netlify.com → login GitHub → **Add new site** → **Import an existing project** → pilih repo.
2. Build command dan publish directory dibaca dari `netlify.toml`. **Deploy**.

Pilih **satu** URL resmi dan pakai itu di `site`, CV, dan LinkedIn. Dua URL dengan isi sama tanpa canonical yang benar bisa membingungkan Google.

---

## 5. Setelah online

- [ ] `/`, `/id/`, `/projects/homelab/` terbuka
- [ ] `/sitemap-index.xml` dan `/.well-known/security.txt` terbuka
- [ ] `/ngawur` → halaman kernel panic
- [ ] Buka di HP sungguhan
- [ ] Pratinjau link: https://www.linkedin.com/post-inspector/ dan kirim ke diri sendiri di WhatsApp
- [ ] Wappalyzer (ekstensi browser): harus muncul Astro
- [ ] (Vercel/Netlify) https://securityheaders.com
- [ ] Chrome DevTools → Lighthouse
- [ ] Google Search Console: daftarkan situs dan kirim `sitemap-index.xml`

---

## 6. Domain sendiri (opsional)

- **Vercel/Netlify**: Project → Settings → Domains → Add, ikuti record DNS yang ditampilkan.
- **GitHub Pages**: Settings → Pages → Custom domain. Karena deploy via Actions, buat juga file `public/CNAME` berisi domain Anda (satu baris). Record DNS: lihat https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site. Verifikasi domain di Settings akun → Pages supaya tidak bisa diambil alih.
- Setelah itu ganti `site` di `astro.config.mjs` ke domain baru.

Harga domain tergantung registrar dan perlu dicek langsung.

---

## 7. Alur kerja sehari-hari

```
npm run dev                      :: edit dan lihat langsung
npm run build                    :: pastikan lolos sebelum push
git add .
git commit -m "content: update soc lab metrics"
git push
```
Prefix commit: `feat:`, `fix:`, `content:`, `style:`, `chore:`.

Update dependency sekitar sebulan sekali: `npm outdated`, lalu `npm update`, lalu `npm run build` untuk memastikan tidak ada yang rusak.

---

## 8. Kalau ada masalah

| Gejala | Penyebab paling mungkin | Solusi |
| --- | --- | --- |
| `'npm' is not recognized` | CMD dibuka sebelum Node terpasang | Tutup dan buka CMD baru |
| `npm run build` gagal dengan error TypeScript | Field di `content.ts` salah atau hilang | Baca baris yang disebut, samakan dengan `src/data/types.ts` |
| Actions gagal di `npm ci` | `package-lock.json` tidak ikut di-commit | `git add package-lock.json`, push |
| Pages menampilkan README, bukan situs | Source masih "Deploy from a branch" | Ganti ke **GitHub Actions** |
| Canonical/sitemap masih `USERNAME` | `site` belum diganti | Edit `astro.config.mjs`, push |
| Ikon hilang setelah online | Huruf besar/kecil nama file beda (Linux membedakan) | Samakan persis |
| Font jadi font biasa di Vercel/Netlify | CSP memblokir sumber baru | Tambahkan ke `font-src` di `vercel.json` / `netlify.toml` |
| Feed commit tidak muncul | Belum ada aktivitas publik atau rate limit (60/jam per IP) | Normal, kotaknya disembunyikan |
| Latar 3D tidak muncul | WebGL mati, hemat data, atau reduced motion | Sengaja; konten tetap tampil |

---

## 9. Foto dan motd

- **Foto**: taruh foto Anda di `public/me.jpg` (persegi, sekitar 400×400 px, di bawah 100 KB), lalu di `src/data/content.ts` isi `photo: "/me.jpg"`. Selama kosong, About menampilkan avatar siluet. Foto otomatis dibuat hitam putih agar menyatu dengan tema. Pengunjung juga bisa mengetik `cat photo.jpg` di terminal.
- **motd**: array `motd` di bagian bawah `src/data/content.ts`. Satu kalimat dipilih acak setiap halaman dibuka, dan perintah `motd` di terminal memunculkan yang lain. Gunakan kalimat sendiri. Jangan pakai kutipan film/serial (hak cipta, dan terkesan fan page).
