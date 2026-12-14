import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { colors } from '@/constants/colors';

import { useApp } from '../context/appcontext';
import ScreenHeader from '../components/ScreenHeader';
import { SW, SwHero } from '../components/ui/SamaWer';

type FaqQuestion = {
  q: string;
  a: string;
};

type FaqCategory = {
  category: string;
  icon: 'shield' | 'flower' | 'sparkles' | 'message' | 'phone' | 'heart';
  color: string;
  questions: FaqQuestion[];
};

const BASE = {
  beige: colors.beige,
  deepGreen: colors.deepGreen,
  terracotta: colors.terracotta,
  copper: colors.copper,
  cocoa: colors.cocoa,
  gold: colors.gold,
  sage: '#7A8C5A',
  white: colors.white,
};

const FAQ_ITEMS: Record<'fr' | 'wo', FaqCategory[]> = {
  fr: [
    {
      category: 'Confidentialité & Sécurité',
      icon: 'shield',
      color: BASE.deepGreen,
      questions: [
        {
          q: 'Mes données sont-elles vraiment sécurisées ?',
          a: "Oui, toutes vos données sont stockées localement sur votre téléphone. Aucune information n'est envoyée à des serveurs externes. Le mode discret ajoute une couche supplémentaire de protection en masquant visuellement vos informations sensibles.",
        },
        {
          q: "Qu'est-ce que le mode discret ?",
          a: "Le mode discret floute automatiquement toutes vos données personnelles (journal, historique, favoris). Activez-le d'un simple tap sur l'icône d'œil en bas à droite pour protéger votre vie privée si quelqu'un regarde votre écran.",
        },
        {
          q: 'Qui peut voir mon journal intime ?',
          a: "Personne. Votre journal est stocké uniquement sur votre appareil, jamais transmis ailleurs. Même nous, les créateurs de SaxalWér, ne pouvons pas y accéder. C'est votre espace sacré et privé.",
        },
        {
          q: 'Les témoignages affichés dans « Voix de la communauté » sont-ils anonymes ?',
          a: "Oui. Aucun prénom n'est affiché — seulement un rôle général, un âge et une ville. L'ordre des témoignages change aussi à chaque visite. Si vous partagez votre propre témoignage, il est traité de la même façon avant publication.",
        },
        {
          q: 'Mes échanges avec l’assistant IA sont-ils conservés ou partagés ?',
          a: "Votre conversation reste sur votre téléphone. Les messages transitent par un service sécurisé uniquement pour générer la réponse, sans être associés à votre identité ni conservés à des fins commerciales. Aucune donnée n'est vendue ni partagée avec des tiers.",
        },
        {
          q: 'Comment supprimer mes données de l’application ?',
          a: 'Dans l’onglet Parcours, tout en bas de la page, touchez « Effacer mes données et quitter ». Cela supprime définitivement votre journal, votre historique et vos préférences de cet appareil — l’action est irréversible.',
        },
        {
          q: 'Y a-t-il un âge minimum pour utiliser SaxalWér ?',
          a: "SaxalWér s'adresse à toute personne concernée par la santé reproductive, y compris les adolescentes qui découvrent leurs premières règles. Le contenu s'adapte à l'âge indiqué, et les sujets sensibles restent toujours présentés avec dignité et sans jugement.",
        },
        {
          q: 'Puis-je protéger l’application avec un code secret ?',
          a: "Oui. Dans Menu > Paramètres > Code d’ouverture, active un code à 4 chiffres qui te sera demandé à chaque ouverture — utile si ton téléphone est partagé.",
        },
        {
          q: 'Puis-je exporter ou sauvegarder mes données ?',
          a: "Oui, depuis Menu > Paramètres > Sauvegarder mes données : un fichier de sauvegarde est généré, à conserver ou transférer sur un nouvel appareil. Ce fichier n'est pas chiffré une fois partagé — choisis un moyen de partage que tu contrôles, pas un groupe public.",
        },
      ],
    },
    {
      category: 'Santé Sexuelle & Reproductive',
      icon: 'flower',
      color: BASE.sage,
      questions: [
        {
          q: "C'est quoi la santé sexuelle et reproductive (SSR) ?",
          a: "La SSR concerne tout ce qui touche à votre bien-être physique, émotionnel et social lié à la sexualité et à la reproduction. Cela inclut les cycles menstruels, la contraception, la grossesse, la fertilité, la ménopause, mais aussi le droit de vivre sa sexualité de manière libre, informée et respectée. Ce n'est pas seulement l'absence de maladie — c'est un état de bien-être global.",
        },
        {
          q: "Pourquoi c'est important d'en parler ?",
          a: "Au Sénégal, la SSR reste souvent un sujet tabou. Pourtant, s'informer est un droit fondamental. Connaître son corps, comprendre ses cycles, savoir quelles méthodes de contraception existent, ou reconnaître les signes d'une grossesse à risque peut sauver des vies. SaxalWér existe pour briser ces silences avec douceur et dignité.",
        },
        {
          q: 'Est-ce que la SSR concerne seulement les femmes mariées ?',
          a: "Non, absolument pas. La SSR concerne toutes les femmes, quel que soit leur âge, leur statut marital ou leur situation de vie. Une adolescente qui découvre ses premières règles, une femme célibataire qui souhaite se protéger, ou une grand-mère en ménopause — toutes méritent des informations fiables et un accompagnement respectueux.",
        },
        {
          q: 'Comment parler de SSR à ma fille ou à une jeune proche ?',
          a: "Commencez par des conversations simples et ouvertes, sans jugement. Vous pouvez utiliser les articles de la bibliothèque SaxalWér comme point de départ — ils sont rédigés dans un langage accessible et bienveillant. L'important est de créer un espace de confiance où elle se sent libre de poser des questions.",
        },
        {
          q: 'Existe-t-il des méthodes de contraception accessibles au Sénégal ?',
          a: "Oui, plusieurs méthodes sont disponibles : pilules, injections, implants, dispositifs intra-utérins (DIU/stérilet), préservatifs, et méthodes naturelles. Leur disponibilité varie selon les régions et les centres de santé. Consultez la carte des centres dans SaxalWér pour trouver un point d'accès près de chez vous, ou parlez-en avec un professionnel de santé.",
        },
        {
          q: "Qu'est-ce que l'orientation santé dans SaxalWér ?",
          a: "C'est un parcours confidentiel de quelques questions qui évalue vos besoins de santé reproductive de manière personnalisée. Il vous oriente vers les ressources (articles, centres, conseils) les plus adaptées à votre situation, sans jamais porter de jugement. Vos réponses restent 100% privées sur votre téléphone.",
        },
        {
          q: "Je vis une situation difficile liée à ma santé reproductive. SaxalWér peut-il m'aider ?",
          a: "SaxalWér vous offre un espace sûr et discret pour vous informer. L'Orientation Sensible prend en compte les situations délicates (pressions familiales, violences, accès limité aux soins) et vous propose un accompagnement adapté. En cas d'urgence, la page Urgence vous connecte directement à des lignes d'écoute et centres d'aide disponibles 24h/24.",
        },
        {
          q: "Les infections sexuellement transmissibles (IST), c'est quoi exactement ?",
          a: "Les IST sont des infections transmises lors de rapports sexuels non protégés. Les plus courantes incluent la chlamydia, la gonorrhée, la syphilis, le VIH/SIDA et l'hépatite B. Beaucoup sont silencieuses (aucun symptôme visible) mais peuvent avoir des conséquences graves si elles ne sont pas traitées. Le dépistage régulier et l'utilisation de préservatifs sont les meilleurs moyens de prévention.",
        },
        {
          q: 'À quel âge devrait-on commencer à consulter un gynécologue ?',
          a: "Il n'y a pas d'âge strict, mais une première consultation est recommandée dès les premières règles, ou dès qu'on a des questions sur son corps, sa sexualité ou la contraception. Au Sénégal, les sage-femmes sont aussi des interlocutrices de confiance pour la santé reproductive. N'attendez pas d'avoir un problème pour consulter — la prévention est précieuse.",
        },
        {
          q: "Je n'ai pas accès à un médecin spécialisé. Que faire ?",
          a: "SaxalWér peut vous aider à trouver le centre de santé le plus proche grâce à la carte interactive (centres à travers tout le Sénégal). Les sage-femmes, infirmières et agents communautaires de santé sont aussi des ressources précieuses. En attendant, nos articles vous fournissent des informations fiables et vérifiées pour mieux comprendre votre situation.",
        },
        {
          q: "Quelle est la différence entre « Orientation » et « Orientation Sensible » ?",
          a: "L'Orientation évalue vos besoins généraux de santé reproductive pour vous proposer des ressources adaptées. L'Orientation Sensible va plus loin : elle prend en compte des situations délicates (pressions familiales, violences, accès limité aux soins) pour vous orienter vers un accompagnement approprié, toujours en toute confidentialité.",
        },
        {
          q: "Ai-je besoin de l'accord de mon mari pour utiliser une contraception ?",
          a: "Non, selon la loi n° 2005-18 du 5 août 2005 relative à la santé de la reproduction. Toute personne décide librement des questions de santé de la reproduction qui la concernent (article 9) et peut choisir sa méthode, si elle est autorisée (article 1). Le texte ne prévoit aucune autorisation du conjoint. En parler ensemble peut aider, mais la décision vous appartient.",
        },
        {
          q: "Le soignant peut-il parler de ma consultation à ma famille ?",
          a: "Non. Aucune information vous concernant ne peut être divulguée sans votre autorisation expresse (article 11 de la loi n° 2005-18). Vous pouvez aussi demander à voir les informations que le centre détient sur vous.",
        },
        {
          q: "Je suis jeune et pas mariée. Un centre de santé peut-il refuser de me recevoir ?",
          a: "La loi n° 2005-18 garantit le droit à la santé de la reproduction sans discrimination liée à l'âge ou à la situation matrimoniale (articles 3 et 10), et cite la santé des adolescentes parmi les services (article 4). Elle ne fixe pas d'âge minimum. Si on vous refuse, essayez un autre centre de santé ou un centre conseil adolescents.",
        },
        {
          q: "Que dit la loi sur les violences sexuelles ?",
          a: "Toutes les formes de violences, de sévices sexuels et de traitements inhumains ou dégradants sont sanctionnées (article 13 de la loi n° 2005-18). La loi protège contre le viol, les agressions et le harcèlement sexuels. Si vous en êtes victime, allez vite dans un centre de santé : les soins et un certificat médical protègent votre santé et vos droits, même si vous ne portez pas plainte tout de suite.",
        },
        {
          q: "J'ai des saignements après une fausse couche ou un avortement. Ai-je le droit d'être soignée ?",
          a: "Oui. Les soins après avortement font partie des services prévus par la loi n° 2005-18 (article 4), et l'accès aux soins est garanti sans discrimination (article 10). Saignements abondants, fièvre ou fortes douleurs : allez immédiatement dans un centre de santé, c'est une urgence.",
        },
      ],
    },
    {
      category: "Utilisation de l'App",
      icon: 'sparkles',
      color: BASE.terracotta,
      questions: [
        {
          q: 'Comment modifier mon parcours (âge, besoins) ?',
          a: `Allez dans l'onglet "Parcours", puis sélectionnez "Changer Mon Parcours". Vous pourrez mettre à jour votre tranche d'âge et vos besoins de santé pour recevoir du contenu adapté.`,
        },
        {
          q: "L'assistant IA peut-il remplacer un médecin ?",
          a: "Non, jamais. L'assistant SaxalWér fournit des informations générales éducatives, mais ne pose aucun diagnostic. En cas de symptômes ou questions médicales, consultez toujours un professionnel de santé.",
        },
        {
          q: 'Comment retrouver mes articles favoris ?',
          a: `Tous vos articles sauvegardés sont accessibles dans l'onglet "Parcours", section "Mes Favoris". Tapez sur le cœur d'un article pour le sauvegarder.`,
        },
        {
          q: 'Le tracker de cycle est-il une méthode de contraception ?',
          a: 'Non. Le tracker vous aide à mieux comprendre votre cycle, mais il ne doit PAS être utilisé comme seule méthode contraceptive. Consultez la section Contraception pour des méthodes fiables.',
        },
        {
          q: 'Le chatbot comprend-il et répond-il en wolof ?',
          a: "Oui. Écrivez-lui simplement en wolof (ou passez la langue de l'app en wolof) : il détecte automatiquement la langue de votre message et répond dans la même langue, y compris pour les questions sur des symptômes.",
        },
        {
          q: 'Qu’est-ce que la fiche de consultation, et comment l’envoyer à mon médecin ?',
          a: "Pendant une conversation avec le chatbot, vous pouvez lister vos symptômes ou vos doutes ; SaxalWér génère alors une fiche PDF claire et récapitulative que vous pouvez imprimer, partager ou montrer directement à un professionnel de santé lors de votre consultation. Retrouvez-la ensuite dans SamaWér > Mes fiches synthétiques.",
        },
        {
          q: 'Comment personnaliser mon tableau de bord (Accès rapide) ?',
          a: "Sur l'écran d'accueil, touchez « Personnaliser » au-dessus des cartes d'Accès rapide : vous pouvez ajouter, retirer ou réordonner les raccourcis (bibliothèque, cycle, chat…). Un appui long sur une carte ouvre aussi ce réglage. Par défaut, les cartes proposées correspondent à la situation choisie lors de votre parcours.",
        },
        {
          q: 'Comment fonctionne le filtre « Étape de vie » dans la bibliothèque ?',
          a: "Dans la Bibliothèque, ce filtre regroupe les articles selon votre situation réelle (par curiosité, mon cycle, contraception, grossesse, projet bébé, post-partum, ménopause, santé générale) plutôt que par tranche d'âge. Vous pouvez le changer à tout moment, indépendamment de ce que vous avez indiqué à l'inscription.",
        },
        {
          q: 'À quoi sert « Mon contexte » ?',
          a: "C'est un espace qui regroupe vos réglages de vie, d'apprentissage et de confidentialité (niveau de lecture, situation personnelle, préférences sensibles) pour que le contenu proposé vous corresponde mieux, sans avoir à tout ressaisir ailleurs.",
        },
        {
          q: 'Comment gérer mes notifications ?',
          a: "Touchez la cloche en haut de l'écran d'accueil, ou passez par le menu (trois traits) puis « Notifications ». Vous pouvez y choisir les rappels que vous voulez recevoir (suivi de cycle, article du jour, conseils) et à quelle fréquence, ou tout désactiver.",
        },
      ],
    },
    {
      category: 'Langues & Accessibilité',
      icon: 'message',
      color: BASE.copper,
      questions: [
        {
          q: "Puis-je changer la langue de l'application ?",
          a: `Oui, SaxalWér est disponible en Français et en Wolof. Vous pouvez modifier la langue avec le bouton FR / WO de l’accueil, ou dans Menu > Paramètres > Langue.`,
        },
        {
          q: 'Y a-t-il une version audio pour celles qui ne lisent pas ?',
          a: "Oui. Chaque article et chaque message du chatbot peuvent être lus à voix haute : activez le Mode écoute dans Menu > Paramètres, ou touchez l'icône haut-parleur sur un article. La voix s'adapte à la langue choisie, français ou wolof.",
        },
        {
          q: 'Qu’est-ce que le mode « explications simples » ?',
          a: "Quand votre niveau de lecture est réglé sur « simple » (dans votre contexte / profil), les mots médicaux ou compliqués des articles s'affichent soulignés : touchez-les pour voir une explication courte, dans un langage de tous les jours, en français ou en wolof.",
        },
        {
          q: 'Quelle est la différence entre Mode Complet et Mode Simplifié ?',
          a: "Le Mode Complet donne accès à toutes les rubriques, filtres et détails. Le Mode Simplifié réduit l'interface à l'essentiel — gros boutons, peu de texte, audio mis en avant — pensé pour les personnes qui lisent peu ou pas du tout. Changez de mode à tout moment dans Menu > Paramètres > Mode simplifié.",
        },
      ],
    },
    {
      category: 'Urgences & Aide',
      icon: 'phone',
      color: BASE.gold,
      questions: [
        {
          q: "Où trouver de l'aide en urgence ?",
          a: `La page "Urgence" (accessible depuis le menu) contient tous les numéros d'urgence, centres de santé et lignes d'écoute disponibles 24h/24. Vous y trouverez aussi des ressources contre les violences.`,
        },
        {
          q: 'Les médecins listés acceptent-ils les assurances ?',
          a: 'La plupart des professionnels listés dans notre répertoire acceptent les assurances. Cette information est indiquée sur chaque fiche médecin. En cas de doute, appelez directement le cabinet.',
        },
      ],
    },
    {
      category: 'À Propos de SaxalWér',
      icon: 'heart',
      color: BASE.terracotta,
      questions: [
        {
          q: 'Que signifie "SaxalWér" ?',
          a: `En Wolof, "Saxal" signifie "prendre soin" et "Wér" signifie "corps/santé". SaxalWér est donc votre espace pour prendre soin de votre santé reproductive avec douceur et dignité.`,
        },
        {
          q: 'Qui a créé cette application ?',
          a: "SaxalWér a été créée par Aïdalaye DIOP, pour les femmes du Sénégal : rendre l'information en santé sexuelle et reproductive claire, fiable et accessible à toutes.",
        },
        {
          q: "Comment puis-je contribuer à améliorer l'app ?",
          a: 'Vos retours sont précieux ! Allez dans Menu > Paramètres > Donner un avis pour partager vos idées, signaler des bugs ou proposer de nouvelles fonctionnalités. Vous co-construisez SaxalWér avec nous.',
        },
        {
          q: 'Le contenu est-il vérifié par des professionnels de santé ?',
          a: "Les articles s'appuient sur des sources médicales reconnues, citées en bas de chaque article. Certains contenus récents affichent le statut « Vérification en cours » le temps d'être relus par des professionnels de santé partenaires — ce statut disparaît une fois la relecture terminée.",
        },
        {
          q: 'Puis-je utiliser SaxalWér sans connexion internet ?',
          a: "La bibliothèque, le glossaire, la carte des centres de santé, votre journal, votre cycle et vos favoris restent accessibles hors connexion, car tout est stocké sur votre téléphone. L'assistant IA (et la transcription des messages vocaux) a besoin d'internet pour fonctionner ; la Communauté, elle, met vos messages en attente et les envoie dès que la connexion revient.",
        },
      ],
    },
  ],
  wo: [
    {
      category: 'Sutura ak Kàràngë',
      icon: 'shield',
      color: BASE.deepGreen,
      questions: [
        {
          q: 'Ndax sama xibaarkat yooyu am na kàràngë ?',
          a: 'Waaw, lépp sa xibaarkat doxal na ci sa téléphone bi rekk. Xamunu kenn. Mode discret bi ëpp na ci sutura bu gën a baax, mu nëbb sa xibaarkat.',
        },
        {
          q: 'Lu tax mode discret bi ?',
          a: 'Mode discret bi dafa blur automatiquement lépp sa xibaarkat yu bëri solo (journal, historique, favoris). Jëfandil ko bu fekkee ku nekk dafa xoolal sa écran.',
        },
        {
          q: 'Kan moo man a xool sama journal intime ?',
          a: 'Kenn. Sa journal bi dafay des ci sa téléphone bi rekk, du ñu ko yónnee fenn. Waaye ñunu, ñi defar SaxalWér, du ñu man a gis. Sa boppu la, sutura bu mat.',
        },
        {
          q: 'Ndax témoignages yi ci « Voix de la communauté » sutura la ?',
          a: 'Waaw. Amul tur bu feeñ — rekk benn rôle général, at ak dëkk. Ndogalin témoignages yi dafay soppiku itam bu nekk ngay dellusi. Su nga wax sa témoignage boppam, ñu jëfandikoo ko ci fan bu mel noonu balaa mu feeñ.',
        },
        {
          q: 'Ndax waxtaan ak assistant IA bi dañuy denc ko walla partager ko ?',
          a: 'Sa waxtaan dafay des ci sa téléphone bi. Message yi dañuy jaar ci service bu sutura rekk ngir defar tontu bi, te du ñu ko jàppale ak sa identité walla denc ko ngir commerce. Amul xibaar bu ñu jaay walla partager ak ñeneen.',
        },
        {
          q: 'Naka laa man a far sama données ci application bi ?',
          a: 'Dem ci onglet Parcours, ci suuf page bi, bët ci « Far sama xibaar te génn ». Loolu dafay far ba fàww sa journal, sa historique ak sa préférences ci téléphone bi — jëf boobu du ñu ko man a delloosi.',
        },
        {
          q: 'Ndax am na at bu ndaw ngir jëfandikoo SaxalWér ?',
          a: 'SaxalWér jëm ci ku ci lépp lu jëm ci wér-gu-yaram bu jur, li ci bokk xale yu njëkk gis seen weer yi. Contenu bi dafay dëppóo ak at bi nga wax, te sujet yu am solo yépp dañuy feeñ ci teraanga te bu ñu ci àtte.',
        },
        {
          q: 'Ndax mën naa aar application bi ak kod bu nëbbu ?',
          a: 'Waaw. Ci Menu > Paramètres > Code bu ubbi app bi, defaral kod bu 4 chiffres, dinañu la ko laaj bu nekk ngay ubbi app bi — sutura bu am solo su fekkee sa téléphone bokk nañu ko.',
        },
        {
          q: 'Ndax mën naa export walla sauvegarder sama xibaar yi ?',
          a: 'Waaw, dem ci Menu > Paramètres > Export sama xibaar yi : fichier bu sauvegarde dina defar, ngir denc ko walla yónnee ko ci téléphone bu bees. Fichier bii du chiffré bu nga ko partager — tànnal fan bu nga wóolu, bul ko def ci group public.',
        },
      ],
    },
    {
      category: 'Wéeru Yaram — Santé Sexuelle ak Reproductive',
      icon: 'flower',
      color: BASE.sage,
      questions: [
        {
          q: 'Lan la SSR (Santé Sexuelle et Reproductive) mooy ?',
          a: 'SSR mooy lépp lu aar sa yaram, sa xol ak sa dund bu nekk ci wàllu sexualité ak jur. Ci biir am na weer yi, contraception, tur, fertilité, ménopause, ak sa sañ-sañ ngir dund sa sexualité ak sutura, xam-xam ak njàmbaar. Du malaadi rekk — mooy nekk wéer ci yaram boppam.',
        },
        {
          q: 'Lu tax war nañu wax ci ?',
          a: 'Ci Senegaal, SSR dafa sax tabou. Waaye xam-xam mooy sañ-sañ bu am solo. Xam sa yaram, dégg sa weer yi, xam methodes contraception yi, walla gis mandarga yi ci tur bu am risque — lépp loolu man na aar dundël. SaxalWér nekk na foofu ngir tëral yi ci kaw ndànk ak njàmbaar.',
        },
        {
          q: 'Ndax SSR dafa aar jigéen ju seyee rekk ?',
          a: 'Deedeet. SSR aar na jigéen yépp, bu dul xam ndax am nañu sey, lu ñu am at, walla naka dund bi. Xale bu njël bu gis weer gi ci awal, jigéen ju seyul ju bëgg a aar boppam, walla maam ju am ménopause — ñépp war nañu am xibaarkat yu dëgër ak dimbali bu am njàmbaar.',
        },
        {
          q: 'Naka laa man a wax ci SSR ak sama doom walla jigéen ju ndaw ?',
          a: 'Tambali ak waxtan yu yomb te bul xëy ci. Mën nga jëfandikoo articles yi ci bibliothèque SaxalWér — bindees nañu ci làkk bu leer te bu am xel-faju. Lu am solo mooy defar gox bu am deglu te mu neex ko laaj.',
        },
        {
          q: 'Am na méthodes contraception yu am ci Senegaal ?',
          a: 'Waaw, am na bëri : pilules, injections, implants, stérilet (DIU), capotes, ak méthodes naturelles. Nekk nañu ci centres de santé yu bëri. Xoolal carte yi ci SaxalWér ngir gis centre bu jege sa wàllu, walla waxal ak professionnel santé.',
        },
        {
          q: 'Lan la orientation santé ci SaxalWér ?',
          a: 'Mooy yoon bu sutura bu am ay laaj ngir sàmm sa besoins ci SSR bu baax. Dina la yónne ci xibaarkat yi (articles, centres, digalante) yu gën a baax ak sa boppam, te du xëy ci keneen. Sa tontu yi doxal na ci sa téléphone bi rekk.',
        },
        {
          q: 'Dinaa ci dimbali su fekkee dama nekk ci jafe-jafe ?',
          a: 'SaxalWér jox la gox bu aar te bu sutura ngir xam-xam. Orientation Sensible bi xam na ay jafe-jafe yu am solo (pression ci wàll kër, violence, jèle ci soins bu àmm) te dina la yónne ci dimbali bu baax. Su fekkee urgence, page Urgence bi dina la joxe numéros ak centres yu dimbali 24h/24.',
        },
        {
          q: 'IST (Infections Sexuellement Transmissibles) lan la ?',
          a: 'IST mooy infections yu ñu jële ci rapport sexuel bu dul protéger. Yu gën a am na : chlamydia, gonorrhée, syphilis, VIH/SIDA ak hépatite B. Bëri ci ñoom amul mandarga bu gis waaye man nañu am jafe-jafe bu am solo su dul safarawaat. Dépistage bu yàgg ak capotes mooy gën a baax ngir aar boppam.',
        },
        {
          q: 'Ban at laa war a dëkk ci gynécologue ?',
          a: 'Amul at bu mat, waaye consultation bu awal dafa baax lu ko weer gi nekk ci awal, walla su fekkee laaj am nga ci sa yaram, sa sexualité walla contraception. Ci Senegaal, sage-femmes yi ëpp nañu nekk ki nga man a deglu ci SSR. Bul xaar ba am malaadi — prévention am na solo bu bëri.',
        },
        {
          q: 'Amuma médecin bu spécialisé. Naka laa def ?',
          a: 'SaxalWér man na la dimbali gis centre de santé bu jege sa wàllu ak carte interactive bi (centres ci Senegaal bu ëpp). Sage-femmes yi, infirmières yi ak agents communautaires de santé yi ëpp nañu nekk ressources yu am solo. Ci diggante, articles yi dinañu la jox xibaarkat yu dëgër ngir gën a dégg sa yaram.',
        },
        {
          q: 'Lu wuute diggante « Orientation » ak « Orientation Sensible » ?',
          a: 'Orientation bi dafay seetlu sa besoins yu bare ci SSR ngir jox la ressources yu dëppóo. Orientation Sensible dafay dem ba ci kanam : dafay seetlu jafe-jafe yu am solo (pression ci kër, violence, jèle ci soins bu àmm) ngir yónnee la ci ndimbal bu jëm, ci sutura bu mat.',
        },
        {
          q: "Ndax soxla naa jëkkër bi nangu ba ma jël contraception ?",
          a: "Déedéet, ci loi n° 2005-18 bu 5 ut 2005, bu jëm ci wér-gu-yaram ci wàllu am doom. Bépp nit dafay dogal ci coobareem mbir yi jëm ci wér-gu-yaramam ci wàllu am doom (article 9), te mën na tànn xeetu contraception bi ko neex, su yoon nangoo ko (article 1). Bind bi laajul ndigalu jëkkër. Waxtaan ñaari séy yi mën na dimbali, waaye yaw yaay dogal.",
        },
        {
          q: "Ndax doktoor walla fajkat bi mën na wax sama njaboot li ma ko waxoon ?",
          a: "Déedéet. Benn xibaar bu la jëm mënul siiw te nangu ngoo ko bu leer (article 11, loi n° 2005-18). Mën nga itam laaj ñu won la xibaar yi bérébu faju bi denc ci yaw.",
        },
        {
          q: "Ndaw laa te séyuma. Ndax bérébu faju mën na bañ a faj ma ?",
          a: "Loi n° 2005-18 wóoral na sañ-sañ bii te kenn du ko ñàkk ndax sa at walla ndax séy nga walla déet (article 3 ak 10), te wér-gu-yaramu janq yi bokk na ci faju yi mu lim (article 4). Tëralul benn at bu ndaw. Su ñu la bañee, jéemal beneen bérébu faju walla centre conseil adolescents.",
        },
        {
          q: "Lan la yoon wi wax ci tooñ ci wàllu séy ?",
          a: "Yoon wi dina mbugal bépp xeetu tooñ, bépp jëf bu bon ci wàllu séy ak bépp jëf buy toroxal nit (article 13, loi n° 2005-18). Dafay aar nit ñi ci viol, ci song ak ci harcèlement ci wàllu séy. Su ñu la ko defee, demal bu gaaw ci bérébu faju : faju ak certificat médical dañuy aar sa wér ak say sañ-sañ, doonte teguloo plainte ci saa si.",
        },
        {
          q: "Deret di génn ginnaaw bu ma waddee doom walla avortement. Ndax am naa sañ-sañ ñu faj ma ?",
          a: "Waaw. Faju ginnaaw avortement bokk na ci faju yi loi n° 2005-18 tëral (article 4), te jot faju, kenn du ko ñàkk ndax boddekoo (article 10). Deret bu bare, tàngoor walla metit bu tar : demal ci saa si ci bérébu faju. Jamp la.",
        },
      ],
    },
    {
      category: 'Jëfandikoo App bi',
      icon: 'sparkles',
      color: BASE.terracotta,
      questions: [
        {
          q: 'Naka laa man a soppi sama parcours (yoon, besoins) ?',
          a: 'Dem ci onglet "Parcours", te tànnal "Changer Mon Parcours". Mën nga soppi sa yoon ak sa besoins ngir am contenu bu am solo ak sa boppam.',
        },
        {
          q: 'Ndax assistant IA bi mn na remplaceewaat médecin ?',
          a: 'Deedeet. Assistant SaxalWér bi dina jox informations générales, waaye du diagnostic. Su fekkee symptômes walla questions médicales, toog ci professionnel santé bi.',
        },
        {
          q: 'Naka laa man a gis sama articles favoris ?',
          a: 'Lépp sa articles yi sauvegardé nekk na ci onglet "Parcours", section "Mes Favoris". Bët ci cœur bi ci article ngir sauvegarder.',
        },
        {
          q: 'Ndax assistant bi dégg na wolof te tontu ci wolof ?',
          a: 'Waaw. Bindal ko ci wolof rekk (walla soppi làkk app bi ci wolof) : dina xam làkk bi nga jëfandikoo te tontu ci làkk boobule, li ci bokk laaj ci symptômes yi.',
        },
        {
          q: 'Lan la fiche de consultation bi, ak naka laa ko yónnee sama médecin ?',
          a: 'Ci diggante waxtaan ak assistant bi, mën nga bind sa symptômes walla sa xalaat yu jaaxle ; SaxalWér dina defar fiche PDF bu leer bu dajale lépp, ngir nga man ko imprimer, yónnee walla wone ko professionnel santé bi ci sa consultation. Gis ko ginnaaw ci SamaWér > Sama fiches yu woyof.',
        },
        {
          q: 'Naka laa man a soppi sama tableau de bord (Accès rapide) ?',
          a: 'Ci écran d’accueil bi, bët ci « Personnaliser » ci kaw cartes Accès rapide yi : mën nga yokk, dindi walla soppi ndogalin raccourcis yi (bibliothèque, cycle, chat…). Appui bu yàgg ci carte bu nekk dana ubbi itam réglage bi. Ci njëkk, cartes yi feeñ dañuy dëppóo ak sa situation bu nga tànn ci sa parcours.',
        },
        {
          q: 'Naka la filtre « Étape de vie » ci bibliothèque bi doxal ?',
          a: 'Ci Bibliothèque bi, filtre bi dafay dajale articles yi ci sa situation bu dëgg (xam-xam, sama weer, contraception, gàtt, bëgg am doom, ginnaaw doom, ménopause, wér gu yaatu) te du ci sa at rekk. Mën nga ko soppi bu nekk, doonte lu nga wax ci njëkk bi.',
        },
        {
          q: 'Lu « Mon contexte » (Sama xew-xew) jariñ ?',
          a: 'Mooy bérab bu dajale say réglages ci dund, jàng ak sutura (niveau lecture, situation personnelle, tànneef yu sell) ngir contenu yi dëppóo bu baax ak yaw, te doo ci war a bindaat fenn.',
        },
        {
          q: 'Naka laa man a jappale sama notifications yi ?',
          a: 'Bësal cloche bi ci kaw écran d’accueil bi, walla ci menu bi (ñetti rëdd), dem ci « Notifications ». Foofu mën nga tànn digalante yi nga bëgg (topptoo cycle, article bu bés bi, digalante yi) ak lu yagg, walla far lépp.',
        },
      ],
    },
    {
      category: 'Làkk ak Accessibilité',
      icon: 'message',
      color: BASE.copper,
      questions: [
        {
          q: 'Ndax mën na soppi làkk bi ?',
          a: 'Waaw, SaxalWér am na ci Français ak Wolof. Mën nga soppi làkk bi ak bouton FR / WO bi ci xët wu njëkk wi, walla ci Menu > Paramètres > Làkk.',
        },
        {
          q: 'Ndax am na version audio ?',
          a: 'Waaw. Article bu nekk ak message assistant bi mën nañu ko jàngal ci baat. Jëfandikoo Mode déglu bi ci Menu > Paramètres, walla bët ci ikon haut-parleur bi ci article bi. Baat bi dafay dëppóo ak làkk bi nga tànn, français walla wolof.',
        },
        {
          q: 'Lan la mode « xibaar yu woyof » mooy ?',
          a: 'Bu sa niveau lecture nekkee « woyof » (ci sa contexte / profil), baat yu médical walla yu jafe ci articles yi dañuy feeñ ak trait ci suuf : bët ci ñoom ngir gis xibaar bu gàtt te woyof, ci français walla wolof.',
        },
        {
          q: 'Lu wuute diggante Mode Complet ak Mode Simplifié ?',
          a: 'Mode Complet moo la jox lépp rubrique yi, filtres yi ak détails yi. Mode Simplifié dafay wàññi interface bi ci li gën a am solo — bouton yu réy, tuuti bind, audio ci kanam — defar ngir ñi jàngul lool walla jàngunu dara. Soppi mode bi bu nekk ci Menu > Paramètres > Mode woyof.',
        },
      ],
    },
    {
      category: 'Jamono bu Gaaw ak Ndimbal',
      icon: 'phone',
      color: BASE.gold,
      questions: [
        {
          q: 'Fan laa man a gis ndimbal bu gaaw ?',
          a: 'Page "Urgence" bi (ci menu bi) am na tout numéros bu urgence, centres santé ak lignes d\'écoute yu am 24h/24. Am na itam ressources ci wàllu violence.',
        },
        {
          q: 'Ndax médecins yi ci liste bi nangu nañu assurances ?',
          a: 'Ëpp ci professionnels yi ci répertoire bi nangu nañu assurances. Xibaarkat bi am na ci fiche bu médecin bu nekk. Su fekkee doute, woo cabinet bi directement.',
        },
      ],
    },
    {
      category: 'Ci Mbirum SaxalWér',
      icon: 'heart',
      color: BASE.terracotta,
      questions: [
        {
          q: 'Lan la "SaxalWér" tekki ?',
          a: 'Ci Wolof, "Saxal" mooy topatoo walla aar, te "Wér" mooy yaram/wér-gu-yaram. SaxalWér mooy sa bérab ngir topatoo sa wér-gu-yaram bu am sutura ak teraanga.',
        },
        {
          q: 'Kan moo defar app bii ?',
          a: 'Aïdalaye DIOP moo defar SaxalWér, ngir jigéen yi Sénégal : ngir ñu am xibaar bu leer, bu wóor te bu yomb ci wér-gu-yaram ci wàllu séy ak jur.',
        },
        {
          q: 'Naka laa man a dimbali ngir app bi gën a baax ?',
          a: 'Sa xalaat am na solo ! Dem ci Menu > Paramètres > Jox sa xalaat ngir wax sa xalaat, wone bug walla iñananal fonctionnalités yu bees. Yaw ak nun dañuy defar SaxalWér ci lu bokk.',
        },
        {
          q: 'Ndax contenu bi seetu nañu ko professionnels santé ?',
          a: 'Articles yi sukkandiku nañu ci sources médicales yu wóor, wone ci suuf article bu nekk. Yenn contenu yu bees dañuy wone statut « Vérification en cours » ba professionnels santé partenaires seetu ko — statut bi dana wàcc bu seetu bi jeexee.',
        },
        {
          q: 'Ndax mën naa jëfandikoo SaxalWér su amul internet ?',
          a: 'Bibliothèque bi, glossaire bi, carte centres de santé bi, sa journal, sa cycle ak sa favoris dañuy des ci sa téléphone bi rekk, mën nga ko jëfandikoo su amul internet. Assistant IA bi (ak transcription messages vocaux yi) soxla na internet ngir doxal ; Communauté bi mooy, dafay denc sa message yi ba internet dellusi, du ñu ko sanni.',
        },
      ],
    },
  ],
};

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function CategoryIcon({ type, color }: { type: FaqCategory['icon']; color: string }) {
  if (type === 'shield') {
    return <Ionicons name="shield-checkmark-outline" size={16} color={color} />;
  }
  if (type === 'flower') {
    return <MaterialCommunityIcons name="flower-tulip-outline" size={16} color={color} />;
  }
  if (type === 'sparkles') {
    return <Ionicons name="sparkles-outline" size={16} color={color} />;
  }
  if (type === 'message') {
    return <Ionicons name="chatbubble-ellipses-outline" size={16} color={color} />;
  }
  if (type === 'phone') {
    return <Ionicons name="call-outline" size={16} color={color} />;
  }
  return <Ionicons name="heart-outline" size={16} color={color} />;
}

function QuestionItem({
  item,
  isExpanded,
  onPress,
  color,
  showDivider,
}: {
  item: FaqQuestion;
  isExpanded: boolean;
  onPress: () => void;
  color: string;
  showDivider: boolean;
}) {
  const rotateAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const answerAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(rotateAnim, {
        toValue: isExpanded ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(answerAnim, {
        toValue: isExpanded ? 1 : 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [answerAnim, isExpanded, rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={[styles.questionItem, showDivider && styles.questionDivider]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.questionButton,
          isExpanded && { backgroundColor: `${color}0D` },
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.questionText}>{item.q}</Text>
        <Animated.View style={[styles.chevronWrap, { transform: [{ rotate }] }]}>
          <Ionicons name="chevron-down" size={18} color={color} />
        </Animated.View>
      </Pressable>

      {isExpanded ? (
        <Animated.View
          style={[
            styles.answerWrap,
            {
              backgroundColor: `${color}0D`,
              opacity: answerAnim,
              transform: [
                {
                  translateY: answerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-4, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.answerText}>{item.a}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

export default function FAQScreen() {
  const router = useRouter();
  const { language, oralMode } = useApp();
  const [expandedIndex, setExpandedIndex] = useState<string | null>(null);

  const lang = language === 'wo' ? 'wo' : 'fr';
  const faqData = FAQ_ITEMS[lang] ?? FAQ_ITEMS.fr;

  const speakText = (text: string) => {
    if (!oralMode) {
      return;
    }

    stopSpeech();
    // resolveVoice (utils/speech.ts) essaie déjà une vraie voix wolof avant
    // de retomber sur un accent français du Sénégal — cf. sa documentation.
    speakFluent(text, {
      wo: lang === 'wo',
      rate: 0.85,
      pitch: 1,
    });
  };

  const toggleQuestion = (categoryIndex: number, questionIndex: number, question: FaqQuestion) => {
    const key = `${categoryIndex}-${questionIndex}`;
    const isOpening = expandedIndex !== key;

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(isOpening ? key : null);

    if (isOpening) {
      speakText(`${question.q}. ${question.a}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerWrap}>
          <ScreenHeader
            title={lang === 'wo' ? 'Laaj yi ñuy faral di laaj' : 'Questions fréquentes'}
            subtitle={lang === 'wo' ? 'Gis say tontu' : 'Trouve tes réponses'}
          />
        </View>

        <View style={styles.body}>
          <SwHero
            style={styles.introHero}
            label={lang === 'wo' ? 'Nu ngi fi ngir yaw' : 'On est là pour toi'}
            title={lang === 'wo' ? 'Sa laaj yi am nañu solo' : 'Tes questions sont importantes'}
            text={lang === 'wo' ? 'Tontu yu leer te lewet.' : 'Des réponses claires et bienveillantes.'}
            titleSize={21}
          />

          {faqData.map((category, catIndex) => (
            <View key={`${category.category}-${catIndex}`} style={styles.categorySection}>
              <View style={styles.categoryHeaderRow}>
                <View style={[styles.categoryIconWrap, { backgroundColor: `${category.color}20` }]}>
                  <CategoryIcon type={category.icon} color={category.color} />
                </View>
                <Text style={styles.categoryTitle}>{category.category}</Text>
              </View>

              <View style={styles.questionsCard}>
                {category.questions.map((item, qIndex) => {
                  const key = `${catIndex}-${qIndex}`;

                  return (
                    <QuestionItem
                      key={key}
                      item={item}
                      isExpanded={expandedIndex === key}
                      onPress={() => toggleQuestion(catIndex, qIndex, item)}
                      color={category.color}
                      showDivider={qIndex < category.questions.length - 1}
                    />
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.contactCtaCard}>
            <Text style={styles.ctaTitle}>{lang === 'wo' ? 'Am nga beneen laaj ?' : 'Une autre question ?'}</Text>
            <Text style={styles.ctaDesc}>
              {lang === 'wo'
                ? 'Bul xaar, wax nu ko ci « Ton avis ».'
                : "N'hésite pas à nous la partager dans Ton avis."}
            </Text>
            <Pressable
              onPress={() => router.push('/feedback' as never)}
              style={({ pressed }) => [styles.ctaButton, pressed && styles.pressed]}
            >
              <Text style={styles.ctaButtonText}>{lang === 'wo' ? 'Wax sama xalaat' : 'Partager mon avis'}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scroll: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerWrap: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, backgroundColor: SW.bg, zIndex: 10 },
  body: { paddingHorizontal: 20, paddingTop: 8 },
  introHero: { marginBottom: 24 },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    paddingLeft: 4,
  },
  categoryIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  categoryTitle: { flex: 1, color: SW.title, fontSize: 21, lineHeight: 25, fontWeight: '700' },
  questionsCard: { overflow: 'hidden', borderRadius: 24, backgroundColor: BASE.white },
  questionItem: {
    backgroundColor: BASE.white,
  },
  questionDivider: { borderBottomWidth: 1, borderBottomColor: '#F0E8DA' },
  questionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, width: '100%', paddingHorizontal: 18, paddingVertical: 18 },
  questionText: { flex: 1, color: SW.title, fontSize: 16, lineHeight: 22, fontWeight: '600' },
  chevronWrap: {
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerWrap: { paddingHorizontal: 18, paddingBottom: 18 },
  answerText: { color: SW.cocoa, fontSize: 16, lineHeight: 24 },
  contactCtaCard: { marginTop: 8, marginBottom: 8, borderRadius: 28, backgroundColor: SW.heroBg, borderWidth: 1, borderColor: SW.heroBorder, padding: 22, alignItems: 'flex-start', gap: 4 },
  ctaTitle: { color: SW.heroTitle, fontSize: 21, lineHeight: 25, fontWeight: '800' },
  ctaDesc: { marginBottom: 12, color: SW.heroText, fontSize: 15, lineHeight: 22 },
  ctaButton: { borderRadius: 16, backgroundColor: SW.heroButtonBg, paddingHorizontal: 18, paddingVertical: 12 },
  ctaButtonText: { color: SW.green, fontSize: 15, fontWeight: '700' },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
});
