import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { speak as speakFluent, stopSpeech } from '../utils/speech';
import { createSpeechReader, splitForSpeech, type ReaderState, type SpeechReader } from '../utils/speechReader';
import { earnSeeds } from '../utils/seedsEvents';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Linking,
    type NativeScrollEvent,
    type NativeSyntheticEvent,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import ActionPicker, { type ActionPickerActionId } from '../components/ActionPicker';
import { findGlossaryTermKeys, GlossaryText } from '../components/article/GlossaryText';
import { LocationFinder } from '../components/article/LocationFinder';
import ConsultationPrep from '../components/ConsultationPrep';
import FicheEducative from '../components/FicheEducative';
import SavedQuestions from '../components/SavedQuestions';
import UrgencyBadge from '../components/UrgencyBadge';
import VerifiedBadge from '../components/VerifiedBadge';
import type { PersonalizationContext } from '../context/appcontext';
import { useApp } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { fetchArticleReadCounts, recordArticleRead } from '../utils/articleReads';
import {
  AUDIO_COMPLETION_RULE,
  READ_COMPLETION_RULE,
  audioDurationBand,
  newInstanceId,
  trackEvent,
} from '../lib/datalab';
import { confirmAction } from '../utils/confirm';
import { softenArticle } from '../utils/softWords';
import { saveMyFiche } from '../utils/myFiches';
import { hasMythMarkers, splitMythMarkers } from '../utils/mythMarkers';
import { getFicheHighlight } from '../data/ficheHighlights';
import { getFaithCrossLink } from '../data/faithCrossLinks';
import BackButton from '../components/BackButton';
import { useRememberScroll } from '../hooks/useRememberScroll';

// Critère « lecture terminée » (READ_COMPLETION_RULE = end_reached_20s_v1) :
// bas de l'article atteint (90 % de la hauteur) après au moins 20 s d'ouverture.
const READ_END_RATIO = 0.9;
const READ_MIN_DWELL_MS = 20_000;

// Estimation de la durée d'écoute (≈ 150 mots/min à vitesse normale), pour
// ne transmettre qu'une tranche de durée, jamais le texte lu.
const estimateSpeechSeconds = (text: string, rate: number) =>
  (text.split(/\s+/).filter(Boolean).length / (150 * rate)) * 60;

const BASE = {
  beige: '#F5F1E6',
  surface: '#FFFCF7',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  line: 'rgba(181,98,42,0.14)',
  softLine: 'rgba(26,60,52,0.08)',
};

// Fait tourner l'ordre des paires mythe/réalité (marqueur ❌) d'un bloc
// selon le nombre de connexions, sans perte de contenu.
function rotateMythsBlock(text: string, seed: number): string {
  if (!text.includes('❌')) {
    return text;
  }
  const pairs = text.split('\n\n').filter(Boolean);
  if (pairs.length <= 1) {
    return text;
  }
  const offset = ((seed % pairs.length) + pairs.length) % pairs.length;
  return [...pairs.slice(offset), ...pairs.slice(0, offset)].join('\n\n');
}

function adaptArticleText(
  text: string,
  personalization: PersonalizationContext,
  language: 'fr' | 'wo'
) {
  let adapted = text;
  const wo = language === 'wo';

  if (personalization.socialNorms === 'conservative') {
    const replacements = wo
      ? [
          ['sexualité', 'santé intime'],
          ['rapport sexuel', 'rapport intime'],
          ['rapports sexuels', 'rapports intimes'],
          ['plaisir sexuel', 'wér-gu-yaramu bérab yu nëbbu'],
        ]
      : [
          ['sexualité', 'santé intime'],
          ['rapport sexuel', 'rapport intime'],
          ['rapports sexuels', 'rapports intimes'],
          ['plaisir sexuel', 'bien-être intime'],
        ];

    replacements.forEach(([from, to]) => {
      adapted = adapted.replace(new RegExp(from, 'gi'), to);
    });
  }

  // « Explications simples » : définitions du glossaire affichées par
  // GlossaryText (showInlineDefinitions).

  if (personalization.preferredTone === 'formal' && !wo) {
    adapted = adapted
      .replace(/\btu\b/gi, 'vous')
      .replace(/\bton\b/gi, 'votre')
      .replace(/\bta\b/gi, 'votre')
      .replace(/\btes\b/gi, 'vos');
  }

  return adapted;
}

// Phrases d'ouverture et de fermeture par ton et par langue. Le ton
// "friendly" est le registre du texte source : pas de cadrage.
function getToneFraming(
  personalization: PersonalizationContext,
  language: 'fr' | 'wo'
): { opening?: string; closing?: string } {
  const wo = language === 'wo';

  if (personalization.preferredTone === 'sisterly') {
    return wo
      ? {
          opening: 'Toog bu neex, nun ñoo koy xool ci ñaar, ni rakk ak rakk.',
          closing: 'Yaw nga koy mëna def, te bul fàtte : doo yaw rekk ci lépp lii.',
        }
      : {
          opening: 'Installe-toi confortablement, on regarde ça ensemble, comme entre sœurs.',
          closing: "Tu gères, et n'oublie pas : tu n'es jamais seule face à tout ça.",
        };
  }

  if (personalization.preferredTone === 'formal') {
    return wo
      ? { opening: 'Lii mooy xibaar yu am solo ci mbir mi.' }
      : {
          opening: 'Voici les informations essentielles sur ce sujet.',
          closing: "N'hésitez pas à consulter une professionnelle de santé pour toute question complémentaire.",
        };
  }

  return {};
}

function getSensitivityLabel(personalization: PersonalizationContext, language: 'fr' | 'wo') {
  const wo = language === 'wo';
  let base: string;

  if (wo) {
    if (personalization.socialNorms === 'conservative' || personalization.privacyLevel === 'very-high') {
      base = 'Wax bu sutura te teey';
    } else if (personalization.needsSupport) {
      base = 'Wax bu lewet ak andale';
    } else {
      base = 'Wax bu leer te yomb';
    }
  } else if (personalization.socialNorms === 'conservative' || personalization.privacyLevel === 'very-high') {
    base = 'Version douce et plus discrète';
  } else if (personalization.needsSupport) {
    base = 'Version plus rassurante';
  } else {
    base = 'Version claire et accessible';
  }

  // Complète le libellé avec ce qui a vraiment changé sur cette page
  // (cadrage de ton, définitions ajoutées) plutôt que de laisser un texte
  // générique qui ne dit rien des réglages preferredTone/educationLevel.
  const extras: string[] = [];
  if (personalization.preferredTone === 'sisterly') {
    extras.push(wo ? 'anam gu xaritu' : 'ton complice');
  } else if (personalization.preferredTone === 'formal') {
    extras.push(wo ? 'anam gu teggin' : 'ton respectueux');
  }
  if (personalization.educationLevel === 'basic') {
    extras.push(wo ? 'baat yu ñu leeral' : 'définitions ajoutées');
  }

  return extras.length > 0 ? `${base} · ${extras.join(', ')}` : base;
}

export default function ArticleDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; focus?: string }>();
  const {
    language,
    setLanguage,
    oralMode,
    toggleOralMode,
    toggleFavorite,
    isFavorite,
    personalization,
    appOpenCount,
    userProfile,
    softWords,
  } = useApp();
  // Lecture vocale phrase par phrase : pause et reprise là où on s'est arrêté
  // (utils/speechReader.ts), au lieu de repartir du début à chaque fois.
  const [audioState, setAudioState] = useState<ReaderState>('idle');
  const isAudioPlaying = audioState === 'playing';
  const readerRef = useRef<SpeechReader | null>(null);
  // Changer d'article ou de langue, ou quitter l'écran, arrête la lecture.
  useEffect(() => {
    return () => {
      readerRef.current?.dispose();
      readerRef.current = null;
    };
  }, [params.id, language]);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollProps = useRememberScroll({ ref: scrollViewRef });
  const sectionOffsets = useRef<Record<string, number>>({});

  const handleActionSelected = (actionId: ActionPickerActionId) => {
    if (actionId === 'continue_learning') {
      router.push('/bibliotheque' as never);
      return;
    }
    if (actionId === 'schedule_appointment') {
      router.push('/calendrier' as never);
      return;
    }
    if (actionId === 'prepare_consultation') {
      const y = sectionOffsets.current.consultationPrep;
      if (y !== undefined) {
        scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
      }
      return;
    }
    if (actionId === 'prepare_questions') {
      const y = sectionOffsets.current.savedQuestions;
      if (y !== undefined) {
        scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
      }
    }
  };

  const articleId = Number(params.id);
  const rawArticle = ARTICLES.find((a) => a.id === articleId);
  // Mode « Mots doux » (français) : texte adouci, texte exact à un appui.
  const [showExactWords, setShowExactWords] = useState(false);
  const softActive = !!rawArticle && language !== 'wo' && softWords !== 'vrai';
  const article = useMemo(
    () => (rawArticle && softActive && !showExactWords ? softenArticle(rawArticle, softWords) : rawArticle),
    [rawArticle, softActive, showExactWords, softWords]
  );
  const wo = language === 'wo';

  // Deep-link depuis « Votre prochain pas » (ex. ?focus=consultationPrep) :
  // fait défiler jusqu'à la section annoncée par la carte, au lieu de
  // rouvrir l'article en haut de page. Le délai laisse le temps aux
  // sections de se mesurer via onLayout avant de calculer le défilement.
  useEffect(() => {
    if (params.focus !== 'consultationPrep' && params.focus !== 'savedQuestions') {
      return;
    }
    const focusKey = params.focus;
    const timer = setTimeout(() => {
      const y = sectionOffsets.current[focusKey];
      if (y !== undefined) {
        scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [params.focus, article]);

  // Mesure d'usage (Data Lab) : aucune donnée d'article n'est transmise —
  // ni identifiant, ni titre, ni catégorie (catalogue : « identifiant de
  // pathologie, titre d'article intime » interdits). Seule l'ouverture est
  // comptée, avec un identifiant d'instance aléatoire pour le dédoublonnage.
  const openInstanceRef = useRef<string | null>(null);
  const openedAtRef = useRef(0);
  const endReachedRef = useRef(false);
  const readCompletedRef = useRef(false);

  const maybeCompleteRead = useCallback(() => {
    if (
      !readCompletedRef.current &&
      endReachedRef.current &&
      openInstanceRef.current &&
      Date.now() - openedAtRef.current >= READ_MIN_DWELL_MS
    ) {
      readCompletedRef.current = true;
      if (article) earnSeeds('article_read', String(article.id));
      trackEvent(
        'article_read_completed',
        { completion_rule: READ_COMPLETION_RULE },
        { instanceId: openInstanceRef.current }
      );
    }
  }, [article]);

  useEffect(() => {
    if (!article) {
      return;
    }
    const instanceId = newInstanceId();
    openInstanceRef.current = instanceId;
    openedAtRef.current = Date.now();
    endReachedRef.current = false;
    readCompletedRef.current = false;
    trackEvent('article_opened', {}, { instanceId });
    const timer = setTimeout(maybeCompleteRead, READ_MIN_DWELL_MS);
    return () => clearTimeout(timer);
  }, [article, maybeCompleteRead]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    if (contentSize.height > 0 && contentOffset.y + layoutMeasurement.height >= contentSize.height * READ_END_RATIO) {
      endReachedRef.current = true;
      maybeCompleteRead();
    }
  };

  // Compteur de lectrices réel : incrément (une fois par installation) puis
  // lecture du total agrégé ; sans donnée réelle, le chiffre est masqué.
  const [realReaders, setRealReaders] = useState<number | null>(null);
  useEffect(() => {
    if (!article) {
      return;
    }
    let cancelled = false;
    void (async () => {
      await recordArticleRead(article.id);
      const counts = await fetchArticleReadCounts();
      if (!cancelled && counts && counts[article.id] !== undefined) {
        setRealReaders(counts[article.id]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [article]);

  const locationFilterTags = useMemo(() => {
    const cat = article?.category.toLowerCase() || '';
    if (cat.includes('cancer')) return ['Cancer', 'Oncologie', 'Radiotherapie'];
    if (cat.includes('ist')) return ['IST', 'Depistage'];
    if (cat.includes('contraception')) return ['Planning', 'Contraception'];
    if (cat.includes('ménopause') || cat.includes('menopause')) return ['Gynecologie', 'Menopause', 'Endocrinologie'];
    if (cat.includes('grossesse') || cat.includes('post-partum')) return ['Maternite'];
    if (cat.includes('fertilité') || cat.includes('infertilité') || cat.includes('fertilite') || cat.includes('infertilite')) return ['Fertilité', 'PMA', 'Gynecologie'];
    if (cat.includes('maladies chroniques')) return ['Gynecologie', 'Endocrinologie', 'Consultation'];
    if (cat.includes('ssr')) return ['Gynecologie', 'Planning', 'Consultation'];
    if (cat.includes('foi')) return ['Gynecologie', 'Planning', 'Consultation'];
    return [];
  }, [article?.category]);

  // Chaque terme du glossaire n'est cliquable qu'à sa première apparition dans l'article,
  // pour ne pas alourdir le texte de rappels répétés.
  const glossaryAllowed = useMemo(() => {
    const seen = new Set<string>();

    return (article?.content ?? []).map((section) => {
      const baseText = language === 'wo' ? section.wo || section.content : section.fr || section.content;
      const rawText = baseText ? rotateMythsBlock(baseText, appOpenCount) : baseText;
      const items = language === 'wo' ? section.itemsWo || section.items : section.itemsFr || section.items;

      const textAllowed = new Set<string>();
      if (section.type !== 'heading' && section.type !== 'list' && rawText) {
        const adapted = adaptArticleText(rawText, personalization, language);
        findGlossaryTermKeys(adapted).forEach((key) => {
          if (!seen.has(key)) {
            seen.add(key);
            textAllowed.add(key);
          }
        });
      }

      const itemsAllowed = (items || []).map((item) => {
        const itemAllowed = new Set<string>();
        if (section.type === 'list') {
          const adapted = adaptArticleText(item, personalization, language);
          findGlossaryTermKeys(adapted).forEach((key) => {
            if (!seen.has(key)) {
              seen.add(key);
              itemAllowed.add(key);
            }
          });
        }
        return itemAllowed;
      });

      return { text: textAllowed, items: itemsAllowed };
    });
  }, [article?.content, language, personalization, appOpenCount]);

  const toneFraming = useMemo(
    () => getToneFraming(personalization, language),
    [personalization, language]
  );
  const showInlineDefinitions = personalization.educationLevel === 'basic';

  if (!article) {
    return (
      <SafeAreaView style={styles.notFoundSafeArea}>
        <View style={styles.notFoundContainer}>
          <Text style={styles.notFoundTitle}>{wo ? 'Article bi amul' : 'Article introuvable'}</Text>
          <Text style={styles.notFoundCopy}>
            {wo
              ? 'Li nga laaj amul fi léegi.'
              : "Le contenu demandé n'est pas disponible pour le moment."}
          </Text>
          <Pressable
            onPress={() => router.push('/bibliotheque' as never)}
            style={styles.notFoundButton}
          >
            <Text style={styles.notFoundButtonText}>
              {wo ? 'Dellu ci bibliotek bi' : 'Retour à la bibliothèque'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const ficheHighlight = getFicheHighlight(article.id);
  const isBookmarked = isFavorite(article.id);
  const displayTitle = language === 'wo' ? article.titleWo : article.title;
  const displayDescription = adaptArticleText(
    language === 'wo' ? article.descriptionWo : article.description,
    personalization,
    language
  );
  const displayAuthor = language === 'wo' ? article.authorWo : article.author;
  const displayCategory = language === 'wo' ? article.categoryWo : article.category;
  const displaySensitivity = getSensitivityLabel(personalization, language);

  const faithCrossLink = getFaithCrossLink(article.id, userProfile.religiousFaith);
  const faithLinkedArticle = faithCrossLink ? ARTICLES.find((a) => a.id === faithCrossLink.articleId) : null;

  const buildSpokenText = () => {
    const fullText = article.content
      .map((section) => {
        const sectionBaseText = language === 'wo' ? section.wo || section.content : section.fr || section.content;
        const baseText = sectionBaseText ? rotateMythsBlock(sectionBaseText, appOpenCount) : sectionBaseText;
        const items = language === 'wo' ? section.itemsWo || section.items : section.itemsFr || section.items;
        const adaptedText = baseText ? adaptArticleText(baseText, personalization, language) : '';
        const adaptedItems = (items || []).map((item) =>
          adaptArticleText(item, personalization, language)
        );
        return [adaptedText, ...adaptedItems].filter(Boolean).join('. ');
      })
      .join('. ');
    return `${displayTitle}. ${fullText}`;
  };

  const startNewReading = () => {
    const spokenText = buildSpokenText();
    const audioInstanceId = newInstanceId();
    const durationBand = audioDurationBand(estimateSpeechSeconds(spokenText, 0.85));
    trackEvent('audio_started', { duration_band: durationBand }, { instanceId: audioInstanceId });

    readerRef.current?.dispose();
    stopSpeech();
    const reader = createSpeechReader(
      splitForSpeech(spokenText),
      {
        speak: (text, callbacks) =>
          speakFluent(text, {
            wo: language === 'wo',
            rate: 0.85,
            onDone: callbacks.onDone,
            onError: callbacks.onError,
          }),
        stop: stopSpeech,
      },
      {
        onStateChange: setAudioState,
        onFinished: () => {
          readerRef.current = null;
          earnSeeds('audio_completed', `article:${article.id}`);
          trackEvent(
            'audio_completed',
            { duration_band: durationBand, completion_rule: AUDIO_COMPLETION_RULE },
            { instanceId: audioInstanceId }
          );
        },
      }
    );
    readerRef.current = reader;
    reader.play();
  };

  /** Lecture → pause ; pause → reprise à la phrase en cours ; sinon nouvelle lecture. */
  const handleAudioToggle = () => {
    const reader = readerRef.current;
    if (reader?.state === 'playing') {
      reader.pause();
      return;
    }
    if (reader?.state === 'paused') {
      reader.play();
      return;
    }
    startNewReading();
  };

  const handleAudioRestart = () => {
    if (readerRef.current) readerRef.current.restart();
    else startNewReading();
  };

  const audioToggleLabel = isAudioPlaying
    ? wo
      ? 'Taxawal'
      : 'Pause'
    : audioState === 'paused'
      ? wo
        ? 'Wéyal'
        : 'Reprendre'
      : wo
        ? 'Déglu'
        : 'Audio';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        {...scrollProps}
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={(event) => {
          scrollProps.onScroll?.(event);
          handleScroll(event);
        }}
        scrollEventThrottle={250}
      >
        <View style={styles.pageHeader}>
          <BackButton />

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setLanguage(wo ? 'fr' : 'wo')}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>{wo ? 'Français' : 'Wolof'}</Text>
            </Pressable>
            <Pressable onPress={handleAudioToggle} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>
                {audioToggleLabel}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => toggleFavorite(article.id)}
              style={[styles.secondaryButton, isBookmarked && styles.secondaryButtonActive]}
              accessibilityRole="button"
              accessibilityLabel={
                isBookmarked
                  ? wo
                    ? 'Dindi ko ci li ma denc'
                    : 'Retirer des favoris'
                  : wo
                    ? 'Denc article bi'
                    : 'Sauvegarder l’article'
              }
            >
              <Ionicons
                name={isBookmarked ? 'heart' : 'heart-outline'}
                size={18}
                color={isBookmarked ? '#A65D40' : '#4A2F27'}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.introBlock}>
          <View style={styles.metaTopRow}>
            <Text style={styles.categoryPill}>{displayCategory}</Text>
            <Text style={styles.metaInline}>{article.readTime}</Text>
            {realReaders !== null ? (
              <>
                <Text style={styles.metaDivider}>•</Text>
                <Text style={styles.metaInline}>
                  {realReaders.toLocaleString()} {wo ? 'jàngkat' : 'lectrices'}
                </Text>
              </>
            ) : null}
          </View>

          <Text style={styles.authorLine}>{displayAuthor}</Text>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{displayTitle}</Text>
            <VerifiedBadge
              size="small"
              status={article.verified ? 'verified' : 'pending'}
              label={
                wo
                  ? article.verified
                    ? 'Wóor na'
                    : 'Ci saytu'
                  : undefined
              }
            />
            {article.urgencyLevel && <UrgencyBadge urgencyLevel={article.urgencyLevel} size="small" />}
          </View>
          <Text style={styles.description}>{displayDescription}</Text>

          <View style={styles.contextStrip}>
            <Text style={styles.contextLabel}>
              {wo ? 'Anam gu dëppoo' : 'Ton adapte'}
            </Text>
            <Text style={styles.contextValue}>{displaySensitivity}</Text>
          </View>
        </View>

        {toneFraming.opening ? (
          <View style={styles.toneFramingCard}>
            <Text style={styles.toneFramingText}>{toneFraming.opening}</Text>
          </View>
        ) : null}

        {(article.audio || oralMode) && (
          <View style={styles.audioCardWrap}>
            <Pressable
              onPress={handleAudioToggle}
              style={styles.audioCard}
              accessibilityRole="button"
              accessibilityLabel={audioToggleLabel}
            >
              <View style={styles.audioBadge}>
                <Ionicons
                  name={isAudioPlaying ? 'pause' : 'play'}
                  size={18}
                  color={BASE.surface}
                />
              </View>
              <View style={styles.audioBody}>
                <Text style={styles.audioTitle}>
                  {isAudioPlaying
                    ? wo
                      ? 'Mu ngi jàng'
                      : 'Lecture en cours'
                    : audioState === 'paused'
                      ? wo
                        ? 'Taxaw na'
                        : 'En pause'
                      : wo
                        ? 'Déglu article bi'
                        : 'Écouter cet article'}
                </Text>
                <Text style={styles.audioSubtitle}>
                  {isAudioPlaying
                    ? wo
                      ? 'Bësal ngir taxawal'
                      : 'Touche pour mettre en pause'
                    : audioState === 'paused'
                      ? wo
                        ? 'Bësal ngir wéyal fa nga taxawoon'
                        : 'Touche pour reprendre là où tu t’es arrêtée'
                      : wo
                        ? 'Mën nga ko déglu'
                        : 'Version audio disponible'}
                </Text>
              </View>
            </Pressable>
            {audioState === 'paused' ? (
              <Pressable onPress={handleAudioRestart} style={styles.audioRestart} accessibilityRole="button">
                <Ionicons name="refresh" size={14} color={BASE.deepGreen} />
                <Text style={styles.audioRestartText}>{wo ? 'Tàmbaliwaat' : 'Recommencer'}</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        {ficheHighlight && (
          <FicheEducative fiche={ficheHighlight} articleTitle={article.title} language={language} />
        )}

        <Pressable
          onPress={async () => {
            await saveMyFiche(article, language);
            const wantsToView = await confirmAction({
              title: wo ? 'Fiche bi sos nañu ko' : 'Fiche créée',
              message: wo
                ? 'Sa fiche synthétique mu ngi ci « Mes fiches » (Mon espace) : mën nga ko séddoo walla imprimer.'
                : 'Ta fiche synthétique est dans « Mes fiches » (Mon espace) : tu peux la partager ou l’imprimer.',
              confirmLabel: wo ? 'Xool sama fiche' : 'Voir ma fiche',
              cancelLabel: wo ? 'Tëj' : 'Fermer',
            });
            if (wantsToView) {
              router.push('/mes-fiches' as never);
            }
          }}
          style={({ pressed }) => [styles.createFicheButton, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
        >
          <Ionicons name="document-text-outline" size={17} color="#1A3C34" />
          <Text style={styles.createFicheText}>
            {wo ? 'Sos sama fiche synthétique' : 'Créer ma fiche synthétique'}
          </Text>
        </Pressable>

        {softActive ? (
          <Pressable
            onPress={() => setShowExactWords((v) => !v)}
            style={styles.softBanner}
            accessibilityRole="button"
          >
            <Ionicons name={showExactWords ? 'leaf-outline' : 'text-outline'} size={16} color="#1A3C34" />
            <Text style={styles.softBannerText}>
              {showExactWords ? 'Texte exact affiché' : 'Version mots doux'}
            </Text>
            <Text style={styles.softBannerAction}>
              {showExactWords ? 'Revenir aux mots doux' : 'Voir le texte exact'}
            </Text>
          </Pressable>
        ) : null}

        <View style={styles.articleCard}>
          {article.content.map((section, index) => {
            const sectionText = language === 'wo' ? section.wo || section.content : section.fr || section.content;
            const rawText = sectionText ? rotateMythsBlock(sectionText, appOpenCount) : sectionText;
            const items = language === 'wo' ? section.itemsWo || section.items : section.itemsFr || section.items;
            const text = rawText
              ? adaptArticleText(rawText, personalization, language)
              : undefined;
            const adaptedItems = (items || []).map((item) =>
              adaptArticleText(item, personalization, language)
            );

            const isLocationList =
              section.type === 'list' &&
              adaptedItems.some((item) => item.includes('🏥'));

            return (
              <View key={index} style={styles.sectionBlock}>
                {section.type === 'heading' && !!text && (
                  <Text style={[styles.headingText, index > 0 && styles.headingSpaced]}>{text}</Text>
                )}

                {section.type === 'text' && !!text && !hasMythMarkers(text) && (
                  <GlossaryText text={text} language={language} style={styles.paragraphText} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                )}

                {/* Paires mythe / réalité : icônes de l'app à la place de ❌ / ✅. */}
                {section.type === 'text' && !!text && hasMythMarkers(text) && (
                  <View style={styles.mythList}>
                    {splitMythMarkers(text).map((segment, i) => (
                      <View
                        key={i}
                        style={[styles.mythRow, segment.kind === 'myth' && i > 0 && styles.mythRowSpaced]}
                      >
                        {segment.kind !== 'plain' ? (
                          <Ionicons
                            name={segment.kind === 'myth' ? 'close-circle' : 'checkmark-circle'}
                            size={22}
                            color={segment.kind === 'myth' ? BASE.terracotta : BASE.deepGreen}
                            style={styles.mythIcon}
                          />
                        ) : null}
                        <GlossaryText text={segment.text} language={language} style={[styles.paragraphText, styles.mythText]} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                      </View>
                    ))}
                  </View>
                )}

                {section.type === 'list' && adaptedItems.length > 0 && (
                  <View>
                    <View style={styles.listWrap}>
                      {adaptedItems.map((item, i) => (
                        <View key={i} style={styles.listItemRow}>
                          <Text style={styles.listBullet}>•</Text>
                          <GlossaryText text={item} language={language} style={styles.listItemText} allowedTerms={glossaryAllowed[index]?.items[i]} showInlineDefinitions={showInlineDefinitions} />
                        </View>
                      ))}
                    </View>

                    {isLocationList && (
                      <LocationFinder language={language} filterTags={locationFilterTags} />
                    )}
                  </View>
                )}

                {section.type === 'quote' && !!text && (
                  <View style={styles.quoteCard}>
                    <GlossaryText text={text} language={language} style={styles.quoteText} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                  </View>
                )}

                {section.type === 'warning' && !!text && (
                  <View style={styles.noteCard}>
                    <Text style={styles.noteLabel}>{wo ? 'Li war a des ci xel' : 'A retenir'}</Text>
                    <GlossaryText text={text} language={language} style={styles.noteText} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                  </View>
                )}

                {section.type === 'tip' && !!text && (
                  <View style={styles.tipCard}>
                    <Text style={styles.tipLabel}>{wo ? 'Digal bu am njariñ' : 'Conseil pratique'}</Text>
                    <GlossaryText text={text} language={language} style={styles.tipText} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                  </View>
                )}

                {section.type === 'didyouknow' && !!text && (
                  <View style={styles.didYouKnowCard}>
                    <View style={styles.didYouKnowLabelRow}>
                      <Ionicons name="bulb-outline" size={14} color={BASE.copper} />
                      <Text style={styles.didYouKnowLabel}>{wo ? 'Ndax xam nga ?' : 'Le saviez-vous ?'}</Text>
                    </View>
                    <GlossaryText text={text} language={language} style={styles.tipText} allowedTerms={glossaryAllowed[index]?.text} showInlineDefinitions={showInlineDefinitions} />
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {toneFraming.closing ? (
          <View style={styles.toneFramingCard}>
            <Text style={styles.toneFramingText}>{toneFraming.closing}</Text>
          </View>
        ) : null}

        {faithLinkedArticle ? (
          <Pressable
            onPress={() => router.push(`/article/${faithLinkedArticle.id}` as never)}
            style={({ pressed }) => [styles.faithLinkCard, pressed && styles.cardPressed]}
            accessibilityRole="button"
          >
            <View style={styles.faithLinkIconWrap}>
              <Ionicons name="leaf-outline" size={16} color={BASE.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.faithLinkEyebrow}>
                {wo ? 'Jàng itam, aju ci sa ngëm' : 'À lire aussi, selon ta foi'}
              </Text>
              <Text style={styles.faithLinkTitle}>
                {wo ? faithLinkedArticle.titleWo : faithLinkedArticle.title}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={BASE.copper} />
          </Pressable>
        ) : null}

        {article.sources && article.sources.length > 0 ? (
          <View style={styles.sourcesCard}>
            <Text style={styles.sourcesLabel}>{wo ? 'Sources' : 'Sources'}</Text>
            {article.sources.map((source, index) => (
              <Pressable
                key={index}
                onPress={() => Linking.openURL(source.url)}
                style={styles.sourceRow}
                accessibilityRole="link"
              >
                <Ionicons name="open-outline" size={13} color={BASE.copper} />
                <Text style={styles.sourceText}>{source.title}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <LocationFinder
          language={language}
          filterTags={locationFilterTags}
          headline={
            wo
              ? 'Gis ab bérébu faju walla ab liggéeykatu wér-gu-yaram'
              : 'Trouver un centre ou une professionnelle'
          }
        />

        <ActionPicker
          articleId={article.id}
          articleTitle={article.title}
          onActionSelected={handleActionSelected}
        />

        <View
          onLayout={(event) => {
            sectionOffsets.current.savedQuestions = event.nativeEvent.layout.y;
          }}
        >
          <SavedQuestions
            topicId={article.id}
            topicTitle={article.title}
          />
        </View>

        <View
          onLayout={(event) => {
            sectionOffsets.current.consultationPrep = event.nativeEvent.layout.y;
          }}
        >
          <ConsultationPrep
            articleTitle={article.title}
            articleId={article.id}
            articleCategory={article.category}
            wo={wo}
          />
        </View>

        {article.tags.length > 0 && (
          <View style={styles.tagsWrap}>
            <Text style={styles.tagsHeader}>
              {language === 'wo' ? 'Ay mbir yu ci jege' : 'Sujets liés'}
            </Text>

            <View style={styles.tagsRow}>
              {(language === 'wo' ? article.tagsWo : article.tags).map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => router.push(`/bibliotheque?tag=${encodeURIComponent(tag)}` as never)}
                  style={styles.tagButton}
                >
                  <Text style={styles.tagButtonText}>{tag}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <View style={styles.relatedCtaWrap}>
          <Pressable onPress={toggleOralMode} style={styles.helperButton}>
            <Text style={styles.helperButtonText}>
              {oralMode
                ? wo
                  ? 'Kàddu gi ubbi na'
                  : 'Audio activé'
                : wo
                  ? 'Ubbi kàddu gi'
                  : "Activer l'audio"}
            </Text>
          </Pressable>

          <Pressable onPress={() => router.push('/bibliotheque' as never)} style={styles.relatedCtaButton}>
            <Text style={styles.relatedCtaText}>
              {wo ? 'Seet yeneen article' : "Explorer plus d'articles"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  createFicheButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.22)',
    backgroundColor: '#FFFCF7',
    paddingVertical: 13,
    marginBottom: 14,
  },
  createFicheText: { fontSize: 14, fontWeight: '700', color: '#1A3C34' },
  notFoundSafeArea: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  notFoundTitle: {
    fontSize: 24,
    lineHeight: 29,
    color: BASE.deepGreen,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  notFoundCopy: {
    fontSize: 14,
    lineHeight: 22,
    color: BASE.cocoa,
    opacity: 0.72,
    textAlign: 'center',
  },
  notFoundButton: {
    marginTop: 18,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: BASE.deepGreen,
  },
  notFoundButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  safeArea: {
    flex: 1,
    backgroundColor: BASE.beige,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 110,
  },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  textButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: BASE.surface,
    borderWidth: 1,
    borderColor: BASE.softLine,
  },
  textButtonLabel: {
    color: BASE.deepGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: BASE.surface,
    borderWidth: 1,
    borderColor: BASE.softLine,
  },
  secondaryButtonActive: {
    backgroundColor: 'rgba(181,98,42,0.12)',
    borderColor: 'rgba(181,98,42,0.22)',
  },
  secondaryButtonText: {
    color: BASE.cocoa,
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryButtonTextActive: {
    color: BASE.copper,
  },
  introBlock: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: BASE.line,
    paddingTop: 12,
    paddingBottom: 16,
    marginBottom: 14,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: 'rgba(255,252,247,0.9)',
    fontSize: 11,
    fontWeight: '700',
    color: BASE.terracotta,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  metaInline: {
    fontSize: 12,
    color: BASE.cocoa,
    opacity: 0.7,
  },
  metaDivider: {
    fontSize: 12,
    color: BASE.cocoa,
    opacity: 0.4,
  },
  authorLine: {
    fontSize: 14,
    color: BASE.cocoa,
    opacity: 0.72,
    marginBottom: 14,
  },
  title: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 12,
    // Sans flexShrink, le titre garde sa largeur "naturelle" (celle qu'il
    // aurait seul sur la ligne) et pousse les badges hors de l'écran au
    // lieu de leur laisser de la place / passer à la ligne avec eux.
    flexShrink: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 27,
    color: BASE.cocoa,
    marginBottom: 18,
  },
  contextStrip: {
    borderRadius: 18,
    backgroundColor: 'rgba(181,98,42,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.14)',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  contextLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: BASE.copper,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  contextValue: {
    fontSize: 13,
    lineHeight: 20,
    color: BASE.cocoa,
  },
  toneFramingCard: {
    borderRadius: 16,
    backgroundColor: BASE.surface,
    borderWidth: 1,
    borderColor: BASE.line,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  toneFramingText: {
    fontSize: 14,
    lineHeight: 21,
    fontStyle: 'italic',
    color: BASE.cocoa,
  },
  faithLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    backgroundColor: BASE.surface,
    borderWidth: 1,
    borderColor: BASE.line,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  faithLinkIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(181,98,42,0.12)',
  },
  faithLinkEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: BASE.copper,
    marginBottom: 3,
  },
  faithLinkTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  cardPressed: {
    opacity: 0.85,
  },
  sourcesCard: {
    borderRadius: 16,
    backgroundColor: BASE.surface,
    borderWidth: 1,
    borderColor: BASE.softLine,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },
  sourcesLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: BASE.copper,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sourceText: {
    flex: 1,
    fontSize: 13,
    color: BASE.cocoa,
    textDecorationLine: 'underline',
  },
  audioCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.2)',
    backgroundColor: 'rgba(255,252,247,0.88)',
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  audioBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: BASE.copper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  audioBody: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: BASE.copper,
    marginBottom: 4,
  },
  audioSubtitle: {
    fontSize: 13,
    color: BASE.cocoa,
    opacity: 0.68,
  },
  audioCardWrap: {
    gap: 8,
  },
  audioRestart: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.softLine,
  },
  audioRestartText: {
    fontSize: 13,
    fontWeight: '600',
    color: BASE.deepGreen,
  },
  articleCard: {
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: BASE.line,
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 2,
  },
  sectionBlock: {
    marginBottom: 22,
  },
  headingText: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 12,
  },
  headingSpaced: {
    marginTop: 18,
  },
  softBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#E8F0EB',
  },
  softBannerText: { flex: 1, fontSize: 14, fontWeight: '700', color: '#1A3C34' },
  softBannerAction: { fontSize: 14, fontWeight: '700', color: '#A65D40' },
  paragraphText: {
    fontSize: 16,
    lineHeight: 28,
    color: BASE.cocoa,
  },
  mythList: { gap: 8 },
  mythRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  mythRowSpaced: { marginTop: 12 },
  mythIcon: { marginTop: 3 },
  mythText: { flex: 1 },
  listWrap: {
    gap: 12,
  },
  listItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  listBullet: {
    color: BASE.copper,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 27,
    color: BASE.cocoa,
  },
  quoteCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.18)',
    backgroundColor: 'rgba(181,98,42,0.05)',
    paddingHorizontal: 18,
    paddingVertical: 18,
  },
  quoteText: {
    fontSize: 16,
    lineHeight: 27,
    color: BASE.cocoa,
    fontStyle: 'italic',
  },
  noteCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.16)',
    backgroundColor: 'rgba(166,93,64,0.05)',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  noteLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: BASE.terracotta,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  noteText: {
    fontSize: 15,
    lineHeight: 25,
    color: BASE.cocoa,
  },
  tipCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
    backgroundColor: 'rgba(26,60,52,0.04)',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  tipLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: BASE.deepGreen,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 15,
    lineHeight: 25,
    color: BASE.cocoa,
  },
  didYouKnowCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.22)',
    backgroundColor: 'rgba(181,98,42,0.07)',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  didYouKnowLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  didYouKnowLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: BASE.copper,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tagsWrap: {
    marginTop: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: 'rgba(255,252,247,0.75)',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  tagsHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: BASE.cocoa,
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tagButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: BASE.copper,
  },
  relatedCtaWrap: {
    marginTop: 24,
    alignItems: 'center',
    gap: 12,
  },
  helperButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.softLine,
    backgroundColor: BASE.surface,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  helperButtonText: {
    color: BASE.deepGreen,
    fontSize: 13,
    fontWeight: '600',
  },
  relatedCtaButton: {
    borderRadius: 999,
    backgroundColor: BASE.deepGreen,
    paddingHorizontal: 26,
    paddingVertical: 14,
  },
  relatedCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
