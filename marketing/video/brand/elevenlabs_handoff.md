# Finalisation ElevenLabs — vidéos de marque SaxalWér

Les masters de `exports/` sont **sans son** : pas de voix, pas de musique et pas de sous-titres incrustés. Le logo, les titres et l'appel à l'action sont déjà dans l'image.

| Vidéo | Format | Script | Sous-titres d'origine |
| --- | --- | --- | --- |
| `exports/saxalwer_site_pitch_60s_16x9.mp4` | 1920×1080, 60 s | `scripts/voiceover_fr_60s.md` | `subtitles/saxalwer_site_pitch_60s_16x9.fr.srt` |
| `exports/saxalwer_social_30s_9x16.mp4` | 1080×1920, 30 s | `scripts/voiceover_fr_30s.md` | `subtitles/saxalwer_social_30s_9x16.fr.srt` |
| `exports/saxalwer_social_15s_9x16.mp4` | 1080×1920, 15 s | `scripts/voiceover_fr_15s.md` | `subtitles/saxalwer_social_15s_9x16.fr.srt` |

Le dossier `exports/scenes/` contient aussi les 8 scènes du 60 s en clips séparés, avec 0,5 s de marge de chaque côté, pour remonter facilement.

## Consigne de voix (à coller dans ElevenLabs)

> Voix off française pour le film de marque d'une application de santé féminine pensée au Sénégal. Voix de femme adulte, chaleureuse, confiante et posée ; ton sincère, jamais publicitaire ni alarmiste. Accent francophone d'Afrique de l'Ouest bienvenu, diction très claire. Débit modéré (environ 2,3 mots par seconde), silences entre les phrases. Prononcer « SaxalWér » : sa-khal-wèr (« kh » comme dans khalife, accent sur « wèr »). « saxalwer.com » : sa-khal-wèr point com. Ne rien ajouter au texte.

- **Modèle :** `eleven_multilingual_v2`, stabilité autour de 0,5, similarité autour de 0,75, style 0,1 à 0,2.
- **Voix :** la même voix que les tutoriels, pour garder la cohérence de la marque.
- **Prononciation :** ajouter `SaxalWér → Sakhalwèr` au dictionnaire si la première génération est fausse.

## Montage son

1. Placer chaque phrase au **début** de sa scène (colonne « Début » du script). Une phrase ne doit jamais déborder sur la scène suivante.
2. **Musique :** acoustique, chaleureuse, sans paroles, sous licence commerciale vérifiée. Percussions légères et cordes pincées possibles, sans cliché « musique africaine » générique.
   - 60 s : entrée douce (0 à 8 s), légère montée à la révélation (8 s), plateau sous les fonctions, respiration à 40 s (confidentialité), résolution sur la carte finale (52 à 60 s), fin naturelle et non coupée.
   - 30 s et 15 s : départ immédiat, accent musical sur le logo, fin franche sur l'appel à l'action.
3. **Niveaux :** voix autour de −16 LUFS intégrés pour les réseaux (−14 accepté), musique à −20 / −24 dB sous la voix, crêtes à −1 dBTP maximum.
4. **Sous-titres :** importer le SRT d'origine, le recaler automatiquement sur la voix et l'exporter en `.srt` ou `.vtt` **séparé**. Pour Reels et TikTok, les sous-titres peuvent ensuite être ajoutés dans l'outil de publication, en dehors du master.
5. **Export :** MP4 H.264 au même format que le master, AAC 48 kHz stéréo. Garder aussi la piste voix seule en `.wav`.

## À ne pas faire

- Ne pas dire « Téléchargez » : le site public indique les applications mobiles comme « Bientôt disponible ».
- Ne pas ajouter de statistiques, de partenariats ou d'affirmations d'efficacité médicale.
- N'utiliser aucune voix, musique ou image sans licence.
