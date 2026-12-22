# Relectures à faire avant d'ouvrir l'application à de vraies utilisatrices

Ce document liste ce qui doit être relu par une personne compétente. Il ne remplace pas la relecture : il la prépare.
Pour chaque ligne, la relectrice remplit la colonne « Décision » : « OK », ou la correction proposée.

## 1. Wolof, par une locutrice native

Les textes ci-dessous ont été écrits ou corrigés sans relecture native. Le fichier et la ligne permettent de retrouver le texte exact.

| # | Où (fichier:ligne) | Contexte | Décision |
|---|---|---|---|
| W1 | `app/chat.tsx` (constantes `LOCAL_ONLY_PLACEHOLDER`, `VIOLENCE_SUPPORT_LINE`) | Assistant : échange de crise non transmis ; ligne de soutien en cas de violence | |
| W2 | `app/chat.tsx` (bloc « Prioritaire ») | Assistant : message de consultation rapide | |
| W3 | `data/articles.ts` (fiche contraception, liste « traitement post-exposition ») | Délai du traitement d'urgence après un rapport à risque : « au plus tard 72 h » | |
| W4 | `data/articles.ts` (fiche 217, implant) | Implanon 3 ans et Jadelle 5 ans | |
| W5 | `data/articles.ts` (fiche pilule, « En cas d'oubli ») | Conduite à tenir en cas d'oubli de pilule | |
| W6 | `data/parcours.ts` (méthodes de longue durée) | Durées de l'implant et du stérilet | |
| W7 | `data/dayLogOptions.ts` (test de grossesse positif) | Signes d'alerte d'une grossesse extra-utérine | |
| W8 | `data/scenarios.ts` (scénario 3, rumeur) | « Xeeb & jëw », « xibaar bu dul dëgg » | |
| W9 | `data/legalContent.ts` (CGU et confidentialité) | Âge minimum 15 ans, description de la communauté | |
| W10 | `data/community.ts` (salons 15-17 ans) | Noms et descriptions des salons ados | |
| W11 | `app/communaute/index.tsx`, `app/communaute/[roomId].tsx`, `app/communaute/moderation.tsx` | « En attente de validation », Signaler, modération, choix de la tranche d'âge | |
| W12 | `components/AppLockGate.tsx`, `context/appcontext.tsx` | Écran de verrou illisible, « Réessayer », avertissement de données illisibles | |
| W13 | `screens/tracker.tsx`, `screens/home-main.tsx`, `components/MonEspace.tsx` | Libellés d'accessibilité (lecteur d'écran) | |
| W14 | `app/communaute/index.tsx` (`lockedTitle`, `lockedDesc`), `app/communaute/moderation.tsx` (`reasonGrooming`) | Compte fermé aux salons après s'être déclaré adulte ; alerte « signal à vérifier » pour les modératrices | |
| W15 | `app/communaute/index.tsx` (`ageGateDesc`, version wolof) | Le texte français dit maintenant qu'une réponse « 15-17 » passe aux salons adultes trois ans plus tard ; la version wolof dit encore « jamais » : à mettre à jour | |

Pour retrouver tous les textes signalés : `grep -rn "à valider" app components screens data constants utils hooks context`.

## 2. Contenu médical, par une sage-femme ou un·e médecin

| # | Sujet | Ce qui a changé | Décision |
|---|---|---|---|
| M1 | Traitement post-exposition au VIH | « au plus tard 48 h » devient « le plus tôt possible, au plus tard 72 h » (OMS) | |
| M2 | Implant | 3 à 5 ans selon le modèle (Implanon 3 ans, Jadelle 5 ans) | |
| M3 | Stérilet | Hormonal 3 à 8 ans selon le modèle ; cuivre jusqu'à 10 ans (parfois 12) | |
| M4 | Oubli de pilule | Micropilule au désogestrel (12 h) ; oubli dans les 7 derniers comprimés : enchaîner la plaquette suivante ; quand envisager la contraception d'urgence | |
| M5 | Test de grossesse positif | Ajout des signes d'alerte : saignement, douleur d'un côté, douleur à l'épaule, malaise → urgences ou 1515 | |
| M6 | Triage contraception | Douleur thoracique, essoufflement ou jambe gonflée sous contraception → « urgence » | |
| M7 | Triage idées noires | Jamais classées « prévention » : passage au flux de crise | |
| M8 | Urgences obstétricales détectées par l'assistant | Enceinte et saigne, serviette remplie par heure, convulsions, perte des eaux, bébé qui ne bouge plus, vision trouble ou maux de tête violents pendant la grossesse | |
| M9 | Déclencheurs 8, 15, 18, 26 (`data/pathologyTriggers.ts`) | Non modifiés : leur note dit « urgence », leur niveau dit « prioritaire ». Proposition : passer à « urgence » | |

## 3. Juridique

| # | Sujet | Décision |
|---|---|---|
| J1 | Âge minimum de 15 ans dans les CGU et la politique de confidentialité ; la même modification est à faire sur le site public (dépôt `saxalwer-site-vercel`) | |
| J2 | Modération avant publication : information des utilisatrices, durée de conservation des messages refusés et des signalements | |
| J3 | Recrutement de testeuses de 13 à 17 ans (listes Airtable et Brevo) : incohérent avec l'âge minimum de 15 ans | |

## 4. Protection de l'enfance, par une professionnelle (par exemple Centre Ginddi / Allô 116)

| # | Sujet | Décision |
|---|---|---|
| P1 | `docs/moderation/fiche-reperage-mineures.md` : signes d'alerte, conduite à tenir, numéros utiles | |
| P2 | Liste des signaux repérés automatiquement (`supabase/functions/_shared/groomingFilter.ts`) : à compléter, notamment en wolof avec une locutrice | |
| P3 | Compte déclaré adulte puis 15-17 ans : fermé à tous les salons, seule issue « Effacer toutes mes données ». À confirmer | |
| P4 | Passage 15-17 → adulte : autorisé trois ans après la déclaration « 15-17 » (`supabase/migrations/20261222120000_community_teen_to_adult.sql`). Plus prudent qu'une date de naissance non vérifiable, mais une jeune de 17 ans attend jusqu'à 20 ans. À confirmer | |
| P5 | Candidatures testeuses « 13-17 ans » (Airtable) : plus envoyées à Brevo tant que l'âge (15 ans minimum) n'est pas vérifié par l'équipe | |
