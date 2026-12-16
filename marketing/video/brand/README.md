# Vidéos de marque SaxalWér (site, LinkedIn, pitch, réseaux)

Trois masters **sans son**, construits à partir de vraies captures de l'application (données fictives) et des illustrations du kit SaxalWér. La voix, la musique et les sous-titres définitifs se font dans ElevenLabs (voir `elevenlabs_handoff.md`).

| Fichier | Usage | Format |
| --- | --- | --- |
| `exports/saxalwer_site_pitch_60s_16x9.mp4` | Site, LinkedIn, pitch | 1920×1080, 60 s |
| `exports/saxalwer_social_30s_9x16.mp4` | Reels, TikTok, Facebook | 1080×1920, 30 s |
| `exports/saxalwer_social_15s_9x16.mp4` | Format court | 1080×1920, 15 s |

Autres fichiers :
- `exports/scenes/` : les 8 scènes du 60 s, avec 0,5 s de marge de chaque côté ;
- `exports/thumbnails/` : une vignette par vidéo ;
- `storyboard.md` : scènes minutées ;
- `scripts/voiceover_fr_60s.md`, `scripts/voiceover_fr_30s.md` et `scripts/voiceover_fr_15s.md` : textes de voix off ;
- `subtitles/*.srt` : sous-titres d'origine, non incrustés ;
- `qa_report.md` : rapport de contrôle.

Rien n'a été modifié dans l'application ni dans le site, et rien n'a été mis en ligne ni publié.

## Refaire ou modifier

```bash
cd marketing/video/brand/source && npm install
```

```bash
node stills.js && node render.js && node gen-docs.js
```

- Textes, durées et voix off : `source/src/scenes.js`. Mise en page : `source/src/Brand.jsx`. Studio : `npm run studio`.
- Captures : `source/public/captures/`, copiées depuis `../tutorials/source/public/captures/`, plus `T04_liste.jpg`. Pour les refaire, voir `../tutorials/README.md`.

## Droits

- **Illustrations :** kit SaxalWér, généré par IA. Personnages fictifs, à ne pas présenter comme de vrais témoignages.
- **Polices :** Playfair Display et Inter, licence OFL.
- **Remotion :** gratuit jusqu'à 3 personnes dans l'entreprise. Au-delà, une licence entreprise est nécessaire (remotion.dev/license).
