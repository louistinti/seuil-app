// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// SITE_URL, sinon l'adresse de production donnée par Vercel. Sans l'une ni l'autre, pas d'URL canonique.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// THEME_DS=neutre affiche l'outil avec un autre thème du design system. Sans elle, Seuil. Sert aux tests, jamais à la mise en ligne.
const theme = process.env.THEME_DS;
const themes = theme
  ? { alias: [{ find: /^.*\/styles\/tokens\.css$/, replacement: fileURLToPath(new URL(`design-system/genere/${theme}/tokens.css`, import.meta.url)) }] }
  : {};

export default defineConfig({
  vite: { resolve: themes },
  site: process.env.SITE_URL || (vercel ? `https://${vercel}` : undefined),
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  redirects: { '/': '/exceptions' },
});
