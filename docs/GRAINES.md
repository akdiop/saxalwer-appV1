# Programme Graines (option B)

Programme de points de SaxalWér : l'utilisatrice gagne des graines en apprenant, en explorant et
en participant, puis les échange contre des tickets du tirage au sort mensuel. Le parrainage et
les avantages chez des partenaires (option C) viendront dans un second temps.

Proposition complète (maquettes, options) : page « Programme Graines SaxalWér ».

## Fonctionnement

- Logique pure : `utils/seeds.ts` (testée dans `__tests__/seeds.test.ts`).
- Gains signalés par les écrans avec `earnSeeds(action, clé)` (`utils/seedsEvents.ts`).
- État et message « +N graines » : `context/SeedsContext.tsx`. Le message n'apparaît pas en
  mode discret.
- Écran : `/graines` (accès depuis Profil → Mes graines).
- Stockage : sur le téléphone uniquement, dans le stockage sécurisé (`saxalwer_seeds_v1`),
  effacé par « Effacer mes données ».
- Serveur : seul le nombre de tickets du tirage est transmis (`raffle_entries`), au moment de
  l'échange.

## Barème

| Action | Graines | Limite |
|---|---|---|
| Lire un article jusqu'au bout | 10 | une fois par article, 5 par jour |
| Écouter un article ou une piste audio | 10 | une fois par contenu, 5 par jour |
| Répondre à une nouvelle question de quiz | 3 | une fois par question, 10 par jour |
| Découvrir un mot du glossaire | 2 | une fois par mot, 20 par jour |
| Explorer une rubrique | 5 | une fois par rubrique |
| 7 jours d'affilée | 25 | une fois par semaine |
| Profil complété (prénom, date de naissance) | 50 | une fois |
| Accueil terminé | 20 | une fois |
| Avis sur l'application | 10 | une fois par mois |

Niveaux (selon le total gagné, qui ne baisse pas après un échange) : Graine (0),
Pousse (200), Arbre (600), Baobab (1 500).

Échange : 100 graines = 1 ticket pour le tirage en cours, 20 tickets au plus par tirage.

**Validité** : le solde expire après 3 mois sans gagner de graine. Chaque graine gagnée repousse
l'échéance à 3 mois après ce gain. La date s'affiche sous le solde. Un gain fait après
l'échéance ne fait pas revivre les graines déjà expirées. Le niveau, lui, ne baisse jamais.

**Événements (à venir)** : podcasts, « Santé intime talks », campagnes de sensibilisation.
La mission est affichée « À venir » sur l'écran Mes graines ; elle sera branchée plus tard,
avec un code à usage unique distribué sur place.

## Lots des tirages

Les lots se saisissent dans la table `raffle_draws` (champs `prize_fr`, `prize_wo`) à chaque
tirage. Types retenus :
- kits d'hygiène menstruelle ;
- crédit téléphonique ;
- consultations offertes chez un partenaire.

Production (2026-10-12) : tables du tirage créées (20 tickets au plus par utilisatrice et par
tirage), fonction `run-raffle-draw` déployée (hasard cryptographique, refus avant la clôture).

Pour lancer un tirage :
1. Créer le secret `RAFFLE_ADMIN_KEY` (Supabase → Edge Functions → Secrets) ; sans lui, la
   fonction refuse tout appel.
2. Créer le tirage dans le SQL Editor (exemple dans la migration du tirage), avec le lot.
3. Après la date de clôture, appeler la fonction avec l'en-tête `x-raffle-admin-key`.
   La gagnante voit son code de retrait dans l'application.

Limite connue : les graines étant calculées sur le téléphone, une personne qui modifierait
l'application pourrait s'attribuer des tickets, au plus 20 par tirage. C'est proportionné à des
lots modestes ; un contrôle côté serveur viendra avec l'option C.

## Garde-fous

- Aucune graine pour un consentement (statistiques, recherche, assistante) : un consentement
  récompensé n'est plus libre.
- Aucune graine pour des données de santé : cycle, symptômes, journal, orientation, grossesse.
- Pas de classement entre utilisatrices.
- Mode discret : pas de message de gain.
- Les tests vérifient qu'aucune action ni rubrique récompensée ne touche à ces sujets.

## À relire

Nom wolof du programme : « Jiwu » (validé). Les autres textes wolof de l'écran et les noms des
niveaux (Saxaay, Garab, Guy) sont à faire valider par une locutrice native.
