import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { LocationFinder } from '../components/article/LocationFinder';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';

const COLORS = {
  beige: '#F5F1E6',
  card: '#FFF9F1',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  border: '#E8DCCB',
  sage: '#7A8C5A',
};

const ROLES = [
  {
    icon: 'human-pregnant' as const,
    fr: 'Accompagner les grossesses : encourager les consultations prénatales et les accouchements en structure de santé.',
    wo: 'Gunge gàtt yi : xiirtal consultations prénatales ak fànnaan ci structures de santé.',
  },
  {
    icon: 'baby-face-outline' as const,
    fr: 'Veiller sur les mères et les nouveau-nés après la naissance (visites à domicile, conseils, vaccination).',
    wo: 'Topp yaay yi ak liir yi ginnaaw juddu (seetsi kër, digalante, vaccination).',
  },
  {
    icon: 'shield-check-outline' as const,
    fr: "Informer sur les méthodes de contraception disponibles et démonter les idées reçues, pour aider à un choix libre et éclairé — sans jamais l'imposer.",
    wo: 'Xamal ci fànn contraception yi am te far xalaat yu bawoo fen, ngir dimbali tànn bu jub — te du fàddal dara.',
  },
  {
    icon: 'scale-bathroom' as const,
    fr: 'Suivre la croissance des tout-petits : repérer les signes de malnutrition et encourager les pesées régulières au poste de santé.',
    wo: 'Toppatoo màggug liir yi : gis firnde malnutrition te xiirtal peesu bu sax ci poste de santé.',
  },
  {
    icon: 'needle' as const,
    fr: 'Rappeler les dates du calendrier vaccinal et accompagner les familles au poste de santé le jour de la vaccination.',
    wo: 'Fàttaliku bésu vaccination yi te àndaale njaboot yi ci poste de santé bés bi.',
  },
  {
    icon: 'calendar-clock' as const,
    fr: "Sensibiliser sur l'espacement des naissances : attendre entre deux grossesses protège la santé de la mère et de l'enfant.",
    wo: 'Xamal ci espacement doom yi : xaar diggante ñaari gàtt dafay aar wérgu yaay ak doom ji.',
  },
  {
    icon: 'account-heart-outline' as const,
    fr: 'Écouter et conseiller les femmes et les adolescentes sur la santé reproductive, sans jugement.',
    wo: 'Déglu te digal jigéen ñi ak ndaw ñi ci wérgu juddu, te du àtte.',
  },
  {
    icon: 'alert-decagram-outline' as const,
    fr: 'Repérer les signes de danger (saignement, forte fièvre, douleurs inhabituelles) et orienter sans délai vers la structure de santé.',
    wo: 'Gis firnde bu bon (deret, tàngoor bu metti, metit bu bees) te jubbanti ci saa si ci structure de santé.',
  },
  {
    icon: 'hospital-building' as const,
    fr: "Faire le lien avec le poste ou le centre de santé : orienter, accompagner physiquement si besoin.",
    wo: 'Lëkkale ak poste walla centre de santé : jubbanti, gunge ba fa su aajo amee.',
  },
];

export default function BajenuGoxScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Dellu' : 'Retour'}
          >
            <Feather name="arrow-left" size={18} color={COLORS.deepGreen} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>{wo ? 'Wér ci gox yi' : 'Santé communautaire'}</Text>
            <Text style={styles.title}>Bajenu Gox</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Jigéen ñu am xam-xam, taxawal ci gox yi ngir taxawu jigéen ñi ak njaboot yi — ci dara.'
                : 'Les « marraines de quartier » : des femmes relais formées, présentes dans les quartiers et villages pour accompagner les femmes et les familles — gratuitement.'}
            </Text>
          </View>
        </View>

        <View style={styles.introCard}>
          <MaterialCommunityIcons name="hand-heart" size={22} color={COLORS.terracotta} />
          <Text style={styles.introText}>
            {wo
              ? 'Programme bu ministère de la Santé la : Bajenu Gox bu nekk, gox bi moo ko tànn te jàngal nañu ko ngir mu doon jokkalekaay diggante jigéen ñi ak structures de santé. Sutura, déglu ak teraanga ñooy njëkk.'
              : "C'est un programme du ministère de la Santé du Sénégal : chaque Bajenu Gox est choisie par sa communauté et formée pour servir de relais entre les femmes et les structures de santé. Confidentialité, écoute et respect sont au cœur de son rôle."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>{wo ? 'Fu programme bi jóge' : "D'où vient ce programme"}</Text>
        <View style={styles.originCard}>
          <Text style={styles.originText}>
            {wo
              ? "Programme bi am na ci Sénégal li dale 2009, ministère de la Santé moo ko yore ak ndimbal partenaires communautaires. Dafa jëm ci « bajen », doomu baay bu jigéen bu ñu fonk lool ci njaboot yu bare Sénégal, ku ñu mën a wax lépp te wóolu ci ay jafe-jafe bu sutura. Ci loolu la program bi tudde : bajenu gox bu nekk, jigéen la ci gox bi, ku ñu xam te wóolu, ñu jàngal ko ngir mu gunge jigéen ñi ci wérgu-yaram bu reproductive ak bu yaay."
              : "Le programme existe au Sénégal depuis 2009, porté par le ministère de la Santé avec l'appui de partenaires communautaires. Il s'inspire d'une figure familière : la « bajen », la tante paternelle à qui l'on se confie facilement dans beaucoup de familles sénégalaises. C'est de là que vient le nom : chaque Bajenu Gox est une femme de son quartier, connue et digne de confiance, formée pour accompagner les femmes sur les sujets de santé reproductive et maternelle."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>{wo ? 'Lu ñuy def' : 'Ce qu’elles font'}</Text>
        <View style={styles.rolesList}>
          {ROLES.map((role, index) => (
            <View key={index} style={styles.roleCard}>
              <View style={styles.roleIconWrap}>
                <MaterialCommunityIcons name={role.icon} size={20} color={COLORS.deepGreen} />
              </View>
              <Text style={styles.roleText}>{wo ? role.wo : role.fr}</Text>
            </View>
          ))}
        </View>

        <View style={styles.limitCard}>
          <MaterialCommunityIcons name="information-outline" size={20} color={COLORS.copper} />
          <Text style={styles.limitText}>
            {wo
              ? 'Bajenu Gox dafay dimbali ekib wér-gu-yaram bi, du ko wuutu : du docteur, du sage-femme, du def diagnostic walla ordonnance. Jëf ji mooy déglu, xamal te jubbanti ci poste walla centre de santé, rawatina su amee siin bu bees walla xel ñaar.'
              : "Elle complète l'équipe de santé, elle ne la remplace pas : elle n'est ni médecin ni sage-femme, ne pose pas de diagnostic et ne prescrit rien. Son rôle est d'écouter, d'informer et d'orienter vers le poste ou centre de santé — surtout en cas de signe inhabituel ou de doute."}
          </Text>
        </View>

        <View style={styles.howCard}>
          <Text style={styles.howTitle}>
            {wo ? 'Naka nga koy gise ?' : 'Comment joindre celle de ton quartier ?'}
          </Text>
          <Text style={styles.howText}>
            {wo
              ? '1. Demal ci poste walla centre de santé bi gën a jege — ñoo koordone réseau Bajenu Gox bu gox bi te dinañu la jox kontaan bi.\n\n2. Mën nga it laaj ci sa dëkkandoo yi walla ci imam/kilifa gox bi : ku nekk xam na Bajenu Gox bu gox bi.\n\n3. Su aajo amee, Bajenu Gox bi mën na ñëw ba ci sa kër, ci sutura.'
              : "1. Demande au poste ou centre de santé le plus proche : ce sont eux qui coordonnent le réseau des Bajenu Gox du secteur et te mettront en contact.\n\n2. Tu peux aussi demander autour de toi (voisines, responsables du quartier) : la Bajenu Gox est connue de sa communauté.\n\n3. Si besoin, elle peut venir te voir à domicile, en toute discrétion."}
          </Text>
        </View>

        <LocationFinder
          language={language}
          filterTags={['Planning familial', 'Consultations', 'Maternité']}
          headline={
            wo
              ? 'Postes ak centres yi jege — laaj fa Bajenu Gox bu gox bi'
              : 'Postes et centres proches — demandes-y la Bajenu Gox de ton secteur'
          }
        />

        <Pressable
          onPress={() => router.push('/carte' as never)}
          style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Feather name="map-pin" size={16} color={COLORS.white} />
          <Text style={styles.mapButtonText}>
            {wo ? 'Xool kàrt bi bépp' : 'Voir toute la carte des centres'}
          </Text>
        </Pressable>

        <Text style={styles.disclaimer}>
          {wo
            ? 'Xibaar yii ci programme Bajenu Gox, ñu ngi leen di seetaat ak partenaires yi.'
            : 'Les informations sur le programme Bajenu Gox sont en cours de vérification avec nos partenaires communautaires.'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 40, gap: 18 },
  header: { gap: 16 },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerText: { gap: 8 },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.terracotta,
  },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', color: COLORS.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },
  introCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#F4E8DC',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.18)',
    alignItems: 'flex-start',
  },
  introText: { flex: 1, fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  originCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  originText: { fontSize: 13, lineHeight: 21, color: COLORS.cocoa },
  limitCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FDF6EC',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(181,98,42,0.22)',
    alignItems: 'flex-start',
  },
  limitText: { flex: 1, fontSize: 12.5, lineHeight: 19, color: COLORS.cocoa },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.deepGreen,
    fontFamily: Fonts.serif,
  },
  rolesList: { gap: 10 },
  roleCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(26,60,52,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleText: { flex: 1, fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  howCard: {
    backgroundColor: '#EDF3EE',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.14)',
    gap: 10,
  },
  howTitle: { fontSize: 16, fontWeight: '700', color: COLORS.deepGreen },
  howText: { fontSize: 13, lineHeight: 21, color: COLORS.cocoa },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.deepGreen,
    borderRadius: 999,
    paddingVertical: 13,
  },
  mapButtonText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  disclaimer: { fontSize: 11, lineHeight: 16, color: COLORS.terracotta, fontStyle: 'italic', textAlign: 'center' },
  pressed: { opacity: 0.85 },
});
