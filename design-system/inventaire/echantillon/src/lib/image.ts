// Échantillon : nom de token construit à partir d'une chaîne du même fichier.
const cle = 'grand';
export const ligne = (t: Record<string, string>) => t[`--${cle}-line`];
