import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Modal,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { LIFE_SITUATION_OPTIONS } from '../constants/lifeSituations';
import { Fonts } from '../constants/theme';
import { useApp, type LifeSituation } from '../context/appcontext';
import { ARTICLES, type Article } from '../data/articles';
import { fetchArticleReadCounts } from '../utils/articleReads';
import { getDiscreetTitle } from '../utils/discreetTitles';
import { ageRangeMatches, pickFeaturedArticle } from '../utils/featuredArticle';
import { isNewContent } from '../utils/newContent';
import NewBadge from '../components/NewBadge';
import { normalizeSearchText } from '../utils/normalizeSearchText';

const BASE = {
  bg: '#F5F1E6',
  surface: '#FFFCF7',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  copper: '#B5622A',
  terracotta: '#A65D40',
  cocoa: '#4A2F27',
  line: 'rgba(181,98,42,0.14)',
  softLine: 'rgba(26,60,52,0.08)',
};

// Remplace l'ancien filtre à 3 valeurs (article.stage: young/pregnant/mature),
// bien trop grossier : une ado qui découvre son cycle, une utilisatrice de
// contraception et une personne suivie pour une maladie chronique tombaient
// toutes dans "Découverte", sans distinction. lifeSituations est le même
// vocabulaire, déjà présent sur chaque article, qui pilote par ailleurs
// l'onboarding et la personnalisation de l'accueil — donc déjà cohérent avec
// le reste de l'appli plutôt qu'une nouvelle taxonomie inventée pour ce seul
// filtre. 'prefer-not-say' est exclu : c'est une préférence de profil, pas
// une situation de contenu.
const LIFE_SITUATIONS: { fr: string; wo: string; value: LifeSituation | 'all' }[] = [
  { fr: 'Toutes', wo: 'Yépp', value: 'all' },
  ...LIFE_SITUATION_OPTIONS.filter((option) => option.value !== 'prefer-not-say'),
];

// Reflète le vrai statut de l'article (article.verified) au lieu d'un texte
// figé "Vérification en cours" affiché sur toutes les fiches sans exception,
// contredisant le bandeau et le badge "Vérifié" de la page article.
function getVerificationLabel(verified: boolean | undefined, wo: boolean): string {
  if (verified) {
    return wo ? 'Wóor na' : 'Vérifié';
  }
  return wo ? 'Ñu ngi ko seetlu' : 'Vérification en cours';
}

const CATEGORIES = [
  { fr: 'Tout', wo: 'Yépp', value: 'Tout' },
  { fr: 'Pour toi', wo: 'Ngir yaw', value: 'PourToi' },
  { fr: 'Contraception', wo: 'Contraception', value: 'Contraception' },
  { fr: 'Grossesse', wo: 'Gàtt', value: 'Grossesse' },
  { fr: 'Fertilité', wo: 'Fertilité', value: 'Fertilité' },
  { fr: 'IST & Prévention', wo: 'IST & Jiitu', value: 'IST & Prévention' },
  { fr: 'Maladies chroniques', wo: 'Feebar bu yàgg', value: 'Maladies chroniques' },
  { fr: 'Post-partum', wo: 'Ginnaaw doom', value: 'Post-partum' },
  { fr: 'Ménopause', wo: 'Ménopause', value: 'Ménopause' },
  { fr: 'Infertilité', wo: 'Ñàkk doom', value: 'Infertilité' },
  { fr: 'Douleurs gynécologiques', wo: 'Metit yu jigéen', value: 'Douleurs gynécologiques' },
  { fr: 'Pertes vaginales', wo: 'Setu jigéen', value: 'Pertes vaginales' },
  { fr: 'Sexualité & rapports', wo: 'Séy ak jëkkër', value: 'Sexualité & rapports' },
  { fr: 'Col & dépistage', wo: 'Bopp matrice ak saytu', value: 'Col & dépistage' },
  { fr: 'Vulve & santé intime', wo: 'Vulve ak setal yaram', value: 'Vulve & santé intime' },
  { fr: 'Urgences gynécologiques', wo: 'Aajo yu jigéen', value: 'Urgences gynécologiques' },
  { fr: 'Prévention & dépistage', wo: 'Fagaru ak saytu', value: 'Prévention & dépistage' },
  { fr: 'Bien-être & corps', wo: 'Jàmm ak yaram', value: 'Bien-être & corps' },
  { fr: 'Savoirs traditionnels', wo: 'Xam-xamu cosaan', value: 'Savoirs traditionnels' },
];

function ArticleRow({
  article,
  wo,
  isFavorite,
  onToggleFavorite,
  onNavigate,
  realReaders,
}: {
  article: Article;
  wo: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onNavigate: () => void;
  realReaders?: number;
}) {
  return (
    <Pressable onPress={onNavigate} style={styles.articleCard}>
      <View style={styles.articleTop}>
        <View style={styles.articleTopLeft}>
          <View style={styles.categoryRow}>
            <Text style={styles.articleCategory}>{wo ? article.categoryWo : article.category}</Text>
            {isNewContent(article.addedAt) ? <NewBadge wo={wo} /> : null}
          </View>
          <Text style={styles.articleMeta}>
            {article.readTime} • {getVerificationLabel(article.verified, wo)}
          </Text>
        </View>
        <Pressable
          onPress={onToggleFavorite}
          style={styles.savePill}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? (wo ? 'Dindi ci sama denc' : 'Retirer des favoris') : wo ? 'Denc article bi' : 'Sauvegarder l’article'}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? BASE.terracotta : `${BASE.cocoa}88`}
          />
        </Pressable>
      </View>

      <Text style={styles.articleTitle}>{wo ? article.titleWo : article.title}</Text>
      <Text style={styles.articleDesc}>{wo ? article.descriptionWo : article.description}</Text>

      <View style={styles.articleFooter}>
        <Text style={styles.articleFooterText}>
          {wo ? article.lifeStageWo : article.lifeStage}
        </Text>
        {realReaders !== undefined ? (
          <>
            <Text style={styles.articleFooterDivider}>•</Text>
            <Text style={styles.articleFooterText}>
              {realReaders.toLocaleString()} {wo ? 'jàngalekat' : 'lectrices'}
            </Text>
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function LibraryScreen() {
  const router = useRouter();
  const rawParams = useLocalSearchParams();
  const urlTag = typeof rawParams.tag === 'string' ? rawParams.tag : '';

  const { toggleFavorite, isFavorite, language, userProfile, personalization, discreteMode, lifeSituation, selectedAge } = useApp();
  const wo = language === 'wo';

  const [activeTab, setActiveTab] = React.useState('Tout');
  // Par défaut, la bibliothèque filtre déjà sur la situation de vie choisie
  // à l'onboarding plutôt que de tout afficher — cohérent avec l'Accès
  // rapide de l'accueil. 'prefer-not-say' n'a pas d'entrée dans le picker
  // (préférence de profil, pas situation de contenu) : on retombe sur 'all'.
  const [activeSituation, setActiveSituation] = React.useState<LifeSituation | 'all'>(
    lifeSituation && lifeSituation !== 'prefer-not-say' ? lifeSituation : 'all',
  );
  const [searchQuery, setSearchQuery] = React.useState(urlTag);
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = React.useState(false);
  const [situationPickerOpen, setSituationPickerOpen] = React.useState(false);
  const blurTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sur web, le blur de l'input se déclenche avant le clic sur une suggestion
  // (mousedown perd le focus avant que le press ne soit traité) : on retarde
  // la fermeture pour laisser le temps au tap d'être reçu.
  const handleSearchBlur = () => {
    blurTimer.current = setTimeout(() => setSearchFocused(false), 150);
  };
  const handleSuggestionPress = (articleId: number) => {
    if (blurTimer.current) {
      clearTimeout(blurTimer.current);
    }
    setSearchFocused(false);
    router.push(`/bibliotheque/${articleId}` as any);
  };
  React.useEffect(() => () => {
    if (blurTimer.current) {
      clearTimeout(blurTimer.current);
    }
  }, []);

  // Compteurs de lecture réels (agrégés côté Supabase) ; le chiffre est
  // masqué tant qu'aucune donnée réelle n'est disponible.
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
  const [tagFilter, setTagFilter] = React.useState(urlTag);

  // Expo Router reste sur la meme instance d'ecran quand seul le parametre
  // change (ex: on tape "Explorer les methodes" depuis l'accueil alors que
  // /bibliotheque est deja monte) : sans cet effet, le filtre garde son
  // ancienne valeur et les articles dedies ne s'affichent jamais.
  React.useEffect(() => {
    setTagFilter(urlTag);
    setSearchQuery(urlTag);
  }, [urlTag]);

  // Suggestions de saisie automatique : dès 2 lettres, propose les articles
  // dont le titre ou un tag correspond, pour sauter directement dessus sans
  // attendre que la liste complète se refiltre plus bas.
  const searchSuggestions = React.useMemo(() => {
    const q = normalizeSearchText(searchQuery.trim());
    if (q.length < 2 || q === normalizeSearchText(tagFilter)) {
      return [];
    }
    return ARTICLES.filter(
      (a) =>
        normalizeSearchText(a.title).includes(q) ||
        normalizeSearchText(a.titleWo).includes(q) ||
        a.tags.some((t) => normalizeSearchText(t).includes(q))
    ).slice(0, 5);
  }, [searchQuery, tagFilter]);

  const filteredArticles = React.useMemo(() => {
    return ARTICLES.filter((a) => {
      const matchesSituation =
        activeSituation === 'all' || a.lifeSituations.includes(activeSituation);

      if (activeTab === 'PourToi') {
        // "Pour toi" doit se baser sur les signaux de profil qu'on a
        // réellement pour tout le monde (étape de vie + âge, saisis à
        // l'onboarding), pas seulement sur des champs optionnels rarement
        // renseignés (pathologie, foi, contraception active) : avant, si
        // aucun de ces 3 champs n'était rempli, l'onglet ne montrait jamais
        // rien, même pour une utilisatrice avec étape de vie + âge connus.
        const matchesAge = ageRangeMatches(a.ageRange, selectedAge);
        const healthMatches =
          (userProfile.healthConditions ?? []).length > 0 &&
          (userProfile.healthConditions ?? []).some(
            (c) =>
              a.tags.some((t) => t.toLowerCase().includes(c.toLowerCase())) ||
              a.title.toLowerCase().includes(c.toLowerCase())
          );
        const faithMatches =
          !!userProfile.religiousFaith &&
          (a.tags.some(
            (t) => t.toLowerCase().includes('religion') || t.toLowerCase().includes('foi')
          ) ||
            a.category === 'Foi & Santé');
        const contraceptionMatches =
          userProfile.contraceptionActive && a.category === 'Contraception';
        // Un signal fort (pathologie/foi/contraception) fait remonter
        // l'article même hors de l'étape de vie sélectionnée ; sinon on
        // retombe sur étape de vie + âge, comme partout ailleurs.
        if (!(matchesSituation && matchesAge) && !healthMatches && !faithMatches && !contraceptionMatches) {
          return false;
        }
      } else {
        if (activeTab !== 'Tout' && a.category !== activeTab) return false;
        if (!matchesSituation) return false;
      }

      const normalizedTagFilter = normalizeSearchText(tagFilter);
      const normalizedSearch = normalizeSearchText(searchQuery);
      const matchesTag =
        !tagFilter ||
        a.tags.some((t) => normalizeSearchText(t).includes(normalizedTagFilter)) ||
        a.tagsWo.some((t) => normalizeSearchText(t).includes(normalizedTagFilter));
      const matchesSearch =
        searchQuery === '' ||
        normalizedSearch === normalizedTagFilter ||
        normalizeSearchText(a.title).includes(normalizedSearch) ||
        normalizeSearchText(a.description).includes(normalizedSearch) ||
        a.tags.some((t) => normalizeSearchText(t).includes(normalizedSearch));

      return tagFilter ? matchesTag : matchesSearch;
    });
  }, [activeSituation, activeTab, searchQuery, selectedAge, tagFilter, userProfile]);

  const featuredArticle = React.useMemo(
    () => pickFeaturedArticle(ARTICLES, lifeSituation, selectedAge),
    [lifeSituation, selectedAge]
  );
  // Sans !tagFilter/!searchQuery, la mise en avant "vedette" restait active
  // même en filtrant par tag ou en cherchant : elle affichait un article sans
  // rapport avec la recherche, ET listArticles excluait de la liste TOUS les
  // articles "featured" (pas seulement celui affiché en vedette) — un tag
  // dont les seuls articles correspondants sont "featured" (ex. "Ovulation")
  // se retrouvait donc sans aucun résultat visible malgré des correspondances réelles.
  const showFeatured =
    activeTab === 'Tout' && activeSituation === 'all' && !tagFilter && !searchQuery && !!featuredArticle;
  const listArticles = filteredArticles.filter((a) => !(showFeatured && a.featured));

  const introCopy = wo
    ? 'Jàngale yu dal, yu leer, te mën a topp sa xaalis ak sa sutura.'
    : "Des lectures calmes, claires et adaptées à ton contexte, avec des définitions quand un terme demande plus d'explication.";

  const toneCopy =
    personalization.socialNorms === 'conservative' || personalization.privacyLevel === 'very-high'
      ? wo
        ? 'Wax yu gëna sutura'
        : 'Ton plus discret'
      : personalization.needsSupport
        ? wo
          ? 'Wax yu gëna andale'
          : 'Ton plus rassurant'
        : wo
          ? 'Wax yu leer'
          : 'Ton clair';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>{wo ? 'Dellu' : 'Retour'}</Text>
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{wo ? 'Jàngale yi' : 'Bibliothèque'}</Text>
            <Text style={styles.headerSub}>{introCopy}</Text>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryEyebrow}>{wo ? 'Bibliothèque bu sutura' : 'Bibliothèque sensible'}</Text>
          <Text style={styles.summaryTitle}>
            {ARTICLES.length} {wo ? 'jàngale yu am' : 'lectures disponibles'}
          </Text>
          <Text style={styles.summaryText}>
            {wo ? 'Melokaanu wax ji:' : 'Ajustement du ton :'} {toneCopy}
          </Text>
        </View>

        <View style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>
            {wo ? 'Leeral bu am solo' : 'Statut : vérification en cours'}
          </Text>
          <Text style={styles.disclaimerText}>
            {wo
              ? 'Jàngale yii ñu ngi leen di yokk te seetaat. Dinañu leen jox validation ak médecins ak professionnels de santé ci kanam.'
              : 'Les contenus de cette bibliothèque sont encore en cours de vérification. Ils seront progressivement relus et validés par des professionnels de santé.'}
          </Text>
        </View>

        {!!tagFilter && (
          <View style={styles.tagBanner}>
            <Text style={styles.tagBannerText}>
              {wo ? 'Filtré ci' : 'Filtré par'} : &quot;{tagFilter}&quot;
            </Text>
            <Pressable
              onPress={() => {
                setTagFilter('');
                setSearchQuery('');
              }}
              style={styles.clearInlineButton}
            >
              <Text style={styles.clearInlineButtonText}>{wo ? 'Far' : 'Effacer'}</Text>
            </Pressable>
          </View>
        )}

        <View style={[styles.searchBox, searchFocused && styles.searchBoxFocused]}>
          <Ionicons name="search" size={16} color="rgba(74,47,39,0.5)" />
          <TextInput
            placeholder={wo ? 'Seetlu ci sujet...' : 'Rechercher un sujet...'}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              if (tagFilter && text !== tagFilter) setTagFilter('');
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={handleSearchBlur}
            style={[styles.searchInput, Platform.OS === 'web' && ({ outlineStyle: 'none' } as never)]}
            placeholderTextColor="rgba(74,47,39,0.45)"
          />
        </View>

        {searchFocused && searchSuggestions.length > 0 ? (
          <View style={styles.suggestionsBox}>
            {searchSuggestions.map((article) => (
              <Pressable
                key={article.id}
                style={styles.suggestionRow}
                onPress={() => handleSuggestionPress(article.id)}
              >
                <Ionicons name="document-text-outline" size={15} color={BASE.copper} />
                <Text style={styles.suggestionText} numberOfLines={1}>
                  {wo ? article.titleWo : article.title}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <Text style={styles.filterLabel}>{wo ? 'Etapp ci dund' : 'Étape de vie'}</Text>
        <Pressable style={styles.categoryPicker} onPress={() => setSituationPickerOpen(true)}>
          <Text style={styles.categoryPickerText}>
            {getDiscreetTitle(wo ? (LIFE_SITUATIONS.find((s) => s.value === activeSituation)?.wo ?? activeSituation) : (LIFE_SITUATIONS.find((s) => s.value === activeSituation)?.fr ?? activeSituation), discreteMode)}
          </Text>
          <Ionicons name="chevron-down" size={18} color={BASE.cocoa} />
        </Pressable>

        <Modal
          visible={situationPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setSituationPickerOpen(false)}
        >
          <Pressable style={styles.categoryModalOverlay} onPress={() => setSituationPickerOpen(false)}>
            <View style={styles.categoryModalCard}>
              <Text style={styles.categoryModalTitle}>{wo ? 'Tànn etapp ci dund' : 'Choisir une étape de vie'}</Text>
              <ScrollView style={styles.categoryModalList}>
                {LIFE_SITUATIONS.map((sit) => {
                  const selected = activeSituation === sit.value;
                  return (
                    <Pressable
                      key={sit.value}
                      style={[styles.categoryOption, selected && styles.categoryOptionActive]}
                      onPress={() => {
                        setActiveSituation(sit.value);
                        setSituationPickerOpen(false);
                      }}
                    >
                      <Text style={[styles.categoryOptionText, selected && styles.categoryOptionTextActive]}>
                        {getDiscreetTitle(wo ? sit.wo : sit.fr, discreteMode)}
                      </Text>
                      {selected ? <Ionicons name="checkmark" size={18} color={BASE.copper} /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </Pressable>
        </Modal>

        <Text style={styles.filterLabel}>{wo ? 'Xeetu bi' : 'Catégorie'}</Text>
        <Pressable style={styles.categoryPicker} onPress={() => setCategoryPickerOpen(true)}>
          <Text style={styles.categoryPickerText}>
            {getDiscreetTitle(wo ? (CATEGORIES.find((c) => c.value === activeTab)?.wo ?? activeTab) : (CATEGORIES.find((c) => c.value === activeTab)?.fr ?? activeTab), discreteMode)}
          </Text>
          <Ionicons name="chevron-down" size={18} color={BASE.cocoa} />
        </Pressable>

        <Modal
          visible={categoryPickerOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setCategoryPickerOpen(false)}
        >
          <Pressable style={styles.categoryModalOverlay} onPress={() => setCategoryPickerOpen(false)}>
            <View style={styles.categoryModalCard}>
              <Text style={styles.categoryModalTitle}>{wo ? 'Tànn catégorie' : 'Choisir une catégorie'}</Text>
              <ScrollView style={styles.categoryModalList}>
                {CATEGORIES.map((cat) => {
                  const selected = activeTab === cat.value;
                  return (
                    <Pressable
                      key={cat.value}
                      style={[styles.categoryOption, selected && styles.categoryOptionActive]}
                      onPress={() => {
                        setActiveTab(cat.value);
                        setCategoryPickerOpen(false);
                      }}
                    >
                      <Text style={[styles.categoryOptionText, selected && styles.categoryOptionTextActive]}>
                        {getDiscreetTitle(wo ? cat.wo : cat.fr, discreteMode)}
                      </Text>
                      {selected ? <Ionicons name="checkmark" size={18} color={BASE.copper} /> : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </Pressable>
        </Modal>

        {showFeatured && featuredArticle && (
          <Pressable
            onPress={() => router.push(`/bibliotheque/${featuredArticle.id}` as any)}
            style={styles.featuredCard}
          >
            <View style={styles.categoryRow}>
              <Text style={styles.featuredEyebrow}>{wo ? 'Ngir jàng tey' : 'A lire en ce moment'}</Text>
              {isNewContent(featuredArticle.addedAt) ? <NewBadge wo={wo} /> : null}
            </View>
            <Text style={styles.featuredTitle}>
              {wo ? featuredArticle.titleWo : featuredArticle.title}
            </Text>
            <Text style={styles.featuredDesc}>
              {wo ? featuredArticle.descriptionWo : featuredArticle.description}
            </Text>
            <View style={styles.featuredMetaRow}>
              <Text style={styles.featuredMetaText}>{getVerificationLabel(featuredArticle.verified, wo)}</Text>
              <Text style={styles.featuredMetaDivider}>•</Text>
              <Text style={styles.featuredMetaText}>{featuredArticle.readTime}</Text>
            </View>
          </Pressable>
        )}

        <View style={styles.listContainer}>
          {listArticles.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>
                {wo ? 'Amul jàngale fii' : 'Aucun article trouvé'}
              </Text>
              <Text style={styles.emptyHint}>
                {wo ? 'Jéemal beneen baat walla soppi filtre yi.' : 'Essaie un autre mot-clé ou un filtre plus large.'}
              </Text>
            </View>
          ) : (
            listArticles.map((article) => (
              <ArticleRow
                key={article.id}
                article={article}
                wo={wo}
                isFavorite={isFavorite(article.id)}
                onToggleFavorite={() => toggleFavorite(article.id)}
                onNavigate={() => router.push(`/bibliotheque/${article.id}` as any)}
                realReaders={readCounts?.[article.id]}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  safe: { flex: 1, backgroundColor: BASE.bg },
  content: { padding: 20, paddingBottom: 110 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  backBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BASE.softLine,
    backgroundColor: BASE.surface,
  },
  backBtnText: {
    color: BASE.deepGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 30, fontWeight: '700', color: BASE.deepGreen, marginBottom: 6, fontFamily: Fonts.serif },
  headerSub: { fontSize: 14, lineHeight: 22, color: 'rgba(74,47,39,0.72)' },
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: BASE.surface,
    padding: 18,
    marginBottom: 16,
  },
  summaryEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: BASE.copper,
    marginBottom: 6,
  },
  summaryTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 6,
  },
  summaryText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.72)',
  },
  disclaimerCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.18)',
    backgroundColor: '#FFF8F1',
    padding: 16,
    marginBottom: 14,
  },
  disclaimerTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
    color: BASE.deepGreen,
    marginBottom: 6,
  },
  disclaimerText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.82)',
  },
  tagBanner: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: 'rgba(181,98,42,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  tagBannerText: {
    flex: 1,
    color: BASE.copper,
    fontSize: 13,
    fontWeight: '600',
  },
  clearInlineButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BASE.line,
  },
  clearInlineButtonText: {
    color: BASE.copper,
    fontSize: 12,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: BASE.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BASE.softLine,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  searchBoxFocused: {
    borderColor: BASE.terracotta,
    borderWidth: 1.5,
  },
  searchInput: { flex: 1, color: BASE.cocoa, fontSize: 14, padding: 0 },
  suggestionsBox: {
    backgroundColor: BASE.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BASE.softLine,
    marginBottom: 18,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: BASE.softLine,
  },
  suggestionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: BASE.cocoa,
  },
  categoryPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: BASE.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BASE.softLine,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginBottom: 18,
  },
  categoryPickerText: {
    fontSize: 14,
    fontWeight: '700',
    color: BASE.deepGreen,
  },
  categoryModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(26,60,52,0.4)',
    justifyContent: 'flex-end',
  },
  categoryModalCard: {
    backgroundColor: BASE.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 28,
    maxHeight: '75%',
  },
  categoryModalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 12,
  },
  categoryModalList: {
    marginBottom: 4,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: BASE.softLine,
  },
  categoryOptionActive: {
    backgroundColor: 'rgba(181,98,42,0.06)',
  },
  categoryOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: BASE.cocoa,
  },
  categoryOptionTextActive: {
    color: BASE.copper,
    fontWeight: '700',
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: 'rgba(74,47,39,0.72)',
    marginBottom: 8,
  },
  featuredCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: BASE.line,
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 18,
  },
  featuredEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: BASE.terracotta,
    marginBottom: 8,
  },
  featuredTitle: {
    fontSize: 28,
    lineHeight: 35,
    fontWeight: '700',
    fontFamily: Fonts.serif,
    color: BASE.deepGreen,
    marginBottom: 10,
  },
  featuredDesc: {
    fontSize: 15,
    lineHeight: 25,
    color: BASE.cocoa,
    marginBottom: 12,
  },
  featuredMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featuredMetaText: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  featuredMetaDivider: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  listContainer: { gap: 12 },
  articleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: BASE.softLine,
    padding: 18,
  },
  articleTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  articleTopLeft: {
    flex: 1,
  },
  articleCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: BASE.terracotta,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 5,
  },
  articleMeta: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  savePill: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BASE.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BASE.surface,
  },
  articleTitle: {
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 10,
  },
  articleDesc: {
    fontSize: 15,
    lineHeight: 24,
    color: BASE.cocoa,
    marginBottom: 14,
  },
  articleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  articleFooterText: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  articleFooterDivider: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  emptyState: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: BASE.softLine,
    backgroundColor: '#FFFFFF',
    paddingVertical: 28,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 6,
  },
  emptyHint: {
    fontSize: 13,
    color: 'rgba(74,47,39,0.72)',
    textAlign: 'center',
    lineHeight: 20,
  },
});
