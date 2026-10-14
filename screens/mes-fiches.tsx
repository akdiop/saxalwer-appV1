import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { Fonts } from '../constants/theme';
import { useApp } from '../context/appcontext';
import { confirmAction, notify } from '../utils/confirm';
import {
  ficheToHtml,
  ficheToText,
  listMyFiches,
  removeMyFiche,
  type MyFiche,
} from '../utils/myFiches';

const COLORS = {
  beige: '#F5F1E6',
  card: '#FFF9F1',
  white: '#FFFFFF',
  deepGreen: '#1A3C34',
  terracotta: '#A65D40',
  copper: '#B5622A',
  cocoa: '#4A2F27',
  border: '#E8DCCB',
};

export default function MesFichesScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const [fiches, setFiches] = React.useState<MyFiche[]>([]);
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  const reload = React.useCallback(() => {
    void listMyFiches().then(setFiches);
  }, []);

  React.useEffect(reload, [reload]);

  const handleShare = async (fiche: MyFiche) => {
    try {
      await Share.share({ message: ficheToText(fiche), title: fiche.title });
    } catch {
      notify(wo ? 'Séddoo' : 'Partage', wo ? 'Manul a séddoo ci appareil bii.' : 'Impossible de partager sur cet appareil.');
    }
  };

  const handleExportPdf = (fiche: MyFiche) => {
    // Sur web : fenêtre imprimable → « Enregistrer en PDF » du navigateur.
    // Sur mobile, le partage texte reste le canal d'export.
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(ficheToHtml(fiche));
        win.document.close();
        return;
      }
    }
    void handleShare(fiche);
  };

  const handleDelete = async (fiche: MyFiche) => {
    const confirmed = await confirmAction({
      title: wo ? 'Far fiche bii ?' : 'Supprimer cette fiche ?',
      message: fiche.title,
      confirmLabel: wo ? 'Far' : 'Supprimer',
      cancelLabel: wo ? 'Bàyyi' : 'Annuler',
      destructive: true,
    });
    if (confirmed) {
      await removeMyFiche(fiche.id);
      reload();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={wo ? 'Delluwaat' : 'Retour'}
          >
            <Feather name="arrow-left" size={18} color={COLORS.deepGreen} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>{wo ? 'Sama bérab' : 'Mon espace'}</Text>
            <Text style={styles.title}>{wo ? 'Sama fiches' : 'Mes fiches'}</Text>
            <Text style={styles.subtitle}>
              {wo
                ? 'Fiches yu woyof yi nga sos jóge ci artikal yi — ngir jàngaat, séddoo walla print bala benn consultation.'
                : 'Les fiches synthétiques que tu as créées depuis les articles — à relire, partager ou imprimer avant une consultation.'}
            </Text>
          </View>
        </View>

        {fiches.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="file-star-outline" size={34} color={COLORS.copper} />
            <Text style={styles.emptyTitle}>{wo ? 'Amul benn fiche fii léegi' : 'Aucune fiche pour l’instant'}</Text>
            <Text style={styles.emptyText}>
              {wo
                ? 'Ubbi benn artikal ci bibliotheque bi te bësal « Sos sama fiche bu woyof » : dina feeñ fii.'
                : 'Ouvre un article de la bibliothèque et appuie sur « Créer ma fiche synthétique » : elle apparaîtra ici.'}
            </Text>
            <Pressable
              onPress={() => router.push('/bibliotheque' as never)}
              style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
            >
              <Text style={styles.emptyButtonText}>{wo ? 'Seetlu bibliotheque bi' : 'Explorer la bibliothèque'}</Text>
            </Pressable>
          </View>
        ) : (
          fiches.map((fiche) => {
            const expanded = expandedId === fiche.id;
            return (
              <View key={fiche.id} style={styles.ficheCard}>
                <Pressable
                  onPress={() => setExpandedId(expanded ? null : fiche.id)}
                  style={styles.ficheHeader}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fichePill}>{fiche.pill}</Text>
                    <Text style={styles.ficheTitle}>{fiche.title}</Text>
                    <Text style={styles.ficheDate}>
                      {new Date(fiche.createdAt).toLocaleDateString(wo ? 'fr-SN' : 'fr-FR')}
                    </Text>
                  </View>
                  <Feather
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={COLORS.copper}
                  />
                </Pressable>

                {expanded ? (
                  <View style={styles.ficheBody}>
                    <Text style={styles.ficheIntro}>{fiche.intro}</Text>
                    <Text style={styles.ficheSection}>{wo ? 'LU AM SOLO' : 'L’ESSENTIEL'}</Text>
                    {fiche.points.map((point, index) => (
                      <View key={index} style={styles.pointRow}>
                        <Text style={styles.pointBullet}>•</Text>
                        <Text style={styles.pointText}>{point}</Text>
                      </View>
                    ))}
                    {fiche.retain ? (
                      <View style={styles.retainBox}>
                        <Text style={styles.retainLabel}>{wo ? 'Bàyyi ci xol' : 'À retenir'}</Text>
                        <Text style={styles.retainText}>{fiche.retain}</Text>
                      </View>
                    ) : null}
                    {fiche.consult ? (
                      <View style={styles.consultBox}>
                        <Text style={styles.consultLabel}>{wo ? 'Kañ nga wara wër doktoor ?' : 'Quand consulter ?'}</Text>
                        <Text style={styles.consultText}>{fiche.consult}</Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                <View style={styles.ficheActions}>
                  <Pressable
                    onPress={() => handleShare(fiche)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                  >
                    <Feather name="share-2" size={14} color={COLORS.deepGreen} />
                    <Text style={styles.actionText}>{wo ? 'Séddoo' : 'Partager'}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleExportPdf(fiche)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                  >
                    <Feather name="printer" size={14} color={COLORS.deepGreen} />
                    <Text style={styles.actionText}>
                      {Platform.OS === 'web' ? 'PDF / Imprimer' : (wo ? 'Yebal' : 'Exporter')}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => router.push(`/bibliotheque/${fiche.articleId}` as never)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                  >
                    <Feather name="book-open" size={14} color={COLORS.deepGreen} />
                    <Text style={styles.actionText}>{wo ? 'Artikal' : 'Article'}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(fiche)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={wo ? 'Dindi fiche bi' : 'Supprimer cette fiche'}
                  >
                    <Feather name="trash-2" size={14} color={COLORS.terracotta} />
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.beige },
  content: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 40, gap: 14 },
  header: { gap: 16, marginBottom: 4 },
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
  emptyCard: {
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 26,
  },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.deepGreen },
  emptyText: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa, textAlign: 'center' },
  emptyButton: {
    marginTop: 6,
    backgroundColor: COLORS.deepGreen,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  emptyButtonText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  ficheCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 10,
  },
  ficheHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fichePill: {
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.copper,
    backgroundColor: 'rgba(181,98,42,0.10)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  ficheTitle: { fontSize: 16, fontWeight: '700', color: COLORS.deepGreen, lineHeight: 22 },
  ficheDate: { fontSize: 11, color: 'rgba(74,47,39,0.72)', marginTop: 3 },
  ficheBody: { gap: 8 },
  ficheIntro: { fontSize: 13, lineHeight: 20, color: COLORS.cocoa },
  ficheSection: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: COLORS.copper,
    marginTop: 4,
  },
  pointRow: { flexDirection: 'row', gap: 8 },
  pointBullet: { color: COLORS.copper, fontSize: 13, lineHeight: 19 },
  pointText: { flex: 1, fontSize: 13, lineHeight: 19, color: COLORS.cocoa },
  retainBox: {
    backgroundColor: COLORS.deepGreen,
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
  },
  retainLabel: { color: COLORS.beige, fontSize: 11, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
  retainText: { color: COLORS.beige, fontSize: 13, lineHeight: 19 },
  consultBox: {
    backgroundColor: COLORS.beige,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.copper,
    borderRadius: 10,
    padding: 12,
  },
  consultLabel: { color: COLORS.copper, fontSize: 11, fontWeight: '700', marginBottom: 4, textTransform: 'uppercase' },
  consultText: { color: COLORS.cocoa, fontSize: 13, lineHeight: 19 },
  ficheActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionText: { fontSize: 12, fontWeight: '600', color: COLORS.deepGreen },
  pressed: { opacity: 0.85 },
});
