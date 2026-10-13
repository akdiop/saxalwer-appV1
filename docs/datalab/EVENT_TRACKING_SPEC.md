# Data Lab SaxalWér — Spécification du suivi des événements (Phase B)

Schéma d'événement : **version 1** (`EVENT_SCHEMA_VERSION`).
Référentiel : Airtable `SaxalWér - Pilot & Research Operations` (appXMF9cGz2rgksQ6), table
**App Event Catalogue** (tblIE0uzCHEnp0QSP) — lue le 2026-10-08, jamais modifiée depuis le code.
Contrat de code : `lib/datalab/events.ts`.

## 1. État livré

| Verrou | Valeur | Effet |
|---|---|---|
| `DATALAB_ENABLED` (`lib/datalab/index.ts`) | `false` | `trackEvent()` ne fait rien : aucun stockage, aucun envoi. |
| Consentement « statistiques » | jamais donné (aucune interface avant la phase C) | Même activé, rien ne serait collecté. |
| Transport | aucun (`transport = null`) | Même activé et consenti, la file resterait sur l'appareil. |

L'activation exige trois décisions distinctes : la validation de la collecte, l'interface de
consentement (phase C) et un point d'ingestion serveur authentifié (phase C/D).

## 2. Principes appliqués à tous les événements

- **Aucun texte libre.** Chaque propriété est une énumération fermée, un booléen ou une version
  au format `vN`. Toute propriété non prévue fait rejeter l'événement entier (`validate.ts`).
- **Aucun identifiant de contenu ni de personne.** Pas d'identifiant d'article, de titre, de
  catégorie, de professionnel, d'établissement, de numéro, de position, de message, de réponse,
  de niveau de risque ni de résultat d'orientation.
- **Enveloppe minimale** ajoutée par le traceur : `event_id` (UUID aléatoire, sert
  à l'idempotence), `event`, `schema_version`, `stream`, `occurred_on` (**jour seulement**),
  `app_version` (format `x.y.z`, sinon `unknown`), `ui_language` (`fr` | `wo`, sinon `fr`).
- **Identifiant technique.** Aucun identifiant persistant d'utilisatrice n'est mis dans
  l'événement. Le dédoublonnage repose sur un `instanceId` aléatoire par occurrence (tentative,
  ouverture, écoute, message), conservé uniquement dans le registre local de dédoublonnage et
  **jamais transmis**. L'identité anonyme Supabase n'est pas utilisée comme identifiant analytique.
- **Flux séparés** : `usage` (opt-in statistiques), `research` (consentement recherche dédié),
  `audit` (gestion opérationnelle des consentements, jamais mélangée au suivi d'usage).
- **Agrégat seulement** pour le mode discret et les clics de contact : seul un compteur
  hebdomadaire (semaine ISO, langue, version) est conservé ; aucune occurrence individuelle.
- **Hors ligne** : file locale bornée (500 occurrences), conservation locale 30 jours, envoi par
  lots de 50 ; un échec réseau garde la file, un rejet partiel garde les éléments non acceptés.
  Les compteurs de la semaine en cours restent locaux jusqu'à sa fin.
- **Retrait du consentement** : `applyConsentWithdrawal()` supprime immédiatement la file et
  les compteurs du flux concerné ; au moment de l'envoi, tout élément dont le consentement n'est
  plus valide est supprimé au lieu d'être envoyé. « Effacer mes données » appelle
  `purgeDataLab()`.
- **Sérialisation** : toutes les écritures passent par une file d'exécution unique
  (aucune perte en cas d'appels simultanés).
- **Cas d'erreur** : `trackEvent()` ne lève jamais d'erreur et ne bloque jamais l'interface ;
  un stockage corrompu est réinitialisé ; un événement invalide est ignoré (`invalid`).

## 3. Catalogue

| Événement | Déclencheur réel (code) | Propriétés | Consentement | Dédoublonnage | KPI | Cadre logique |
|---|---|---|---|---|---|---|
| `onboarding_started` | Ouverture de l'écran d'âge, `app/onboarding/age.tsx` | — | Opt-in analytics | 1 par tentative (identifiant de tentative temporaire, local, non transmis) | P-01 | R2 |
| `onboarding_completed` | `completeOnboarding()` dans `context/appcontext.tsx`, seulement si une tentative est ouverte | — | Opt-in analytics | 1 par tentative ; refaire l'orientation plus tard ne compte pas | P-01 | R2 |
| `article_opened` | Affichage d'un article, `app/[id].tsx` | — | Opt-in analytics | 1 par ouverture | IND-11 | R1/R2 |
| `article_read_completed` | Règle `end_reached_20s_v1` : bas de l'article atteint (90 % de la hauteur) après ≥ 20 s d'ouverture | `completion_rule` | Opt-in analytics | 1 par ouverture | IND-11 | R1/OS1 |
| `audio_started` | Lecture audio d'un article lancée, `app/[id].tsx` | `duration_band` (estimée) | Opt-in analytics | 1 par écoute | P-07, IND-11 | R1/R2 |
| `audio_completed` | Fin naturelle de la lecture (`onDone`, règle `played_to_end_v1`) ; un arrêt manuel ne compte pas | `duration_band`, `completion_rule` | Opt-in analytics | 1 par écoute | P-07 | R1/R2 |
| `chat_session_started` | Visite de l'écran chatbot avec accord chatbot donné, `app/chat.tsx` | `chatbot_version`, `remote_available` | Chatbot + opt-in analytics | 1 par visite | IND-09 | R2 |
| `chat_response_delivered` | Réponse finale affichée | `success_code`, `latency_band`, `engine`, `chatbot_version` | Chatbot + opt-in analytics | 1 par réponse | IND-09, P-04 | R2 |
| `chat_error` | Échec de l'appel à l'assistante générative (réseau, quota, serveur, réponse invalide) avant repli local | `error_code`, `chatbot_version` | Chatbot + opt-in analytics | 1 par échec | P-04 | R2 |
| `orientation_started` | Ouverture de `screens/orientation.tsx` ou `screens/orientation-sensible.tsx` (non distingués) | — | Opt-in analytics | 1 par parcours ouvert | P-06 | OS2/R2 |
| `orientation_completed` | Fin du questionnaire (les deux parcours) | `completed` | Opt-in analytics | 1 par parcours | P-06 | OS2/R2 |
| `provider_contact_clicked` | Bouton d'appel d'un professionnel (`screens/providers-module.tsx`, après confirmation) ou d'un centre (`screens/map.tsx`) | — (agrégat) | Opt-in analytics | Anti-rebond 5 s | P-18 | OS2 |
| `assessment_started` | **Non instrumenté** : aucun instrument de recherche validé dans l'app (phase E) | `instrument_type`, `instrument_version`, `period` | Consentement recherche dédié | 1 par passation | P-11, P-12 | R3 |
| `assessment_completed` | **Non instrumenté** (phase E) | `status`, `instrument_version` | Consentement recherche dédié | 1 par passation | P-11, P-12, IND-01, IND-02 | OS1/OS2 |
| `feedback_submitted` | Envoi du formulaire `screens/feedback.tsx`, après la tentative d'envoi | `feedback_type`, `transmission_status` | Opt-in analytics | 1 par envoi | IND-10 | R3 |
| `privacy_consent_changed` | `setConsent()` (conditions d'utilisation) et accord chatbot (`app/chat.tsx`) | `scope`, `granted`, `notice_version` | Gestion opérationnelle (flux `audit`) | Anti-rebond 2 s sur un choix identique | P-02, P-26 | A5.1 |
| `app_mode_discret_enabled` | Activation manuelle (`toggleDiscreteMode`) ou automatique (préférences de confidentialité) | — (agrégat) | Opt-in analytics | Au plus 1 par installation et par semaine | P-10 | R2 |

### Valeurs autorisées

- `duration_band` : `lt_1min`, `1_3min`, `3_10min`, `gt_10min` (durée d'écoute estimée à partir
  du nombre de mots, jamais le texte).
- `latency_band` : `lt_2s`, `2_5s`, `5_10s`, `10_30s`, `gt_30s` (entre l'envoi du message et
  l'affichage de la réponse, délai d'affichage simulé compris).
- `success_code` : `ok_generative`, `ok_local`. `engine` : `generative`, `rules`. Les
  réponses de crise déterministes sont comptées comme `ok_local` sans être distinguées.
- `error_code` : `network`, `rate_limited`, `server`, `invalid_response`, `unknown`.
- `feedback_type` : `suggestion`, `bug`, `appreciation`, `request`, `temoignage`.
  `transmission_status` : `sent`, `failed`.
- `scope` : `app_terms`, `chatbot`, `analytics`, `research`. `notice_version` : `v1`.
- `completion_rule` : `end_reached_20s_v1` (article), `played_to_end_v1` (audio).

### Exclus volontairement

- Appels d'urgence (SAMU, police, pompiers : `screens/emergency.tsx`, bouton SAMU de la carte) et
  lignes de soutien (`screens/soutien.tsx`) : jamais mesurés.
- Écoute audio hors articles (chatbot, accueil, FAQ...) : hors périmètre de cette version.

## 4. Interprétation (rappel du catalogue)

- `article_opened` est une ouverture, pas une preuve de lecture ; `article_read_completed`
  n'établit ni compréhension ni effet causal.
- `chat_response_delivered` mesure une réponse servie, pas une réponse cliniquement correcte.
- `provider_contact_clicked` est un clic d'interface : ni contact confirmé, ni consultation. Ne
  pas l'imputer à IND-07.
- `orientation_completed` ne prouve pas un recours effectif aux soins.
- Les statistiques ne sont publiables qu'après contrôle des petits effectifs (phase D).

## 5. Points à valider

1. **Mode discret** : l'activation automatique (préférences de confidentialité choisies à
   l'onboarding) est comptée comme une activation. À confirmer pour P-10.
2. **Lecture terminée** : un article assez court pour tenir à l'écran sans défilement ne
   déclenche pas `article_read_completed`.
3. **Durée audio** : la tranche est estimée (≈ 150 mots/min ajustés à la vitesse de lecture).
4. **Collectes antérieures** : traitées en phase C (compteur de lectures soumis au consentement
   statistiques, envoi des statistiques d'orientation sensible supprimé). Voir
   `docs/datalab/CONSENT_AND_SECURITY.md`.

## 6. Tests

`npm test` — `__tests__/datalab/` (40 tests en phase B ; 96 au total avec la phase C) : catalogue et absence de texte libre, interrupteur
global, consentement refusé et retiré, audit séparé, non-transmission de données sensibles,
dédoublonnage (instance, période, anti-rebond, appels simultanés), hors ligne, lots, rejet
partiel, conservation locale, taille de file, stockage corrompu, purge, et cohérence du code
instrumenté (événements du catalogue uniquement, urgences et soutien exclus, collecte inactive).
