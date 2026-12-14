import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import SafeAreaView from '../components/SafeAreaView';

import FollowUpReminder from '../components/FollowUpReminder';
import ScreenHeader from '../components/ScreenHeader';
import VoiceNotes from '../components/VoiceNotes';
import { colors } from '../constants/colors';
import { useActionTracking } from '../context/ActionTrackingContext';
import { useApp } from '../context/appcontext';
import { BARRIERS, FEELING_LABELS, SMALL_STEPS, getBarrier } from '../data/consultationBarriers';
import { useConsultationJournal } from '../hooks/useConsultationJournal';
import { confirmAction } from '../utils/confirm';
import { useVoiceDraft } from '../hooks/useVoiceDraft';
import { deleteVoiceNote } from '../utils/voiceNotes';
import {
  frequentBarriers,
  isNoteEmpty,
  todayIso,
  type BarrierId,
  type ConsultationFeeling,
  type ReflectionKind,
} from '../utils/consultationJournal';

type Tab = 'pas-prete' | 'pas-allee' | 'apres';

const TABS: { id: Tab; fr: string; wo: string }[] = [
  { id: 'pas-prete', fr: 'Pas prête', wo: 'Pareegul' },
  { id: 'pas-allee', fr: 'Pas allée', wo: 'Demuma' },
  { id: 'apres', fr: 'Après', wo: 'Ginnaaw' },
];

const isTab = (value: unknown): value is Tab => TABS.some((t) => t.id === value);

const formatDay = (iso: string, wo: boolean) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(wo ? 'fr-SN' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

const shiftDay = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return todayIso(d);
};

export default function MaConsultationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ onglet?: string }>();
  const { language } = useApp();
  const wo = language === 'wo';
  const [tab, setTab] = React.useState<Tab>(isTab(params.onglet) ? params.onglet : 'pas-prete');
  const journalApi = useConsultationJournal();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenHeader title={wo ? 'Sama consultation' : 'Ma consultation'} />
        <Text style={styles.subtitle}>
          {wo
            ? 'Balaa ngay dem, bu ngay xaar-xaarlu, walla ginnaaw : ci sa ndànk. Lépp ci sa telefon lay des, te ñu kàngal ko.'
            : 'Avant, quand on hésite, ou après : à ton rythme. Tout reste chiffré sur ton téléphone.'}
        </Text>

        <View style={styles.tabsRow} accessibilityRole="tablist">
          {TABS.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              style={[styles.tabBtn, tab === t.id && styles.tabBtnActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t.id }}
            >
              <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{wo ? t.wo : t.fr}</Text>
            </Pressable>
          ))}
        </View>

        {tab === 'pas-prete' ? (
          <NotReadyTab wo={wo} router={router} journalApi={journalApi} />
        ) : tab === 'pas-allee' ? (
          <DidNotGoTab wo={wo} router={router} journalApi={journalApi} />
        ) : (
          <AfterTab wo={wo} router={router} journalApi={journalApi} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

type TabProps = {
  wo: boolean;
  router: ReturnType<typeof useRouter>;
  journalApi: ReturnType<typeof useConsultationJournal>;
};

function NotReadyTab({ wo, router, journalApi }: TabProps) {
  return (
    <View style={styles.body}>
      <Text style={styles.lead}>
        {wo
          ? 'War ngoo seetal doktoor balaa ngay pare. Ay tànk yu ndaw a ngi nii, te dara du la ci sas.'
          : "Tu n'as pas à consulter avant d'être prête. Voici de petits pas, sans aucun engagement."}
      </Text>
      <View style={styles.list}>
        {SMALL_STEPS.map((step) => (
          <Pressable key={step.id} style={styles.row} onPress={() => router.push(step.route as never)} accessibilityRole="button">
            <View style={styles.rowIcon}>
              <MaterialCommunityIcons name={step.icon as never} size={18} color={colors.deepGreen} />
            </View>
            <Text style={styles.rowTitle}>{wo ? step.wo : step.fr}</Text>
            <Feather name="chevron-right" size={18} color={colors.mutedText} />
          </Pressable>
        ))}
      </View>

      <BarrierReflection kind="not_ready" wo={wo} router={router} journalApi={journalApi} />
      <UrgentSignsCard wo={wo} router={router} />
    </View>
  );
}

function DidNotGoTab({ wo, router, journalApi }: TabProps) {
  return (
    <View style={styles.body}>
      <Text style={styles.lead}>
        {wo
          ? 'Am na bés ñu bàyyi seetu doktoor. Du yàqu : wax lu ko waral dafay dimbali ngir gis pexe, te kenn du la àtte.'
          : "Il arrive de renoncer à une consultation. Ce n'est pas un échec : dire pourquoi aide à trouver une solution, sans jugement."}
      </Text>
      <BarrierReflection kind="did_not_go" wo={wo} router={router} journalApi={journalApi} />
      <UrgentSignsCard wo={wo} router={router} />
    </View>
  );
}

function BarrierReflection({ kind, wo, router, journalApi }: TabProps & { kind: ReflectionKind }) {
  const [selected, setSelected] = React.useState<BarrierId[]>([]);
  const [note, setNote] = React.useState('');
  const [saved, setSaved] = React.useState(false);
  const recurring = frequentBarriers(journalApi.journal).filter(
    (id) => journalApi.journal.reflections.filter((r) => r.barriers.includes(id)).length >= 2
  );

  const toggle = (id: BarrierId) => {
    setSaved(false);
    setSelected((prev) => (prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]));
  };

  const handleSave = () => {
    journalApi.saveReflection({ kind, barriers: selected, note });
    setSaved(true);
    setSelected([]);
    setNote('');
  };

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>
        {kind === 'not_ready'
          ? wo
            ? 'Lan moo lay téye ?'
            : "Qu'est-ce qui te retient ?"
          : wo
            ? 'Lan moo la ko tere ?'
            : "Qu'est-ce qui t'en a empêchée ?"}
      </Text>
      <Text style={styles.hint}>{wo ? 'Mën nga tànn lu ëpp benn.' : 'Tu peux en choisir plusieurs.'}</Text>
      <View style={styles.chips}>
        {BARRIERS.map((b) => {
          const on = selected.includes(b.id);
          return (
            <Pressable
              key={b.id}
              onPress={() => toggle(b.id)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <MaterialCommunityIcons name={b.icon as never} size={14} color={on ? colors.white : colors.deepGreen} />
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{wo ? b.wo : b.fr}</Text>
            </Pressable>
          );
        })}
      </View>

      {selected.map((id) => {
        const b = getBarrier(id);
        return (
          <View key={id} style={styles.helpCard}>
            <Text style={styles.helpTitle}>{wo ? b.wo : b.fr}</Text>
            <Text style={styles.helpText}>{wo ? b.helpWo : b.helpFr}</Text>
            {b.route ? (
              <Pressable onPress={() => router.push(b.route as never)} style={styles.link} accessibilityRole="button">
                <Text style={styles.linkText}>{wo ? b.routeWo : b.routeFr}</Text>
                <Feather name="arrow-right" size={14} color={colors.copper} />
              </Pressable>
            ) : null}
          </View>
        );
      })}

      <TextInput
        value={note}
        onChangeText={(v) => {
          setSaved(false);
          setNote(v);
        }}
        placeholder={wo ? 'Ak say baat, bu la neexee' : 'Avec tes mots, si tu veux'}
        placeholderTextColor={colors.mutedText}
        multiline
        style={[styles.input, styles.inputMultiline]}
        accessibilityLabel={wo ? 'Sa bind' : 'Ta note'}
      />

      <Pressable
        onPress={handleSave}
        disabled={selected.length === 0 && !note.trim()}
        style={[styles.primaryButton, selected.length === 0 && !note.trim() && styles.buttonDisabled]}
        accessibilityRole="button"
      >
        <Text style={styles.primaryButtonText}>{wo ? 'Denc ko ci sama bopp' : 'Garder pour moi'}</Text>
      </Pressable>
      {saved ? (
        <Text style={styles.success}>
          {wo ? 'Denc nañu ko. Tudd ko, tànk bu am solo la ba noppi.' : "C'est noté. Le nommer est déjà un vrai pas."}
        </Text>
      ) : null}
      {recurring.length > 0 ? (
        <Text style={styles.hint}>
          {wo ? 'Li gën a faral di dellusi : ' : 'Ce qui revient le plus souvent : '}
          {recurring.map((id) => (wo ? getBarrier(id).wo : getBarrier(id).fr).toLowerCase()).join(', ')}.
        </Text>
      ) : null}
    </View>
  );
}

function UrgentSignsCard({ wo, router }: Pick<TabProps, 'wo' | 'router'>) {
  return (
    <View style={styles.urgentCard}>
      <MaterialCommunityIcons name="alert-circle-outline" size={20} color={colors.terracotta} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={styles.urgentText}>
          {wo
            ? 'Am na ay màndarga yu dul xaar. Bu nga ci amee benn, bul xaar ba pare.'
            : "Certains signes n'attendent pas. Si tu en as un, n'attends pas d'être prête."}
        </Text>
        <Pressable onPress={() => router.push('/urgence' as never)} style={styles.link} accessibilityRole="button">
          <Text style={styles.linkText}>{wo ? 'Xool màndargay jamp yi' : "Voir les signes d'urgence"}</Text>
          <Feather name="arrow-right" size={14} color={colors.copper} />
        </Pressable>
      </View>
    </View>
  );
}

function AfterTab({ wo, router, journalApi }: TabProps) {
  const { savedQuestions } = useActionTracking();
  const { discreteMode } = useApp();
  const [dateChoice, setDateChoice] = React.useState<'today' | 'yesterday' | 'other'>('today');
  const [otherDate, setOtherDate] = React.useState('');
  const [place, setPlace] = React.useState('');
  const [whatWasSaid, setWhatWasSaid] = React.useState('');
  const [treatment, setTreatment] = React.useState('');
  const [nextAppointment, setNextAppointment] = React.useState('');
  const [asked, setAsked] = React.useState<string[]>([]);
  const [feeling, setFeeling] = React.useState<ConsultationFeeling | undefined>();
  const voiceDraft = useVoiceDraft();
  const voiceNotes = voiceDraft.names;
  const [lastFeeling, setLastFeeling] = React.useState<ConsultationFeeling | null>(null);
  const [revealed, setRevealed] = React.useState<string[]>([]);

  const draft = { whatWasSaid, treatment, nextAppointment, questionsAsked: asked, feeling, voiceNotes };
  const empty = isNoteEmpty(draft);
  const date = dateChoice === 'today' ? todayIso() : dateChoice === 'yesterday' ? shiftDay(-1) : otherDate.trim();
  const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(date);

  const handleSave = () => {
    if (empty || !dateValid) return;
    journalApi.saveNote({ date, place, ...draft });
    setLastFeeling(feeling ?? 'neutral');
    setPlace('');
    setWhatWasSaid('');
    setTreatment('');
    setNextAppointment('');
    setAsked([]);
    setFeeling(undefined);
    voiceDraft.commit();
    setDateChoice('today');
    setOtherDate('');
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmAction({
      title: wo ? 'Ndax dindi bind bii ?' : 'Supprimer cette note ?',
      message: wo ? 'Dinañu ko far ba fàww ci sa telefon.' : 'Elle sera effacée définitivement de ton téléphone.',
      confirmLabel: wo ? 'Far' : 'Supprimer',
      cancelLabel: wo ? 'Neenal' : 'Annuler',
    });
    if (!ok) return;
    journalApi.journal.notes.find((n) => n.id === id)?.voiceNotes?.forEach(deleteVoiceNote);
    journalApi.remove(id);
  };

  return (
    <View style={styles.body}>
      <Text style={styles.lead}>
        {wo
          ? 'Bind li ñu wax ngir bañ a fàtte dara : leeral yi, faj gi, ndajeem bi ci topp.'
          : "Note ce qui a été dit pour ne rien oublier : les explications, le traitement, le prochain rendez-vous."}
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>{wo ? 'Kañ ?' : 'Quand ?'}</Text>
        <View style={styles.chips}>
          {(
            [
              ['today', "Aujourd'hui", 'Tey'],
              ['yesterday', 'Hier', 'Démb'],
              ['other', 'Un autre jour', 'Beneen bés'],
            ] as const
          ).map(([id, fr, w]) => (
            <Pressable
              key={id}
              onPress={() => setDateChoice(id)}
              style={[styles.chip, dateChoice === id && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: dateChoice === id }}
            >
              <Text style={[styles.chipText, dateChoice === id && styles.chipTextOn]}>{wo ? w : fr}</Text>
            </Pressable>
          ))}
        </View>
        {dateChoice === 'other' ? (
          <TextInput
            value={otherDate}
            onChangeText={setOtherDate}
            placeholder={wo ? 'AAAA-WW-BB (misaal : 2026-10-01)' : 'AAAA-MM-JJ (ex. : 2026-10-01)'}
            placeholderTextColor={colors.mutedText}
            style={styles.input}
            accessibilityLabel={wo ? 'Bésub seetu bi' : 'Date de la consultation'}
          />
        ) : null}

        <Text style={styles.label}>{wo ? 'Fan, walla ak kan ? (du lu war)' : 'Où, ou avec qui ? (facultatif)'}</Text>
        <TextInput
          value={place}
          onChangeText={setPlace}
          placeholder={wo ? 'Misaal : poste de santé bu gox bi' : 'Ex. : poste de santé du quartier'}
          placeholderTextColor={colors.mutedText}
          style={styles.input}
        />

        <Text style={styles.label}>{wo ? 'Lan lañu wax ?' : "Qu'est-ce qui a été dit ?"}</Text>
        <TextInput
          value={whatWasSaid}
          onChangeText={setWhatWasSaid}
          placeholder={wo ? 'Li nga denc ci leeral yi' : "Ce que tu retiens des explications"}
          placeholderTextColor={colors.mutedText}
          multiline
          style={[styles.input, styles.inputMultiline]}
        />
        <Text style={styles.hint}>{wo ? 'Walla wax ko ci kaw, ci sa telefon lay des :' : 'Ou dis-le à voix haute, ça reste sur ton téléphone :'}</Text>
        <VoiceNotes
          wo={wo}
          names={voiceNotes}
          onChange={voiceDraft.onChange}
          deferDelete
          onTranscribed={(text) => setWhatWasSaid((prev) => (prev.trim() ? `${prev.trim()}\n${text}` : text))}
        />

        <Text style={styles.label}>{wo ? 'Faj walla seetu yi ñu bind (bu amee)' : 'Traitement ou examens prescrits (s’il y en a)'}</Text>
        <TextInput
          value={treatment}
          onChangeText={setTreatment}
          placeholder={wo ? 'Turu garab gi, ni ñu koy jële, ñaata fan' : 'Nom du médicament, comment le prendre, combien de jours'}
          placeholderTextColor={colors.mutedText}
          multiline
          style={[styles.input, styles.inputMultiline]}
        />

        <Text style={styles.label}>{wo ? 'Ndajeem bi ci topp (bu amee)' : 'Prochain rendez-vous (s’il y en a)'}</Text>
        <TextInput
          value={nextAppointment}
          onChangeText={setNextAppointment}
          placeholder={wo ? 'Misaal : ci ñaari ayubés' : 'Ex. : dans deux semaines'}
          placeholderTextColor={colors.mutedText}
          style={styles.input}
        />
        <Pressable onPress={() => router.push('/calendrier' as never)} style={styles.link} accessibilityRole="button">
          <Text style={styles.linkText}>{wo ? 'Yokk ko ci sama arminaat' : 'L’ajouter à mon calendrier'}</Text>
          <Feather name="arrow-right" size={14} color={colors.copper} />
        </Pressable>

        {savedQuestions.length > 0 ? (
          <>
            <Text style={styles.label}>{wo ? 'Laaj yi nga waajaloon : yan nga laaj ?' : 'Tes questions préparées : lesquelles as-tu posées ?'}</Text>
            <View style={styles.list}>
              {savedQuestions.slice(0, 12).map((q) => {
                const on = asked.includes(q.question);
                return (
                  <Pressable
                    key={q.id}
                    onPress={() => setAsked((prev) => (on ? prev.filter((x) => x !== q.question) : [...prev, q.question]))}
                    style={styles.checkRow}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                  >
                    <MaterialCommunityIcons
                      name={on ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={20}
                      color={on ? colors.deepGreen : colors.mutedText}
                    />
                    <Text style={styles.checkText}>{q.question}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        <Text style={styles.label}>{wo ? 'Naka nga génne ?' : 'Comment es-tu ressortie ?'}</Text>
        <View style={styles.chips}>
          {(Object.keys(FEELING_LABELS) as ConsultationFeeling[]).map((f) => (
            <Pressable
              key={f}
              onPress={() => setFeeling(feeling === f ? undefined : f)}
              style={[styles.chip, feeling === f && styles.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: feeling === f }}
            >
              <MaterialCommunityIcons
                name={FEELING_LABELS[f].icon as never}
                size={14}
                color={feeling === f ? colors.white : colors.deepGreen}
              />
              <Text style={[styles.chipText, feeling === f && styles.chipTextOn]}>
                {wo ? FEELING_LABELS[f].wo : FEELING_LABELS[f].fr}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleSave}
          disabled={empty || !dateValid}
          style={[styles.primaryButton, (empty || !dateValid) && styles.buttonDisabled]}
          accessibilityRole="button"
        >
          <Text style={styles.primaryButtonText}>{wo ? 'Denc sama bind' : 'Enregistrer ma note'}</Text>
        </Pressable>
        {lastFeeling ? (
          <Text style={styles.success}>
            {lastFeeling === 'worried' || lastFeeling === 'confused'
              ? wo
                ? 'Denc nañu ko. Bu dara desee lu leerul, mën nga woowaat bérébu faju bi ngir laajaat, walla nga waxtaan ci ak ndimbalkat bi.'
                : "C'est noté. Si quelque chose reste flou, tu peux rappeler le centre pour redemander, ou en parler à l'assistante."
              : wo
                ? 'Denc nañu ko ci sa telefon.'
                : "C'est noté sur ton téléphone."}
          </Text>
        ) : null}
        {lastFeeling === 'worried' || lastFeeling === 'confused' ? (
          <Pressable onPress={() => router.push('/chat' as never)} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>{wo ? 'Waxtaan ak ndimbalkat bi' : "Parler à l'assistante"}</Text>
            <Feather name="arrow-right" size={14} color={colors.copper} />
          </Pressable>
        ) : null}
        {lastFeeling ? <FollowUpReminder wo={wo} /> : null}
      </View>

      {journalApi.journal.notes.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>{wo ? 'Sama bind yi' : 'Mes notes'}</Text>
          {journalApi.journal.notes.map((n) => {
            const hidden = discreteMode && !revealed.includes(n.id);
            return (
              <View key={n.id} style={styles.noteCard}>
                <View style={styles.noteHead}>
                  <Text style={styles.noteDate}>{formatDay(n.date, wo)}</Text>
                  <Pressable onPress={() => handleDelete(n.id)} accessibilityRole="button" accessibilityLabel={wo ? 'Far' : 'Supprimer'} hitSlop={8}>
                    <Feather name="trash-2" size={16} color={colors.mutedText} />
                  </Pressable>
                </View>
                {hidden ? (
                  <Pressable onPress={() => setRevealed((prev) => [...prev, n.id])} accessibilityRole="button">
                    <Text style={styles.hint}>{wo ? 'Anam sutura : bësal ngir wone' : 'Mode discret : appuie pour afficher'}</Text>
                  </Pressable>
                ) : (
                  <>
                    {n.place ? <Text style={styles.noteMeta}>{n.place}</Text> : null}
                    {n.whatWasSaid ? <Text style={styles.noteText}>{n.whatWasSaid}</Text> : null}
                    {n.treatment ? (
                      <Text style={styles.noteText}>
                        <Text style={styles.noteLabel}>{wo ? 'Faj : ' : 'Traitement : '}</Text>
                        {n.treatment}
                      </Text>
                    ) : null}
                    {n.nextAppointment ? (
                      <Text style={styles.noteText}>
                        <Text style={styles.noteLabel}>{wo ? 'Ndajeem bi ci topp : ' : 'Prochain rendez-vous : '}</Text>
                        {n.nextAppointment}
                      </Text>
                    ) : null}
                    {n.questionsAsked.length > 0 ? (
                      <Text style={styles.noteMeta}>
                        {wo ? `${n.questionsAsked.length} laaj yu nga laaj` : `${n.questionsAsked.length} question${n.questionsAsked.length > 1 ? 's' : ''} posée${n.questionsAsked.length > 1 ? 's' : ''}`}
                      </Text>
                    ) : null}
                    {n.feeling ? (
                      <Text style={styles.noteMeta}>{wo ? FEELING_LABELS[n.feeling].wo : FEELING_LABELS[n.feeling].fr}</Text>
                    ) : null}
                    {n.voiceNotes?.length ? (
                      <VoiceNotes
                        wo={wo}
                        names={n.voiceNotes}
                        max={n.voiceNotes.length}
                        onChange={(names) => journalApi.setNoteVoiceNotes(n.id, names)}
                      />
                    ) : null}
                  </>
                )}
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  body: { gap: 14 },
  title: { fontSize: 26, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.mutedText },
  lead: { fontSize: 15, lineHeight: 22, color: colors.cocoa },
  tabsRow: { flexDirection: 'row', backgroundColor: '#EDE5D0', borderRadius: 14, padding: 4 },
  tabBtn: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: colors.deepGreen },
  tabText: { fontSize: 13, fontWeight: '700', color: colors.cocoa, textAlign: 'center' },
  tabTextActive: { color: colors.beige },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.deepGreen },
  hint: { fontSize: 13, lineHeight: 19, color: colors.mutedText },
  card: { backgroundColor: colors.white, borderRadius: 20, padding: 16, gap: 12, borderWidth: 1, borderColor: colors.border },
  list: { gap: 8 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.white, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: colors.border },
  rowIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.08)' },
  rowTitle: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.cocoa },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: colors.linen },
  chipOn: { backgroundColor: colors.deepGreen, borderColor: colors.deepGreen },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.deepGreen },
  chipTextOn: { color: colors.white },
  helpCard: { backgroundColor: colors.linen, borderRadius: 14, padding: 12, gap: 6, borderLeftWidth: 3, borderLeftColor: colors.gold },
  helpTitle: { fontSize: 14, fontWeight: '700', color: colors.cocoa },
  helpText: { fontSize: 14, lineHeight: 20, color: colors.cocoa },
  label: { fontSize: 14, fontWeight: '700', color: colors.cocoa },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.cocoa, backgroundColor: colors.linen },
  inputMultiline: { minHeight: 84, textAlignVertical: 'top' },
  checkRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  checkText: { flex: 1, fontSize: 14, lineHeight: 20, color: colors.cocoa },
  primaryButton: { backgroundColor: colors.deepGreen, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  buttonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  success: { fontSize: 13, lineHeight: 19, color: colors.deepGreen },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  linkText: { fontSize: 13, fontWeight: '600', color: colors.copper },
  urgentCard: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(166,93,64,0.08)', borderRadius: 16, padding: 14 },
  urgentText: { fontSize: 14, lineHeight: 20, color: colors.cocoa },
  noteCard: { backgroundColor: colors.white, borderRadius: 16, padding: 14, gap: 6, borderWidth: 1, borderColor: colors.border },
  noteHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  noteDate: { fontSize: 14, fontWeight: '700', color: colors.deepGreen },
  noteMeta: { fontSize: 13, color: colors.mutedText },
  noteText: { fontSize: 14, lineHeight: 20, color: colors.cocoa },
  noteLabel: { fontWeight: '700' },
});
