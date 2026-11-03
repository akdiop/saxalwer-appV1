# Rapport QA — tutoriels vidéo SaxalWér

Date : 3 novembre 2026. Outils : Playwright 1.63 (Chromium, export web Expo de la branche principale), Remotion 4.0.533, FFmpeg 6.1.

## Vérification technique (ffprobe)

| Fichier | Codec | Taille d'image | i/s | Images | Durée | Piste audio |
| --- | --- | --- | --- | --- | --- | --- |
| T01_bienvenue.mp4 | H.264 | 1080×1920 | 30 | 1350 | 45,0 s | aucune (voulu) |
| T02_assistante.mp4 | H.264 | 1080×1920 | 30 | 1350 | 45,0 s | aucune |
| T03_suivi-cycle.mp4 | H.264 | 1080×1920 | 30 | 1125 | 37,5 s | aucune |
| T04_centres-de-sante.mp4 | H.264 | 1080×1920 | 30 | 1095 | 36,5 s | aucune |
| T05_bibliotheque.mp4 | H.264 | 1080×1920 | 30 | 960 | 32,0 s | aucune |
| T06_journal.mp4 | H.264 | 1080×1920 | 30 | 945 | 31,5 s | aucune |
| T07_confidentialite.mp4 | H.264 | 1080×1920 | 30 | 1320 | 44,0 s | aucune |

Les sept durées respectent les fourchettes du cahier des charges. Le format de pixel est `yuvj420p` (plage complète), lu sans problème par les navigateurs, iOS, Android et ElevenLabs.

## Revue des images

Une image a été extraite pour chaque plan (à 70 % de sa durée), plus l'ouverture et la fin, puis examinée à l'œil.

- **Écrans :** uniquement de vraies captures de l'app, sans retouche. Les routes sont notées dans les storyboards.
- **Gestes :** chaque pointeur touche bien l'élément qui mène à l'écran suivant ; chaque surlignage encadre bien le texte annoncé.
- **Lisibilité :** libellés en Playfair 66 px et sous-titres en Inter 34 px. Aucun chevauchement entre l'en-tête et le téléphone, ni avec la barre de progression.
- **Données :** aucune donnée personnelle. Profil fictif sans prénom, position fictive (Dakar), question et entrée de journal fictives. L'identifiant technique n'apparaît pas.
- **Marque :** palette reprise de `constants/colors.ts`, logo officiel `assets/brand`. La mention « ne remplace pas une consultation médicale » et le « SAMU 1515 » figurent sur chaque carte de fin.
- **Sans le son :** chaque plan a un libellé court, un pointeur ou un surlignage, et dure au moins 2,5 s.
- **Orthographe :** libellés, scripts et SRT relus. Les textes de l'app eux-mêmes ne sont pas corrigés, puisque ce sont des captures. Exemple : l'écran d'âge affiche « Choisis ta tranche d'age » (sans accent), à corriger dans l'app (`app/onboarding/age.tsx`) si souhaité.
- **Commandes :** `npx tsc --noEmit` et `npx eslint marketing/video/tutorials/source` passent à la racine du dépôt.

## Tutoriels produits et points d'attention

| # | État | Remarque |
| --- | --- | --- |
| T01 Bienvenue | ✅ | Recentré sur l'essentiel, à la demande : la présentation du menu du bas et le plan FR/WO ont été retirés. |
| T02 Assistante | ✅ (parcours local) | Montre le parcours de questions sur les symptômes, qui tourne **sur le téléphone**. La réponse générative de l'IA (Gemini via Supabase) n'est **pas** montrée : la capture n'a appelé aucun service externe et aucune réponse n'a été inventée. |
| T03 Suivi du cycle | ✅ | La date de début est celle du jour de capture, donc « Jour 1 ». Les dates affichées (novembre 2026) datent la vidéo. Le libellé indique « exemple fictif ». |
| T04 Centres de santé | ✅ | Le panneau de filtres n'est pas ouvert, seul le bouton est surligné. « Appeler » et « Y aller » ne sont pas touchés, pour ne pas lancer d'appel ni d'application externe. |
| T05 Bibliothèque | ✅ | Le statut réel « vérification en cours » est montré. La bibliothèque n'est **pas** présentée comme « validée », contrairement à la formulation du cahier des charges. |
| T06 Journal | ✅ | Les notes vocales ne sont pas montrées : l'app les indique « disponibles dans l'application mobile » et la capture se fait sur la version web. |
| T07 Confidentialité | ✅ | Il n'existe pas de « mode invité » séparé : l'app fonctionne sans compte ni e-mail, et c'est ce qui est montré. La confirmation d'effacement des données n'est pas déclenchée. |

## Exclusions et limites

- La réponse générative de l'assistante n'est pas montrée (voir T02). Pour la filmer, il faudra un environnement de démonstration connecté à Supabase, avec votre accord, car chaque appel au modèle a un coût.
- Les captures viennent de la **version web** (PWA) sur une taille d'écran de téléphone. Sur iOS et Android, quelques détails natifs diffèrent (sélecteurs, notes vocales, notifications).
- Les libellés incrustés sont en français uniquement. Le wolof demande un nouveau rendu après traduction relue (voir `integration_proposal.md`).

## Validations humaines encore nécessaires

1. Relecture médicale de T02, T03 et T05 (par exemple l'orientation « dysménorrhée » de l'assistante, qui est le contenu réel de l'app).
2. Relecture confidentialité et juridique de T02 et T07.
3. Écoute de la voix ElevenLabs, notamment la prononciation de « SaxalWér », puis contrôle du calage des sous-titres.
4. Vérification de la licence Remotion selon la taille de l'équipe (voir `README.md`).
