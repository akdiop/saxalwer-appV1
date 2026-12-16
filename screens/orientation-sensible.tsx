import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLeaveScreen } from '../components/BackButton';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp, type SensitiveOrientationLevel } from '../context/appcontext';
import { newInstanceId, trackEvent } from '../lib/datalab';
import ScreenHeader from '../components/ScreenHeader';

type Step = 1 | 2 | 3 | 4 | 5;

type Choice = {
  id: string;
  fr: string;
  wo: string;
  icon: string;
  iconSet: 'feather' | 'mci';
};

type QuestionBlockProps = {
  titleFr: string;
  titleWo: string;
  descFr?: string;
  descWo?: string;
  options: Choice[];
  value: string | null;
  onChange: (value: string | null) => void;
  wo: boolean;
  multiple?: boolean;
};

const COLORS = {
  bg: '#FDFAF5',
  deepGreen: '#1A3C34',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  terracotta: '#A65D40',
  border: 'rgba(26,60,52,0.1)',
};

const MOOD_OPTIONS: Choice[] = [
  { id: 'anxious', fr: 'Anxieuse', wo: 'Dama jaaxle', icon: 'alert-circle', iconSet: 'feather' },
  { id: 'ashamed', fr: 'Gênée ou honteuse', wo: 'Dama rus walla am gàcce', icon: 'eye-off', iconSet: 'feather' },
  { id: 'isolated', fr: 'Seule face à cela', wo: 'Sama kenn laa ci nekk', icon: 'account-off-outline', iconSet: 'mci' },
  { id: 'ready', fr: 'Prête à avancer', wo: 'Pare naa ngir dem kanam', icon: 'check-circle', iconSet: 'feather' },
];

const TABOO_OPTIONS: Choice[] = [
  { id: 'taboo-open', fr: 'On peut en parler sans grand malaise autour de moi', wo: 'Mën nañu ci wax te kenn du ci jaaxle ci sama wet', icon: 'check-circle', iconSet: 'feather' },
  { id: 'taboo-sensitive', fr: 'Le sujet est sensible, on en parle peu', wo: 'Mbir mi dafa jafe, ñu néew ñoo ci wax', icon: 'alert-circle', iconSet: 'feather' },
  { id: 'very-taboo', fr: 'Le sujet est très tabou autour de moi', wo: 'Mbir mi dañu koy nëbb lool ci sama wet', icon: 'shield-off', iconSet: 'feather' },
];

const JUDGMENT_OPTIONS: Choice[] = [
  { id: 'judgment-low', fr: 'Je crains peu les réactions autour de moi', wo: 'Ragaluma lool li ñu ma wër di def', icon: 'shield', iconSet: 'feather' },
  { id: 'judgment-family', fr: 'Je crains surtout les réactions du foyer ou de la famille', wo: 'Li ma gën a ragal mooy li kër gi walla njaboot gi di def', icon: 'home', iconSet: 'feather' },
  { id: 'judgment-partner', fr: 'Je crains surtout le partenaire ou la belle-famille', wo: 'Li ma gën a ragal mooy sama jëkkër walla sama goro yi', icon: 'user', iconSet: 'feather' },
  { id: 'judgment-community', fr: 'Je crains surtout le voisinage, la communauté ou les rumeurs', wo: 'Li ma gën a ragal mooy dëkkandoo yi, mbootaay mi walla xibaar yuy wër', icon: 'users', iconSet: 'feather' },
  { id: 'judgment-wide', fr: 'J’ai l’impression que je serais jugée par plusieurs côtés', wo: 'Dama yëg ne ñu bare dinañu ma àtte', icon: 'message-square', iconSet: 'feather' },
];

const NORM_OPTIONS: Choice[] = [
  { id: 'norms-flexible', fr: 'J’ai une marge de choix personnelle sur ces sujets', wo: 'Mën naa tànn sama bopp ci mbir yii', icon: 'compass', iconSet: 'feather' },
  { id: 'norms-discuss', fr: 'Je dois tenir compte des attentes du foyer avant d’agir', wo: 'War naa xool li kër gi di xaar balaa may jëf', icon: 'users', iconSet: 'feather' },
  { id: 'norms-role', fr: 'On attend de moi de rester discrète ou de ne pas décider seule', wo: 'Dañu ma xaar ma nëbb walla ma bañ a dogal sama kenn', icon: 'eye-off', iconSet: 'feather' },
  { id: 'norms-control', fr: 'Des règles familiales, sociales ou religieuses limitent clairement ma marge', wo: 'Aaday njaboot, aaday askan walla diine dañuy wàññi bu leer li ma mën a tànn', icon: 'lock', iconSet: 'feather' },
];

const EXPRESSION_OPTIONS: Choice[] = [
  { id: 'expression-free', fr: 'Je peux nommer clairement le sujet', wo: 'Mën naa tudd mbir mi bu leer', icon: 'message-circle', iconSet: 'feather' },
  { id: 'expression-neutral', fr: 'Je préfère employer des mots neutres ou indirects', wo: 'Dama gën a bëgg jëfandikoo ay baat yu dal walla yu dul tudd mbir mi', icon: 'type', iconSet: 'feather' },
  { id: 'expression-hidden', fr: 'Je parle en généralités pour éviter d’être repérée', wo: 'Dama wax ci lu yaatu ngir kenn bañ a xam li may wax', icon: 'slash', iconSet: 'feather' },
  { id: 'cannot-name', fr: 'Je n’arrive pas à nommer clairement ce qui me préoccupe', wo: 'Mënuma tudd bu leer li may jaaxle', icon: 'help-circle', iconSet: 'feather' },
];

const DECISION_OPTIONS: Choice[] = [
  { id: 'decision-independent', fr: 'Je décide seule si je veux consulter', wo: 'Sama kenn laay dogal ndax dinaa seetal doktoor', icon: 'check-circle', iconSet: 'feather' },
  { id: 'decision-discussed', fr: 'Je peux décider, mais j’en parle souvent avec quelqu’un du foyer', wo: 'Mën naa dogal, waaye lu ëpp dama ciy waxtaan ak kenn ci kër gi', icon: 'message-circle', iconSet: 'feather' },
  { id: 'decision-shared', fr: 'La décision se prend généralement à plusieurs', wo: 'Lu ëpp, ñu bare ñoo ciy dogal', icon: 'users', iconSet: 'feather' },
  { id: 'decision-controlled', fr: 'Une autre personne a souvent le dernier mot', wo: 'Lu ëpp, keneen moo yor kàddu gu mujj gi', icon: 'lock', iconSet: 'feather' },
];

const PERMISSION_OPTIONS: Choice[] = [
  { id: 'permission-none', fr: 'Je n’ai pas besoin d’autorisation pour consulter', wo: 'Soxlaawuma ndigël ngir seetal doktoor', icon: 'shield', iconSet: 'feather' },
  { id: 'permission-inform', fr: 'Je préfère prévenir quelqu’un, sans permission formelle', wo: 'Dama gën a bëgg xamal kenn, te du laaj ndigël', icon: 'bell', iconSet: 'feather' },
  { id: 'permission-implicit', fr: 'Il vaut mieux obtenir un accord implicite avant d’y aller', wo: 'Gën na ma am ndigël gu ñu waxul balaa may dem', icon: 'check-square', iconSet: 'feather' },
  { id: 'permission-explicit', fr: 'Je dois demander une permission claire avant une consultation', wo: 'War naa laaj ndigël gu leer balaa may seetal doktoor', icon: 'key', iconSet: 'feather' },
];

const EXPLANATION_OPTIONS: Choice[] = [
  { id: 'explanation-free', fr: 'Je peux consulter sans me justifier', wo: 'Mën naa seetal doktoor te bañ a leeral lu tax', icon: 'check-circle', iconSet: 'feather' },
  { id: 'explanation-brief', fr: 'Je donne parfois une explication rapide', wo: 'Yenn saa yi dama wax lu gàtt', icon: 'file-text', iconSet: 'feather' },
  { id: 'explanation-detailed', fr: 'Je dois expliquer pourquoi, avec qui et pour combien de temps', wo: 'War naa wax lu tax, ak kan, ak ñaata diir', icon: 'clipboard', iconSet: 'feather' },
  { id: 'explanation-avoid', fr: 'Je reporte parfois la consultation pour éviter d’avoir à me justifier', wo: 'Yenn saa yi dama yeexal seetu doktoor ngir bañ a leeral lu tax', icon: 'clock', iconSet: 'feather' },
];

const MONEY_OPTIONS: Choice[] = [
  { id: 'money-independent', fr: 'J’ai les moyens et je contrôle l’argent pour consulter', wo: 'Am naa xaalis te maa ko yor ngir seetal doktoor', icon: 'credit-card', iconSet: 'feather' },
  { id: 'money-shared', fr: 'L’argent pour les soins dépend souvent d’une autre personne', wo: 'Lu ëpp, xaalisu faju gi keneen lay aju', icon: 'users', iconSet: 'feather' },
  { id: 'money-discreet', fr: 'Je dois parfois trouver l’argent discrètement ou sans tout expliquer', wo: 'Yenn saa yi war naa wut xaalis ci sutura walla te bañ a leeral lépp', icon: 'eye-off', iconSet: 'feather' },
  { id: 'money-control', fr: 'Je ne contrôle pas toujours l’argent pour me déplacer ou consulter', wo: 'Du saa su nekk laay yor xaalis bi ngir dem walla seetal doktoor', icon: 'wallet', iconSet: 'mci' },
];

const MOBILITY_OPTIONS: Choice[] = [
  { id: 'mobility-independent', fr: 'Je peux me rendre seule dans un centre de santé', wo: 'Mën naa dem sama kenn ci bérébu faju', icon: 'map-pin', iconSet: 'feather' },
  { id: 'mobility-supported', fr: 'J’ai parfois besoin d’être aidée pour m’organiser ou me déplacer', wo: 'Yenn saa yi soxla naa ndimbal ngir waajal walla dem', icon: 'navigation', iconSet: 'feather' },
  { id: 'mobility-accompanied', fr: 'Le déplacement est plus simple si quelqu’un m’accompagne ou le valide', wo: 'Dem bi dafay gën a yomb bu kenn àndee ak man walla nangu ko', icon: 'user-check', iconSet: 'feather' },
  { id: 'mobility-limit', fr: 'Je ne peux pas toujours aller seule à un centre de santé', wo: 'Du saa su nekk laa mën a dem sama kenn ci bérébu faju', icon: 'navigation-off-outline', iconSet: 'mci' },
];

const CONSULT_ACCESS_OPTIONS: Choice[] = [
  { id: 'consult-free', fr: 'Je peux choisir seule le lieu et le moment de la consultation', wo: 'Mën naa tànn sama kenn fan laay seetal doktoor ak kañ', icon: 'compass', iconSet: 'feather' },
  { id: 'consult-discreet', fr: 'Je peux consulter, mais il faut trouver le bon moment ou un prétexte discret', wo: 'Mën naa seetal doktoor, waaye war naa wut jamono ju baax walla lay bu nëbbu', icon: 'clock', iconSet: 'feather' },
  { id: 'consult-accompanied', fr: 'L’accès est plus simple si quelqu’un sait, m’accompagne ou organise', wo: 'Dem bi dafay gën a yomb bu kenn xamee, àndee ak man walla waajal ko', icon: 'users', iconSet: 'feather' },
  { id: 'consult-authorized', fr: 'L’accès dépend d’un accord ou d’une autorisation explicite', wo: 'Dem bi dafa aju ci nangu walla ndigël gu leer', icon: 'lock', iconSet: 'feather' },
];

const PRIVATE_TALK_OPTIONS: Choice[] = [
  { id: 'private-talk-free', fr: 'Je peux parler seule avec la soignante ou le soignant', wo: 'Mën naa waxtaan sama kenn ak fajkat bi', icon: 'message-circle', iconSet: 'feather' },
  { id: 'private-talk-limited', fr: 'Même en consultation, je n’ose pas toujours dire le fond du sujet', wo: 'Doonte ci seetu doktoor, du saa su nekk laa am fit wax li ci biir', icon: 'message-square', iconSet: 'feather' },
  { id: 'private-talk-present', fr: 'Une personne de mon entourage veut souvent être présente ou tout savoir', wo: 'Am na ku ci sama wet ku faral di bëgg a teew walla xam lépp', icon: 'user', iconSet: 'feather' },
  { id: 'private-talk-none', fr: 'Il est difficile d’avoir un échange vraiment privé', wo: 'Jafe na am waxtaan wu nëbbu dëgg-dëgg', icon: 'slash', iconSet: 'feather' },
];

const ACCESS_OPTIONS: Choice[] = [
  { id: 'discreet-chat', fr: 'Un espace très discret pour poser mes questions', wo: 'Ab bérab bu nëbbu lool ngir laaj sama laaj', icon: 'message-circle', iconSet: 'feather' },
  { id: 'neutral-words', fr: 'Des mots neutres, moins frontaux', wo: 'Ay baat yu dal, yu dul tudd mbir mi ci kanam', icon: 'type', iconSet: 'feather' },
  { id: 'prepare-consultation', fr: 'Préparer ce que je peux dire en consultation', wo: 'Waajal li ma mën a wax ci seetu doktoor', icon: 'file-text', iconSet: 'feather' },
  { id: 'safe-center', fr: 'Repérer un lieu ou un moment plus sûr pour consulter', wo: 'Gis ab bérab walla ab jamono bu gën a wóor ngir seetal doktoor', icon: 'map-pin', iconSet: 'feather' },
  { id: 'trusted-support', fr: 'Identifier une personne de confiance qui peut m’appuyer', wo: 'Xàmmee ab nit ku ma wóolu ku ma mën a dimbali', icon: 'user-check', iconSet: 'feather' },
  { id: 'know-rights', fr: 'Comprendre mes marges de décision et mes droits', wo: 'Xam li ma mën a dogal ak sama sañ-sañ', icon: 'compass', iconSet: 'feather' },
];

function ChoiceIcon({ item }: { item: Choice }) {
  if (item.iconSet === 'mci') {
    return <MaterialCommunityIcons name={item.icon as any} size={16} color={COLORS.deepGreen} />;
  }
  return <Feather name={item.icon as any} size={16} color={COLORS.deepGreen} />;
}

function QuestionBlock({
  titleFr,
  titleWo,
  descFr,
  descWo,
  options,
  value,
  onChange,
  wo,
  multiple = false,
}: QuestionBlockProps) {
  // Choix multiples : ids séparés par des virgules dans la même réponse.
  const selected = multiple ? (value ? value.split(',') : []) : [];
  const toggle = (id: string) => {
    const next = selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id];
    onChange(next.length ? next.join(',') : null);
  };
  return (
    <View style={styles.topicBlock}>
      <Text style={styles.topicTitle}>{wo ? titleWo : titleFr}</Text>
      {descFr || descWo ? <Text style={styles.topicDesc}>{wo ? descWo : descFr}</Text> : null}
      {multiple ? (
        <Text style={styles.topicHint}>{wo ? 'Mën nga tànn lu ëpp benn.' : 'Plusieurs choix possibles.'}</Text>
      ) : null}
      <View style={styles.grid}>
        {options.map((item) => {
          const active = multiple ? selected.includes(item.id) : value === item.id;
          return (
            <Pressable
              key={item.id}
              style={[styles.choice, active && styles.choiceActive]}
              onPress={() => (multiple ? toggle(item.id) : onChange(item.id))}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={multiple ? { checked: active } : { selected: active }}
            >
              <ChoiceIcon item={item} />
              <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{wo ? item.wo : item.fr}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function isOneOf(value: string | null | undefined, ids: string[]) {
  return value ? ids.includes(value) : false;
}

function hasSocialConstraint(answers: Record<string, string | null>) {
  return (
    answers['taboos'] !== 'taboo-open' ||
    answers['judgment'] !== 'judgment-low' ||
    answers['norms'] !== 'norms-flexible' ||
    answers['expression'] !== 'expression-free'
  );
}

function hasHouseholdDecisionConstraint(answers: Record<string, string | null>) {
  return (
    answers['decision'] !== 'decision-independent' ||
    answers['permission'] !== 'permission-none' ||
    answers['explanation'] !== 'explanation-free'
  );
}

function hasFinancialConstraint(answers: Record<string, string | null>) {
  return answers['money'] !== 'money-independent';
}

function hasMobilityConstraint(answers: Record<string, string | null>) {
  return answers['mobility'] !== 'mobility-independent';
}

function hasAuthorizedAccessConstraint(answers: Record<string, string | null>) {
  return answers['consultAccess'] !== 'consult-free';
}

function hasPrivateConsultConstraint(answers: Record<string, string | null>) {
  return answers['privateTalk'] !== 'private-talk-free';
}

function hasEmotionalLoad(answers: Record<string, string | null>) {
  return isOneOf(answers['mood'], ['anxious', 'ashamed', 'isolated']);
}

function getRiskDimensions(answers: Record<string, string | null>) {
  const dimensions: string[] = [];

  if (hasSocialConstraint(answers)) {
    dimensions.push('Tabous et normes sociales');
  }
  if (hasHouseholdDecisionConstraint(answers)) {
    dimensions.push('Gestion des décisions au sein du foyer');
  }
  if (hasFinancialConstraint(answers)) {
    dimensions.push('Autonomie financière');
  }
  if (hasMobilityConstraint(answers)) {
    dimensions.push('Déplacement vers les soins');
  }
  if (hasAuthorizedAccessConstraint(answers)) {
    dimensions.push('Accès autorisé à la consultation');
  }
  if (hasPrivateConsultConstraint(answers)) {
    dimensions.push('Confidentialité pendant la consultation');
  }
  if (hasEmotionalLoad(answers)) {
    dimensions.push('Charge émotionnelle');
  }

  return dimensions;
}

function getPrivacyRisk(answers: Record<string, string | null>) {
  return (
    answers['taboos'] === 'very-taboo' ||
    isOneOf(answers['judgment'], ['judgment-partner', 'judgment-community', 'judgment-wide']) ||
    answers['norms'] === 'norms-control' ||
    isOneOf(answers['expression'], ['expression-hidden', 'cannot-name']) ||
    isOneOf(answers['permission'], ['permission-implicit', 'permission-explicit']) ||
    isOneOf(answers['explanation'], ['explanation-detailed', 'explanation-avoid']) ||
    isOneOf(answers['money'], ['money-discreet', 'money-control']) ||
    isOneOf(answers['mobility'], ['mobility-accompanied', 'mobility-limit']) ||
    isOneOf(answers['consultAccess'], ['consult-discreet', 'consult-accompanied', 'consult-authorized']) ||
    isOneOf(answers['privateTalk'], ['private-talk-present', 'private-talk-none'])
  );
}

function getLevel(answers: Record<string, string | null>): SensitiveOrientationLevel {
  const strongSignals = [
    answers['taboos'] === 'very-taboo',
    isOneOf(answers['judgment'], ['judgment-partner', 'judgment-community', 'judgment-wide']),
    answers['norms'] === 'norms-control',
    isOneOf(answers['expression'], ['expression-hidden', 'cannot-name']),
    answers['decision'] === 'decision-controlled',
    answers['permission'] === 'permission-explicit',
    answers['explanation'] === 'explanation-avoid',
    isOneOf(answers['money'], ['money-discreet', 'money-control']),
    answers['mobility'] === 'mobility-limit',
    answers['consultAccess'] === 'consult-authorized',
    answers['privateTalk'] === 'private-talk-none',
    answers['mood'] === 'isolated',
  ].filter(Boolean).length;

  const moderateSignals = [
    answers['taboos'] === 'taboo-sensitive',
    answers['judgment'] === 'judgment-family',
    isOneOf(answers['norms'], ['norms-discuss', 'norms-role']),
    answers['expression'] === 'expression-neutral',
    isOneOf(answers['decision'], ['decision-discussed', 'decision-shared']),
    isOneOf(answers['permission'], ['permission-inform', 'permission-implicit']),
    isOneOf(answers['explanation'], ['explanation-brief', 'explanation-detailed']),
    answers['money'] === 'money-shared',
    isOneOf(answers['mobility'], ['mobility-supported', 'mobility-accompanied']),
    isOneOf(answers['consultAccess'], ['consult-discreet', 'consult-accompanied']),
    isOneOf(answers['privateTalk'], ['private-talk-limited', 'private-talk-present']),
    isOneOf(answers['mood'], ['anxious', 'ashamed']),
  ].filter(Boolean).length;

  if (strongSignals >= 3) {
    return 'priority';
  }
  if (strongSignals >= 1 || moderateSignals >= 2) {
    return 'recommended';
  }
  return 'surveillance';
}

export default function OrientationSensiblePage() {
  const router = useRouter();
  const leaveScreen = useLeaveScreen();
  // Mesure d'usage : le parcours sensible n'est pas distingué du parcours
  // général (catalogue : « parcours précis », « niveau de risque » et
  // « catégories de violence » interdits).
  const orientationInstanceId = React.useRef(newInstanceId()).current;
  React.useEffect(() => {
    trackEvent('orientation_started', {}, { instanceId: orientationInstanceId });
  }, [orientationInstanceId]);
  const { language, saveSensitiveOrientation, discreteMode } = useApp();
  const wo = language === 'wo';

  const [step, setStep] = React.useState<Step>(1);
  // Nouvelle étape : on repart du haut de la page.
  const scrollRef = React.useRef<ScrollView>(null);
  React.useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);
  const [mood, setMood] = React.useState<string | null>(null);
  const [taboos, setTaboos] = React.useState<string | null>(null);
  const [judgment, setJudgment] = React.useState<string | null>(null);
  const [norms, setNorms] = React.useState<string | null>(null);
  const [expression, setExpression] = React.useState<string | null>(null);
  const [decision, setDecision] = React.useState<string | null>(null);
  const [permission, setPermission] = React.useState<string | null>(null);
  const [explanation, setExplanation] = React.useState<string | null>(null);
  const [money, setMoney] = React.useState<string | null>(null);
  const [mobility, setMobility] = React.useState<string | null>(null);
  const [consultAccess, setConsultAccess] = React.useState<string | null>(null);
  const [privateTalk, setPrivateTalk] = React.useState<string | null>(null);
  const [access, setAccess] = React.useState<string | null>(null);

  const answers = React.useMemo(
    () => ({
      mood,
      taboos,
      judgment,
      norms,
      expression,
      decision,
      permission,
      explanation,
      money,
      mobility,
      consultAccess,
      privateTalk,
      access,
    }),
    [access, consultAccess, decision, explanation, expression, judgment, mobility, money, mood, norms, permission, privateTalk, taboos]
  );

  const riskDimensions = React.useMemo(() => getRiskDimensions(answers), [answers]);
  const privacyRisk = React.useMemo(() => getPrivacyRisk(answers), [answers]);
  const level = React.useMemo(() => getLevel(answers), [answers]);

  function submit() {
    saveSensitiveOrientation({
      answers,
      completedAt: Date.now(),
      level,
      riskDimensions,
      privacyRisk,
    });

    trackEvent('orientation_completed', { completed: true }, { instanceId: orientationInstanceId });

    // Avant : on repartait direct sur l'accueil, sans jamais montrer à
    // l'utilisatrice ce qu'on avait compris de sa situation. On affiche
    // maintenant un aperçu bienveillant (étape 5) avant de continuer.
    setStep(5);
  }

  const canStep1 = !!mood;
  const canStep2 = !!taboos && !!judgment && !!norms && !!expression;
  const canStep3 = !!decision && !!permission && !!explanation && !!money && !!mobility;
  const canSubmit = !!consultAccess && !!privateTalk && !!access;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          onBack={step < 5 ? () => (step === 1 ? leaveScreen() : setStep((step - 1) as Step)) : null}
          title={wo ? 'Orientation sensible' : 'Orientation sensible'}
          subtitle={step < 5 ? (wo ? `Tappaat ${step}/4` : `Étape ${step}/4`) : (wo ? 'Jeexal' : 'Terminé')}
        />

        {step < 5 ? (
        <>
        <View style={styles.progressWrap}>
          {[1, 2, 3, 4].map((v) => (
            <View key={v} style={[styles.progressBar, step >= v && styles.progressBarActive]} />
          ))}
        </View>

        <View style={[styles.infoCard, discreteMode && styles.blurred]}>
          <Text style={styles.infoTitle}>
            {wo ? 'Yoon wii dafay xool itam li nga mën a war a waxtaane balaa ngay seetal doktoor' : 'Ce parcours regarde aussi ce qu’il faut parfois négocier avant une consultation'}
          </Text>
          <Text style={styles.infoText}>
            {wo
              ? 'Dafay gën a xóotal ci mbir yi ñuy nëbb, aaday askan, ni ñuy dogale ci kër gi, ndigël gu ñu wax walla gu ñu waxul, xaalis bi, dem bi ak ndax mën nga wax ci sa bopp ci seetu doktoor bi.'
              : 'Il explore plus finement les tabous, les normes sociales, la façon dont les décisions se gèrent dans le foyer, les autorisations implicites ou explicites, l’argent, le déplacement et la possibilité de parler librement en consultation.'}
          </Text>
        </View>
        </>
        ) : null}

        {step === 1 ? (
          <View style={[styles.section, discreteMode && styles.blurred]}>
            <Text style={styles.sectionTitle}>
              {wo ? 'Naka ngay yëge sa bopp ci mbir yii ?' : 'Comment te sens-tu face à ces sujets ?'}
            </Text>
            <Text style={styles.sectionDesc}>
              {wo ? 'Tànnal li gën a dëppoo ak li ngay yëg léegi' : 'Choisis ce qui correspond le mieux à ton ressenti actuel'}
            </Text>
            <View style={styles.grid}>
              {MOOD_OPTIONS.map((item) => {
                const active = mood === item.id;
                return (
                  <Pressable key={item.id} style={[styles.choice, active && styles.choiceActive]} onPress={() => setMood(item.id)}>
                    <ChoiceIcon item={item} />
                    <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{wo ? item.wo : item.fr}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Pressable style={[styles.nextBtn, !canStep1 && styles.nextBtnDisabled]} onPress={() => canStep1 && setStep(2)}>
              <Text style={styles.nextText}>{wo ? 'Kontine' : 'Continuer'}</Text>
              <Feather name="chevron-right" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={[styles.section, discreteMode && styles.blurred]}>
            <Text style={styles.sectionTitle}>
              {wo ? 'Ci sa wet, naka lañu xoole mbir yii dëgg-dëgg ?' : 'Autour de toi, comment ces sujets sont-ils réellement perçus ?'}
            </Text>
            <Text style={styles.sectionDesc}>
              {wo ? 'Bu ñu gën a xam li ñuy nëbb, li nit ñi di def ak aada yi ci sa wet, dinañu gën a mën a méngale baat yi, ni ñuy wax ak ni ñuy nëbbe' : 'Plus on comprend les tabous, les réactions et les normes autour de toi, plus on peut adapter les mots, le ton et le niveau de discrétion'}
            </Text>
            <QuestionBlock
              titleFr="Niveau de tabou"
              titleWo="Niveau tabou"
              descFr="Le sujet est-il juste sensible, ou carrément difficile à aborder autour de toi ?"
              descWo="Mbir mi am na jafe-jafe rekk, walla dafa tabou lool ?"
              options={TABOO_OPTIONS}
              value={taboos}
              onChange={setTaboos}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Source principale du jugement"
              titleWo="Fan la jugement bi gën a jóge"
              descFr="Si tu crains des réactions, d’où viennent-elles surtout ?"
              descWo="Soo ragalee ay réaction, fan lañu gën a jóge ?"
              options={JUDGMENT_OPTIONS}
              value={judgment}
              onChange={setJudgment}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Normes et attentes"
              titleWo="Normes ak xaar-xaar"
              descFr="Y a-t-il des attentes familiales, sociales ou religieuses qui pèsent sur ta façon d’agir ?"
              descWo="Am na ay xaar-xaar yu njaboot, askan walla religion yu neexul ci sa tànn ?"
              options={NORM_OPTIONS}
              value={norms}
              onChange={setNorms}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Façon d’en parler"
              titleWo="Naka ngay ko waxe"
              descFr="Peux-tu nommer le sujet clairement, ou dois-tu le contourner ?"
              descWo="Man nga wax ko ci lu leer, walla war nga jubadi ko ?"
              options={EXPRESSION_OPTIONS}
              value={expression}
              onChange={setExpression}
              wo={wo}
            />
            <Pressable style={[styles.nextBtn, !canStep2 && styles.nextBtnDisabled]} onPress={() => canStep2 && setStep(3)}>
              <Text style={styles.nextText}>{wo ? 'Kontine' : 'Continuer'}</Text>
              <Feather name="chevron-right" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={[styles.section, discreteMode && styles.blurred]}>
            <Text style={styles.sectionTitle}>
              {wo ? 'Ci sa kër, naka lañuy dogale dëgg-dëgg ci mbiri faju ?' : 'Dans ton foyer, comment se gèrent réellement les décisions liées aux soins ?'}
            </Text>
            <Text style={styles.sectionDesc}>
              {wo ? 'Fii dañu bëgg a xam kan moo ciy dogal, ndax laaj ndigël war na, naka ngay feye faju gi ak lu mën a jafeel dem bi' : 'On cherche ici à comprendre qui décide, s’il faut une permission, comment tu finances le soin et ce qui peut compliquer le déplacement'}
            </Text>
            <QuestionBlock
              titleFr="Qui pèse dans la décision"
              titleWo="Kan moo bari ci décision bi"
              descFr="Quand il s’agit d’aller en consultation, qui a le plus de poids ?"
              descWo="Bu jëm ci consultation, kan moo gëna am doole ci décision bi ?"
              options={DECISION_OPTIONS}
              value={decision}
              onChange={setDecision}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Permission ou accord attendu"
              titleWo="Ndigël walla nangu gu ñuy xaar"
              descFr="As-tu besoin de prévenir, d’obtenir un accord implicite, ou une permission claire ?"
              descWo="War nga yëgël kenn, am nangu lu xóot, walla ndigël bu leer ?"
              options={PERMISSION_OPTIONS}
              value={permission}
              onChange={setPermission}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Justification à fournir"
              titleWo="Li ngay wara firi"
              descFr="Dois-tu expliquer pourquoi tu consultes, avec qui et pendant combien de temps ?"
              descWo="War nga wax lu tax ngay consulter, ak kan ak fan yu tollu ?"
              options={EXPLANATION_OPTIONS}
              value={explanation}
              onChange={setExplanation}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Argent et moyens"
              titleWo="Xaalis ak moyens"
              descFr="Qui contrôle concrètement l’argent pour consulter ou se déplacer ?"
              descWo="Kan moo dëgër ci xaalis bi jëm ci consultation walla déplacement ?"
              options={MONEY_OPTIONS}
              value={money}
              onChange={setMoney}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Déplacement vers les soins"
              titleWo="Dem ci soins"
              descFr="Peux-tu te rendre seule au centre, ou faut-il organiser, expliquer ou être accompagnée ?"
              descWo="Man nga dem sama bopp ci centre bi, walla war nga waajal, firi walla am ku and ak yaw ?"
              options={MOBILITY_OPTIONS}
              value={mobility}
              onChange={setMobility}
              wo={wo}
            />
            <Pressable style={[styles.nextBtn, !canStep3 && styles.nextBtnDisabled]} onPress={() => canStep3 && setStep(4)}>
              <Text style={styles.nextText}>{wo ? 'Kontine' : 'Continuer'}</Text>
              <Feather name="chevron-right" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : null}

        {step === 4 ? (
          <View style={[styles.section, discreteMode && styles.blurred]}>
            <Text style={styles.sectionTitle}>
              {wo ? 'Bu seetu doktoor mënee am, ci ban anam nga ciy mën a dem dëgg-dëgg ?' : 'Quand une consultation devient possible, dans quelles conditions peux-tu vraiment y accéder ?'}
            </Text>
            <Text style={styles.sectionDesc}>
              {wo ? 'Fii dañuy xool ndax mën nga dem seetu doktoor, ndax mën nga waxtaan ci sutura ak fajkat yi, ak ban ndimbal moo la gën a jariñ' : 'On regarde ici l’accès autorisé à la consultation, la possibilité de parler en privé avec le personnel de santé, et le type d’appui qui t’aiderait le plus'}
            </Text>
            <QuestionBlock
              titleFr="Accès autorisé à la consultation"
              titleWo="Accès bu ñu nangu ci consultation"
              descFr="Peux-tu choisir seule quand et où consulter, ou cela dépend-il d’un accord ?"
              descWo="Man nga tànn sama bopp kañ ak fu ngay consulter, walla dafa aju ci nangu ?"
              options={CONSULT_ACCESS_OPTIONS}
              value={consultAccess}
              onChange={setConsultAccess}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Parole privée pendant la consultation"
              titleWo="Waxtaan wu sutura ci consultation"
              descFr="Une fois sur place, peux-tu vraiment parler seule et poser les questions sensibles ?"
              descWo="Bu nga agsee, man nga wax sama bopp te laaj laaj yu jafe yi ?"
              options={PRIVATE_TALK_OPTIONS}
              value={privateTalk}
              onChange={setPrivateTalk}
              wo={wo}
            />
            <QuestionBlock
              titleFr="Appui le plus utile maintenant"
              titleWo="Ndimbal bi gëna am solo léegi"
              descFr="Quel levier t’aiderait le plus à garder la main et à avancer avec plus de sécurité ?"
              descWo="Ban ndimbal moo la gëna dimbali ngir nga am doole ak sutura ?"
              options={ACCESS_OPTIONS}
              value={access}
              onChange={setAccess}
              wo={wo}
              multiple
            />

            <Pressable style={[styles.nextBtn, !canSubmit && styles.nextBtnDisabled]} onPress={submit}>
              <Text style={styles.nextText}>{wo ? 'Jeexal' : 'Terminer'}</Text>
              <Feather name="check" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : null}

        {step === 5 ? (
          <View style={[styles.section, discreteMode && styles.blurred]}>
            <View style={styles.resultCard}>
              <View style={styles.resultIconWrap}>
                <Feather name="heart" size={22} color={COLORS.deepGreen} />
              </View>
              <Text style={styles.resultTitle}>
                {wo ? 'Jërëjëf ci sa kóolute' : 'Merci pour ta confiance'}
              </Text>
              <Text style={styles.resultLead}>
                {level === 'priority'
                  ? (wo
                      ? 'Dégg nañu bu baax sa nekkin : yeyoo na toppatoo bu wuute. Dinañu la digal ay pexe yu gën a moytu, gën a nëbbu te gën a sutura ci tappaat bu nekk.'
                      : "On a bien compris ta situation : elle mérite une attention particulière. On va te proposer des options plus prudentes, discrètes et confidentielles à chaque étape.")
                  : level === 'recommended'
                    ? (wo
                        ? 'Dégg nañu bu baax sa nekkin. Dinañu méngale sunu digal ak yaw te wéy di déglu li la neex.'
                        : 'On a bien compris ta situation. On va adapter nos suggestions et rester à l’écoute de ce qui te convient.')
                    : (wo
                        ? 'Sa nekkin mel na ni dafa gën a dal léegi. Nu ngi fi saa su nga soxlaa.'
                        : 'Ta situation semble plus sereine pour l’instant. On reste disponible dès que tu en as besoin.')}
              </Text>

              {riskDimensions.length > 0 ? (
                <View style={styles.resultDimensionsWrap}>
                  <Text style={styles.resultDimensionsTitle}>
                    {wo ? 'Dinañu gën a toppatoo :' : 'On sera particulièrement attentifs à :'}
                  </Text>
                  {riskDimensions.map((dimension) => (
                    <View key={dimension} style={styles.resultDimensionRow}>
                      <Feather name="check-circle" size={14} color={COLORS.copper} />
                      <Text style={styles.resultDimensionText}>{dimension}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {privacyRisk ? (
                <Text style={styles.resultPrivacyNote}>
                  {wo
                    ? 'Dinañu jiital pexe yu gën a nëbbu ci say digal, ci kàrt bi ak ci waxtaankat bi (chatbot).'
                    : 'On va privilégier des options plus discrètes dans tes recommandations, sur la carte et dans le chatbot.'}
                </Text>
              ) : null}
            </View>

            <Pressable style={styles.nextBtn} onPress={() => router.push('/' as never)}>
              <Text style={styles.nextText}>{wo ? 'Xool sama bérab' : 'Découvrir mon espace'}</Text>
              <Feather name="arrow-right" size={16} color="#fff" />
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 22, paddingBottom: 110, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontSize: 23, fontWeight: '700', color: COLORS.deepGreen },
  subtitle: { fontSize: 12, color: 'rgba(74,47,39,0.72)', marginTop: 2 },
  progressWrap: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  progressBar: { flex: 1, height: 6, borderRadius: 99, backgroundColor: '#E4ECE8' },
  progressBarActive: { backgroundColor: COLORS.deepGreen },
  infoCard: {
    backgroundColor: '#FFF7EF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.16)',
    padding: 14,
    gap: 6,
  },
  infoTitle: { fontSize: 14, fontWeight: '700', color: COLORS.copper },
  infoText: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  section: {
    backgroundColor: '#fff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 14,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.deepGreen },
  sectionDesc: { fontSize: 12, color: 'rgba(74,47,39,0.72)', lineHeight: 18 },
  topicBlock: { gap: 8 },
  topicTitle: { fontSize: 13, fontWeight: '700', color: COLORS.copper },
  topicDesc: { fontSize: 12, color: 'rgba(74,47,39,0.72)', lineHeight: 18 },
  topicHint: { fontSize: 12, fontWeight: '700', color: COLORS.deepGreen },
  grid: { gap: 8 },
  choice: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F4F7F5',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  choiceActive: {
    borderColor: 'rgba(181,98,42,0.45)',
    backgroundColor: '#F8E8DE',
  },
  choiceText: { flex: 1, fontSize: 14, lineHeight: 20, color: COLORS.deepGreen, fontWeight: '600' },
  choiceTextActive: { color: COLORS.copper },
  resultCard: {
    borderRadius: 18,
    backgroundColor: '#F8F4ED',
    borderWidth: 1,
    borderColor: 'rgba(74,47,39,0.08)',
    padding: 20,
    gap: 10,
    alignItems: 'center',
  },
  resultIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(26,60,52,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.deepGreen,
    textAlign: 'center',
  },
  resultLead: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.cocoa,
    textAlign: 'center',
  },
  resultDimensionsWrap: {
    alignSelf: 'stretch',
    marginTop: 6,
    gap: 6,
  },
  resultDimensionsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.deepGreen,
    marginBottom: 2,
  },
  resultDimensionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultDimensionText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.cocoa,
  },
  resultPrivacyNote: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.cocoa,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  nextBtn: {
    marginTop: 2,
    borderRadius: 12,
    backgroundColor: COLORS.deepGreen,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  nextBtnDisabled: { opacity: 0.45 },
  nextText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  blurred: { opacity: 0.06 },
});
