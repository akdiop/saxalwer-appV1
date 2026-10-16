import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import BackButton from './BackButton';
import SafeAreaView from './SafeAreaView';
import { colors } from '../constants/colors';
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
        <BackButton />
        <Text style={styles.title}>{wo ? titleWo : soft(titleFr)}</Text>
        <Text style={styles.subtitle}>{wo ? subtitleWo : soft(subtitleFr)}</Text>

        {sections.map((section) => (
          <ParcoursSectionCard
            key={section.id}
            section={section}
            expanded={open === section.id}
            onToggle={() => setOpen(open === section.id ? null : section.id)}
          />
        ))}

        <Text style={styles.note}>
          {wo
            ? 'Xibaar yii du diagnostic. Su la dara jaaxle, waxal ak benn liggéeykat ci wér-gu-yaram.'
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
  onToggle,
}: {
  section: ParcoursSection;
  expanded: boolean;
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
        <View style={[styles.icon, section.alert && styles.iconAlert]}>
          <MaterialCommunityIcons
            name={section.icon as never}
            size={22}
            color={section.alert ? colors.terracotta : colors.deepGreen}
          />
        </View>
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
  safeArea: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 20, paddingBottom: 120, gap: 14 },
  title: { fontSize: 32, fontWeight: '700', color: colors.deepGreen },
  subtitle: { fontSize: 17, lineHeight: 25, color: colors.mutedText, marginBottom: 4 },
  card: { backgroundColor: colors.white, borderRadius: 22, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardAlert: { borderColor: 'rgba(166,93,64,0.35)', backgroundColor: '#FFF8F3' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18 },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26,60,52,0.08)' },
  iconAlert: { backgroundColor: 'rgba(166,93,64,0.12)' },
  topic: { flex: 1, fontSize: 18, fontWeight: '700', color: colors.cocoa },
  body: { paddingHorizontal: 18, paddingBottom: 18, gap: 12 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, borderRadius: 4, marginTop: 9, backgroundColor: colors.deepGreen },
  bulletAlert: { backgroundColor: colors.terracotta },
  pointText: { flex: 1, fontSize: 17, lineHeight: 26, color: colors.cocoa },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
  linkText: { fontSize: 16, fontWeight: '700', color: colors.copper },
  note: { fontSize: 14, lineHeight: 21, color: colors.mutedText, textAlign: 'center', marginTop: 6 },
});
