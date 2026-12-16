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
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, màndarga bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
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
          "Jataay yu jàng yu app bi dañuy jàngat ndànk ndànk te doktoor yi wóoral leen. Statut « Ci seetlu » day feeñ ba wóoral bi mujjul.",
      },
    ],
  },
  {
    slug: 'cgu',
    title: "Conditions générales d'utilisation",
    titleWo: "Àndandoo yu jëfandikoo",
    updated: 'Mise à jour : Décembre 2026',
    updatedWo: 'Yeesalaat : Desàmbar 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Objet',
        headingWo: 'Njariñ',
        body: "SaxalWér est un service numérique d'information, de sensibilisation et d'orientation concernant la santé des femmes et la santé sexuelle et reproductive.\n\nLa plateforme s'adresse aux utilisatrices à partir de 15 ans et propose notamment :\n• Des contenus éducatifs et des ressources d'information en santé.\n• Des outils numériques d'orientation vers des professionnelles et structures de santé.\n• Des contenus adaptés aux réalités sociales, culturelles et linguistiques locales.\n• Des espaces de participation aux tests utilisatrices et à la recherche, lorsque ces dispositifs sont ouverts.",
        bodyWo:
          "SaxalWér mooy benn service numerig bu xibaar, xamal ak jubluwaay ci wér-gu-yaram jigéen ñi ak wér-gu-doom.\n\nApp bi jëm ci jëfandikukat yi am 15 at walla ëpp te dafay jox :\n• Jataay yu jàng ak xibaar ci wér-gu-yaram.\n• Jumtukaay numerig yu jubluji ci doktoor ak structure yu wér-gu-yaram.\n• Jataay yu jubluji ci xew-xew, aada ak làkk yu réew mi.\n• Bérab yu jëfandikukat yi mën a bokk ci seetlu ak coppite, bu ñu leen ubbi.",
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
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, màndarga bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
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
        body: "La plateforme peut être utilisée par des adolescentes à partir de 15 ans. Les contenus sont conçus dans une approche pédagogique adaptée à différents groupes d'âge.\n\nLes utilisatrices mineures sont encouragées à consulter un adulte de confiance ou une professionnelle de santé pour toute question médicale. SaxalWér s'engage à appliquer une protection renforcée des données des utilisatrices mineures.",
        bodyWo:
          "Ndaw yi am 15 at walla ëpp mën nañu jëfandikoo app bi. Jataay yi ñu def ci benn jubluwaay bu jàng bu jubluji mboor-mag yu wuute.\n\nJëfandikukat yu ndaw ñu digal leen ñu dem ci benn mag bu ñu wóolu walla benn doktoor ngir laaj yu wér-gu-yaram. SaxalWér dafay teg benn aar bu réy ci xibaar yu jëfandikukat yu ndaw yi.",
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
    updated: 'Mise à jour : Décembre 2026',
    updatedWo: 'Yeesalaat : Desàmbar 2026',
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
        body: "Le site www.saxalwer.com mesure sa fréquentation et ses performances avec Vercel Web Analytics et Speed Insights, sans cookie ni identifiant publicitaire : pages vues, pays, type d'appareil et de navigateur, temps de chargement, uniquement sous forme de statistiques. Il collecte des données personnelles quand tu remplis un formulaire :\n• contact (nom, email, message), newsletter (email, langue), partenariats et participation (coordonnées, demande) ;\n• professionnel·les de santé (identité professionnelle, coordonnées, consentements ; coordonnées publiées seulement avec accord) ;\n• candidatures de testeuses, retours, bugs et signalements, via des formulaires Airtable ;\n• enquête sur les besoins, via un formulaire Google Forms.\n\nLe contenu des formulaires du site est transmis par email à l'équipe via Resend, et une confirmation t'est envoyée.",
        bodyWo:
          "Site www.saxalwer.com dafay natt ñi koy seetsi ak gaawaayu xëtam ak Vercel Web Analytics ak Speed Insights, te amul cookie walla identifiant publicité : xët yi ñu gis, réew, xeetu telefon walla navigateur, diiru yebu, ci statistig rekk. Dafay dajale xibaar yu nit bu nga feesalee benn formulaire :\n• contact (tur, email, bataaxal), newsletter (email, làkk), partenariat ak bokk (fan ñu lay jokkoo, laaj) ;\n• doktoor yi (sa liggéey, fan ñu lay jokkoo, ndigël ; fan ñu lay jokkoo dañu koy wone rekk bu nga ko nangoo) ;\n• bind ngir seetlu app bi, xalaat, njuumte ak tontu, ci formulaire Airtable ;\n• laaj yu soxla yi, ci benn formulaire Google Forms.\n\nLi nga bind ci formulaire yu site bi dañu koy yónnee ndawu SaxalWér ci email jaare ci Resend, te dañu lay yónnee benn wóorlu.",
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
        body: "Certaines fonctions ont besoin d'un serveur. Pour cela, l'application crée automatiquement un identifiant technique aléatoire, sans nom, sans email ni numéro de téléphone.\n• Assistant : ta question, les derniers échanges de la conversation (au plus 12 messages, y compris tes réponses aux questions de l'assistant sur tes symptômes) ton étape de vie (par exemple grossesse, contraception, ménopause, adolescence) et tes préférences de langage (niveau, ton, façon de parler), pour adapter la réponse. L'application retire automatiquement les emails et numéros. Voir la section suivante.\n• Messages vocaux de l'assistant : l'enregistrement est envoyé pour être transcrit en texte, puis n'est pas conservé par SaxalWér. Les notes vocales du journal et de « Ma consultation » restent sur ton téléphone ; elles ne sont envoyées pour transcription que si tu choisis « Mettre en texte ».\n• Communauté : tes messages et un pseudonyme différent pour chaque salon, visibles par les autres participantes du salon ; un message anonyme ne peut pas être relié à tes autres messages. Ta tranche d'âge sert seulement à t'ouvrir les salons de ton âge (15-17 ans ou adultes). Dans les salons 15-17 ans, et pour tout message contenant un numéro, un lien ou un réseau social, une modératrice lit le message avant sa publication, sans connaître ton identité ; un message signalé plusieurs fois est masqué en attendant sa relecture.\n• Tirage au sort : ton nombre de tickets, rattaché à l'identifiant technique.\n• Suggestions pour le glossaire, compteurs de lecture d'articles.\n• Rappels de la version web, seulement si tu les actives dans les Paramètres : l'adresse d'envoi de ton navigateur (fournie par Apple, Google ou Mozilla), ses clés de chiffrement, l'heure choisie et ton fuseau horaire. Le serveur n'envoie qu'un signal neutre par jour ; le texte du rappel est préparé sur ton téléphone. Désactiver les rappels ou effacer tes données supprime cette adresse.\n• Compteur d'utilisation, seulement si tu as accepté les statistiques anonymes : au plus une fois par jour, la façon dont l'app est ouverte (écran d'accueil, navigateur, iPhone ou Android), s'il s'agit de la première ouverture et une tranche de fréquence (1 jour, 2-3 jours ou 4 jours et plus sur les 7 derniers jours, calculée sur ton téléphone). Aucun identifiant : seuls des totaux par jour sont conservés.\n• Sécurité : ton adresse IP est utilisée par nos serveurs pour limiter les abus (nombre de requêtes).\n• Rapports de plantage : informations techniques sur l'erreur, après suppression automatique des données personnelles (emails, numéros, identifiants).\n• Version web de l'application, seulement si tu as accepté les statistiques anonymes, via Vercel Web Analytics et Speed Insights (vitesse de chargement) : la rubrique visitée (par exemple « bibliothèque », jamais l'article lu ni aucun paramètre), la date et l'heure, l'adresse de la page d'où tu arrives s'il y en a une (le plus souvent seulement le nom du site, selon ce que ce site transmet), une localisation approximative déduite de ta connexion (pays, région, ville), le système et le navigateur avec leur version, le type d'appareil, la vitesse de ta connexion et les temps de chargement de la page. Pas de cookie : la visite est reconnue par une empreinte de la connexion, effacée après 24 heures, et ces données ne servent qu'à des statistiques globales. Si tu retires ton accord, plus rien n'est envoyé.\n\nTon journal, ton suivi de cycle et de grossesse, ton profil détaillé (pathologies, contraception, religion) et le questionnaire d'orientation sensible ne sont jamais envoyés. Les rappels (règles, pilule…) sont programmés sur ton téléphone ; par défaut, ils n'affichent pas leur contenu sur l'écran verrouillé.",
        bodyWo:
          "Am na fonction yu soxla serveur. Ngir loolu, app bi dafay sos benn identifiant teknik bu amul tur, amul email te amul nimero.\n• Assistant : sa laaj, waxtaan yi mujj (12 bataaxal rekk, ak say tontu ci laaj yi assistant bi la laaj ci say metit) ak fan nga tollu ci sa dund (misaal biir, contraception, ménopause, ndaw), ngir jubluji tontu bi. App bi dafay far email ak nimero yi. Xoolal xaaj bi ci topp.\n• Bataaxal yu baat yu assistant bi : dañu koy yónnee ngir bind ko, te SaxalWér du ko denc. Baat yi nga denc ci journal ak ci « Ma consultation » dañuy des ci sa telefon ; duñu leen yónnee ngir bind leen ndare nga tànn « Mettre en texte ».\n• Mbokk : say bataaxal ak benn turu-mbind bu wuute ci salon bu nekk, ñi bokk ci salon bi mën nañu leen gis ; bataaxal bu nëbbu, kenn mënu koo boole ak say yeneen bataaxal. Sa at dafay def rekk ngir ubbi la salon yi dëppoo ak sa at (15-17 at walla mag ñi). Ci salon yu 15-17 at, ak bataaxal bu am nimero, lien walla réseau social, benn modératrice dafay jàng bataaxal bi balaa ñu koy wone, te du xam ki ko bind ; bataaxal bu ñu siggil ay yoon dañu koy nëbb ba ñu koy seetaat.\n• Tirage : limu say tickets, ci identifiant teknik bi.\n• Baat yu ñu artu ngir glossaire, limu jàng yu artikel yi.\n• Fattali yu version web, su nga leen ubbee ci Paramètres rekk : adresu yónnee bu sa navigateur (Apple, Google walla Mozilla moo koy jox), ay caabim, waxtu wi nga tànn ak sa fuseau horaire. Serveur bi dafay yónnee rekk benn màndarga bu amul dara ci bés ; bind bi ci sa telefon lañu koy waajal. Su nga fey fattali yi walla nga far sa xibaar, adres boobu dafay far.\n• Limkat jëfandikoo, su nga nangoo statistig yu nëbbu rekk : benn yoon ci bés rekk, naka nga ubbee app bi (ekraan bu njëkk, navigateur, iPhone walla Android), ndax mooy yoon wu njëkk, ak ñaata yoon (1 fan, 2-3 fan walla 4 fan ak lu ëpp ci 7 fan yi mujj, ci sa telefon lañu koy lim). Amul identifiant : lim yu boole ci bés rekk lañuy denc.\n• Kaaraange : sa adres IP dañu koy jëfandikoo ngir wàññi njublan (limu laaj yi).\n• Rapport yu njuumte : xibaar teknik ci njuumte bi, te dañu far xibaar yu nit yi (email, nimero, identifiant).\n• Version web bu app bi, su nga nangoo statistig yu nëbbu rekk, jaare ci Vercel Web Analytics ak Speed Insights (gaawaayu yebu) : xaaj bi nga seet (misaal « bibliothèque », mukk artikel bi nga jàng), bés ak waxtu, adresu xët bi nga jóge su amee (lu ëpp, turu site bi rekk, ci li site boobu yónnee), fi nga nekk ci lu jege (réew, diiwaan, dëkk) ci sa connexion, système ak navigateur ak seen version, xeetu telefon, gaawaayu sa connexion ak diiru yebu xët wi. Amul cookie : dañuy xàmmee seetsi bi ci benn màndarga bu connexion bi, te dañu koy far ginnaaw 24 waxtu ; statistig yu boole rekk lañu ciy def. Su nga dindi sa ndigël, dara du génn.\n\nSa journal, sa topp weer ak biir, sa profil bu mat (feebar, contraception, diine) ak laaj yu nëbbu yi, duñu mukk leen yónnee. Fattali yi (règles, pilule…) ci sa telefon lañu leen di def ; ci kanam, duñu wone li ci biir ci ekraan bu tëju bi.",
      },
      {
        heading: "L'assistant et l'intelligence artificielle",
        headingWo: 'Assistant bi ak IA',
        body: "Pendant la phase de test, les réponses de l'assistant sont produites par Gemini, un modèle d'intelligence artificielle de Google, fournisseur externe appelé depuis nos serveurs. Google reçoit ta question, les derniers échanges et ton étape de vie, mais ni ton identifiant, ni ton journal, ni ton suivi de cycle, ni ton profil détaillé. Les messages vocaux sont transcrits par le service Whisper d'OpenAI.\n\nSaxalWér n'enregistre pas le contenu de tes questions sur ses serveurs : nos journaux techniques ne gardent que des informations de fonctionnement (durée, erreur, niveau d'orientation). Pendant la phase de test, Google peut utiliser les contenus reçus pour améliorer ses modèles ; OpenAI traite les messages vocaux selon les conditions de son service d'API.\n\nAvant ta première question, l'application te demande ton accord. Tu peux utiliser SaxalWér sans l'assistant. N'écris donc ni ton nom, ni ton numéro, ni aucun détail qui permettrait de t'identifier (adresse, lieu de travail, nom d'un proche…) dans tes questions. L'assistant donne des informations, jamais un diagnostic.",
        bodyWo:
          "Ci jamono ji ñuy seetlu app bi, tontu yu assistant bi, Gemini moo leen di def, IA bu Google, benn prestataire bu bitti bu ñu koy woo jaare ci sunu serveur. Google dafay jot sa laaj, waxtaan yi mujj ak fan nga tollu ci sa dund, waaye du jot sa identifiant, sa journal, sa topp weer walla sa profil bu mat. Bataaxal yu baat yi, service Whisper bu OpenAI moo leen di bind.\n\nSaxalWér du denc li nga laaj ci serveur yi : sunu journal teknik dañuy denc rekk xibaar ci naka la dox (diir, njuumte, xëtu jubluwaay). Ci jamono ji ñuy seetlu app bi, Google mën na jëfandikoo li mu jot ngir gën a defar ay modelam ; OpenAI dafay jëfe bataaxal yu baat yi ci sàrt yu service API bi.\n\nBalaa sa laaj bu jëkk, app bi dafay laaj sa ndigël. Mën nga jëfandikoo SaxalWér te jëfandikoowul assistant bi. Moo tax, bul bind ci say laaj sa tur, sa nimero walla benn xibaar bu mën a tax ñu xàmme la (adres, fi nga liggéeye, turu sa mbokk…). Assistant bi dafay jox xibaar rekk, du mukk diagnostic.",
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
        body: "SaxalWér fait appel aux prestataires techniques suivants, liés par leurs conditions de traitement des données :\n• Supabase (base de données, fonctions serveur) : serveurs à Paris, Union européenne.\n• Google (Gemini, assistant ; Google Forms, enquête sur les besoins) : États-Unis ou autres pays où Google traite les données.\n• OpenAI (Whisper, transcription des messages vocaux) : États-Unis.\n• Vercel (hébergement du site et de la version web, statistiques de fréquentation et de vitesse sans cookie ; pour la version web de l'application, seulement avec ton accord) : États-Unis et réseau mondial.\n• Sentry (rapports de plantage nettoyés) : États-Unis.\n• Services de notification d'Apple, Google ou Mozilla, selon ton navigateur (acheminement du signal neutre des rappels de la version web, si tu les actives) : États-Unis.\n• Resend (envoi à l'équipe du contenu des formulaires du site et des emails de confirmation) : États-Unis.\n• Airtable (formulaires de candidature des testeuses, de partenariat, de retours et de bugs ; suivi des tests) : États-Unis.\n\nCes prestataires sont situés hors du Sénégal. SaxalWér en informe la Commission de protection des données personnelles (CDP), comme le prévoit l'article 49 de la loi n° 2008-12.",
        bodyWo:
          "SaxalWér dafay liggéeyloo ñi ci topp, te ñu ngi takku ci seen sàrt ci jëfe xibaar yi :\n• Supabase (base de données, fonction serveur) : serveur yi ci Paris, Union européenne.\n• Google (Gemini, assistant ; Google Forms, laaj yu soxla yi) : Amerik walla yeneen réew yu Google di jëfe xibaar yi.\n• OpenAI (Whisper, bind bataaxal yu baat) : Amerik.\n• Vercel (dëkkal site bi ak version web bi, statistig ci seetsi ak gaawaay yu amul cookie ; ci version web bu app bi, su nga nangoo rekk) : Amerik ak àdduna bi.\n• Sentry (rapport yu njuumte yu ñu raxas) : Amerik.\n• Service notification yu Apple, Google walla Mozilla, ci sa navigateur (yóbbu màndarga bu amul dara bu fattali yu version web, su nga leen ubbee) : Amerik.\n• Resend (yónnee ndaw yi li ñu bind ci formulaire yu site bi ak email yu wóorlu) : Amerik.\n• Airtable (formulaire yu bind ngir seetlu, partenariat, xalaat ak njuumte ; topp seetlu yi) : Amerik.\n\nÑi ñuy liggéeyloo nekkuñu ci Senegaal. SaxalWér dafay xamal Commission de protection des données personnelles (CDP), ni ko artikel 49 bu sàrt n° 2008-12 waxe.",
      },
      {
        heading: 'Durées de conservation',
        headingWo: 'Diir bu ñuy denc',
        body: "• Données sur ton téléphone : jusqu'à ce que tu les effaces ou que tu désinstalles l'application.\n• Identifiant technique, tickets et messages de la communauté : supprimés 12 mois après ta dernière utilisation de l'application.\n• Compteurs de sécurité liés à l'adresse IP : 24 heures.\n• Messages envoyés via le formulaire de contact : 12 mois après le dernier échange.\n• Demandes de partenariat et de participation : 12 mois après le dernier échange.\n• Demandes des professionnel·les de santé : tant que la fiche est publiée dans l'annuaire ; 12 mois après la demande si elle n'est pas publiée.\n• Inscription à la newsletter : jusqu'à ta désinscription.\n• Réponses à l'enquête sur les besoins (Google Forms) : durée du pilote, puis 6 mois.\n• Candidatures et données de participation aux tests : durée du pilote, puis 6 mois ; les données de recherche suivent le protocole autorisé.\n• Rapports de plantage : 90 jours.",
        bodyWo:
          "• Xibaar yi ci sa telefon : ba nga leen far walla nga far app bi.\n• Identifiant teknik, tickets ak bataaxal yu mbokk : dañu leen di far 12 weer ginnaaw bi nga mujjee jëfandikoo app bi.\n• Lim yu kaaraange yu aju ci adres IP : 24 waxtu.\n• Bataaxal yu formulaire contact : 12 weer ginnaaw waxtaan bu mujj.\n• Laaj yu partenariat ak bokk : 12 weer ginnaaw waxtaan bu mujj.\n• Laaj yu doktoor yi : li feek fiche bi ngi ci annuaire bi ; 12 weer ginnaaw laaj bi su ñu ko wonul.\n• Newsletter : ba nga génn ci.\n• Tontu ci laaj yu soxla yi (Google Forms) : diiru pilote bi, ak 6 weer.\n• Bind ak bokk ci seetlu yi : diiru pilote bi, ak 6 weer ; xibaar yu gëstu yi dañuy topp protocole bi ñu nangu.\n• Rapport yu njuumte : 90 fan.",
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
          "Ci sàrt n° 2008-12, mën nga laaj gis sa xibaar, defar leen walla far leen, te mën nga bañ ñu jëfe leen.\n• Ci sa telefon : soppi sa xibaar ci app bi, walla jëfandikoo « Fassal sama xibaar te génn » ci Profil.\n• Ci sunu serveur walla ci sunu formulaire : bind ci contact@saxalwer.com. Ndegam sa compte amul tur, mën nañu laaj identifiant bi feeñ ci app bi ngir gis sa xibaar. Dinanu tontu ci benn weer.\n\nMën nga itam yónnee benn plainte ci Commission de protection des données personnelles bu Senegaal (CDP), www.cdp.sn.",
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
    titleWo: 'Xibaari yoon',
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
