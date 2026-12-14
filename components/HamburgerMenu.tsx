import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ARTICLES } from '../data/articles';
import { SORTED_TERMS } from '../data/glossary';
import { SW } from './ui/SamaWer';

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
      title: wo ? 'LI GËN A AM SOLO' : 'PRINCIPAL',
      items: [
        { icon: <Feather name="home" size={20} color={C.deepGreen} />, label: wo ? 'Dalal' : 'Accueil', subtitle: wo ? 'Sa tablo' : 'Tableau de bord', route: '/' },
        { icon: <Feather name="message-square" size={20} color={C.deepGreen} />, label: wo ? 'Assistant IA' : 'Assistant IA', subtitle: wo ? 'Laajal say laaj' : 'Pose tes questions', route: '/chat' },
        { icon: <Feather name="bell" size={20} color={C.terracotta} />, label: wo ? 'Yégle yi (notifications)' : 'Notifications', subtitle: wo ? 'Fi yégle yi nekk' : 'Centre de notifications', route: '/notifications' },
      ],
    },
    {
      title: wo ? 'SAMA WEER & SAMA WÉR-GU-YARAM' : 'MON CYCLE & SANTÉ',
      items: [
        isPregnant
          ? { icon: <Feather name="heart" size={20} color={C.terracotta} />, label: wo ? 'Saytu ëmb' : 'Suivi de Grossesse', subtitle: wo ? 'Ayubés yi, bésu wasin & journal' : 'Semaines, terme & journal', route: '/grossesse' }
          : { icon: <Feather name="activity" size={20} color={C.terracotta} />, label: wo ? 'Topp sa weer' : 'Suivi du Cycle', subtitle: wo ? 'Calendrier, tappi weer & journal' : 'Calendrier, phases & journal', route: '/suivi' },
        { icon: <Feather name="calendar" size={20} color={C.gold} />, label: wo ? 'Saytu ci wàllu paj' : 'Suivi médical', subtitle: wo ? 'Rendez-vous & calendrier' : 'Rendez-vous & calendrier', route: '/calendrier' },
        { icon: <Feather name="map" size={20} color={C.copper} />, label: wo ? 'Samay yoon (parcours)' : 'Mes parcours', subtitle: wo ? 'Weer, ëmb, ménopause…' : 'Règles, grossesse, ménopause…', route: '/mes-parcours' },
        { icon: <Feather name="target" size={20} color={C.gold} />, label: wo ? 'Jubbal ci wàllu wér-gu-yaram' : 'Orientation Santé', subtitle: wo ? 'Ay laaj yu néew, tënk bu dëppoo ak yaw' : 'Quelques questions, bilan personnalisé', route: '/orientation' },
        { icon: <Feather name="shield" size={20} color={C.sage} />, label: wo ? 'Jubluwaay bu nëbbu' : 'Orientation Sensible', subtitle: wo ? 'Xayma bu nëbbu' : 'Évaluation confidentielle', route: '/orientation-sensible' },
        { icon: <Feather name="alert-triangle" size={20} color={C.red} />, label: wo ? "Nimero yu jamp" : "Numéros d'urgence", subtitle: wo ? 'Ndimbal léegi-léegi' : 'Aide immédiate', route: '/urgence' },
      ],
    },
    {
      title: wo ? 'JÀNG' : 'APPRENDRE',
      items: [
        { icon: <Feather name="book-open" size={20} color={C.deepGreen} />, label: wo ? 'Bibliotek' : 'Bibliothèque', subtitle: wo ? `${ARTICLES.length} article ci ñaari làkk` : `${ARTICLES.length} articles bilingues`, route: '/bibliotheque' },
        { icon: <Feather name="file-text" size={20} color={C.cocoa} />, label: wo ? 'Glossaire ci wàllu paj' : 'Glossaire médical', subtitle: wo ? `${SORTED_TERMS.length} baat yu ñu leeral` : `${SORTED_TERMS.length} termes expliqués`, route: '/glossaire' },
        { icon: <Feather name="help-circle" size={20} color={C.terracotta} />, label: wo ? 'Laaj yi ñuy faral di laaj' : 'Questions fréquentes', subtitle: wo ? 'Tontu ci laaj yi ñuy faral di laaj' : 'Réponses aux questions courantes', route: '/faq' },
        { icon: <Feather name="headphones" size={20} color={C.copper} />, label: wo ? 'Déglu (audio)' : 'Écouter (audio)', subtitle: wo ? 'Xibaar yu ñuy déglu ngir jàng' : 'Contenus audio éducatifs', route: '/audio' },
        { icon: <Feather name="award" size={20} color={C.gold} />, label: wo ? 'Fowukaay (jeux)' : 'Jeux', subtitle: wo ? 'Jàng ci di fowu' : "Apprendre en s'amusant", route: '/jeux' },
        { icon: <Feather name="file-text" size={20} color={C.deepGreen} />, label: wo ? 'Fiche ngir jàng' : 'Fiches éducatives', subtitle: wo ? "Li gën a am solo ci benn xool" : "L'essentiel en un coup d'œil", route: '/fiches-educatives' },
      ],
    },
    {
      title: wo ? 'WUT NDIMBAL' : "TROUVER DE L'AIDE",
      items: [
        { icon: <Feather name="map-pin" size={20} color={C.copper} />, label: wo ? 'Bérébi faju' : 'Centres de santé', subtitle: wo ? 'Bérébi faju ci Senegaal' : 'Centres au Sénégal', route: '/carte' },
        {
          icon: <MaterialCommunityIcons name="stethoscope" size={20} color={C.cocoa} />,
          label: wo ? 'Limu liggéeykati wér-gu-yaram' : 'Répertoire médecins',
          subtitle: wo ? 'Doktoor, psychologue, ndimbal ci VBG' : 'Médecins, psychologues, soutien VBG',
          route: '/medecins',
        },
        {
          icon: <Feather name="heart" size={20} color={C.terracotta} />,
          label: wo ? 'Ndimbal & déglu' : 'Soutien & écoute',
          subtitle: wo ? 'VBG ak wér-gu-xel' : 'VBG et santé mentale',
          route: '/soutien',
        },
        {
          icon: <MaterialCommunityIcons name="hand-heart-outline" size={20} color={C.sage} />,
          label: wo ? 'Bajenu Gox' : 'Bajenu Gox',
          subtitle: wo ? 'Ndeyi-dëkk (Bajenu Gox) & wér-gu-yaramu gox bi' : 'Marraines de quartier & santé communautaire',
          route: '/bajenu-gox',
        },
      ],
    },
    {
      title: wo ? 'MBOOTAAY & SAMA BÉRAB' : 'COMMUNAUTÉ & MON ESPACE',
      items: [
        { icon: <Feather name="users" size={20} color={C.copper} />, label: wo ? 'Bérebu waxtaan' : 'Espace discussion', subtitle: wo ? "Jokkoo ak yeneen jigéen" : "Connecte-toi avec d'autres femmes", route: '/communaute' },
        { icon: <Feather name="heart" size={20} color={C.copper} />, label: 'SamaWér', subtitle: wo ? 'Jàmm ci yaram, sama yoon & sama dund : sama bérab yépp' : 'Bien-être, parcours & contexte — tout mon espace', route: '/samawer' },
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
      {/* Fond cliquable pour fermer : hors du parcours du lecteur d'écran
          (le bouton « Fermer le menu » reste accessible). */}
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessible={false}
        importantForAccessibility="no"
        accessibilityElementsHidden
      />
      <View style={styles.panel}>
        <View style={styles.menuHeader}>
          <Image
            source={require('../assets/brand/SAXALWER_Logo_fond-transparent.png')}
            style={styles.menuLogoImage}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.menuLogo}>SaxalWér</Text>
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
            style={[styles.menuCloseBtn, styles.menuCloseBtnDark]}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Tëj menu bi' : 'Fermer le menu'}
          >
            <Feather name="x" size={22} color={SW.bg} />
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
          {/* Encadré terracotta doux : l'espace SamaWér en tête du menu. */}
          <Pressable
            style={styles.heroCard}
            onPress={() => {
              onClose?.();
              onNavigate?.('/samawer');
            }}
            accessibilityRole="button"
          >
            <Text style={styles.heroLabel}>{wo ? 'Sa bérab' : 'Ton espace'}</Text>
            <Text style={styles.heroTitle}>SamaWér</Text>
            <Text style={styles.heroText}>
              {wo ? 'Jàmm, sa yoon ak say doomi jiwu.' : 'Bien-être, ton parcours et tes graines.'}
            </Text>
            <View style={styles.heroButton}>
              <Text style={styles.heroButtonText}>{wo ? 'Ubbi' : 'Ouvrir'}</Text>
            </View>
          </Pressable>

          {visibleSections.map((section) => (
            <View key={section.title} style={styles.menuSection}>
              <Text style={styles.menuSectionTitle} accessibilityRole="header">
                {section.title}
              </Text>
              <View style={styles.menuCard}>
                {section.items.map((item, index) => {
                  // Icônes harmonisées (cacao / cuivre en alternance), sauf
                  // l'alerte rouge des numéros d'urgence, gardée telle quelle.
                  const isUrgent = item.route === '/urgence';
                  const warm = index % 2 === 1;
                  const icon = isUrgent
                    ? item.icon
                    : React.cloneElement(item.icon as React.ReactElement<{ color?: string }>, {
                        color: warm ? SW.copper : SW.cocoa,
                      });
                  const last = index === section.items.length - 1;
                  return (
                  <Pressable
                    key={item.label}
                    style={[styles.menuItem, last && styles.menuItemLast]}
                    onPress={() => {
                      onClose?.();
                      onNavigate?.(item.route);
                    }}
                    accessibilityRole="button"
                  >
                    <View style={[styles.menuIconWrap, { backgroundColor: isUrgent ? '#FBE9E7' : warm ? SW.iconWarmBg : SW.iconBg }]}>
                      {icon}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.menuItemLabel}>{item.label}</Text>
                      {!!item.subtitle && <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>}
                    </View>
                    <Feather name="chevron-right" size={18} color={C.muted} />
                  </Pressable>
                  );
                })}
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
              <Feather name="settings" size={20} color={C.deepGreen} />
              <View style={{ flex: 1 }}>
                <Text style={styles.menuItemLabel}>{wo ? 'Paramètres yi' : 'Paramètres'}</Text>
                <Text style={styles.menuItemSubtitle}>
                  {wo ? 'Code, làkk, mode yi, xibaar yi, ndimbal' : 'Code, langue, modes, données, aide'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={C.deepGreen} />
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
  menuHeader: { paddingHorizontal: 20, paddingBottom: 8, paddingTop: 8, backgroundColor: C.beige, flexDirection: 'row', alignItems: 'center', gap: 4 },
  menuLogoImage: { width: 32, height: 32, marginRight: 10 },
  menuLogo: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: SW.title },
  menuSlogan: { fontSize: 13, fontStyle: 'italic', color: 'rgba(74,47,39,0.72)' },
  menuCloseBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: SW.chipBg, marginLeft: 8 },
  menuCloseBtnDark: { backgroundColor: SW.green },
  menuItemLast: { borderBottomWidth: 0 },
  heroCard: { marginTop: 14, marginHorizontal: 20, backgroundColor: SW.heroBg, borderWidth: 1, borderColor: SW.heroBorder, borderRadius: 28, padding: 22, gap: 8 },
  heroLabel: { fontSize: 14, color: SW.heroText },
  heroTitle: { fontSize: 19, lineHeight: 23, fontWeight: '800', color: SW.heroTitle },
  heroText: { fontSize: 14, lineHeight: 20, color: SW.heroText },
  heroButton: { alignSelf: 'flex-start', marginTop: 4, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 16, backgroundColor: SW.heroButtonBg },
  heroButtonText: { color: SW.green, fontSize: 15, fontWeight: '700' },
  menuSection: { marginTop: 18, paddingHorizontal: 20 },
  menuSectionTitle: {
    fontSize: 13,
    color: C.muted,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  settingsRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 24, backgroundColor: '#E3EFE8' },
  menuCard: { backgroundColor: SW.white, borderRadius: 24, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F0E8DA' },
  menuIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuItemLabel: { fontSize: 15, lineHeight: 20, color: SW.title, fontWeight: '700' },
  menuItemSubtitle: { fontSize: 13, lineHeight: 18, color: SW.intro, fontWeight: '400', marginTop: 1 },
});
