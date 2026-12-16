import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import SafeAreaView from "./SafeAreaView";

import { useApp } from "../context/appcontext";
import { ARTICLES } from "../data/articles";
import { AUDIO_CONTENTS } from "../data/audioContent";
import { notify } from "../utils/confirm";
import { GrainesBody } from "../screens/graines";
import GoalPicker from "./GoalPicker";
import OrientationHistory from "./OrientationHistory";
import SamaWerSimple from "./SamaWerSimple";
import BackButton from './BackButton';

function formatAudioDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds === 0 ? `${minutes} min` : `${minutes} min ${remainingSeconds}s`;
}

const C = {
  deepGreen: "#0F3D2E",
  green2: "#1A3C34",
  beige: "#F5F1E6",
  beige2: "#EDE5D0",
  sand: "#E8DCC8",
  terracotta: "#C26A3D",
  copper: "#B5622A",
  cocoa: "#4A2F27",
  card: "#FAF7F1",
};

interface MonEspaceProps {
  onBack: () => void;
}

type EspaceTab = "bienetre" | "parcours" | "graines";

// Onglet et défilement gardés le temps de la session : au retour d'une page
// ouverte depuis SamaWér, on retrouve l'onglet et l'endroit où l'on était.
let lastTab: EspaceTab = "bienetre";
const lastScroll: Record<EspaceTab, number> = { bienetre: 0, parcours: 0, graines: 0 };

export default function MonEspace({ onBack }: MonEspaceProps) {
  const router = useRouter();
  const {
    favorites,
    resetOnboarding,
    language,
    discreteMode: modeDiscret,
    toggleDiscreteMode,
    experienceMode,
    setExperienceMode,
  } = useApp();
  const wo = language === 'wo';
  const simple = experienceMode === 'guide';
  // SamaWér et Mon Parcours sont fusionnés : un seul espace, plusieurs onglets.
  const [tab, setTabState] = React.useState<EspaceTab>(lastTab);
  const setTab = (next: EspaceTab) => {
    lastTab = next;
    setTabState(next);
  };
  const scrollRef = React.useRef<ScrollView>(null);
  const restoredTab = React.useRef<EspaceTab | null>(null);
  const scrollProps = {
    ref: scrollRef,
    scrollEventThrottle: 100,
    onScroll: (event: { nativeEvent: { contentOffset: { y: number } } }) => {
      lastScroll[tab] = event.nativeEvent.contentOffset.y;
    },
    // Remet le défilement de l'onglet une fois son contenu affiché.
    onContentSizeChange: () => {
      if (restoredTab.current === tab) return;
      restoredTab.current = tab;
      if (lastScroll[tab] > 0) scrollRef.current?.scrollTo({ y: lastScroll[tab], animated: false });
    },
  };
  // Mode discret : le réglage global de l'app (et plus un état local à cet écran).
  const [audioEdu, setAudioEdu] = React.useState(false);
  const [audioCalm, setAudioCalm] = React.useState(false);


  // Rotation quotidienne pour ne pas montrer toujours le même contenu.
  const dayIndex = React.useMemo(() => new Date().getDate(), []);
  const educatifPool = React.useMemo(() => AUDIO_CONTENTS.filter((a) => a.type === "educatif"), []);
  const apaisementPool = React.useMemo(() => AUDIO_CONTENTS.filter((a) => a.type === "apaisement"), []);
  const educatifTrack = educatifPool[dayIndex % educatifPool.length];
  const apaisementTrack = apaisementPool[dayIndex % apaisementPool.length];

  const favoriteArticles = favorites
    .map((id) => ARTICLES.find((article) => article.id === id))
    .filter((article): article is (typeof ARTICLES)[number] => Boolean(article))
    .slice(0, 5);

  const handleRedoOnboarding = () => {
    resetOnboarding();
    router.push('/onboarding/age' as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <BackButton onPress={onBack} />
            {!modeDiscret ? (
              <Image
                source={require("../assets/brand/SAXALWER_Logo_fond-transparent.png")}
                style={styles.logoImage}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            ) : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{modeDiscret ? (wo ? "Kalandar Wér" : "Agenda Santé") : "SamaWér"}</Text>
              <Text style={styles.subtitle}>
                {modeDiscret
                  ? (wo ? "Mode nëbbu dafa dox" : "Mode discret actif")
                  : simple
                    ? (wo ? "Sa bérab bu nga moom" : "Ton espace à toi")
                  : tab === "bienetre"
                    ? (wo ? "Journal, kàddu & noflaay : sa bérab bu nëbbu" : "Journal, audio & apaisement — ton espace intime")
                    : tab === "parcours"
                      ? (wo ? "Profil, xibaar yi ak sa yoonu wér-gu-yaram" : "Profil, contenus et chemin santé")
                      : (wo ? "Say doomi jiwu ak tegu bu weer wi" : "Tes graines et le tirage du mois")}
              </Text>
            </View>
          </View>
        </View>
        {/* Bascule Complet / Simple, partagée avec l'accueil (réglage global). */}
        <View style={styles.modeSwitch} accessibilityRole="radiogroup">
          {([
            { mode: "complet", fr: "Complet", wo: "Bu mat" },
            { mode: "guide", fr: "Simple", wo: "Woyof" },
          ] as const).map((opt) => {
            const active = experienceMode === opt.mode;
            return (
              <Pressable
                key={opt.mode}
                onPress={() => setExperienceMode(opt.mode)}
                style={[styles.modeSwitchOption, active && styles.modeSwitchOptionActive]}
                hitSlop={{ top: 7, bottom: 7 }}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
              >
                <Text style={[styles.modeSwitchText, active && styles.modeSwitchTextActive]}>{wo ? opt.wo : opt.fr}</Text>
              </Pressable>
            );
          })}
        </View>

        {simple ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            <SamaWerSimple />
          </ScrollView>
        ) : (
        <>
        <Pressable
          onPress={toggleDiscreteMode}
          style={styles.discreteCard}
          accessibilityRole="switch"
          accessibilityState={{ checked: modeDiscret }}
          accessibilityLabel={wo ? "Mode nëbbu" : "Mode discret"}
          accessibilityHint={wo ? "Nëbbu xibaar yu am solo" : "Masque les informations sensibles"}
        >
          <View style={styles.discreteLeft}>
            <View style={[styles.discreteIcon, modeDiscret && styles.discreteIconOn]}>
              <Feather name={modeDiscret ? "eye-off" : "eye"} size={15} color={modeDiscret ? C.beige : C.deepGreen} />
            </View>
            <View>
              <Text style={[styles.discreteTitle, modeDiscret && styles.discreteTitleOn]}>{wo ? "Mode nëbbu" : "Mode discret"}</Text>
              <Text style={[styles.discreteSub, modeDiscret && styles.discreteSubOn]}>
                {modeDiscret
                  ? (wo ? "Ubbi na : xibaar yi nëbbu nañu" : "Actif - contenu masqué")
                  : (wo ? "Nëbb xibaar yu nëbbu yi" : "Masque les informations sensibles")}
              </Text>
            </View>
          </View>
          {/* Doublon de la carte (qui porte déjà le rôle switch) : masqué au lecteur d'écran. */}
          <Switch
            value={modeDiscret}
            onValueChange={toggleDiscreteMode}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            thumbColor="#FFFFFF"
            trackColor={{ false: "rgba(74,47,39,0.2)", true: C.deepGreen }}
          />
        </Pressable>

        <View style={styles.tabsRow} accessibilityRole="tablist">
          <Pressable
            onPress={() => setTab("bienetre")}
            style={[styles.tabBtn, tab === "bienetre" && styles.tabBtnActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === "bienetre" }}
          >
            <Text style={[styles.tabText, tab === "bienetre" && styles.tabTextActive]}>{wo ? "Jàmm ci yaram" : "Bien-être"}</Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("parcours")}
            style={[styles.tabBtn, tab === "parcours" && styles.tabBtnActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === "parcours" }}
          >
            <Text style={[styles.tabText, tab === "parcours" && styles.tabTextActive]}>{wo ? "Sama yoon" : "Mon parcours"}</Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("graines")}
            style={[styles.tabBtn, tab === "graines" && styles.tabBtnActive]}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === "graines" }}
          >
            <Text style={[styles.tabText, tab === "graines" && styles.tabTextActive]}>{wo ? "Doomi jiwu" : "Graines"}</Text>
          </Pressable>
        </View>

        {tab === "graines" ? (
        <ScrollView key={tab} {...scrollProps} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <GrainesBody />
        </ScrollView>
        ) : tab === "parcours" ? (
        <ScrollView key={tab} {...scrollProps} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Section title={wo ? "Sama profil" : "Mon profil"} icon="user" color={C.deepGreen}>
            <LinkRow label={wo ? "Soppi sama profil" : "Modifier mon profil"} sub={wo ? "Tur, mbir, wér-gu-yaram" : "Nom, situation, santé"} onPress={() => router.push('/edit-profile')} />
            <LinkRow label={wo ? "Tur bu nëbbu ci mbootaay mi" : "Pseudonyme communauté"} sub={wo ? "Tur wi ñuy gis ci « Espace discussion »" : "Le nom affiché dans l'Espace discussion"} onPress={() => router.push('/login')} />
            <LinkRow label={wo ? "Sama dund" : "Mon contexte de vie"} sub={wo ? "Dund, jàng ak sutura" : "Vie, apprentissage et confidentialité"} onPress={() => router.push('/mon-contexte' as never)} />
            <LinkRow label={wo ? "Defaraat dalal bi (onboarding)" : "Refaire l'onboarding"} sub={wo ? "Tàmbaliwaat laaj yu njëkk yi (at, aajo...)" : "Reprendre le profilage initial (âge, besoins...)"} onPress={handleRedoOnboarding} />
          </Section>

          <Section title={wo ? "Li ma denc" : "Mes contenus"} icon="heart" color={C.terracotta}>
            {favoriteArticles.length === 0 ? (
              <Text style={styles.bodyText}>{wo ? "Dencagulo benn article : bësal xol bi ci ab article ngir denc ko fii." : "Aucun article favori pour l’instant — appuie sur le cœur d’un article pour le garder ici."}</Text>
            ) : (
              favoriteArticles.map((article) => (
                <LinkRow
                  key={article.id}
                  label={article.title}
                  sub={article.category}
                  onPress={() => router.push(`/bibliotheque/${article.id}` as never)}
                />
              ))
            )}
            <LinkRow label={wo ? "Samay fiche synthétique" : "Mes fiches synthétiques"} sub={wo ? "Ngir séddoo walla imprimer" : "À partager ou imprimer"} onPress={() => router.push('/mes-fiches')} />
          </Section>

          <Section title={wo ? "Sama yoonu wér-gu-yaram" : "Mon chemin santé"} icon="target" color={C.copper}>
            <GoalPicker wo={wo} />
            <LinkRow label={wo ? "Samay jubluwaay ci wér-gu-yaram" : "Mes objectifs santé"} sub={wo ? "Jubluwaay yu yomb, ndànk-ndànk" : "Des buts simples, pas à pas"} onPress={() => router.push('/objectifs' as never)} />
            <LinkRow label={wo ? "Sama jubbal ci wér-gu-yaram" : "Mon orientation santé"} sub={wo ? "Xayma bu dëppoo ak yaw" : "Évaluation adaptée"} onPress={() => router.push('/orientation')} />
            <LinkRow label={wo ? "Sama njàng" : "Mon apprentissage"} sub={wo ? "Li ma jàng ak li ma xam" : "Ce que j'ai lu et appris"} onPress={() => router.push('/apprentissage' as never)} />
            <LinkRow label={wo ? "Ñi ma wóolu" : "Mon réseau de confiance"} sub={wo ? "Ba 3 nit yu la jege yu nga tànn" : "Jusqu'à 3 proches choisis"} onPress={() => router.push('/reseau-confiance' as never)} />
          </Section>

          <Section title={wo ? "Sama consultation" : "Ma consultation"} icon="clipboard" color={C.deepGreen}>
            <LinkRow label={wo ? "Waajal, wax li ma tere, bind" : "Préparer, débloquer, noter"} sub={wo ? "Laata, bu ma demul, ak ginnaaw" : "Avant, si je n'y suis pas allée, et après"} onPress={() => router.push('/ma-consultation' as never)} />
          </Section>

          <Section title={wo ? "Li weesu" : "Mon historique"} icon="clock" color={C.copper}>
            <OrientationHistory maxItems={5} />
          </Section>

          <Pressable onPress={() => router.push('/parametres' as never)} style={styles.settingsLink} accessibilityRole="button">
            <Text style={styles.settingsLinkText}>
              {wo ? "Code, denc, yoon, jokkoo, far samay xibaar" : "Code, sauvegarde, légal, contact, effacer mes données"}
            </Text>
            <Text style={styles.settingsLinkAction}>{wo ? "Paramètres ›" : "Paramètres ›"}</Text>
          </Pressable>

          <View style={styles.footerNote}>
            <Feather name="lock" size={10} color={`${C.cocoa}66`} />
            <Text style={styles.footerText}>{wo ? "Say xibaar duñu génn mukk ci telefon bii." : "Tes données ne quittent jamais cet appareil."}</Text>
          </View>
        </ScrollView>
        ) : (
        <ScrollView key={tab} {...scrollProps} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Section title={wo ? "Sama journal" : "Journal personnel"} icon="edit-3" color={C.terracotta}>
            <Text
              style={styles.bodyText}
              accessibilityLabel={modeDiscret ? (wo ? "Lu ñu nëbbu" /* wo : à valider */ : "Contenu masqué") : undefined}
            >
              {modeDiscret ? "██████ ██████████ ████..." : (wo ? "Tey, maa ngi gën a déglu sama yaram." : "Aujourd'hui, je me sens plus à l'écoute de mon corps.")}</Text>
            <Pressable onPress={() => router.push('/journal')} style={styles.primaryAction} accessibilityRole="button">
              <Feather name="edit-3" size={14} color={C.beige} />
              <Text style={styles.primaryActionText}>{wo ? "Bind tey" : "Écrire aujourd'hui"}</Text>
            </Pressable>
          </Section>

          <Section title={wo ? "Audio jàng" : "Audio éducatif"} icon="headphones" color={C.copper}>
            <Text style={styles.bodyText}>
              {(wo ? educatifTrack.titleWo || educatifTrack.title : educatifTrack.title)} - {formatAudioDuration(educatifTrack.durationTarget)}
            </Text>
            <View style={styles.audioRow}>
              <Pressable
                onPress={() => {
                  if (educatifTrack.status !== "disponible") {
                    notify("SaxalWér", wo ? "Lii dina ñëw ci lu yàggul." : "Cette piste arrive bientôt.");
                    return;
                  }
                  setAudioEdu((v) => !v);
                }}
                style={styles.audioButton}
                hitSlop={2}
                accessibilityRole="button"
                accessibilityLabel={
                  educatifTrack.status !== "disponible"
                    ? (wo ? "Dina ñëw ci lu yàggul" : "Bientôt disponible")
                    : audioEdu
                      ? (wo ? "Taxaw" : "Mettre en pause")
                      : (wo ? "Déglu" : "Écouter")
                }
              >
                <Feather name={educatifTrack.status !== "disponible" ? "clock" : audioEdu ? "pause" : "play"} size={16} color={C.beige} />
              </Pressable>
              <Text style={styles.audioHint}>
                {educatifTrack.status !== "disponible"
                  ? (wo ? "Dina ñëw ci lu yàggul" : "Bientôt disponible")
                  : audioEdu
                    ? (wo ? "Mu ngi jàng" : "Lecture en cours")
                    : (wo ? "Bësal ngir déglu" : "Appuie pour écouter")}
              </Text>
            </View>
          </Section>

          <Section title={wo ? "Kàddu ngir dalal xel" : "Audio apaisement"} icon="wind" color={C.green2}>
            <Text style={styles.bodyText}>
              {(wo ? apaisementTrack.titleWo || apaisementTrack.title : apaisementTrack.title)} - {formatAudioDuration(apaisementTrack.durationTarget)}
            </Text>
            <View style={styles.audioRow}>
              <Pressable
                onPress={() => {
                  if (apaisementTrack.status !== "disponible") {
                    notify("SaxalWér", wo ? "Lii dina ñëw ci lu yàggul." : "Cette piste arrive bientôt.");
                    return;
                  }
                  setAudioCalm((v) => !v);
                }}
                style={[styles.audioButton, { backgroundColor: C.green2 }]}
                hitSlop={2}
                accessibilityRole="button"
                accessibilityLabel={
                  apaisementTrack.status !== "disponible"
                    ? (wo ? "Dina ñëw ci lu yàggul" : "Bientôt disponible")
                    : audioCalm
                      ? (wo ? "Taxaw" : "Mettre en pause")
                      : (wo ? "Déglu" : "Écouter")
                }
              >
                <Feather name={apaisementTrack.status !== "disponible" ? "clock" : audioCalm ? "pause" : "play"} size={16} color={C.beige} />
              </Pressable>
              <Text style={styles.audioHint}>
                {apaisementTrack.status !== "disponible"
                  ? (wo ? "Dina ñëw ci lu yàggul" : "Bientôt disponible")
                  : audioCalm
                    ? (wo ? "Noflaay bi ubbi na" : "Apaisement actif")
                    : (wo ? "Tàmbali woy bi" : "Démarrer l'ambiance")}
              </Text>
            </View>
          </Section>

          {/* Les témoignages réels (une fois recueillis) sont dans l'Espace de discussion. */}
          <Section title={wo ? "Yaw kese nekkoo ci" : "Tu n'es pas seule"} icon="users" color={C.green2}>
            <LinkRow label={wo ? "Ndax man kese laa ko am ?" : "Suis-je seule ?"} sub={wo ? "Li jigéen ñu bari di dund te duñu ko wax" : "Ce que beaucoup vivent sans le dire"} onPress={() => router.push('/pas-seule' as never)} />
          </Section>

          <View style={styles.footerNote}>
            <Feather name="lock" size={10} color={`${C.cocoa}66`} />
            <Text style={styles.footerText}>{wo ? "Say xibaar duñu génn mukk ci telefon bii." : "Tes données ne quittent jamais cet appareil."}</Text>
          </View>
        </ScrollView>
        )}
        </>
        )}

      </View>
    </SafeAreaView>
  );
}

function Section({
  title,
  icon,
  color,
  children,
}: {
  title: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionIconWrap, { backgroundColor: `${color}1A` }]}>
          <Feather name={icon} size={16} color={color} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}


function LinkRow({ label, sub, onPress }: { label: string; sub: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.linkLabel}>{label}</Text>
        <Text style={styles.linkSub}>{sub}</Text>
      </View>
      <Feather name="chevron-right" size={16} color={`${C.cocoa}66`} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.beige,
  },
  container: {
    flex: 1,
    backgroundColor: C.beige,
    position: 'relative',
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(15,61,46,0.08)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(15,61,46,0.14)",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15,61,46,0.12)",
  },
  logoImage: {
    width: 32,
    height: 32,
  },
  title: {
    marginTop: 6,
    fontSize: 26,
    lineHeight: 30,
    color: C.deepGreen,
    fontWeight: "600",
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: `${C.cocoa}80`,
    fontStyle: "italic",
  },
  discreteCard: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(15,61,46,0.08)",
    borderWidth: 1,
    borderColor: "rgba(15,61,46,0.14)",
  },
  discreteLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  discreteIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15,61,46,0.14)",
  },
  discreteIconOn: {
    backgroundColor: "rgba(15,61,46,0.7)",
  },
  discreteTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: C.deepGreen,
  },
  discreteTitleOn: {
    color: C.deepGreen,
  },
  discreteSub: {
    fontSize: 11,
    color: `${C.cocoa}99`,
  },
  discreteSubOn: {
    color: `${C.cocoa}CC`,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 24,
    gap: 12,
  },
  sectionCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: `${C.sand}B0`,
    shadowColor: C.cocoa,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  sectionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 22,
    color: C.deepGreen,
    fontWeight: "600",
  },
  bodyText: {
    fontSize: 13,
    lineHeight: 20,
    color: `${C.cocoa}D9`,
  },
  primaryAction: {
    marginTop: 10,
    borderRadius: 14,
    backgroundColor: C.terracotta,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  primaryActionText: {
    color: C.beige,
    fontSize: 13,
    fontWeight: "600",
  },
  audioRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  audioButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.copper,
  },
  audioHint: {
    fontSize: 12,
    color: `${C.cocoa}99`,
  },
  dotsRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(15,61,46,0.25)",
  },
  dotOn: {
    width: 20,
    borderRadius: 99,
    backgroundColor: C.deepGreen,
  },
  toggleRow: {
    borderRadius: 14,
    backgroundColor: "rgba(232,220,200,0.45)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  toggleRowDisabled: {
    opacity: 0.55,
  },
  toggleLabel: {
    fontSize: 13,
    color: C.deepGreen,
    fontWeight: "500",
  },
  toggleSub: {
    marginTop: 1,
    fontSize: 11,
    color: `${C.cocoa}80`,
  },
  linkRow: {
    borderRadius: 14,
    backgroundColor: "rgba(232,220,200,0.45)",
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  linkLabel: {
    fontSize: 13,
    color: C.deepGreen,
    fontWeight: "500",
  },
  linkSub: {
    marginTop: 1,
    fontSize: 11,
    color: `${C.cocoa}80`,
  },
  modeSwitch: {
    flexDirection: "row",
    alignSelf: "flex-end",
    marginRight: 18,
    marginBottom: 6,
    padding: 3,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E3D9CA",
    backgroundColor: "#FFF9F1",
  },
  modeSwitchOption: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  modeSwitchOptionActive: { backgroundColor: C.deepGreen },
  modeSwitchText: { fontSize: 12, fontWeight: "700", color: C.deepGreen },
  modeSwitchTextActive: { color: "#FFF9F1" },
  settingsLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(15,61,46,0.08)",
  },
  settingsLinkText: { flex: 1, fontSize: 13, color: C.deepGreen },
  settingsLinkAction: { fontSize: 14, fontWeight: "700", color: C.deepGreen },
  footerNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 2,
  },
  footerText: {
    fontSize: 10,
    color: `${C.cocoa}66`,
    fontStyle: "italic",
  },
  pressed: {
    opacity: 0.9,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#EDE5D0',
    borderRadius: 14,
    padding: 4,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  tabBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#0F3D2E',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4A2F27',
    textAlign: 'center',
  },
  tabTextActive: {
    color: '#F5F1E6',
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(178,58,46,0.35)',
    paddingVertical: 13,
    marginTop: 4,
  },
  dangerText: {
    color: '#B23A2E',
    fontSize: 13,
    fontWeight: '700',
  },
  lockRow: {
    borderRadius: 14,
    backgroundColor: "rgba(232,220,200,0.45)",
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  lockStatusPill: {
    minWidth: 50,
    minHeight: 26,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: '#F1E7DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockStatusPillActive: {
    backgroundColor: C.deepGreen,
  },
  lockStatusText: {
    color: C.cocoa,
    fontSize: 11,
    fontWeight: '800',
  },
  lockStatusTextActive: {
    color: C.beige,
  },
  lockLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 60,
    justifyContent: 'flex-end',
  },
  lockBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26,60,52,0.18)',
  },
  lockSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: '#FFF9F2',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#E9DCCB',
    gap: 12,
  },
  lockHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D7C9B8',
    marginBottom: 4,
  },
  lockSheetTitle: {
    color: C.cocoa,
    fontSize: 18,
    fontWeight: '800',
  },
  lockSheetSubtitle: {
    color: `${C.cocoa}99`,
    fontSize: 13,
    lineHeight: 20,
  },
  lockInputGroup: {
    gap: 6,
  },
  lockInputLabel: {
    color: C.cocoa,
    fontSize: 13,
    fontWeight: '700',
  },
  lockInput: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.sand,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    color: C.cocoa,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 6,
  },
  lockErrorText: {
    color: '#8F3529',
    fontSize: 13,
    fontWeight: '700',
  },
  lockButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  lockSecondaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.sand,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
  },
  lockSecondaryButtonText: {
    color: C.cocoa,
    fontSize: 14,
    fontWeight: '700',
  },
  lockPrimaryButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.deepGreen,
  },
  lockPrimaryButtonDisabled: {
    opacity: 0.58,
  },
  lockPrimaryButtonText: {
    color: C.beige,
    fontSize: 14,
    fontWeight: '800',
  },
  lockNowButton: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCE8E1',
    backgroundColor: '#E8F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  lockNowButtonText: {
    color: C.cocoa,
    fontSize: 14,
    fontWeight: '800',
  },
  lockHintText: {
    color: `${C.cocoa}99`,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
});
