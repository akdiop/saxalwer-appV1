import { Feather } from '@expo/vector-icons';
import { useLeaveScreen } from '../components/BackButton';
import { Audio, type AVPlaybackStatus } from 'expo-av';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { SaxalHeroCard, SaxalPage, SaxalPageHeading } from '../components/ui/SaxalPage';
import { colors } from '../constants/colors';
import { earnSeeds } from '../utils/seedsEvents';
import { useApp } from '../context/appcontext';
import {
  AUDIO_CONTENTS,
  AUDIO_TYPE_LABEL,
  AUDIO_TYPE_LABEL_WO,
  type AudioContent,
} from '../data/audioContent';

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds === 0 ? `${minutes} min` : `${minutes} min ${remainingSeconds}s`;
}

export default function AudioScreen() {
  const leaveScreen = useLeaveScreen();
  const { language, experienceMode } = useApp();
  const { width } = useWindowDimensions();
  const wo = language === 'wo';
  const guided = experienceMode === 'guide';
  const isWide = width >= 1080;

  // Une seule piste chargée à la fois. La pause garde la piste chargée ;
  // changer de piste retient la position de la précédente, pour reprendre
  // là où on s'était arrêtée plutôt qu'au début.
  const currentRef = useRef<{ id: string; sound: Audio.Sound } | null>(null);
  const positionsRef = useRef<Map<string, number>>(new Map());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [pausedId, setPausedId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [, setPositionsVersion] = useState(0);

  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true }).catch(() => {});
    return () => {
      currentRef.current?.sound.unloadAsync().catch(() => {});
    };
  }, []);

  const rememberPosition = (id: string, positionMillis: number) => {
    if (positionMillis > 1000) positionsRef.current.set(id, positionMillis);
    else positionsRef.current.delete(id);
    setPositionsVersion((v) => v + 1);
  };

  /** Décharge la piste en cours en retenant sa position. */
  const unloadCurrent = useCallback(async () => {
    const current = currentRef.current;
    currentRef.current = null;
    setPlayingId(null);
    setPausedId(null);
    if (!current) return;
    try {
      const status = await current.sound.getStatusAsync();
      if (status.isLoaded) rememberPosition(current.id, status.positionMillis);
    } catch {
      // Position perdue : la piste reprendra au début.
    }
    await current.sound.unloadAsync().catch(() => {});
  }, []);

  const loadAndPlay = useCallback(
    async (audio: AudioContent, fromStart = false) => {
      await unloadCurrent();
      if (fromStart) rememberPosition(audio.id, 0);
      setLoadingId(audio.id);
      try {
        const { sound } = await Audio.Sound.createAsync(
          { uri: audio.source! },
          { shouldPlay: true, positionMillis: positionsRef.current.get(audio.id) ?? 0 }
        );
        currentRef.current = { id: audio.id, sound };
        setPlayingId(audio.id);
        sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
          if (status.isLoaded && status.didJustFinish) {
            // Écoute terminée : la prochaine lecture repart du début.
            earnSeeds('audio_completed', `audio:${audio.id}`);
            rememberPosition(audio.id, 0);
            currentRef.current = null;
            setPlayingId(null);
            setPausedId(null);
            sound.unloadAsync().catch(() => {});
          }
        });
      } catch {
        await unloadCurrent();
      } finally {
        setLoadingId(null);
      }
    },
    [unloadCurrent]
  );

  /** Lecture → pause ; pause → reprise ; autre piste → reprise à sa position retenue. */
  const handlePlayToggle = useCallback(
    async (audio: AudioContent) => {
      if (audio.status !== 'disponible' || !audio.source) return;
      const current = currentRef.current;
      if (current?.id === audio.id) {
        if (playingId === audio.id) {
          await current.sound.pauseAsync().catch(() => {});
          setPlayingId(null);
          setPausedId(audio.id);
        } else {
          await current.sound.playAsync().catch(() => {});
          setPausedId(null);
          setPlayingId(audio.id);
        }
        return;
      }
      await loadAndPlay(audio);
    },
    [playingId, loadAndPlay]
  );

  const handleRestart = useCallback(
    async (audio: AudioContent) => {
      if (audio.status !== 'disponible' || !audio.source) return;
      const current = currentRef.current;
      if (current?.id === audio.id) {
        await current.sound.setPositionAsync(0).catch(() => {});
        await current.sound.playAsync().catch(() => {});
        rememberPosition(audio.id, 0);
        setPausedId(null);
        setPlayingId(audio.id);
        return;
      }
      await loadAndPlay(audio, true);
    },
    [loadAndPlay]
  );

  return (
    <SaxalPage contentContainerStyle={styles.pageContent}>
      <SaxalPageHeading
        eyebrow={wo ? 'Xibaar yu ñuy déglu' : 'Audio éducatif'}
        title={wo ? 'Déglu, ci sa ndànk' : 'Écouter, à votre rythme'}
        subtitle={
          wo
            ? 'Ay kàddu yu gàtt, yu dal te am njariñ, ngir nga dox te kenn du la gaawal, ci làkk mi la gën a neex.'
            : 'Des pistes courtes, calmes et utiles pour avancer sans pression, dans la langue qui te parle.'
        }
        onBack={leaveScreen}
        rightSlot={
          <View style={styles.headerActions}>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillText}>{wo ? 'Wolof' : 'Français'}</Text>
            </View>
            <View style={[styles.infoPill, guided && styles.infoPillAccent]}>
              <Text style={[styles.infoPillText, guided && styles.infoPillTextAccent]}>
                {guided ? 'Mode guide' : 'Mode libre'}
              </Text>
            </View>
          </View>
        }
      />

      <SaxalHeroCard
        badge={wo ? 'Bibliotek bu kàddu' : 'Bibliothèque audio'}
        title={wo ? 'Ay baat yu leer ngir jàng te bañ a rus' : 'Des voix claires pour apprendre sans gêne'}
        description={
          wo
            ? 'Site bi day jëfandikoo baat bu lewet te am teggin. Fii itam, noo ngi topp anam googu : xibaar yu yomb, yuy dalal xel te dëppoo ak sunu cosaan, ngir nga jàng ci kóolute.'
            : 'Le site pose une voix douce et digne. On reprend ici ce même ton : des contenus simples, rassurants et culturellement ancrés pour apprendre en confiance.'
        }
        footer={
          <View style={styles.heroMetaRow}>
            <View style={styles.heroMetaPill}>
              <Text style={styles.heroMetaLabel}>{wo ? 'Lim bi' : 'Catalogue'}</Text>
              <Text style={styles.heroMetaText}>{AUDIO_CONTENTS.length} {wo ? 'kàddu' : 'pistes'}</Text>
            </View>
            <View style={styles.heroMetaPill}>
              <Text style={styles.heroMetaLabel}>{wo ? 'Làkk yi' : 'Langues'}</Text>
              <Text style={styles.heroMetaText}>Français · Wolof</Text>
            </View>
          </View>
        }
      />

      <View style={styles.sectionHeader}>
        <View style={styles.sectionLead}>
          <Text style={styles.sectionEyebrow}>{wo ? 'Tànnéef' : 'Sélection'}</Text>
          <Text style={styles.sectionTitle}>
            {wo ? 'Tànnal li nga bëgg a déglu' : 'Choisir une écoute'}
          </Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>
            {AUDIO_CONTENTS.filter((item) => item.status === 'disponible').length} disponibles
          </Text>
        </View>
      </View>

      <View style={[styles.audioGrid, isWide && styles.audioGridWide]}>
        {AUDIO_CONTENTS.map((audio: AudioContent) => {
          const available = audio.status === 'disponible';
          const isPlaying = playingId === audio.id;
          const isLoading = loadingId === audio.id;
          const savedMillis = positionsRef.current.get(audio.id) ?? 0;
          const canResume = !isPlaying && (pausedId === audio.id || savedMillis > 0);

          return (
            <View
              key={audio.id}
              style={[styles.audioCard, isWide && styles.audioCardWide, guided && styles.audioCardGuided]}
            >
              <View style={styles.audioTopRow}>
                <View style={styles.tagRow}>
                  <View style={styles.typeTag}>
                    <Text style={styles.typeTagText}>
                      {wo ? AUDIO_TYPE_LABEL_WO[audio.type] : AUDIO_TYPE_LABEL[audio.type]}
                    </Text>
                  </View>
                  <Text style={styles.metaText}>{audio.language === 'wo' ? 'Wolof' : 'Francais'}</Text>
                  <Text style={styles.metaText}>· {formatDuration(audio.durationTarget)}</Text>
                </View>

                <View style={[styles.statusPill, available ? styles.statusPillReady : styles.statusPillSoon]}>
                  <Text
                    style={[
                      styles.statusPillText,
                      available ? styles.statusPillTextReady : styles.statusPillTextSoon,
                    ]}
                  >
                    {available ? 'Disponible' : 'Bientôt'}
                  </Text>
                </View>
              </View>

              <View style={styles.audioBody}>
                <Pressable
                  disabled={!available || isLoading}
                  onPress={() => handlePlayToggle(audio)}
                  style={[
                    styles.playButton,
                    guided && styles.playButtonGuided,
                    !available && styles.playButtonDisabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    available
                      ? `${isPlaying ? (wo ? 'Taxawal' : 'Mettre en pause') : canResume ? (wo ? 'Wéyal' : 'Reprendre') : wo ? 'Déglu' : 'Lire'} ${wo && audio.titleWo ? audio.titleWo : audio.title}`
                      : `${wo && audio.titleWo ? audio.titleWo : audio.title} ${wo ? 'dina ñëw ci lu yàggul' : 'bientôt disponible'}`
                  }
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Feather
                      name={!available ? 'clock' : isPlaying ? 'pause' : 'play'}
                      size={guided ? 24 : 20}
                      color={available ? colors.white : colors.copper}
                    />
                  )}
                </Pressable>

                <View style={styles.audioCopy}>
                  <Text style={[styles.audioTitle, guided && styles.audioTitleGuided]}>
                    {wo && audio.titleWo ? audio.titleWo : audio.title}
                  </Text>

                  <Text style={styles.audioDesc}>{wo && audio.descriptionWo ? audio.descriptionWo : audio.description}</Text>

                  <View style={styles.listenRow}>
                    <Feather name="headphones" size={14} color={colors.deepGreen} />
                    <Text style={styles.listenRowText}>
                      {available
                        ? isPlaying
                          ? wo
                            ? 'Mu ngi jàng'
                            : 'En cours de lecture'
                          : canResume
                            ? wo
                              ? 'Taxaw na : bësal ngir wéyal'
                              : 'En pause — touche pour reprendre'
                            : wo
                              ? 'Pare na, mën nga ko déglu'
                              : guided
                                ? 'Prêt pour une écoute guidée'
                                : 'Prêt à être écouté'
                        : wo
                          ? 'Ñu ngi koy waajal'
                          : 'Publication en cours'}
                    </Text>
                  </View>

                  {canResume ? (
                    <Pressable
                      onPress={() => handleRestart(audio)}
                      style={styles.restartButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Recommencer ${audio.title}`}
                    >
                      <Feather name="rotate-ccw" size={13} color={colors.deepGreen} />
                      <Text style={styles.restartButtonText}>{wo ? 'Tàmbaliwaat' : 'Recommencer'}</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.footerCard}>
        <Text style={styles.footerTitle}>{wo ? 'Fàttali bu am solo' : 'Rappel important'}</Text>
        <Text style={styles.footerText}>
          {wo
            ? 'SaxalWér day xamle te jubbal. Su ab màndarga jaaxalee la walla metit bi gën a metti, ab liggéeykatu wér-gu-yaram moo gën a baax ngir nga seeti.'
            : 'SaxalWér informe et oriente. Si un symptôme t’inquiète ou si la douleur s’aggrave, une professionnelle de santé reste la meilleure personne à consulter.'}
        </Text>
      </View>
    </SaxalPage>
  );
}

const styles = StyleSheet.create({
  restartButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  restartButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.deepGreen,
  },
  pageContent: {
    gap: 24,
  },
  headerActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  infoPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.14)',
  },
  infoPillAccent: {
    backgroundColor: 'rgba(166,93,64,0.08)',
    borderColor: 'rgba(166,93,64,0.2)',
  },
  infoPillText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    color: colors.cocoa,
    textTransform: 'uppercase',
  },
  infoPillTextAccent: {
    color: colors.terracotta,
  },
  heroMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  heroMetaPill: {
    minWidth: 150,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 3,
  },
  heroMetaLabel: {
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
  },
  heroMetaText: {
    fontSize: 15,
    color: colors.white,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  sectionLead: {
    gap: 5,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.terracotta,
  },
  sectionTitle: {
    color: colors.cocoa,
    fontSize: 26,
    lineHeight: 29,
    fontWeight: '600',
  },
  countPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(26,60,52,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.08)',
  },
  countPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.cocoa,
  },
  audioGrid: {
    gap: 16,
  },
  audioGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  audioCard: {
    width: '100%',
    borderRadius: 28,
    backgroundColor: '#FFFBF6',
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.12)',
    padding: 18,
    gap: 16,
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  audioCardWide: {
    width: '48.9%',
  },
  audioCardGuided: {
    padding: 22,
  },
  audioTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    alignItems: 'flex-start',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
  },
  typeTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(26,60,52,0.07)',
  },
  typeTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.cocoa,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.terracotta,
  },
  statusPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusPillReady: {
    backgroundColor: 'rgba(26,60,52,0.07)',
    borderColor: 'rgba(26,60,52,0.08)',
  },
  statusPillSoon: {
    backgroundColor: 'rgba(166,93,64,0.08)',
    borderColor: 'rgba(166,93,64,0.12)',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  statusPillTextReady: {
    color: colors.cocoa,
  },
  statusPillTextSoon: {
    color: colors.terracotta,
  },
  audioBody: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F3D2E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 4,
  },
  playButtonGuided: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  playButtonDisabled: {
    backgroundColor: '#F2E5D7',
    shadowOpacity: 0,
    elevation: 0,
  },
  audioCopy: {
    flex: 1,
    gap: 10,
  },
  audioTitle: {
    color: colors.cocoa,
    fontSize: 20,
    lineHeight: 23,
    fontWeight: '600',
  },
  audioTitleGuided: {
    fontSize: 22,
    lineHeight: 25,
  },
  audioDesc: {
    fontSize: 14,
    lineHeight: 23,
    color: 'rgba(74,47,39,0.76)',
  },
  listenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  listenRowText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.cocoa,
  },
  footerCard: {
    borderRadius: 24,
    backgroundColor: '#FFF8EF',
    borderWidth: 1,
    borderColor: 'rgba(166,93,64,0.12)',
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 6,
  },
  footerTitle: {
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: colors.terracotta,
  },
  footerText: {
    fontSize: 13,
    lineHeight: 20,
    color: 'rgba(74,47,39,0.74)',
  },
});
