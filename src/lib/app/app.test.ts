// Données et logique des écrans du produit : chaque donnée qui produit une décision est vérifiée avec le moteur.
import fc from 'fast-check';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../../data/app.json';
import panneaux from '../../data/donnees-produit.json';
import { affichageUsage, clients as clientsSimulateur, decider, seuils, type Client } from '../simulateur';
import { clients, demandeParId, demandes, fiches } from './donnees';
import { apresAccord, chiffresClient, effetCommande, exposition, suiteVerdict, verdict, verifications } from './fiche';
import { aConfirmer, apresSurLimite, compteurs, correspond, faitsDemande, file, motifCourt, resumeFile, suggestions, tauxBoutEnBout, trouve } from './file';
import { annonceMotif, entreeDecision, entreeRegle, ERREUR_MOTIF, lireMotif, motifRequis, peutDecider, type Entree } from './journal';
import { ajouterCondition, blocModifie, blocsLecture, blocsRegle, changements, contradiction, etatBrouillon, modifier, regleAvecBrouillon, reglePubliee, resumeTest, retirerCondition, testerBrouillon, texteRegle } from './regles';
import { relire } from './stockage';

const plat = (s: string) => s.replace(/[  ]/g, ' ');
const client = (id: string) => clients.find((c) => c.id === id)!;
const DATE = new Date('2026-12-16T10:00:00Z');
const MOTIF = 'Paiement reçu ce matin, facture soldée.';
const ids = (l: { client: Client }[]) => l.map((d) => d.client.id);

describe('données de app.json', () => {
  it('ne redéfinit aucun client du simulateur', () => {
    expect(app.clients.filter((c) => clientsSimulateur.some((s) => s.id === c.id))).toEqual([]);
  });

  it('les clients ajoutés reprennent les chiffres des panneaux du site', () => {
    for (const c of app.clients) {
      const panneau = panneaux.clients.find((p) => p.nom === c.nom)!;
      expect([c.encours, c.limite, c.retard_en_cours_jours]).toEqual([panneau.encours, panneau.limite, panneau.retard_en_cours_jours]);
    }
  });

  it('les demandes produisent la répartition du mois affichée sur le site', () => {
    const { acceptees, refusees, envoyees_a_l_analyste } = panneaux.portefeuille.demandes_du_mois;
    const compter = (r: string) => demandes.filter((d) => d.decision.resultat === r).length;
    expect([compter('Acceptée'), compter('Refusée'), compter("Envoyée à l'analyste")]).toEqual([acceptees, refusees, envoyees_a_l_analyste]);
  });

  it('les entités du groupe Orvelle totalisent son encours', () => {
    expect(app.groupes.orvelle.reduce((s, e) => s + e.encours, 0)).toBe(client('orvelle').encours);
  });

  it('chaque client a sa fiche, reliée à sa demande', () => {
    expect(Object.keys(fiches).sort()).toEqual(clients.map((c) => c.id).sort());
    for (const [id, f] of Object.entries(fiches)) expect(demandeParId(f.demande).client.id).toBe(id);
  });

  it.each(clients.map((c) => [c.nom, c] as const))('fiche %s : factures, retards et historique redonnent les chiffres du client', (_, c) => {
    const f = fiches[c.id];
    expect(f.factures_ouvertes.reduce((s, x) => s + x.montant, 0)).toBe(c.encours);
    // Une échéance négative est une facture échue : la plus ancienne donne le retard en cours.
    expect(Math.max(0, ...f.factures_ouvertes.map((x) => -x.echeance_jours))).toBe(c.retard_en_cours_jours);
    expect(f.retards_par_mois).toHaveLength(c.limite === null ? 0 : 12);
    expect(Math.max(0, ...f.retards_par_mois.map((m) => m.jours))).toBe(c.pire_retard_12_mois_jours);
  });

  // Valdorre est laissé de côté : ses données sont aussi celles du site, qui ne change pas depuis ce repo.
  it.each(clients.filter((c) => c.id !== 'valdorre' && fiches[c.id].conditions_paiement).map((c) => [c.nom, fiches[c.id]] as const))(
    'fiche %s : les échéances sont possibles avec ses conditions de paiement',
    (_, f) => {
      const echeances = f.factures_ouvertes.map((x) => x.echeance_jours).sort((a, b) => a - b);
      const [delai] = f.conditions_paiement!.match(/^\d+/)!;
      if (f.conditions_paiement!.endsWith('fin de mois')) {
        // Une échéance par mois : deux factures tombent le même jour, ou à 28 jours d'écart au moins.
        const ecarts = echeances.slice(1).map((e, i) => e - echeances[i]);
        expect(ecarts.filter((n) => n !== 0 && n < 28)).toEqual([]);
      } else expect(echeances.at(-1)).toBeLessThanOrEqual(Number(delai));
    },
  );
});

describe('décision de chaque demande', () => {
  const attendu = [
    ['D-1041', 2, '220 400 € / 250 000 €', '88,2 %', []],
    ['D-1040', 3, '472 000 € / 450 000 €', 'Dépasse la limite de 22 000 €', ['Encours après commande de 472 000 € supérieur à la limite de 450 000 €']],
    ['D-1039', 4, '85 500 € / 120 000 €', '71,3 %', ['Retard en cours de 41 jours']],
    ['D-1038', 4, '9 800 € / aucune limite', 'Limite à fixer', ['Nouveau client, sans historique']],
    ['D-1037', 1, '109 250 € / 90 000 €', 'Dépasse la limite de 19 250 €', ['Encours après commande de 109 250 € supérieur à 99 000 € (limite + 10 %)']],
  ] as const;
  it.each(attendu)('%s : règle %i, %s, %s', (id, regle, apres, usage, conditions) => {
    const { decision } = demandeParId(id);
    expect(decision.regle).toBe(regle);
    expect(plat(apresSurLimite(decision))).toBe(apres);
    expect(plat(affichageUsage(decision))).toBe(usage);
    expect(decision.conditionsEchouees.map(plat)).toEqual(conditions);
  });

  it('aucun pourcentage dans les faits ni le motif d’une demande au-delà de la limite', () => {
    const orvelle = demandeParId('D-1040');
    const textes = [...faitsDemande(orvelle).map((f) => f.valeur), motifCourt(orvelle.decision)].join(' ');
    expect(textes).not.toContain('%');
  });

  it('nouveau client : ni limite, ni historique, ni couverture', () => {
    const valeurs = Object.fromEntries(faitsDemande(demandeParId('D-1038')).map((f) => [f.libelle, f.valeur]));
    expect(valeurs.Limite).toBe('Aucune limite');
    expect(valeurs['Usage de la limite']).toBe('Limite à fixer');
    expect(valeurs['Pire retard réglé sur 12 mois']).toBe('Sans historique');
    expect(valeurs["Couverture d'assurance-crédit"]).toBe('Aucune');
  });
});

describe('file des exceptions', () => {
  const decide = (journal: Entree[], id: string, choix: 'Acceptée' | 'Refusée' | "Envoyée à l'analyste") =>
    [...journal, entreeDecision(demandeParId(id), choix, MOTIF, 'Test', DATE)];

  it('au départ : priorité haute d’abord, puis montant décroissant', () => {
    expect(ids(file([]))).toEqual(['brevanne', 'haut-lauzet', 'orvelle']);
    expect(compteurs(file([]))).toEqual({ toutes: 3, haute: 2, groupes: 1 });
    expect(resumeFile(file([]), [])).toBe("3 demandes que les règles n'ont pas tranchées");
  });

  it('une décision sort la demande de la file et met les compteurs à jour', () => {
    const journal = decide([], 'D-1040', 'Acceptée');
    expect(ids(file(journal))).toEqual(['brevanne', 'haut-lauzet']);
    expect(compteurs(file(journal))).toEqual({ toutes: 2, haute: 2, groupes: 0 });
  });

  it('une demande renvoyée depuis la fiche entre dans la file, puis en sort une fois décidée', () => {
    let journal = decide([], 'D-1041', "Envoyée à l'analyste");
    expect(ids(file(journal))).toEqual(['brevanne', 'haut-lauzet', 'orvelle', 'valdorre']);
    expect(resumeFile(file(journal), journal)).toBe("3 demandes que les règles n'ont pas tranchées, 1 demande renvoyée depuis une fiche client");
    journal = decide(journal, 'D-1041', 'Acceptée');
    expect(ids(file(journal))).not.toContain('valdorre');
  });

  it('file vide quand tout est traité', () => {
    const journal = ['D-1038', 'D-1039', 'D-1040'].reduce<Entree[]>((j, id) => decide(j, id, 'Refusée'), []);
    expect(file(journal)).toEqual([]);
    expect(resumeFile([], journal)).toBe('Aucune demande dans la file');
  });

  it('filtres et recherche', () => {
    expect(ids(file([]).filter((d) => correspond(d, 'groupes')))).toEqual(['orvelle']);
    expect(trouve('Fonderie Brévanne', ' brevanne')).toBe(true);
    expect(trouve('Fonderie Brévanne', 'orvelle')).toBe(false);
  });

  it('la recherche porte sur le début des mots, pas sur le milieu', () => {
    expect(trouve('Groupe Orvelle', 'GR')).toBe(true);
    expect(trouve('Négoce Tréhault', 'tre')).toBe(true);
    expect(trouve('Scierie du Haut-Lauzet', 'lauzet')).toBe(true);
    expect(trouve('Scierie du Haut-Lauzet', 'haut lau')).toBe(true);
    expect(trouve("Ateliers d'Ambrève", 'ambr')).toBe(true);
    expect(trouve('Menuiseries Valdorre', 'or')).toBe(false);
    expect(trouve('Menuiseries Valdorre', '  ')).toBe(true);
  });

  it('suggestions : clients trouvés par ordre alphabétique, aucune sans saisie', () => {
    const liste = ['Négoce Grandval', 'Groupe Naudel', 'Vigreux Métaux', 'Grémont Bois', 'Gralin', 'Grellic'].map((nom) => ({ nom }));
    expect(suggestions(liste, 'gr').map((s) => s.nom)).toEqual(['Gralin', 'Grellic', 'Grémont Bois', 'Groupe Naudel', 'Négoce Grandval']);
    expect(suggestions(liste, ' ')).toEqual([]);
  });

  it('taux de traitement de bout en bout : 2 demandes sur 5, puis 1 sur 5 après un renvoi à l’analyste', () => {
    expect(tauxBoutEnBout([])).toMatchObject({ tranchees: 2, recues: 5 });
    expect(plat(tauxBoutEnBout([]).affichage)).toBe('40,0 %');
    expect(plat(tauxBoutEnBout(decide([], 'D-1041', "Envoyée à l'analyste")).affichage)).toBe('20,0 %');
    expect(tauxBoutEnBout([], []).affichage).toBe('Sans objet');
  });
});

describe('motif et journal d’audit', () => {
  it.each([
    [1, true, false, true],
    [2, false, true, true],
    [3, true, true, false],
    [4, true, true, false],
  ] as const)('règle %i : motif pour accepter %s, refuser %s, envoyer %s', (regle, accepter, refuser, envoyer) => {
    expect(motifRequis(regle, 'Acceptée')).toBe(accepter);
    expect(motifRequis(regle, 'Refusée')).toBe(refuser);
    expect(motifRequis(regle, "Envoyée à l'analyste")).toBe(envoyer);
  });

  it('règle 4 : ni accepter ni refuser sans motif', () => {
    const brevanne = demandeParId('D-1039');
    expect(() => entreeDecision(brevanne, 'Acceptée', '', 'Test', DATE)).toThrow(/motif/);
    expect(() => entreeDecision(brevanne, 'Acceptée', '   ok    ', 'Test', DATE)).toThrow(/motif/);
    expect(() => entreeDecision(brevanne, 'Refusée', '', 'Test', DATE)).toThrow(/motif/);
    for (const choix of ['Acceptée', 'Refusée'] as const) {
      expect(entreeDecision(brevanne, choix, MOTIF, 'Test', DATE)).toMatchObject({ decision: choix, motif: MOTIF });
    }
  });

  it('règle 3 : ni accepter ni refuser sans motif ; seul le refus va contre la règle', () => {
    const orvelle = demandeParId('D-1040');
    expect(() => entreeDecision(orvelle, 'Refusée', '', 'Test', DATE)).toThrow(/motif/);
    expect(() => entreeDecision(orvelle, 'Acceptée', '', 'Test', DATE)).toThrow(/motif/);
    expect(entreeDecision(orvelle, 'Refusée', MOTIF, 'Test', DATE)).toMatchObject({ contredit: true, motif: MOTIF });
    expect(entreeDecision(orvelle, 'Acceptée', MOTIF, 'Test', DATE)).toMatchObject({ contredit: false, motif: MOTIF, recommandation: "Envoyée à l'analyste" });
  });

  it('règles 1 et 2 : contredire la règle sans motif est impossible, la suivre n’en demande pas', () => {
    expect(entreeDecision(demandeParId('D-1041'), 'Acceptée', '', 'Test', DATE)).toMatchObject({ contredit: false, motif: null });
    expect(() => entreeDecision(demandeParId('D-1041'), "Envoyée à l'analyste", '', 'Test', DATE)).toThrow(/motif/);
    expect(() => entreeDecision(demandeParId('D-1037'), 'Acceptée', '', 'Test', DATE)).toThrow(/motif/);
  });

  it('le motif est annoncé avant le clic, avec sa raison', () => {
    const file = ['Acceptée', 'Refusée'] as const;
    expect(annonceMotif(4, [...file])).toBe("Les règles n'ont pas tranché. Un motif écrit sera demandé, que vous acceptiez ou refusiez.");
    expect(annonceMotif(3, [...file])).toBe('La règle 3 vous laisse décider : le dépassement est couvert, sans retard en cours. Un motif écrit sera demandé, que vous acceptiez ou refusiez.');
    expect(annonceMotif(2, ['Acceptée', "Envoyée à l'analyste"])).toBe('Un motif écrit sera demandé si vous la renvoyez dans la file : la règle 2 accepte cette commande.');
    expect(annonceMotif(3, ['Refusée'])).toBe('Un motif écrit sera demandé si vous refusez : le dépassement est couvert, sans retard en cours.');
    expect(annonceMotif(2, ['Acceptée'])).toBeNull();
  });

  it('l’entrée garde qui, quand, quelle règle, quelle recommandation et quel motif', () => {
    expect(entreeDecision(demandeParId('D-1039'), 'Acceptée', MOTIF, 'Credit manager', DATE)).toMatchObject({
      auteur: 'Credit manager',
      quand: '2026-12-16T10:00:00.000Z',
      client: 'Fonderie Brévanne',
      recommandation: null,
      regle: 4,
      decision: 'Acceptée',
      contredit: false,
      motif: MOTIF,
    });
  });

  it('une demande se décide une fois ; renvoyée à l’analyste, elle attend encore un accord ou un refus', () => {
    const valdorre = demandeParId('D-1041');
    const apres = (choix: 'Acceptée' | 'Refusée' | "Envoyée à l'analyste") => [entreeDecision(valdorre, choix, MOTIF, 'Test', DATE)];
    const possibles = (journal: Entree[]) => (['Acceptée', 'Refusée', "Envoyée à l'analyste"] as const).filter((c) => peutDecider('D-1041', c, journal));
    expect(possibles([])).toEqual(['Acceptée', 'Refusée', "Envoyée à l'analyste"]);
    expect(possibles(apres('Acceptée'))).toEqual([]);
    expect(possibles(apres('Refusée'))).toEqual([]);
    expect(possibles(apres("Envoyée à l'analyste"))).toEqual(['Acceptée', 'Refusée']);
    expect(peutDecider('D-1040', 'Acceptée', apres('Refusée'))).toBe(true);
  });

  it('lireMotif nettoie les espaces et refuse un motif trop court', () => {
    expect(lireMotif('  Accord   de la direction ')).toBe('Accord de la direction');
    expect(lireMotif('trop tôt')).toBeNull();
  });

  it('un motif sans lettres ni chiffres est refusé : les signes ne comptent pas', () => {
    expect(lireMotif('..........')).toBeNull();
    expect(lireMotif('- - - - - - - - - -')).toBeNull();
    expect(lireMotif('ok ok ok !!!')).toBeNull();
    expect(lireMotif('Accord DG 21/12')).toBe('Accord DG 21/12');
    expect(() => entreeDecision(demandeParId('D-1040'), 'Acceptée', '..........', 'Test', DATE)).toThrow(ERREUR_MOTIF);
  });
});

describe('état gardé dans le navigateur', () => {
  const entree = entreeDecision(demandeParId('D-1041'), 'Acceptée', '', 'Test', DATE);
  it('relit ce qui a été enregistré', () => {
    const sansRecommandation = entreeDecision(demandeParId('D-1039'), 'Refusée', MOTIF, 'Test', DATE);
    const etat = { version: 1, journal: [entree, sansRecommandation], brouillon: reglePubliee };
    expect(relire(JSON.stringify(etat))).toEqual(etat);
  });
  it.each([null, '', '{', 'null', '[]', '{"version":2,"journal":[]}', '{"version":1}'])('repart d’un état vide avec %j', (json) => {
    expect(relire(json)).toEqual({ version: 1, journal: [], brouillon: null });
  });
  it('ignore les entrées et le brouillon illisibles', () => {
    const etat = {
      version: 1,
      journal: [{ ...entree, decision: 'Autre' }, { ...entree, quand: 'hier' }, 3, entree],
      brouillon: { resultat: 'Acceptée', conditions: [{ mesure: 'inconnue', comparaison: 'nul' }] },
    };
    expect(relire(JSON.stringify(etat))).toEqual({ version: 1, journal: [entree], brouillon: null });
  });

  describe('stockage refusé par le navigateur', () => {
    beforeEach(() => vi.resetModules());
    it('les décisions restent en mémoire', async () => {
      const refus = () => {
        throw new Error('refusé');
      };
      vi.stubGlobal('localStorage', { getItem: refus, setItem: refus, removeItem: refus });
      const s = await import('./stockage');
      s.ajouter(entree);
      expect(s.lireEtat().journal).toHaveLength(1);
      s.reinitialiser();
      expect(s.lireEtat().journal).toEqual([]);
      vi.unstubAllGlobals();
    });
  });
});

const unClient = fc.record({
  id: fc.constant('genere'),
  nom: fc.constant('Client généré'),
  encours: fc.nat(1_000_000),
  limite: fc.option(fc.integer({ min: 1, max: 1_000_000 }), { nil: null, freq: 10 }),
  retard_en_cours_jours: fc.oneof(fc.constant(0), fc.nat(90)),
  pire_retard_12_mois_jours: fc.nat(60),
  couverture_assurance_credit: fc.nat(1_200_000),
});

describe('fiche client', () => {
  it('Valdorre : 73,0 % de la limite, 67 600 € disponibles, encours couvert à 100,0 %', () => {
    const c = chiffresClient(client('valdorre'));
    expect([c.usage, c.disponible, c.encoursCouvert].map(plat)).toEqual(['73,0 %', '67 600 €', '100,0 %']);
  });

  it('après un accord, l’encours reste celui des factures et la commande acceptée réduit le disponible', () => {
    const textes = (id: string, montant: number) => {
      const { encours, limite } = apresAccord(client(id), montant);
      return [encours, limite].map(plat);
    };
    expect([apresAccord(client('orvelle'), 60_000).depasse, apresAccord(client('valdorre'), 38_000).depasse]).toEqual([true, false]);
    expect(textes('orvelle', 60_000)).toEqual(['+ 60 000 € acceptés, non facturés', 'Dépasse la limite de 22 000 €']);
    expect(textes('valdorre', 38_000)).toEqual(['+ 38 000 € acceptés, non facturés', 'Disponible : 29 600 €']);
    expect(textes('haut-lauzet', 9_800)).toEqual(['+ 9 800 € acceptés, non facturés', 'Aucune limite fixée']);
  });

  it('l’effet de la commande : un écart en euros au-delà de la limite, jamais un pourcentage', () => {
    const effet = (id: string) => {
      const { texte, depasse } = effetCommande(demandeParId(id).decision);
      return [plat(texte), depasse];
    };
    expect(effet('D-1040')).toEqual(['Dépasse la limite de 22 000 €', true]);
    expect(effet('D-1041')).toEqual(['Après commande : 220 400 € sur 250 000 €', false]);
    expect(effet('D-1038')).toEqual(['Aucune limite fixée', false]);
  });

  it('jauge d’exposition : le repère de la limite est dépassé si et seulement si le moteur le dit', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1_000_000 }), fc.integer({ min: 1, max: 1_000_000 }), fc.integer({ min: 1, max: 1_000_000 }), (encours, limite, montant) => {
        const decision = decider({ ...client('valdorre'), encours, limite }, montant);
        const parts = exposition(decision)!;
        expect(parts.encours + parts.commande).toBeLessThanOrEqual(95 + 1e-9);
        expect(parts.limite).toBeLessThanOrEqual(95 + 1e-9);
        expect(parts.encours + parts.commande > parts.limite + 1e-9).toBe(decision.depassement > 0);
      }),
    );
    expect(exposition(demandeParId('D-1038').decision)).toBeNull();
  });

  it('vérifications et verdict de la commande de 38 000 €', () => {
    const { decision } = demandeParId('D-1041');
    expect(verifications(decision).map((v) => [v.ok, plat(v.texte)])).toEqual([
      [true, 'Encours après commande : 220 400 € ≤ 250 000 €'],
      [true, 'Aucun retard en cours'],
      [true, 'Pire retard sur 12 mois : 8 jours ≤ 30 jours'],
    ]);
    const v = verdict(decision);
    expect(plat(v.avant + v.montant + v.apres)).toBe('La commande de 38 000 € passe.');
  });

  it('un refus recommandé ne s’annonce pas comme une décision prise', () => {
    const v = verdict(demandeParId('D-1037').decision);
    expect(plat(v.avant + v.montant + v.apres)).toBe('La commande de 12 500 € ne passe pas.');
  });

  it('une fois la décision prise, le verdict dit la décision, pas la recommandation', () => {
    expect((['Acceptée', 'Refusée', "Envoyée à l'analyste"] as const).map(suiteVerdict)).toEqual([' est acceptée.', ' est refusée.', " part dans la file des exceptions."]);
  });

  it('nouveau client : l’historique manquant n’est pas coché comme vérifié', () => {
    expect(verifications(demandeParId('D-1038').decision).map((v) => [v.ok, plat(v.texte)])).toEqual([
      [false, 'Encours après commande : aucune limite fixée'],
      [true, 'Aucun retard en cours'],
      [false, 'Pire retard sur 12 mois : sans historique'],
    ]);
  });

  it('propriété : tout est coché si et seulement si le moteur accepte', () => {
    fc.assert(
      fc.property(unClient, fc.integer({ min: 1, max: 500_000 }), (c, montant) => {
        const d = decider(c, montant);
        expect(verifications(d).every((v) => v.ok)).toBe(d.resultat === 'Acceptée');
      }),
      { numRuns: 3000 },
    );
  });
});

describe('éditeur de règles', () => {
  it('propriété : la règle 2 publiée, écrite en blocs, décide exactement comme le moteur', () => {
    fc.assert(
      fc.property(unClient, fc.integer({ min: 1, max: 500_000 }), (c, montant) => {
        const d = decider(c, montant);
        expect(regleAvecBrouillon(reglePubliee, d)).toBe(d.regle);
      }),
      { numRuns: 3000 },
    );
  });

  it('sans modification, le test redonne la décision des règles pour les cinq demandes', () => {
    const lignes = testerBrouillon(reglePubliee);
    expect(lignes.map((l) => [l.id, plat(l.commande), l.regle, l.resultat, l.change])).toEqual([
      ['valdorre', '38 000 €', 'règle 2', 'Acceptée', false],
      ['trehault', '12 500 €', 'règle 1', 'Refusée', false],
      ['orvelle', '60 000 €', 'règle 3', "Envoyée à l'analyste", false],
      ['brevanne', '24 300 €', 'règle 4', "Envoyée à l'analyste", false],
      ['haut-lauzet', '9 800 €', 'règle 4', "Envoyée à l'analyste", false],
    ]);
    expect(resumeTest(lignes)).toMatch(/^Aucune décision ne change/);
  });

  it('brouillon assoupli à la limite + 10 % : Orvelle passe, le refus de Tréhault tient', () => {
    const lignes = testerBrouillon(modifier(reglePubliee, 0, 'seuil', 'limite_110'));
    expect(lignes.map((l) => l.resultat)).toEqual(['Acceptée', 'Refusée', 'Acceptée', "Envoyée à l'analyste", "Envoyée à l'analyste"]);
    expect(lignes[2].avant).toBe("Avec les règles en place : envoyée à l'analyste, règle 3.");
    expect(resumeTest(lignes)).toBe('1 décision sur 5 change par rapport aux règles en place.');
  });

  it('brouillon sans condition sur la limite : le test montre qu’un client sans limite serait accepté', () => {
    const lignes = testerBrouillon(modifier(reglePubliee, 0, 'mesure', 'retard_en_cours'));
    expect(lignes.filter((l) => l.change).map((l) => [l.id, l.resultat])).toEqual([['orvelle', 'Acceptée'], ['haut-lauzet', 'Acceptée']]);
    expect(resumeTest(lignes)).toBe('2 décisions sur 5 changent par rapport aux règles en place.');
  });

  it('brouillon durci (aucun retard sur 12 mois) : Valdorre part chez l’analyste, règle 4', () => {
    const [valdorre] = testerBrouillon(modifier(reglePubliee, 1, 'condition', 'pire_retard_12_mois'));
    expect([valdorre.resultat, valdorre.regle]).toEqual(["Envoyée à l'analyste", 'règle 4']);
  });

  it('un brouillon accepte un client que la règle 1 refuse : le refus passe avant', () => {
    const permissif = { ...reglePubliee, conditions: [{ mesure: 'retard_en_cours', comparaison: 'depasse', seuil: 'j60' } as const] };
    expect(regleAvecBrouillon(permissif, decider({ ...client('valdorre'), retard_en_cours_jours: 61 }, 1000))).toBe(1);
  });

  it('position du brouillon : en 1, il passe avant le refus de la règle 1 et un brouillon durci ne change rien', () => {
    const permissif = { ...reglePubliee, conditions: [{ mesure: 'retard_en_cours', comparaison: 'depasse', seuil: 'j60' } as const] };
    expect(regleAvecBrouillon(permissif, decider({ ...client('valdorre'), retard_en_cours_jours: 61 }, 1000), 1)).toBe(2);
    const durci = modifier(reglePubliee, 1, 'condition', 'pire_retard_12_mois');
    expect(testerBrouillon(durci, 1)[0].change).toBe(false);
    expect(testerBrouillon(durci, 2)[0].change).toBe(true);
  });

  it('état du brouillon : aucun, non publié, puis validation demandée tant que le brouillon ne bouge pas', () => {
    const brouillon = modifier(reglePubliee, 2, 'seuil', 'j60');
    const demandee = [entreeRegle('Validation demandée', texteRegle(brouillon), 'Test', DATE)];
    expect(etatBrouillon(null, [])).toBe('aucun');
    expect(etatBrouillon(null, demandee)).toBe('aucun');
    expect(etatBrouillon(brouillon, [])).toBe('non_publie');
    expect(etatBrouillon(brouillon, demandee)).toBe('validation_demandee');
    expect(etatBrouillon(modifier(reglePubliee, 0, 'seuil', 'limite_110'), demandee)).toBe('non_publie');
    // Enregistré à nouveau après la demande : c'est un nouveau brouillon à faire valider.
    expect(etatBrouillon(brouillon, [...demandee, entreeRegle('Brouillon enregistré', texteRegle(brouillon), 'Test', DATE)])).toBe('non_publie');
  });

  it('ajouter et retirer une condition ; celles de la règle en place ne se retirent pas', () => {
    const avec = ajouterCondition(reglePubliee);
    expect(avec.conditions).toHaveLength(4);
    expect(retirerCondition(avec, 3)).toEqual(reglePubliee);
    expect(retirerCondition(avec, 0)).toBe(avec);
    expect(ajouterCondition(ajouterCondition(avec)).conditions).toHaveLength(5);
  });

  it('dit ce qui change par rapport à la règle en place, condition par condition', () => {
    const lus = (r: Parameters<typeof changements>[0]) => changements(r).map(plat);
    expect(changements(reglePubliee)).toEqual([]);
    const seuil = modifier(reglePubliee, 2, 'seuil', 'j60');
    expect(lus(seuil)).toEqual(['Le pire retard sur 12 mois : « 30 jours » devient « 60 jours »']);
    expect(lus(modifier(reglePubliee, 0, 'comparaison', 'depasse'))).toEqual(['Encours + commande : « reste inférieur ou égal à » devient « dépasse »']);
    expect(lus(modifier(reglePubliee, 1, 'condition', 'pire_retard_12_mois'))).toEqual(["« aucun retard n'est en cours » devient « aucun retard sur 12 mois »"]);
    // Changer de mesure change aussi le seuil : la condition entière est redonnée.
    expect(lus(modifier(reglePubliee, 0, 'mesure', 'retard_en_cours'))).toEqual([
      '« encours + commande reste inférieur ou égal à la limite » devient « un retard en cours ne dépasse pas 30 jours »',
    ]);
    expect(lus(ajouterCondition(seuil))).toEqual([
      'Le pire retard sur 12 mois : « 30 jours » devient « 60 jours »',
      'Condition ajoutée : un retard en cours ne dépasse pas 30 jours',
    ]);
    // Revenu à la valeur en place : plus rien à signaler.
    expect(changements(modifier(seuil, 2, 'seuil', 'j30'))).toEqual([]);
    const marques = blocsRegle(ajouterCondition(seuil)).flatMap((b) => (b.type === 'bloc' && blocModifie(b) ? [`${b.index}-${b.role}`] : []));
    expect(marques).toEqual(['2-seuil', '3-mesure', '3-comparaison', '3-seuil']);
  });

  it('blocs lus comme sur la maquette', () => {
    const lu = (b: { texte?: string; libelle?: string }[]) => plat(b.map((x) => x.libelle ?? x.texte).join(' '));
    expect(lu(blocsRegle(reglePubliee))).toBe(
      "Si encours + commande reste inférieur ou égal à la limite et si aucun retard n'est en cours et si le pire retard sur 12 mois ne dépasse pas 30 jours",
    );
    expect(lu(blocsLecture(1))).toBe('Si encours + commande dépasse la limite + 10 % ou si un retard en cours dépasse 60 jours');
    expect(lu(blocsLecture(3))).toBe(
      "Si encours + commande dépasse la limite sans dépasser la limite + 10 % et si l'assurance-crédit couvre l'encours après commande et si aucun retard n'est en cours",
    );
    expect(texteRegle(reglePubliee)).toMatch(/^Règle 2 : Si .+, alors Acceptée\.$/);
  });
});

describe('retours du test d’usage du 20/12/2026', () => {
  it('une règle impossible est signalée ; la règle publiée et un seuil cohérent ne le sont pas', () => {
    const avec = (...conditions: (typeof reglePubliee)['conditions']) => ({ ...reglePubliee, conditions });
    expect(contradiction(reglePubliee)).toBeNull();
    expect(
      contradiction(avec({ mesure: 'retard_en_cours', comparaison: 'depasse', seuil: 'j30' }, { mesure: 'retard_en_cours', comparaison: 'nul' })),
    ).toBe("Deux conditions sur « un retard en cours » se contredisent : aucune commande ne peut remplir cette règle. Modifiez l'une d'elles.");
    expect(contradiction(avec({ mesure: 'pire_retard_12_mois', comparaison: 'depasse', seuil: 'j30' }, { mesure: 'pire_retard_12_mois', comparaison: 'au_plus', seuil: 'j30' }))).not.toBeNull();
    expect(contradiction(avec({ mesure: 'total', comparaison: 'depasse', seuil: 'limite_110' }, { mesure: 'total', comparaison: 'au_plus', seuil: 'limite' }))).not.toBeNull();
    expect(contradiction(avec({ mesure: 'total', comparaison: 'depasse', seuil: 'limite' }, { mesure: 'total', comparaison: 'au_plus', seuil: 'limite_110' }))).toBeNull();
    expect(contradiction(avec({ mesure: 'pire_retard_12_mois', comparaison: 'depasse', seuil: 'j30' }, { mesure: 'pire_retard_12_mois', comparaison: 'au_plus', seuil: 'j60' }))).toBeNull();
  });

  it('les décisions des règles 1 et 2 attendent une confirmation tant que personne ne les a prises', () => {
    expect(aConfirmer([]).map((d) => d.client.nom)).toEqual(['Menuiseries Valdorre', 'Négoce Tréhault']);
    const confirmee = entreeDecision(demandeParId('D-1041'), 'Acceptée', '', 'Test', DATE);
    expect(aConfirmer([confirmee]).map((d) => d.client.nom)).toEqual(['Négoce Tréhault']);
  });

  it('dans l’outil, les règles 3 et 4 disent à la personne qui lit qu’elle doit décider, avec le seuil du simulateur', () => {
    const textes = app.pour_qui_decide as Record<string, string>;
    expect(textes['3']).toContain(`la limite + ${seuils.depassement_max_pct} %`);
    expect(app.libelles_regles['1']).toContain(`la limite + ${seuils.depassement_max_pct} %, ou retard en cours de plus de ${seuils.retard_en_cours_refus_jours} jours`);
    for (const n of ['3', '4']) {
      expect(textes[n]).toContain('à décider');
      expect(textes[n]).not.toMatch(/analyste/);
    }
  });
});
