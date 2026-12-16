# « Construisons SaxalWér ensemble » : vidéo communauté

Vidéo d'appel à la co-construction : SaxalWér se construit avec les femmes, prend en compte les avis de la communauté et recherche sa **première cohorte de testeuses, d'ambassadrices et de partenaires**. Sans son (voix off à ajouter dans ElevenLabs), en français.

| Fichier | Format | Durée | Où la publier |
|---|---|---|---|
| `exports/saxalwer_communaute_16x9.mp4` | 1920×1080 | 2:25 (15 scènes, version complète) | YouTube, LinkedIn, Facebook, page d'accueil et pages « Participer aux tests » / « Partenaires » du site |
| `exports/saxalwer_communaute_9x16.mp4` | 1080×1920 | 1:23 (10 scènes) | TikTok, Instagram Reels et Stories, YouTube Shorts, statut WhatsApp, Snapchat |
| `exports/saxalwer_communaute_1x1.mp4` | 1080×1080 | 1:23 (10 scènes) | Fil Instagram et Facebook, LinkedIn, X, groupes WhatsApp |

Vignettes : `exports/thumbnails/`. Sous-titres provisoires : `exports/*.srt` (un bloc par scène, à recaler après l'enregistrement). Textes de voix off : `../voix_off_a_lire.md`, section « Construisons SaxalWér ensemble ».

## Contenu

1. Accroche : « SaxalWér ne se construit pas pour vous. Elle se construit avec vous. »
2. Pourquoi : silences, tabous, normes sociales, langues, accès aux soins.
3. Ce qui existe déjà : assistante FR/wolof, bibliothèque, consultation, cycle, urgences (+ en 16:9 : orientation, orientation sensible, jeux, mode simplifié, confidentialité, Bajenu Gox).
4. Votre voix compte : l'écran « Ton avis » de l'app.
5. Co-construction : Bajenu Gox, sages-femmes communautaires, associations de femmes, jeunes ambassadrices (+ en 16:9 : l'espace de discussion).
6. Appel : testeuses, ambassadrices, partenaires.
7. Testeuses : qui (et en 16:9 : ce que ça implique, durée, volontariat, anonymat, loi 2008-12).
8. Ambassadrices, puis les 9 familles de partenaires (+ en 16:9 : professionnel(le)s de santé, potentiel de SaxalWér).
9. Appel final : www.saxalwer.com/participer-aux-tests, www.saxalwer.com/partenaires, contact@saxalwer.com.

Toutes les informations viennent des pages « Participer aux tests » et « Partenaires » du site et des écrans de l'app : aucun chiffre, partenaire nommé ou rémunération inventés. Écrans : vraies captures avec des données fictives. Personnages : kit SaxalWér (illustrations).

## Refaire le rendu

```bash
cd source && npm install && node render.js      # les 3 formats
STILLS=1 node render.js 9x16                     # images de contrôle par scène dans out/
node gen-docs.js                                 # sous-titres .srt
```
