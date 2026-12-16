// Captures de référence : prouver qu'une modification des tokens ne change rien à l'écran.
// À part de test:e2e : une modification voulue du contenu ou du design les fait échouer, c'est leur rôle.
// Chromium est celui livré avec Playwright (npx playwright install chromium), pas Chrome : Chrome se met à jour seul.
import { defineConfig } from '@playwright/test';
import base from './playwright.config';

export default defineConfig(base, {
  testDir: 'tests/captures',
  // Une référence par système : le rendu du texte diffère de Windows à Linux ou macOS.
  snapshotPathTemplate: 'tests/captures/references/{platform}/{projectName}/{arg}{ext}',
  // Le journal du produit affiche une date et une heure : même fuseau sur toutes les machines.
  use: { channel: undefined, locale: 'fr-FR', timezoneId: 'Europe/Paris' },
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
      // Zéro tolérance : par défaut, Playwright ignore les petits écarts de couleur (threshold 0.2).
      threshold: 0,
      maxDiffPixels: 0,
    },
  },
});
