import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { SymptomEntry, SymptomId } from "../context/appcontext";
import BackButton from './BackButton';
import { useApp } from "../context/appcontext";
import {
  DAY_LOG_SECTIONS,
  FLOW_CLOTS_OPTION,
  normalizeSearch,
  type DayLogOption,
  type DayLogSection,
} from "../data/dayLogOptions";
import { SYMPTOM_TIPS } from "../data/symptomTips";

const C = {
  deepGreen: "#0F3D2E",
  copper: "#C26A3D",
  cacao: "#4A2F27",
  beige: "#F5F1E6",
  warmWhite: "#FDFAF5",
};

export interface DayLogExtras {
  flow: number | null;
  tags: string[];
}

interface SymptomLoggerProps {
  date: string;
  /** Jour du cycle affiché sous la date, si connu. */
  cycleDay?: number | null;
  onSave: (symptoms: SymptomEntry[], notes: string | undefined, extras: DayLogExtras) => void;
  onCancel?: () => void;
  existingSymptoms?: SymptomEntry[];
  existingNotes?: string;
  existingFlow?: number | null;
  existingTags?: string[];
}

/**
 * Journal du jour façon pastilles : flux, humeur, symptômes, pertes,
 * digestion, tests et (hors mode discret) intimité. Les symptômes suivis
 * gardent leurs conseils et leur intensité ; le reste est enregistré en
 * étiquettes (DailyLog.tags).
 */
export function SymptomLogger({
  date,
  cycleDay,
  onSave,
  onCancel,
  existingSymptoms = [],
  existingNotes = "",
  existingFlow = null,
  existingTags = [],
}: SymptomLoggerProps) {
  const { language, discreteMode } = useApp();
  const router = useRouter();
  const wo = language === "wo";

  const [symptoms, setSymptoms] = useState<Partial<Record<SymptomId, SymptomEntry>>>(() =>
    Object.fromEntries(existingSymptoms.map((entry) => [entry.symptomId, entry])),
  );
  const [tags, setTags] = useState<string[]>(existingTags);
  const [flow, setFlow] = useState<number | null>(existingFlow);
  const [notes, setNotes] = useState(existingNotes);
  const [query, setQuery] = useState("");
  // Dernière pastille touchée : on affiche ses conseils sous sa catégorie.
  const [focusId, setFocusId] = useState<string | null>(null);

  const isSelected = (option: DayLogOption) => {
    if (option.symptomId) return Boolean(symptoms[option.symptomId]);
    if (option.flowValue !== undefined) return flow === option.flowValue;
    return tags.includes(option.id);
  };

  const toggle = (section: DayLogSection, option: DayLogOption) => {
    const selected = isSelected(option);
    setFocusId(selected ? null : option.id);

    if (option.flowValue !== undefined) {
      setFlow(selected ? null : option.flowValue);
      return;
    }
    if (option.symptomId) {
      const id = option.symptomId;
      setSymptoms((prev) => {
        const next = { ...prev };
        if (selected) delete next[id];
        else next[id] = { symptomId: id, intensity: 2 };
        return next;
      });
      return;
    }
    setTags((prev) => {
      if (selected) return prev.filter((tag) => tag !== option.id);
      // Une seule réponse possible : on retire les autres de la catégorie.
      const sectionIds = new Set(section.options.map((o) => o.id));
      const base = section.single ? prev.filter((tag) => !sectionIds.has(tag)) : prev;
      return [...base, option.id];
    });
  };

  const setIntensity = (id: SymptomId, intensity: 1 | 2 | 3) => {
    setSymptoms((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id]!, intensity } } : prev));
  };

  const visibleSections = useMemo(() => {
    const q = normalizeSearch(query.trim());
    return DAY_LOG_SECTIONS.filter((section) => !(section.private && discreteMode))
      .map((section) => {
        const options = section.id === "flow" ? [...section.options, FLOW_CLOTS_OPTION] : section.options;
        // Une catégorie dont le titre correspond s'affiche en entier.
        const titleMatch = q && normalizeSearch(`${section.titleFr} ${section.titleWo}`).includes(q);
        return {
          section,
          options:
            q && !titleMatch
              ? options.filter((o) => normalizeSearch(`${o.labelFr} ${o.labelWo}`).includes(q))
              : options,
        };
      })
      .filter(({ options }) => options.length > 0);
  }, [query, discreteMode]);

  const handleSave = () => {
    onSave(
      Object.values(symptoms).filter((entry): entry is SymptomEntry => Boolean(entry)),
      notes.trim() ? notes : undefined,
      { flow, tags },
    );
  };

  const renderFocus = (options: DayLogOption[]) => {
    const option = focusId ? options.find((o) => o.id === focusId) : undefined;
    if (!option || !isSelected(option)) return null;
    const tip = option.symptomId ? SYMPTOM_TIPS[option.symptomId] : undefined;
    const hint = option.hint;
    if (!tip && !hint) return null;
    const intensity = option.symptomId ? symptoms[option.symptomId]?.intensity : undefined;

    return (
      <View style={styles.focusCard}>
        {tip ? (
          <>
            <Text style={styles.tipReassure}>{wo ? tip.reassureWo : tip.reassureFr}</Text>
            {(wo ? tip.helpWo : tip.helpFr).map((line) => (
              <View key={line} style={styles.tipRow}>
                <Feather name="check" size={14} color={C.deepGreen} style={styles.tipIcon} />
                <Text style={styles.tipText}>{line}</Text>
              </View>
            ))}
            <Text style={styles.tipConsultText}>
              <Text style={styles.tipConsultLabel}>{wo ? "Kañ laa war a dem ci fajkat : " : "Quand consulter : "}</Text>
              {wo ? tip.consultWo : tip.consultFr}
            </Text>
            <View style={styles.intensityRow}>
              {([
                [1, "Léger", "Tuuti"],
                [2, "Modéré", "Diggante"],
                [3, "Intense", "Bari lool"],
              ] as const).map(([level, fr, w]) => {
                const active = intensity === level;
                return (
                  <Pressable
                    key={level}
                    onPress={() => option.symptomId && setIntensity(option.symptomId, level)}
                    style={[styles.intensityBtn, active && styles.intensityBtnActive]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active }}
                  >
                    <Text style={[styles.intensityText, active && styles.intensityTextActive]}>{wo ? w : fr}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
        {hint ? (
          <>
            <Text style={styles.tipText}>{wo ? hint.wo : hint.fr}</Text>
            <Pressable onPress={() => router.push(`/${hint.articleId}` as never)} accessibilityRole="link">
              <Text style={styles.hintLink}>{wo ? "Jàng jàngale bi →" : "Lire l’article →"}</Text>
            </Pressable>
          </>
        ) : null}
      </View>
    );
  };

  const dateLabel = new Date(date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <BackButton onPress={onCancel} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{dateLabel}</Text>
          {cycleDay ? (
            <Text style={styles.subtitle}>{wo ? `Bés ${cycleDay} ci cycle bi` : `Jour ${cycleDay} du cycle`}</Text>
          ) : null}
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.searchWrap}>
        <Feather name="search" size={16} color={`${C.cacao}88`} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={wo ? "Seet" : "Rechercher"}
          placeholderTextColor={`${C.cacao}88`}
          style={styles.searchInput}
          accessibilityLabel={wo ? "Seet" : "Rechercher"}
        />
        {query ? (
          <Pressable onPress={() => setQuery("")} accessibilityLabel={wo ? "Far" : "Effacer"} hitSlop={8}>
            <Feather name="x" size={16} color={`${C.cacao}88`} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {visibleSections.map(({ section, options }) => (
          <View key={section.id} style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{wo ? section.titleWo : section.titleFr}</Text>
            {section.subtitleFr ? (
              <Text style={styles.sectionSubtitle}>{wo ? section.subtitleWo : section.subtitleFr}</Text>
            ) : null}
            <View style={styles.chips}>
              {options.map((option) => {
                const selected = isSelected(option);
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => toggle(section, option)}
                    style={({ pressed }) => [
                      styles.chip,
                      { backgroundColor: `${section.color}12` },
                      selected && { backgroundColor: section.color },
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole={section.single && option.id !== FLOW_CLOTS_OPTION.id ? "radio" : "checkbox"}
                    accessibilityState={{ checked: selected }}
                  >
                    <View style={[styles.chipIcon, { backgroundColor: selected ? "rgba(255,255,255,0.22)" : `${section.color}22` }]}>
                      <MaterialCommunityIcons name={option.icon} size={16} color={selected ? C.warmWhite : section.color} />
                    </View>
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {wo ? option.labelWo : option.labelFr}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {renderFocus(options)}
          </View>
        ))}

        {visibleSections.length === 0 ? (
          <Text style={styles.empty}>{wo ? "Dara feeñul." : "Aucun résultat."}</Text>
        ) : null}

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>{wo ? "Bind yi" : "Notes"}</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder={wo ? "Naka nga yëge sa bopp tey ?" : "Comment te sens-tu aujourd'hui ?"}
            placeholderTextColor={`${C.deepGreen}66`}
            multiline
            style={styles.notesInput}
          />
        </View>

        <Text style={styles.reassurance}>
          {wo
            ? "Sa xibaar yépp dañu nekk ci sutura ci sa téléphone."
            : "Tes données restent privées, sur ton téléphone."}
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={handleSave} style={({ pressed }) => [styles.saveBtn, pressed && styles.pressed]}>
          <Feather name="check" size={16} color={C.warmWhite} />
          <Text style={styles.saveText}>{wo ? "Denc" : "Enregistrer"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default SymptomLogger;

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: C.beige,
    borderRadius: 20,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingHorizontal: 10,
  },
  headerText: { flex: 1, alignItems: 'center' },
  headerSpacer: { width: 40 },
  title: { color: C.deepGreen, fontSize: 16, fontWeight: "700", textTransform: "capitalize" },
  subtitle: { marginTop: 2, fontSize: 12, color: `${C.cacao}99` },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
    paddingHorizontal: 14,
    minHeight: 42,
    borderRadius: 21,
    backgroundColor: `${C.cacao}0F`,
  },
  searchInput: { flex: 1, fontSize: 14, color: C.cacao, paddingVertical: 8 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 18, gap: 12 },
  sectionCard: {
    backgroundColor: C.warmWhite,
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: C.deepGreen },
  sectionSubtitle: { fontSize: 12, color: `${C.cacao}99`, marginTop: -6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 5,
    paddingRight: 14,
    minHeight: 40,
    borderRadius: 20,
  },
  chipIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  chipText: { fontSize: 14, color: C.cacao },
  chipTextSelected: { color: C.warmWhite, fontWeight: "600" },
  focusCard: { gap: 6, padding: 12, borderRadius: 14, backgroundColor: `${C.deepGreen}0D` },
  tipReassure: { fontSize: 14, lineHeight: 20, color: C.deepGreen, fontWeight: "600" },
  tipRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  tipIcon: { marginTop: 3 },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20, color: C.cacao },
  tipConsultText: { fontSize: 13, lineHeight: 19, color: C.cacao },
  tipConsultLabel: { fontWeight: "700", color: C.copper },
  hintLink: { fontSize: 14, fontWeight: "700", color: C.deepGreen },
  intensityRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  intensityBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: `${C.deepGreen}10`,
  },
  intensityBtnActive: { backgroundColor: C.deepGreen },
  intensityText: { fontSize: 12, color: C.deepGreen, fontWeight: "500" },
  intensityTextActive: { color: C.warmWhite, fontWeight: "600" },
  notesInput: {
    minHeight: 70,
    borderRadius: 12,
    backgroundColor: C.beige,
    fontSize: 14,
    color: C.deepGreen,
    textAlignVertical: "top",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  empty: { textAlign: "center", fontSize: 14, color: `${C.cacao}99`, paddingVertical: 20 },
  reassurance: {
    textAlign: "center",
    fontSize: 11,
    color: `${C.cacao}80`,
    fontStyle: "italic",
  },
  footer: { padding: 12, backgroundColor: C.beige },
  saveBtn: {
    minHeight: 46,
    borderRadius: 23,
    backgroundColor: C.deepGreen,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  saveText: { color: C.warmWhite, fontSize: 15, fontWeight: "700" },
  pressed: { opacity: 0.85 },
});
