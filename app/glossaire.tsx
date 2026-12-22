import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import NewBadge from '../components/NewBadge';
import { useApp } from '../context/appcontext';
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  SORTED_TERMS,
  type GlossaryEntry,
} from '../data/glossary';
import { submitGlossarySuggestion } from '../utils/glossarySuggestions';
import { consumePendingGlossaryTerm } from '../utils/pendingGlossaryTerm';
import { isNewContent } from '../utils/newContent';
import { earnSeeds } from '../utils/seedsEvents';
import ScreenHeader from '../components/ScreenHeader';
import { SW, SwSectionTitle } from '../components/ui/SamaWer';
import { useRememberScroll } from '../hooks/useRememberScroll';

const COLORS = {
  bg: '#F5F1E6',
  surface: '#FFFCF7',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  copper: '#B5622A',
  terracotta: '#A65D40',
  cocoa: '#4A2F27',
  border: 'rgba(181,98,42,0.14)',
  softBorder: 'rgba(26,60,52,0.08)',
};

type ThemeKey = keyof typeof GLOSSARY_CATEGORIES | 'all';

type GlossaryItem = {
  term: string;
  entry: GlossaryEntry;
};

type RankedGlossaryItem = GlossaryItem & {
  score: number;
};

function capitalizeGlossaryTerm(term: string) {
  if (!term) {
    return term;
  }

  return term.charAt(0).toUpperCase() + term.slice(1);
}

function normalizeSearchValue(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function getFirstLetter(term: string) {
  return normalizeSearchValue(term).charAt(0).toUpperCase();
}

function getSearchScore(item: GlossaryItem, query: string) {
  if (!query) {
    return 0;
  }

  const normalizedTerm = normalizeSearchValue(item.term);
  const normalizedDefinitionFr = normalizeSearchValue(item.entry.fr);
  const normalizedDefinitionWo = normalizeSearchValue(item.entry.wo);
  const normalizedCategoryFr = normalizeSearchValue(GLOSSARY_CATEGORIES[item.entry.category].fr);
  const normalizedCategoryWo = normalizeSearchValue(GLOSSARY_CATEGORIES[item.entry.category].wo);
  const queryTokens = query.split(' ').filter(Boolean);

  let score = 0;

  if (normalizedTerm === query) {
    score += 120;
  } else if (normalizedTerm.startsWith(query)) {
    score += 90;
  } else if (normalizedTerm.includes(query)) {
    score += 70;
  }

  for (const token of queryTokens) {
    if (normalizedTerm === token) {
      score += 48;
      continue;
    }

    if (normalizedTerm.startsWith(token)) {
      score += 28;
      continue;
    }

    if (normalizedTerm.includes(token)) {
      score += 18;
      continue;
    }

    if (normalizedDefinitionFr.includes(token) || normalizedDefinitionWo.includes(token)) {
      score += 8;
      continue;
    }

    if (normalizedCategoryFr.includes(token) || normalizedCategoryWo.includes(token)) {
      score += 5;
    }
  }

  return score;
}

function GlossaryCard({
  term,
  entry,
  wo,
  isExpanded,
  onPress,
}: {
  term: string;
  entry: GlossaryEntry;
  wo: boolean;
  isExpanded: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={[styles.cardTop, isExpanded && styles.cardTopExpanded]}>
        <Text style={styles.cardTerm}>{capitalizeGlossaryTerm(term)}</Text>
        {isNewContent(entry.addedAt) ? <NewBadge wo={wo} /> : null}
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1} ellipsizeMode="tail">
            {wo ? GLOSSARY_CATEGORIES[entry.category].wo : GLOSSARY_CATEGORIES[entry.category].fr}
          </Text>
        </View>
        <Feather name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color={`${COLORS.cocoa}88`} />
      </View>
      {isExpanded ? <Text style={styles.cardDefinition}>{wo ? entry.wo : entry.fr}</Text> : null}
    </Pressable>
  );
}

function SuggestTermCard({
  wo,
  language,
  initialTerm,
}: {
  wo: boolean;
  language: 'fr' | 'wo';
  initialTerm?: string;
}) {
  const [term, setTerm] = React.useState(initialTerm ?? '');
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'sent'>('idle');

  React.useEffect(() => {
    if (initialTerm !== undefined) {
      setTerm(initialTerm);
      setStatus('idle');
    }
  }, [initialTerm]);

  const handleSubmit = async () => {
    const trimmed = term.trim();
    if (trimmed.length < 2 || status === 'sending') {
      return;
    }

    setStatus('sending');
    const result = await submitGlossarySuggestion({ term: trimmed, language });
    if (result.ok) {
      setStatus('sent');
      setTerm('');
    } else {
      setStatus('idle');
    }
  };

  if (status === 'sent') {
    return (
      <View style={styles.suggestCard}>
        <Text style={styles.suggestTitle}>{wo ? 'Jërëjëf !' : 'Merci !'}</Text>
        <Text style={styles.suggestText}>
          {wo
            ? 'Jot nañu sa sumb. Dinañu ko jàngaat, door koo yokk ci glossaire bi.'
            : 'Ta proposition a bien été enregistrée. Elle sera relue puis ajoutée au glossaire.'}
        </Text>
        <Pressable onPress={() => setStatus('idle')} style={styles.suggestButton}>
          <Text style={styles.suggestButtonText}>
            {wo ? 'Digal beneen baat' : 'Proposer un autre terme'}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.suggestCard}>
      <Text style={styles.suggestTitle}>
        {wo ? 'Gisuloo ab baat ? Digal nu ko !' : 'Tu ne trouves pas un terme ? Propose-le !'}
      </Text>
      <Text style={styles.suggestText}>
        {wo
          ? 'Bindal baat bi nga ñàkk : dinañu ko jàngaat, door koo yokk ci glossaire bi ngir ñépp.'
          : 'Écris le mot qui te manque : il sera relu puis ajouté au glossaire pour toutes.'}
      </Text>
      <View style={styles.suggestRow}>
        <TextInput
          style={styles.suggestInput}
          value={term}
          onChangeText={setTerm}
          onSubmitEditing={handleSubmit}
          returnKeyType="send"
          maxLength={80}
          placeholder={wo ? 'Baat bi ñàkk...' : 'Le terme manquant...'}
          placeholderTextColor="rgba(74,47,39,0.45)"
        />
        <Pressable
          onPress={handleSubmit}
          disabled={term.trim().length < 2 || status === 'sending'}
          style={[
            styles.suggestButton,
            (term.trim().length < 2 || status === 'sending') && styles.suggestButtonDisabled,
          ]}
        >
          <Text style={styles.suggestButtonText}>
            {status === 'sending' ? (wo ? 'Mu ngi dem...' : 'Envoi...') : wo ? 'Yónne' : 'Proposer'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function GlossaireScreen() {
  // Terme pré-rempli quand on arrive depuis la recherche de l'accueil.
  // Passé en mémoire (utils/pendingGlossaryTerm) plutôt que par un query
  // param, pour ne pas laisser une recherche santé dans l'historique du
  // navigateur ; on garde `?terme=` en repli pour d'éventuels autres liens.
  const rawParams = useLocalSearchParams<{ terme?: string }>();
  const { language, trackGlossaryView } = useApp();
  const wo = language === 'wo';
  const [query, setQuery] = React.useState(
    () => consumePendingGlossaryTerm() ?? (typeof rawParams.terme === 'string' ? rawParams.terme : '')
  );
  const [activeTheme, setActiveTheme] = React.useState<ThemeKey>('all');
  const [expandedTerm, setExpandedTerm] = React.useState<string | null>(null);
  const [activeLetter, setActiveLetter] = React.useState<string | null>(null);
  const scrollViewRef = React.useRef<ScrollView>(null);
  const scrollProps = useRememberScroll({ ref: scrollViewRef });
  const letterOffsets = React.useRef<Record<string, number>>({});

  const themeOptions = React.useMemo(
    () => [
      {
        key: 'all' as const,
        label: wo ? 'Lépp' : 'Tous',
      },
      ...Object.entries(GLOSSARY_CATEGORIES).map(([key, label]) => ({
        key: key as keyof typeof GLOSSARY_CATEGORIES,
        label: wo ? label.wo : label.fr,
      })),
    ],
    [wo]
  );

  const glossaryItems = React.useMemo<RankedGlossaryItem[]>(() => {
    const normalizedQuery = normalizeSearchValue(query);
    const items = SORTED_TERMS.map((term) => ({
      term,
      entry: GLOSSARY[term],
    }))
      .filter(({ entry }) => activeTheme === 'all' || entry.category === activeTheme)
      .map((item) => ({
        ...item,
        score: normalizedQuery ? getSearchScore(item, normalizedQuery) : 0,
      }))
      .filter((item) => !normalizedQuery || item.score > 0);

    return [...items].sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.term.localeCompare(b.term, wo ? 'wo' : 'fr');
    });
  }, [activeTheme, query, wo]);

  const suggestedTerms = React.useMemo(
    () => (query ? glossaryItems.slice(0, 5) : []),
    [glossaryItems, query]
  );

  const isBrowsing = !query;

  const letterSections = React.useMemo(() => {
    if (!isBrowsing) {
      return [];
    }

    const sections: { letter: string; items: RankedGlossaryItem[] }[] = [];
    for (const item of glossaryItems) {
      const letter = getFirstLetter(item.term);
      const lastSection = sections[sections.length - 1];
      if (lastSection && lastSection.letter === letter) {
        lastSection.items.push(item);
      } else {
        sections.push({ letter, items: [item] });
      }
    }
    return sections;
  }, [glossaryItems, isBrowsing]);

  const availableLetters = React.useMemo(
    () => new Set(letterSections.map((section) => section.letter)),
    [letterSections]
  );

  const scrollToLetter = (letter: string) => {
    const y = letterOffsets.current[letter];
    if (y === undefined || !scrollViewRef.current) {
      return;
    }
    setActiveLetter(letter);
    scrollViewRef.current.scrollTo({ y: Math.max(0, y - 12), animated: true });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        {...scrollProps}
        ref={scrollViewRef}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={32}
        onScroll={(event) => {
          if (!isBrowsing) {
            return;
          }
          const y = event.nativeEvent.contentOffset.y;
          let current: string | null = null;
          for (const section of letterSections) {
            const offset = letterOffsets.current[section.letter];
            if (offset !== undefined && offset - 60 <= y) {
              current = section.letter;
            }
          }
          setActiveLetter(current);
        }}
      >
        <ScreenHeader title={wo ? 'Glossaire (baat yi)' : 'Glossaire'} subtitle={wo ? 'Baat yu am solo, ñu leeral leen' : 'Les mots utiles, expliqués'} />
        <Text style={styles.subtitle}>
          {wo
            ? 'Baat yu am solo, ñu leeral leen ci làkk wu gën a yomb te gën a dal.'
            : 'Les mots utiles, expliqués dans un langage plus simple et plus apaisé.'}
        </Text>

        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>{wo ? 'Ngir jàng' : 'Repères de lecture'}</Text>
          <Text style={styles.heroTitle}>
            {wo
              ? 'Xam baat yi ngir gën a xam sa yaram'
              : 'Comprendre les termes pour mieux comprendre ton corps'}
          </Text>
          <Text style={styles.heroDescription}>
            {wo
              ? 'Wut ab baat, tànn ab mbir, te gis tekki bu leer, bu yomb te dëppoo ak sa dund.'
              : 'Cherche un mot, filtre par thème, puis retrouve une définition claire, sobre et adaptée à ton contexte.'}
          </Text>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder={
              wo ? 'Wut ab baat walla ab tekki...' : 'Rechercher un terme ou une définition...'
            }
            placeholderTextColor="rgba(74,47,39,0.45)"
          />
        </View>

        {suggestedTerms.length > 0 ? (
          <View style={styles.suggestionsBlock}>
            <Text style={styles.sectionLabel}>
              {wo ? 'Baat yu ci jege' : 'Suggestions proches'}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.suggestionsRow}
            >
              {suggestedTerms.map(({ term }) => (
                <Pressable
                  key={term}
                  onPress={() => {
                    setQuery(capitalizeGlossaryTerm(term));
                    trackGlossaryView(term);
                  }}
                  style={styles.suggestionChip}
                >
                  <Text style={styles.suggestionChipText}>{capitalizeGlossaryTerm(term)}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.themesRow}
        >
          {themeOptions.map((theme) => {
            const active = theme.key === activeTheme;
            return (
              <Pressable
                key={theme.key}
                onPress={() => setActiveTheme(theme.key)}
                style={[styles.themeChip, active && styles.themeChipActive]}
              >
                <Text style={[styles.themeChipText, active && styles.themeChipTextActive]}>
                  {theme.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <SwSectionTitle style={styles.countTitle}>
          {wo ? `${glossaryItems.length} baat` : `${glossaryItems.length} termes`}
        </SwSectionTitle>

        <View style={styles.list}>
          {glossaryItems.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {wo ? 'Gisunu benn baat' : 'Aucun terme trouvé'}
              </Text>
              <Text style={styles.emptyText}>
                {wo
                  ? 'Jéemaat ak beneen baat walla nga yaatal mbir mi nga tànn.'
                  : 'Essaie un autre mot-clé ou élargis le thème choisi.'}
              </Text>
            </View>
          ) : isBrowsing ? (
            letterSections.map((section) => (
              <View key={section.letter}>
                <View
                  style={styles.letterHeaderRow}
                  onLayout={(event) => {
                    letterOffsets.current[section.letter] = event.nativeEvent.layout.y;
                  }}
                >
                  <View style={styles.letterBadge}>
                    <Text style={styles.letterBadgeText}>{section.letter}</Text>
                  </View>
                </View>
                {section.items.map(({ term, entry }) => (
                  <GlossaryCard
                    key={term}
                    term={term}
                    entry={entry}
                    wo={wo}
                    isExpanded={expandedTerm === term}
                    onPress={() => {
                      trackGlossaryView(term);
                      if (expandedTerm !== term) earnSeeds('glossary_term', term);
                      setExpandedTerm(expandedTerm === term ? null : term);
                    }}
                  />
                ))}
              </View>
            ))
          ) : (
            glossaryItems.map(({ term, entry }) => (
              <GlossaryCard
                key={term}
                term={term}
                entry={entry}
                wo={wo}
                isExpanded={expandedTerm === term}
                onPress={() => {
                  trackGlossaryView(term);
                  if (expandedTerm !== term) earnSeeds('glossary_term', term);
                      setExpandedTerm(expandedTerm === term ? null : term);
                }}
              />
            ))
          )}

          <SuggestTermCard
            wo={wo}
            language={language}
            initialTerm={glossaryItems.length === 0 ? query.trim() : undefined}
          />
        </View>
      </ScrollView>

      {isBrowsing ? (
        <View style={styles.alphabetIndex} pointerEvents="box-none">
          {ALPHABET.map((letter) => {
            const available = availableLetters.has(letter);
            const isActive = activeLetter === letter;
            return (
              <Pressable
                key={letter}
                disabled={!available}
                onPress={() => scrollToLetter(letter)}
                hitSlop={2}
                style={styles.alphabetIndexItem}
              >
                <Text
                  style={[
                    styles.alphabetIndexText,
                    !available && styles.alphabetIndexTextDisabled,
                    isActive && styles.alphabetIndexTextActive,
                  ]}
                >
                  {letter}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 110 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 18 },
  headerText: { flex: 1 },
  backBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.softBorder,
  },
  backBtnText: { color: COLORS.deepGreen, fontSize: 13, fontWeight: '700' },
  title: { fontSize: 26, fontWeight: '700', color: COLORS.deepGreen, marginBottom: 6 },
  subtitle: { fontSize: 16, lineHeight: 24, color: SW.intro, marginTop: 14, marginBottom: 16 },
  heroCard: { borderRadius: 28, borderWidth: 1, borderColor: SW.heroBorder, backgroundColor: SW.heroBg, padding: 22, marginBottom: 16 },
  heroEyebrow: { fontSize: 15, color: SW.heroText, marginBottom: 8 },
  heroTitle: { fontSize: 21, lineHeight: 25, fontWeight: '800', color: SW.heroTitle, marginBottom: 10 },
  heroDescription: { fontSize: 15, lineHeight: 22, color: SW.heroText },
  searchBox: { backgroundColor: COLORS.white, borderRadius: 22, paddingHorizontal: 16, minHeight: 52, justifyContent: 'center', marginBottom: 16 },
  searchInput: { color: COLORS.cocoa, fontSize: 16, padding: 0 },
  suggestionsBlock: { marginBottom: 14 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: 'rgba(74,47,39,0.72)',
    marginBottom: 8,
  },
  suggestionsRow: { gap: 8, paddingBottom: 4 },
  suggestionChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16, backgroundColor: SW.chipBg },
  suggestionChipText: { fontSize: 14, color: SW.cocoa, fontWeight: '600' },
  themesRow: { gap: 8, paddingBottom: 6, marginBottom: 16 },
  themeChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 16, backgroundColor: SW.chipBg },
  themeChipActive: { backgroundColor: SW.green },
  themeChipText: { fontSize: 14, color: SW.cocoa, fontWeight: '600' },
  themeChipTextActive: { color: COLORS.white, fontWeight: '700' },
  list: { gap: 10, paddingRight: 22 },
  countTitle: { marginBottom: 12 },
  letterHeaderRow: {
    marginTop: 8,
    marginBottom: 4,
  },
  letterBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(181,98,42,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.copper,
  },
  alphabetIndex: {
    position: 'absolute',
    right: 2,
    top: '18%',
    bottom: '10%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alphabetIndexItem: {
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  alphabetIndexText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.copper,
  },
  alphabetIndexTextDisabled: {
    color: 'rgba(74,47,39,0.72)',
  },
  alphabetIndexTextActive: {
    color: COLORS.deepGreen,
    fontSize: 12,
  },
  card: { backgroundColor: COLORS.white, borderRadius: 24, padding: 18 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTopExpanded: {
    marginBottom: 10,
  },
  cardTerm: { flex: 1, fontSize: 16, lineHeight: 20, fontWeight: '700', color: SW.title },
  badge: { flexShrink: 1, maxWidth: '60%', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, backgroundColor: SW.iconWarmBg },
  badgeText: { fontSize: 12, color: SW.copper, fontWeight: '700' },
  cardDefinition: { fontSize: 15, lineHeight: 23, color: SW.cocoa },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.softBorder,
    paddingVertical: 28,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.deepGreen, marginBottom: 6 },
  emptyText: {
    fontSize: 13,
    color: 'rgba(74,47,39,0.72)',
    textAlign: 'center',
    lineHeight: 20,
  },
  suggestCard: {
    marginTop: 6,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(181,98,42,0.06)',
    padding: 18,
  },
  suggestTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.deepGreen,
    marginBottom: 6,
  },
  suggestText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.72)',
    marginBottom: 12,
  },
  suggestRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  suggestInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.softBorder,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.cocoa,
    fontSize: 14,
  },
  suggestButton: {
    borderRadius: 14,
    backgroundColor: COLORS.deepGreen,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  suggestButtonDisabled: {
    opacity: 0.45,
  },
  suggestButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
