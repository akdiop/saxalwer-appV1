# SaxalWér — Application officielle

**Ton corps, ton rythme, ta paix.**

SaxalWér est une application de santé numérique féminine, pensée depuis le Sénégal, pour améliorer l’accès à l’information et à l’orientation en santé sexuelle et reproductive dans un cadre confidentiel, culturellement sensible et non diagnostique.

Le nom **SaxalWér** vient du wolof : **Saxal** renvoie à l’idée d’éclairer, faire comprendre et rendre durable ; **Wér** signifie santé. L’usage commercial retenu est **SaxalWér**, avec accent.

## Positionnement

SaxalWér n’est pas seulement une application de santé sexuelle et reproductive. C’est une plateforme d’information, d’orientation, d’autonomie féminine et de production de connaissances anonymisées utiles à la recherche et aux politiques publiques.

Le périmètre actuel est le **Sénégal**. Les langues prioritaires sont le **français** et le **wolof**.

## Cadre médical

SaxalWér fournit des informations éducatives et une orientation générale. L’application :

- ne pose aucun diagnostic médical ;
- ne prescrit aucun traitement ;
- ne remplace pas une consultation avec une professionnelle de santé ;
- ne donne pas d’avis médical personnalisé ;
- encourage la consultation en cas de doute ou de symptôme inquiétant.

En cas d’urgence au Sénégal (écran Urgence de l’application) :

- **SAMU National : 1515** ;
- **Sapeurs-pompiers : 18** ;
- **Police secours : 17** ;
- **Gendarmerie : 123** (gratuit) ou 800 00 20 20 ;
- **Allô 116** : écoute et orientation des victimes de violences, enfant en danger ;
- **COUS** (alerte sanitaire, 24 h/24) : 76 541 92 92.

Les numéros non confirmés par une source officielle ne sont pas repris (voir le commentaire de `screens/emergency.tsx`).

## Fonctionnalités

### S’informer
- Bibliothèque santé (articles en français et en wolof, lecture audio, lecture du jour mise en avant), glossaire, fiches synthétiques.
- **Mes parcours** (`/mes-parcours`) : modules par étape de vie, chacun avec un encadré « Quand consulter » — Mes premières règles (15-17 ans), Règles douloureuses (endométriose, SMOP), Ma contraception, Mon projet bébé, Ma grossesse, Mon post-partum, Mon parcours ménopause. Le parcours adapté à l’âge et à la situation est proposé sur l’accueil.
- Assistant conversationnel (Gemini via Supabase, avec modèles de secours), mode appel mains libres, détection prioritaire des situations de crise et des violences ; salutations et remerciements traités sur le téléphone.
- Jeux d’apprentissage : Mythe ou réalité (30 cartes, débloquées par tours de 10 puis 5), Devine le mot, scénarios, réflexes symptômes.
- « Suis-je seule ? » : expériences souvent tues, sans statistiques non sourcées.
- Mon apprentissage : articles lus, fiches, quiz et mots appris.

### S’orienter et se soigner 
- Orientation santé non diagnostique et orientation sensible (tabous, normes sociales, contraintes d’accès aux soins).
- Mon prochain pas, niveau d’attention, historique d’orientation.
- Préparer ma consultation et mes questions (fiche PDF partageable).
- Ma consultation : « Je ne suis pas prête », « Pourquoi je n’ai pas consulté » (barrières aux soins et pistes concrètes), « Après ma consultation » (notes).
- Carte des structures de santé et annuaire de professionnelles et professionnels de santé (identité vérifiée signalée).
- Écran urgence, soutien et écoute, mise en lien avec les Bajenu Gox.

### Suivre et prendre soin de soi
- Suivi du cycle, de la grossesse et de la contraception ; calendrier santé ; conseils pour se sentir mieux selon les symptômes notés (rassurer, aider, quand consulter).
- Journal intime, protégeable par le code de l’application.
- Notes vocales gardées sur le téléphone (journal et notes de consultation), pour celles qui préfèrent parler ou ne savent pas écrire.
- Objectifs santé avec rappels neutres, réseau de confiance (jusqu’à trois proches).
- Programme Graines (récompenses non monétaires, tirage mensuel) et Mes réussites.

### Accueil et réglages
- Onboarding court (âge et besoins) ; le reste se complète plus tard depuis l’accueil.
- Accueil : accès rapides choisis par l’utilisatrice (vides par défaut), suggestions (code d’ouverture, profil), parcours recommandé, bascule FR / WO.
- **Paramètres** (`/parametres`, roue dentée du menu) : code d’ouverture, mode discret, choix de confidentialité, langue, mode simplifié, mode écoute, raccourcis, notifications, sauvegarde et effacement, aide et mentions légales.
- **Mode simplifié** : accueil dédié avec un bouton micro (assistant en mode appel, après accord), 6 grandes tuiles (Mon cycle ou Ma grossesse, Poser une question, Écouter, Centre de santé, Préparer ma consultation, Mon parcours) et un bouton Urgence.
- Interface entièrement en français et en wolof (textes, notifications, libellés d’accessibilité).

### Confidentialité au quotidien
- Mode discret, masquage rapide (bouton œil), verrouillage par code à l’ouverture.
- Notifications neutres par défaut sur l’écran verrouillé.

## Confidentialité et données

SaxalWér applique une logique de minimisation des données.

- **Sur le téléphone** : les données de santé et de situation (journal, cycle, grossesse, profil, orientation, notes de consultation, objectifs, réseau de confiance) sont enregistrées **chiffrées** (`utils/secureStorage.ts`). Les notes vocales restent dans le dossier privé de l’application et ne sont jamais envoyées, sauf transcription demandée explicitement.
- **Consentement** : l’accord d’accueil (conditions et données de santé) et l’accord « recommandations de santé publique » sont versionnés et redemandés quand leur notice change ; les autres choix (assistante IA, statistiques anonymes, recherche) se gèrent dans « Mes choix de confidentialité ».
- **Mesure d’audience de la version web** : Vercel Web Analytics et Speed Insights, seulement si les statistiques anonymes sont acceptées, sans cookie, avec la rubrique visitée uniquement (jamais l’article lu).
- **Assistante IA** : sont transmis le message et les derniers échanges de la conversation (jusqu’à 12, nettoyés des coordonnées), l’étape de vie et quelques réglages ; le profil de santé et le questionnaire sensible restent sur le téléphone.
- **Effacer mes données** : supprime toutes les données locales et les rappels programmés, et demande la suppression du compte anonyme côté serveur. Sans connexion, seules les données locales sont effacées ; les données restées sur le serveur sont purgées après 12 mois d’inactivité.
- **Sauvegarde** : export volontaire, non chiffré, après confirmation. Les barrières aux soins et le questionnaire sensible n’y figurent jamais.

Les données personnelles ne doivent jamais être vendues, louées ou cédées à des annonceurs ou partenaires commerciaux.

## Démarche scientifique

SaxalWér vise à devenir un **laboratoire de données agrégées** au service de la santé des femmes : rendre visibles, chiffres à l’appui, les besoins et les freins à l’accès aux soins, pour la recherche et des recommandations aux décideurs (policy briefs) en santé sexuelle et reproductive.

- Seuls des totaux anonymes sont analysés, jamais des données individuelles.
- Tout repose sur l’accord explicite des utilisatrices, désactivé par défaut et révocable.
- Toute étude auprès des utilisatrices passe d’abord par une validation éthique.

La collecte du Data Lab est actuellement **désactivée** (`DATALAB_ENABLED = false` dans `lib/datalab/index.ts`). Avant toute exploitation pour des recommandations de politiques publiques, la politique de confidentialité et la déclaration à la CDP doivent couvrir cette finalité. Voir `docs/datalab/`.

## Stack technique

- **Application** : Expo SDK 55, React Native 0.83, React 19, TypeScript, Expo Router.
- **Backend** : Supabase (Postgres avec RLS, Edge Functions Deno, session anonyme).
- **Web** : export Expo hébergé sur Vercel, installable sur l’écran d’accueil (PWA : `public/manifest.webmanifest`, icônes, aperçu de partage `og-image.png`).
- **IA** : Gemini via son API compatible OpenAI (Edge Function `chat-assistant`), transcription vocale par Whisper (`transcribe-audio`).
- **Suivi d’erreurs** : Sentry (données sensibles filtrées avant envoi).

## Installation

```bash
npm install
cp .env.example .env   # puis renseigner les variables EXPO_PUBLIC_*
```

Variables publiques utilisées : `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (ou `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), `EXPO_PUBLIC_SUPABASE_PROJECT_ID`, `EXPO_PUBLIC_SENTRY_DSN`. Aucune clé secrète ne doit figurer dans l’application ni dans le dépôt.

Secrets des Edge Functions (Supabase › Edge Functions › Secrets) : `GEMINI_API_KEY` (ou `AI_API_KEY`), `AI_MODEL` (conseillé : `gemini-flash-lite-latest`), `AI_FALLBACK_MODEL` (facultatif, une liste séparée par des virgules ; `gemini-flash-lite-latest` puis `gemini-3.1-flash-lite` sont toujours essayés en dernier), `OPENAI_API_KEY` (transcription). Une erreur 404, 429 ou 5xx fait passer au modèle suivant ; des quotas par session, par adresse IP et un plafond quotidien limitent les coûts (`supabase/functions/_shared/limits.ts`).

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm start` | Serveur de développement Expo |
| `npm run web` / `npm run android` / `npm run ios` | Lancer sur une plateforme |
| `npm test` | Tests Jest |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Vérification des types |
| `npm run build` | Export web dans `dist/` |
| `npm run preview` | Servir le build web localement |
| `npm run build:preview` | Build EAS de prévisualisation (iOS et Android) |
| `npm run submit:ios` / `npm run submit:android` | Soumission aux stores |
| `npm run sync:datalab` | Recopier `lib/datalab` vers `supabase/functions/_shared/datalab` |
| `npm run generate:audio` | Générer les pistes audio des contenus |

## Déploiement

**Web (Vercel)** : commande de build `npm run build`, dossier de sortie `dist` (voir `vercel.json`, qui définit aussi les en-têtes de sécurité).

**Mobile** : builds et mises à jour via EAS.

**Edge Functions** (`supabase/functions/`) : `chat-assistant`, `transcribe-audio`, `notify-new-entry`, `run-raffle-draw`, `community`, `submit-airtable-feedback`, `send-email-notification`, `datalab-ingest`, `datalab-airtable-sync`. Les fonctions `datalab-*` sont préparatoires et ne doivent pas être déployées sans validation. Déploiement : `supabase functions deploy <nom>`. Après une modification de `chat-assistant`, redéployer la fonction : le code du dépôt n’est pas mis en ligne automatiquement.

## Structure

```text
app/            Routes Expo Router
screens/        Écrans (rendus par les routes)
components/     Composants réutilisables
context/        État global (préférences, suivi, graines)
hooks/          Hooks partagés
data/           Contenus éducatifs (articles, mythes, barrières aux soins…)
utils/          Logique métier pure, stockage chiffré, notifications
lib/            Data Lab, recherche, scores
constants/      Couleurs, thème
supabase/       Edge Functions et migrations
scripts/        Outils de développement
__tests__/      Tests Jest
docs/           Documentation (sécurité, Data Lab, conception)
assets/         Images et logo
```

## Contenus à faire relire

Les textes en wolof et les nouveaux contenus médicaux (modules parcours dans `data/firstPeriod.ts`, `data/menopause.ts` et `data/parcours.ts`, conseils par symptôme dans `data/symptomTips.ts`, cartes Mythe ou réalité, pistes face aux barrières aux soins, idées d’objectifs) doivent être relus par une locutrice native et par une professionnelle de santé avant une diffusion large.

## Identité visuelle

Palette officielle :

```css
--beige: #F5F1E6;
--deep-green: #1A3C34;
--terracotta: #A65D40;
--copper: #B5622A;
--cocoa: #4A2F27;
--gold: #D4AF37;
```

Typographies de référence :

- Titres : Cormorant Garamond, Playfair ou serif élégante.
- Corps : Inter, Lato, Poppins ou sans-serif lisible.

L’univers visuel doit rester sobre, intime, africain, non hypersexualisé et non médicalisé de manière froide.

## Statut

Version de travail officielle, en phase de test avec les premières utilisatrices, avec intégration progressive du référentiel final SaxalWér 2026.

## Propriété intellectuelle

Le projet SaxalWér, son concept, son architecture fonctionnelle, ses contenus, ses logiques d’orientation, son identité visuelle et ses éléments de marque sont protégés. Toute reproduction, distribution, modification, exploitation commerciale ou création d’un produit dérivé nécessite une autorisation écrite préalable de SaxalWér.

## Contact

Aïdalaye Diop  
Fondatrice — SaxalWér  
www.saxalwer.com  
contact@saxalwer.com  
Dakar, Sénégal


 
