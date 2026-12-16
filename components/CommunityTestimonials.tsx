import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HorizontalScroll } from './HorizontalScroll';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { TESTIMONIALS, shuffled, truncateQuote } from '../data/testimonials';
import { speak } from '../utils/speech';

// « Voix de la communauté » : témoignages anonymisés, dans l'Espace de
// discussion. Sans témoignage réel recueilli : seulement l'invitation à
// partager. Mode discret : cartes masquées. Mode simplifié : aperçu court
// et bouton « Écouter ».
export default function CommunityTestimonials() {
  const router = useRouter();
  const { language, discreteMode, experienceMode } = useApp();
  const wo = language === 'wo';
  const guided = experienceMode === 'guide';
  const items = useMemo(() => shuffled(TESTIMONIALS), []);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{wo ? 'Baati mbootaay mi' : 'Voix de la communauté'}</Text>
      <Text style={styles.subtitle}>
        {items.length === 0
          ? wo
            ? 'Seede yu njëkk yi, dinañu leen wone fii te turi ñi ko wax du feeñ. Li nga jaar mën na dimbali beneen jigéen.'
            : 'Les premiers témoignages, anonymisés, s’afficheront ici. Ton vécu peut aider une autre femme.'
          : wo
            ? 'Seede yu ñu nëbb turi ñi ko wax.'
            : 'Des témoignages anonymisés.'}
      </Text>
      {items.length > 0 ? (
        <HorizontalScroll itemMinWidth={270} gap={12}>
          {items.map((item) => {
            const fullQuote = wo ? item.quoteWo : item.quote;
            return (
              <View key={item.id} style={[styles.card, discreteMode && styles.discreteMask]}>
                <Text style={[styles.quote, guided && styles.quoteGuided]}>
                  “{guided ? truncateQuote(fullQuote) : fullQuote}”
                </Text>
                {guided ? (
                  <Pressable
                    onPress={() => speak(fullQuote, { wo })}
                    style={styles.listen}
                    accessibilityRole="button"
                    accessibilityLabel={wo ? 'Déglu seede bi' : 'Écouter le témoignage'}
                  >
                    <MaterialCommunityIcons name="volume-high" size={16} color={colors.deepGreen} />
                    <Text style={styles.listenText}>{wo ? 'Déglu' : 'Écouter'}</Text>
                  </Pressable>
                ) : null}
                <View style={styles.footer}>
                  <View style={styles.avatar}>
                    <MaterialCommunityIcons name="account-outline" size={18} color="#FFFFFF" />
                  </View>
                  <View>
                    <Text style={styles.author}>{wo ? item.roleWo : item.role}</Text>
                    <Text style={styles.meta}>
                      {wo ? item.ageWo : item.age} · {item.location}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </HorizontalScroll>
      ) : null}
      <Pressable
        onPress={() => router.push('/feedback?type=temoignage' as never)}
        style={({ pressed }) => [styles.share, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
      >
        <MaterialCommunityIcons name="comment-quote-outline" size={18} color={colors.deepGreen} />
        <Text style={styles.shareText}>{wo ? 'Séddoo sama seede' : 'Partager mon témoignage'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8, marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '700', color: colors.deepGreen },
  subtitle: {
    fontSize: 13,
    color: colors.mutedText,
    marginTop: 2,
    marginBottom: 10,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E3D9CA',
    backgroundColor: '#FFFDF8',
    padding: 16,
    minHeight: 180,
    justifyContent: 'space-between',
    gap: 12,
  },
  quote: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.cocoa,
    fontStyle: 'italic',
  },
  quoteGuided: { fontWeight: '600', fontStyle: 'normal' },
  listen: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(26,60,52,0.08)',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  listenText: { fontSize: 15, fontWeight: '700', color: colors.deepGreen },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  author: { fontSize: 15, fontWeight: '700', color: colors.deepGreen },
  meta: { fontSize: 13, color: colors.mutedText, marginTop: 2 },
  discreteMask: { opacity: 0.06 },
  share: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E3D9CA',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
  },
  shareText: { fontSize: 15, fontWeight: '700', color: colors.deepGreen },
});
