// Écart entre les couleurs d'état, vu avec un daltonisme complet. Informe, ne bloque pas : l'icône et le libellé portent l'état,
// la couleur ne fait que l'appuyer. Une simulation ne remplace pas un essai avec des personnes concernées.
// Matrices : Machado, Oliveira et Fernandes (2009), sévérité 1, appliquées en sRGB linéaire. Écart : distance dans OKLab, de 0 à 100.
import { lireTokens, resoudre } from '../inventaire/inventaire.ts';
import { lireCouleur } from './contrastes.ts';

type Triplet = [number, number, number];
export const VISIONS = {
  courante: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protanopie: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutéranopie: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopie: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
} satisfies Record<string, Triplet[]>;
export type Vision = keyof typeof VISIONS;
export interface EcartEtats { theme: string; vision: Vision; etats: string; ecart: number }

const ETATS = ['success', 'danger', 'warning'];
const produit = (m: number[][], v: number[]) => m.map((l) => l.reduce((s, x, i) => s + x * v[i], 0));

function versOklab(lineaire: number[]): number[] {
  const lms = produit([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], lineaire).map(Math.cbrt);
  return produit([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]], lms);
}

/** Distance entre deux couleurs opaques, vues par une même personne. */
export function ecart(a: string, b: string, vision: Vision): number {
  const [x, y] = [a, b].map((c) => {
    const lineaire = lireCouleur(c).slice(0, 3).map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
    return versOklab(produit(VISIONS[vision], lineaire).map((n) => Math.min(1, Math.max(0, n))));
  });
  return Math.hypot(...x.map((n, i) => n - y[i])) * 100;
}

export function mesurerEtats(css: string): EcartEtats[] {
  const tokens = lireTokens(css);
  const couleur = (etat: string, theme: string) => resoudre(tokens, `--color-state-${etat}-text`, theme);
  return ['clair', 'produit'].flatMap((theme) =>
    (Object.keys(VISIONS) as Vision[]).flatMap((vision) =>
      ETATS.flatMap((a, i) => ETATS.slice(i + 1).map((b) => ({ theme, vision, etats: `${a} et ${b}`, ecart: ecart(couleur(a, theme), couleur(b, theme), vision) }))),
    ),
  );
}
