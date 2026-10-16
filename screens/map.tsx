/**
 * Map page — Figma → React Native conversion
 * Uses expo-location for geolocation, expo-router for navigation.
 */
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';
import NoticeCard from '../components/NoticeCard';
import { useApp } from '../context/appcontext';
import { notify } from '../utils/confirm';
import { normalizeSearchText } from '../utils/normalizeSearchText';
import { trackEvent } from '../lib/datalab';
import {
  HEALTH_CENTERS,
  type HealthCenter,
  buildNavigationUrl,
  distanceKm,
} from '../data/healthcenters';
import {
  getSensitiveMapPresets,
  getSensitiveMapSummary,
  scoreHealthCenterForSensitiveOrientation,
  type SensitiveMapPreset,
} from '../utils/sensitiveOrientation';
import ScreenHeader from '../components/ScreenHeader';
import { SW } from '../components/ui/SamaWer';

const BASE = {
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  beige: '#F5F1E6',
};

const TYPE_LABELS: Record<string, { fr: string; wo: string; color: string; bg: string }> = {
  public:   { fr: 'Public',   wo: 'Dëkk bu réy',  color: BASE.deepGreen, bg: `${BASE.deepGreen}12` },
  prive:    { fr: 'Privé',    wo: 'Xel bu bëgg',  color: BASE.copper,    bg: `${BASE.copper}12` },
  ong:      { fr: 'ONG',      wo: 'ONG',           color: BASE.gold,      bg: `${BASE.gold}18` },
  hopital:  { fr: 'Hôpital',  wo: 'Dëkk bu xam',  color: BASE.terracotta,bg: `${BASE.terracotta}12` },
  poste:    { fr: 'Poste',    wo: 'Poste de santé',color: BASE.cocoa,     bg: `${BASE.cocoa}10` },
  pharmacie:{ fr: 'Pharmacie',wo: 'Farmasi',       color: BASE.copper,    bg: `${BASE.copper}14` },
  laboratoire:{ fr: 'Laboratoire', wo: 'Laboratoire seetu', color: BASE.deepGreen, bg: `${BASE.deepGreen}12` },
};

// Repère de coût prudent par type de structure : aucune donnée de prix
// fiable par centre, donc pas de tarif inventé.
const COST_HINT: Record<string, { fr: string; wo: string }> = {
  public: {
    fr: 'Tarifs publics réglementés · planning familial souvent gratuit ou à prix réduit',
    wo: 'Tarifs publics réglementés · planning familial dafa faral gratuit walla ci prix wu wàññiku',
  },
  poste: {
    fr: 'Tarifs publics réglementés · planning familial souvent gratuit ou à prix réduit',
    wo: 'Tarifs publics réglementés · planning familial dafa faral gratuit walla ci prix wu wàññiku',
  },
  hopital: {
    fr: 'Tarifs publics réglementés · consultation généralement payante',
    wo: 'Tarifs publics réglementés · consultation dafa faral payant',
  },
  ong: {
    fr: 'Souvent gratuit ou à coût réduit selon les programmes en cours',
    wo: 'Dafa faral gratuit walla ci prix wu wàññiku ci lu dëppóo ak programmes yi',
  },
  prive: {
    fr: 'Structure privée · consultation payante, tarifs variables',
    wo: 'Structure privée · consultation payante, tarifs yu wuute',
  },
  pharmacie: {
    fr: 'Achat au prix affiché en pharmacie',
    wo: 'Jënd ci prix bu ñu won ci pharmacie',
  },
  laboratoire: {
    fr: 'Analyses payantes, tarifs variables selon l\'examen',
    wo: 'Analyses payantes, tarifs yu wuute ci lu dëppóo ak examen bi',
  },
};

const CENTER_TAGS = [
  'Contraception', 'IST', 'Gynécologie',
  'Urgences', 'Dépistage', 'Planning familial', 'Conseils', 'Consultations', 'Cancer', 'Maternité',
  'Pharmacie', 'PMA',
];

function typeIcon(type: string) {
  switch (type) {
    case 'hopital':   return <MaterialCommunityIcons name="hospital-building" size={16} color={BASE.terracotta} />;
    case 'ong':       return <MaterialCommunityIcons name="shield-check-outline" size={16} color={BASE.gold} />;
    case 'pharmacie': return <MaterialCommunityIcons name="pill" size={16} color={BASE.copper} />;
    case 'laboratoire': return <MaterialCommunityIcons name="test-tube" size={16} color={BASE.deepGreen} />;
    default:          return <MaterialCommunityIcons name="stethoscope" size={16} color={BASE.deepGreen} />;
  }
}

async function openPhoneDialer(phone: string, wo: boolean) {
  const telUrl = `tel:${phone.replace(/\s/g, '')}`;
  const supported = await Linking.canOpenURL(telUrl);

  if (!supported) {
    notify(
      'SaxalWér',
      wo ? 'Manul ubbi woote bi ci appareil bii.' : "Impossible de lancer l'appel sur cet appareil."
    );
    return;
  }

  await Linking.openURL(telUrl);
}

async function openNavigationRoute(url: string, wo: boolean, isOffline: boolean) {
  if (isOffline) {
    notify(
      'SaxalWér',
      wo
        ? 'Connexion internet la soxla ngir ubbi itineraire bi.'
        : "Une connexion internet est nécessaire pour ouvrir l'itinéraire."
    );
    return;
  }

  const supported = await Linking.canOpenURL(url);
  if (!supported) {
    notify(
      'SaxalWér',
      wo ? 'Manul ubbi Maps ci appareil bii.' : "Impossible d'ouvrir Maps sur cet appareil."
    );
    return;
  }

  await Linking.openURL(url);
}

// ---------------------------------------------------------------------------
// CenterCard
// ---------------------------------------------------------------------------
function CenterCard({
  center,
  userLat,
  userLng,
  wo,
  isOffline,
}: {
  center: HealthCenter;
  userLat: number | null;
  userLng: number | null;
  wo: boolean;
  isOffline: boolean;
}) {
  const router = useRouter();
  const typeInfo = TYPE_LABELS[center.type] ?? TYPE_LABELS.public;
  const costHint = COST_HINT[center.type];
  const dist =
    userLat && userLng
      ? distanceKm(userLat, userLng, center.lat, center.lng).toFixed(1)
      : null;

  const reportIssue = () => {
    const prefill = wo
      ? `Jubluwaay bu jubadi ci "${center.name}" (${center.city}) : `
      : `Fiche incorrecte pour « ${center.name} » (${center.city}) : `;
    router.push(`/feedback?type=bug&message=${encodeURIComponent(prefill)}` as never);
  };

  return (
    <View style={styles.centerCard}>
      {/* Header row */}
      <View style={styles.centerHeader}>
        <View style={styles.centerIconWrap}>{typeIcon(center.type)}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.centerName}>{wo && center.nameWo ? center.nameWo : center.name}</Text>
          <View style={styles.centerMetaRow}>
            <View style={[styles.typeBadge, { backgroundColor: typeInfo.bg }]}>
              <Text style={[styles.typeText, { color: typeInfo.color }]}>
                {wo ? typeInfo.wo : typeInfo.fr}
              </Text>
            </View>
            {dist && (
              <View style={styles.distRow}>
                <Feather name="map-pin" size={10} color={`${BASE.cocoa}60`} />
                <Text style={styles.distText}>{dist} km</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Address */}
      <View style={styles.addressRow}>
        <Feather name="map-pin" size={12} color={`${BASE.cocoa}50`} />
        <Text style={styles.addressText}>
          {center.address} · {wo && center.cityWo ? center.cityWo : center.city}
        </Text>
      </View>

      {/* Coût indicatif */}
      {costHint && (
        <View style={styles.costRow}>
          <Feather name="info" size={12} color={`${BASE.cocoa}50`} />
          <Text style={styles.costText}>{wo ? costHint.wo : costHint.fr}</Text>
        </View>
      )}

      {/* Tags */}
      {center.tags.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsRow}
        >
          {(wo ? center.tagsWo : center.tags).map((tag, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Actions */}
      <View style={styles.actionsRow}>
        {center.phone && (
          <Pressable
            onPress={() => {
              trackEvent('provider_contact_clicked', {});
              void openPhoneDialer(center.phone!, wo);
            }}
            style={styles.callBtn}
          >
            <Feather name="phone" size={13} color="white" />
            <Text style={styles.callBtnText}>{wo ? 'Woyofal' : 'Appeler'}</Text>
          </Pressable>
        )}
        <Pressable
          onPress={() => {
            void openNavigationRoute(
              buildNavigationUrl(center.lat, center.lng, center.name),
              wo,
              isOffline
            );
          }}
          style={[styles.navBtn, !center.phone && { flex: 1 }]}
        >
          <Feather name="navigation" size={13} color={BASE.deepGreen} />
          <Text style={styles.navBtnText}>{wo ? 'Dem fii' : "Y aller"}</Text>
          <Feather name="external-link" size={11} color={`${BASE.deepGreen}70`} />
        </Pressable>
        <Pressable
          onPress={reportIssue}
          style={styles.reportBtn}
          accessibilityRole="button"
          accessibilityLabel={wo ? 'Wone njuumte ci xibaar bii' : 'Signaler une erreur sur cette fiche'}
        >
          <Feather name="flag" size={13} color={`${BASE.cocoa}80`} />
        </Pressable>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export default function MapScreen() {
  // Tag pré-sélectionné quand on arrive avec /carte?tag=... (ex. bouton
  // Bajenu Gox de Soutien & écoute), sinon le paramètre était ignoré.
  const rawParams = useLocalSearchParams<{ tag?: string; q?: string }>();
  const initialTag = typeof rawParams.tag === 'string' && rawParams.tag.trim() ? [rawParams.tag.trim()] : [];
  const { language, sensitiveOrientation, isOffline } = useApp();
  const wo = language === 'wo';

  const [userLat, setUserLat] = React.useState<number | null>(null);
  const [userLng, setUserLng] = React.useState<number | null>(null);
  const [geoStatus, setGeoStatus] = React.useState<'idle' | 'loading' | 'success' | 'denied' | 'error'>('idle');

  // Préremplit la recherche quand on arrive depuis la recherche de l'accueil
  // (ex. /carte?q=pharmacie), qui jusque-là ne trouvait rien pour les
  // centres de santé faute de relayer la requête à cet écran.
  const [searchQuery, setSearchQuery] = React.useState(
    typeof rawParams.q === 'string' ? rawParams.q : ''
  );
  const [selectedType, setSelectedType] = React.useState<string | null>(null);
  const [selectedTags, setSelectedTags] = React.useState<string[]>(initialTag);
  const [showFilters, setShowFilters] = React.useState(false);

  const sensitiveSummary = React.useMemo(
    () => getSensitiveMapSummary(sensitiveOrientation, language),
    [language, sensitiveOrientation]
  );
  const sensitivePresets = React.useMemo(
    () => getSensitiveMapPresets(sensitiveOrientation),
    [sensitiveOrientation]
  );

  // Position : demandée à l'ouverture, et à nouveau sur « Activer ma
  // position » si elle a été refusée.
  const requestLocation = React.useCallback(() => {
    (async () => {
      try {
        setGeoStatus('loading');
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setGeoStatus('denied');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setUserLat(loc.coords.latitude);
        setUserLng(loc.coords.longitude);
        setGeoStatus('success');
      } catch {
        setGeoStatus('error');
      }
    })();
  }, []);
  React.useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  const filteredCenters = React.useMemo(() => {
    let centers = HEALTH_CENTERS.filter((c) => c.country === 'Sénégal');

    if (searchQuery.trim()) {
      const q = normalizeSearchText(searchQuery);
      centers = centers.filter(
        (c) =>
          normalizeSearchText(c.name).includes(q) ||
          normalizeSearchText(c.address).includes(q) ||
          normalizeSearchText(c.city).includes(q) ||
          c.tags.some((t) => normalizeSearchText(t).includes(q)),
      );
    }
    if (selectedType) {
      centers = centers.filter((c) => c.type === selectedType);
    }
    if (selectedTags.length > 0) {
      centers = centers.filter((c) =>
        selectedTags.every((tag) =>
          c.tags.some((t) => normalizeSearchText(t).includes(normalizeSearchText(tag))),
        ),
      );
    }

    return centers
      .map((center) => ({
        center,
        score: scoreHealthCenterForSensitiveOrientation(center, sensitiveOrientation),
        distance:
          userLat != null && userLng != null
            ? distanceKm(userLat, userLng, center.lat, center.lng)
            : null,
      }))
      .sort((a, b) => {
        // Toujours le plus proche d'abord ; l'orientation sensible ne
        // départage que des centres à distance comparable (même tranche
        // de 2 km).
        if (a.distance != null && b.distance != null) {
          const bandA = Math.floor(a.distance / 2);
          const bandB = Math.floor(b.distance / 2);
          if (bandA !== bandB) return bandA - bandB;
          if (b.score !== a.score) return b.score - a.score;
          return a.distance - b.distance;
        }
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return a.center.name.localeCompare(b.center.name);
      })
      .map((entry) => entry.center);
  }, [searchQuery, selectedType, selectedTags, sensitiveOrientation, userLat, userLng]);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function applySensitivePreset(preset: SensitiveMapPreset) {
    setSelectedType(preset.type);
    setSelectedTags(preset.tags);
    setShowFilters(true);
  }

  // FlatList (~340 centres) ; en-tête, recherche et filtres forment son
  // ListHeaderComponent pour éviter deux listes défilantes imbriquées.
  const listHeader = (
    <>
        {/* Emergency strip */}
        {geoStatus === 'denied' || geoStatus === 'error' ? (
          <View style={styles.locateCard}>
            <Feather name="navigation" size={18} color={BASE.deepGreen} />
            <Text style={styles.locateText}>
              {wo
                ? 'Ubbil sa position ngir gis centre yi gëna jege.'
                : 'Active ta position pour voir d’abord les centres les plus proches.'}
            </Text>
            <Pressable onPress={requestLocation} style={styles.locateButton} accessibilityRole="button">
              <Text style={styles.locateButtonText}>{wo ? 'Ubbi' : 'Activer'}</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.emergencyStrip}>
          <Feather name="alert-triangle" size={14} color="white" />
          <Text style={styles.emergencyText}>
            {wo ? 'Jiibo bu cas · Samu :' : 'Urgence · Samu :'}{' '}
            <Text
              style={styles.emergencyLink}
              onPress={() => {
                void openPhoneDialer('1515', wo);
              }}
            >
              1515
            </Text>
          </Text>
        </View>

        <View style={styles.disclaimerCard}>
          <Text style={styles.disclaimerTitle}>
            {wo ? 'Leeral bu am solo' : 'Centres en cours de validation'}
          </Text>
          <Text style={styles.disclaimerText}>
            {wo
              ? "Liste bii indicatif la. Centres yi, services yi, horaires yi, coordonnées yi ak indications sur tarifs yi ñu ngi leen di seetaat te di leen validaat ndànk-ndànk. Bala ngay dem walla woo, gën na nga firndeel ne centre bi ubbeeku, li ñu bind dafa baax, te firndeel tarif bi."
              : "Cette liste est fournie à titre indicatif. Les centres, services, horaires, coordonnées et indications de tarifs sont encore en cours de vérification et de validation progressive. Avant de vous déplacer ou d'appeler, confirmez si possible que le centre est disponible, que les informations affichées sont à jour, et le tarif exact."}
          </Text>
        </View>

        {isOffline ? (
          <NoticeCard
            title={wo ? 'Mode hors ligne bi dox na' : 'Mode hors ligne'}
            description={
              wo
                ? 'Liste centres yi ak sa position men nañu dox sans internet. Waaye ngir ubbi itinéraire ci Maps, connexion internet la soxla.'
                : "La liste des centres et ta position peuvent rester disponibles hors ligne. Une connexion internet est nécessaire pour ouvrir un itinéraire dans Maps."
            }
            iconName="cloud-offline-outline"
            liveRegion
            accentColor={BASE.copper}
            style={styles.offlineCard}
          />
        ) : null}

        {sensitiveSummary ? (
          <View style={styles.contextCard}>
            <View style={styles.contextHeadingRow}>
              <View style={styles.contextIconWrap}>
                <MaterialCommunityIcons name="shield-check-outline" size={16} color={BASE.deepGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.contextTitle}>
                  {wo ? 'Jubluwaay bu jekk' : 'Orientation adaptee'}
                </Text>
                <Text style={styles.contextText}>{sensitiveSummary}</Text>
              </View>
            </View>

            {sensitivePresets.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.contextPresetRow}
              >
                {sensitivePresets.map((preset) => (
                  <Pressable
                    key={preset.id}
                    onPress={() => applySensitivePreset(preset)}
                    style={styles.contextPresetCard}
                  >
                    <Text style={styles.contextPresetTitle}>
                      {wo ? preset.labelWo : preset.labelFr}
                    </Text>
                    <Text style={styles.contextPresetText}>
                      {wo ? preset.hintWo : preset.hintFr}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
          </View>
        ) : null}

        {/* Search + filter toggle */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Feather name="search" size={16} color={`${BASE.cocoa}60`} />
            <TextInput
              placeholder={wo ? 'Seetlu biir...' : 'Rechercher un centre...'}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
              placeholderTextColor={`${BASE.cocoa}60`}
            />
            {!!searchQuery && (
              <Pressable
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel={wo ? 'Fàggu seetlu bi' : 'Effacer la recherche'}
              >
                <Feather name="x" size={15} color={`${BASE.cocoa}60`} />
              </Pressable>
            )}
          </View>
          <Pressable
            onPress={() => setShowFilters((v) => !v)}
            style={[styles.filterToggle, showFilters && styles.filterToggleActive]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Filtre yi' : 'Filtres'}
          >
            <Feather name="filter" size={16} color={showFilters ? 'white' : BASE.deepGreen} />
          </Pressable>
        </View>

        {/* Expanded filters */}
        {showFilters && (
          <View style={styles.filtersPanel}>
            {/* Type filter */}
            <Text style={styles.filterSectionLabel}>
              {wo ? 'Sunu biir' : 'Type de centre'}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typeChipsRow}
            >
              {Object.entries(TYPE_LABELS).map(([key, val]) => (
                <Pressable
                  key={key}
                  onPress={() => setSelectedType(selectedType === key ? null : key)}
                  style={[
                    styles.typeChip,
                    selectedType === key && { backgroundColor: BASE.deepGreen },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      selectedType === key && { color: 'white' },
                    ]}
                  >
                    {wo ? val.wo : val.fr}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Service tags */}
            <Text style={[styles.filterSectionLabel, { marginTop: 12 }]}>
              {wo ? 'Jëfandikoo' : 'Services'}
            </Text>
            <View style={styles.tagGrid}>
              {CENTER_TAGS.map((tag) => (
                <Pressable
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[
                    styles.serviceTag,
                    selectedTags.includes(tag) && styles.serviceTagActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.serviceTagText,
                      selectedTags.includes(tag) && styles.serviceTagTextActive,
                    ]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              ))}
            </View>

            {(selectedType || selectedTags.length > 0) && (
              <Pressable
                onPress={() => { setSelectedType(null); setSelectedTags([]); }}
                style={styles.clearAllBtn}
              >
                <Feather name="x" size={13} color={BASE.copper} />
                <Text style={styles.clearAllText}>{wo ? 'Sàcc lépp' : 'Effacer filtres'}</Text>
              </Pressable>
            )}
          </View>
        )}
    </>
  );

  const geoLabel =
    geoStatus === 'loading'
      ? wo ? 'Seetlu...' : 'Localisation…'
      : geoStatus === 'success'
        ? wo ? 'Yoon wi xam' : 'Position détectée'
        : geoStatus === 'denied'
          ? wo ? 'Yoon wi dafa sàqq' : 'Localisation refusée'
          : geoStatus === 'error'
            ? wo ? 'Manul jël sa position léegi' : 'Position indisponible'
            : null;
  const countLabel = `${filteredCenters.length} ${wo ? 'biir' : 'centres'}`;

  return (
    <SafeAreaView style={styles.safe}>
      {/* En-tête fixe : le nom de l'écran reste visible pendant le défilement. */}
      <View style={styles.header}>
        <ScreenHeader
          title={wo ? 'Biir ji' : 'Carte des centres'}
          subtitle={geoLabel ? `${geoLabel} · ${countLabel}` : countLabel}
        />
      </View>
      <FlatList
        data={filteredCenters}
        keyExtractor={(c) => String(c.id)}
        renderItem={({ item }) => (
          <View style={styles.listItemWrap}>
            <CenterCard
              center={item}
              userLat={userLat}
              userLng={userLng}
              wo={wo}
              isOffline={isOffline}
            />
          </View>
        )}
        ListHeaderComponent={listHeader}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="map-pin" size={40} color={`${BASE.cocoa}30`} />
            <Text style={styles.emptyTitle}>
              {wo ? 'Amul biir' : 'Aucun centre trouvé'}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        removeClippedSubviews
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  locateCard: {
    marginHorizontal: 24, marginTop: 16, padding: 14, borderRadius: 18,
    backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  locateText: { flex: 1, fontSize: 14, lineHeight: 20, color: BASE.cocoa },
  locateButton: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, backgroundColor: BASE.deepGreen },
  locateButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  safe: { flex: 1, backgroundColor: SW.bg },

  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, backgroundColor: SW.bg, borderBottomWidth: 1, borderBottomColor: 'rgba(74,47,39,0.08)' },
  backBtn: {
    width: 40, height: 40, backgroundColor: 'white', borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: { fontSize: 22, fontWeight: '600', color: BASE.deepGreen },
  geoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  geoDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22C55E' },
  geoText: { fontSize: 11, color: `${BASE.cocoa}70` },
  geoTextDenied: { fontSize: 11, color: BASE.terracotta },
  countBadge: {
    backgroundColor: `${BASE.deepGreen}12`, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  countBadgeText: { fontSize: 10, fontWeight: '700', color: BASE.deepGreen },

  emergencyStrip: {
    marginHorizontal: 24, marginTop: 16, marginBottom: 16,
    backgroundColor: BASE.deepGreen, borderRadius: 14,
    padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  emergencyText: { fontSize: 12, color: 'white', fontWeight: '600' },
  emergencyLink: { textDecorationLine: 'underline' },
  disclaimerCard: {
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: '#FFF7EF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.18)',
  },
  disclaimerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.copper,
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 12,
    lineHeight: 18,
    color: `${BASE.cocoa}88`,
  },
  offlineCard: {
    marginHorizontal: 24,
    marginBottom: 16,
  },
  contextCard: {
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: '#F2F6F2',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.10)',
    gap: 12,
  },
  contextHeadingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  contextIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(26,60,52,0.10)',
  },
  contextTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 4,
  },
  contextText: {
    fontSize: 12,
    lineHeight: 18,
    color: `${BASE.cocoa}88`,
  },
  contextPresetRow: {
    gap: 10,
    paddingRight: 8,
  },
  contextPresetCard: {
    width: 176,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.08)',
  },
  contextPresetTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: BASE.deepGreen,
    marginBottom: 4,
  },
  contextPresetText: {
    fontSize: 11,
    lineHeight: 16,
    color: `${BASE.cocoa}78`,
  },

  searchRow: { paddingHorizontal: 24, marginBottom: 12, flexDirection: 'row', gap: 10 },
  searchBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'white', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(15,61,46,0.1)',
    shadowColor: '#0F3D2E', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 14, color: BASE.cocoa, padding: 0 },
  filterToggle: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: 'white', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(15,61,46,0.1)',
  },
  filterToggleActive: { backgroundColor: BASE.deepGreen, borderColor: BASE.deepGreen },

  filtersPanel: {
    marginHorizontal: 24, marginBottom: 16,
    backgroundColor: 'white', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  filterSectionLabel: {
    fontSize: 10, fontWeight: '700', color: `${BASE.cocoa}60`,
    textTransform: 'uppercase', letterSpacing: 1.3, marginBottom: 8,
  },
  typeChipsRow: { gap: 8 },
  typeChip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99,
    backgroundColor: `${BASE.deepGreen}08`,
    borderWidth: 1, borderColor: `${BASE.deepGreen}14`,
  },
  typeChipText: { fontSize: 12, fontWeight: '500', color: BASE.deepGreen },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  serviceTag: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99,
    backgroundColor: `${BASE.cocoa}08`,
    borderWidth: 1, borderColor: `${BASE.cocoa}12`,
  },
  serviceTagActive: { backgroundColor: BASE.copper, borderColor: BASE.copper },
  serviceTagText: { fontSize: 11, color: BASE.cocoa },
  serviceTagTextActive: { color: 'white', fontWeight: '600' },
  clearAllBtn: {
    marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end',
  },
  clearAllText: { fontSize: 12, color: BASE.copper, fontWeight: '600' },

  listItemWrap: { paddingHorizontal: 24 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 14, fontWeight: '500', color: BASE.cocoa, opacity: 0.5, marginTop: 12 },

  // Center card
  centerCard: {
    backgroundColor: 'white', borderRadius: 20, padding: 18,
    marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#0F3D2E', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05, shadowRadius: 12, elevation: 2,
  },
  centerHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  centerIconWrap: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: `${BASE.deepGreen}10`,
    alignItems: 'center', justifyContent: 'center',
  },
  centerName: { fontSize: 15, fontWeight: '600', color: BASE.deepGreen, lineHeight: 20 },
  centerMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  typeText: { fontSize: 10, fontWeight: '700' },
  distRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  distText: { fontSize: 10, color: `${BASE.cocoa}60` },
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 10 },
  addressText: { fontSize: 12, color: `${BASE.cocoa}70`, flex: 1, lineHeight: 17 },
  costRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 10 },
  costText: { fontSize: 11.5, color: `${BASE.cocoa}80`, flex: 1, lineHeight: 16, fontStyle: 'italic' },
  tagsRow: { gap: 6, marginBottom: 14 },
  tag: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99,
    backgroundColor: `${BASE.deepGreen}08`,
    borderWidth: 1, borderColor: `${BASE.deepGreen}10`,
  },
  tagText: { fontSize: 10, color: BASE.deepGreen },
  actionsRow: { flexDirection: 'row', gap: 10 },
  callBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: BASE.deepGreen, borderRadius: 12,
    paddingVertical: 10,
  },
  callBtnText: { fontSize: 13, fontWeight: '600', color: 'white' },
  navBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: `${BASE.deepGreen}10`, borderRadius: 12,
    paddingVertical: 10,
    borderWidth: 1, borderColor: `${BASE.deepGreen}14`,
  },
  navBtnText: { fontSize: 13, fontWeight: '600', color: BASE.deepGreen },
  reportBtn: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: `${BASE.cocoa}14`,
    backgroundColor: `${BASE.cocoa}08`,
  },
});
