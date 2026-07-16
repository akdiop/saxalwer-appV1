import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Pressable, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { MonContexteBody } from "../app/mon-contexte";
import { useActionTracking } from "../context/ActionTrackingContext";
import { useApp } from "../context/appcontext";
import { ARTICLES } from "../data/articles";
import { confirmAction } from "../utils/confirm";
import OrientationHistory from "./OrientationHistory";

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

export default function MonEspace({ onBack }: MonEspaceProps) {
  const router = useRouter();
  const { favorites, resetAppState, resetOnboarding, appLockEnabled, setAppLockCode, disableAppLock, lockApp } = useApp();
  const { clearHistory } = useActionTracking();
  // SamaWér et Mon Parcours sont fusionnés : un seul espace, plusieurs onglets.
  const [tab, setTab] = React.useState<"bienetre" | "parcours" | "contexte">("bienetre");
  const [modeDiscret, setModeDiscret] = React.useState(false);
  const [audioEdu, setAudioEdu] = React.useState(false);
  const [audioCalm, setAudioCalm] = React.useState(false);
  const [testimony, setTestimony] = React.useState(0);
  const [biometric, setBiometric] = React.useState(true);
  const [autoDelete, setAutoDelete] = React.useState(false);
  const [lockSheetOpen, setLockSheetOpen] = React.useState(false);
  const [lockCode, setLockCode] = React.useState('');
  const [lockConfirmCode, setLockConfirmCode] = React.useState('');
  const [lockError, setLockError] = React.useState('');
  const [lockBusy, setLockBusy] = React.useState(false);

  const testimonies = [
    "J'ai enfin compris mon cycle, et je me sens plus sereine.",
    "Le mode discret m'a permis d'utiliser l'app en toute confiance.",
    "Les audios d'apaisement m'aident à mieux dormir.",
  ];

  const favoriteArticles = favorites
    .map((id) => ARTICLES.find((article) => article.id === id))
    .filter((article): article is (typeof ARTICLES)[number] => Boolean(article))
    .slice(0, 5);

  const handleEraseData = async () => {
    const confirmed = await confirmAction({
      title: "Effacer toutes les données ?",
      message:
        "Cela supprimera ton profil, ton parcours, tes favoris, tes fiches et tes préférences enregistrées sur cet appareil.",
      confirmLabel: "Effacer et quitter",
      destructive: true,
    });
    if (!confirmed) return;
    clearHistory();
    await resetAppState();
    router.replace("/welcome" as never);
  };

  const openLockSheet = () => {
    setLockCode('');
    setLockConfirmCode('');
    setLockError('');
    setLockSheetOpen(true);
  };

  const closeLockSheet = () => {
    if (lockBusy) return;
    setLockSheetOpen(false);
    setLockCode('');
    setLockConfirmCode('');
    setLockError('');
  };

  const handleEnableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');
    const normalizedConfirmCode = lockConfirmCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError('Choisis un code à 4 chiffres.');
      return;
    }
    if (normalizedCode !== normalizedConfirmCode) {
      setLockError('Les deux codes ne correspondent pas.');
      return;
    }

    setLockBusy(true);
    const success = await setAppLockCode(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError("Impossible d'activer le code pour le moment.");
      return;
    }
    closeLockSheet();
  };

  const handleDisableAppLock = async () => {
    const normalizedCode = lockCode.replace(/\D/g, '');

    if (normalizedCode.length !== 4) {
      setLockError('Entre ton code actuel à 4 chiffres.');
      return;
    }

    setLockBusy(true);
    const success = await disableAppLock(normalizedCode);
    setLockBusy(false);

    if (!success) {
      setLockError('Le code actuel est incorrect.');
      return;
    }
    closeLockSheet();
  };

  const handleLockNow = () => {
    closeLockSheet();
    lockApp();
  };

  const handleRedoOnboarding = () => {
    resetOnboarding();
    router.push('/onboarding/age' as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={onBack} style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
              <Feather name="chevron-left" size={18} color={C.deepGreen} />
            </Pressable>
            <View>
              <Text style={styles.title}>{modeDiscret ? "Agenda Santé" : "SamaWér"}</Text>
              <Text style={styles.subtitle}>
                {modeDiscret
                  ? "Mode discret actif"
                  : tab === "bienetre"
                    ? "Journal, audio & apaisement — ton espace intime"
                    : tab === "parcours"
                      ? "Profil, favoris & paramètres"
                      : "Tes réglages de vie, d'apprentissage et de confidentialité"}
              </Text>
            </View>
          </View>
          <View style={styles.avatar}>
            <Feather name="user" size={18} color={C.deepGreen} />
          </View>
        </View>

        <Pressable onPress={() => setModeDiscret((v) => !v)} style={styles.discreteCard}>
          <View style={styles.discreteLeft}>
            <View style={[styles.discreteIcon, modeDiscret && styles.discreteIconOn]}>
              <Feather name={modeDiscret ? "eye-off" : "eye"} size={15} color={modeDiscret ? C.beige : C.deepGreen} />
            </View>
            <View>
              <Text style={[styles.discreteTitle, modeDiscret && styles.discreteTitleOn]}>Mode discret</Text>
              <Text style={[styles.discreteSub, modeDiscret && styles.discreteSubOn]}>
                {modeDiscret ? "Actif - contenu masqué" : "Masque les informations sensibles"}
              </Text>
            </View>
          </View>
          <Switch value={modeDiscret} onValueChange={setModeDiscret} thumbColor="#FFFFFF" trackColor={{ false: "rgba(74,47,39,0.2)", true: C.deepGreen }} />
        </Pressable>

        <View style={styles.tabsRow}>
          <Pressable
            onPress={() => setTab("bienetre")}
            style={[styles.tabBtn, tab === "bienetre" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === "bienetre" && styles.tabTextActive]}>Bien-être</Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("parcours")}
            style={[styles.tabBtn, tab === "parcours" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === "parcours" && styles.tabTextActive]}>Mon parcours</Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("contexte")}
            style={[styles.tabBtn, tab === "contexte" && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === "contexte" && styles.tabTextActive]}>Mon contexte</Text>
          </Pressable>
        </View>

        {tab === "contexte" ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <MonContexteBody />
        </ScrollView>
        ) : tab === "parcours" ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Section title="Mon profil" icon="user" color={C.deepGreen}>
            <LinkRow label="Modifier mon profil" sub="Nom, situation, santé" onPress={() => router.push('/edit-profile')} />
            <LinkRow label="Préférences" sub="Mode simplifié/complet, langue, discret" onPress={() => router.push('/preferences')} />
            <LinkRow label="Profil numérique" sub="Autonomie & contexte" onPress={() => router.push('/profil-numerique')} />
            <LinkRow label="Refaire l'onboarding" sub="Reprendre le profilage initial (âge, besoins...)" onPress={handleRedoOnboarding} />
          </Section>

          <Section title="Mes contenus" icon="heart" color={C.terracotta}>
            {favoriteArticles.length === 0 ? (
              <Text style={styles.bodyText}>Aucun article favori pour l&apos;instant — appuie sur le cœur d&apos;un article pour le garder ici.</Text>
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
            <LinkRow label="Mes fiches synthétiques" sub="À partager ou imprimer" onPress={() => router.push('/mes-fiches')} />
          </Section>

          <Section title="Mon historique" icon="clock" color={C.copper}>
            <OrientationHistory maxItems={5} />
          </Section>

          <Section title="Légal & contact" icon="file-text" color={C.green2}>
            <LinkRow label="Conditions générales d'utilisation" sub="" onPress={() => router.push('/cgu')} />
            <LinkRow label="Politique de confidentialité" sub="" onPress={() => router.push('/confidentialite')} />
            <LinkRow label="Mentions légales" sub="" onPress={() => router.push('/mentions-legales')} />
            <LinkRow label="Nous écrire" sub="contact@saxalwer.com" onPress={() => Linking.openURL('mailto:contact@saxalwer.com')} />
          </Section>

          <Section title="Paramètres avancés" icon="settings" color={C.cocoa}>
            <Pressable onPress={openLockSheet} style={styles.lockRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.linkLabel}>Code de l&apos;application</Text>
                <Text style={styles.linkSub}>
                  {appLockEnabled
                    ? "Un code protège l'ouverture de l'app"
                    : "Ajouter un code secret à 4 chiffres"}
                </Text>
              </View>
              <View style={[styles.lockStatusPill, appLockEnabled && styles.lockStatusPillActive]}>
                <Text style={[styles.lockStatusText, appLockEnabled && styles.lockStatusTextActive]}>
                  {appLockEnabled ? 'Actif' : 'Off'}
                </Text>
              </View>
            </Pressable>
          </Section>

          <Pressable onPress={handleEraseData} style={styles.dangerButton}>
            <Feather name="trash-2" size={15} color="#B23A2E" />
            <Text style={styles.dangerText}>Effacer mes données et quitter</Text>
          </Pressable>

          <View style={styles.footerNote}>
            <Feather name="lock" size={10} color={`${C.cocoa}66`} />
            <Text style={styles.footerText}>Tes données ne quittent jamais cet appareil.</Text>
          </View>
        </ScrollView>
        ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Section title="Journal personnel" icon="edit-3" color={C.terracotta}>
            <Text style={styles.bodyText}>{modeDiscret ? "██████ ██████████ ████..." : "Aujourd&apos;hui, je me sens plus à l&apos;écoute de mon corps."}</Text>
            <Pressable onPress={() => router.push('/journal')} style={styles.primaryAction}>
              <Feather name="edit-3" size={14} color={C.beige} />
              <Text style={styles.primaryActionText}>Écrire aujourd&apos;hui</Text>
            </Pressable>
          </Section>

          <Section title="Audio éducatif" icon="headphones" color={C.copper}>
            <Text style={styles.bodyText}>Comprendre mon cycle - 12:30</Text>
            <View style={styles.audioRow}>
              <Pressable onPress={() => setAudioEdu((v) => !v)} style={styles.audioButton}>
                <Feather name={audioEdu ? "pause" : "play"} size={16} color={C.beige} />
              </Pressable>
              <Text style={styles.audioHint}>{audioEdu ? "Lecture en cours" : "Appuie pour écouter"}</Text>
            </View>
          </Section>

          <Section title="Audio apaisement" icon="wind" color={C.green2}>
            <Text style={styles.bodyText}>Pluie sur la savane - 15:00</Text>
            <View style={styles.audioRow}>
              <Pressable onPress={() => setAudioCalm((v) => !v)} style={[styles.audioButton, { backgroundColor: C.green2 }]}>
                <Feather name={audioCalm ? "pause" : "play"} size={16} color={C.beige} />
              </Pressable>
              <Text style={styles.audioHint}>{audioCalm ? "Apaisement actif" : "Démarrer l'ambiance"}</Text>
            </View>
          </Section>

          <Section title="Témoignages anonymisés" icon="users" color={C.green2}>
            <Text style={styles.bodyText}>{modeDiscret ? "\"████████████████████\"" : `\"${testimonies[testimony]}\"`}</Text>
            <View style={styles.dotsRow}>
              {testimonies.map((_, i) => (
                <Pressable key={i} onPress={() => setTestimony(i)} style={[styles.dot, i === testimony && styles.dotOn]} />
              ))}
            </View>
          </Section>

          <Section title="Confidentialité" icon="shield" color={C.deepGreen}>
            <ToggleRow
              label="Déverrouillage biométrique"
              sub="Empreinte ou visage"
              value={biometric}
              onChange={setBiometric}
            />
            <ToggleRow
              label="Suppression auto (30j)"
              sub="Journaux et historique"
              value={autoDelete}
              onChange={setAutoDelete}
            />
          </Section>

          <Section title="Explorer" icon="compass" color={C.copper}>
            <LinkRow label="Mon orientation santé" sub="Évaluation adaptée" onPress={() => router.push('/orientation')} />
            <LinkRow label="À propos de SaxalWér" sub="Méthodologie et partenaires" onPress={() => router.push('/about')} />
          </Section>

          <View style={styles.footerNote}>
            <Feather name="lock" size={10} color={`${C.cocoa}66`} />
            <Text style={styles.footerText}>Tes données ne quittent jamais cet appareil.</Text>
          </View>
        </ScrollView>
        )}

        {lockSheetOpen ? (
          <View pointerEvents="box-none" style={styles.lockLayer}>
            <Pressable style={styles.lockBackdrop} onPress={closeLockSheet} />
            <View style={styles.lockSheet}>
              <View style={styles.lockHandle} />
              <Text style={styles.lockSheetTitle}>
                {appLockEnabled ? "Verrouillage de l'app" : 'Ajouter un code secret'}
              </Text>
              <Text style={styles.lockSheetSubtitle}>
                {appLockEnabled
                  ? "Entre ton code actuel pour retirer le verrou, ou verrouille l'application maintenant."
                  : "Choisis un code secret à 4 chiffres pour protéger l'ouverture de l'app sur cet appareil."}
              </Text>

              <View style={styles.lockInputGroup}>
                <Text style={styles.lockInputLabel}>{appLockEnabled ? 'Code actuel' : 'Code secret'}</Text>
                <TextInput
                  editable={!lockBusy}
                  keyboardType="number-pad"
                  maxLength={4}
                  onChangeText={(value) => {
                    setLockCode(value.replace(/[^0-9]/g, ''));
                    if (lockError) setLockError('');
                  }}
                  placeholder="0000"
                  placeholderTextColor="rgba(74,47,39,0.35)"
                  secureTextEntry
                  style={styles.lockInput}
                  textContentType="oneTimeCode"
                  value={lockCode}
                />
              </View>

              {!appLockEnabled ? (
                <View style={styles.lockInputGroup}>
                  <Text style={styles.lockInputLabel}>Confirmer le code</Text>
                  <TextInput
                    editable={!lockBusy}
                    keyboardType="number-pad"
                    maxLength={4}
                    onChangeText={(value) => {
                      setLockConfirmCode(value.replace(/[^0-9]/g, ''));
                      if (lockError) setLockError('');
                    }}
                    placeholder="0000"
                    placeholderTextColor="rgba(74,47,39,0.35)"
                    secureTextEntry
                    style={styles.lockInput}
                    textContentType="oneTimeCode"
                    value={lockConfirmCode}
                  />
                </View>
              ) : null}

              {lockError ? <Text style={styles.lockErrorText}>{lockError}</Text> : null}

              <View style={styles.lockButtonsRow}>
                <Pressable onPress={closeLockSheet} style={styles.lockSecondaryButton}>
                  <Text style={styles.lockSecondaryButtonText}>Annuler</Text>
                </Pressable>
                <Pressable
                  onPress={() => void (appLockEnabled ? handleDisableAppLock() : handleEnableAppLock())}
                  style={[styles.lockPrimaryButton, lockBusy && styles.lockPrimaryButtonDisabled]}
                >
                  <Text style={styles.lockPrimaryButtonText}>
                    {appLockEnabled ? 'Retirer le code' : 'Activer le code'}
                  </Text>
                </Pressable>
              </View>

              {appLockEnabled ? (
                <Pressable onPress={handleLockNow} style={styles.lockNowButton}>
                  <Feather name="lock" size={14} color={C.deepGreen} />
                  <Text style={styles.lockNowButtonText}>Verrouiller maintenant</Text>
                </Pressable>
              ) : null}

              <Text style={styles.lockHintText}>Le code reste stocké localement sur cet appareil.</Text>
            </View>
          </View>
        ) : null}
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

function ToggleRow({
  label,
  sub,
  value,
  onChange,
}: {
  label: string;
  sub: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleSub}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} thumbColor="#FFFFFF" trackColor={{ false: "rgba(74,47,39,0.25)", true: C.deepGreen }} />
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
    paddingTop: 12,
    paddingBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerLeft: {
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
  title: {
    fontSize: 31,
    lineHeight: 34,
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
    fontSize: 20,
    lineHeight: 24,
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
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#0F3D2E',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4A2F27',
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
    fontSize: 20,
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
    fontSize: 18,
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
