import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../../components/SafeAreaView';

import BackButton from '../../components/onboarding/BackButton';
import { useApp, type PersonalizationContext } from '../../context/appcontext';
import { useOnboarding } from '../../context/OnboardingContext';
import { goalKeyFromId } from '../../utils/onboardingGoals';
import { computeDigitalAutonomy } from '../../lib/scoring/digitalAutonomy';

const COLORS = {
  bg: '#F7F0E4',
  deepGreen: '#1A3C34',
  cocoa: '#5D4337',
  sand: '#C96F3D',
  shadow: 'rgba(55, 39, 32, 0.1)',
  white: '#FFFFFF',
  whiteSoft: 'rgba(255,255,255,0.78)',
  lightBorder: 'rgba(26,60,52,0.08)',
  selectedBorder: '#D78A58',
  selectedBg: '#FFF7EF',
  subtle: 'rgba(93,67,55,0.82)',
  faint: 'rgba(93,67,55,0.58)',
  muted: 'rgba(93,67,55,0.34)',
};

type FeatherIcon = React.ComponentProps<typeof Feather>['name'];

type QuestionKey =
  | 'fertilityStage'
  | 'ageRange'
  | 'contraceptionUse'
  | 'livingContext'
  | 'privacyLevel'
  | 'socialNorms'
  | 'educationLevel'
  | 'preferredTone'
  | 'audioPreference'
  | 'needsSupport';

type Option<T extends string> = {
  value: T;
  label: string;
  description: string;
  icon: FeatherIcon;
};

type Question<T extends string> = {
  key: QuestionKey;
  title: string;
  subtitle: string;
  options: Option<T>[];
};

function buildQuestions(
  wo: boolean,
  primaryGoal: string | null,
  fertilityStage: Answers['fertilityStage']
): Question<any>[] {
  const fertilityQuestion: Question<any>[] =
    primaryGoal === 'Grossesse & Fertilité'
      ? [
          {
            key: 'fertilityStage',
            title: wo ? 'Fan nga tollu ci sa yoon jëm ci nekk yaay ?' : 'Où en es-tu dans ton parcours vers la maternité ?',
            subtitle: wo
              ? 'Ci sunu diggante la, te day nu dimbali nu ànd ak yaw ak baat yu jub, dale ko léegi. Mën nga soppi tontu bii saa su la neexee.'
              : "C'est entre nous, et cela nous aide à t'accompagner avec les bons mots dès maintenant. Tu pourras changer cette réponse à tout moment.",
            options: [
              {
                value: 'trying',
                label: wo ? 'Bëgg naa ëmb' : 'Je souhaite tomber enceinte',
                description: wo
                  ? "Maa ngi waajal walla maa ngi wut doom, te bëgg naa ñu ànd ak man ci jamono jii"
                  : "Je me prépare ou j'essaie de concevoir, et j'aimerais être accompagnée sur cette période",
                icon: 'sun',
              },
              {
                value: 'pregnant',
                label: wo ? 'Maa ngi ëmb' : 'Je suis enceinte',
                description: wo
                  ? 'Bëgg naa topp sama ëmb, ayubés ci ayubés, ci jàmm'
                  : 'Je veux suivre ma grossesse, semaine après semaine, en toute sérénité',
                icon: 'smile',
              },
              {
                value: 'difficulty',
                label: wo ? 'Am naa jafe-jafe ci am doom' : 'J’ai des difficultés à concevoir',
                description: wo
                  ? 'Yoon wi gën na guddee li ma foogoon, te bëgg naa ndimbal, te kenn du ma àtte'
                  : "Le chemin est plus long que prévu, et j'aimerais du soutien, sans jugement",
                icon: 'heart',
              },
              {
                value: 'postpartum',
                label: wo ? 'Maa ngi mujj a wasin' : "Je viens d'accoucher",
                description: wo
                  ? 'Maa ngi ci ginnaaw wasin, te bëgg naa ndimbal ci tappu bu bees bii'
                  : "Je suis en post-partum, et j'aimerais du soutien pour cette nouvelle étape",
                icon: 'sunrise',
              },
            ],
          },
        ]
      : [];

  // Non pertinent pour un parcours ménopause (déjà hors âge reproductif) ou
  // pour une grossesse en cours (le fertilityStage 'pregnant' ne se résout
  // qu'après la question fertilityStage ci-dessus, d'où la dépendance).
  const isMenopausePath = primaryGoal === 'Ménopause & Transitions';
  const isPregnantPath = primaryGoal === 'Grossesse & Fertilité' && fertilityStage === 'pregnant';

  const contraceptionQuestion: Question<any>[] =
    !isMenopausePath && !isPregnantPath
      ? [
          {
            key: 'contraceptionUse',
            title: wo ? 'Ndax yaa ngi jëfandikoo ab contraception ?' : 'Utilises-tu un moyen de contraception ?',
            subtitle: wo
              ? "Lii day tax nu man a yokk ci sa calendrier ab saytu bu dëppoo : mën nga leeral walla soppi méthode bi ci kanam."
              : "Cela nous permet d'intégrer un suivi adapté dans ton calendrier — tu pourras préciser ou changer la méthode plus tard.",
            options: [
              {
                value: 'yes',
                label: wo ? 'Waaw' : 'Oui',
                description: wo ? 'Maa ngi jëfandikoo ab contraception léegi' : "J'utilise actuellement un moyen de contraception",
                icon: 'check-circle',
              },
              {
                value: 'no',
                label: wo ? 'Déedéet' : 'Non',
                description: wo ? 'Jëfandikoowuma contraception léegi' : "Je n'utilise pas de contraception en ce moment",
                icon: 'x-circle',
              },
              {
                value: 'prefer-not-say',
                label: wo ? 'Begguma wax' : 'Je préfère ne pas dire',
                description: wo ? 'Bëgg naa nëbb xibaar bii' : 'Je préfère garder cette information privée',
                icon: 'lock',
              },
            ],
          },
        ]
      : [];

  return [
    ...fertilityQuestion,
    {
      key: 'ageRange',
      title: wo ? "Ñaata at nga am ?" : "Quelle est ta tranche d'âge ?",
      subtitle: wo
        ? 'Lii day dimbali ñu dëppoole misaal yi ak digal yi ak fi nga tollu ci sa dund.'
        : 'Cela nous aide à adapter les exemples et les conseils à ton moment de vie.',
      options: [
        { value: '15-17', label: wo ? '15 ba 17 at' : '15 à 17 ans', description: wo ? 'Ndawi janq ak xam-xam yu njëkk' : 'Adolescence et premiers repères', icon: 'calendar' },
        { value: '18-24', label: wo ? '18 ba 24 at' : '18 à 24 ans', description: wo ? 'Ndaw yu mag ak jikko yu bees' : 'Jeunes adultes et nouvelles habitudes', icon: 'calendar' },
        { value: '25-34', label: wo ? '25 ba 34 at' : '25 à 34 ans', description: wo ? 'Liggéey, ay naal ak dëggoo' : 'Vie active, projets et équilibre', icon: 'calendar' },
        { value: '35-49', label: wo ? '35 ba 49 at' : '35 à 49 ans', description: wo ? 'Coppite, dal ak moytu' : 'Transitions, stabilité et prévention', icon: 'calendar' },
        { value: '50+', label: wo ? '50 at ak lu ko ëpp' : '50 ans et plus', description: wo ? 'Laata ménopause, ménopause walla ginnaaw ménopause' : 'Pré-ménopause, ménopause ou post-ménopause', icon: 'calendar' },
      ],
    },
    ...contraceptionQuestion,
    {
      key: 'livingContext',
      title: wo ? 'Ak ñan nga dëkk léegi ?' : 'Avec qui vis-tu en ce moment ?',
      subtitle: wo
        ? 'Lii day dimbali nu jox la dayob sutura bu dëppoo ak sa dund bés bu nekk.'
        : 'Cela nous aide à proposer un niveau de discrétion adapté à ton quotidien.',
      options: [
        { value: 'alone', label: wo ? 'Man rekk' : 'Seule', description: wo ? 'Man rekk maay saytu sama bérab' : 'Je gère mon espace seule', icon: 'home' },
        { value: 'parents', label: wo ? 'Ak sama waajur' : 'Avec mes parents', description: wo ? 'Maa ngi dëkk ak sama waajur' : 'Je partage mon quotidien avec mes parents', icon: 'users' },
        { value: 'partner', label: wo ? 'Ak ki ma àndal (jëkkër walla ku ma bëgg)' : 'Avec mon partenaire', description: wo ? 'Maa ngi dëkk ak ki ma àndal' : 'Je vis avec mon partenaire', icon: 'heart' },
        { value: 'roommates', label: wo ? 'Ak samay xarit walla ñu ma bokkal kër' : 'Avec des amies ou colocataires', description: wo ? 'Maa ngi bokk sama kër ak ay nit yu ma jege' : 'Je partage mon logement avec des proches', icon: 'user-plus' },
        { value: 'family', label: wo ? 'Ci njaboot gu yaatu' : 'En famille élargie', description: wo ? 'Maa ngi dëkk ci kër gu am nit ñu bari' : 'Je vis dans un cadre familial plus large', icon: 'home' },
      ],
    },
    {
      key: 'privacyLevel',
      title: wo ? 'Ban dayob sutura nga soxla ?' : 'Quel est ton besoin de confidentialité ?',
      subtitle: wo
        ? 'Dinanu ubbi mode nëbbu bi su ko soxlaa.'
        : 'Nous activerons automatiquement le mode discret si nécessaire.',
      options: [
        { value: 'low', label: wo ? 'Soxlawuma sutura lool' : 'Peu de besoin de discrétion', description: wo ? "Man naa jëfandikoo app bi ci kanam ñépp" : "Je peux utiliser l'app ouvertement", icon: 'eye' },
        { value: 'medium', label: wo ? 'Soxla bu diggante' : 'Besoin modéré', description: wo ? 'Bëgg naa des ci sutura' : 'Je préfère rester discrète', icon: 'lock' },
        { value: 'high', label: wo ? 'Soxla bu kawe' : 'Besoin élevé', description: wo ? 'Sutura am na solo lool' : 'La confidentialité est importante', icon: 'shield' },
        { value: 'very-high', label: wo ? 'Soxla bu kawe lool' : 'Besoin très élevé', description: wo ? 'Sama kaaraange moo jiitu' : 'Ma sécurité est prioritaire', icon: 'shield-off' },
      ],
    },
    {
      key: 'socialNorms',
      title: wo ? 'Naka la nit ñi la wër di jàppee mbir yii ?' : 'Comment est ton environnement social ?',
      subtitle: wo
        ? 'Lii day dimbali nu dëppoole anam gi ak aada yi.'
        : 'Cela nous aide à adapter le ton aux normes culturelles.',
      options: [
        { value: 'conservative', label: wo ? 'Tabu yu bari' : 'Tabous importants', description: wo ? 'Bëgg naa ñu waxe ma ak teggin bu bari' : 'Je préfère un ton très respectueux', icon: 'users' },
        { value: 'moderate', label: wo ? 'Diggante' : 'Modéré', description: wo ? 'Teggin ak waxe lu leer, ñu yam' : 'Équilibre entre respect et franchise', icon: 'users' },
        { value: 'open', label: wo ? 'Ubbeeku' : 'Ouvert', description: wo ? "Mbir yu ñuy wax ci kanam, duñu ma jaaxal" : "Je suis à l'aise avec des sujets directs", icon: 'users' },
      ],
    },
    {
      key: 'educationLevel',
      title: wo ? 'Naka nga bëgg ñu leeral la ?' : 'Comment préfères-tu les explications ?',
      subtitle: wo
        ? 'Lii day dimbali nu dëppoole tontu yi ak la nga bëgg.'
        : 'Cela nous aide à doser la complexité des réponses.',
      options: [
        { value: 'basic', label: wo ? 'Leeral yu yomb' : 'Explications simples', description: wo ? 'Jëfandikoo baat yu ñuy wax bés bu nekk' : 'Utiliser des mots de tous les jours', icon: 'message-circle' },
        { value: 'intermediate', label: wo ? 'Diggante' : 'Niveau intermédiaire', description: wo ? 'Boole baat yu yomb ak baati doktoor' : 'Mélange de vulgarisation et de termes médicaux', icon: 'message-circle' },
        { value: 'advanced', label: wo ? 'Leeral yu xóot' : 'Explications détaillées', description: wo ? "Bëgg naa baati doktoor yu leer" : "J'apprécie les termes médicaux précis", icon: 'message-circle' },
      ],
    },
    {
      key: 'preferredTone',
      title: wo ? "Naka nga bëgg chatbot bi di la waxe ?" : "Comment souhaites-tu que le chatbot s'adresse à toi ?",
      subtitle: wo
        ? 'Mën nga soppi anam gii ci kanam, ci sa bérab, soo ko bëggee.'
        : 'Tu pourras changer ce ton plus tard depuis ton espace si tu veux.',
      options: [
        { value: 'sisterly', label: wo ? 'Anam gu xaritu' : 'Ton complice', description: wo ? 'Mu tàng, mu lewet te jege lool' : 'Chaleureux, doux et très proche', icon: 'smile' },
        { value: 'friendly', label: wo ? 'Anam gu yërmande' : 'Ton bienveillant', description: wo ? 'Mu yomb, di dalal xel te dëggu' : 'Simple, rassurant et naturel', icon: 'sun' },
        { value: 'formal', label: wo ? 'Anam gu teggin' : 'Ton respectueux', description: wo ? 'Mu gën a dal, gën a diggante te gën a teggin' : 'Plus posé, plus neutre et plus formel', icon: 'bookmark' },
      ],
    },
    {
      key: 'audioPreference',
      title: wo ? "Bëgg nga déglu (audio) ?" : "Souhaites-tu utiliser l'audio ?",
      subtitle: wo
        ? "Mën nga soppi sa xalaat saa su la neexee te laaj ñu bind la ko ci app bi."
        : "Tu pourras toujours changer d'avis et demander une transcription dans l'application.",
      options: [
        { value: 'always', label: wo ? 'Saa su ne' : 'Toujours', description: wo ? "Bëgg naa déglu saa su ko manee" : "Je veux privilégier l'audio quand c'est possible", icon: 'volume-2' },
        { value: 'sometimes', label: wo ? 'Yenn yoon' : 'Parfois', description: wo ? "Bëgg naa déglu yenn saa yi rekk" : "Je veux l'audio seulement selon le moment", icon: 'headphones' },
        { value: 'never', label: wo ? 'Mukk' : 'Jamais', description: wo ? 'Bëgg naa jàng rekk' : 'Je préfère rester sur du texte', icon: 'volume-x' },
      ],
    },
    {
      key: 'needsSupport',
      title: wo ? 'Ndax soxla nga ndimbal ci xel ?' : 'As-tu besoin de soutien émotionnel ?',
      subtitle: wo
        ? "Lii day dimbali nu waxe la ci anam gu gën a dalal xel, te gën a ànd ak yaw su ko soxlaa."
        : "Cela nous aide à adopter un ton plus rassurant et à mieux t'accompagner si besoin.",
      options: [
        { value: 'yes', label: wo ? "Waaw, soxla naa ko" : "Oui, j'en ai besoin", description: wo ? "Bëgg naa ndimbal gu gën a lewet te di dalal xel" : "Je veux un accompagnement plus doux et réconfortant", icon: 'heart' },
        { value: 'sometimes', label: wo ? 'Yenn yoon' : 'Parfois', description: wo ? 'Aju ci mbir mi walla jamono ji, mën na ma dimbali' : 'Selon les sujets ou les moments, cela peut m’aider', icon: 'moon' },
        { value: 'no', label: wo ? 'Déet, du lool' : 'Pas spécialement', description: wo ? 'Gën naa bëgg tontu yu leer te am njariñ' : 'Je préfère surtout des réponses directes et pratiques', icon: 'check-circle' },
      ],
    },
  ];
}

type Answers = Pick<
  PersonalizationContext,
  | 'ageRange'
  | 'livingContext'
  | 'privacyLevel'
  | 'socialNorms'
  | 'educationLevel'
  | 'preferredTone'
  | 'audioPreference'
> & {
  needsSupportChoice: 'yes' | 'sometimes' | 'no' | null;
  fertilityStage: 'trying' | 'pregnant' | 'difficulty' | 'postpartum' | null;
  contraceptionUse: 'yes' | 'no' | 'prefer-not-say' | null;
};

type OptionCardProps = {
  icon: FeatherIcon;
  label: string;
  description: string;
  selected: boolean;
  onPress: () => void;
};

function OptionCard({ icon, label, description, selected, onPress }: OptionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionCard,
        selected && styles.optionCardSelected,
        pressed && styles.optionCardPressed,
      ]}
    >
      <View style={[styles.optionIconWrap, selected && styles.optionIconWrapSelected]}>
        <Feather color={selected ? COLORS.sand : COLORS.cocoa} name={icon} size={24} />
      </View>

      <View style={styles.optionBody}>
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
        <Text style={styles.optionDescription}>{description}</Text>
      </View>

      <View style={[styles.optionMarker, selected && styles.optionMarkerSelected]}>
        {selected ? <Feather color="#FFFFFF" name="check" size={18} /> : null}
      </View>
    </Pressable>
  );
}

export default function PersonnalisationScreen() {
  const router = useRouter();
  // Ouvert depuis la tuile « Personnalise ton espace » de l'accueil, après
  // l'onboarding court (âge + besoins) : l'âge, les besoins et les objectifs
  // sont déjà enregistrés, l'objectif principal vient de l'état de l'app.
  const { navigationDirection, setNavigationDirection } = useOnboarding();
  const {
    personalization: currentPersonalization,
    selectedGoals,
    setPersonalization,
    setPrivacyConcern,
    setLifeSituation,
    updateUserProfile,
    updateCycleData,
    saveOrientation,
    hasCompletedTutorial,
    setExperienceMode,
    language,
  } = useApp();
  const wo = language === 'wo';
  const primaryGoal = goalKeyFromId(selectedGoals[0]);

  const screenWidth = Dimensions.get('window').width;
  const translateX = useRef(new Animated.Value(0)).current;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    ageRange: currentPersonalization.ageRange,
    livingContext: currentPersonalization.livingContext,
    privacyLevel: currentPersonalization.privacyLevel,
    socialNorms: currentPersonalization.socialNorms,
    educationLevel: currentPersonalization.educationLevel,
    preferredTone: currentPersonalization.preferredTone,
    audioPreference: currentPersonalization.audioPreference,
    needsSupportChoice: currentPersonalization.needsSupport ? 'yes' : null,
    fertilityStage: null,
    contraceptionUse: null,
  });

  // L'âge est déjà demandé à la première étape de l'onboarding.
  const ageKnown = Boolean(currentPersonalization.ageRange);
  const QUESTIONS = useMemo(
    () =>
      buildQuestions(wo, primaryGoal, answers.fertilityStage).filter(
        (question) => !(ageKnown && question.key === 'ageRange')
      ),
    [wo, primaryGoal, answers.fertilityStage, ageKnown]
  );

  useEffect(() => {
    const fromValue = navigationDirection === 'back' ? -screenWidth : screenWidth;
    translateX.setValue(fromValue);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 360,
      useNativeDriver: true,
    }).start();
  }, [navigationDirection, screenWidth, translateX]);

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const currentValue =
    currentQuestion.key === 'needsSupport'
      ? answers.needsSupportChoice
      : currentQuestion.key === 'fertilityStage'
        ? answers.fertilityStage
        : answers[currentQuestion.key];
  const isLastQuestion = currentQuestionIndex === QUESTIONS.length - 1;

  const continueLabel = useMemo(() => {
    if (isLastQuestion) {
      return wo ? 'Xool sama bérab' : 'Découvrir mon espace';
    }
    return wo ? 'Wéy' : 'Continuer';
  }, [isLastQuestion, wo]);

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      return;
    }

    setNavigationDirection('back');
    Animated.timing(translateX, {
      toValue: screenWidth,
      duration: 360,
      useNativeDriver: true,
    }).start(() => {
      if (router.canGoBack()) router.back();
      else router.replace('/');
    });
  };

  const handleSelect = (value: string) => {
    if (currentQuestion.key === 'needsSupport') {
      setAnswers((prev) => ({
        ...prev,
        needsSupportChoice: value as Answers['needsSupportChoice'],
      }));
      return;
    }

    if (currentQuestion.key === 'fertilityStage') {
      setAnswers((prev) => ({
        ...prev,
        fertilityStage: value as Answers['fertilityStage'],
      }));
      return;
    }

    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.key]: value,
    }));
  };

  const finishOnboarding = (nextPersonalization: PersonalizationContext) => {
    setNavigationDirection('forward');
    Animated.timing(translateX, {
      toValue: -screenWidth,
      duration: 360,
      useNativeDriver: true,
    }).start(() => {
      setPersonalization(nextPersonalization);
      setPrivacyConcern(
        nextPersonalization.privacyLevel === 'high' ||
          nextPersonalization.privacyLevel === 'very-high'
      );
      // La situation de vie vient déjà des besoins ; seule la réponse sur la
      // grossesse la précise.
      if (answers.fertilityStage) {
        setLifeSituation(
          answers.fertilityStage === 'pregnant'
            ? 'pregnant'
            : answers.fertilityStage === 'postpartum'
              ? 'postpartum'
              : 'trying'
        );
        updateUserProfile({ pregnancyStatus: answers.fertilityStage });
      }

      // On ne présélectionne jamais de méthode (ex. la pilule) : "Oui" active
      // juste le suivi contraception dans le calendrier, la méthode reste à
      // préciser par la suite (tracker ou profil). "Non" désactive
      // explicitement ; "préfère ne pas dire" ou question non posée (ménopause,
      // grossesse en cours) laisse l'état existant inchangé.
      if (answers.contraceptionUse === 'yes') {
        updateUserProfile({ contraceptionActive: true });
        updateCycleData({ pillTracking: true });
      } else if (answers.contraceptionUse === 'no') {
        updateUserProfile({ contraceptionActive: false });
      }

      // Score d'autonomie numérique (06_Contexte_Normes_Silence, items 19-23) :
      // calculé dès la fin de l'onboarding pour proposer le bon mode par
      // défaut, au lieu d'attendre une visite manuelle du profil numérique.
      const autonomy = computeDigitalAutonomy({
        educationLevel: nextPersonalization.educationLevel,
        audioPreference: nextPersonalization.audioPreference,
        privacyLevel: nextPersonalization.privacyLevel,
        completedTutorial: hasCompletedTutorial,
        language,
      });
      setExperienceMode(autonomy.recommendedMode);
      saveOrientation({
        answers: {
          ageRange: nextPersonalization.ageRange,
          primaryGoal: primaryGoal ?? 'Bien-être général',
          privacyLevel: nextPersonalization.privacyLevel,
          preferredTone: nextPersonalization.preferredTone,
          audioPreference: nextPersonalization.audioPreference,
        },
        currentStep: 3,
        completedAt: Date.now(),
        level: 'recommended',
      });
      router.replace('/');
    });
  };

  const handleContinue = () => {
    if (!currentValue) {
      return;
    }

    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }

    const nextPersonalization: PersonalizationContext = {
      ...currentPersonalization,
      ...answers,
      ageRange: answers.ageRange ?? currentPersonalization.ageRange,
      needsSupport:
        answers.needsSupportChoice === 'yes' ||
        answers.needsSupportChoice === 'sometimes',
    };

    finishOnboarding(nextPersonalization);
  };

  const handleSkip = () => {
    const nextPersonalization: PersonalizationContext = {
      ...currentPersonalization,
      ageRange: answers.ageRange ?? currentPersonalization.ageRange,
      livingContext: answers.livingContext ?? currentPersonalization.livingContext,
      privacyLevel: answers.privacyLevel ?? currentPersonalization.privacyLevel,
      socialNorms: answers.socialNorms ?? currentPersonalization.socialNorms,
      educationLevel: answers.educationLevel ?? currentPersonalization.educationLevel,
      preferredTone: answers.preferredTone ?? currentPersonalization.preferredTone,
      audioPreference: answers.audioPreference ?? currentPersonalization.audioPreference,
      needsSupport:
        answers.needsSupportChoice === 'yes' ||
        answers.needsSupportChoice === 'sometimes' ||
        currentPersonalization.needsSupport,
    };

    finishOnboarding(nextPersonalization);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.screen, { transform: [{ translateX }] }]}>
        <View style={styles.headerRow}>
          <BackButton onPress={handleBack} />
          <View style={styles.sideSpace} />
          <View style={styles.sideSpace} />
        </View>

        <ScrollView
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headingBlock}>
            <Text style={styles.progressLabel}>
              {wo ? 'Laaj' : 'Question'} {currentQuestionIndex + 1} / {QUESTIONS.length}
            </Text>
            <Text style={styles.title}>{currentQuestion.title}</Text>
            <Text style={styles.subtitle}>{currentQuestion.subtitle}</Text>
          </View>

          <View style={styles.optionsList}>
            {currentQuestion.options.map((option) => (
              <OptionCard
                key={option.value}
                description={option.description}
                icon={option.icon}
                label={option.label}
                onPress={() => handleSelect(option.value)}
                selected={currentValue === option.value}
              />
            ))}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            disabled={!currentValue}
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.primaryButton,
              !currentValue && styles.primaryButtonDisabled,
              pressed && currentValue && styles.primaryButtonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>{continueLabel}</Text>
            <Feather color="#FFFFFF" name="arrow-right" size={20} />
          </Pressable>

          <Pressable onPress={handleSkip} style={styles.skipButton}>
            <Text style={styles.skipButtonText}>
              {wo ? 'Bàyyi tappu bii ba ci kanam' : 'Passer cette étape pour le moment'}
            </Text>
          </Pressable>

      <Text style={styles.footnote}>
            {wo
              ? 'Mën nga soppi tànnéef yii ci « Mon espace » saa su la neexee.'
              : 'Tu pourras modifier ces préférences dans Mon espace à tout moment.'}
          </Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  headerRow: {
    height: 74,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSpace: {
    width: 40,
    height: 40,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  headingBlock: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  progressLabel: {
    color: COLORS.sand,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 18,
  },
  title: {
    maxWidth: 720,
    textAlign: 'center',
    color: COLORS.deepGreen,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 14,
    maxWidth: 720,
    textAlign: 'center',
    color: COLORS.subtle,
    fontSize: 16,
    lineHeight: 27,
  },
  optionsList: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    gap: 18,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 28,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.lightBorder,
    paddingHorizontal: 18,
    paddingVertical: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  optionCardSelected: {
    backgroundColor: COLORS.selectedBg,
    borderColor: COLORS.selectedBorder,
    shadowColor: COLORS.sand,
    shadowOpacity: 0.12,
  },
  optionCardPressed: {
    transform: [{ scale: 0.995 }],
  },
  optionIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: COLORS.whiteSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionIconWrapSelected: {
    backgroundColor: 'rgba(201,111,61,0.12)',
  },
  optionBody: {
    flex: 1,
    paddingRight: 12,
  },
  optionLabel: {
    color: COLORS.deepGreen,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '800',
    marginBottom: 4,
  },
  optionLabelSelected: {
    color: COLORS.sand,
  },
  optionDescription: {
    color: COLORS.subtle,
    fontSize: 15,
    lineHeight: 22,
  },
  optionMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionMarkerSelected: {
    backgroundColor: COLORS.sand,
    borderColor: COLORS.sand,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    gap: 12,
  },
  primaryButton: {
    minHeight: 62,
    borderRadius: 31,
    backgroundColor: COLORS.deepGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: COLORS.deepGreen,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 6,
  },
  primaryButtonDisabled: {
    backgroundColor: '#B8C3BC',
    borderWidth: 1,
    borderColor: 'rgba(93,67,55,0.14)',
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonPressed: {
    opacity: 0.94,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '800',
  },
  skipButton: {
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  skipButtonText: {
    color: COLORS.sand,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  footnote: {
    textAlign: 'center',
    color: COLORS.faint,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 2,
  },
});
