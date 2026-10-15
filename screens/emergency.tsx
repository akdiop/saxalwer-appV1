import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { notify } from '../utils/confirm';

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
// victimes de violences, « Wallu Allo 116 ») ; COUS (cousenegal.sn, 24 h/24).
// Non repris faute de source officielle concordante : numéro vert police,
// 800 00 50 50, centre antipoison, pharmacies de garde, SAMU social.
const CONTACTS: Contact[] = [
  {
    name: 'SAMU National',
    nameWo: 'SAMU',
    number: '1515',
    tel: 'tel:1515',
    descFr: 'Urgences médicales, transport médicalisé.',
    descWo: 'Jamp ci wér-gu-yaram, yóbbu ci loppitaan.',
  },
  {
    name: 'Sapeurs-pompiers',
    nameWo: 'Sapëur-pompier',
    number: '18',
    tel: 'tel:18',
    descFr: 'Incendies, accidents, inondations, secours aux victimes.',
    descWo: 'Safara, aksida, ndox mu bari, dimbali ñi gaañu.',
  },
  {
    name: 'Police secours',
    nameWo: 'Police',
    number: '17',
    tel: 'tel:17',
    descFr: 'Agressions, vols, danger immédiat.',
    descWo: 'Song, sàcc, njàqare ci saa si.',
  },
  {
    name: 'Gendarmerie nationale',
    nameWo: 'Gendarmerie',
    number: '123',
    tel: 'tel:123',
    descFr: 'Appel gratuit. Aussi : 800 00 20 20. Zones rurales et périurbaines.',
    descWo: 'Woote bu amul fay. Itam : 800 00 20 20. Ci àll yi ak ci wetu dëkk yu mag yi.',
  },
  {
    name: 'Allô 116 — violences',
    nameWo: 'Allô 116 — fitna',
    number: '116',
    tel: 'tel:116',
    descFr: 'Écoute et orientation des femmes et des jeunes victimes de violences. Aussi pour un enfant en danger. Gratuit.',
    descWo: 'Déglu ak jubbanti jigéen ñi ak ndaw ñi ñu def fitna. Itam ngir xale bu nekk ci njàqare. Amul fay.',
  },
];

const OTHER_CONTACTS: Contact[] = [
  {
    name: 'COUS — urgences sanitaires',
    nameWo: 'COUS — jamp ci wér-gu-yaram',
    number: '76 541 92 92',
    tel: 'tel:+221765419292',
    descFr: 'Signaler une alerte sanitaire (épidémie, intoxication collective). 24 h/24.',
    descWo: 'Xamle benn njàqare ci wér-gu-yaram (feebar buy wasaare). 24 waxtu ci 24.',
  },
];

const CALL_TIPS = {
  fr: ['Ton nom', 'Ta localisation exacte', 'Ce qui se passe', 'L’état des personnes concernées', 'Un numéro pour te rappeler'],
  wo: ['Sa tur', 'Fu nga nekk, bu leer', 'Li xew', 'Ni ñi ci nekk tollu', 'Benn limu telefon ngir ñu woo la'],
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
        wo ? 'Manul ubbi woote bi ci appareil bii.' : "Impossible de lancer l'appel sur cet appareil."
      );
      return;
    }

    await Linking.openURL(tel);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel={wo ? 'Dellu' : 'Retour'}>
          <Feather name="chevron-left" size={22} color={COLORS.deepGreen} />
        </Pressable>

        <Text style={styles.eyebrow}>{wo ? 'Jamp ci Senegaal' : 'Urgence Sénégal'}</Text>
        <Text style={styles.title}>{wo ? 'Ndimbal bu gaaw' : 'Consulter sans attendre'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? 'Su la yaram jaaxalee walla xaalis bu metti amee, demal ci structure de santé bu gëna jege walla wooteel numéro urgence.'
            : 'En cas de danger immédiat ou de symptôme inquiétant, rends-toi dans la structure de santé la plus proche ou appelle un numéro d’urgence.'}
        </Text>

        <View style={styles.notice}>
          <Feather name="alert-triangle" size={20} color={COLORS.red} />
          <Text style={styles.noticeText}>
            {wo
              ? 'SaxalWér dafay jox xibaar ak jubluwaay. App bi du wuutu benn xayma ak doktoor.'
              : 'SaxalWér fournit une information éducative et une orientation. L’application ne remplace pas une consultation médicale.'}
          </Text>
        </View>

        {CONTACTS.map((contact) => (
          <ContactCard key={contact.number} contact={contact} wo={wo} onCall={callContact} />
        ))}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{wo ? 'Bu ngay woo, wax' : 'Quand tu appelles, dis'}</Text>
          {(wo ? CALL_TIPS.wo : CALL_TIPS.fr).map((tip) => (
            <Text key={tip} style={styles.infoText}>• {tip}</Text>
          ))}
        </View>

        <Text style={styles.sectionLabel}>{wo ? 'Yeneen limu' : 'Autres numéros utiles'}</Text>
        {OTHER_CONTACTS.map((contact) => (
          <ContactCard key={contact.number} contact={contact} wo={wo} onCall={callContact} />
        ))}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{wo ? 'Foo mën a dem' : 'Où consulter'}</Text>
          <Text style={styles.infoText}>
            {wo
              ? 'Hôpital yi, centre de santé yi, poste de santé yi, maternité yi ak bérab gynécologie yi ci Senegaal.'
              : 'Hôpitaux, centres de santé, postes de santé, maternités et services gynécologiques au Sénégal.'}
          </Text>
          <Pressable style={styles.secondaryButton} onPress={() => router.push('/carte' as never)}>
            <Feather name="map-pin" size={16} color={COLORS.deepGreen} />
            <Text style={styles.secondaryButtonText}>{wo ? 'Xool centres yi' : 'Voir les centres de santé'}</Text>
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
  title: { fontSize: 32, lineHeight: 38, fontWeight: '800', color: COLORS.deepGreen, fontFamily: Fonts.serif },
  subtitle: { fontSize: 15, lineHeight: 23, color: COLORS.cocoa },
  notice: { flexDirection: 'row', gap: 12, borderRadius: 20, padding: 16, backgroundColor: '#FFF1E7', borderWidth: 1, borderColor: 'rgba(184,50,39,0.18)' },
  noticeText: { flex: 1, fontSize: 13.5, lineHeight: 20, color: COLORS.cocoa },
  card: { borderRadius: 22, padding: 18, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  contactName: { fontSize: 18, fontWeight: '800', color: COLORS.deepGreen },
  number: { fontSize: 30, lineHeight: 36, fontWeight: '900', color: COLORS.red, letterSpacing: 0.5 },
  contactDesc: { fontSize: 14, lineHeight: 20, color: COLORS.cocoa, marginTop: 4 },
  sectionLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', color: COLORS.terracotta, marginTop: 6 },
  callPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: COLORS.red },
  callText: { color: COLORS.white, fontWeight: '800', fontSize: 13 },
  infoCard: { borderRadius: 22, padding: 18, backgroundColor: '#FFF9F1', borderWidth: 1, borderColor: COLORS.border, gap: 10 },
  infoTitle: { fontSize: 19, fontWeight: '800', color: COLORS.deepGreen },
  infoText: { fontSize: 14, lineHeight: 22, color: COLORS.cocoa },
  secondaryButton: { marginTop: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 12, backgroundColor: '#EEF3F0', borderWidth: 1, borderColor: 'rgba(26,60,52,0.14)' },
  secondaryButtonText: { fontSize: 14, fontWeight: '800', color: COLORS.deepGreen },
});
