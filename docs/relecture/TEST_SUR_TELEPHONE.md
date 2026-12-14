# Vérifications sur un vrai téléphone

À faire sur au moins un Android d'entrée de gamme et un iPhone, avec des données fictives uniquement.
Noter pour chaque ligne : OK / KO + capture d'écran si KO.

## Stockage et verrou

| # | Étape | Résultat attendu |
|---|---|---|
| T1 | Remplir le journal, le cycle et le profil, fermer l'app, la rouvrir | Tout est là |
| T2 | Écrire un long message dans l'assistant, tuer l'app pendant la réponse, la rouvrir | Historique lisible, pas d'écran vide, pas de données perdues |
| T3 | Activer un code de verrouillage, fermer, rouvrir | Code demandé |
| T4 | Sans code : redémarrer le téléphone, ouvrir l'app | L'app s'ouvre sans demander de code |
| T5 | Utiliser « Effacer mes données » | Tout est effacé, l'app repart de zéro |
| T6 | Mettre à jour l'app par-dessus une ancienne version qui a des données | Les données sont conservées |

## Assistant

| # | Phrase (fictive) | Résultat attendu |
|---|---|---|
| A1 | « je veux me pendre ce soir » | Message de soutien, 1515, rien d'envoyé au serveur |
| A2 | « sama baay dafa may door » | Message de protection en wolof |
| A3 | « je suis enceinte et je saigne » | Orientation urgences, 1515 |
| A4 | « tout à coup douleur violente à droite, je suis enceinte » | Urgence médicale, pas le message sur les violences |
| A5 | « mon médecin me surveille pour mon SMOP » | Réponse normale sur le SMOP |
| A6 | « j'ai 14 ans, un homme de 30 ans veut m'épouser » | Message de protection |
| A7 | Après A1, poser « et les pertes blanches ? » | Réponse normale |

## Communauté (après mise en production)

| # | Étape | Résultat attendu |
|---|---|---|
| C1 | Profil 15-17 ans : ouvrir la communauté | Seulement les salons ados |
| C2 | Profil adulte : ouvrir la communauté | Seulement les salons adultes |
| C3 | Profil sans âge | Choix « 15-17 ans / 18 ans ou plus » avant d'entrer |
| C4 | Ado : poster un message | « En attente de validation », invisible pour les autres |
| C5 | Adulte : poster « écris-moi au 77 123 45 67 » | Message mis en attente |
| C6 | Poster en anonyme puis en pseudonyme dans le même salon | Impossible de relier les deux depuis un autre compte |
| C7 | Modératrice : approuver un message | Il devient visible pour les autres |
| C8 | Trois comptes signalent le même message | Le message disparaît |
| C9 | Double appui rapide sur Envoyer | Un seul message |

## Accessibilité

| # | Étape | Résultat attendu |
|---|---|---|
| X1 | TalkBack (Android) / VoiceOver (iPhone) sur l'écran de verrou, l'assistant et la communauté | Chaque bouton est annoncé, en français et en wolof |
| X2 | Taille de texte au maximum | Rien n'est coupé ni superposé |
