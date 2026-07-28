import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import BackButton from '../../components/onboarding/BackButton';
import StepIndicator from '../../components/onboarding/StepIndicator';
import { useApp, type GoalId, type PersonalizationContext } from '../../context/appcontext';
import { useOnboarding } from '../../context/OnboardingContext';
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
            title: wo ? 'Foo nekk ci sa yoon jëm ci am doom ?' : 'Où en es-tu dans ton parcours vers la maternité ?',
            subtitle: wo
              ? 'Bëgg nanu xam foo nekk ngir àndal ak yow ci jëm-jëm bu neex. Mën nga soppi tontu bii bu ne waxtu.'
              : "C'est entre nous, et cela nous aide à t'accompagner avec les bons mots dès maintenant. Tu pourras changer cette réponse à tout moment.",
            options: [
              {
                value: 'trying',
                label: wo ? 'Maa ngi seeti am doom' : 'Je souhaite tomber enceinte',
                description: wo
                  ? "Maa ngi waajal walla seeti sama doom, te bëgg naa ndimbal ci jamono jii"
                  : "Je me prépare ou j'essaie de concevoir, et j'aimerais être accompagnée sur cette période",
                icon: 'sun',
              },
              {
                value: 'pregnant',
                label: wo ? 'Maa ngi gatt' : 'Je suis enceinte',
                description: wo
                  ? 'Bëgg naa topp sama gatt, semaine ci semaine, ak xel mu dal'
                  : 'Je veux suivre ma grossesse, semaine après semaine, en toute sérénité',
                icon: 'smile',
              },
              {
                value: 'difficulty',
                label: wo ? 'Am naa jafe-jafe ci am doom' : 'J’ai des difficultés à concevoir',
                description: wo
                  ? 'Yoon bi gën na gudde ci man, te bëgg naa ndimbal ak wottéef bu neex'
                  : "Le chemin est plus long que prévu, et j'aimerais du soutien, sans jugement",
                icon: 'heart',
              },
              {
                value: 'postpartum',
                label: wo ? 'Sama doom feeñ na' : "Je viens d'accoucher",
                description: wo
                  ? 'Maa ngi ci ginnaaw wasin, te bëgg naa ndimbal ci jamono jii bu bees'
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
            title: wo ? 'Ndax dangay jëfandikoo benn moyen contraception ?' : 'Utilises-tu un moyen de contraception ?',
            subtitle: wo
              ? "Xam-xam bii dina nu dimbali ngir topp sa suivi bu wóor, te mën nga ko soppi ci kanam."
              : "Cela nous permet d'intégrer un suivi adapté dans ton calendrier — tu pourras préciser ou changer la méthode plus tard.",
            options: [
              {
                value: 'yes',
                label: wo ? 'Waaw' : 'Oui',
                description: wo ? 'Maa ngi jëfandikoo benn moyen léegi' : "J'utilise actuellement un moyen de contraception",
                icon: 'check-circle',
              },
              {
                value: 'no',
                label: wo ? 'Deet' : 'Non',
                description: wo ? 'Jëfandikoowuma benn moyen léegi' : "Je n'utilise pas de contraception en ce moment",
                icon: 'x-circle',
              },
              {
                value: 'prefer-not-say',
                label: wo ? 'Begguma wax' : 'Je préfère ne pas dire',
                description: wo ? 'Bëgg naa des ci lii ci sama bopp' : 'Je préfère garder cette information privée',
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
        ? 'Lii dina nu dimbali ngir jubluji misaal yi ak digal yi ci sa waxtu ci dund.'
        : 'Cela nous aide à adapter les exemples et les conseils à ton moment de vie.',
      options: [
        { value: '15-17', label: wo ? '15 ba 17 at' : '15 à 17 ans', description: wo ? 'Ndaw ak jëkk njariñ' : 'Adolescence et premiers repères', icon: 'calendar' },
        { value: '18-24', label: wo ? '18 ba 24 at' : '18 à 24 ans', description: wo ? 'Ndaw ñu mag ak jëf yu bees' : 'Jeunes adultes et nouvelles habitudes', icon: 'calendar' },
        { value: '25-34', label: wo ? '25 ba 34 at' : '25 à 34 ans', description: wo ? 'Dund gu am solo, njekk ak lëkkalekaay' : 'Vie active, projets et équilibre', icon: 'calendar' },
        { value: '35-49', label: wo ? '35 ba 49 at' : '35 à 49 ans', description: wo ? 'Coppite, wóoraat ak wottu' : 'Transitions, stabilité et prévention', icon: 'calendar' },
        { value: '50+', label: wo ? '50 at ak lu ëpp' : '50 ans et plus', description: wo ? 'Jëkk ménopause, ménopause walla ginnaaw ménopause' : 'Pré-ménopause, ménopause ou post-ménopause', icon: 'calendar' },
      ],
    },
    ...contraceptionQuestion,
    {
      key: 'livingContext',
      title: wo ? 'Ku ngay dund ak moom léegi ?' : 'Avec qui vis-tu en ce moment ?',
      subtitle: wo
        ? 'Lii dina nu dimbali ngir artu benn xët bu nëbbu bu jubluji sa bés-bu-nekk.'
        : 'Cela nous aide à proposer un niveau de discrétion adapté à ton quotidien.',
      options: [
        { value: 'alone', label: wo ? 'Sama bopp rekk' : 'Seule', description: wo ? 'Maa ngi topp sama bérab sama bopp' : 'Je gère mon espace seule', icon: 'home' },
        { value: 'parents', label: wo ? 'Ak sama waajur' : 'Avec mes parents', description: wo ? 'Maa ngi bokk sama bés-bu-nekk ak sama waajur' : 'Je partage mon quotidien avec mes parents', icon: 'users' },
        { value: 'partner', label: wo ? 'Ak sama jëkker/jabar' : 'Avec mon partenaire', description: wo ? 'Maa ngi dund ak sama jëkker/jabar' : 'Je vis avec mon partenaire', icon: 'heart' },
        { value: 'roommates', label: wo ? 'Ak samay xarit walla ñu bokk kër' : 'Avec des amies ou colocataires', description: wo ? 'Maa ngi bokk sama kër ak ñu ma jege' : 'Je partage mon logement avec des proches', icon: 'user-plus' },
        { value: 'family', label: wo ? 'Ci mbokk yu bare' : 'En famille élargie', description: wo ? 'Maa ngi dund ci benn waa-kër bu réy' : 'Je vis dans un cadre familial plus large', icon: 'home' },
      ],
    },
    {
      key: 'privacyLevel',
      title: wo ? 'Naka la sa soxla ci suf-sellal ?' : 'Quel est ton besoin de confidentialité ?',
      subtitle: wo
        ? 'Dinañu melal mode nëbbu bu ko soxla.'
        : 'Nous activerons automatiquement le mode discret si nécessaire.',
      options: [
        { value: 'low', label: wo ? 'Soxlawuma nëbbu lool' : 'Peu de besoin de discrétion', description: wo ? "Mën naa jëfandikoo app bi ci kaw" : "Je peux utiliser l'app ouvertement", icon: 'eye' },
        { value: 'medium', label: wo ? 'Soxla bu diggante' : 'Besoin modéré', description: wo ? 'Bëgg naa des ci nëbbu' : 'Je préfère rester discrète', icon: 'lock' },
        { value: 'high', label: wo ? 'Soxla bu réy' : 'Besoin élevé', description: wo ? 'Suf-sellal dafa am solo lool' : 'La confidentialité est importante', icon: 'shield' },
        { value: 'very-high', label: wo ? 'Soxla bu réy lool' : 'Besoin très élevé', description: wo ? 'Sama kaaraange mooy jëkk' : 'Ma sécurité est prioritaire', icon: 'shield-off' },
      ],
    },
    {
      key: 'socialNorms',
      title: wo ? 'Naka la sa waa-kër ak mbokk yi tegoo ?' : 'Comment est ton environnement social ?',
      subtitle: wo
        ? 'Lii dina nu dimbali ngir jubluji baat bi ak aada yi.'
        : 'Cela nous aide à adapter le ton aux normes culturelles.',
      options: [
        { value: 'conservative', label: wo ? 'Tabu yu am solo' : 'Tabous importants', description: wo ? 'Bëgg naa benn baat bu ñu gën a teral' : 'Je préfère un ton très respectueux', icon: 'users' },
        { value: 'moderate', label: wo ? 'Diggante' : 'Modéré', description: wo ? 'Lëkkalekaay diggante teraal ak leeral' : 'Équilibre entre respect et franchise', icon: 'users' },
        { value: 'open', label: wo ? 'Ubbeeku' : 'Ouvert', description: wo ? "Bég naa ci mbir yu leer" : "Je suis à l'aise avec des sujets directs", icon: 'users' },
      ],
    },
    {
      key: 'educationLevel',
      title: wo ? 'Naka nga bëgg leeral yi ?' : 'Comment préfères-tu les explications ?',
      subtitle: wo
        ? 'Lii dina nu dimbali ngir tëral tontu yi ci sa hakk.'
        : 'Cela nous aide à doser la complexité des réponses.',
      options: [
        { value: 'basic', label: wo ? 'Leeral yu woyof' : 'Explications simples', description: wo ? 'Jëfandikoo baat yu bés-bu-nekk' : 'Utiliser des mots de tous les jours', icon: 'message-circle' },
        { value: 'intermediate', label: wo ? 'Xët bu diggante' : 'Niveau intermédiaire', description: wo ? 'Jaxasoo baat yu woyof ak baat yu doktoor' : 'Mélange de vulgarisation et de termes médicaux', icon: 'message-circle' },
        { value: 'advanced', label: wo ? 'Leeral yu xóot' : 'Explications détaillées', description: wo ? "Bëgg naa baat yu doktoor yu wóor" : "J'apprécie les termes médicaux précis", icon: 'message-circle' },
      ],
    },
    {
      key: 'preferredTone',
      title: wo ? "Naka nga bëgg chatbot bi wax ak yow ?" : "Comment souhaites-tu que le chatbot s'adresse à toi ?",
      subtitle: wo
        ? 'Mën nga soppi baat bii ci kanam, ci sa bérab.'
        : 'Tu pourras changer ce ton plus tard depuis ton espace si tu veux.',
      options: [
        { value: 'sisterly', label: wo ? 'Baat bu mbokk' : 'Ton complice', description: wo ? 'Bu tàng, bu neex te jege lool' : 'Chaleureux, doux et très proche', icon: 'smile' },
        { value: 'friendly', label: wo ? 'Baat bu baax' : 'Ton bienveillant', description: wo ? 'Bu woyof, dëgëral te dëggu' : 'Simple, rassurant et naturel', icon: 'sun' },
        { value: 'formal', label: wo ? 'Baat bu teral' : 'Ton respectueux', description: wo ? 'Bu sedd, bu wóor te bu teral' : 'Plus posé, plus neutre et plus formel', icon: 'bookmark' },
      ],
    },
    {
      key: 'audioPreference',
      title: wo ? "Bëgg nga jëfandikoo baat (audio) ?" : "Souhaites-tu utiliser l'audio ?",
      subtitle: wo
        ? "Mën nga soppi sa xalaat ci kanam te laaj transcription ci app bi."
        : "Tu pourras toujours changer d'avis et demander une transcription dans l'application.",
      options: [
        { value: 'always', label: wo ? 'Léegi léegi' : 'Toujours', description: wo ? "Bëgg naa jëfandikoo baat bu ko mën" : "Je veux privilégier l'audio quand c'est possible", icon: 'volume-2' },
        { value: 'sometimes', label: wo ? 'Yenn yoon' : 'Parfois', description: wo ? "Bëgg naa baat rekk ci yenn waxtu" : "Je veux l'audio seulement selon le moment", icon: 'headphones' },
        { value: 'never', label: wo ? 'Muñu ko' : 'Jamais', description: wo ? 'Bëgg naa des ci bataaxal' : 'Je préfère rester sur du texte', icon: 'volume-x' },
      ],
    },
    {
      key: 'needsSupport',
      title: wo ? 'Ndax soxla nga ndimbal ci xol ?' : 'As-tu besoin de soutien émotionnel ?',
      subtitle: wo
        ? "Lii dina nu dimbali ngir jël benn baat bu gën a dëgëral la te gën lay àndal."
        : "Cela nous aide à adopter un ton plus rassurant et à mieux t'accompagner si besoin.",
      options: [
        { value: 'yes', label: wo ? "Waaw, soxla naa ko" : "Oui, j'en ai besoin", description: wo ? "Bëgg naa ndimbal bu gën a neex te dëgëral" : "Je veux un accompagnement plus doux et réconfortant", icon: 'heart' },
        { value: 'sometimes', label: wo ? 'Yenn yoon' : 'Parfois', description: wo ? 'Ci lu ci mbir mi walla waxtu wi, mën naa ci am njariñ' : 'Selon les sujets ou les moments, cela peut m’aider', icon: 'moon' },
        { value: 'no', label: wo ? 'Bu ko wóor' : 'Pas spécialement', description: wo ? 'Bëgg naa lu jëkk tontu yu leer te njariñ' : 'Je préfère surtout des réponses directes et pratiques', icon: 'check-circle' },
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
  const {
    age,
    needs,
    primaryGoal,
    secondaryGoal,
    navigationDirection,
    setNavigationDirection,
  } = useOnboarding();
  const {
    personalization: currentPersonalization,
    setAge,
    setNeeds,
    setGoals,
    setPersonalization,
    setPrivacyConcern,
    setLifeSituation,
    updateUserProfile,
    updateCycleData,
    saveOrientation,
    completeOnboarding,
    hasCompletedTutorial,
    setExperienceMode,
    language,
  } = useApp();
  const wo = language === 'wo';

  const screenWidth = Dimensions.get('window').width;
  const translateX = useRef(new Animated.Value(0)).current;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    ageRange: age
      ? (age as PersonalizationContext['ageRange'])
      : currentPersonalization.ageRange,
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

  const QUESTIONS = useMemo(
    () => buildQuestions(wo, primaryGoal, answers.fertilityStage),
    [wo, primaryGoal, answers.fertilityStage]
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
    return wo ? 'Jokkoo' : 'Continuer';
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
      router.back();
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
      const resolvedSituation =
        primaryGoal === 'Cycle & Règles'
          ? 'cycles'
          : primaryGoal === 'Contraception'
            ? 'contraception'
            : primaryGoal === 'Grossesse & Fertilité'
              ? answers.fertilityStage === 'pregnant'
                ? 'pregnant'
                : answers.fertilityStage === 'postpartum'
                  ? 'postpartum'
                  : 'trying'
              : primaryGoal === 'Ménopause & Transitions'
                ? 'menopause'
                : 'general';

      setPersonalization(nextPersonalization);
      setPrivacyConcern(
        nextPersonalization.privacyLevel === 'high' ||
          nextPersonalization.privacyLevel === 'very-high'
      );
      setLifeSituation(resolvedSituation);
      if (answers.fertilityStage) {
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
      completeOnboarding();
      router.replace('/about' as any);
    });
  };

  const commitOnboardingBasics = () => {
    const goalMap: Record<string, GoalId> = {
      'Cycle & Regles': 'cycle',
      'Cycle & Règles': 'cycle',
      'Contraception': 'contraception',
      'Grossesse & Fertilite': 'grossesse',
      'Grossesse & Fertilité': 'grossesse',
      'Menopause & Transitions': 'menopause',
      'Ménopause & Transitions': 'menopause',
      'Bien-etre general': 'bienetre',
      'Bien-être général': 'bienetre',
    };

    const selectedGoals: GoalId[] = [];
    if (primaryGoal && goalMap[primaryGoal]) {
      selectedGoals.push(goalMap[primaryGoal]);
    }
    if (secondaryGoal && goalMap[secondaryGoal] && !selectedGoals.includes(goalMap[secondaryGoal])) {
      selectedGoals.push(goalMap[secondaryGoal]);
    }

    const resolvedAge = answers.ageRange ?? (age as PersonalizationContext['ageRange']) ?? null;

    if (resolvedAge) {
      setAge(resolvedAge);
    }
    setNeeds(needs);
    setGoals(selectedGoals);
  };

  const handleContinue = () => {
    if (!currentValue) {
      return;
    }

    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1);
      return;
    }

    commitOnboardingBasics();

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
    commitOnboardingBasics();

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
          <StepIndicator activeStep={4} />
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
              {wo ? 'Wàcce etap bii léegi' : 'Passer cette étape pour le moment'}
            </Text>
          </Pressable>

      <Text style={styles.footnote}>
            {wo
              ? 'Mën nga soppi tànneef yii ci Sama bérab, ci lu ne waxtu.'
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
    fontSize: 34,
    lineHeight: 44,
    fontWeight: '700',
    letterSpacing: -0.7,
    fontFamily: Platform.OS === 'ios' ? 'CormorantGaramond-Bold' : 'serif',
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
    fontSize: 17,
    lineHeight: 24,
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
    fontSize: 18,
    lineHeight: 24,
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
