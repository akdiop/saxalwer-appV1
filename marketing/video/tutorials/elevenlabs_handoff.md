# Finalisation ElevenLabs — tutoriels SaxalWér

Les MP4 de `exports/` sont des **masters sans son** : pas de voix, pas de musique et pas de sous-titres incrustés. Il reste à faire dans ElevenLabs : la voix off, la musique (facultative), le mixage et la finalisation des sous-titres.

## Fichiers à utiliser

| Tutoriel | Vidéo (sans son) | Script minuté | Sous-titres d'origine |
| --- | --- | --- | --- |
| T01 Bienvenue (45 s) | `exports/T01_bienvenue.mp4` | `scripts/T01_bienvenue.md` | `subtitles/T01_bienvenue.fr.srt` |
| T02 Assistante (45 s) | `exports/T02_assistante.mp4` | `scripts/T02_assistante.md` | `subtitles/T02_assistante.fr.srt` |
| T03 Suivi du cycle (37,5 s) | `exports/T03_suivi-cycle.mp4` | `scripts/T03_suivi-cycle.md` | `subtitles/T03_suivi-cycle.fr.srt` |
| T04 Centres de santé (36,5 s) | `exports/T04_centres-de-sante.mp4` | `scripts/T04_centres-de-sante.md` | `subtitles/T04_centres-de-sante.fr.srt` |
| T05 Bibliothèque (32 s) | `exports/T05_bibliotheque.mp4` | `scripts/T05_bibliotheque.md` | `subtitles/T05_bibliotheque.fr.srt` |
| T06 Journal (31,5 s) | `exports/T06_journal.mp4` | `scripts/T06_journal.md` | `subtitles/T06_journal.fr.srt` |
| T07 Confidentialité (44 s) | `exports/T07_confidentialite.mp4` | `scripts/T07_confidentialite.md` | `subtitles/T07_confidentialite.fr.srt` |

Chaque SRT contient exactement le texte de la voix off, une phrase par plan, calée sur le plan correspondant.

## Consignes à donner dans ElevenLabs (à coller telles quelles)

> Voix off française pour un tutoriel d'application de santé féminine au Sénégal. Voix de femme adulte, chaleureuse, posée, rassurante, jamais commerciale ni alarmiste. Accent francophone d'Afrique de l'Ouest bienvenu, diction très claire. Tutoiement. Débit lent à modéré (environ 2,5 mots par seconde), petite pause entre chaque phrase. Prononcer « SaxalWér » : sa-khal-wèr (le x se dit comme le « kh » de khalife, accent sur « wèr »). Prononcer « SAMU » : sa-mu, et « 1515 » : quinze-quinze. Ne rien ajouter au texte.

- **Modèle conseillé :** `eleven_multilingual_v2`, c'est celui que le dépôt utilise déjà dans `scripts/generate-audio.js`. Stabilité autour de 0,5, similarité autour de 0,75, style faible.
- **Choix de la voix :** une voix française féminine de la bibliothèque, ou une voix clonée avec un accord écrit de la personne. Garder la même voix pour les 7 tutoriels.

## Méthode conseillée (Studio / éditeur vidéo ElevenLabs)

1. Importer le MP4. Il n'a pas de piste audio, c'est normal.
2. Coller le texte de chaque ligne du script `scripts/Txx_*.md` et placer chaque phrase au **début** de son plan (colonne « Début »). Chaque plan dure 2,5 à 5 s. Une phrase ne doit pas déborder sur le plan suivant ; en cas de débordement, accélérer légèrement (×1,05 maximum) ou raccourcir la phrase plutôt que de couper la vidéo.
3. Vérifier la prononciation de « SaxalWér » dès la première génération. Si besoin, ajouter un alias de prononciation (dictionnaire de prononciation) : `SaxalWér → Sakhalwèr`.
4. Musique (facultative) : une nappe douce et acoustique, sans paroles, sous licence vérifiée, à **−24 à −28 dB** sous la voix. Pas de jingle fort. L'ouverture (0 à 4 s) et la fin (5 dernières secondes) peuvent monter légèrement.
5. Sous-titres : importer le SRT d'origine, puis le recaler sur la voix générée (synchronisation automatique). Les garder en **piste séparée** (fichier .srt ou .vtt), sans les incruster, pour que l'application puisse les activer ou non.
6. Exporter :
   - MP4 H.264 1080×1920, 30 i/s, audio AAC 48 kHz stéréo, autour de −16 LUFS intégrés (mobile) ;
   - le fichier de sous-titres final `.vtt` (ou `.srt`) ;
   - la piste voix seule en `.wav`, pour les futures traductions.

## Repères audio par vidéo (beat sheet)

- **0 à 4 s :** carte titre. Une phrase d'accueil, musique un peu plus présente.
- **Chaque plan :** la phrase commence au moment où l'écran change. Le pointeur « touche » la cible vers 40 à 50 % du plan ; si la phrase décrit un geste, finir de dire ce geste à ce moment-là.
- **5 dernières secondes :** carte de fin. Phrase de clôture, puis la musique s'éteint en fondu sur 1,5 s. La mention « ne remplace pas une consultation médicale » et le numéro « SAMU 1515 » sont déjà écrits à l'écran.

## À ne pas faire

- Ne pas ajouter d'affirmation qui n'est pas dans le script (efficacité, validation médicale, partenariats).
- Ne pas présenter la bibliothèque ni la carte des centres comme « validées ». Dans l'app, elles sont indiquées comme **en cours de vérification ou de validation**.
- Ne pas utiliser une voix ou une musique sans licence pour un usage commercial.

## Langues suivantes

Le wolof et l'anglais se font à partir de la piste voix `.wav` et de nouveaux SRT, après traduction **relue par une locutrice native** (voir `integration_proposal.md`, section Localisation). Ne pas utiliser de traduction automatique sans relecture.
