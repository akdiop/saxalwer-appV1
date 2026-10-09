# Durcissement après audit (points 2 à 6)

Branche `claude/audit-hardening`. Tout est fait dans le code ; **aucune action n'a été faite en
production**. Chaque étape de production ci-dessous demande une autorisation distincte.

## 2. Sentry : filtrage avant envoi

- `lib/sentryScrub.ts` (logique pure, testée) et `lib/sentry.ts` (branchement).
- **Retiré** avant chaque envoi :
  - traces de console, de touches et de boutons ;
  - requête HTTP, utilisatrice et nom du serveur ;
  - variables locales et lignes de code source des piles d'appels ;
  - champs `extra` (sauf la pile de composants) ;
  - contextes non techniques ;
  - nom de l'appareil (souvent « iPhone de … »).
- **Masqué** dans les messages : e-mails, numéros de téléphone, identifiants (UUID) et jetons.
- **Adresses** : sans requête ni ancre, et les identifiants numériques sont remplacés.
- **Désactivé** : capture d'écran et arbre des composants.
- **Effet** : les rapports contiennent le type d'erreur, la pile d'appels, la plateforme et la
  version, ce qui suffit à corriger un plantage. Le contexte de débogage est volontairement
  réduit.

## 3. `notify-new-entry`

**Constat (production, version 35)** : `verify_jwt` est désactivé et aucun contrôle n'est fait.
N'importe qui pouvait faire envoyer un e-mail depuis `contact@saxalwer.com` à l'adresse placée
dans la requête. Le risque : abus d'envoi, réputation du domaine abîmée, boîte de contact
inondée. Le code n'était pas dans le dépôt.

**Nouvelle version** (`supabase/functions/notify-new-entry/`) :

- **Appelant autorisé** : appel accepté seulement avec la clé service_role, que les 4
  déclencheurs de la base envoient déjà (vérifié : rôle `service_role`). Un secret dédié
  `NOTIFY_WEBHOOK_SECRET` (en-tête `x-saxalwer-webhook-secret`) est possible en option.
  Comparaison en temps constant.
- **Forme de l'appel** : seul un webhook `INSERT` sur `public` et sur une table connue est
  accepté (contact, newsletter, participation, partenariat, annuaire). L'ancienne branche qui
  renvoyait par e-mail un contenu arbitraire est supprimée.
- **Accusés de réception** :
  - une seule adresse valide (pas de liste, pas de saut de ligne) ;
  - au plus 3 par destinataire et par jour ; l'adresse est stockée sous forme d'empreinte
    dans `api_rate_limits`.
- **Plafond** : 300 notifications internes par jour.
- **Erreurs** : le détail des erreurs de Resend n'est plus renvoyé à l'appelant.
- **Contenu** : les textes des e-mails sont inchangés.

**Déploiement (à autoriser)** :
1. `supabase functions deploy notify-new-entry`, avec `verify_jwt` activé (par défaut).
2. Vérifier en soumettant un formulaire de test du site : l'e-mail interne et l'accusé de
   réception doivent arriver.
3. **Retour arrière** : redéployer la version précédente depuis le tableau de bord. Une réponse
   401 dans les journaux voudrait dire que la clé des déclencheurs n'est pas celle de la
   fonction ; il faudrait alors poser `NOTIFY_WEBHOOK_SECRET` et l'ajouter aux déclencheurs.

Les déclencheurs n'ont pas à être modifiés.

## 4. Écart entre la production et le dépôt

**Méthode** : toutes les migrations du dépôt sont appliquées sur une base locale vierge, puis
on compare une empreinte de chaque objet du schéma `public` avec la production
(`supabase/tests/schema_fingerprint.sql`, en lecture seule).

**Résultat (2026-10-09)** :

| Élément | Constat |
|---|---|
| Colonnes, contraintes, politiques d'accès, activation de la sécurité par ligne (RLS), fonctions, déclencheurs | **identiques** pour les 30 tables |
| Droits des rôles anon et authenticated | identiques (droits par défaut de Supabase, absents de la base locale de test) |
| Index `community_messages_room_created_idx` | dans le dépôt, absent en production. Redondant avec `community_messages_room_id_created_at_idx`, sans conséquence |
| Tables `raffle_draws`, `raffle_entries`, `raffle_winners` | **absentes en production**, alors que l'écran `/tirage` de l'application les utilise |
| Historique des migrations | la production n'enregistre pas les versions du dépôt (tables principales, communauté, site vitrine, tirage, audio) ; elle a les siennes, avec d'autres numéros |
| Fonctions orphelines | `make-server-1aeea177` et `make-server-3eafc923` sont actives, leurs tables kv n'existent plus et leur code n'est pas dans le dépôt |

**Conséquence** : un `supabase db push` tenterait de rejouer des migrations déjà présentes en
production. Il ne faut pas le lancer avant d'avoir réaligné l'historique.

**Réalignement (à autoriser, aucune modification du schéma)** :

```
# marquer comme appliquées les versions du dépôt dont l'effet existe déjà
supabase migration repair --status applied 202606210001 20260707120000 20260708090000 \
  20260708120000 20260709100000 20260709110000 20260709120000 20260709130000 20260916090000 \
  20261009090000 20261009100000
# marquer comme retirées les versions qui n'existent qu'en production (effet déjà couvert)
supabase migration repair --status reverted 20260311110251 20260322144747 20260708102858 \
  20260708110556 20260709085331 20260709145602 20260709160009 20260710085620 \
  20261008155359 20261008155408
```

Les migrations Data Lab sont maintenant appliquées en production. Il faudra donc les déplacer
de `migrations_pending/` vers `migrations/` au moment du réalignement.

**Décisions à prendre** :
- **Tirage au sort** : appliquer `20260817090000_create_raffle_tables.sql` (et déployer
  `run-raffle-draw`), ou masquer l'écran `/tirage` d'ici là.
- **Fonctions `make-server-*`** : les supprimer, ce qui semble sans risque puisqu'aucun code de
  l'application ne les appelle.

## 5. Code de verrouillage

`utils/lockCode.ts` (testé) est branché dans `context/appcontext.tsx`, `AppLockGate` et
`QuickHideOverlay`.

- **Stockage** : une empreinte `h1$itérations$sel$empreinte` (SHA-256 répété 2 000 fois, sel
  aléatoire de 16 octets) remplace le code. Un ancien code en clair est converti au premier
  lancement.
- **Point de vérification unique** : déverrouillage, levée du masquage rapide et désactivation
  passent tous par la même vérification.
- **Limitation des essais** :
  - 5 essais libres, puis 30 s, 1 min, 2 min… jusqu'à 15 min ;
  - l'état est conservé dans le stockage sécurisé, donc redémarrer l'application ne le remet
    pas à zéro ;
  - l'écran de verrouillage affiche le compte à rebours.
- **Effacement** : « Effacer mes données » supprime aussi l'état des essais.
- **Limite** : un code à 4 chiffres reste devinable par quelqu'un qui a déjà extrait les
  fichiers du téléphone. Le trousseau sécurisé et la limitation des essais restent la vraie
  protection.
- **À faire relire** : le texte wolof du compte à rebours.

## 6. Sessions anonymes et coûts

`supabase/functions/_shared/limits.ts` (testé) superpose trois quotas :

| Fonction | Par session | Par IP | Global |
|---|---|---|---|
| chat-assistant | 20 / 10 min | 100 / 10 min | 3 000 / jour |
| transcribe-audio | 15 / 10 min | 60 / 10 min | 1 000 / jour |
| datalab-ingest | 30 / 10 min | 300 / 10 min | 50 000 / jour |

- Les clés par session existantes sont conservées.
- Le quota par IP est large, car plusieurs utilisatrices peuvent partager une même connexion.
- Le plafond global borne le coût, même avec de nombreuses sessions anonymes.
- **Limite** : l'adresse IP vient de `x-forwarded-for`, sans garantie qu'un client ne puisse pas
  la falsifier ; c'est le plafond global qui fait office de garde-fou.

**Réglage à faire dans le tableau de bord** (Authentication → Rate Limits) : abaisser
« Anonymous users » à environ 10 par heure et par IP (la valeur par défaut est plus haute).

**Déploiement (à autoriser)** : `chat-assistant` et `transcribe-audio`. `datalab-ingest` n'est
pas déployée.

## Tests

- **Jest** :
  - `__tests__/security/sentryScrub.test.ts`
  - `__tests__/security/notifyNewEntry.test.ts`
  - `__tests__/security/lockCode.test.ts` (SHA-256 vérifié contre Node)
  - `__tests__/security/limits.test.ts`
- **Schéma** : migrations appliquées sur une base locale vierge, puis empreintes comparées à
  la production.

## 7. Conseiller de sécurité Supabase (90 avertissements, 2026-10-09)

Migration préparée et non appliquée : `supabase/migrations_pending/20261009120000_security_advisor_fixes.sql`.
Testée sur une base locale (`supabase/tests/security_advisor_fixes.test.sql`) ; le test échoue
bien sur le schéma actuel de production et passe avec la migration.

| Avertissement | Nombre | Traitement |
|---|---|---|
| RLS Policy Always True : `health_professionals` | 1 | **Faille corrigée.** Une inscription publique pouvait arriver déjà « approuvée » avec consentement d'annuaire, donc publiée sans vérification. Toute inscription arrive maintenant « en attente ». L'annuaire de production est vide : la faille n'a pas été exploitée |
| RLS Policy Always True : formulaires du site (contact, newsletter, participation, partenariat) | 4 | Champs requis, longueurs bornées, e-mail valide. Les formulaires restent ouverts aux visiteurs |
| RLS Policy Always True : `sensitive_orientation_stats` | 1 | Politique d'insertion retirée : l'application n'envoie plus ces statistiques |
| Public Bucket Allows Listing : `audio-content` | 1 | Politique de lecture retirée. Les URL publiques des audios fonctionnent sans elle ; seul le listage de tous les fichiers disparaît |
| Public / Signed-In Users Can See Object in GraphQL Schema | 60 | Extension `pg_graphql` retirée : l'application et le site utilisent uniquement l'API REST. Réversible avec `create extension pg_graphql;` |
| Anonymous Access Policies | ~19 | **Voulu.** L'application fonctionne avec des sessions anonymes ; chaque politique se limite aux lignes de leur propriétaire |
| SECURITY DEFINER exécutable : `increment_article_read` | 1 | **Voulu.** Appelée par l'application (session anonyme), uniquement si les statistiques sont acceptées |
| Leaked Password Protection | 1 | Réglage du tableau de bord (Authentication → Passwords). Sans effet aujourd'hui, car l'application n'utilise pas de mots de passe ; option réservée aux offres payantes |
| Info : RLS sans politique (`datalab.*`, `api_rate_limits`) | 5 | **Voulu.** Tables réservées au serveur (service_role) |

**À vérifier avant d'appliquer** : le formulaire d'adhésion du site doit envoyer un nom et un
e-mail, et ne doit pas fixer `status` lui-même.
