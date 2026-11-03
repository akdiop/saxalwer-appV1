# Proposition d'intégration dans l'application (NON implémentée)

Ce document est une proposition. Rien n'est intégré, déployé ou mis en ligne : ni l'app, ni Supabase, ni l'hébergement vidéo ne sont modifiés. Chaque étape demande une validation explicite.

## 1. Où montrer les tutoriels

- **Aide :** dans Paramètres › Aide, une ligne « Tutoriels vidéo » à côté de « Tutoriel » (diaporama existant, `app/tutoriel.tsx`) et de « Questions fréquentes » (`app/faq.tsx`).
- **FAQ :** chaque question liée à une fonction renvoie vers sa vidéo (par exemple « Qu'est-ce que le mode discret ? » vers T07).
- **Liens « Comment ça marche ? » dans les écrans concernés :** une petite icône ⓘ ouvre la vidéo sans quitter l'écran.

| Vidéo | Point d'entrée proposé |
| --- | --- |
| T01 Bienvenue | Fin de l'onboarding (proposée, jamais imposée), Aide |
| T02 Assistante | Fenêtre « Avant de commencer » de `app/chat.tsx` |
| T03 Suivi du cycle | Carte « Configure ton cycle » de `screens/tracker.tsx` |
| T04 Centres de santé | En-tête de `screens/map.tsx` |
| T05 Bibliothèque | En-tête de `screens/library.tsx` |
| T06 Journal | En-tête de `screens/journal.tsx` |
| T07 Confidentialité | `screens/privacy-choices.tsx` et Paramètres › Confidentialité |

## 2. Catalogue (données)

Un fichier statique versionné, `data/tutorialVideos.ts`, suffit au départ. Une table Supabase n'est utile que si l'on veut changer les vidéos sans publier de nouvelle version de l'app.

```ts
type TutorialVideo = {
  id: 'T01' | 'T02' | 'T03' | 'T04' | 'T05' | 'T06' | 'T07';
  version: string;            // ex. '2026-11-03'
  feature: string;            // route liée, ex. '/suivi'
  durationSec: number;
  languages: Array<{
    lang: 'fr' | 'wo' | 'en';
    status: 'brouillon' | 'relu' | 'publié';
    videoUrl: string;         // HLS (.m3u8) ou MP4 hébergé
    lowBandwidthUrl?: string; // MP4 540p
    captionsUrl: string;      // .vtt
    transcript: string;       // texte intégral
  }>;
  thumbnail: string;          // exports/thumbnails/Txx_*.jpg
  steps: string[];            // version illustrée hors ligne (libellés des plans)
};
```

## 3. Lecture et sobriété des données

- **Hébergement :** externe, compatible HLS (Mux, Cloudflare Stream, bucket Supabase Storage ou CDN). Ne pas mettre les vidéos dans le paquet de l'app.
- **Lecture au toucher uniquement :** pas de lecture automatique, et **jamais de son automatique**.
- **Sous-titres :** activés par défaut, désactivables. Transcription affichable sous la vidéo.
- **Petit forfait :** 540p par défaut sur réseau mobile, option « Économie de données » qui propose d'abord la version illustrée.
- **Hors ligne :** version illustrée pas à pas (captures `source/public/captures/` et libellés des plans, quelques centaines de Ko), lisible sans réseau, avec la lecture à voix haute de l'app (mode écoute).
- **Discrétion :** respecter le mode discret (titres neutres, pas de vignette explicite) et le masquage instantané. Ne pas mesurer la lecture sans l'accord « statistiques d'utilisation ».

## 4. Localisation

| Langue | Statut | Étapes |
| --- | --- | --- |
| Français | scripts et SRT prêts, voix à produire | Relecture finale, enregistrement ElevenLabs |
| Wolof | à faire | Traduction humaine, relecture par une locutrice native, voix wolof (voix native enregistrée de préférence, la voix de synthèse wolof étant encore limitée), nouveaux SRT |
| Anglais | facultatif | Traduction, relecture, voix, SRT |

Les libellés incrustés dans l'image sont en français. Pour une version wolof complète, il faut un nouveau rendu : les libellés sont dans `source/capture/tutorials.js` et les écrans peuvent être recapturés avec l'app en wolof. Le pipeline est déjà prêt pour cela.

## 5. Validations avant publication

1. Relecture médicale des formulations de T02, T03 et T05 par une professionnelle de santé.
2. Relecture juridique et confidentialité de T02 (données envoyées à l'IA) et de T07, à refaire si la politique de confidentialité change.
3. Vérification des droits : illustrations du kit (générées par IA, personnages fictifs), voix et musique ElevenLabs (licence commerciale), licence Remotion (voir `README.md`).
4. Recapture et nouveau rendu à chaque changement visible des écrans concernés. Les vidéos sont versionnées.
