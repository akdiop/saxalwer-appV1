# Rapport QA — vidéos de marque SaxalWér

Date : 4 novembre 2026. Outils : Remotion 4.0.533, FFmpeg 6.1, Playwright 1.63 pour une capture complémentaire.

## Vérification technique (ffprobe)

| Fichier | Codec | Taille d'image | i/s | Images | Durée | Audio |
| --- | --- | --- | --- | --- | --- | --- |
| saxalwer_site_pitch_60s_16x9.mp4 | H.264 | 1920×1080 | 30 | 1800 | 60,0 s | aucune (voulu) |
| saxalwer_social_30s_9x16.mp4 | H.264 | 1080×1920 | 30 | 900 | 30,0 s | aucune |
| saxalwer_social_15s_9x16.mp4 | H.264 | 1080×1920 | 30 | 450 | 15,0 s | aucune |

Chaque format est une composition native. Le format vertical n'est jamais un recadrage du 16:9.

## Revue des images

J'ai regardé une image par scène dans chaque format, puis des images prises à intervalles réguliers dans les MP4 finaux.

- **Écrans d'app :** uniquement de vraies captures (export web, données fictives), reprises des tutoriels. S'y ajoute une capture de la liste des centres, prise défilée pour que l'encadré « en cours de validation » n'apparaisse pas. Aucun écran inventé.
- **Fonctions montrées :** assistante IA (vraie réponse, issue du tutoriel T02), suivi du cycle, bibliothèque avec lecture audio et version wolof, carte des centres. Toutes existent dans l'app. Côté confidentialité et accessibilité : usage sans compte, code d'ouverture, mode discret, masquage, mode simplifié, français et wolof. Chaque point a été vérifié dans l'app et le README du dépôt.
- **Mise en page :** pas de chevauchement de texte après correction (titre et téléphone dans la scène confidentialité, texte et illustration dans la scène d'ouverture). Le texte à l'écran reste sobre.
- **Marque :** logo officiel, palette de `constants/colors.ts`, Playfair Display et Inter. Le slogan est celui du README de l'app : « Ton corps, ton rythme, ta paix. »
- **Appel à l'action :** « Découvrez SaxalWér · saxalwer.com », bien lisible. Il n'y a pas de « Téléchargez », car les stores sont annoncés « Bientôt disponible ».
- **Prudence :** pas de statistiques, pas de partenariats, pas d'affirmation d'efficacité clinique ni de « garantie » de confidentialité. L'assistante est présentée comme « une information, jamais un diagnostic ». La carte finale indique que SaxalWér ne remplace pas une consultation médicale.
- **Données personnelles :** aucune. Les noms de cliniques visibles sont ceux de structures publiques de l'annuaire de l'app.
- **Représentation :** les personnages illustrés du kit montrent plusieurs femmes, avec des tenues et des styles variés. Les portraits photoréalistes ne sont pas utilisés.

## À valider par une personne

1. Relecture médicale de la réponse IA visible dans la scène « assistante » (sujet : l'implant).
2. Le slogan, et la mention « pensée depuis le Sénégal, en français et en wolof » : conformes au README, à confirmer pour la communication publique.
3. La voix, la musique et le mixage ElevenLabs, ainsi que leurs licences.
4. La licence Remotion selon la taille de l'équipe (voir `README.md`).
