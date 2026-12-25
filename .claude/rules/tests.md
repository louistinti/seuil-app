---
paths:
  - "tests/**"
  - "src/**/*.test.ts"
  - "playwright.config.ts"
  - "playwright.captures.config.ts"
  - "vitest.config.ts"
---

# Tests

- `app.spec.ts`, `relecture.spec.ts` et `app.test.ts` pèsent près de 30 Ko chacun. Grep sur `describe(`, puis lire seulement le bloc concerné.
- Un filtre Playwright s'applique au chemin complet, qui contient `seuil-app` : écrire `app.spec`, jamais `app`.
- Une seule largeur pendant le travail : `--project=desktop-1440` ou `--project=mobile-390`.
- Logique seule : `npm test -- app.test -t "journal"`.
- Les parcours utilisent le Chrome installé. Sans Chrome : `npx playwright install chromium`, puis `CI=1` devant la commande.
- Une autre branche est testée en même temps : `PORT_E2E=4330` devant la commande.
- Captures de référence : Windows seulement. Après un changement visuel voulu, `npm run test:captures:maj`. Ne pas ouvrir les images, sauf celle qui a échoué.
- Agent sous Linux ou macOS : `ASTRO_PREVIEW_BACKGROUND=1` devant la commande. Sinon, Astro reconnaît un agent, met le serveur en arrière-plan, et les parcours s'arrêtent sur « exited early ». Windows n'est pas concerné.
