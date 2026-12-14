import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ScreenHeader from './ScreenHeader';
import SafeAreaView from './SafeAreaView';
import { colors } from '../constants/colors';
import { SW, SwIcon, SwIntro } from './ui/SamaWer';
import { useApp } from '../context/appcontext';
import { useSoftWords } from '../hooks/useSoftWords';

// Espace insécable avant « ? ! : ; » : évite un « ? » seul en début de ligne.
const nbsp = (text: string) => text.replace(/ ([?!:;])/g, '\u00A0$1');

export interface ParcoursLink {
  fr: string;
  wo: string;
  route: string;
}

export interface ParcoursSection {
  id: string;
  icon: string;
  fr: string;
  wo: string;
  pointsFr: string[];
  pointsWo: string[];
  /** Encadré à mettre en avant (signes pour consulter). */
  alert?: boolean;
  links?: ParcoursLink[];
}

type Props = {
  titleFr: string;
  titleWo: string;
  subtitleFr: string;
  subtitleWo: string;
  sections: ParcoursSection[];
};

// Écran commun des modules « parcours » (premières règles, ménopause…) :
// des thèmes repliables, un encadré « quand consulter » et des liens vers
// les outils de l'app.
export default function ParcoursModule({ titleFr, titleWo, subtitleFr, subtitleWo, sections }: Props) {
  const { language } = useApp();
  const wo = language === 'wo';
  const soft = useSoftWords();
  const [open, setOpen] = React.useState<string | null>(sections[0]?.id ?? null);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={wo ? titleWo : soft(titleFr)} />
        <SwIntro>{wo ? subtitleWo : soft(subtitleFr)}</SwIntro>

        {sections.map((section, index) => (
          <ParcoursSectionCard
            key={section.id}
            section={section}
            expanded={open === section.id}
            warm={index % 2 === 1}
            onToggle={() => setOpen(open === section.id ? null : section.id)}
          />
        ))}

        <Text style={styles.note}>
          {wo
            ? 'Xibaar yii duñu wuutu xalaatu ab liggéeykatu wér-gu-yaram. Su dara jaaxalee la, waxal ko.'
            : "Ces informations ne remplacent pas l'avis d'une professionnelle de santé. Si quelque chose t'inquiète, parles-en."}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Un thème repliable (titre, points, liens).
export function ParcoursSectionCard({
  section,
  expanded,
  warm = false,
  onToggle,
}: {
  section: ParcoursSection;
  expanded: boolean;
  warm?: boolean;
  onToggle: () => void;
}) {
  const router = useRouter();
  const { language } = useApp();
  const wo = language === 'wo';
  // Mots doux, sauf dans l'encadré « quand consulter » (vrais mots).
  const softWords = useSoftWords();
  const soft = (text: string) => (section.alert ? text : softWords(text));
  return (
    <View style={[styles.card, section.alert && styles.cardAlert]}>
      <Pressable onPress={onToggle} style={styles.head} accessibilityRole="button" accessibilityState={{ expanded }}>
        <SwIcon name={section.icon as never} warm={warm || section.alert} />
        <Text style={styles.topic}>{nbsp(wo ? section.wo : soft(section.fr))}</Text>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.mutedText} />
      </Pressable>
      {expanded ? (
        <View style={styles.body}>
          {(wo ? section.pointsWo : section.pointsFr).map((point) => (
            <View key={point} style={styles.point}>
              <View style={[styles.bullet, section.alert && styles.bulletAlert]} />
              <Text style={styles.pointText}>{wo ? point : soft(point)}</Text>
            </View>
          ))}
          {section.links?.map((link) => (
            <Pressable
              key={link.route}
              onPress={() => router.push(link.route as never)}
              style={styles.link}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>{wo ? link.wo : soft(link.fr)}</Text>
              <Feather name="arrow-right" size={16} color={colors.copper} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: SW.bg },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  card: { backgroundColor: SW.white, borderRadius: 24, overflow: 'hidden' },
  // « Quand consulter » : l'encadré terracotta doux de SamaWér.
  cardAlert: { backgroundColor: SW.softBg, borderWidth: 1, borderColor: SW.softBorder },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  topic: { flex: 1, fontSize: 16, lineHeight: 20, fontWeight: '700', color: SW.title },
  body: { paddingHorizontal: 18, paddingBottom: 18, gap: 12 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, borderRadius: 4, marginTop: 9, backgroundColor: SW.green },
  bulletAlert: { backgroundColor: SW.copper },
  pointText: { flex: 1, fontSize: 16, lineHeight: 24, color: SW.cocoa },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
  linkText: { fontSize: 16, fontWeight: '700', color: SW.copper },
  note: { fontSize: 14, lineHeight: 21, color: colors.mutedText, textAlign: 'center', marginTop: 6 },
});
