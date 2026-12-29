# Security

## Melaporkan celah
Kontak ada di `/.well-known/security.txt`. Mohon laporkan secara privat, jangan lewat issue publik.

## Model ancaman (situs statis)
| Ancaman | Status | Alasan / kontrol |
| --- | --- | --- |
| SQL injection | Tidak berlaku | Tidak ada database atau backend. Situs hanya file HTML/CSS/JS statis. |
| XSS | Dimitigasi | Astro meng-escape teks secara default. Semua data dinamis di `app.ts` (input terminal, feed GitHub, palette) lewat `esc()`. CSP `script-src 'self'` memblokir script inline/asing. |
| Clickjacking | Dimitigasi | `frame-ancestors 'none'` + `X-Frame-Options: DENY`. |
| MIME sniffing | Dimitigasi | `X-Content-Type-Options: nosniff`. |
| Downgrade ke HTTP | Dimitigasi | HTTPS dari hosting + HSTS + `upgrade-insecure-requests`. |
| DoS / DDoS | Sebagian, oleh hosting | Tidak ada server yang bisa dibuat kehabisan CPU/DB. Trafik ditangani CDN hosting. Kuota bandwidth paket gratis bisa habis; opsi: Cloudflare di depan. Tidak bisa dicegah 100% oleh kode situs. |
| Supply chain (npm) | Dipantau | Dependabot (mingguan), `npm audit` di CI, `package-lock.json` + `npm ci`, GitHub Actions dikunci ke hash commit. |
| Secret ter-commit | Dipantau | gitleaks di CI. Situs ini tidak butuh secret sama sekali. |
| Pengambilalihan akun (GitHub, Vercel/Netlify, registrar domain) | **Tanggung jawab pemilik** | 2FA dengan authenticator app atau passkey di semua akun. Ini risiko nyata terbesar. |
| Domain takeover | Tanggung jawab pemilik | Verifikasi domain di GitHub/Vercel; hapus record DNS yang tidak dipakai. |
| Data pengunjung | Tidak dikumpulkan | Tidak ada form, cookie, atau analytics. Panel `trace --self` dihitung di browser dan tidak dikirim. |

## Sisa risiko yang diketahui
- `style-src 'unsafe-inline'`: dibutuhkan untuk style inline (warna swatch tema). Risiko rendah karena script tetap dikunci.
- GitHub Pages tidak bisa mengirim header keamanan di atas. Pakai Vercel/Netlify agar header aktif.
