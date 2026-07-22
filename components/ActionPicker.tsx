import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { colors } from '../constants/colors';
import { useActionTracking } from '../context/ActionTrackingContext';

export type ActionPickerActionId =
  | 'continue_learning'
  | 'schedule_appointment'
  | 'prepare_consultation'
  | 'record_intention'
  | 'prepare_questions';

interface ActionPickerProps {
  articleId: number;
  articleTitle: string;
  onActionSelected?: (actionId: ActionPickerActionId) => void;
}

const ACTIONS: {
  id: ActionPickerActionId;
  label: string;
  labelEn: string;
  description: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  color: string;
}[] = [
  {
    id: 'continue_learning',
    label: 'Continuer à apprendre',
    labelEn: 'Continue learning',
    description: 'Explorer d\'autres ressources',
    icon: 'book-open-outline',
    color: colors.cocoa,
  },
  {
    id: 'schedule_appointment',
    label: 'Planifier une consultation',
    labelEn: 'Schedule appointment',
    description: 'Avec une professionnelle',
    icon: 'calendar-outline',
    color: colors.terracotta,
  },
  {
    id: 'prepare_consultation',
    label: 'Préparer ma consultation',
    labelEn: 'Prepare consultation',
    description: 'Générer un résumé à montrer',
    icon: 'file-document-outline',
    color: colors.copper,
  },
  {
    id: 'record_intention',
    label: 'Enregistrer mon intention',
    labelEn: 'Record intention',
    description: 'J\'agis sur cela',
    icon: 'checkbox-marked-circle-outline',
    color: colors.mutedSage,
  },
  {
    id: 'prepare_questions',
    label: 'Préparer mes questions',
    labelEn: 'Prepare questions',
    description: 'Pour une future consultation',
    icon: 'help-circle-outline',
    color: colors.espresso,
  },
];

export default function ActionPicker({
  articleId,
  articleTitle,
  onActionSelected,
}: ActionPickerProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [toastLabel, setToastLabel] = useState<string | null>(null);
  const { addAction } = useActionTracking();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const handleActionSelect = async (actionId: ActionPickerActionId) => {
    const action = ACTIONS.find((a) => a.id === actionId);
    if (!action) return;

    await addAction({
      type: 'read_article',
      subject: articleTitle,
      subjectId: articleId,
      details: action.label,
      actionId: action.id,
    });

    setIsVisible(false);
    onActionSelected?.(actionId);

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    setToastLabel(action.label);
    toastTimer.current = setTimeout(() => setToastLabel(null), 3200);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => setIsVisible(true)}
      >
        <MaterialCommunityIcons
          name="plus-circle"
          size={20}
          color={colors.white}
        />
        <Text style={styles.buttonText}>Choisir ma prochaine étape</Text>
      </TouchableOpacity>

      {toastLabel ? (
        <View style={styles.toast} pointerEvents="none">
          <MaterialCommunityIcons name="check-circle" size={18} color={colors.white} />
          <Text style={styles.toastText}>{toastLabel} — retrouve ta prochaine étape sur l&apos;accueil</Text>
        </View>
      ) : null}

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Choisis ta prochaine étape</Text>
                <Text style={styles.subtitleText}>
                  Elle t&apos;attendra sur l&apos;accueil, dans la carte « Votre prochain pas ».
                </Text>
              </View>
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color={colors.deepGreen}
                />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.actionsList} keyboardShouldPersistTaps="handled">
              {ACTIONS.map(action => (
                <TouchableOpacity
                  key={action.id}
                  style={styles.actionCard}
                  onPress={() => handleActionSelect(action.id)}
                >
                  <View style={[styles.iconBox, { backgroundColor: `${action.color}20` }]}>
                    <MaterialCommunityIcons
                      name={action.icon}
                      size={24}
                      color={action.color}
                    />
                  </View>
                  <View style={styles.actionInfo}>
                    <Text style={styles.actionLabel}>{action.label}</Text>
                    <Text style={styles.actionDescription}>{action.description}</Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={colors.mutedText}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.deepGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
    marginTop: 16,
  },
  buttonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  toast: {
    marginTop: 10,
    backgroundColor: colors.deepGreen,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toastText: {
    flex: 1,
    color: colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  subtitleText: {
    fontSize: 12,
    color: colors.mutedText,
    marginTop: 4,
    lineHeight: 17,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.cocoa,
  },
  actionsList: {
    paddingVertical: 8,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionInfo: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.cocoa,
    marginBottom: 2,
  },
  actionDescription: {
    fontSize: 12,
    color: colors.mutedText,
  },
});
