import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ARTICLES } from '../data/articles';
import { SORTED_TERMS } from '../data/glossary';

type HamburgerMenuProps = {
  isOpen?: boolean;
  onClose?: () => void;
  onNavigate?: (route: string) => void;
  /** Mode Simplifié masque les fonctionnalités avancées (feuille 11_Experience_Utilisatrice). */
  experienceMode?: 'guide' | 'complet';
  language?: 'fr' | 'wo';
  /** Adapte l'entrée "Suivi du Cycle" vers le suivi de grossesse dédié. */
  lifeSituation?: string | null;
};

// Routes réservées au Mode Complet (matrice 11_Experience_Utilisatrice) :
// Journal intime, Communauté, Calendrier & rendez-vous. Le suivi du cycle et
// de la grossesse restent visibles en mode simplifié (tuile « Mon cycle »).
const COMPLET_ONLY_ROUTES = new Set(['/journal', '/communaute', '/calendrier']);

const C = {
  deepGreen: '#0F3D2E',
  beige: '#F5F1E6',
  terracotta: '#C26A3D',
  white: '#FDFAF5',
  cocoa: '#4A2F27',
  gold: '#D4AF37',
  copper: '#B5622A',
  muted: '#A7A7A7',
  red: '#C0392B',
  sage: '#7A8C5A',
  dangerBg: '#FAEDEA',
  dangerBorder: '#F0D5CC',
  dangerText: '#8F3529',
};

function getMenuSections(wo: boolean, isPregnant: boolean) {
  return [
    {
      title: wo ? 'BOPP BI' : 'PRINCIPAL',
      items: [
        { icon: <Feather name="home" size={22} color={C.deepGreen} />, label: wo ? 'Ker gi' : 'Accueil', subtitle: wo ? 'Tablo bi' : 'Tableau de bord', route: '/' },
        { icon: <Feather name="message-square" size={22} color={C.deepGreen} />, label: wo ? 'Ndimbal IA' : 'Assistant IA', subtitle: wo ? 'Laajal sa laaj yi' : 'Pose tes questions', route: '/chat' },
        { icon: <Feather name="bell" size={22} color={C.terracotta} />, label: wo ? 'Xibaar yi' : 'Notifications', subtitle: wo ? 'Bérab xibaar yi' : 'Centre de notifications', route: '/notifications' },
      ],
    },
    {
      title: wo ? 'SAMA WEER & WER-GU-YARAM' : 'MON CYCLE & SANTÉ',
      items: [
        isPregnant
          ? { icon: <Feather name="heart" size={22} color={C.terracotta} />, label: wo ? 'Wottu Gatt gi' : 'Suivi de Grossesse', subtitle: wo ? 'Semaine, bés bu muñ & journal' : 'Semaines, terme & journal', route: '/grossesse' }
          : { icon: <Feather name="activity" size={22} color={C.terracotta} />, label: wo ? 'Wottu Weer gi' : 'Suivi du Cycle', subtitle: wo ? 'Kalandar, xët yi & journal' : 'Calendrier, phases & journal', route: '/suivi' },
        { icon: <Feather name="calendar" size={22} color={C.gold} />, label: wo ? 'Kalandar Wér' : 'Suivi médical', subtitle: wo ? 'Rendez-vous & kalandar' : 'Rendez-vous & calendrier', route: '/calendrier' },
        { icon: <Feather name="map" size={22} color={C.copper} />, label: wo ? 'Sama yoon yi' : 'Mes parcours', subtitle: wo ? 'Règles, biir, ménopause…' : 'Règles, grossesse, ménopause…', route: '/mes-parcours' },
        { icon: <Feather name="target" size={22} color={C.gold} />, label: wo ? 'Jubluwaay Wér-gu-yaram' : 'Orientation Santé', subtitle: wo ? 'Yenn laaj, bilan bu jubluji la' : 'Quelques questions, bilan personnalisé', route: '/orientation' },
        { icon: <Feather name="shield" size={22} color={C.sage} />, label: wo ? 'Jubluwaay bu nëbbu' : 'Orientation Sensible', subtitle: wo ? 'Xayma bu nëbbu' : 'Évaluation confidentielle', route: '/orientation-sensible' },
        { icon: <Feather name="alert-triangle" size={22} color={C.red} />, label: wo ? "Limu jamp" : "Numéros d'urgence", subtitle: wo ? 'Ndimbal léegi léegi' : 'Aide immédiate', route: '/urgence' },
      ],
    },
    {
      title: wo ? 'JÀNG' : 'APPRENDRE',
      items: [
        { icon: <Feather name="book-open" size={22} color={C.deepGreen} />, label: wo ? 'Bibliotheque' : 'Bibliothèque', subtitle: wo ? `${ARTICLES.length} xibaar ci ñaari làkk` : `${ARTICLES.length} articles bilingues`, route: '/bibliotheque' },
        { icon: <Feather name="file-text" size={22} color={C.cocoa} />, label: wo ? 'Baatujaŋ doktoor' : 'Glossaire médical', subtitle: wo ? `${SORTED_TERMS.length} baat yu leer` : `${SORTED_TERMS.length} termes expliqués`, route: '/glossaire' },
        { icon: <Feather name="help-circle" size={22} color={C.terracotta} />, label: wo ? 'Laaj yu bare' : 'Questions fréquentes', subtitle: wo ? 'Tontu ci laaj yu bare' : 'Réponses aux questions courantes', route: '/faq' },
        { icon: <Feather name="headphones" size={22} color={C.copper} />, label: wo ? 'Déglu (audio)' : 'Écouter (audio)', subtitle: wo ? 'Jataay audio yu jàng' : 'Contenus audio éducatifs', route: '/audio' },
        { icon: <Feather name="award" size={22} color={C.gold} />, label: wo ? 'Fell yi' : 'Jeux', subtitle: wo ? 'Jàng ci lu neex' : "Apprendre en s'amusant", route: '/jeux' },
        { icon: <Feather name="file-text" size={22} color={C.deepGreen} />, label: wo ? 'Fiches jàng' : 'Fiches éducatives', subtitle: wo ? "Lu am solo ci benn xool" : "L'essentiel en un coup d'œil", route: '/fiches-educatives' },
      ],
    },
    {
      title: wo ? 'GIS NDIMBAL' : "TROUVER DE L'AIDE",
      items: [
        { icon: <Feather name="map-pin" size={22} color={C.copper} />, label: wo ? 'Bérab wér-gu-yaram' : 'Centres de santé', subtitle: wo ? 'Bérab yi ci Senegaal' : 'Centres au Sénégal', route: '/carte' },
        {
          icon: <MaterialCommunityIcons name="stethoscope" size={22} color={C.cocoa} />,
          label: wo ? 'Limu doktoor yi' : 'Répertoire médecins',
          subtitle: wo ? 'Doktoor, sikoloog, ndimbal VBG' : 'Médecins, psychologues, soutien VBG',
          route: '/medecins',
        },
        {
          icon: <Feather name="heart" size={22} color={C.terracotta} />,
          label: wo ? 'Ndimbal & déglu' : 'Soutien & écoute',
          subtitle: wo ? 'VBG ak wér-gu-xel' : 'VBG et santé mentale',
          route: '/soutien',
        },
        {
          icon: <MaterialCommunityIcons name="hand-heart-outline" size={22} color={C.sage} />,
          label: wo ? 'Bajenu Gox' : 'Bajenu Gox',
          subtitle: wo ? 'Bajenu gox yi & wér-gu-yaram mbokk' : 'Marraines de quartier & santé communautaire',
          route: '/bajenu-gox',
        },
      ],
    },
    {
      title: wo ? 'MBOKK YI & SAMA BÉRAB' : 'COMMUNAUTÉ & MON ESPACE',
      items: [
        { icon: <Feather name="users" size={22} color={C.copper} />, label: wo ? 'Bérab waxtaan' : 'Espace discussion', subtitle: wo ? "Jokkoo ak yeneen jigéen" : "Connecte-toi avec d'autres femmes", route: '/communaute' },
        { icon: <Feather name="heart" size={22} color={C.copper} />, label: 'SamaWér', subtitle: wo ? 'Wér-gu-yaram, sama yoon & xew-xew — sama bérab bépp' : 'Bien-être, parcours & contexte — tout mon espace', route: '/samawer' },
      ],
    },
  ];
}

export default function HamburgerMenu({
  isOpen = true,
  onClose,
  onNavigate,
  experienceMode = 'complet',
  language = 'fr',
  lifeSituation = null,
}: HamburgerMenuProps) {
  if (!isOpen) return null;

  const wo = language === 'wo';
  const menuSections = getMenuSections(wo, lifeSituation === 'pregnant');

  const visibleSections =
    experienceMode === 'guide'
      ? menuSections
          .map((section) => ({
            ...section,
            items: section.items.filter((item) => !COMPLET_ONLY_ROUTES.has(item.route)),
          }))
          .filter((section) => section.items.length > 0)
      : menuSections;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.panel}>
        <View style={styles.menuHeader}>
          <Image
            source={require('../assets/brand/SAXALWER_Logo_fond-transparent.png')}
            style={styles.menuLogoImage}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuLogo}><Text style={{ color: C.deepGreen }}>Saxal</Text><Text style={{ color: C.terracotta }}>Wér</Text></Text>
            <Text style={styles.menuSlogan}>{wo ? 'Sa wér-gu-yaram, sa doole' : 'Ta santé, ta force'}</Text>
          </View>
          <Pressable
            style={styles.menuCloseBtn}
            onPress={() => {
              onClose?.();
              onNavigate?.('/parametres');
            }}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Paramètres yi' : 'Paramètres'}
          >
            <Feather name="settings" size={20} color={C.deepGreen} />
          </Pressable>
          <Pressable
            style={styles.menuCloseBtn}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Tëj menu bi' : 'Fermer le menu'}
          >
            <Feather name="x" size={22} color={C.cocoa} />
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {visibleSections.map((section) => (
            <View key={section.title} style={styles.menuSection}>
              <Text style={styles.menuSectionTitle}>{section.title}</Text>
              <View style={styles.menuCard}>
                {section.items.map((item) => (
                  <Pressable
                    key={item.label}
                    style={styles.menuItem}
                    onPress={() => {
                      onClose?.();
                      onNavigate?.(item.route);
                    }}
                  >
                    <View style={styles.menuIconWrap}>{item.icon}</View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.menuItemLabel}>{item.label}</Text>
                      {!!item.subtitle && <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>}
                    </View>
                    <Feather name="chevron-right" size={18} color={C.muted} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}

          <View style={styles.menuSection}>
            <Pressable
              style={styles.settingsRow}
              onPress={() => {
                onClose?.();
                onNavigate?.('/parametres');
              }}
              accessibilityRole="button"
            >
              <Feather name="settings" size={22} color={C.deepGreen} />
              <View style={{ flex: 1 }}>
                <Text style={styles.menuItemLabel}>{wo ? 'Paramètres yi' : 'Paramètres'}</Text>
                <Text style={styles.menuItemSubtitle}>
                  {wo ? 'Code, làkk, mode yi, sama xibaar, ndimbal' : 'Code, langue, modes, données, aide'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={C.copper} />
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 60,
    justifyContent: 'flex-start',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 61, 46, 0.18)',
  },
  panel: {
    width: '100%',
    maxWidth: 420,
    // Hauteur bornée à l'écran (et non minHeight) : sinon, sur web, le
    // panneau grandit à la taille de son contenu et le ScrollView interne
    // ne défile jamais — les dernières sections deviennent inaccessibles.
    height: '100%',
    backgroundColor: C.beige,
    paddingTop: Platform.OS === 'ios' ? 38 : 18,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 8,
  },
  menuHeader: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    paddingTop: 8,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E6DED6',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  menuLogoImage: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  menuLogo: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  menuSlogan: {
    fontSize: 14,
    color: C.cocoa,
    opacity: 0.6,
  },
  menuCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F1E6',
    marginLeft: 8,
  },
  menuSection: {
    marginTop: 18,
    paddingHorizontal: 18,
  },
  menuSectionTitle: {
    fontSize: 13,
    color: C.muted,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#F0EAD9',
  },
  menuCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    paddingVertical: 2,
    marginBottom: 2,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F1E6',
  },
  menuIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F5F1E6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuItemLabel: {
    fontSize: 16,
    color: C.deepGreen,
    fontWeight: '700',
  },
  menuItemSubtitle: {
    fontSize: 13,
    color: C.muted,
    fontWeight: '400',
    marginTop: 2,
  },
});
