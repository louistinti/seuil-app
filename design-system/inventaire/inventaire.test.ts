// L'échantillon (echantillon/src) a été écrit avec sa réponse : chaque valeur attendue ci-dessous est comptée à la main.
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { controler, enPx, inventorier, masquerCommentaires } from './inventaire.ts';

const ici = import.meta.dirname;
const inv = inventorier(join(ici, 'echantillon'));
const CARTE = 'src/components/Carte.astro';
const BASE = 'src/styles/base.css';

describe('échantillon : usages des variables', () => {
  it('compte chaque var(--…), avec fichier et ligne, sans les commentaires', () => {
    const lignes = Object.fromEntries(inv.usages.map((u) => [u.nom, u.lieux.map((l) => `${l.fichier}:${l.ligne}`)]));
    expect(lignes).toEqual({
      '--absent': [`${CARTE}:42`],
      '--color-accent-default': [`${CARTE}:11`, `${CARTE}:22`],
      '--color-bg-page': [`${BASE}:7`],
      '--color-text-primary': [`${BASE}:7`],
      '--colonnes': [`${CARTE}:31`],
      '--hauteur': [`${CARTE}:30`],
      '--neutral-900': [`${CARTE}:25`, `${CARTE}:47`],
      '--space-100': [`${BASE}:3`, `${BASE}:9`],
      '--space-150': [`${BASE}:13`],
      '--space-200': [`${CARTE}:28`],
    });
  });

  it('repère la variable utilisée sans être déclarée nulle part', () => {
    expect(inv.nonDeclarees.map((n) => n.nom)).toEqual(['--absent']);
  });

  it('repère les primitives de couleur utilisées directement par un composant', () => {
    expect(inv.primitivesDirectes.map((p) => `${p.nom} ${p.fichier}:${p.ligne}`)).toEqual([
      `--neutral-900 ${CARTE}:25`,
      `--neutral-900 ${CARTE}:47`,
    ]);
  });
});

describe('échantillon : valeurs en dur', () => {
  it('liste chaque valeur avec sa ligne et sa catégorie, sans 0, pourcentage, chaîne ni commentaire', () => {
    expect(inv.valeursEnDur.map((v) => `${v.fichier}:${v.ligne} ${v.categorie} ${v.valeur}`)).toEqual([
      `${CARTE}:4 attribut 16`,
      `${CARTE}:5 gabarit 500px`,
      `${CARTE}:5 gabarit 320px`,
      `${CARTE}:10 couleur #FF0000`,
      `${CARTE}:11 attribut 1.8`,
      `${CARTE}:20 couleur WHITE`,
      `${CARTE}:23 couleur rgb(0 0 0 / 0.5)`,
      `${CARTE}:25 épaisseur 1px`,
      `${CARTE}:26 rayon 12px`,
      `${CARTE}:27 graisse 600`,
      `${CARTE}:29 espacement -3px`,
      `${CARTE}:30 dimension 44px`,
      `${CARTE}:33 mouvement 0.2s`,
      `${CARTE}:33 mouvement ease`,
      `${CARTE}:34 mot-clé tabular-nums`,
      `${CARTE}:35 plan 5`,
      `${CARTE}:36 opacité 0.4`,
      `${CARTE}:47 espacement .5rem`,
      `${CARTE}:47 opacité 92%`,
      `${BASE}:3 dérivé 4px`,
      `${BASE}:4 dérivé 640px`,
      `${BASE}:9 espacement 6px`,
      `${BASE}:9 rayon 5PX`,
      `${BASE}:11 rupture 767px`,
    ]);
  });

  it('propose les tokens de même valeur et de même nature', () => {
    const de = (valeur: string) => inv.valeursEnDur.find((v) => v.valeur === valeur)!.memeValeur;
    expect(de('tabular-nums')).toEqual(['--figure-numeric']);
    expect(de('12px')).toEqual([]);
  });
});

describe('échantillon : tokens et dérivés', () => {
  it('donne un statut à chaque token déclaré', () => {
    const par = (statut: string) => inv.tokens.filter((t) => t.statut === statut).map((t) => t.nom);
    expect(par('utilisé')).toEqual(['--neutral-900', '--color-bg-page', '--color-text-primary', '--color-accent-default', '--space-100', '--space-200']);
    expect(par('par alias')).toEqual(['--neutral-50', '--cyan-500']);
    expect(par('typescript')).toEqual(['--neutral-950', '--grand-line']);
    // `--${taille}-size` : sans valeur connue de taille, le doute profite au token ; avec les chaînes du fichier (ici 'grand'), il est levé.
    expect(par('dynamique possible')).toEqual(['--text-md-size', '--text-xl-size']);
    expect(inv.tokens.find((t) => t.nom === '--grand-line')?.statut).toBe('typescript');
    expect(inv.tokens.find((t) => t.nom === '--petit-line')?.statut).toBe('jamais utilisé');
    // --red-500 n'est atteint que par --color-orphelin, lui-même sans usage.
    expect(par('jamais utilisé')).toEqual(['--red-500', '--color-orphelin', '--radius-sm', '--text-md-weight', '--petit-line', '--figure-numeric']);
  });

  it('liste les variables déclarées hors de tokens.css et dit qui les pose', () => {
    expect(inv.derives.map((d) => [d.nom, d.origine, `${d.fichier}:${d.ligne}`, d.usages])).toEqual([
      ['--colonnes', 'attribut style', `${CARTE}:10`, 1],
      ['--hauteur', 'script', `${CARTE}:15`, 1],
      ['--space-150', 'css', `${BASE}:3`, 1],
      ['--mesure', 'css', `${BASE}:4`, 0],
    ]);
  });
});

describe('contrôle croisé', () => {
  it('un comptage indépendant par expression régulière retrouve les mêmes totaux, sur l’échantillon et sur Seuil', () => {
    for (const racine of [join(ici, 'echantillon'), join(ici, '..', '..')]) {
      const bilan = controler(racine, inventorier(racine));
      expect(bilan.length).toBeGreaterThan(0);
      expect(bilan.filter((b) => b.brut !== b.analyse)).toEqual([]);
    }
  });

  it('signale un oubli : une valeur retirée de l’analyse fait apparaître un écart', () => {
    const racine = join(ici, 'echantillon');
    const ampute = inventorier(racine);
    ampute.valeursEnDur = ampute.valeursEnDur.filter((v) => v.valeur !== '12px');
    // À la main dans Carte.astro : 500px, 320px, 1px, 12px, -3px, 44px, .5rem.
    const ecarts = controler(racine, ampute).filter((b) => b.brut !== b.analyse);
    expect(ecarts).toEqual([{ fichier: CARTE, mesure: 'longueurs', brut: 7, analyse: 6 }]);
  });

  it('masque les commentaires sans décaler les lignes ni casser les adresses', () => {
    expect(masquerCommentaires('a // b\n"https://x.test" /* c\nd */ e')).toBe('a     \n"https://x.test"     \n     e');
  });
});

describe('enPx', () => {
  it('ramène une longueur en rem à sa valeur en px, et laisse le reste tel quel', () => {
    expect(['1.5rem', '0.875rem', '.75rem', '2rem', '24px', '#0B6B4A', '1.5em'].map(enPx)).toEqual(['24px', '14px', '12px', '32px', '24px', '#0B6B4A', '1.5em']);
  });
});
