// @ts-check
import { defineConfig } from 'astro/config';

// SITE_URL, sinon l'adresse de production donnée par Vercel. Sans l'une ni l'autre, pas d'URL canonique.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL || (vercel ? `https://${vercel}` : undefined),
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  redirects: { '/': '/exceptions' },
});
