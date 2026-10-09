# Data Lab SaxalWér — Préparation de la mesure de recherche (phase E)

**Statut** : préparation seulement. Rien n'est actif ni déployé, et aucun instrument n'est
défini. Aucun score n'est produit, aucune analyse avant/après n'est présentée comme une preuve
d'effet. L'activation exige une validation méthodologique, éthique et juridique.

## 1. Verrous

| Verrou | Où | État |
|---|---|---|
| Interrupteur recherche | `lib/research/instruments.ts` → `RESEARCH_ENABLED` | `false` |
| Registre d'instruments | `INSTRUMENTS` | vide |
| Flux « research » à l'ingestion | `lib/datalab/ingest.ts` | rejeté |
| Consentement recherche | écran « Mes choix » | retrait seulement : aucune case pour l'accorder |
| Transmission vers Research Measures | — | non implémentée |

## 2. Ce qui est codé (cadre, sans contenu)

- **`instruments.ts`** : décrit ce qu'un instrument doit fournir pour être utilisable.
  - Statut `validated`.
  - Références obligatoires : protocole, avis éthique, validation méthodologique, avis
    juridique, version du consentement.
  - Pour chaque langue : version de traduction, rétro-traduction faite, test cognitif fait.
  - Pour chaque domaine : champ Airtable cible, items, méthode (`percent_correct`, `mean`,
    `sum`), nombre minimal de réponses évaluables, référence de l'échelle.
  - `instrumentBlockers()` liste tout ce qui manque. Un seul manque bloque l'administration
    et le calcul.
- **`scoring.ts`** : applique uniquement la méthode déclarée.
  - Pas de score si les réponses évaluables sont trop peu nombreuses.
  - Valeurs hors bornes et « ne sait pas » (si l'instrument le déclare) exclues.
  - Items inversés seulement si l'instrument le déclare.
- **`prepost.ts`** : comparaison T0/T1 **descriptive**.
  - Paires complètes uniquement, sur une même version d'instrument et de traduction.
  - Masquée sous 10 paires ; répartition hausse, stable, baisse masquée sous 10.
  - Mention obligatoire : « ne constitue pas une preuve d'effet ».
  - Ni test statistique, ni taille d'effet.
- **`measures.ts`** : brouillon au format Research Measures.
  - Code d'appariement aléatoire `PR-XXXXXXXXXX`, sans lien avec l'identité.
  - Contenu : versions, scores, effectifs évaluables, « QA mesure » à « À vérifier ».
  - Les liens Participant et Session restent à poser par l'équipe.
  - Aucune réponse brute, aucun texte libre.

Les réglages d'expérience de `lib/scoring` (autonomie numérique, contexte socio-culturel) ne
sont pas des instruments de recherche.

## 3. Décisions à prendre par l'équipe (non tranchées dans le code)

1. **Instruments** : échelles de connaissances SSR, mythe ou réalité, vignettes
   d'orientation, auto-censure, confiance, confidentialité perçue, acceptabilité,
   utilisabilité, intention de consulter. Pour chacune : source, items, bornes, sens,
   règles de données manquantes, et adaptation ou validation en contexte sénégalais.
2. **Traduction wolof** : traduction, rétro-traduction indépendante, test cognitif auprès du
   public cible.
3. **Protocole** :
   - plan d'étude ; pour toute conclusion d'effet, un groupe de comparaison ou un plan
     adapté, défini avant la collecte ;
   - calendrier T0, T1, T2 ;
   - taille d'échantillon ;
   - plan d'analyse pré-enregistré ;
   - règles d'exclusion.
4. **Éthique et droit** :
   - avis du comité national d'éthique pour la recherche en santé ;
   - formalités auprès de la Commission de protection des données personnelles (loi
     n° 2008-12) ;
   - assentiment et consentement parental pour les mineures ;
   - durée de conservation ;
   - responsable de traitement.
5. **Circuit des données** : où les réponses sont saisies (session encadrée, application),
   comment elles rejoignent Research Measures, qui pose les liens Participant et Session.
   Aucun circuit n'est codé tant que ce choix n'est pas validé.
6. **Seuils** : nombre minimal de réponses évaluables par domaine, et seuil de diffusion
   (10 paires proposé).

## 4. Correspondance avec Research Measures (lecture seule, 2026-10-08)

| Champ Airtable | Source prévue | État |
|---|---|---|
| Measure ID | `{paire}_{moment}_{instrument}-{version}` | prêt |
| Moment | T0 → Baseline, T1 → Post-test, T2 → Follow-up | prêt |
| Date, Version questionnaire, Instrument ID, Version traduction / langue, Langue utilisée | instrument et session | prêt |
| Consentement recherche version | instrument (`approvals.consentVersion`) | prêt |
| ID paire T0-T1 | code aléatoire `PR-…` | prêt |
| Score connaissances SSR (/100) + N réponses SSR évaluables | domaine `percent_correct` | **bloqué : instrument non choisi** |
| Score Mythe ou Réalité (%) + N items | domaine `percent_correct` | **bloqué** |
| Score capacité d'orientation (%) + N vignettes | domaine `percent_correct` | **bloqué** |
| Score auto-censure, Score compréhension, Confiance source initiale, Confiance SaxalWér post-usage, Littératie SSR, Confiance dans l'information, Confort…, Confidentialité perçue, Acceptabilité culturelle, Utilisabilité, Intention de consulter | domaine `mean` ou `sum` | **bloqué : échelle non choisie** |
| Statut complétude, QA mesure | calculé, puis « À vérifier » | prêt |
| Participant, Session | équipe de recherche | hors application |
| Barrières aux soins, Notes méthodologiques, Exclusion / raison | équipe de recherche | jamais rempli par l'application (texte libre) |
| Orientation jugée utile, Contact service déclaré, Délai recherche aide catégorie, Motif données manquantes | questionnaire à choix fermés | à définir avec l'instrument |

## 5. Observations sur la base Airtable (lecture seule, rien n'a été modifié)

À transmettre à l'équipe qui gère Airtable :

- **Texte libre sensible** : « Barrières aux soins », « Notes méthodologiques » et
  « Exclusion / raison méthodologique » (Research Measures), ainsi que « Notes
  opérationnelles » (Participants, Sessions), peuvent recevoir des informations intimes ou
  identifiantes. Prévoir une consigne de saisie, ou des choix fermés pour « Barrières aux
  soins ».
- **Quasi-identifiants** : Participants croise tranche d'âge, région, milieu, étape de vie,
  cohorte et langue. Sur de petites cohortes, cette combinaison peut réidentifier une
  participante : restreindre les droits d'accès et ne jamais exporter ces champs avec les
  scores.
- **Nom de l'enquêtrice** (Sessions) : donnée personnelle du personnel, accès à limiter.
- **Échelles** : les champs numériques de score n'indiquent ni l'instrument ni les bornes.
  « Instrument ID » et « Version questionnaire » doivent être obligatoires dès la première
  saisie.
- **Contenu** : Research Measures contient un enregistrement vide (créé le 2026-10-08).

**Suites données le 2026-10-09** (ajouts sans rien supprimer ni renommer) :
- La plupart des consignes de saisie avaient déjà été posées par ChatGPT le 2026-10-08.
- **Consignes ajoutées** : description « quasi-identifiant » sur « Tranche d'âge », « Région » et
  « Milieu » (Participants), et une description sur « Facilitatrice / enquêteuse » (Sessions).
- **Nouveau champ « Code enquêtrice »** (Sessions) : un code non nominatif, à utiliser à la
  place du nom.
- **Nouveau champ « Barrières aux soins (catégories) »** (Research Measures) : choix
  multiples **provisoires**, à remplacer par les catégories du questionnaire validé.
- **Reste à faire à la main** : l'API ne permet de créer ni vues ni droits d'accès. Il faut
  créer une vue Participants sans quasi-identifiants pour les exports, et limiter l'accès aux
  tables Participants et Research Measures.

## 6. Tests

`__tests__/research/research.test.ts` vérifie :

- verrous : désactivation, registre vide, flux fermé ;
- blocage pour chaque validation manquante ;
- cohérence entre la méthode et le champ cible ;
- calcul conforme à la déclaration de l'instrument, données manquantes comprises ;
- comparaison descriptive : mention obligatoire, aucun champ d'effet ou de significativité,
  masquage des petits effectifs, refus de mélanger les versions ;
- brouillon sans identité ni texte libre.

L'instrument utilisé dans les tests est un instrument **fictif**, signalé comme tel. Il ne
constitue pas une proposition.
