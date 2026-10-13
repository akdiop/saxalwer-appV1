import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UrgencyLevel } from '../constants/urgency';
import { secureStorage } from '../utils/secureStorage';

export interface TrackedAction {
  id: string;
  timestamp: number;
  type: 'read_article' | 'consulted_chatbot' | 'scheduled_appointment' | 'recorded_intention' | 'recorded_goal';
  subject: string;
  subjectId?: number;
  urgencyLevel?: UrgencyLevel;
  details?: string;
  completed?: boolean;
  // Identifie précisément l'étape choisie dans l'ActionPicker (ex.
  // 'prepare_consultation', 'schedule_appointment'...), pour que « Votre
  // prochain pas » puisse renvoyer vers la bonne destination plutôt que de
  // toujours retomber sur l'article d'origine.
  actionId?: string;
}

export interface Orientation {
  id: string;
  timestamp: number;
  subject: string;
  subjectId?: number;
  urgencyLevel: UrgencyLevel;
  recommendation: string;
  action?: 'continue_learning' | 'schedule_appointment' | 'prepare_consultation' | 'monitor';
  completed: boolean;
  completedAt?: number;
}

export interface SavedQuestion {
  id: string;
  createdAt: number;
  question: string;
  topic: string;
  topicId?: number;
}

export interface DeclaredSymptom {
  id: string;
  timestamp: number;
  flowId: string;
  label: string;
  qa: { question: string; answer: string }[];
}

interface ActionTrackingContextType {
  // Action tracking
  actions: TrackedAction[];
  addAction: (action: Omit<TrackedAction, 'id' | 'timestamp'>) => void;
  
  // Orientation history
  orientations: Orientation[];
  addOrientation: (orientation: Omit<Orientation, 'id' | 'timestamp'>) => void;
  completeOrientation: (id: string) => void;
  
  // Questions
  savedQuestions: SavedQuestion[];
  addQuestion: (question: string, topic: string, topicId?: number) => void;
  removeQuestion: (id: string) => void;
  getQuestionsByTopic: (topic: string) => SavedQuestion[];

  // Symptômes déclarés dans le chatbot (une entrée par questionnaire de
  // triage complété), pour la fiche de consultation.
  declaredSymptoms: DeclaredSymptom[];
  addDeclaredSymptom: (symptom: Omit<DeclaredSymptom, 'id' | 'timestamp'>) => void;

  // Next step
  nextStep: TrackedAction | Orientation | null;

  // History
  clearHistory: () => void;
}

const ActionTrackingContext = createContext<ActionTrackingContextType | undefined>(undefined);

export function ActionTrackingProvider({ children }: { children: React.ReactNode }) {
  const [actions, setActions] = useState<TrackedAction[]>([]);
  const [orientations, setOrientations] = useState<Orientation[]>([]);
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);
  const [declaredSymptoms, setDeclaredSymptoms] = useState<DeclaredSymptom[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Questions, symptômes déclarés (questions/réponses du triage) et
  // historique d'orientation : données de santé, donc stockage sécurisé
  // (trousseau natif ou chiffrement web). Les anciennes valeurs en clair sont
  // migrées automatiquement à la première lecture.
  const STORAGE_KEYS = {
    actions: 'saxalwer_tracked_actions',
    orientations: 'saxalwer_orientations',
    questions: 'saxalwer_saved_questions',
    declaredSymptoms: 'saxalwer_declared_symptoms',
  };

  // Load from storage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [actionsData, orientationsData, questionsData, declaredSymptomsData] = await Promise.all([
          secureStorage.getItem(STORAGE_KEYS.actions),
          secureStorage.getItem(STORAGE_KEYS.orientations),
          secureStorage.getItem(STORAGE_KEYS.questions),
          secureStorage.getItem(STORAGE_KEYS.declaredSymptoms),
        ]);

        if (actionsData) setActions(JSON.parse(actionsData));
        if (orientationsData) setOrientations(JSON.parse(orientationsData));
        if (questionsData) setSavedQuestions(JSON.parse(questionsData));
        if (declaredSymptomsData) setDeclaredSymptoms(JSON.parse(declaredSymptomsData));
      } catch (error) {
        console.warn('Failed to load tracking data:', error);
      } finally {
        setIsLoaded(true);
      }
    };
    loadData();
  }, []);

  const addAction = async (action: Omit<TrackedAction, 'id' | 'timestamp'>) => {
    const newAction: TrackedAction = {
      ...action,
      id: `action_${Date.now()}`,
      timestamp: Date.now(),
    };
    const updated = [newAction, ...actions];
    setActions(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.actions, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save action:', error);
    }
  };

  const addOrientation = async (orientation: Omit<Orientation, 'id' | 'timestamp'>) => {
    const newOrientation: Orientation = {
      ...orientation,
      id: `orientation_${Date.now()}`,
      timestamp: Date.now(),
    };
    const updated = [newOrientation, ...orientations];
    setOrientations(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.orientations, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save orientation:', error);
    }
  };

  const completeOrientation = async (id: string) => {
    const updated = orientations.map(o =>
      o.id === id ? { ...o, completed: true, completedAt: Date.now() } : o
    );
    setOrientations(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.orientations, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to update orientation:', error);
    }
  };

  const addQuestion = async (question: string, topic: string, topicId?: number) => {
    const newQuestion: SavedQuestion = {
      id: `question_${Date.now()}`,
      createdAt: Date.now(),
      question,
      topic,
      topicId,
    };
    const updated = [newQuestion, ...savedQuestions];
    setSavedQuestions(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save question:', error);
    }
  };

  const removeQuestion = async (id: string) => {
    const updated = savedQuestions.filter(q => q.id !== id);
    setSavedQuestions(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to remove question:', error);
    }
  };

  const getQuestionsByTopic = (topic: string) => {
    return savedQuestions.filter(q => q.topic === topic);
  };

  const addDeclaredSymptom = async (symptom: Omit<DeclaredSymptom, 'id' | 'timestamp'>) => {
    const newSymptom: DeclaredSymptom = {
      ...symptom,
      id: `symptom_${Date.now()}`,
      timestamp: Date.now(),
    };
    const updated = [newSymptom, ...declaredSymptoms];
    setDeclaredSymptoms(updated);
    try {
      await secureStorage.setItem(STORAGE_KEYS.declaredSymptoms, JSON.stringify(updated));
    } catch (error) {
      console.warn('Failed to save declared symptom:', error);
    }
  };

  // Calculate next step: prefer incomplete orientations, otherwise last action
  const nextStep = (() => {
    const incompleteOrientation = orientations.find(o => !o.completed);
    if (incompleteOrientation) return incompleteOrientation;
    return actions.length > 0 ? actions[0] : null;
  })();

  const clearHistory = async () => {
    setActions([]);
    setOrientations([]);
    setSavedQuestions([]);
    setDeclaredSymptoms([]);
    try {
      await Promise.all([
        secureStorage.removeItem(STORAGE_KEYS.actions),
        secureStorage.removeItem(STORAGE_KEYS.orientations),
        secureStorage.removeItem(STORAGE_KEYS.questions),
        secureStorage.removeItem(STORAGE_KEYS.declaredSymptoms),
      ]);
    } catch (error) {
      console.warn('Failed to clear history:', error);
    }
  };

  if (!isLoaded) {
    // Provide context with default values while loading
    const defaultValue: ActionTrackingContextType = {
      actions: [],
      addAction: () => {},
      orientations: [],
      addOrientation: () => {},
      completeOrientation: () => {},
      savedQuestions: [],
      addQuestion: () => {},
      removeQuestion: () => {},
      getQuestionsByTopic: () => [],
      declaredSymptoms: [],
      addDeclaredSymptom: () => {},
      nextStep: null,
      clearHistory: () => {},
    };
    return (
      <ActionTrackingContext.Provider value={defaultValue}>
        {children}
      </ActionTrackingContext.Provider>
    );
  }

  const value: ActionTrackingContextType = {
    actions,
    addAction,
    orientations,
    addOrientation,
    completeOrientation,
    savedQuestions,
    addQuestion,
    removeQuestion,
    getQuestionsByTopic,
    declaredSymptoms,
    addDeclaredSymptom,
    nextStep,
    clearHistory,
  };

  return (
    <ActionTrackingContext.Provider value={value}>
      {children}
    </ActionTrackingContext.Provider>
  );
}

export function useActionTracking(): ActionTrackingContextType {
  const context = useContext(ActionTrackingContext);
  if (!context) {
    throw new Error('useActionTracking must be used within ActionTrackingProvider');
  }
  return context;
}
