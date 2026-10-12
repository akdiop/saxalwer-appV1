export interface LegalSection {
  heading: string;
  headingWo?: string;
  body: string;
  bodyWo?: string;
}

export interface LegalDocument {
  slug: 'avertissement-medical' | 'cgu' | 'confidentialite' | 'mentions-legales';
  title: string;
  titleWo?: string;
  updated: string;
  updatedWo?: string;
  /** Version de référence sur le site public. */
  canonicalUrl?: string;
  sections: LegalSection[];
}

// Textes alignés sur les pages légales du site public www.saxalwer.com
// (src/app/conditions-utilisation, /confidentialite, /mentions-legales du
// repo saxalwer-site-vercel). En cas de divergence, la version en ligne
// prévaut. Les précisions propres à l'application mobile sont signalées.
export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'avertissement-medical',
    title: 'Avertissement médical',
    titleWo: 'Xibaar bu am solo ci wér-gu-yaram',
    updated: 'Mise à jour : Juin 2026',
    updatedWo: 'Yeesalaat : Suwe 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Absence de consultation médicale',
        headingWo: 'Amul consultation ak doktoor',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
        bodyWo:
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, xàmmiukaay bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
      },
      {
        heading: 'Nature des services',
        headingWo: 'Lu app bi jëfe',
        body: "SaxalWér propose des contenus pédagogiques relatifs notamment à la santé reproductive, aux menstruations, à la contraception, à la prévention sanitaire et à la santé des femmes à différentes étapes de la vie.\n\nLes informations fournies ont un objectif éducatif, préventif et d'orientation. Les fonctionnalités décrites peuvent évoluer pendant la phase de prototypage et de tests.",
        bodyWo:
          "SaxalWér dafay jox jataay yu jàng, rawatina ci wér-gu-doom, fajar, contraception, wottu wér-gu-yaram ak wér-gu-yaram jigéen ñi ci etap yu wuute ci dund.\n\nXibaar yi ñu jox am nañu jubluwaay bu jàng, bu wottu ak bu jubluji. Fonction yi ñu waxoon mën nañu soppiku ci diggante prototype ak seetlu.",
      },
      {
        heading: 'Contenus en cours de vérification',
        headingWo: 'Jataay yu ñu di seetlu',
        body: "Les contenus éducatifs de l'application sont progressivement relus et validés par des professionnels de santé. Le statut « Vérification en cours » est affiché tant que cette validation n'est pas achevée.",
        bodyWo:
          "Jataay yu jàng yu app bi dañuy jàngat ndank ndank te doktoor yi wóoral leen. Statut « Ci seetlu » day feeñ ba wóoral bi mujjul.",
      },
    ],
  },
  {
    slug: 'cgu',
    title: "Conditions générales d'utilisation",
    titleWo: "Àndandoo yu jëfandikoo",
    updated: 'Mise à jour : Juin 2026',
    updatedWo: 'Yeesalaat : Suwe 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Objet',
        headingWo: 'Njariñ',
        body: "SaxalWér est un service numérique d'information, de sensibilisation et d'orientation concernant la santé des femmes et la santé sexuelle et reproductive.\n\nLa plateforme s'adresse aux utilisatrices à partir de 13 ans et propose notamment :\n• Des contenus éducatifs et des ressources d'information en santé.\n• Des outils numériques d'orientation vers des professionnelles et structures de santé.\n• Des contenus adaptés aux réalités sociales, culturelles et linguistiques locales.\n• Des espaces de participation aux tests utilisatrices et à la recherche, lorsque ces dispositifs sont ouverts.",
        bodyWo:
          "SaxalWér mooy benn service numerig bu xibaar, xamal ak jubluwaay ci wér-gu-yaram jigéen ñi ak wér-gu-doom.\n\nApp bi jëm ci jëfandikukat yi am 13 at walla ëpp te dafay jox :\n• Jataay yu jàng ak xibaar ci wér-gu-yaram.\n• Jumtukaay numerig yu jubluji ci doktoor ak structure yu wér-gu-yaram.\n• Jataay yu jubluji ci xew-xew, aada ak làkk yu réew mi.\n• Bérab yu jëfandikukat yi mën a bokk ci seetlu ak coppite, bu ñu leen ubbi.",
      },
      {
        heading: 'Éditeur de la plateforme',
        headingWo: 'Ku jëfe app bi',
        body: "La plateforme SaxalWér est éditée par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal, portée par Aïdalaye Diop.\n• Dénomination : SaxalWér.\n• Statut juridique : en cours de formalisation.\n• Adresse : Dakar, Sénégal.\n• Email : contact@saxalwer.com.\n• Directrice de publication : Aïdalaye Diop.",
        bodyWo:
          "App bi SaxalWér, projet SaxalWér moo ko jëfe, benn xew-xew wér-gu-yaram numerig bu nekk Dakar, Senegaal, Aïdalaye Diop moo ko taxawal.\n• Tur : SaxalWér.\n• Statut juridique : ci jubluji la.\n• Adres : Dakar, Senegaal.\n• Email : contact@saxalwer.com.\n• Njiitu bind : Aïdalaye Diop.",
      },
      {
        heading: 'Accès à la plateforme',
        headingWo: 'Dugg ci app bi',
        body: "La plateforme est accessible via le site internet SaxalWér et via l'application mobile. L'accès est gratuit, hors coûts éventuels de connexion internet supportés par l'utilisatrice.\n\nSaxalWér peut suspendre ou limiter l'accès au service pour des raisons de maintenance, de mise à jour technique, de sécurité ou d'évolution du service.",
        bodyWo:
          "Mën nga dugg ci app bi ci site internet SaxalWér walla ci application mobile bi. Dugg gi amul njarigal, ludul xaalis internet bi jëfandikukat bi war a fay.\n\nSaxalWér mën na tere walla wàññi dugg gi ci service bi ngir maintenance, yeesalaat teknik, kaaraange walla coppite ci service bi.",
      },
      {
        heading: 'Absence de consultation médicale',
        headingWo: 'Amul consultation ak doktoor',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
        bodyWo:
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, xàmmiukaay bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
      },
      {
        heading: 'Utilisation responsable',
        headingWo: 'Jëfandikoo bu am ndigël',
        body: "L'utilisatrice s'engage à utiliser la plateforme de manière conforme aux lois en vigueur et dans un esprit de respect, de prudence et de bienveillance. Il est notamment interdit de :\n• Publier ou transmettre des contenus illicites, injurieux, discriminatoires, diffamatoires ou violents.\n• Utiliser la plateforme à des fins frauduleuses, commerciales non autorisées ou contraires à sa finalité de santé éducative.\n• Tenter de compromettre la sécurité, la disponibilité ou l'intégrité du service.\n• Reproduire, copier ou diffuser les contenus sans autorisation préalable.\n• Utiliser SaxalWér pour proposer des diagnostics, traitements, prescriptions ou services médicaux non autorisés.",
        bodyWo:
          "Jëfandikukat bi war naa jëfandikoo app bi ci lu jubluji ak sàrt yi, ci teraal, moytu ak baax. Tere nañu, rawatina :\n• Yónnee walla séddoo jataay yu bon, yu ñaaw, yu wóotéwoo, yu tuñi walla yu am doole.\n• Jëfandikoo app bi ngir njublan, ngir liggéey bu ñu waxul walla lu tegoowul jubluwaay wér-gu-yaram bu jàng.\n• Jéem a metital kaaraange, am walla wóoraat gu service bi.\n• Copi, tas walla séddoo jataay yi te amul ndigël.\n• Jëfandikoo SaxalWér ngir joxe diagnostic, faju, wax garab walla service yu doktoor yu ñu waxul.",
      },
      {
        heading: 'Utilisation par des mineures',
        headingWo: 'Jëfandikoo ci ndaw yi',
        body: "La plateforme peut être utilisée par des adolescentes à partir de 13 ans. Les contenus sont conçus dans une approche pédagogique adaptée à différents groupes d'âge.\n\nLes utilisatrices mineures sont encouragées à consulter un adulte de confiance ou une professionnelle de santé pour toute question médicale. SaxalWér s'engage à appliquer une protection renforcée des données des utilisatrices mineures.",
        bodyWo:
          "Ndaw yi am 13 at mën nañu jëfandikoo app bi. Jataay yi ñu def ci benn jubluwaay bu jàng bu jubluji mboor-mag yu wuute.\n\nJëfandikukat yu ndaw ñu digal leen ñu dem ci benn mag bu ñu wóolu walla benn doktoor ngir laaj yu wér-gu-yaram. SaxalWér dafay teg benn aar bu réy ci xibaar yu jëfandikukat yu ndaw yi.",
      },
      {
        heading: 'Propriété intellectuelle',
        headingWo: 'Alal bu xel',
        body: "L'ensemble des éléments présents sur la plateforme est protégé par le droit de la propriété intellectuelle. Cela inclut notamment le nom SaxalWér, les contenus pédagogiques, les illustrations, les bases de données, le design, les éléments graphiques et le logiciel.\n\nToute reproduction, représentation, modification, publication, adaptation ou diffusion non autorisée est interdite sans autorisation écrite préalable de SaxalWér.",
        bodyWo:
          "Lépp lu nekk ci app bi aar na ko sàrt bu alal bu xel. Ci lii lañu bokk : tur SaxalWér, jataay yu jàng, nataal, base de données, design, jataay graphique ak logiciel bi.\n\nTere nañu copi, wone, soppi, yónnee walla séddoo lu ci ne, su ñu amul ndigël bu bind bu SaxalWér.",
      },
      {
        heading: 'Responsabilité',
        headingWo: 'Ndigël',
        body: "SaxalWér met en œuvre des moyens raisonnables pour assurer la fiabilité des informations, la sécurité du service et la disponibilité de la plateforme.\n\nToutefois, SaxalWér ne peut être tenue responsable d'une mauvaise interprétation des informations, d'un usage inapproprié du service, d'une décision médicale prise sans avis professionnel ou d'une indisponibilité temporaire du service.",
        bodyWo:
          "SaxalWér dafay def lu mën ngir wóoral xibaar yi, kaaraange service bi ak am gu app bi.\n\nWaaye, SaxalWér mënul a nangu ndigël bu jëfandikukat bi doyadi xibaar yi, jëfandikoo service bi bu baaxul, def benn xalaat wér-gu-yaram te doktoor waxul, walla su service bi amul ci diggante bu gàtt.",
      },
      {
        heading: 'Modification des CGU',
        headingWo: 'Soppi Àndandoo yi',
        body: "SaxalWér se réserve le droit de modifier les présentes Conditions Générales d'Utilisation à tout moment. Les modifications importantes seront signalées aux utilisatrices par un moyen approprié.",
        bodyWo:
          "SaxalWér am na sañ-sañ ngir soppi Àndandoo yu jëfandikoo yii bés bu ne. Coppite yu am solo dinañu leen xamal jëfandikukat yi ci benn fexe bu jubluji.",
      },
      {
        heading: 'Droit applicable',
        headingWo: 'Sàrt bu jëm',
        body: "Les présentes conditions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence des juridictions sénégalaises.",
        bodyWo:
          "Àndandoo yii sàrt bu Senegaal moo leen jëfe. Xëccoo bu ne ci jëfandikoo app bi dañu koy jébbal tribunal yu Senegaal.",
      },
    ],
  },
  {
    slug: 'confidentialite',
    title: 'Politique de confidentialité',
    titleWo: 'Politig ci sutura',
    updated: 'Mise à jour : Octobre 2026',
    updatedWo: 'Yeesalaat : Oktoobar 2026',
    canonicalUrl: 'https://www.saxalwer.com/confidentialite',
    sections: [
      {
        heading: 'Qui est responsable de tes données',
        headingWo: 'Kan moo yor sa xibaar',
        body: "Le responsable du traitement est le projet SaxalWér, initiative de santé numérique basée à Dakar (Sénégal), représentée par Aïdalaye Diop.\n• Contact pour toute question sur tes données : contact@saxalwer.com.\n\nCette politique s'applique à l'application SaxalWér (mobile et web) et au site www.saxalwer.com. Elle est établie au regard de la loi sénégalaise n° 2008-12 du 25 janvier 2008 sur la protection des données à caractère personnel.",
        bodyWo:
          "Ki yor xibaar yi mooy projet SaxalWér, benn xew-xew wér-gu-yaram numerig bu nekk Dakar (Senegaal), Aïdalaye Diop moo ko teewal.\n• Ngir laaj bu ne ci sa xibaar : contact@saxalwer.com.\n\nPolitig bii dafa jëm ci application SaxalWér (mobile ak web) ak site www.saxalwer.com. Ñu ngi ko def ci kanam sàrt bu Senegaal n° 2008-12 bu 25 sanwiyee 2008 ci aar xibaar yu nit.",
      },
      {
        heading: 'Sur le site : les formulaires',
        headingWo: 'Ci site bi : formulaire yi',
        body: "Le site www.saxalwer.com ne contient ni publicité ni outil de mesure d'audience. Il collecte des données seulement quand tu remplis un formulaire : contact (nom, email, message), newsletter (email, langue), partenariats et participation (coordonnées, demande), professionnel·les de santé (identité professionnelle, coordonnées, consentements ; coordonnées publiées seulement avec accord). Les candidatures de testeuses, retours, bugs et signalements passent par des formulaires Airtable.",
      },
      {
        heading: 'Ce qui reste sur ton téléphone',
        headingWo: 'Li des ci sa telefon',
        body: "L'application s'utilise sans compte à ton nom. La plupart de tes informations restent uniquement sur ton téléphone :\n• ton profil, ton suivi de cycle et de grossesse, ton journal, tes symptômes, tes rendez-vous ;\n• tes réponses aux questionnaires d'orientation ;\n• l'historique de tes conversations avec l'assistant ;\n• tes graines et tes préférences.\n\nLes plus sensibles (journal, cycle, grossesse, profil, questionnaire sensible, conversations, rendez-vous) sont chiffrées sur l'appareil. Tu peux protéger l'application par un code. Ta position, si tu l'autorises, sert seulement à trier les centres de santé sur ton téléphone : elle n'est jamais envoyée à SaxalWér.",
        bodyWo:
          "Mën nga jëfandikoo app bi te bindul benn compte ak sa tur. Li ëpp ci sa xibaar dañuy des ci sa telefon rekk :\n• sa profil, sa topp weer ak biir, sa journal, say metit, say rendez-vous ;\n• say tontu ci laaj yu jubluwaay ;\n• say waxtaan ak assistant bi ;\n• say jiwu ak say tànneef.\n\nYi gën a nëbbu (journal, weer, biir, profil, laaj yu nëbbu, waxtaan, rendez-vous) dañu leen tëj ci telefon bi. Mën nga aar app bi ak benn code. Fi nga nekk, bu nga ko nangoo, dafay jëfe rekk ngir toftal structure yu wér-gu-yaram ci sa telefon : du mukk dem ci SaxalWér.",
      },
      {
        heading: 'Ce qui quitte ton téléphone, et pourquoi',
        headingWo: 'Li di génn ci sa telefon, ak lu tax',
        body: "Certaines fonctions ont besoin d'un serveur. Pour cela, l'application crée automatiquement un identifiant technique aléatoire, sans nom, sans email ni numéro de téléphone.\n• Assistant : ta question et les derniers échanges de la conversation (au plus 12 messages, sans tes coordonnées, que l'application retire automatiquement) pour obtenir une réponse. Voir la section suivante.\n• Messages vocaux : l'enregistrement est envoyé pour être transcrit en texte, puis n'est pas conservé par SaxalWér.\n• Communauté : ton pseudonyme et tes messages, visibles par les autres participantes du salon.\n• Tirage au sort : ton nombre de tickets, rattaché à l'identifiant technique.\n• Suggestions pour le glossaire, compteurs de lecture d'articles.\n• Sécurité : ton adresse IP est utilisée par nos serveurs pour limiter les abus (nombre de requêtes).\n• Rapports de plantage : informations techniques sur l'erreur, après suppression automatique des données personnelles (emails, numéros, identifiants).\n\nTon profil, ton cycle, ton journal et tes réponses aux questionnaires ne sont jamais envoyés à l'assistant ni à nos serveurs. Les rappels (règles, pilule…) sont programmés sur ton téléphone ; par défaut, ils n'affichent pas leur contenu sur l'écran verrouillé.",
      },
      {
        heading: "L'assistant et l'intelligence artificielle",
        headingWo: 'Assistant bi ak IA',
        body: "Les réponses de l'assistant sont produites par Gemini, un modèle d'intelligence artificielle de Google, appelé depuis nos serveurs. Google reçoit ta question et les derniers échanges, mais ni ton identifiant, ni ton profil, ni tes données de santé enregistrées dans l'application. Les messages vocaux sont transcrits par le service Whisper d'OpenAI.\n\nSaxalWér n'enregistre pas le contenu de tes questions sur ses serveurs : nos journaux techniques ne gardent que des informations de fonctionnement (durée, erreur, niveau d'orientation). Google et OpenAI traitent ces contenus selon les conditions de leur service d'API.\n\nAvant ta première question, l'application te demande ton accord. Tu peux utiliser SaxalWér sans l'assistant. N'écris pas ton nom, ton adresse ou ton numéro dans tes questions. L'assistant donne des informations, jamais un diagnostic.",
        bodyWo:
          "Tontu yu assistant bi, Gemini moo leen di def, IA bu Google, ñu koy woo jaare ci sunu serveur. Google dafay jot sa laaj ak waxtaan yi mujj, waaye du jot sa identifiant, sa profil walla sa xibaar wér-gu-yaram yi nekk ci app bi. Bataaxal yu baat yi, service Whisper bu OpenAI moo leen di bind.\n\nSaxalWér du denc li nga laaj ci serveur yi : sunu journal teknik dañuy denc rekk xibaar ci naka la dox (diir, njuumte, xëtu jubluwaay). Google ak OpenAI dañuy jëfe xibaar yooyu ci sàrt yu seen service API.\n\nBalaa sa laaj bu jëkk, app bi dafay laaj sa ndigël. Mën nga jëfandikoo SaxalWér te jëfandikoowul assistant bi. Bul bind sa tur, sa adres walla sa nimero ci say laaj. Assistant bi dafay jox xibaar rekk, du mukk diagnostic.",
      },
      {
        heading: 'Données de santé et consentement',
        headingWo: 'Xibaar wér-gu-yaram ak ndigël',
        body: "Les informations sur ta santé, ton cycle ou ta vie intime sont des données sensibles. SaxalWér ne les traite qu'avec ton accord, que tu donnes dans l'application avant de les saisir, et uniquement pour te fournir le service que tu utilises (suivi, orientation, information).\n\nTu peux retirer ton accord à tout moment : supprime les informations concernées ou efface toutes tes données depuis le Profil. SaxalWér ne vend aucune donnée et ne fait aucune publicité ciblée.",
        bodyWo:
          "Xibaar ci sa wér-gu-yaram, sa weer walla sa dund bu nëbbu, xibaar yu am solo lañu. SaxalWér du leen jëfe ludul ak sa ndigël, bi nga ko joxe ci app bi balaa nga leen bind, te ngir jox la service bi nga jëfandikoo rekk (topp, jubluwaay, xibaar).\n\nMën nga dellu ci sa ndigël bés bu ne : far xibaar yooyu walla far sa xibaar yépp ci Profil. SaxalWér du jaay benn xibaar te du def publicité bu jubluji.",
      },
      {
        heading: 'Prestataires et pays de traitement',
        headingWo: 'Ñi nuy liggéeyal ak réew yi',
        body: "SaxalWér fait appel aux prestataires techniques suivants, liés par leurs conditions de traitement des données :\n• Supabase (base de données, fonctions serveur) : serveurs à Paris, Union européenne.\n• Google (Gemini, assistant) : États-Unis ou autres pays où Google traite les données.\n• OpenAI (Whisper, transcription des messages vocaux) : États-Unis.\n• Vercel (hébergement du site et de la version web) : États-Unis et réseau mondial.\n• Sentry (rapports de plantage nettoyés) : États-Unis.\n• Resend (emails de confirmation des formulaires du site) : États-Unis.\n• Airtable (formulaires de candidature des testeuses, de partenariat, de retours et de bugs ; suivi des tests) : États-Unis.\n\nCes prestataires sont situés hors du Sénégal. SaxalWér en informe la Commission de protection des données personnelles (CDP), comme le prévoit l'article 49 de la loi n° 2008-12.",
      },
      {
        heading: 'Durées de conservation',
        headingWo: 'Diir bu ñuy denc',
        body: "• Données sur ton téléphone : jusqu'à ce que tu les effaces ou que tu désinstalles l'application.\n• Identifiant technique, tickets et messages de la communauté : supprimés 12 mois après ta dernière utilisation de l'application.\n• Compteurs de sécurité liés à l'adresse IP : 24 heures.\n• Messages envoyés via le formulaire de contact : 12 mois après le dernier échange.\n• Demandes de partenariat et de participation : 12 mois après le dernier échange.\n• Inscription à la newsletter : jusqu'à ta désinscription.\n• Candidatures et données de participation aux tests : durée du pilote, puis 6 mois ; les données de recherche suivent le protocole autorisé.\n• Rapports de plantage : 90 jours.",
      },
      {
        heading: 'Utilisatrices mineures',
        headingWo: 'Jëfandikukat yu ndaw',
        body: "Les contenus sont adaptés aux adolescentes. Pour les utilisatrices mineures, SaxalWér applique les mêmes protections renforcées : pas de compte à ton nom, données sensibles conservées sur le téléphone, rappels discrets par défaut, aucune publicité. Nous t'encourageons à parler de tes questions de santé avec un adulte de confiance ou une professionnelle de santé.",
        bodyWo:
          "Jataay yi dañu leen jubluji ndaw yi. Ngir jëfandikukat yu ndaw yi, SaxalWér dafay teg aar yu réy yooyu : amul compte ak sa tur, xibaar yu nëbbu dañuy des ci telefon bi, fattali yu nëbbu ci kanam, amul publicité. Ñu ngi lay xiir nga wax say laaj ci wér-gu-yaram ak benn mag bu nga wóolu walla benn doktoor.",
      },
      {
        heading: 'Sécurité',
        headingWo: 'Kaaraange',
        body: "Mesures mises en place : chiffrement des données sensibles sur le téléphone, code de verrouillage protégé contre les essais répétés, mode discret, connexions chiffrées (HTTPS), règles d'accès qui limitent chaque utilisatrice à ses propres données sur le serveur, limitation des requêtes, suppression automatique des données personnelles dans les rapports de plantage.\n\nEn cas d'incident touchant tes données, SaxalWér prend les mesures pour le contenir, informe la CDP et prévient les personnes concernées lorsque l'incident présente un risque pour elles.",
        bodyWo:
          "Jëf yi ñu def : tëj xibaar yu nëbbu ci telefon bi, code bu aar ci jéem yu bari, mode discret, jokkoo yu tëju (HTTPS), sàrt yu tax jëfandikukat bu ne mën a gis ay xibaar rekk ci serveur bi, wàññi laaj yi, far xibaar yu nit ci rapport yu njuumte.\n\nSu jafe-jafe dalee sa xibaar, SaxalWér dafay def lu mu war ngir tëj ko, xamal CDP te xamal ñi ko laal bu mu mën a lor leen.",
      },
      {
        heading: 'Tes droits',
        headingWo: 'Sa sañ-sañ',
        body: "Selon la loi n° 2008-12, tu peux demander l'accès à tes données, leur rectification ou leur suppression, et t'opposer à leur traitement.\n• Sur ton téléphone : modifie tes informations dans l'application, ou utilise « Effacer mes données et quitter » dans le Profil.\n• Sur nos serveurs ou dans nos formulaires : écris à contact@saxalwer.com. Comme ton compte n'a pas de nom, nous pouvons te demander l'identifiant affiché dans l'application pour retrouver tes données. Nous répondons dans un délai d'un mois.\n\nTu peux aussi adresser une réclamation à la Commission de protection des données personnelles du Sénégal (CDP), www.cdp.sn.",
        bodyWo:
          "Ci sàrt n° 2008-12, mën nga laaj gis sa xibaar, defar leen walla far leen, te mën nga bañ ñu jëfe leen.\n• Ci sa telefon : soppi sa xibaar ci app bi, walla jëfandikoo « Fassal sama xibaar te génn » ci Profil.\n• Ci sunu serveur walla ci sunu formulaire : bind ci contact@saxalwer.com. Ndegam sa compte amul tur, mën nanu laaj identifiant bi feeñ ci app bi ngir gis sa xibaar. Dinanu tontu ci benn weer.\n\nMën nga itam yónnee benn plainte ci Commission de protection des données personnelles bu Senegaal (CDP), www.cdp.sn.",
      },
      {
        heading: 'Modifications',
        headingWo: 'Coppite',
        body: "Si cette politique change de façon importante, notamment si une nouvelle donnée quitte ton téléphone ou si un nouveau prestataire intervient, l'application te le signale et te redemande ton accord lorsque c'est nécessaire.",
        bodyWo:
          "Su politig bii soppiku bu baax, rawatina su benn xibaar bu bees génnee ci sa telefon walla su benn ku bees di liggéeyal ñu, app bi dina la ko xamal te laaj la sa ndigël bu ko soxla.",
      },
    ],
  },
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    titleWo: 'Xibaar ci sàrt yi',
    updated: 'Mise à jour : Mai 2026',
    updatedWo: 'Yeesalaat : Me 2026',
    canonicalUrl: 'https://www.saxalwer.com/mentions-legales',
    sections: [
      {
        heading: 'Éditeur',
        headingWo: 'Ku ko jëfe',
        body: "Le site SaxalWér (www.saxalwer.com) et l'application SaxalWér sont édités par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal.\n• Dénomination : SaxalWér\n• Adresse : Dakar, Sénégal\n• Email : contact@saxalwer.com\n• Directrice de la publication : Aïdalaye Diop, fondatrice et CEO de SaxalWér.",
        bodyWo:
          "Site SaxalWér (www.saxalwer.com) ak application SaxalWér, projet SaxalWér moo leen jëfe, benn xew-xew wér-gu-yaram numerig bu nekk Dakar, Senegaal.\n• Tur : SaxalWér\n• Adres : Dakar, Senegaal\n• Email : contact@saxalwer.com\n• Njiitu bind : Aïdalaye Diop, moo taxawal te CEO bu SaxalWér.",
      },
      {
        heading: 'Hébergement',
        headingWo: 'Bérab bu app bi dëkk',
        body: "Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Vercel applique des standards de sécurité conformes aux exigences internationales.\n\nLa base de données et les formulaires sont hébergés via Supabase (Supabase Inc.), sur des serveurs situés à Paris (Union européenne). La plupart des données personnelles de l'application restent stockées sur l'appareil de l'utilisatrice ; la liste complète des prestataires figure dans la politique de confidentialité.",
        bodyWo:
          "Site bi Vercel Inc. moo ko dëkkal, 440 N Barranca Avenue #4133, Covina, CA 91723, Amerik. Vercel dafay sàmm sàrt yu kaaraange yu jubluji ak yu àdduna bi.\n\nBase de données ak formulaire yi Supabase (Supabase Inc.) moo leen dëkkal. Xibaar yu sa bopp yu app bi dañuy des ci telefon bu jëfandikukat bi.",
      },
      {
        heading: 'Propriété intellectuelle',
        headingWo: 'Alal bu xel',
        body: "L'ensemble des contenus présents sur la plateforme SaxalWér (textes, images, logos, vidéos, code source, identité graphique, illustrations, etc.) est protégé par le droit de la propriété intellectuelle.\n\nToute reproduction, représentation, modification, publication ou adaptation totale ou partielle, par quelque procédé que ce soit, est interdite sans autorisation écrite préalable de SaxalWér. Toute utilisation non autorisée pourra faire l'objet de poursuites conformément au droit sénégalais.",
        bodyWo:
          "Lépp lu nekk ci app bi SaxalWér (bataaxal, nataal, logo, video, code source, identité graphique, illustration, jsts.) aar na ko sàrt bu alal bu xel.\n\nTere nañu copi, wone, soppi, yónnee walla soppi lu ci ne, ci lu ci ne fexe, su ñu amul ndigël bu bind bu SaxalWér. Jëfandikoo bu ñu waxul mën na am poursuite ci lu jubluji sàrt bu Senegaal.",
      },
      {
        heading: 'Marque',
        headingWo: 'Marque bi',
        body: "« SaxalWér » est une marque protégée au Sénégal et dans les pays de l'espace OAPI (Organisation Africaine de la Propriété Intellectuelle). Toute utilisation non autorisée de la marque est interdite.",
        bodyWo:
          "« SaxalWér » mooy benn marque bu aar ci Senegaal ak ci réew yu OAPI (Organisation Africaine de la Propriété Intellectuelle). Tere nañu jëfandikoo marque bi te amul ndigël.",
      },
      {
        heading: 'Liens externes',
        headingWo: 'Lëkkalekaay yu biti',
        body: "La plateforme peut contenir des liens vers des ressources externes (OMS, UNFPA, structures de santé sénégalaises). SaxalWér n'exerce aucun contrôle sur le contenu de ces sites et ne peut être tenue responsable de leur disponibilité ou de leur contenu.",
        bodyWo:
          "App bi mën na am lëkkalekaay yu jëm ci xibaar yu biti (OMS, UNFPA, structure yu wér-gu-yaram yu Senegaal). SaxalWér topputul jataay yu site yooyu te mënul a nangu ndigël ci am walla jataay yi ci.",
      },
      {
        heading: 'Responsabilité',
        headingWo: 'Ndigël',
        body: "SaxalWér s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées. Toutefois, le service est fourni « en l'état », sans garantie d'aucune sorte. SaxalWér ne saurait être tenue responsable des conséquences liées à l'utilisation ou à l'impossibilité d'utiliser le service.\n\nLe contenu est à visée éducative et ne constitue en aucun cas un avis médical, juridique ou professionnel.",
        bodyWo:
          "SaxalWér dafay jéem a wóoral xibaar yi te yeesal leen. Waaye, service bi ñu jox nañu ko « ni mu mel », amul garantie bu ci ne. SaxalWér mënul a nangu ndigël ci lu jóge ci jëfandikoo walla mënuwaay jëfandikoo service bi.\n\nJataay bi ngir jàng rekk la te du mukk wax bu doktoor, bu sàrt walla bu xam-xam.",
      },
      {
        heading: 'Droit applicable',
        headingWo: 'Sàrt bu jëm',
        body: "Les présentes mentions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence exclusive des tribunaux sénégalais.",
        bodyWo:
          "Xibaar yii sàrt bu Senegaal moo leen jëfe. Xëccoo bu ne ci jëfandikoo app bi dañu koy jébbal rekk tribunal yu Senegaal.",
      },
      {
        heading: 'Contact',
        headingWo: 'Jokkoo ak ñu',
        body: 'Pour toute question relative aux mentions légales, écrivez-nous à contact@saxalwer.com.',
        bodyWo: 'Ngir laaj bu ne ci xibaar ci sàrt yi, bind nu ci contact@saxalwer.com.',
      },
    ],
  },
];

export const LEGAL_ROUTES = ['/legal', '/cgu', '/conditions-utilisation', '/confidentialite', '/mentions-legales', '/avertissement-medical'] as const;
