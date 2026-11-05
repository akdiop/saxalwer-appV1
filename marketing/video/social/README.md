# Vidéos réseaux tirées du « SaxalWér Video Playbook »

Ce dossier contient les formats du playbook qui peuvent être produits **sans tournage**. Ce sont des Shorts, Reels et TikTok verticaux en 1080×1920, livrés **sans son** pour être finalisés dans ElevenLabs (voir `elevenlabs_handoff.md`).

| Fichier | Série | Durée | Source du contenu |
| --- | --- | --- | --- |
| `exports/S01_enceinte_pendant_regles_short.mp4` | Mythe ou réalité | 40 s | Script 2 du playbook ; carte n°1 de l'app |
| `exports/S02_sopk_change_de_nom_reel.mp4` | Reel Instagram | 33,5 s | Script Reel du playbook ; article SMOP de l'app |
| `exports/M01_contraception_sterile_short.mp4` | Mythe ou réalité | 31,5 s | Carte n°21 de l'app |
| `exports/M02_regles_douloureuses_short.mp4` | Mythe ou réalité | 30,5 s | Carte n°2 |
| `exports/M03_se_laver_pendant_regles_short.mp4` | Mythe ou réalité | 34 s | Carte n°25 |
| `exports/M04_menopause_brutale_short.mp4` | Mythe ou réalité | 27 s | Carte n°7 |
| `exports/M05_douches_vaginales_short.mp4` | Mythe ou réalité | 37,5 s | Carte n°26 |
| `exports/M06_cycle_28_jours_short.mp4` | Mythe ou réalité | 34,5 s | Carte n°24 |

Les autres livrables :
- `exports/covers/` : la couverture de chaque vidéo (fond beige, titre en Cormorant Garamond, logo toujours en bas à gauche) ;
- `scripts/` : la voix off française et la voix off wolof de chaque vidéo, minutées ;
- `subtitles/` : les SRT français et, pour la série M, un SRT wolof en **brouillon** repris de l'app ;
- `storyboard.md`, `qa_report.md` et `source/` (projet Remotion).

Les cartes « Mythe ou réalité » sont reprises **mot pour mot** de `data/mythsRealities.ts`. Le script `source/extract-myths.js` les recopie. Les textes du playbook (scripts 2 et Reel SOPK) sont repris tels quels pour la voix off. À l'écran, ils sont adaptés aux règles de marque : pas de trait d'union, et espace insécable avant « ? ».

## Ce qui n'est pas produit ici

Les scripts suivants demandent de **filmer de vraies personnes** : vous, l'experte, une actrice. Ils restent à tourner, comme le prévoit le playbook (journée de tournage mensuelle) :
- le long format « Fibromes » (script 1) ;
- l'histoire de Khady (script 3) ;
- le sketch TikTok « Ma tante quand… » ;
- les vignettes YouTube avec votre visage.

Je n'ai pas fabriqué de visage ni de témoignage à leur place.

## Ajouter un Short « Mythe ou réalité »

Ajoutez l'id d'une carte de l'app dans `PICK` (`source/src/scenes.js`), puis lancez :

```bash
cd marketing/video/social/source && npm install && node extract-myths.js && node render.js M07 && node gen-docs.js
```

Les 30 cartes de l'app peuvent ainsi devenir 30 Shorts. Le playbook en prévoit 3 par semaine.

## Droits

- **Illustrations :** kit SaxalWér, personnages fictifs générés par IA, à ne pas présenter comme de vrais témoignages.
- **Polices :** Cormorant Garamond et Inter, licence OFL.
- **Remotion :** gratuit jusqu'à 3 personnes dans l'entreprise ; au-delà, une licence entreprise est nécessaire (remotion.dev/license).
