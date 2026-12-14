import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { LocationFinder } from '../components/article/LocationFinder';
import { useApp } from '../context/appcontext';
import ScreenHeader from '../components/ScreenHeader';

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
    wo: 'Ànd ak jigéen ñi ëmb : xiirtal leen ñu dem consultations prénatales te wasin ci bérébi faju.',
  },
  {
    icon: 'baby-face-outline' as const,
    fr: 'Veiller sur les mères et les nouveau-nés après la naissance (visites à domicile, conseils, vaccination).',
    wo: 'Topp yaay yi ak liir yi ginnaaw wasin (seetsi kër, digal, ñaq / vaccination).',
  },
  {
    icon: 'shield-check-outline' as const,
    fr: "Informer sur les méthodes de contraception disponibles et démonter les idées reçues, pour aider à un choix libre et éclairé — sans jamais l'imposer.",
    wo: 'Xamle méthode contraception yi am te far xalaat yu dul dëgg, ngir dimbali nit ki tànn ci coobare te xam lu muy def, te du ko sëkk mukk.',
  },
  {
    icon: 'scale-bathroom' as const,
    fr: 'Suivre la croissance des tout-petits : repérer les signes de malnutrition et encourager les pesées régulières au poste de santé.',
    wo: 'Topp màggug xale yu ndaw yi : xàmmee màndargay xiif (malnutrition) te xiirtal ñuy natt seen diis saa su ne ci poste de santé.',
  },
  {
    icon: 'needle' as const,
    fr: 'Rappeler les dates du calendrier vaccinal et accompagner les familles au poste de santé le jour de la vaccination.',
    wo: 'Fàttali bési ñaq (calendrier vaccinal) te ànd ak njaboot yi ba poste de santé bésu ñaq bi.',
  },
  {
    icon: 'calendar-clock' as const,
    fr: "Sensibiliser sur l'espacement des naissances : attendre entre deux grossesses protège la santé de la mère et de l'enfant.",
    wo: 'Xamle ci soreel juddu yi : xaar diggante ñaari ëmb day aar wér-gu-yaramu yaay ji ak doom ji.',
  },
  {
    icon: 'account-heart-outline' as const,
    fr: 'Écouter et conseiller les femmes et les adolescentes sur la santé reproductive, sans jugement.',
    wo: 'Déglu te digal jigéen ñi ak janq yi ci wér-gu-yaram ci wàllu jur, te bañ a àtte.',
  },
  {
    icon: 'alert-decagram-outline' as const,
    fr: 'Repérer les signes de danger (saignement, forte fièvre, douleurs inhabituelles) et orienter sans délai vers la structure de santé.',
    wo: 'Xàmmee màndarga yu am musiba (deret, tàngoor bu tar, metit bu wuute ak bu baax) te jubbal ci saa si ci bérébu faju.',
  },
  {
    icon: 'hospital-building' as const,
    fr: "Faire le lien avec le poste ou le centre de santé : orienter, accompagner physiquement si besoin.",
    wo: 'Jokkale ak poste walla centre de santé : jubbal, ànd ak nit ki ba fa su ko soxlaa.',
  },
];

export default function BajenuGoxScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Bajenu Gox" subtitle={wo ? 'Wér-gu-yaramu gox yi' : 'Santé communautaire'} />
        <Text style={styles.subtitle}>
          {wo
            ? '« Ndeyi-dëkk » yi : ay jigéen ñu ñu tàggat, nekk ci gox yi ak ci dëkk yi ngir ànd ak jigéen ñi ak njaboot yi, te duñu fey dara.'
            : 'Les « marraines de quartier » : des femmes relais formées, présentes dans les quartiers et villages pour accompagner les femmes et les familles — gratuitement.'}
        </Text>

        <View style={styles.introCard}>
          <MaterialCommunityIcons name="hand-heart" size={22} color={COLORS.terracotta} />
          <Text style={styles.introText}>
            {wo
              ? 'Programme ministeeru wér-gu-yaram bu Senegaal la : bépp Bajenu Gox, gox bi moo ko tànn, ñu tàggat ko ngir mu jokkale jigéen ñi ak bérébi faju yi. Sutura, déglu ak teggin ñooy ndeyu liggéeyam.'
              : "C'est un programme du ministère de la Santé du Sénégal : chaque Bajenu Gox est choisie par sa communauté et formée pour servir de relais entre les femmes et les structures de santé. Confidentialité, écoute et respect sont au cœur de son rôle."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>{wo ? 'Fu programme bi jóge' : "D'où vient ce programme"}</Text>
        <View style={styles.originCard}>
          <Text style={styles.originText}>
            {wo
              ? "Programme bi am na ci Senegaal li dale ci 2009, ministeeru wér-gu-yaram moo ko yor, ànd ak àndandoo yu gox yi. Mu sukkandiku ci nit ku ñépp xam : « bàjjan » ji, jigéenu baay ji, ki ñuy wóolu ba wax ko lépp ci njaboot yu bari ci Senegaal. Foofu la tur wi jóge : bépp Bajenu Gox jigéen la ju dëkk ci gox bi, ñu xam ko te wóolu ko, ñu tàggat ko ngir mu ànd ak jigéen ñi ci mbiri wér-gu-yaram ci wàllu jur ak ci wàllu yaay."
              : "Le programme existe au Sénégal depuis 2009, porté par le ministère de la Santé avec l'appui de partenaires communautaires. Il s'inspire d'une figure familière : la « bajen », la tante paternelle à qui l'on se confie facilement dans beaucoup de familles sénégalaises. C'est de là que vient le nom : chaque Bajenu Gox est une femme de son quartier, connue et digne de confiance, formée pour accompagner les femmes sur les sujets de santé reproductive et maternelle."}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>{wo ? 'Li ñuy def' : 'Ce qu’elles font'}</Text>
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
              ? 'Mu ngi dolli ci ekibu wér-gu-yaram bi, du ko wuutu : du doktoor, du sage-femme, du def diagnostic te du bind garab. Liggéeyam mooy déglu, xamle ak jubbal ci poste walla centre de santé, rawatina su amee màndarga bu wuute walla sik.'
              : "Elle complète l'équipe de santé, elle ne la remplace pas : elle n'est ni médecin ni sage-femme, ne pose pas de diagnostic et ne prescrit rien. Son rôle est d'écouter, d'informer et d'orienter vers le poste ou centre de santé — surtout en cas de signe inhabituel ou de doute."}
          </Text>
        </View>

        <View style={styles.howCard}>
          <Text style={styles.howTitle}>
            {wo ? 'Naka nga man a jokkoo ak bu sa gox ?' : 'Comment joindre celle de ton quartier ?'}
          </Text>
          <Text style={styles.howText}>
            {wo
              ? '1. Laajal ci poste walla centre de santé bi la gën a jege : ñoo yor lëkkalekaayu Bajenu Gox yu sa wàll te dinañu la jokkale ak moom.\n\n2. Mën nga itam laaj ñi la wër (dëkkandoo yi, njiiti gox bi) : Bajenu Gox bi, gox bi xam na ko.\n\n3. Su ko soxlaa, mën na la seetsi ci sa kër, ci sutura.'
              : "1. Demande au poste ou centre de santé le plus proche : ce sont eux qui coordonnent le réseau des Bajenu Gox du secteur et te mettront en contact.\n\n2. Tu peux aussi demander autour de toi (voisines, responsables du quartier) : la Bajenu Gox est connue de sa communauté.\n\n3. Si besoin, elle peut venir te voir à domicile, en toute discrétion."}
          </Text>
        </View>

        <LocationFinder
          language={language}
          filterTags={['Planning familial', 'Consultations', 'Maternité']}
          headline={
            wo
              ? 'Poste ak centre yi jege : laajal fa Bajenu Gox bu sa wàll'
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
            {wo ? 'Xool kaart bi yépp' : 'Voir toute la carte des centres'}
          </Text>
        </Pressable>

        <Text style={styles.disclaimer}>
          {wo
            ? 'Xibaar yi jëm ci programme Bajenu Gox, ñu ngi leen di wóoralaat ak sunuy àndandoo ci gox yi.'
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
  title: { fontSize: 26, lineHeight: 31, fontWeight: '700', color: COLORS.deepGreen },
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
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.deepGreen,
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
