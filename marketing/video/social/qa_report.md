# Rapport QA — vidéos réseaux du playbook

Date : 5 novembre 2026. Outils : Remotion 4.0.533, FFmpeg 6.1.

## ffprobe

Les 32 fichiers sont en H.264, 1080×1920, 30 i/s, **sans piste audio** (voulu).

| Fichier | Durée | Cible du playbook |
| --- | --- | --- |
| S01_enceinte_pendant_regles_short | 40,0 s | 35 à 40 s ✅ |
| S02_sopk_change_de_nom_reel | 33,5 s | environ 30 s ✅ (allongé pour que la voix tienne) |
| M01_contraception_sterile_short | 31,5 s | 30 à 45 s ✅ |
| M02_regles_douloureuses_short | 30,5 s | 30 à 45 s ✅ |
| M03_se_laver_pendant_regles_short | 34,0 s | 30 à 45 s ✅ |
| M04_menopause_brutale_short | 27,0 s | 30 à 45 s (un peu court : carte brève) |
| M05_douches_vaginales_short | 37,5 s | 30 à 45 s ✅ |
| M06_cycle_28_jours_short | 34,5 s | 30 à 45 s ✅ |
| M07_enceinte_pendant_regles_short | 30,5 s | 30 à 45 s ✅ |
| M08_pilule_du_lendemain_short | 37,0 s | 30 à 45 s ✅ |
| M09_mycose_hygiene_short | 34,5 s | 30 à 45 s ✅ |
| M10_sterilet_sans_enfant_short | 34,0 s | 30 à 45 s ✅ |
| M11_pertes_blanches_normales_short | 32,5 s | 30 à 45 s ✅ |
| M12_premier_rapport_short | 26,5 s | 30 à 45 s (un peu court : carte brève) |
| M13_produits_parfumes_short | 34,5 s | 30 à 45 s ✅ |
| M14_endometriose_sans_enfant_short | 32,0 s | 30 à 45 s ✅ |
| M15_ist_sans_penetration_short | 32,5 s | 30 à 45 s ✅ |
| M16_sauter_ses_regles_short | 36,5 s | 30 à 45 s ✅ |
| M17_manger_pour_deux_short | 33,5 s | 30 à 45 s ✅ |
| M18_consultations_prenatales_short | 31,5 s | 30 à 45 s ✅ |
| M19_sport_grossesse_short | 36,0 s | 30 à 45 s ✅ |
| M20_allaitement_contraception_short | 37,5 s | 30 à 45 s ✅ |
| M21_tristesse_post_partum_short | 40,5 s | 30 à 45 s ✅ |
| M22_depistage_col_short | 36,5 s | 30 à 45 s ✅ |
| M23_vaccin_hpv_short | 38,0 s | 30 à 45 s ✅ |
| M24_boule_sein_short | 35,5 s | 30 à 45 s ✅ |
| M25_preservatif_ist_short | 34,0 s | 30 à 45 s ✅ |
| M26_ist_sans_symptome_short | 33,0 s | 30 à 45 s ✅ |
| M27_saignements_menopause_short | 31,0 s | 30 à 45 s ✅ |
| M28_infertilite_couple_short | 32,5 s | 30 à 45 s ✅ |
| M29_douleur_rapports_short | 33,5 s | 30 à 45 s ✅ |
| M30_pertes_changent_short | 33,5 s | 30 à 45 s ✅ |

## Revue des images

J'ai examiné une image par scène avant le rendu, puis 7 images réparties dans chaque MP4 final.

- **Texte :** aucun chevauchement après correction. Trois défauts ont été corrigés : un découpage de phrase qui coupait « (herpès, HPV...) » et faisait perdre le début de l'explication de la carte n°11 ; un champ de scène écrasé qui affichait « 120 » au lieu de « SOPK », et un titre long qui recouvrait l'illustration.
- **Règles de marque du playbook :** titres en Cormorant Garamond, texte en Inter, fond #F7F0DE, vert #1A3C34 et terracotta #A65D40, aucun trait d'union à l'écran. Le logo est toujours au même endroit (en bas à gauche) et la signature « SaxalWér t'accompagne, à ton rythme. » termine chaque vidéo.
- **Sécurité de diffusion :** aucune image anatomique, aucun sang, aucune pose suggestive. On ne voit que des cartes, un calendrier et les illustrations du kit (personnages fictifs).
- **Contenu :** les 30 cartes de l'app sont reprises mot pour mot, ce que vérifie automatiquement une comparaison avec `data/mythsRealities.ts` (seuls les « ... » deviennent « … »). Les faits du Reel SOPK (date du 12 mai 2026, publication dans The Lancet, transition jusqu'en 2028) viennent de l'article SMOP de l'app, et la source est affichée à l'écran.
- **Calendrier de S01 :** il est marqué « Exemple illustratif d'un cycle court de 21 jours ». L'ovulation y est placée vers le 7e jour, et la survie des spermatozoïdes « jusqu'à 5 jours » reprend le playbook.
- **Pas de diagnostic :** chaque fin indique « Cette vidéo informe, elle ne remplace pas une consultation. »
- **Voix off :** le débit a été vérifié automatiquement. Les scènes d'accroche ont été allongées pour rester sous 3,4 mots/s. Une seule ligne reste un peu dense : l'accroche SOPK, à 3,4 mots/s.

## À valider par une personne

1. **Validation médicale** de chaque vidéo, comme l'exige le playbook, avec le nom de la professionnelle dans la description. En particulier : le calendrier de S01, le Reel SMOP et les 30 cartes, dont l'app dit elle-même qu'elles sont à relire.
2. **Wolof :** les textes viennent d'une première passe de traduction de l'app, et plusieurs lignes restent à écrire. Les deux sont à relire ou rédiger par une locutrice native.
3. Choix, licences et niveaux de la voix et de la musique.
