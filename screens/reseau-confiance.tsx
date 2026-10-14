import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { useSecureCollection } from '../hooks/useSecureCollection';
import { confirmAction, notify } from '../utils/confirm';
import {
  MAX_TRUSTED_CONTACTS,
  TRUSTED_CONTACTS_KEY,
  addContact,
  buildContact,
  parseContacts,
  smsUrl,
  telUrl,
  type TrustedContact,
} from '../utils/trustedContacts';

export default function ReseauConfianceScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const { items: contacts, update } = useSecureCollection<TrustedContact>(TRUSTED_CONTACTS_KEY, parseContacts);
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [relation, setRelation] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const full = contacts.length >= MAX_TRUSTED_CONTACTS;

  const handleAdd = () => {
    const contact = buildContact({ name, phone, relation });
    if (!contact) {
      setError(wo ? 'Bindal tur ak nimero bu baax.' : 'Indique un prénom et un numéro valide.');
      return;
    }
    update((list) => addContact(list, contact));
    setName('');
    setPhone('');
    setRelation('');
    setError(null);
  };

  const open = async (url: string) => {
    const ok = await Linking.canOpenURL(url).catch(() => false);
    if (ok) await Linking.openURL(url);
    else notify('SaxalWér', wo ? 'Téléphone bii mënul ubbi lii.' : "Cet appareil ne peut pas ouvrir ce lien.");
  };

  const handleRemove = async (contact: TrustedContact) => {
    const confirmed = await confirmAction({
      title: wo ? `Far ${contact.name} ?` : `Retirer ${contact.name} ?`,
      message: wo ? 'Dina far ci sa téléphone rekk.' : 'Ce contact est seulement retiré de ton téléphone.',
      confirmLabel: wo ? 'Far' : 'Retirer',
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
    });
    if (confirmed) update((list) => list.filter((c) => c.id !== contact.id));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama mbooloo mu ma wóolu' : 'Mon réseau de confiance'}</Text>
        <Text style={styles.subtitle}>
          {wo
            ? `Ba ${MAX_TRUSTED_CONTACTS} nit yu la wóolu, ngir woo leen walla yónnee leen bataaxal ci benn yoon. Dañuy des ci sa téléphone rekk.`
            : `Jusqu'à ${MAX_TRUSTED_CONTACTS} proches choisis, à appeler ou à prévenir en un geste. Ils restent uniquement sur ton téléphone.`}
        </Text>

        {contacts.map((c) => (
          <View key={c.id} style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{c.name.slice(0, 1).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{c.name}</Text>
                <Text style={styles.meta}>{c.relation ? `${c.relation} · ${c.phone}` : c.phone}</Text>
              </View>
              <Pressable onPress={() => handleRemove(c)} hitSlop={8} accessibilityRole="button" accessibilityLabel={wo ? 'Far' : 'Retirer'}>
                <Feather name="trash-2" size={16} color={colors.mutedText} />
              </Pressable>
            </View>
            <View style={styles.actions}>
              <Pressable style={styles.action} onPress={() => open(telUrl(c))} accessibilityRole="button">
                <Feather name="phone" size={15} color={colors.white} />
                <Text style={styles.actionText}>{wo ? 'Woo' : 'Appeler'}</Text>
              </Pressable>
              <Pressable style={[styles.action, styles.actionAlt]} onPress={() => open(smsUrl(c, wo, Platform.OS === 'ios'))} accessibilityRole="button">
                <Feather name="message-circle" size={15} color={colors.deepGreen} />
                <Text style={[styles.actionText, styles.actionTextAlt]}>{wo ? '« Woo ma »' : '« Rappelle-moi »'}</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {!full ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>{wo ? 'Yokk benn nit' : 'Ajouter une personne'}</Text>
            <TextInput value={name} onChangeText={setName} placeholder={wo ? 'Tur' : 'Prénom'} placeholderTextColor={colors.mutedText} style={styles.input} />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder={wo ? 'Nimero (misaal : 77 123 45 67)' : 'Numéro (ex. : 77 123 45 67)'}
              placeholderTextColor={colors.mutedText}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <TextInput
              value={relation}
              onChangeText={setRelation}
              placeholder={wo ? 'Ki mooy kan ? (bu la neexee)' : 'Qui est-ce ? (facultatif : sœur, amie…)'}
              placeholderTextColor={colors.mutedText}
              style={styles.input}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable onPress={handleAdd} style={styles.primaryButton} accessibilityRole="button">
              <Text style={styles.primaryButtonText}>{wo ? 'Yokk' : 'Ajouter'}</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.note}>
          {wo
            ? 'Bataaxal « Woo ma » bi waxul lu tax : sa mbokk dina gis rekk ne bëgg nga mu woo la.'
            : 'Le message « Rappelle-moi » ne dit rien de la raison : ta proche voit seulement que tu aimerais qu’elle t’appelle.'}
        </Text>

        <View style={styles.helpCard}>
          <MaterialCommunityIcons name="account-group-outline" size={20} color={colors.deepGreen} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.helpText}>
              {wo
                ? 'Amul ku la wóolu ci sa wet ? Benn Bajenu Gox mën na la déglu te àndal la.'
                : "Personne de confiance autour de toi ? Une Bajenu Gox peut t'écouter et t'accompagner."}
            </Text>
            <Pressable onPress={() => router.push('/bajenu-gox' as never)} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>{wo ? 'Xam Bajenu Gox yi' : 'Découvrir les Bajenu Gox'}</Text>
              <Feather name="arrow-right" size={14} color={colors.copper} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  title: { fontFamily: Fonts.serif, fontSize: 30, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.mutedText },
  sectionTitle: { fontFamily: Fonts.serif, fontSize: 20, fontWeight: '700', color: colors.deepGreen },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.deepGreen, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.beige, fontWeight: '700', fontSize: 16 },
  name: { fontSize: 16, fontWeight: '700', color: colors.cocoa },
  meta: { fontSize: 13, color: colors.mutedText, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.deepGreen, borderRadius: 999, paddingVertical: 10 },
  actionAlt: { backgroundColor: colors.linen, borderWidth: 1, borderColor: colors.border },
  actionText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  actionTextAlt: { color: colors.deepGreen },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.cocoa, backgroundColor: colors.linen },
  error: { fontSize: 13, color: colors.terracotta },
  primaryButton: { backgroundColor: colors.terracotta, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  primaryButtonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  note: { fontSize: 13, lineHeight: 19, color: colors.mutedText },
  helpCard: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(26,60,52,0.06)', borderRadius: 16, padding: 14 },
  helpText: { fontSize: 14, lineHeight: 20, color: colors.cocoa },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  linkText: { fontSize: 13, fontWeight: '600', color: colors.copper },
});
