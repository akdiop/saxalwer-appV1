import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import {
  getConsentState,
  setAnalyticsConsent,
  setChatbotConsent,
  subscribeConsent,
  withdrawResearchConsent,
  type ConsentSnapshot,
} from '../lib/datalab';
import { confirmAction } from '../utils/confirm';
import { isPolicyConsentActive, loadPolicyConsent, setPolicyConsent, type PolicyConsent } from '../utils/policyConsent';
import ScreenHeader from '../components/ScreenHeader';

// Textes wolof : à faire relire par une locutrice native avant diffusion large.
const T = {
  title: { fr: 'Mes choix de confidentialité', wo: 'Sama tànnéef ci sutura' },
  intro: {
    fr: "Tu décides de ce que SaxalWér peut faire avec tes informations. Refuser un choix facultatif ne t'empêche d'utiliser aucune fonctionnalité essentielle, et tu peux changer d'avis à tout moment.",
    wo: 'Yaw yaa dogal li SaxalWér mën a def ak say xibaar. Bañ benn tànnéef bu dul wajib du la tere jëfandikoo benn liggéey bu am solo, te mën nga soppi sa xalaat saa su nekk.',
  },
  necessaryTitle: { fr: "Utilisation de l'application", wo: 'Jëfandikoo app bi' },
  necessaryBadge: { fr: 'Nécessaire', wo: 'War na' },
  necessaryBody: {
    fr: "Tes réponses, ton journal, ton cycle et ton profil restent sur ton téléphone, protégés (trousseau sécurisé sur mobile, chiffrement dans le navigateur). Ils servent uniquement à adapter l'application. Pour tout effacer, utilise « Effacer mes données » dans ton profil.",
    wo: 'Say tontu, sa journal, sa weer ak sa profil ñu ngi des ci sa telefon, aar nañu leen. Ñu ngi leen jëfandikoo rekk ngir jubbal app bi. Ngir far lépp, jëfandikoo « Far sama xibaar » ci sa profil.',
  },
  readPolicy: { fr: 'Lire la politique de confidentialité', wo: 'Jàng politig sutura' },
  chatbotTitle: { fr: 'Assistante IA', wo: 'Ndimbal IA' },
  chatbotBody: {
    fr: "Quand tu écris à l'assistante, ton message, les derniers échanges de la conversation, ton étape de vie (par exemple grossesse ou ménopause), le mode discret et tes préférences de langage (niveau, ton, façon de parler) sont envoyés à un service d'intelligence artificielle externe pour préparer la réponse. Ton profil de santé (contraception, conditions de santé, foi) et ton questionnaire restent sur ton téléphone. Les numéros de téléphone et adresses e-mail sont masqués avant l'envoi. Sans ton accord, l'assistante ne reçoit rien.",
    wo: 'Bu nga bindee ndimbal bi, sa bataaxal, waxtaan yi mujj, sa jamono ci dund (misaal gàtt walla ménopause), mode nëbbu bi ak ni nga bëgg ñu wax ak yaw dañu leen yónnee ci benn service intelligence artificielle bu biti ngir waajal tontu bi. Sa profil wér-gu-yaram (contraception, wér-gi-yaram, diine) ak sa tontu yi ñu ngi des ci sa telefon. Nimero telefon ak adres e-mail dañu leen nëbb balaa ñu yónnee. Su nangoowul, ndimbal bi du jot dara.',
  },
  chatbotGranted: { fr: 'Accord donné', wo: 'Nangu nga' },
  chatbotNotGranted: {
    fr: "Pas d'accord : il te sera demandé à l'ouverture de l'assistante.",
    wo: "Nangoowul : dinañu la ko laaj bu nga ubbee ndimbal bi.",
  },
  chatbotWithdraw: { fr: 'Retirer mon accord', wo: 'Dindi sama nangu' },
  chatbotConfirm: {
    fr: "L'assistante ne recevra plus tes messages tant que tu ne redonnes pas ton accord. Ta conversation reste sur ton téléphone.",
    wo: 'Ndimbal bi du jotati say bataaxal ba nga nanguwaat. Sa waxtaan dafay des ci sa telefon.',
  },
  analyticsTitle: { fr: "Statistiques d'utilisation", wo: 'Statistik yi ci jëfandikoo' },
  analyticsBadge: { fr: 'Facultatif · désactivé par défaut', wo: 'Du wajib · fay na ci njëkk' },
  analyticsBody: {
    fr: "Si tu l'acceptes, nous comptons de façon anonyme comment l'application est utilisée (par exemple : nombre de lectures, d'écoutes ou de parcours terminés), pour l'améliorer et rendre compte du projet. Une fois par jour au plus, ton téléphone signale aussi qu'il a ouvert l'app : depuis l'écran d'accueil ou le navigateur, si c'est la première fois, et à quelle fréquence (1 jour, 2-3 jours ou 4 jours et plus sur la semaine). Sans aucun identifiant : seuls des totaux par jour sont gardés.",
    wo: 'Su nga nangoo, dinañu lim ci anam bu nëbbu naka lañuy jëfandikoo app bi (misaal : ñaata jàng, déglu walla parcours yu jeex), ngir gën ko def te won liggéey bi. Benn yoon ci bés rekk, sa telefon dafay wax itam ne ubbi na app bi : ci ekraan bu njëkk bi walla ci navigateur, ndax mooy yoon wu njëkk, ak ñaata yoon (1 fan, 2-3 fan walla 4 fan ak lu ëpp ci ayu-bés bi). Amul benn identifiant : lim yu boole ci bés rekk lañuy denc.',
  },
  analyticsNever: {
    fr: "Jamais : tes messages, tes symptômes, tes réponses aux questionnaires, ton cycle, les articles précis que tu lis, les professionnels que tu contactes ni ta position.",
    wo: 'Mukk : say bataaxal, say symptômes, say tontu, sa weer, articles yi nga jàng, jiganaaw yi nga woo walla fi nga nekk.',
  },
  analyticsToggle: { fr: 'Partager des statistiques anonymes', wo: 'Séddoo statistik yu nëbbu' },
  policyTitle: { fr: 'Contribuer aux recommandations de santé publique', wo: 'Bokk ci digal yi ngir wér-gu-yaram askan wi' },
  policyBadge: { fr: 'Facultatif · désactivé par défaut', wo: 'Du wajib · fay na ci njëkk' },
  policyBody: {
    fr: "Si tu l'acceptes, tes statistiques anonymes sont aussi additionnées à celles de milliers d'autres utilisatrices pour la recherche et pour rédiger des recommandations aux décideurs (policy briefs) afin d'améliorer les politiques de santé sexuelle et reproductive. Seuls des totaux sont publiés, jamais une donnée sur une personne.",
    wo: 'Su nga nangoo, say statistik yu nëbbu dinañu leen boole ak yu yeneen jigéen yu bare ngir gëstu ak bind ay digal ci ñiy jiite (policy briefs), ngir gën a defar politig wér-gu-yaram. Lim yu boole rekk lañuy génne, mukk lu jëm ci benn nit.',
  },
  policyNeedsAnalytics: {
    fr: "Active d'abord le partage de statistiques anonymes ci-dessus.",
    wo: 'Jëkkal ubbi séddoo statistik yu nëbbu yi ci kaw.',
  },
  policyToggle: { fr: 'Contribuer aux recommandations', wo: 'Bokk ci digal yi' },
  researchTitle: { fr: 'Participation à une recherche', wo: 'Bokk ci benn gëstu' },
  researchBody: {
    fr: "Uniquement sur invitation, dans le cadre d'une étude validée. Un formulaire d'information séparé t'expliquerait alors l'étude avant tout accord.",
    wo: 'Ci woote rekk, ci biir benn gëstu bu ñu wóoral. Benn kayit bu wàll dina la leeral gëstu bi balaa nga nangoo.',
  },
  researchParticipating: { fr: 'Tu participes à une étude.', wo: 'Yaa ngi bokk ci benn gëstu.' },
  researchNotParticipating: { fr: 'Tu ne participes à aucune étude.', wo: 'Bokkoo ci benn gëstu.' },
  researchWithdraw: { fr: "Me retirer de l'étude", wo: 'Génn ci gëstu bi' },
  researchConfirm: {
    fr: "Plus aucune donnée de recherche ne sera recueillie depuis ton téléphone. Ce qui est en attente d'envoi est supprimé.",
    wo: 'Dootuñu jël benn xibaar gëstu ci sa telefon. Li des ngir yónnee dañu koy far.',
  },
  confirm: { fr: 'Confirmer', wo: 'Wóoral' },
} as const;

export default function PrivacyChoicesScreen() {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  const t = (entry: { fr: string; wo: string }) => (wo ? entry.wo : entry.fr);

  const [consent, setConsent] = React.useState<ConsentSnapshot | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    void getConsentState().then((snapshot) => {
      if (active) setConsent(snapshot);
    });
    const unsubscribe = subscribeConsent((snapshot) => setConsent(snapshot));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } finally {
      setBusy(false);
    }
  };

  const [policy, setPolicy] = React.useState<PolicyConsent | null>(null);
  React.useEffect(() => {
    void loadPolicyConsent().then(setPolicy);
  }, []);
  const policyActive = isPolicyConsentActive(policy, consent?.analytics ?? false);

  const onToggleAnalytics = (value: boolean) =>
    run(async () => {
      await setAnalyticsConsent(value);
      // Sans statistiques, l'accord « recommandations » n'a plus d'objet.
      if (!value) setPolicy(await setPolicyConsent(false));
    });

  const onTogglePolicy = (value: boolean) => run(async () => setPolicy(await setPolicyConsent(value)));

  const onWithdrawChatbot = async () => {
    const ok = await confirmAction({
      title: t(T.chatbotWithdraw),
      message: t(T.chatbotConfirm),
      confirmLabel: t(T.confirm),
    });
    if (ok) await run(() => setChatbotConsent(false));
  };

  const onWithdrawResearch = async () => {
    const ok = await confirmAction({
      title: t(T.researchWithdraw),
      message: t(T.researchConfirm),
      confirmLabel: t(T.confirm),
    });
    if (ok) await run(withdrawResearchConsent);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={t(T.title)} />
        <Text style={styles.intro}>{t(T.intro)}</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{t(T.necessaryTitle)}</Text>
            <Text style={styles.badge}>{t(T.necessaryBadge)}</Text>
          </View>
          <Text style={styles.body}>{t(T.necessaryBody)}</Text>
          <Pressable onPress={() => router.push('/confidentialite' as never)} accessibilityRole="link">
            <Text style={styles.link}>{t(T.readPolicy)}</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t(T.chatbotTitle)}</Text>
          <Text style={styles.body}>{t(T.chatbotBody)}</Text>
          {consent?.chatbot ? (
            <>
              <Text style={styles.status}>{t(T.chatbotGranted)}</Text>
              <Pressable
                onPress={onWithdrawChatbot}
                disabled={busy}
                style={styles.secondaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryButtonText}>{t(T.chatbotWithdraw)}</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.status}>{t(T.chatbotNotGranted)}</Text>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{t(T.analyticsTitle)}</Text>
          </View>
          <Text style={styles.badgeMuted}>{t(T.analyticsBadge)}</Text>
          <Text style={styles.body}>{t(T.analyticsBody)}</Text>
          <Text style={styles.never}>{t(T.analyticsNever)}</Text>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>{t(T.analyticsToggle)}</Text>
            <Switch
              value={consent?.analytics ?? false}
              onValueChange={onToggleAnalytics}
              disabled={busy || consent === null}
              trackColor={{ true: colors.deepGreen, false: '#CFC6B4' }}
              accessibilityLabel={t(T.analyticsToggle)}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t(T.policyTitle)}</Text>
          <Text style={styles.badgeMuted}>{t(T.policyBadge)}</Text>
          <Text style={styles.body}>{t(T.policyBody)}</Text>
          {!consent?.analytics ? <Text style={styles.status}>{t(T.policyNeedsAnalytics)}</Text> : null}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>{t(T.policyToggle)}</Text>
            <Switch
              value={policyActive}
              onValueChange={onTogglePolicy}
              disabled={busy || consent === null || !consent.analytics}
              trackColor={{ true: colors.deepGreen, false: '#CFC6B4' }}
              accessibilityLabel={t(T.policyToggle)}
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t(T.researchTitle)}</Text>
          <Text style={styles.body}>{t(T.researchBody)}</Text>
          <Text style={styles.status}>
            {consent?.research ? t(T.researchParticipating) : t(T.researchNotParticipating)}
          </Text>
          {consent?.research ? (
            <Pressable
              onPress={onWithdrawResearch}
              disabled={busy}
              style={styles.secondaryButton}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryButtonText}>{t(T.researchWithdraw)}</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, fontSize: 24, color: colors.deepGreen, fontWeight: '700' },
  intro: { fontSize: 15, lineHeight: 23, color: colors.cocoa },
  card: {
    backgroundColor: '#FFFDF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.10)',
    padding: 18,
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: colors.deepGreen, flexShrink: 1 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.deepGreen,
    backgroundColor: 'rgba(26,60,52,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  badgeMuted: { fontSize: 12, fontWeight: '600', color: colors.terracotta },
  body: { fontSize: 14, lineHeight: 21, color: colors.cocoa },
  never: { fontSize: 13, lineHeight: 20, color: colors.cocoaLight, fontStyle: 'italic' },
  status: { fontSize: 13, fontWeight: '600', color: colors.deepGreen },
  link: { fontSize: 14, fontWeight: '600', color: colors.terracotta, textDecorationLine: 'underline' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 6,
  },
  toggleLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.deepGreen },
  secondaryButton: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    borderWidth: 1,
    borderColor: colors.terracotta,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  secondaryButtonText: { fontSize: 14, fontWeight: '600', color: colors.terracotta },
});
