import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LifeSituation, useApp } from '../context/appcontext';
import { ARTICLES } from '../data/articles';
import { GLOSSARY } from '../data/glossary';
import { fetchArticleReadCounts } from '../utils/articleReads';
import ScreenHeader from '../components/ScreenHeader';
import { useRememberScroll } from '../hooks/useRememberScroll';

const COLORS = {
  bg: '#FDFAF5',
  deepGreen: '#1A3C34',
  copper: '#B5622A',
  cocoa: '#4A2F27',
};

const DEFAULT_QUICK_TAGS = ['Contraception', 'Grossesse', 'IST', 'Ménopause', 'Infertilité', 'Post-partum'];

// Labels wolof des tags affichés (le tag français reste la clé utilisée pour
// la navigation/le filtre dans la bibliothèque) : repris des traductions déjà
// utilisées dans data/articles.ts (tagsWo) pour rester cohérent avec le reste
// de l'app plutôt que d'inventer un nouveau vocabulaire.
const TAG_LABELS_WO: Record<string, string> = {
  Grossesse: 'Gàtt',
  'Post-partum': 'Après doom',
  Nutrition: 'Lekk',
  Sommeil: 'Nelaw',
  'Bouffées de chaleur': 'Bouffées chaleur',
  Douleurs: 'Mettit',
};

function tagLabel(tag: string, wo: boolean) {
  return wo ? TAG_LABELS_WO[tag] ?? tag : tag;
}

type ConsultationProfile = {
  tags: string[];
  articleIds: number[];
  glossaryTerms: string[];
};

// Le contenu de "Préparer ma consultation" doit correspondre au parcours réel
// de l'utilisatrice (context.lifeSituation) plutôt qu'à une liste générique :
// une personne qui essaie de concevoir n'a pas à préparer les mêmes questions
// qu'une personne enceinte ou en post-partum.
const DEFAULT_CONSULTATION_PROFILE: ConsultationProfile = {
  tags: ['Cycle menstruel', 'Douleurs', 'Pertes vaginales', 'Contraception', 'Fertilité', 'Grossesse'],
  articleIds: [26, 25, 20, 10, 16],
  glossaryTerms: ['consultation', 'symptômes', 'antécédents', 'diagnostic', 'ordonnance'],
};

const CONSULTATION_PROFILES: Partial<Record<LifeSituation, ConsultationProfile>> = {
  cycles: {
    tags: ['Cycle menstruel', 'Règles', 'Douleurs', 'Ovulation', 'Endométriose'],
    articleIds: [25, 5, 19, 20, 26],
    glossaryTerms: ['cycle menstruel', 'dysménorrhée', 'endométriose', 'cycle irrégulier', 'consultation'],
  },
  contraception: {
    tags: ['Contraception', 'IST', 'Urgence', 'Effets secondaires'],
    articleIds: [1, 17, 4, 20, 26],
    glossaryTerms: ['contraception', 'DIU', 'pilule', 'pilule du lendemain', 'consultation'],
  },
  pregnant: {
    tags: ['Grossesse', 'Suivi prénatal', 'Symptômes', 'Nutrition'],
    articleIds: [2, 18, 24, 20, 26],
    glossaryTerms: ['prénatal', 'échographie', 'grossesse extra-utérine', 'test de grossesse', 'consultation'],
  },
  trying: {
    tags: ['Fertilité', 'Ovulation', 'Conception', 'SMOP'],
    articleIds: [3, 9, 6, 24, 26],
    glossaryTerms: ['fertilité', 'ovulation', 'infertilité', 'SMOP', 'consultation'],
  },
  postpartum: {
    tags: ['Post-partum', 'Allaitement', 'Récupération', 'Baby blues'],
    articleIds: [7, 23, 20, 26, 10],
    glossaryTerms: ['post-partum', 'allaitement', 'colostrum', 'contractions', 'consultation'],
  },
  menopause: {
    tags: ['Ménopause', 'Bouffées de chaleur', 'Sommeil', 'Hormones'],
    articleIds: [8, 21, 20, 26, 10],
    glossaryTerms: ['ménopause', 'hormones', 'aménorrhée', 'symptômes', 'consultation'],
  },
};

// Tags trop génériques pour une recherche par tag : ils ouvrent directement
// l'article pertinent pour le profil de consultation.
const AMBIGUOUS_TAG_ARTICLE: Partial<Record<LifeSituation, Record<string, number>>> = {
  cycles: { Douleurs: 101 },
  contraception: { Urgence: 17, 'Effets secondaires': 1 },
  menopause: { Hormones: 8 },
};

function getConsultationProfile(lifeSituation: LifeSituation | null): ConsultationProfile {
  if (lifeSituation && CONSULTATION_PROFILES[lifeSituation]) {
    return CONSULTATION_PROFILES[lifeSituation] as ConsultationProfile;
  }

  return DEFAULT_CONSULTATION_PROFILE;
}
const CONSULTATION_PREP = [
  {
    icon: 'edit-3',
    titleFr: 'Avant d’y aller',
    titleWo: 'Balaa ngay dem',
    textFr: 'Note la date de tes dernières règles, ce qui a changé, ce qui te gêne le plus et les traitements déjà essayés.',
    textWo: 'Bind bésu sa weer wu mujj, li soppeeku, li la gën a metti ak faju yi nga jéemoon.',
  },
  {
    icon: 'message-circle',
    titleFr: 'Pendant l’échange',
    titleWo: 'Ci biir waxtaan wi',
    textFr: 'Dis avec tes mots ce que tu ressens, depuis quand, à quelle fréquence et ce que tu aimerais comprendre.',
    textWo: 'Wax ak say baat li ngay yëg, ba kañ, ñaata yoon ak li nga bëgg a xam.',
  },
  {
    icon: 'help-circle',
    titleFr: 'Avant de sortir',
    titleWo: 'Balaa ngay génn',
    textFr: 'Vérifie que tu as compris le diagnostic proposé, les examens utiles, le traitement, et quand revenir.',
    textWo: 'Wóoral ne dégg nga li fajkat bi gis (diagnostic), seetu yi soxla, faj gi, ak kañ ngay dellusi.',
  },
] as const;

function formatTerm(term: string) {
  if (!term) {
    return term;
  }

  return term.charAt(0).toUpperCase() + term.slice(1);
}

export default function RessourcesPage() {
  const router = useRouter();
  const scrollProps = useRememberScroll();
  const params = useLocalSearchParams<{ focus?: string }>();
  const { language, oralMode, lifeSituation } = useApp();
  const wo = language === 'wo';
  const isConsultationFocus = params.focus === 'consultation';
  const [query, setQuery] = React.useState('');

  const consultationProfile = React.useMemo(() => getConsultationProfile(lifeSituation), [lifeSituation]);

  const suggestedPool = React.useMemo(() => {
    if (!isConsultationFocus) {
      return ARTICLES;
    }

    return consultationProfile.articleIds
      .map((id) => ARTICLES.find((article) => article.id === id))
      .filter((article): article is (typeof ARTICLES)[number] => Boolean(article));
  }, [isConsultationFocus, consultationProfile]);

  const suggested = React.useMemo(() => {
    if (!query.trim()) {
      return suggestedPool.slice(0, isConsultationFocus ? 5 : 6);
    }

    const q = query.toLowerCase();
    return suggestedPool.filter((article) =>
      article.title.toLowerCase().includes(q) ||
      article.description.toLowerCase().includes(q) ||
      article.tags.some((tag) => tag.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [isConsultationFocus, query, suggestedPool]);

  const glossaryPreview = React.useMemo(
    () =>
      consultationProfile.glossaryTerms.map((term) => ({
        term,
        entry: GLOSSARY[term],
      })),
    [consultationProfile]
  );

  // « Sujets populaires » triés par lectures agrégées ; sans données, ordre par défaut.
  const [readCounts, setReadCounts] = React.useState<Record<number, number> | null>(null);
  React.useEffect(() => {
    let cancelled = false;
    void fetchArticleReadCounts().then((counts) => {
      if (!cancelled && counts) {
        setReadCounts(counts);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const quickTags = React.useMemo(() => {
    const base = isConsultationFocus ? consultationProfile.tags : DEFAULT_QUICK_TAGS;
    if (isConsultationFocus || !readCounts) {
      return base;
    }

    const readsByTag = new Map(
      base.map((tag) => {
        const tagLower = tag.toLowerCase();
        const total = ARTICLES.reduce((sum, article) => {
          const matches =
            article.category.toLowerCase().includes(tagLower) ||
            article.tags.some((t) => t.toLowerCase().includes(tagLower));
          return matches ? sum + (readCounts[article.id] || 0) : sum;
        }, 0);
        return [tag, total] as const;
      })
    );

    return [...base].sort((a, b) => (readsByTag.get(b) ?? 0) - (readsByTag.get(a) ?? 0));
  }, [isConsultationFocus, readCounts, consultationProfile]);

  function onOpenTag(tag: string) {
    const overrideId = lifeSituation ? AMBIGUOUS_TAG_ARTICLE[lifeSituation]?.[tag] : undefined;
    if (overrideId) {
      router.push(`/bibliotheque/${overrideId}` as never);
      return;
    }
    router.push({ pathname: '/bibliotheque', params: { tag } } as any);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView {...scrollProps} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <ScreenHeader
          title={wo ? 'Xibaar yi' : 'Ressources'}
          subtitle={
            isConsultationFocus
              ? wo
                ? 'Waajal sa seetu doktoor ak ay màndarga yu leer'
                : 'Prépare ta consultation avec des repères clairs'
              : wo
                ? 'Gis ci saa si ndimbal gi dëppoo ak yaw'
                : "Trouve rapidement l'aide qui te correspond"
          }
        />

        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Feather name="compass" size={13} color="rgba(255,255,255,0.82)" />
            <Text style={styles.heroBadgeText}>
              {isConsultationFocus ? (wo ? 'Seetu doktoor' : 'Consultation') : wo ? 'Gindikaay yi' : 'Ressources'}
            </Text>
          </View>
          <Text style={styles.heroTitle}>
            {isConsultationFocus
              ? wo
                ? 'Jàng, waajal sa bopp te gis baat yu jub balaa seetu doktoor bi'
                : 'Lis, prépare-toi et trouve les bons mots avant la consultation'
              : wo
                ? 'Gis gindikaay bu jub ci jamono ju jub'
                : 'Trouve la bonne ressource au bon moment'}
          </Text>
          <Text style={styles.heroDescription}>
            {isConsultationFocus
              ? wo
                ? 'Bind yu jëm ci mbir mi, baat yu am njariñ ak màndarga yu leer ngir dimbali jigéen ji mu mën a leeral ay màndargaam, laaj ay laajam te gën a dégg digal yi.'
                : 'Articles ciblés, vocabulaire utile et repères pratiques pour aider la patiente à expliquer ses symptômes, poser ses questions et mieux comprendre les consignes.'
              : wo
                ? 'Bind, firi baat, màndarga yu leer ak jot yu gaaw ngir gindi la te doo réer.'
                : 'Articles, glossaire, repères pratiques et accès rapides pour t’orienter sans te perdre.'}
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Feather name="search" size={16} color="rgba(74,47,39,0.6)" />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder={
              isConsultationFocus
                ? wo
                  ? 'Seet ab bind ngir waajal seetu doktoor bi...'
                  : 'Rechercher un article pour préparer la consultation...'
                : wo
                  ? 'Seet ay gindikaay...'
                  : 'Rechercher des ressources...'
            }
            placeholderTextColor="rgba(74,47,39,0.45)"
          />
          {oralMode ? <Feather name="volume-2" size={16} color={COLORS.copper} /> : null}
        </View>

        {isConsultationFocus ? (
          <View style={styles.prepCard}>
            <Text style={styles.prepTitle}>
              {wo ? 'Màndarga balaa seetu doktoor' : 'Repères avant la consultation'}
            </Text>
            <View style={styles.prepList}>
              {CONSULTATION_PREP.map((item) => (
                <View key={item.titleFr} style={styles.prepItem}>
                  <View style={styles.prepIconWrap}>
                    <Feather name={item.icon as never} size={16} color={COLORS.deepGreen} />
                  </View>
                  <View style={styles.prepItemBody}>
                    <Text style={styles.prepItemTitle}>{wo ? item.titleWo : item.titleFr}</Text>
                    <Text style={styles.prepItemText}>{wo ? item.textWo : item.textFr}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        <Text style={styles.sectionLabel}>
          {isConsultationFocus
            ? wo
              ? 'Mbir yi ngay waajal'
              : 'Sujets à préparer'
            : wo
              ? 'Mbir yi ñu gën a bëgg'
              : 'Sujets populaires'}
        </Text>
        <View style={styles.tagsWrap}>
          {quickTags.map((tag) => (
            <Pressable key={tag} style={styles.tag} onPress={() => onOpenTag(tag)}>
              <Text style={styles.tagText}>{tagLabel(tag, wo)}</Text>
            </Pressable>
          ))}
        </View>

        {isConsultationFocus ? (
          <>
            <Text style={styles.sectionLabel}>
              {wo ? 'Firi baat yu am njariñ balaa ndajeem bi' : 'Glossaire utile avant le rendez-vous'}
            </Text>
            <View style={styles.glossaryPreviewList}>
              {glossaryPreview.map(({ term, entry }) => (
                <View key={term} style={styles.glossaryPreviewCard}>
                  <Text style={styles.glossaryPreviewTerm}>{formatTerm(term)}</Text>
                  <Text style={styles.glossaryPreviewDefinition}>
                    {wo ? entry.wo : entry.fr}
                  </Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        <Pressable style={styles.glossaryCard} onPress={() => router.push('/glossaire' as any)}>
          <View style={styles.glossaryIconWrap}>
            <Feather name="book-open" size={18} color={COLORS.deepGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.glossaryTitle}>{wo ? 'Glossaire (baat yi)' : 'Glossaire'}</Text>
            <Text style={styles.glossaryText}>
              {isConsultationFocus
                ? wo
                  ? 'Gisal baat yi ñuy faral di dégg ci seetu doktoor ngir gën a dégg li fajkat biy leeral.'
                  : 'Retrouve les mots qui reviennent souvent en consultation pour mieux comprendre ce que le soignant explique.'
                : wo
                  ? 'Gisal baati wér-gu-yaramu séy ak jur, ak seetukaay ci mbir mu nekk.'
                  : 'Retrouve les termes de santé sexuelle et reproductive, avec filtres par thème.'}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color="rgba(74,47,39,0.35)" />
        </Pressable>

        <Text style={styles.sectionLabel}>
          {isConsultationFocus
            ? wo
              ? 'Bind yu balaa seetu doktoor'
              : 'Articles avant la consultation'
            : wo
              ? 'Digal yi'
              : 'Suggestions'}
        </Text>
        <View style={styles.cards}>
          {suggested.length === 0 ? (
            <View style={styles.emptyBox}>
              <Feather name="search" size={24} color="rgba(74,47,39,0.3)" />
              <Text style={styles.emptyText}>{wo ? 'Amul dara ci seet bi' : 'Aucun résultat'}</Text>
            </View>
          ) : (
            suggested.map((article) => (
              <Pressable
                key={article.id}
                style={styles.card}
                onPress={() => router.push(`/bibliotheque/${article.id}` as any)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardCategory}>{article.category}</Text>
                  <Text style={styles.cardTitle}>{wo ? article.titleWo : article.title}</Text>
                  <Text numberOfLines={2} style={styles.cardDesc}>
                    {wo ? article.descriptionWo : article.description}
                  </Text>
                </View>
                <Feather name="chevron-right" size={17} color="rgba(74,47,39,0.35)" />
              </Pressable>
            ))
          )}
        </View>

        <View style={styles.actionsRow}>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/carte' as any)}>
            <Feather name="map-pin" size={15} color={COLORS.deepGreen} />
            <Text style={styles.actionText}>{wo ? 'Bérébi faju' : 'Centres'}</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/faq' as any)}>
            <Feather name="help-circle" size={15} color={COLORS.deepGreen} />
            <Text style={styles.actionText}>FAQ</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/bibliotheque' as any)}>
            <Feather name="book-open" size={15} color={COLORS.deepGreen} />
            <Text style={styles.actionText}>{wo ? 'Téere-dencukaay' : 'Bibliothèque'}</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => router.push('/glossaire' as any)}>
            <Feather name="type" size={15} color={COLORS.deepGreen} />
            <Text style={styles.actionText}>{wo ? 'Glossaire (baat yi)' : 'Glossaire'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 22, paddingBottom: 110 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.12)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.deepGreen,
  },
  subtitle: { fontSize: 13, color: 'rgba(74,47,39,0.72)', marginTop: 4 },
  heroCard: {
    borderRadius: 28,
    backgroundColor: COLORS.deepGreen,
    paddingHorizontal: 24,
    paddingVertical: 26,
    marginBottom: 18,
    overflow: 'hidden',
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginBottom: 18,
  },
  heroBadgeText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    marginBottom: 10,
    maxWidth: 720,
  },
  heroDescription: {
    color: 'rgba(255,255,255,0.76)',
    fontSize: 15,
    lineHeight: 26,
    maxWidth: 860,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 16,
  },
  searchInput: { flex: 1, color: COLORS.cocoa, fontSize: 14, padding: 0 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: 'rgba(74,47,39,0.72)',
    marginBottom: 8,
  },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.3)',
    backgroundColor: 'rgba(181,98,42,0.12)',
  },
  tagText: { fontSize: 12, color: COLORS.copper, fontWeight: '600' },
  prepCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.16)',
    backgroundColor: '#FFF8F1',
    padding: 18,
    marginBottom: 18,
  },
  prepTitle: {
    fontSize: 16,
    color: COLORS.deepGreen,
    fontWeight: '700',
    marginBottom: 12,
  },
  prepList: { gap: 12 },
  prepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  prepIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  prepItemBody: { flex: 1 },
  prepItemTitle: {
    fontSize: 14,
    color: COLORS.deepGreen,
    fontWeight: '700',
    marginBottom: 4,
  },
  prepItemText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.72)',
  },
  glossaryPreviewList: { gap: 10, marginBottom: 16 },
  glossaryPreviewCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.08)',
    backgroundColor: '#FFFFFF',
    padding: 14,
  },
  glossaryPreviewTerm: {
    fontSize: 15,
    color: COLORS.deepGreen,
    fontWeight: '700',
    marginBottom: 6,
  },
  glossaryPreviewDefinition: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.72)',
  },
  glossaryCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.08)',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 3,
  },
  glossaryIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossaryTitle: { fontSize: 15, color: COLORS.deepGreen, fontWeight: '700', marginBottom: 4 },
  glossaryText: { fontSize: 12, color: 'rgba(74,47,39,0.72)', lineHeight: 17 },
  cards: { gap: 10, marginBottom: 18 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 18,
    elevation: 3,
  },
  cardCategory: { fontSize: 10, color: COLORS.copper, textTransform: 'uppercase', fontWeight: '700', marginBottom: 4 },
  cardTitle: { fontSize: 15, color: COLORS.deepGreen, fontWeight: '700', marginBottom: 4 },
  cardDesc: { fontSize: 12, color: 'rgba(74,47,39,0.72)', lineHeight: 17 },
  actionsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  actionBtn: {
    minWidth: '23%',
    flexGrow: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.15)',
    backgroundColor: '#fff',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionText: { fontSize: 12, color: COLORS.deepGreen, fontWeight: '600' },
  emptyBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: { marginTop: 8, fontSize: 13, color: 'rgba(74,47,39,0.72)' },
});
