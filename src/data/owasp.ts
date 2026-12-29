// Penilaian mandiri situs ini terhadap OWASP Top 10:2025. Nama kategori: top10.owasp.org/2025.
// Aturan: tiap klaim harus bisa dicek di file yang ditautkan. Kalau kodenya berubah, ubah juga di sini.
import type { Localized } from "./types";

export type OwaspStatus = "covered" | "partial" | "gap" | "na";
export interface OwaspItem { id: string; name: string; slug: string; status: OwaspStatus; note: Localized; file?: string }

export const OWASP_URL = "https://top10.owasp.org/2025/";
export const REPO_FILE = "https://github.com/anosvoldigoad115/portfolio/blob/main/";

export const owasp: OwaspItem[] = [
  { id: "A01", name: "Broken Access Control", slug: "A01_2025-Broken_Access_Control", status: "na", file: "SECURITY.md",
    note: { en: "No accounts, roles or private pages. Every file here is meant to be public.", id: "Tidak ada akun, peran, atau halaman privat. Semua file di sini memang publik." } },
  { id: "A02", name: "Security Misconfiguration", slug: "A02_2025-Security_Misconfiguration", status: "partial", file: "vercel.json",
    note: { en: "CSP, HSTS, nosniff and frame blocking are set. Gap: CSP still allows inline styles.", id: "CSP, HSTS, nosniff, dan blokir frame terpasang. Celah: CSP masih mengizinkan style inline." } },
  { id: "A03", name: "Software Supply Chain Failures", slug: "A03_2025-Software_Supply_Chain_Failures", status: "partial", file: ".github/workflows/security.yml",
    note: { en: "Lockfile, Dependabot, npm audit in CI, and GitHub Actions pinned to commit hashes. Gap: only critical advisories fail the check.", id: "Lockfile, Dependabot, npm audit di CI, dan GitHub Actions dikunci ke hash commit. Celah: hanya advisory critical yang menggagalkan cek." } },
  { id: "A04", name: "Cryptographic Failures", slug: "A04_2025-Cryptographic_Failures", status: "covered", file: "vercel.json",
    note: { en: "HTTPS with a two-year HSTS policy. No visitor data is collected, so none is stored.", id: "HTTPS dengan HSTS dua tahun. Data pengunjung tidak dikumpulkan, jadi tidak ada yang disimpan." } },
  { id: "A05", name: "Injection", slug: "A05_2025-Injection", status: "covered", file: "src/scripts/app.ts",
    note: { en: "No database. Terminal input and the GitHub feed are escaped, and CSP blocks inline scripts.", id: "Tidak ada database. Input terminal dan feed GitHub di-escape, dan CSP memblokir script inline." } },
  { id: "A06", name: "Insecure Design", slug: "A06_2025-Insecure_Design", status: "covered", file: "SECURITY.md",
    note: { en: "Static by design, with a written threat model that lists the risks left over.", id: "Sengaja dibuat statis, dengan model ancaman tertulis yang mencantumkan sisa risikonya." } },
  { id: "A07", name: "Authentication Failures", slug: "A07_2025-Authentication_Failures", status: "na", file: "SECURITY.md",
    note: { en: "Nothing to log in to: no passwords, sessions or tokens.", id: "Tidak ada login: tanpa password, sesi, atau token." } },
  { id: "A08", name: "Software or Data Integrity Failures", slug: "A08_2025-Software_or_Data_Integrity_Failures", status: "covered", file: "vercel.json",
    note: { en: "No third-party scripts or CDNs. The browser only runs code from this domain.", id: "Tanpa script pihak ketiga atau CDN. Browser hanya menjalankan kode dari domain ini." } },
  { id: "A09", name: "Security Logging and Alerting Failures", slug: "A09_2025-Security_Logging_and_Alerting_Failures", status: "gap",
    note: { en: "Not done. This site has no security logging or alerting of its own.", id: "Belum ada. Situs ini tidak punya log keamanan atau alert sendiri." } },
  { id: "A10", name: "Mishandling of Exceptional Conditions", slug: "A10_2025-Mishandling_of_Exceptional_Conditions", status: "covered", file: "src/scripts/app.ts",
    note: { en: "If WebGL, browser storage or the GitHub API fails, the page still works without it.", id: "Kalau WebGL, storage browser, atau API GitHub gagal, halaman tetap jalan tanpa itu." } },
];
