# Vidéo pitch financement SaxalWér (français et anglais)

Deux masters **sans son**, en 1920×1080 et 30 i/s, de 1 min 59 s chacun, avec la même image et les textes à l'écran traduits. Ils présentent tout ce que propose SaxalWér à des financeurs.

| Fichier | Langue |
| --- | --- |
| `exports/saxalwer_pitch_financement_fr.mp4` | Français |
| `exports/saxalwer_pitch_financement_en.mp4` | Anglais |

Les autres livrables :
- `exports/thumbnails/` : une vignette par langue ;
- `scripts/voiceover_fr.md` et `scripts/voiceover_en.md` : la voix off minutée ;
- `subtitles/*.srt` : les sous-titres d'origine, non incrustés ;
- `storyboard.md`, `elevenlabs_handoff.md` et `qa_report.md` ;
- `source/` : le projet Remotion.

## Déroulé

| Temps | Scène |
| --- | --- |
| 0:00 | Titre et promesse : « Ton corps, ton rythme, ta paix. » |
| 0:06 | Le problème : tabou, information rare ou importée, freins à la consultation |
| 0:19 | La réponse : s'informer, s'orienter, prendre soin de soi, en français et en wolof |
| 0:28 | Assistante IA (vraie réponse) |
| 0:36 | Bibliothèque et parcours |
| 0:44 | Préparer sa consultation et carte des centres |
| 0:52 | Suivi du cycle et journal |
| 0:59 | Urgences et Bajenu Gox |
| 1:07 | Inclusion : mode simplifié et wolof |
| 1:15 | Confidentialité dès la conception |
| 1:23 | Impact : laboratoire de données (en préparation) |
| 1:33 | Où nous en sommes |
| 1:41 | Ce que nous recherchons |
| 1:51 | Contact : www.saxalwer.com et contact@saxalwer.com |

## Sources des affirmations

Toutes les affirmations viennent du README de l'application ou de ses écrans réels. Aucun chiffre, aucun partenariat et aucun montant ne sont inventés.

**Montant recherché :** il n'apparaît pas à l'écran. Pour l'ajouter, renseignez `ASK_AMOUNT` dans `source/src/scenes.js`, puis lancez :

```bash
cd marketing/video/pitch/source && npm install && node render.js && node gen-docs.js
```

Vous pouvez aussi modifier de la même façon tout autre texte, en français ou en anglais.

**Écrans :** capturés le 16 décembre 2026 sur la dernière version de `main`, en export web connecté au projet Supabase pour la réponse réelle de l'assistante. La question est fictive. L'écran de la carte des centres reprend la capture de la vidéo de marque (même écran). La version anglaise montre l'application en français, avec la mention « App screens shown in French · available in French and Wolof ».

## Droits

- **Illustrations :** kit SaxalWér, personnages fictifs générés par IA.
- **Polices :** Cormorant Garamond et Inter, licence OFL.
- **Remotion :** gratuit jusqu'à 3 personnes dans l'entreprise ; au-delà, une licence entreprise est nécessaire (remotion.dev/license).
