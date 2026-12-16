# Tutoriels vidéo SaxalWér (T01 à T09)

T08 « Remplir mon orientation » et T09 « Apprendre en jouant » ont été ajoutés pour TikTok le 16 décembre 2026, à partir de la dernière version de l'app.

Sept tutoriels verticaux (1080×1920, 30 i/s) **sans son**, construits uniquement à partir de **vraies captures** de l'application actuelle, avec des données fictives. La voix off, la musique et les sous-titres définitifs se font ensuite dans ElevenLabs (voir `elevenlabs_handoff.md`).

Ce dossier est isolé : aucune dépendance, aucun code et aucun réglage de l'application n'a été modifié. Rien n'a été déployé ni mis en ligne.

```text
exports/            MP4 finis + thumbnails/ (vignettes JPG)
scripts/            voix off française minutée, plan par plan (+ transcription)
subtitles/          SRT français d'origine (non incrustés)
storyboards/        plan par plan : capture, route, animation, libellé, voix
elevenlabs_handoff.md
integration_proposal.md   intégration dans l'app (proposition, non implémentée)
qa_report.md
source/             projet éditable (Remotion + capture Playwright)
  capture/tutorials.js    définition des plans (cibles, libellés, durées)
  capture/capture.js      capture des écrans réels
  narration.js            texte de la voix off
  gen-docs.js             génère scripts/, subtitles/, storyboards/
  src/                    composition Remotion (Tutorial.jsx)
  public/captures/        captures réelles 1170×2532 (@3x)
  public/kit/             illustrations choisies du kit (copies redimensionnées)
  public/fonts/           Playfair Display + Inter (licence OFL)
```

## Refaire une vidéo

```bash
cd marketing/video/tutorials/source && npm install
```

```bash
# depuis la racine du dépôt : exporter l'app web et la servir en local
npx expo export --platform web --output-dir /tmp/saxalwer-dist && npx serve@14.2.4 -s /tmp/saxalwer-dist -l 8089
```

```bash
cd marketing/video/tutorials/source && node capture/capture.js T03 && node gen-docs.js && node render.js T03
```

Pour modifier ou prévisualiser dans le studio Remotion : `npm run studio`. Le rendu utilise le Chromium déjà installé (`REMOTION_CHROME` permet d'en indiquer un autre).

## Données utilisées

- Profil de démonstration : 25-34 ans, besoins « Cycle & Règles » puis « Contraception », sans prénom.
- Position fictive : Dakar (Castor), pour la carte des centres.
- Question à l'assistante (T02) : « Comment fonctionne l'implant ? ». T02 est capturé avec un export web connecté au projet Supabase SaxalWér : `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sont passés à `npx expo export`, puis on lance `APP_URL=http://localhost:8090 node capture/capture.js T02`. La réponse est générée en direct par l'IA. Les autres tutoriels n'ont besoin d'aucun serveur.
- Entrée de journal fictive : « Journée calme. J'ai bien dormi et j'ai marché un peu. »
- Captures réalisées le 3 novembre 2026, avec l'export web de la branche principale. Les dates visibles (novembre 2026) viennent de ce jour de capture.

## Droits et licences

- **Illustrations :** kit SaxalWér fourni, généré par IA (les portraits photoréalistes ne sont pas utilisés). Personnages fictifs, qui ne sont pas de vraies utilisatrices ni de vraies soignantes. À ne jamais présenter comme des témoignages.
- **Polices :** Playfair Display et Inter, licence SIL OFL (`source/public/fonts/OFL-*.txt`).
- **Remotion :** gratuit pour les particuliers et les entreprises de 3 personnes au plus. Au-delà, une licence entreprise est nécessaire : vérifier les conditions à jour sur remotion.dev/license.
- Aucun média, voix ou musique tiers n'est inclus.
