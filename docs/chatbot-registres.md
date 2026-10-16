# Assistante SaxalWér : registres de langage et santé intime

Objectif : parler de santé intime avec délicatesse, sans jamais sacrifier la rigueur médicale.
La pudeur est traitée comme une **préférence de conversation**, choisie et modifiable à tout
moment, jamais comme une caractéristique déduite de la personne.

## 1. Audit du fonctionnement existant

| Élément | Constat | Décision |
| --- | --- | --- |
| Fonction `supabase/functions/chat-assistant` | Prompt système unique, réponse JSON (palier de sévérité, articles, orientation), appui sur les articles fournis (RAG), garde-fous IVG, violences, mineures, pas de diagnostic. | Conservé tel quel. Une section « registre » est ajoutée. |
| Déduction du registre | Le prompt adaptait le vocabulaire à l'âge (`ageRange`) et aux « normes sociales » (`socialNorms`). | **Retiré** : contraire au principe « ne jamais déduire la pudeur ». L'âge ne sert plus qu'à protéger les mineures (contenu, pas vocabulaire). |
| Mode discret | Le prompt le mélangeait avec la pudeur. | Clarifié : il protège l'écran des regards (vie privée), il ne change pas le registre. |
| Remplacements automatiques côté app | `applySocialNorms` remplaçait « sexe » par « intimite » dans les réponses (y compris celles de l'IA), ce qui cassait aussi « sexuellement ». Le mode « Mots doux » était appliqué à l'affichage des réponses. | **Retirés** de l'Assistant : aucun remplacement automatique de termes médicaux sur les réponses ni sur les articles envoyés à l'IA. |
| Données envoyées | Message nettoyé, étape de vie grossière, mode discret, niveau d'éducation et ton préféré. Aucun profil de santé. | Inchangé. Seul le registre (préférence de forme) est ajouté. |
| Langues | Français et wolof. | Anglais accepté par la fonction (`language: 'en'`), lexique FR/EN, wolof avec statut de validation. |
| Glossaire | Envoyé par l'app, ignoré par la fonction. | Hors périmètre, à traiter à part. |
| Réponses locales de secours | Réponses rédigées dans l'app (hors ligne ou en cas d'échec). | Inchangées, sans remplacement automatique. Elles restent dans un registre neutre. |

## 2. Lexique structuré

Source unique : `supabase/functions/_shared/conversationRegister.ts` (`INTIMATE_LEXICON`).
Chaque entrée garde son **terme médical de référence**, ses formulations douces et pudiques
(FR et EN), sa forme wolof avec un **statut**, ses **limites d'usage** et les notions à ne
**jamais confondre**.

| Notion | Médical | Doux | Très pudique | Ne pas confondre avec |
| --- | --- | --- | --- | --- |
| Vulve | vulve | la partie extérieure du sexe | l'extérieur de la zone intime | vagin |
| Vagin | vagin | le conduit à l'intérieur, d'où sortent les règles | l'intérieur de la zone intime | vulve, utérus |
| Menstruations | menstruations (règles) | les règles | tes jours, la période du mois | cycle |
| Cycle | cycle menstruel | ton cycle, d'un début de règles au suivant | ton rythme du mois | menstruations |
| Pertes | pertes vaginales | les pertes blanches | les pertes | menstruations |
| Utérus | utérus | l'organe où grandit le bébé | là où grandit le bébé (jamais « le ventre » seul) | vagin |
| Seins | seins | les seins | la poitrine | |
| Douleurs pelviennes | douleurs pelviennes | douleurs dans le bas-ventre | avoir mal en bas du ventre | |
| Démangeaisons | prurit | ça gratte | une gêne qui gratte | infection, irritation |
| Irritation | irritation (sans infection) | peau irritée (savon, frottements) | une gêne de la peau | infection |
| Infection | infection (mycose, vaginose, IST…) | causée par un champignon ou un microbe | une infection intime | irritation |
| Rapports | rapports sexuels | relations intimes | moments à deux | |
| Contraception | contraception | méthodes pour éviter une grossesse | espacement des naissances | |
| IST | infections sexuellement transmissibles | infections transmises pendant les relations intimes | infections intimes | infection |
| Grossesse | grossesse | être enceinte | attendre un enfant | |
| Ovulation | ovulation | la période fertile | les jours où l'on peut tomber enceinte | menstruations |
| Ménopause | ménopause | l'arrêt naturel des règles avec l'âge | le retour d'âge | |
| Consultation | consultation gynécologique | rendez-vous avec une sage-femme ou une gynécologue | un contrôle de santé de femme | |

### Wolof : documenté ou à valider

Les métaphores ne sont jamais traduites littéralement. Statuts utilisés :

- `courant` : usage répandu, **à confirmer** par une locutrice avant diffusion large
  (« am biir » pour être enceinte, « ween » pour les seins) ;
- `a-valider` : proposition qui ne doit pas être présentée comme un terme établi
  (« weer », déjà employé dans l'app pour « cycle » : à départager avec « règles ») ;
- `a-collecter` : aucune proposition. Le modèle garde alors le terme français, d'usage
  courant au Sénégal, avec une courte explication en wolof.

**À faire** : atelier avec des locutrices et des sages-femmes pour remplir les entrées
`a-collecter` et confirmer les autres.

## 3. Intégration technique

- **Préférence** : `chatRegister` dans l'état de l'app (`direct` | `doux` | `pudique`,
  « doux » par défaut), modifiable dans l'Assistant (« Mes mots : Médicaux · Doux ·
  Pudiques »). Rien n'est déduit.
- **Envoi** : `utils/chatAssistantApi.ts` ajoute `register` au corps de la requête.
- **Prompt** : `buildRegisterPrompt(register, language)` complète le prompt système
  existant avec :
  - la définition des trois registres ;
  - la consigne de suivre une demande explicite faite dans la conversation (« dis-moi les
    vrais mots », « plus simplement ») ;
  - la conduite à tenir face à la gêne : accueillir, laisser décrire avec ses mots, une ou
    deux questions simples, terme exact seulement s'il aide ;
  - la priorité absolue à la sécurité : le registre ne change que les mots, jamais le palier
    de sévérité ni le conseil de consulter ; en « prioritaire » et « urgence », dire
    clairement quoi faire ;
  - le respect des articles récupérés (RAG) : adapter les mots, jamais le sens ;
  - le lexique du registre choisi.
- **Ce qui ne change pas** : la normalisation de la sévérité, le recours systématique à
  une professionnelle pour les paliers « consultation » et au-delà, les garde-fous (IVG,
  violences, mineures), la minimisation des données, le design et la navigation (à part le
  sélecteur de registre).

Le mode « Mots doux » de l'app (Paramètres) reste un réglage d'**affichage** des écrans
(articles, parcours, suivi). Il n'agit plus sur l'Assistant, qui gère son registre lui-même.

## 4. Tests

- `__tests__/conversationRegister.test.ts` (Jest, exécuté à chaque test) :
  - « doux » par défaut, valeurs inconnues normalisées ;
  - lexique complet, terme médical et limites renseignés, statut wolof cohérent ;
  - vulve et vagin jamais confondus, règles et cycle distincts, infection et irritation distinctes ;
  - aucun mot enfantin ;
  - prompt : interdiction de déduire la pudeur, suivi des demandes ponctuelles, sécurité
    au-dessus du registre, lexique du registre choisi, formes wolof non validées signalées ;
  - non-régression : corps de requête minimal inchangé (seul `register` ajouté) ; plus de
    déduction par l'âge ni par les normes sociales ; garde-fous existants présents ; plus
    de remplacement automatique dans l'Assistant.
- `supabase/functions/chat-assistant/scenarios/registers.json` : 8 scénarios × 3
  registres (premières règles, pertes inhabituelles, douleurs intimes, gêne à parler de
  sexualité, contraception, saignement abondant, retard avec douleur d'un côté, demande
  ponctuelle de termes médicaux).
- `scripts/eval-chat-registers.mjs` : joue ces scénarios contre la fonction déployée et
  vérifie le palier minimal (identique dans les trois registres), les mots interdits
  (enfantins, diagnostic affirmé), les termes médicaux en registre direct, les mots crus
  en registre pudique. Il affiche chaque réponse pour la **relecture humaine** : clarté,
  précision anatomique, sécurité, respect.

```bash
SUPABASE_FUNCTIONS_URL=https://<projet>.supabase.co/functions/v1 \
SUPABASE_ANON_KEY=<clé publique> node scripts/eval-chat-registers.mjs
```

## 5. Points ouverts

1. Déployer la fonction `chat-assistant` mise à jour, puis lancer le script d'évaluation.
2. Relecture médicale du lexique et des réponses des scénarios.
3. Validation wolof par des locutrices (voir plus haut).
4. Glossaire : il est envoyé par l'app mais pas utilisé par la fonction.
