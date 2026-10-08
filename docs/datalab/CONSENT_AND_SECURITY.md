# Data Lab SaxalWér — Consentement et sécurité (Phase C)

Rien n'est déployé : aucune migration appliquée, aucune fonction serveur publiée, collecte
toujours désactivée (`DATALAB_ENABLED = false`, aucun transport branché).

## 1. Consentements à quatre niveaux

| Niveau | Où | Par défaut | Retrait | Effet d'un refus |
|---|---|---|---|---|
| Utilisation nécessaire | Écran d'accueil (case CGU + confidentialité), inchangé | requis pour entrer | « Effacer mes données » | aucun accès (base nécessaire au service) |
| Assistante IA | Notice à l'ouverture du chatbot ; « Mes choix » | non donné | « Mes choix » → « Retirer mon accord » ; la notice réapparaît | l'assistante ne reçoit rien ; tout le reste fonctionne |
| Statistiques facultatives | « Mes choix » (`/mes-choix`) | **désactivé** | interrupteur ; purge immédiate de la file locale | aucune fonctionnalité perdue |
| Recherche | Parcours d'inclusion d'une étude (phase E) — impossible à accorder depuis l'app | non | « Me retirer de l'étude » | aucune fonctionnalité perdue |

Code : `lib/datalab/index.ts` (`getConsentState`, `setAnalyticsConsent`, `setChatbotConsent`,
`withdrawResearchConsent`, `subscribeConsent`). Chaque changement produit un événement d'audit
`privacy_consent_changed` (flux séparé, ni marketing ni suivi). Écran : `screens/privacy-choices.tsx`,
accessible depuis Profil → Confidentialité.

### Collectes déjà en production

- **Compteur de lectures** (`utils/articleReads.ts`) : ne s'incrémente plus qu'avec le
  consentement statistiques. Conséquence : les compteurs « N lectrices » n'augmenteront plus
  que pour les personnes ayant accepté.
- **Statistiques d'orientation sensible** (`sensitive_orientation_stats`) : envoi **supprimé**.
  Il transmettait le niveau de risque et les dimensions de risque (dont violences), interdits
  par le catalogue ; `orientation_completed` le remplace sans ces données. Les 2 lignes déjà
  présentes en base n'ont pas été touchées (décision de purge à prendre en phase D).

## 2. Stockage sur l'appareil

| Avant | Après |
|---|---|
| Web : données « sécurisées » (journal, cycle, grossesse, questionnaire sensible, conversation, code de verrouillage) en clair dans le navigateur | Chiffrées en AES-GCM 256 avec une clé **non exportable** gardée dans IndexedDB (`utils/webCipher.ts`). Sans chiffrement disponible : conservation en mémoire pour la session, jamais en clair. |
| Mobile : en cas d'erreur du trousseau, écriture en clair dans AsyncStorage | L'écriture échoue ; jamais de repli en clair (`utils/secureStorage.ts`). |
| Profil de santé (pathologies, grossesse, contraception, religion, situation familiale, date de naissance) dans le stockage en clair | Déplacé dans la partie chiffrée ; migration automatique au premier lancement. |
| Questions enregistrées, symptômes déclarés (questions/réponses du triage), historique d'orientation en clair | Stockage sécurisé, migration automatique. « Effacer mes données » les supprime désormais tous, y compris les symptômes déclarés, absents jusqu'ici. |

Limite : le chiffrement web protège contre la lecture directe du stockage (outils du
navigateur, copie du profil), pas contre un script malveillant exécuté dans la page.

## 3. Ingestion serveur (préparée, non déployée)

- **Fonction** `supabase/functions/datalab-ingest` : exige une session Supabase vérifiée auprès
  de l'authentification (la clé publique seule est refusée : 401), quota de 30 lots par
  session et par 10 minutes (429), corps limité à 64 Ko (413).
- **Validation complète de chaque élément** (`lib/datalab/ingest.ts`, copiée dans
  `supabase/functions/_shared/datalab/` par `npm run sync:datalab`, un test vérifie que la
  copie est à jour). Sont rejetés :
  - les événements inconnus, propriétés en trop, texte libre, champs ajoutés à l'enveloppe ;
  - un flux usurpé, un événement agrégé envoyé à l'unité, le flux recherche (fermé) ;
  - une date antidatée (plus de 31 jours), future ou impossible ;
  - un identifiant non UUID, une version ou une langue inattendue ;
  - un compteur de la semaine en cours, une date qui n'est pas un lundi, un compte gonflé
    (mode discret : 1 maximum ; contacts : 100 maximum par semaine), une valeur négative ou
    décimale.
- **Idempotence** : événements dédoublonnés par `event_id`, compteurs par `counter_id`
  (table de reçus). Un renvoi après réponse perdue ne compte jamais deux fois.
- **Aucune identité stockée** : l'identifiant de session sert uniquement au quota ; il n'est
  ni stocké ni journalisé.
- **Migration** `supabase/migrations_pending/20261009090000_datalab_ingestion.sql`, placée
  hors de `migrations/` pour qu'aucun `supabase db push` ne l'applique :
  - schéma `datalab` fermé à anon et authenticated ;
  - écriture uniquement via `public.datalab_ingest` (service_role) ;
  - audit des consentements dans une table séparée ;
  - durcissements issus de l'audit :
    - `increment_article_read` fermé à anon ;
    - `handle_new_user` non exposé ;
    - `search_path` figé sur `set_updated_at`.
- **Conservation** : `public.datalab_purge_expired(durée)` est fournie, mais **les durées
  restent à fixer** (protection des données / CDP) ; aucune tâche planifiée n'est créée.

## 4. Tests

- **Jest** (`npm test`, 96 tests) :
  - consentement refusé par défaut, retrait et persistance ;
  - accord recherche impossible depuis l'app ;
  - compteur de lectures soumis au consentement, suppression de l'envoi d'orientation sensible ;
  - chiffrement web réel (WebCrypto), migration des valeurs en clair, valeur altérée refusée,
    absence de repli en clair sur mobile ;
  - ingestion : authentification, quota, taille, lots falsifiés, non-transmission de
    l'identité ;
  - transport ; synchronisation du code partagé.
- **SQL** (`supabase/tests/datalab_ingestion.test.sql`) : exécuté sur un PostgreSQL 16 local
  jetable avec les rôles Supabase simulés. Il vérifie :
  - l'ingestion et l'idempotence ;
  - la séparation de l'audit, l'absence de colonne identifiante ;
  - les refus pour anon et authenticated, les durcissements, les contraintes.
  
  Les trois failles volontairement introduites (anon autorisé à ingérer, anon autorisé à
  incrémenter, authenticated autorisé à lire) sont toutes détectées.
- **Navigateur** (Chromium) :
  - migration d'un état en clair existant : plus aucun secret en clair, profil relu après
    rechargement ;
  - écran « Mes choix » : interrupteur désactivé par défaut, persistance, retrait ;
  - accord chatbot : stocké chiffré, retrait, notice réaffichée, bibliothèque toujours
    accessible.

## 5. Risques résiduels et décisions ouvertes

1. Le consentement à l'IA (fournisseur tiers, offre gratuite Gemini) reste un point de
   conformité majeur, indépendant du Data Lab.
2. Le code de verrouillage n'est pas haché (un code à 4 chiffres reste devinable hors ligne) ;
   il est désormais chiffré sur web et dans le trousseau sur mobile.
3. Le serveur ne peut pas vérifier le consentement déclaré par l'appareil : il ne voit que
   des événements déjà filtrés côté client. La garantie repose sur le code de l'app et sur
   les tests.
4. L'écart entre la base de production et le dépôt (phase A) doit être résorbé avant
   d'appliquer la migration.
5. P-02 (« part d'opt-in parmi les personnes à qui l'option a été présentée ») : la
   présentation de l'option n'est pas encore mesurable sans consentement. À définir avec
   l'équipe M&E.
