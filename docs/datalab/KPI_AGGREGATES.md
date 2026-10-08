# Data Lab SaxalWér — Agrégats et correspondance KPI (Phase D)

Aucune connexion active à Airtable, aucune automatisation planifiée, aucune migration
appliquée. Ce document décrit le calcul et la synchronisation (codés et testés, non déployés).

## 1. Chaîne de traitement

```
Appareil (événements consentis, sans texte libre)
  → datalab-ingest (session vérifiée, validation, idempotence)        [phase C, non déployé]
  → datalab.usage_events / datalab.weekly_counters (aucune identité)
  → public.datalab_event_counts(début, fin)  : COMPTES par événement × langue, période close
  → lib/datalab/kpis.ts computeSnapshots()    : KPI, petits effectifs, masquage complémentaire
  → brouillons au format « Analytics KPI Aggregates »
  → datalab-airtable-sync (serveur, simulation par défaut) → Airtable    [non déployé]
```

Aucune ligne d'événement individuelle ne sort de la base : la fonction SQL ne renvoie que des
comptes, et le moteur ne reçoit et ne produit que des agrégats (vérifié par les tests).

## 2. Séparation des données

| Catégorie | Où | Utilisée pour les KPI ? |
|---|---|---|
| Données d'utilisation | `datalab.usage_events`, `datalab.weekly_counters` | Oui, seules sources des KPI |
| Données de recherche | Aucune (flux fermé à l'ingestion, phase E) | Non |
| Données de santé applicatives (journal, cycle, symptômes, conversation) | Sur l'appareil uniquement, chiffrées | Jamais |
| Données opérationnelles (audit des consentements, quotas) | `datalab.consent_audit`, `api_rate_limits` | Non : exclues de `datalab_event_counts` |

Le moteur ignore aussi tout compte qui ne relève pas du flux « usage » (audit, recherche,
événements inconnus, comptes négatifs ou décimaux).

## 3. KPI calculés

Fréquence et unité reprises du KPI Registry (lu le 2026-10-08, sans modification).

| KPI | Indicateur | Périodicité | Unité | Numérateur | Dénominateur | Segments | Statut méthode |
|---|---|---|---|---|---|---|---|
| P-01 | Taux de complétion onboarding | Hebdomadaire | % | `onboarding_completed` | `onboarding_started` | Global, Français, Wolof | Conforme (unité : tentatives) |
| P-04 | Taux d'échecs du chatbot | Hebdomadaire | % | `chat_error` | `chat_response_delivered` | Global, Français, Wolof | **Proxy** (par requête, pas par session) |
| P-06 | Taux de parcours d'orientation complétés | Mensuelle | % | `orientation_completed` | `orientation_started` | Global, Français, Wolof | Conforme |
| P-07 | Taux de complétion audio | Mensuelle | % | `audio_completed` | `audio_started` | Global, Français, Wolof | Conforme (audio des articles) |
| IND-09 | Utilisation du chatbot IA | Mensuelle | sessions | `chat_session_started` | — | Global, Français, Wolof | Conforme sur l'unité ; sous-estime (opt-in) |
| IND-11 | Utilisation du wolof | Mensuelle | % | ouvertures d'articles + écoutes en wolof | toutes les ouvertures d'articles + écoutes | Global | **Proxy** (méthode du registre à formaliser) |

Chaque brouillon porte ses limites dans « Notes limitations ».

### KPI liés au catalogue mais non calculés

| KPI | Raison |
|---|---|
| P-02 | Dénominateur (option présentée) non mesurable sans collecte avant consentement. |
| P-10 | Dénominateur (opt-in actifs) exigerait un identifiant persistant, exclu par conception. |
| P-18 | Indicateur déclaratif : un clic n'est ni un contact ni une consultation. |
| P-26 | Indicateur opérationnel (registre d'incidents). |
| IND-10 | Exige un instrument de satisfaction validé. |
| P-11, P-12, IND-01, IND-02 | Recherche (phase E) : aucun score fictif. |

## 4. Confidentialité des petits effectifs

- **Seuil proposé** : k = 10, à valider par l'équipe M&E.
- **Ratio** : la valeur est masquée si le dénominateur est inférieur à k, ou si le numérateur
  ou son complément (dénominateur − numérateur) est compris entre 1 et k − 1. Le complément
  compte aussi : avec 47 sur 50, on déduit 3 personnes.
- **Comptage** : la valeur est masquée si elle est comprise entre 1 et k − 1.
- **Masquage complémentaire** : si une langue est masquée, l'autre l'est aussi, sinon elle se
  déduirait en soustrayant du total global. Si le global est masqué, tout l'est.
- **Recoupement entre périodes** : chaque KPI n'est produit qu'à sa périodicité du registre et
  sur des périodes closes qui ne se chevauchent pas, pour qu'une soustraction entre deux
  périodes publiées ne permette pas d'isoler quelques jours.
- **Masquage** : Numérateur, Dénominateur et Valeur restent vides, la case « Seuil
  confidentialité passé » est décochée et la raison est notée. Le champ de complétude
  d'Airtable affiche alors « Incomplet », et le champ de diffusion « Bloqué ».
- **Ratio impossible** (par exemple plus de complétions que de démarrages sur la période) :
  valeurs masquées et mention « à recalculer » ; jamais publié.
- **Risque résiduel** : plusieurs KPI partagent des événements (IND-11 et P-07 utilisent tous
  deux `audio_started`), donc certains comptes peuvent se déduire d'une combinaison de KPI.
  Ce sont des comptes d'usage de contenus, de faible sensibilité ; à garder en tête si de
  nouveaux KPI sont ajoutés.

## 5. Format produit

Chaque brouillon contient exactement les champs inscriptibles de « Analytics KPI Aggregates ».
Les champs formules et les cases de QA humaine n'en font pas partie.

```json
{
  "Snapshot ID": "P-01_HEBDO_2026-09-28_GLOBAL_dl-v1",
  "KPI lié": "P-01",
  "Événement source": ["onboarding_completed", "onboarding_started"],
  "Début période": "2026-09-28",
  "Fin période": "2026-10-04",
  "Périodicité": "Hebdomadaire",
  "Segment agrégé": "Global",
  "Numérateur": 85,
  "Dénominateur": 120,
  "Valeur observée": 70.83,
  "Unité": "%",
  "Statut QA": "À vérifier",
  "Seuil confidentialité passé": true,
  "Publication autorisée": false,
  "Provenance": "SaxalWér Data Lab — comptes agrégés de datalab.usage_events …",
  "Version méthode": "dl-v1",
  "Date extraction": "2026-10-08",
  "Notes limitations": "Unité : tentatives d'onboarding (pas des personnes). …"
}
```

- **Valeur observée** : `ROUND(100 × N / D, 2)`, conforme à la formule « QA — Concordance ».
  Les tests rejouent les formules « Cohérence » et « Concordance » de la table.
- **Publication autorisée** est toujours `false` et le **Statut QA** toujours « À vérifier » :
  la validation reste humaine. « Responsable QA », « Unicité ID contrôlée » et « Définition
  KPI vérifiée » sont laissés à l'équipe.
- **Snapshot ID** est déterministe (KPI, périodicité, début, segment, version de méthode) : il
  sert de clé d'idempotence. Recalculer une période met à jour le même enregistrement au lieu
  d'en créer un nouveau.
- **Liens** : « KPI lié » et « Événement source » sont exprimés par leurs codes métier
  (`P-01`, `article_opened`). Aucun identifiant Airtable n'existe dans le code de l'application ;
  un test le vérifie.

## 6. Synchronisation vers Airtable (codée, NON déployée, simulation par défaut)

Autorisée le 2026-10-08 (connexion et automatisation : « Oui »). Le code est prêt, mais rien
n'est déployé, planifié ni connecté. La première écriture réelle attend une revue M&E
d'une simulation.

- **Code** : `lib/datalab/airtableSync.ts` (logique pure, testée) et
  `supabase/functions/datalab-airtable-sync/` (branchement serveur).
- **Côté serveur uniquement** : la fonction exige la clé service_role (comparée en temps
  constant). L'application ne peut pas l'appeler.
- **Secrets Supabase** (à créer par la responsable, jamais dans le dépôt) :
  - `AIRTABLE_DATALAB_TOKEN` : jeton personnel limité à la base, avec
    `data.records:read` et `data.records:write` ;
  - `AIRTABLE_DATALAB_BASE_ID`, `AIRTABLE_DATALAB_KPI_TABLE`, `AIRTABLE_DATALAB_EVENT_TABLE`,
    `AIRTABLE_DATALAB_AGGREGATES_TABLE` ;
  - `DATALAB_AIRTABLE_SYNC_MODE` : absent ou différent de `write` signifie simulation. Le corps
    de la requête peut forcer la simulation (`{"mode":"dry_run"}`), jamais l'écriture.
- **Étapes** :
  1. périodes closes (une semaine, un mois) ;
  2. `datalab_event_counts` ;
  3. `computeSnapshots` ;
  4. résolution des liens par « ID » (KPI Registry) et « Event key » (App Event Catalogue) ;
  5. upsert sur « Snapshot ID » par lots de 10, `typecast: false`.
- **Protections** :
  - un agrégat « Validé » ou « Rejeté », ou dont la publication est autorisée, n'est jamais
    écrasé ; il est signalé dans `protectedIds` ;
  - un recalcul remet « À vérifier » ;
  - un code KPI ou une clé d'événement absent d'Airtable bloque l'agrégat concerné
    (`unresolved`), sans lien partiel ;
  - une erreur Airtable (429, 401…) interrompt la synchronisation ;
  - les valeurs insérées dans les formules de filtre sont contrôlées (anti-injection).
- **Simulation** : la réponse contient les brouillons (`preview`), c'est-à-dire des
  agrégats uniquement.
- **Journal** : des nombres seulement (brouillons, masqués, créés, mis à jour, protégés,
  non résolus).
- **Aucune ligne d'événement** n'est envoyée (vérifié par test).

### Activation (chaque étape demande une autorisation distincte)

1. Appliquer les migrations `supabase/migrations_pending/` (aujourd'hui non appliquées).
2. Déployer `datalab-airtable-sync` et créer les secrets, sans `DATALAB_AIRTABLE_SYNC_MODE`.
3. Lancer une simulation, puis la faire revoir par l'équipe M&E.
4. Passer `DATALAB_AIRTABLE_SYNC_MODE=write` pour une exécution manuelle.
5. Planifier seulement ensuite (pg_cron : le lundi pour l'hebdomadaire, le 1er du mois pour le
   mensuel).

Sans données collectées (`DATALAB_ENABLED = false`), une synchronisation ne produirait que
des agrégats vides et masqués.

## 7. Tests

- **Jest** (`__tests__/datalab/kpis.test.ts`) :
  - correspondance avec le registre (fréquence, unité) ;
  - chaque événement source est du flux usage et lié au KPI dans le catalogue ;
  - tout KPI lié non calculé est justifié ;
  - champs exactement conformes à la table ;
  - formules QA d'Airtable rejouées ;
  - publication jamais automatique, Snapshot ID unique et stable ;
  - seuil appliqué au numérateur, au dénominateur et au complément ;
  - masquage complémentaire, ratio impossible masqué ;
  - séparation des flux, périodes closes uniquement.
- **Jest** (`__tests__/datalab/airtableSync.test.ts`) :
  - simulation par défaut, sans aucune écriture ;
  - upsert par lots de 10 sur « Snapshot ID », idempotence ;
  - agrégats validés, rejetés ou publiés jamais écrasés ;
  - liens non résolus bloquants ;
  - aucune donnée d'événement envoyée, journal numérique seulement ;
  - anti-injection ;
  - aucun identifiant Airtable dans le code.
- **SQL** (`supabase/tests/datalab_ingestion.test.sql`, section 5) : `datalab_event_counts`
  renvoie des comptes, exclut l'audit, refuse une période non close et est fermé à anon et
  authenticated. Une faille introduite volontairement (accès authenticated) est détectée.
