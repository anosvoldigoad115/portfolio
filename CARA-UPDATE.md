# Cara update situs (putu-lab.vercel.app)

1. Klik kanan zip baru > **Extract All**, isi tujuan `C:\Users\Warman\web-portfolio-astro`, lalu pilih **Replace**. Isi zip langsung file proyek, tanpa folder pembungkus.

2. Buka CMD, cek:
```
cd /d C:\Users\Warman\web-portfolio-astro
git status
```
Yang muncul harus file seperti `src/scripts/intro.ts`, bukan folder `web-portfolio-astro/` baru.

3. Push:
```
git add -A
git commit -m "pesan singkat perubahannya"
git push
```

4. Tunggu Vercel **Ready** (~1 menit), buka putu-lab.vercel.app di tab incognito.

---

`npm install` TIDAK perlu tiap kali. Vercel memasang sendiri saat build.
Jalankan `npm install` di laptop hanya kalau:
- `package.json` / `package-lock.json` ikut berubah, DAN
- Anda mau lihat di laptop dulu (`npm run dev`, buka http://localhost:4321).

Kalau Vercel Error: buka Build Logs, kirim screenshot baris merahnya ke Claude.
