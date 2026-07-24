import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HEALTH_CENTERS, distanceKm, type HealthCenter } from '../../data/healthcenters';
import { useDeviceLocation } from '../../hooks/usedevicelocation';

type LocationFinderProps = {
  language: 'fr' | 'wo';
  filterTags?: string[];
  headline?: string;
  maxItems?: number;
  compact?: boolean;
};

// Sénégal uniquement : c'est la couverture réelle et vérifiée de l'annuaire,
// cohérente avec la carte principale (screens/map.tsx).
const CENTERS = HEALTH_CENTERS.filter((center) => center.country === 'Sénégal');

// Insensible aux accents ET à la casse : les tags envoyés par le chat
// (ex. "Gynecologie", "Depistage cancer", sans accent) ne matchaient jamais
// le texte accentué des centres ("Gynécologie") et le filtre échouait
// silencieusement à chaque fois — on retombait alors sur les 2 premiers
// centres du tableau, sans rapport avec le sujet réel.
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function matchesTags(center: HealthCenter, filterTags: string[]): boolean {
  const haystack = normalize([center.type, center.typeLabel, center.city, ...center.tags].join(' '));
  return filterTags.some((tag) => haystack.includes(normalize(tag)));
}

export function LocationFinder({
  language,
  filterTags = [],
  headline,
  maxItems = 2,
}: LocationFinderProps) {
  const router = useRouter();
  const wo = language === 'wo';
  const { lat: userLat, lng: userLng } = useDeviceLocation();
  const filtered =
    filterTags.length === 0 ? CENTERS : CENTERS.filter((center) => matchesTags(center, filterTags));

  const candidates = filtered.length > 0 ? filtered : CENTERS;
  // Trie par distance réelle quand la position est connue, pour que "centres
  // proches de vous" corresponde vraiment aux plus proches et pas à l'ordre
  // brut du jeu de données.
  const visibleCenters =
    userLat !== null && userLng !== null
      ? [...candidates]
          .sort(
            (a, b) =>
              distanceKm(userLat, userLng, a.lat, a.lng) - distanceKm(userLat, userLng, b.lat, b.lng),
          )
          .slice(0, maxItems)
      : candidates.slice(0, maxItems);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>
        {headline || (wo ? 'Centre yi ci sa wet' : 'Centres proches de vous')}
      </Text>

      <View style={styles.list}>
        {visibleCenters.map((center) => (
          <Pressable
            key={center.id}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() =>
              router.push(
                (filterTags.length > 0 ? `/carte?tag=${encodeURIComponent(filterTags[0])}` : '/carte') as never,
              )
            }
          >
            <View style={styles.cardTopRow}>
              <View style={styles.cardTopTextWrap}>
                <Text style={styles.name}>{wo && center.nameWo ? center.nameWo : center.name}</Text>
                <Text style={styles.city}>{wo && center.cityWo ? center.cityWo : center.city}</Text>
              </View>

              <View style={styles.typePill}>
                <Text style={styles.typeText}>{wo ? center.typeLabelWo : center.typeLabel}</Text>
              </View>
            </View>

            <View style={styles.tagsRow}>
              {(wo ? center.tagsWo : center.tags).slice(0, 2).map((tag) => (
                <View key={tag} style={styles.tagPill}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>

            <View style={styles.metaRow}>
              {userLat !== null && userLng !== null ? (
                <View style={styles.metaItem}>
                  <Ionicons name="location-outline" size={12} color="#7D5A44" />
                  <Text style={styles.metaText}>
                    {distanceKm(userLat, userLng, center.lat, center.lng).toFixed(1)} km
                  </Text>
                </View>
              ) : null}

              <View style={styles.metaItem}>
                <Ionicons name="chevron-forward" size={12} color="#B5622A" />
                <Text style={styles.linkText}>
                  {wo ? 'Gis centre bi' : 'Voir le centre'}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default LocationFinder;

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
    borderRadius: 14,
    padding: 12,
    backgroundColor: '#F8F1E7',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.20)',
    gap: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4A2F27',
  },
  list: {
    gap: 8,
  },
  card: {
    borderRadius: 12,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.15)',
  },
  cardPressed: {
    opacity: 0.82,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTopTextWrap: {
    flex: 1,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4A2F27',
  },
  city: {
    fontSize: 11,
    color: '#4A2F27',
    opacity: 0.7,
    marginTop: 2,
    marginBottom: 6,
  },
  typePill: {
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(26,60,52,0.10)',
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1A3C34',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  tagPill: {
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: 'rgba(181,98,42,0.10)',
  },
  tagText: {
    fontSize: 10,
    color: '#B5622A',
    fontWeight: '700',
  },
  metaRow: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 10,
    color: '#7D5A44',
    fontWeight: '600',
  },
  linkText: {
    fontSize: 10,
    color: '#B5622A',
    fontWeight: '700',
  },
});
