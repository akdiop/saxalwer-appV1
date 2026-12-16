# Finalisation ElevenLabs — Shorts et Reels du playbook

Les MP4 de `exports/` sont **sans son**. Pour chaque vidéo, le playbook prévoit **deux versions avec la même image** : une voix française et une voix wolof.

## Pour chaque vidéo

1. Importer `exports/<id>.mp4`.
2. Voix française : coller les lignes de `scripts/<id>.md`, section « Voix off française ». Placer chaque ligne au début de sa scène (colonne « Début »), sans déborder sur la scène suivante.
3. Voix wolof : utiliser la section « Voix off wolof » du même script.
   - Les lignes reprises de l'app sont une première traduction, **à relire par une locutrice native**.
   - Les lignes marquées « à écrire » sont à rédiger par l'équipe.
   - Si la synthèse wolof est trop faible, enregistrez une vraie voix et importez le fichier.
4. Sous-titres : le playbook demande des **sous-titres incrustés** sur les Shorts, car la plupart des gens regardent sans le son.
   - Faites-le **après** la voix : importez `subtitles/<id>.fr.srt` (ou le brouillon wolof), recalez-le sur la voix générée, puis incrustez-le à l'export.
   - Style : Inter, mot clé en terracotta #A65D40, en bas de l'image, au-dessus du logo.
   - Gardez aussi un export sans sous-titres pour TikTok, où le playbook conseille les sous-titres natifs.
5. Son :
   - YouTube Shorts : la voix seule.
   - Reel : la voix avec une musique légère.
   - TikTok : un son tendance très bas seulement s'il convient au sujet, **jamais** sur les sujets graves.
   - Niveaux : voix autour de −14 à −16 LUFS, crêtes à −1 dBTP maximum.
6. Export : MP4 H.264 1080×1920, AAC 48 kHz. Nommez les fichiers `<id>_fr.mp4` et `<id>_wo.mp4`.

## Consigne de voix (à coller)

> Voix off française pour des vidéos courtes de santé féminine au Sénégal. Une « grande sœur » : femme jeune adulte, chaleureuse, directe, un peu de sourire dans la voix, jamais moralisatrice ni alarmiste. Tutoiement. Débit vif mais clair (environ 2,8 mots par seconde), petite pause après la question d'accroche et avant le verdict. Prononcer « SaxalWér » : sa-khal-wèr. « SMOP » : s-mop (en un mot). « SOPK » : s-o-p-k (lettre par lettre). Ne rien ajouter au texte.

Modèle conseillé : `eleven_multilingual_v2`. Utilisez la même voix sur toute la série pour qu'on la reconnaisse.

## Publication (rappels du playbook)

- **YouTube Short :** la première image est la carte question. La fin boucle déjà sur la carte d'ouverture.
- **TikTok :** sous-titres natifs. Exportez des fichiers propres, sans le filigrane d'une autre plateforme.
- **Reel :** utilisez la couverture de `exports/covers/<id>.jpg`. Le Reel SOPK va avec son carrousel : la voix off dit « Tout est dans le carrousel ».
- **Description :** « Cette vidéo informe, elle ne remplace pas une consultation. » Nommez aussi la professionnelle qui a validé le contenu.
