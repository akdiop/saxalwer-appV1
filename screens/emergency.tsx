import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { useApp } from '../context/appcontext';
import { notify } from '../utils/confirm';
import ScreenHeader from '../components/ScreenHeader';

const COLORS = {
  beige: '#F5F1E6',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  cocoa: '#4A2F27',
  red: '#B83227',
  border: '#E8DCCB',
};

type Contact = { name: string; nameWo: string; number: string; tel: string; descFr: string; descWo: string };

// Numéros vérifiés (octobre 2026) : SAMU, pompiers, police ; gendarmerie
// (123, gratuit, et 800 00 20 20, communiqué de la Gendarmerie) ; Allô 116
// (Centre Ginddi, ministère de la Famille : enfants en danger et écoute des
// victimes de violences, « Wallu Allo 116 »).
// Non repris faute de source officielle concordante : numéro vert police,
// 800 00 50 50, centre antipoison, pharmacies de garde, SAMU social.
const CONTACTS: Contact[] = [
  {
    name: 'SAMU National',
    nameWo: 'SAMU National',
    number: '1515',
    tel: 'tel:1515',
    descFr: 'Urgences médicales, transport médicalisé.',
    descWo: 'Lu jamp ci wàllu wér-gu-yaram, yóbbu ci opitaal ak oto bu am jumtukaayi paj.',
  },
  {
    name: 'Sapeurs-pompiers',
    nameWo: 'Sapeurs-pompiers',
    number: '18',
    tel: 'tel:18',
    descFr: 'Incendies, accidents, inondations, secours aux victimes.',
    descWo: 'Safara, aksidan, mbënn, dimbali ñi gaañu.',
  },
  {
    name: 'Police secours',
    nameWo: 'Police secours (alkaati)',
    number: '17',
    tel: 'tel:17',
    descFr: 'Agressions, vols, danger immédiat.',
    descWo: 'Song, sàcc, musiba ci saa si.',
  },
  {
    name: 'Gendarmerie nationale',
    nameWo: 'Gendarmerie nationale',
    number: '123',
    tel: 'tel:123',
    descFr: 'Appel gratuit. Aussi : 800 00 20 20. Zones rurales et périurbaines.',
    descWo: 'Woote bu dul fay. Itam : 800 00 20 20. Ci àll bi ak ci wetu dëkk yu mag yi.',
  },
  {
    name: 'Allô 116 — violences',
    nameWo: 'Allô 116 : fitna (violences)',
    number: '116',
    tel: 'tel:116',
    descFr: 'Écoute et orientation des femmes et des jeunes victimes de violences. Aussi pour un enfant en danger. Gratuit.',
    descWo: 'Déglu ak jubbal jigéen ñi ak ndaw ñi ñu def fitna. Itam ngir xale bu nekk ci musiba. Du fey dara.',
  },
];

const CALL_TIPS = {
  fr: ['Ton nom', 'Ta localisation exacte', 'Ce qui se passe', 'L’état des personnes concernées', 'Un numéro pour te rappeler'],
  wo: ['Sa tur', 'Fi nga nekk, bu leer', 'Li xew', 'Ni ñi ci laalu tollu', 'Ab nimero ngir ñu man laa woowaat'],
};

function ContactCard({ contact, wo, onCall }: { contact: Contact; wo: boolean; onCall: (tel: string) => Promise<void> }) {
  const name = wo ? contact.nameWo : contact.name;
  return (
    <Pressable
      style={styles.card}
      onPress={() => void onCall(contact.tel)}
      accessibilityRole="button"
      accessibilityLabel={`${wo ? 'Woo' : 'Appeler'} ${name}, ${contact.number}`}
    >
      <View style={{ flex: 1, paddingRight: 10 }}>
        <Text style={styles.contactName}>{name}</Text>
        <Text style={styles.number}>{contact.number}</Text>
        <Text style={styles.contactDesc}>{wo ? contact.descWo : contact.descFr}</Text>
      </View>
      <View style={styles.callPill}>
        <Feather name="phone" size={16} color={COLORS.white} />
        <Text style={styles.callText}>{wo ? 'Woo' : 'Appeler'}</Text>
      </View>
    </Pressable>
  );
}

export default function EmergencyScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';

  const callContact = async (tel: string) => {
    const supported = await Linking.canOpenURL(tel);

    if (!supported) {
      notify(
        'SaxalWér',
        wo ? 'Mënunu woo ci telefon bii.' : "Impossible de lancer l'appel sur cet appareil."
      );
      return;
    }

    await Linking.openURL(tel);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title={wo ? 'Seeti doktoor te bañ a xaar' : 'Consulter sans attendre'}
          subtitle={wo ? 'Lu jamp ci Senegaal' : 'Urgence Sénégal'}
        />
        <Text style={styles.subtitle}>
          {wo
            ? 'Su fekkee musiba la ci saa si walla ab màndarga bu la jaaxal, demal ci bérébu faju bi la gën a jege walla woo ab nimero bu jamp.'
            : 'En cas de danger immédiat ou de symptôme inquiétant, rends-toi dans la structure de santé la plus proche ou appelle un numéro d’urgence.'}
        </Text>

        <View style={styles.notice}>
          <Feather name="alert-triangle" size={20} color={COLORS.red} />
          <Text style={styles.noticeText}>
            {wo
              ? 'SaxalWér day xamle te jubbal. App bi du wuutu consultation.'
              : 'SaxalWér fournit une information éducative et une orientation. L’application ne remplace pas une consultation médicale.'}
          </Text>
        </View>

        {CONTACTS.map((contact) => (
          <ContactCard key={contact.number} contact={contact} wo={wo} onCall={callContact} />
        ))}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{wo ? 'Bu ngay woo, waxal' : 'Quand tu appelles, dis'}</Text>
          {(wo ? CALL_TIPS.wo : CALL_TIPS.fr).map((tip) => (
            <Text key={tip} style={styles.infoText}>• {tip}</Text>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{wo ? 'Fu ngay seeti doktoor' : 'Où consulter'}</Text>
          <Text style={styles.infoText}>
            {wo
              ? 'Opitaal yi, centre de santé yi, poste de santé yi, maternité yi ak service gynécologie yi ci Senegaal.'
              : 'Hôpitaux, centres de santé, postes de santé, maternités et services gynécologiques au Sénégal.'}
          </Text>
          <Pressable style={styles.secondaryButton} onPress={() => router.push('/carte' as never)}>
            <Feather name="map-pin" size={16} color={COLORS.deepGreen} />
            <Text style={styles.secondaryButtonText}>{wo ? 'Xool bérébi faju yi' : 'Voir les centres de santé'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 44, gap: 16 },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, marginBottom: 8 },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', color: COLORS.terracotta },
  title: { fontSize: 26, lineHeight: 31, fontWeight: '800', color: COLORS.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 23, color: COLORS.cocoa },
  notice: { flexDirection: 'row', gap: 12, borderRadius: 20, padding: 16, backgroundColor: '#FFF1E7', borderWidth: 1, borderColor: 'rgba(184,50,39,0.18)' },
  noticeText: { flex: 1, fontSize: 13.5, lineHeight: 20, color: COLORS.cocoa },
  card: { borderRadius: 22, padding: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  contactName: { fontSize: 16, fontWeight: '800', color: COLORS.deepGreen },
  number: { fontSize: 26, lineHeight: 31, fontWeight: '900', color: COLORS.red, letterSpacing: 0.5 },
  contactDesc: { fontSize: 14, lineHeight: 20, color: COLORS.cocoa, marginTop: 4 },
  callPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: COLORS.red },
  callText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  infoCard: { borderRadius: 22, padding: 18, backgroundColor: '#FFF9F1', borderWidth: 1, borderColor: COLORS.border, gap: 10 },
  infoTitle: { fontSize: 17, fontWeight: '800', color: COLORS.deepGreen },
  infoText: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },
  secondaryButton: { marginTop: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 12, backgroundColor: '#EEF3F0', borderWidth: 1, borderColor: 'rgba(26,60,52,0.14)' },
  secondaryButtonText: { fontSize: 14, fontWeight: '800', color: COLORS.deepGreen },
});
