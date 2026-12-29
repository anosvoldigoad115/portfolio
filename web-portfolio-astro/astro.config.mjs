// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// URL produksi (dipakai untuk canonical, sitemap, og:image).
const SITE = "https://putu-lab.vercel.app";

export default defineConfig({
  site: SITE,
  trailingSlash: "ignore",
  integrations: [
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en", id: "id", de: "de", ru: "ru" } },
    }),
  ],
  build: { inlineStylesheets: "auto" },
});
