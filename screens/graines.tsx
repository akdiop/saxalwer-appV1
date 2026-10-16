import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import AchievementsSection from '../components/AchievementsSection';
import BackButton from '../components/BackButton';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { useSeeds } from '../context/SeedsContext';
import { fetchOpenDraw, type RaffleDraw } from '../utils/raffleApi';
import { LEVELS, MAX_TICKETS_PER_DRAW, SEED_RULES, TICKET_COST, type SeedAction } from '../utils/seeds';

const formatDay = (day: string, wo: boolean) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(wo ? 'fr-SN' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

type Mission = { action: SeedAction; icon: keyof typeof MaterialCommunityIcons.glyphMap; fr: string; wo: string; limitFr: string; limitWo: string };

const MISSIONS: Mission[] = [
  { action: 'article_read', icon: 'book-open-variant', fr: "Lire un article jusqu'au bout", wo: 'Jàng ab article ba mu jeex', limitFr: 'Une fois par article', limitWo: 'Benn yoon ci article' },
  { action: 'audio_completed', icon: 'headphones', fr: 'Écouter un article ou une piste audio', wo: 'Déglu article walla audio', limitFr: 'Une fois par contenu', limitWo: 'Benn yoon ci lu nekk' },
  { action: 'quiz_answer', icon: 'help-circle-outline', fr: 'Répondre à une nouvelle question de quiz', wo: 'Tontu ab laaj bu bees ci quiz', limitFr: 'Une fois par question', limitWo: 'Benn yoon ci laaj' },
  { action: 'glossary_term', icon: 'alphabetical-variant', fr: 'Découvrir un mot du glossaire', wo: 'Gis ab baat ci glossaire', limitFr: 'Une fois par mot', limitWo: 'Benn yoon ci baat' },
  { action: 'rubric_discovered', icon: 'compass-outline', fr: 'Explorer une rubrique (carte, jeux, glossaire…)', wo: 'Seet ab rubrique (carte, jeux, glossaire…)', limitFr: 'Une fois par rubrique', limitWo: 'Benn yoon ci rubrique' },
  { action: 'streak_week', icon: 'calendar-check', fr: 'Revenir 7 jours d’affilée', wo: 'Dellusi 7 fan yu toppante', limitFr: 'Une fois par semaine', limitWo: 'Benn yoon ci ayu-bés' },
  { action: 'profile_complete', icon: 'account-check-outline', fr: 'Compléter mon profil (prénom, date de naissance)', wo: 'Mottali sama profil (tur, bésu juddu)', limitFr: 'Une fois', limitWo: 'Benn yoon' },
  { action: 'onboarding', icon: 'flag-checkered', fr: "Terminer l'accueil de l'application", wo: 'Jeexal ndoorte app bi', limitFr: 'Une fois', limitWo: 'Benn yoon' },
  { action: 'feedback', icon: 'message-reply-text-outline', fr: "Donner mon avis sur l'application", wo: 'Joxe sama xalaat ci app bi', limitFr: 'Une fois par mois', limitWo: 'Benn yoon ci weer' },
];

export default function GrainesScreen() {
  const { language } = useApp();
  const wo = language === 'wo';
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton />
        <Text style={styles.title}>{wo ? 'Sama jiwu' : 'Mes graines'}</Text>
        <GrainesBody />
      </ScrollView>
    </SafeAreaView>
  );
}

/** Contenu du programme Graines, aussi affiché dans l'onglet de SamaWér. */
export function GrainesBody() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const seeds = useSeeds();
  const [draw, setDraw] = React.useState<RaffleDraw | null>(null);
  const [loadingDraw, setLoadingDraw] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchOpenDraw()
      .catch(() => null)
      .then((d) => {
        if (!active) return;
        setDraw(d);
        setLoadingDraw(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { current, next, toNext, progress } = seeds.level;
  const tickets = draw ? seeds.ticketsFor(draw.id) : 0;
  const canBuy = Boolean(draw) && seeds.balance >= TICKET_COST && tickets < MAX_TICKETS_PER_DRAW && !busy;

  const handleBuy = async () => {
    if (!draw || !canBuy) return;
    setBusy(true);
    setMessage(null);
    const result = await seeds.buyTicket(draw.id);
    if (result !== null) {
      const { count, synced } = result;
      setMessage(
        synced
          ? wo
            ? `Ticket am na ! Am nga ${count} ticket ci bant bii.`
            : `Ticket obtenu ! Tu as ${count} ticket${count > 1 ? 's' : ''} pour ce tirage.`
          : wo
            ? 'Ticket bi denc nañu ko ci sa téléphone ; dinañu ko yónnee ci boppam bu internet dellusee.'
            : 'Ticket enregistré sur ton téléphone ; il sera transmis automatiquement dès le retour de la connexion.'
      );
    }
    setBusy(false);
  };

  return (
    <View style={styles.body}>
      <Text style={styles.subtitle}>
        {wo
          ? 'Jàng, seet te bokk : saa yoo ko defee, say jiwu dañuy sax. Dañu leen di denc ci sa téléphone rekk.'
          : 'Apprends, explore, participe : chaque action fait pousser tes graines. Elles restent sur ton téléphone.'}
      </Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{wo ? 'Sa jiwu' : 'Ton solde'}</Text>
        <Text style={styles.balanceValue}>{seeds.ready ? seeds.balance : '…'}</Text>
        <View style={styles.levelRow}>
          <Text style={styles.levelText}>{wo ? current.wo : `Niveau ${current.fr}`}</Text>
          {next ? (
            <Text style={styles.levelText}>
              {wo ? `${toNext} ba ${next.wo}` : `${toNext} avant ${next.fr}`}
            </Text>
          ) : null}
        </View>
        <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
          <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
        {seeds.expiresOn ? (
          <Text style={styles.expiry}>
            {wo
              ? `Say jiwu dañuy dee ${formatDay(seeds.expiresOn, wo)} su nga amul jiwu bu bees. Jiwu bu nekk dafay yokk 3 weer.`
              : `Valables jusqu'au ${formatDay(seeds.expiresOn, wo)}. Chaque graine gagnée prolonge la validité de 3 mois.`}
          </Text>
        ) : null}
        <View style={styles.levelsRow}>
          {LEVELS.map((l) => (
            <Text key={l.id} style={[styles.levelChip, seeds.earned >= l.min && styles.levelChipOn]}>
              {wo ? l.wo : l.fr}
            </Text>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>{wo ? 'Jëfandikoo say jiwu' : 'Utiliser mes graines'}</Text>
      <View style={styles.rewardCard}>
        <View style={styles.rewardHead}>
          <MaterialCommunityIcons name="ticket-outline" size={22} color={colors.terracotta} />
          <View style={{ flex: 1 }}>
            <Text style={styles.rewardTitle}>
              {wo ? '1 ticket ngir bant bu weer wi' : '1 ticket pour le tirage du mois'}
            </Text>
            <Text style={styles.rewardSub}>
              {loadingDraw
                ? wo ? 'Yegsi…' : 'Chargement…'
                : draw
                  ? `${wo ? draw.prizeWo ?? draw.prizeFr : draw.prizeFr} · ${tickets}/${MAX_TICKETS_PER_DRAW} ticket${tickets > 1 ? 's' : ''}`
                  : wo
                    ? 'Amul bant bu ubbeeku leegi. Ñëwal ci kanam !'
                    : 'Pas de tirage ouvert pour le moment. Reviens bientôt !'}
            </Text>
          </View>
          <Text style={styles.rewardCost}>{TICKET_COST}</Text>
        </View>
        <Pressable
          onPress={handleBuy}
          disabled={!canBuy}
          style={[styles.buyButton, !canBuy && styles.buyButtonDisabled]}
          accessibilityRole="button"
        >
          {busy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buyButtonText}>
              {wo ? `Weccee ${TICKET_COST} jiwu` : `Échanger ${TICKET_COST} graines`}
            </Text>
          )}
        </Pressable>
        {/* Bouton grisé : on dit pourquoi. */}
        {draw && !busy && !canBuy && !message ? (
          <Text style={styles.message}>
            {tickets >= MAX_TICKETS_PER_DRAW
              ? wo
                ? 'Am nga lepp ticket yi mën a am ci bant bii.'
                : 'Tu as déjà le maximum de tickets pour ce tirage.'
              : wo
                ? `Soxla nga ${TICKET_COST - seeds.balance} jiwu ngir weccee.`
                : `Il te faut encore ${TICKET_COST - seeds.balance} graines pour échanger.`}
          </Text>
        ) : null}
        {message ? <Text style={styles.message}>{message}</Text> : null}
        <Text style={styles.prizes}>
          {wo
            ? 'Ay lot : kits hygiène, crédit téléphone, consultation bu ñu la may ci benn partenaire.'
            : 'Lots possibles : kits d’hygiène, crédit téléphonique, consultations offertes chez un partenaire.'}
        </Text>
        {draw ? (
          <Pressable onPress={() => router.push('/tirage' as never)} style={styles.link}>
            <Text style={styles.linkText}>{wo ? 'Xool bant bi' : 'Voir le tirage'}</Text>
            <Feather name="arrow-right" size={14} color={colors.copper} />
          </Pressable>
        ) : null}
      </View>

      <AchievementsSection />

      <Text style={styles.sectionTitle}>{wo ? 'Naka ngay am jiwu' : 'Comment gagner des graines'}</Text>
      <View style={styles.missions}>
        {MISSIONS.map((m) => {
          const rule = SEED_RULES[m.action];
          const today = seeds.todayCount(m.action);
          const capped = rule.perDay !== undefined && today >= rule.perDay;
          return (
            <View key={m.action} style={[styles.mission, capped && styles.missionDone]}>
              <View style={styles.missionIcon}>
                <MaterialCommunityIcons name={m.icon} size={18} color={colors.deepGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.missionTitle}>{wo ? m.wo : m.fr}</Text>
                <Text style={styles.missionSub}>
                  {wo ? m.limitWo : m.limitFr}
                  {rule.perDay !== undefined
                    ? wo
                      ? ` · tey ${today}/${rule.perDay}`
                      : ` · aujourd'hui ${today}/${rule.perDay}`
                    : ''}
                </Text>
              </View>
              <Text style={styles.missionPts}>+{rule.amount}</Text>
            </View>
          );
        })}
        <View style={[styles.mission, styles.missionSoon]}>
          <View style={styles.missionIcon}>
            <MaterialCommunityIcons name="microphone-variant" size={18} color={colors.deepGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.missionTitle}>
              {wo ? 'Bokk ci ab xew : podcasts, Santé intime talks, campagnes' : 'Participer à un événement : podcasts, Santé intime talks, campagnes de sensibilisation'}
            </Text>
            <Text style={styles.missionSub}>{wo ? 'Dina ñëw' : 'À venir'}</Text>
          </View>
          <Text style={styles.soonBadge}>{wo ? 'Dina ñëw' : 'À venir'}</Text>
        </View>
      </View>

      <Text style={styles.note}>
        {wo
          ? 'Amul benn jiwu ngir nangu statistiques, walla ngir bind sa cycle, say symptômes walla sa journal : loolu sa bopp la.'
          : "Aucune graine pour accepter les statistiques, ni pour noter ton cycle, tes symptômes ou ton journal : cela reste ton choix, sans contrepartie."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  body: { gap: 14 },
  title: { fontSize: 30, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.mutedText },
  balanceCard: { backgroundColor: colors.deepGreen, borderRadius: 24, padding: 20, gap: 8 },
  balanceLabel: { color: colors.beige, opacity: 0.85, fontSize: 13 },
  balanceValue: { color: colors.beige, fontSize: 48, fontWeight: '700', lineHeight: 52 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  levelText: { color: colors.beige, fontSize: 13, fontWeight: '600' },
  bar: { height: 8, borderRadius: 999, backgroundColor: 'rgba(245,241,230,0.25)', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999, backgroundColor: colors.gold },
  levelsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  levelChip: { color: 'rgba(245,241,230,0.55)', fontSize: 12, fontWeight: '600', borderWidth: 1, borderColor: 'rgba(245,241,230,0.25)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  levelChipOn: { color: colors.deepGreen, backgroundColor: colors.gold, borderColor: colors.gold },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: colors.deepGreen, marginTop: 8 },
  rewardCard: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  rewardHead: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  rewardTitle: { fontSize: 15, fontWeight: '700', color: colors.cocoa },
  rewardSub: { fontSize: 13, color: colors.mutedText, marginTop: 2 },
  rewardCost: { fontSize: 16, fontWeight: '700', color: colors.gold },
  buyButton: { backgroundColor: colors.terracotta, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  buyButtonDisabled: { opacity: 0.45 },
  buyButtonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  message: { fontSize: 13, color: colors.deepGreen },
  prizes: { fontSize: 12, lineHeight: 17, color: colors.mutedText },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  linkText: { fontSize: 13, fontWeight: '600', color: colors.copper },
  missions: { gap: 8 },
  mission: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.border },
  missionDone: { opacity: 0.55 },
  missionSoon: { borderStyle: 'dashed' },
  soonBadge: { fontSize: 11, fontWeight: '700', color: colors.terracotta, textTransform: 'uppercase' },
  expiry: { color: colors.beige, opacity: 0.85, fontSize: 12, lineHeight: 17 },
  missionIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.08)' },
  missionTitle: { fontSize: 14, fontWeight: '600', color: colors.cocoa },
  missionSub: { fontSize: 12, color: colors.mutedText, marginTop: 2 },
  missionPts: { fontSize: 15, fontWeight: '700', color: colors.gold },
  note: { fontSize: 13, lineHeight: 19, color: colors.mutedText, marginTop: 8 },
});
