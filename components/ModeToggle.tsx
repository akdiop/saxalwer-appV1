import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';

export default function ModeToggle() {
  const { experienceMode, setExperienceMode } = useApp();
  const [showInfo, setShowInfo] = React.useState(false);
  const guidedMode = experienceMode === 'guide';

  const handleModeChange = () => {
    setExperienceMode(guidedMode ? 'complet' : 'guide');
  };

  return (
    <>
      <View style={[styles.container, guidedMode && styles.containerGuided]}>
        <TouchableOpacity
          style={styles.mainArea}
          onPress={handleModeChange}
          onLongPress={() => setShowInfo(true)}
          accessibilityRole="switch"
          accessibilityState={{ checked: guidedMode }}
          accessibilityLabel="Activer ou désactiver le mode simplifié"
        >
          <View style={[styles.switchTrack, guidedMode && styles.switchTrackOn]}>
            <View style={[styles.switchThumb, guidedMode && styles.switchThumbOn]} />
          </View>

          <MaterialCommunityIcons
            name={guidedMode ? 'book-open-variant' : 'layers-outline'}
            size={20}
            color={colors.deepGreen}
          />

          <View style={styles.textBlock}>
            <Text style={styles.label}>{guidedMode ? 'Mode Simplifié ON' : 'Mode Complet'}</Text>
            <Text style={styles.hint}>
              {guidedMode ? 'Parcours simplifié, audio prioritaire' : 'Toutes les rubriques disponibles'}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.infoButton}
          onPress={() => setShowInfo(true)}
          accessibilityRole="button"
          accessibilityLabel="Découvrir la différence entre mode simplifié et mode complet"
        >
          <MaterialCommunityIcons name="help-circle-outline" size={20} color={colors.deepGreen} />
        </TouchableOpacity>
      </View>

      <Modal visible={showInfo} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Modes d&apos;expérience</Text>
              <TouchableOpacity onPress={() => setShowInfo(false)} accessibilityRole="button" accessibilityLabel="Fermer">
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={colors.deepGreen}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.content}>
              <View style={styles.modeCard}>
                <MaterialCommunityIcons
                  name="book-open-variant"
                  size={24}
                  color={colors.terracotta}
                />
                <View style={styles.modeInfo}>
                  <Text style={styles.modeName}>Mode Simplifié</Text>
                  <Text style={styles.modeDescription}>
                    Mêmes rubriques qu&apos;en mode complet{`\n`}Cartes plus grandes, moins de texte{`\n`}Audio prioritaire, sans personnalisation
                  </Text>
                </View>
              </View>

              <View style={styles.modeCard}>
                <MaterialCommunityIcons
                  name="layers-outline"
                  size={24}
                  color={colors.deepGreen}
                />
                <View style={styles.modeInfo}>
                  <Text style={styles.modeName}>Mode Complet</Text>
                  <Text style={styles.modeDescription}>
                    Toutes les rubriques{`\n`}Suggestions et contenus additionnels{`\n`}Personnalisation complète
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={() => setShowInfo(false)}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>Compris</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.linen,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(26,60,52,0.12)',
  },
  containerGuided: {
    backgroundColor: '#EFF4F0',
    borderColor: 'rgba(26,60,52,0.26)',
  },
  mainArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTrack: {
    width: 42,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#D9CEC1',
    padding: 3,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: colors.deepGreen,
  },
  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.white,
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
  textBlock: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.cocoa,
  },
  hint: {
    fontSize: 11,
    color: colors.mutedText,
    marginTop: 2,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    width: '85%',
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.cocoa,
  },
  content: {
    gap: 12,
    marginBottom: 16,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    backgroundColor: colors.beige,
    borderRadius: 8,
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.cocoa,
    marginBottom: 4,
  },
  modeDescription: {
    fontSize: 12,
    color: colors.mutedText,
    lineHeight: 16,
  },
  button: {
    backgroundColor: colors.deepGreen,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
});
