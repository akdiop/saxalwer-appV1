import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../constants/colors';
import type { Orientation, TrackedAction } from '../context/ActionTrackingContext';
import { useActionTracking } from '../context/ActionTrackingContext';
import { confirmAction } from '../utils/confirm';
import UrgencyBadge from './UrgencyBadge';

interface NextStepProps {
  onPress?: () => void;
  wo?: boolean;
}

export default function NextStep({ onPress, wo = false }: NextStepProps) {
  const router = useRouter();
  const { nextStep, completeOrientation } = useActionTracking();

  // Aucune étape en attente : plutôt qu'un « à jour » sans action, on
  // propose de préparer une consultation.
  if (!nextStep) {
    return (
      <TouchableOpacity
        style={styles.prepareTile}
        onPress={() => router.push('/ma-consultation' as never)}
        accessibilityRole="button"
      >
        <View style={styles.prepareIcon}>
          <MaterialCommunityIcons name="clipboard-text-outline" size={20} color={colors.deepGreen} />
        </View>
        <View style={styles.content}>
          <Text style={styles.prepareTitle}>
            {wo ? 'Waajal ab consultation' : 'Préparer une consultation'}
          </Text>
          <Text style={styles.prepareSubtitle}>
            {wo
              ? 'Say laaj ak say màndarga, pare nañu ngir rendez-vous bi.'
              : 'Tes questions et tes symptômes, prêts pour le rendez-vous.'}
          </Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.copper} />
      </TouchableOpacity>
    );
  }

  const isOrientation = nextStep && 'recommendation' in nextStep;
  const orientation = isOrientation ? (nextStep as Orientation) : null;
  const action = !isOrientation ? (nextStep as TrackedAction) : null;

  const title = isOrientation
    ? orientation?.recommendation || orientation?.subject
    : action?.details || action?.subject;
  const subtitle = isOrientation
    ? `${wo ? 'Ginnaaw' : 'Suite à'} : ${orientation?.subject}`
    : new Date(action?.timestamp || 0).toLocaleDateString('fr-FR');

  const handlePress = async () => {
    if (isOrientation) {
      const confirmed = await confirmAction({
        title: wo ? 'Seetsi nga doktoor ?' : 'Tu as consulté ?',
        message: wo ? 'Ndax nu bind ne jubbal bii mat na ?' : 'Marquer cette orientation comme complétée ?',
        confirmLabel: wo ? 'Waaw, seetsi naa doktoor' : "Oui, j'ai consulté",
        cancelLabel: wo ? 'Ci kanam' : 'Plus tard',
      });

      if (confirmed) {
        completeOrientation(nextStep.id);
        router.push('/ma-consultation?onglet=apres' as never);
      }
    } else if (action?.actionId === 'continue_learning') {
      router.push('/bibliotheque' as never);
    } else if (action?.actionId === 'schedule_appointment') {
      router.push('/calendrier' as never);
    } else if (action?.actionId === 'prepare_consultation' && action.subjectId) {
      // Renvoie directement sur la section "Préparer ma consultation" de
      // l'article d'origine, pas seulement en haut de la page.
      router.push(`/bibliotheque/${action.subjectId}?focus=consultationPrep` as never);
    } else if (action?.actionId === 'prepare_questions' && action.subjectId) {
      router.push(`/bibliotheque/${action.subjectId}?focus=savedQuestions` as never);
    } else if (action?.subjectId) {
      // Action sans destination dédiée (ex. "Enregistrer mon intention") ou
      // donnée existante enregistrée avant l'ajout d'actionId : retourne au
      // sujet d'origine.
      router.push(`/bibliotheque/${action.subjectId}` as never);
    } else {
      onPress?.();
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.header}>
        <MaterialCommunityIcons
          name={isOrientation ? 'flag-outline' : 'lightning-bolt-outline'}
          size={20}
          color={colors.copper}
        />
        <Text style={styles.label}>
          {isOrientation
            ? wo ? 'Jubbal bu jiitu' : 'Orientation prioritaire'
            : wo ? 'Sa jéego bu ci topp' : 'Ton prochain pas'}
        </Text>
      </View>

      <View style={styles.content}>
        <View style={styles.titleSection}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {isOrientation && orientation?.urgencyLevel && (
            <UrgencyBadge
              urgencyLevel={orientation.urgencyLevel}
              size="small"
              showLabel={false}
            />
          )}
        </View>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={20}
        color={colors.mutedText}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderLeftWidth: 4,
    borderLeftColor: colors.copper,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.copper,
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.cocoa,
  },
  subtitle: {
    fontSize: 12,
    color: colors.mutedText,
  },
  prepareTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DBCA',
    backgroundColor: colors.white,
  },
  prepareIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0EAD9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prepareTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.deepGreen,
    marginBottom: 2,
  },
  prepareSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedText,
  },
});
