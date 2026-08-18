import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    LayoutAnimation,
    Linking,
    Modal,
    Platform,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    UIManager,
    View,
} from 'react-native';

import BackButton from '../components/BackButton';
import NoticeCard from '../components/NoticeCard';
import VerifiedBadge from '../components/VerifiedBadge';
import { colors } from '../constants/colors';
import { useApp } from '../context/appcontext';
import { confirmAction, notify } from '../utils/confirm';
import { normalizeSearchText } from '../utils/normalizeSearchText';
import { ensureNotificationPermission } from '../utils/pushNotifications';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type ThemeOption = {
  id: string;
  fr: string;
  wo: string;
};

type SpecialtyOption = {
  fr: string;
  wo: string;
};

export type Doctor = {
  id: number;
  name: string;
  specialty: string;
  location: string;
  themes: string[];
  // Champs non garantis pour les entrées sourcées du tableau de l'Ordre :
  // le tableau public ne fournit ni téléphone, ni horaires, ni note, ni
  // langues parlées, ni statut assurance. On ne les invente jamais pour une
  // personne réelle et identifiable — ces champs restent absents tant
  // qu'ils n'ont pas été confirmés directement par la ou le professionnel.
  phone?: string;
  schedule?: string;
  rating?: number;
  distance?: string;
  languages?: string[];
  acceptsInsurance?: boolean;
  // Deux statuts distincts, volontairement séparés :
  // - identityVerified : nom/spécialité confrontés au tableau public de
  //   l'Ordre des Médecins du Sénégal (ordremedecins.sn/tableau).
  // - contactVerified : téléphone/horaires confirmés directement par la
  //   ou le professionnel via une fiche de coordonnées signée. Une identité
  //   vérifiée ne garantit pas que ces coordonnées précises sont exactes.
  identityVerified?: boolean;
  contactVerified?: boolean;
  womanProvider?: boolean;
  // Numéro d'inscription au tableau de l'Ordre des Médecins du Sénégal 2025,
  // affiché pour tracer la source d'une identité vérifiée.
  registryNumber?: string;
};

const SPECIALTIES: SpecialtyOption[] = [
  { fr: 'Tous', wo: 'Yepp' },
  { fr: 'Gynécologie', wo: 'Gynecologie' },
  { fr: 'Sage-femme', wo: 'Bajenu gox' },
  { fr: 'Médecine générale', wo: 'Tabax bu wer' },
  // Fusionnées : dans le tableau de l'Ordre des Médecins, il n'existe pas
  // de spécialité "Nutrition" isolée — c'est toujours une endocrinologie
  // à volet nutrition/métabolisme (ex. "Endocrinologie-Métabolisme-Nutrition").
  { fr: 'Endocrinologie / Nutrition', wo: 'Endocrinologie / Lekk bu wer' },
  { fr: 'Psychologie', wo: 'Weeru xel' },
  { fr: 'Dermatologie', wo: 'Dermatologie' },
  { fr: 'Urologie', wo: 'Urologie' },
  { fr: 'Radiologie', wo: 'Radiologie' },
];

const THEMES: ThemeOption[] = [
  { id: 'all', fr: 'Tous les thèmes', wo: 'Yepp' },
  { id: 'cycle', fr: 'Cycle & Règles', wo: 'Weer gi' },
  { id: 'grossesse', fr: 'Grossesse', wo: 'Gatt' },
  { id: 'contraception', fr: 'Contraception', wo: 'Contraception' },
  { id: 'ist', fr: 'IST / Dépistage', wo: 'IST / Depistage' },
  { id: 'menopause', fr: 'Ménopause', wo: 'Menopause' },
  { id: 'fertilite', fr: 'Fertilité', wo: 'Fertilite' },
  { id: 'mental', fr: 'Santé mentale', wo: 'Weeru xel' },
  { id: 'vbg', fr: 'Soutien VBG', wo: 'Ndimbal VBG' },
];

const LANGUAGES_FILTER = ['Tous', 'Wolof', 'Français', 'Sérère', 'Peul', 'Anglais'];

export const DOCTORS: Doctor[] = [
  // Entrées 1-11 : profils d'exemple illustrant la diversité des
  // spécialités avant que des données réelles ne soient disponibles pour
  // Sage-femme et Psychologie. Contrairement aux entrées suivantes, aucun
  // numéro, note, distance, horaire ou langue n'est inventé ici — inventer
  // un numéro plausible pour un nom réaliste serait risqué (numéro erroné
  // associé à une vraie personne homonyme).
  {
    id: 1,
    name: 'Dr. Aissatou Diallo',
    specialty: 'Gynécologie',
    location: 'Dakar - Plateau',
    themes: ['cycle', 'grossesse', 'contraception', 'ist'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 2,
    name: 'Mme. Fatou Sall',
    specialty: 'Sage-femme',
    location: 'Dakar - Medina',
    themes: ['grossesse', 'cycle', 'contraception'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 3,
    name: 'Dr. Khady Ndiaye',
    specialty: 'Endocrinologie / Nutrition',
    location: 'Dakar - Almadies',
    themes: ['menopause', 'fertilite', 'cycle'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 4,
    name: 'Dr. Marie-Claire Faye',
    specialty: 'Psychologie',
    location: 'Dakar - Mermoz',
    themes: ['mental', 'grossesse'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 5,
    name: 'Dr. Aminata Toure',
    specialty: 'Médecine générale',
    location: 'Dakar - Ouakam',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 6,
    name: 'Mme. Mariama Ba',
    specialty: 'Endocrinologie / Nutrition',
    location: 'Dakar - Point E',
    themes: ['grossesse', 'menopause', 'fertilite'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 7,
    name: 'Dr. Yaye Soukeye Diop',
    specialty: 'Gynécologie',
    location: 'Dakar - Sacre-Coeur',
    themes: ['cycle', 'grossesse', 'ist', 'fertilite', 'contraception'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 8,
    name: 'Dr. Oumy Dieng',
    specialty: 'Dermatologie',
    location: 'Dakar - Fann',
    themes: ['cycle', 'menopause'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 9,
    name: 'Dr. Awa Ndiaye',
    specialty: 'Gynécologie',
    location: 'Dakar',
    themes: ['cycle', 'grossesse', 'contraception'],
    identityVerified: false,
    contactVerified: false,
    womanProvider: true,
  },
  {
    id: 10,
    name: 'Mme Fatou Sow',
    specialty: 'Psychologie',
    location: 'Dakar',
    themes: ['mental', 'vbg'],
    identityVerified: false,
    contactVerified: false,
    womanProvider: true,
  },
  {
    id: 11,
    name: 'Dr. Moussa Ba',
    specialty: 'Gynécologie',
    location: 'Thiès',
    themes: ['cycle', 'grossesse'],
    identityVerified: false,
    contactVerified: false,
    womanProvider: false,
  },
  // Entrées suivantes (id 12-29) : identité sourcée du tableau public de
  // l'Ordre des Médecins du Sénégal 2025 (spécialité Gynécologie-Obstétrique).
  // Aucun téléphone, horaire, note ou langue n'existe dans cette source :
  // ces champs restent volontairement absents plutôt que fabriqués.
  {
    id: 12,
    name: 'Dr. Rokhaya Thiam Ba',
    specialty: 'Gynécologie',
    location: 'GYNEPLUS, 156 B Liberté 6 Extension, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '928',
  },
  {
    id: 13,
    name: 'Dr. Abdou Ndiaye',
    specialty: 'Gynécologie',
    location: 'Clinique Darou Salem, Golf Sud Hamo 1 N°S/4, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1573',
  },
  {
    id: 14,
    name: 'Dr. Mame Rose Sall',
    specialty: 'Gynécologie',
    location: 'Clinique Marose, Ouakam Gouye Sor, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1705',
  },
  {
    id: 15,
    name: 'Dr. Aminata Diagne',
    specialty: 'Gynécologie',
    location: "Cabinet Médical Fémina, Patte d'Oie Bulders, Dakar",
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1611',
  },
  {
    id: 16,
    name: 'Dr. Yacine Ba',
    specialty: 'Gynécologie',
    location: 'Cabinet Médical Mame Diarra, Avenue Cheikh Ahmadou Bamba (face Lycée Kennedy), Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '807',
  },
  {
    id: 17,
    name: 'Dr. Ndèye Gnagna Fall',
    specialty: 'Gynécologie',
    location: 'Clinique Thierno Kandji, Hamo I Golf Sud, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '782',
  },
  {
    id: 18,
    name: 'Dr. Abdoulaye Diop',
    specialty: 'Gynécologie',
    location: 'Clinique Nest, 64 Liberté 6 Extension, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1596',
  },
  {
    id: 19,
    name: 'Dr. Seynabou Bop Moctar Beye',
    specialty: 'Gynécologie',
    location: 'Cabinet Médical Darou Rahmane, Cité Sotrac Mermoz, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '962',
  },
  {
    id: 20,
    name: 'Dr. Mamadou Niang',
    specialty: 'Gynécologie',
    location: 'Polyclinique Cheikh El Hadji Malick Sy, Liberté III, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '798',
  },
  {
    id: 21,
    name: 'Dr. Aminata Toure Haïdara',
    specialty: 'Gynécologie',
    location: 'CMCO — Complexe Médical de la Corniche Ouest, Fann Résidence, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1314',
  },
  {
    id: 22,
    name: 'Dr. Cheikh Ndoye',
    specialty: 'Gynécologie',
    location: 'Clinique La Sagesse, Avenue Félix Boigny, Thiès',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1344',
  },
  {
    id: 23,
    name: 'Dr. Karl Guedje Faye',
    specialty: 'Gynécologie',
    location: 'Clinique Emmaüs, RN1, Mbour',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1686',
  },
  {
    id: 24,
    name: 'Dr. Salif Diallo',
    specialty: 'Gynécologie',
    location: 'CHR de Kolda',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '2544',
  },
  {
    id: 25,
    name: 'Dr. Assane Ndoye',
    specialty: 'Gynécologie',
    location: 'Hôpital Régional de Ziguinchor',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '3060',
  },
  {
    id: 26,
    name: 'Dr. Fatou Mbaye Ndiaye',
    specialty: 'Gynécologie',
    // Localisation corrigée (août 2026) : le tableau de l'Ordre 2025 indiquait
    // "CHR de Saint-Louis", mais les annuaires médicaux indépendants (med.tn)
    // la situent de façon concordante à Guédiawaye, Dakar, sans lien avec le
    // CHR de Saint-Louis dont l'équipe de maternité publiée ne la mentionne pas.
    location: 'Guédiawaye, Dakar',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '2565',
  },
  {
    id: 27,
    name: 'Dr. El Hadji Daouda Sy',
    specialty: 'Gynécologie',
    location: 'CHR El Hadji Ibrahima Niasse, Kaolack',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '3440',
  },
  {
    id: 28,
    name: 'Dr. Cheikh Diao',
    specialty: 'Gynécologie',
    location: 'CHR de Thiès',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '2966',
  },
  {
    id: 29,
    name: 'Dr. Awa Mou Mapeinda Gueye',
    specialty: 'Gynécologie',
    location: 'CHR de Diourbel',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '3129',
  },
  // Entrées suivantes (id 30-46) : mêmes principes, Médecine générale (30-35),
  // Dermatologie (36-41), Endocrinologie / Nutrition (42-46).
  {
    id: 30,
    name: 'Dr. Carla Emmanuelle Andrade Silva Desclenes',
    specialty: 'Médecine générale',
    location: 'Cabinet Médical Kermel, 4421 Amitié III, Dakar',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '3582',
  },
  {
    id: 31,
    name: 'Dr. Serge Covi Alavo',
    specialty: 'Médecine générale',
    location: 'Cabinet Médical Asclepios, 36 Sicap Mermoz VDN, Dakar',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1501',
  },
  {
    id: 32,
    name: 'Dr. Mouna Bahtit',
    specialty: 'Médecine générale',
    location: 'Cabinet Avicenna, Ouakam, Cité Mamelles Aviation, Dakar',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '4086',
  },
  {
    id: 33,
    name: 'Dr. Thierno Sadou Badiane',
    specialty: 'Médecine générale',
    location: 'Cabinet Médical Kassoul, Kaffrine',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '4396',
  },
  {
    id: 34,
    name: 'Dr. Thiam Camara',
    specialty: 'Médecine générale',
    location: 'Cabinet Médical, Quartier Grand Standing, Thiès',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '854',
  },
  {
    id: 35,
    name: 'Dr. Maguèye Ba',
    specialty: 'Médecine générale',
    location: 'Cabinet Médical de Fass Médina, Gounasse, Kolda',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1551',
  },
  {
    id: 36,
    name: 'Dr. Ndèye Nguenare Diop',
    specialty: 'Dermatologie',
    location: 'Cabinet Médical Dermacare, 144 rue Joseph Gomis, Dakar',
    // Téléphone confirmé via le Réseau des Prestataires IPM
    // (juillet 2026), même adresse exacte que le tableau de l'Ordre.
    phone: '33 842 25 40',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
    registryNumber: '3404',
  },
  {
    id: 37,
    name: 'Dr. Mamadou Hane',
    specialty: 'Dermatologie',
    location: 'Cabinet Médical Hanederma, 12 rue Jules Ferry, Dakar',
    // Téléphone confirmé via le Réseau des Prestataires IPM
    // (juillet 2026), même adresse exacte que le tableau de l'Ordre.
    phone: '33 823 94 34',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
    registryNumber: '653',
  },
  {
    id: 38,
    name: 'Dr. Mame Aminata Diop Ndir',
    specialty: 'Dermatologie',
    location: 'Cabinet Médical Océan, Dakar',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1328',
  },
  {
    id: 39,
    name: 'Dr. Fatou Seck Sarr',
    specialty: 'Dermatologie',
    // Ville corrigée (août 2026) : le tableau de l'Ordre 2025 indiquait
    // "Dakar", mais son cabinet SOS Dermatologue est situé de façon
    // concordante à Saly, M'bour (région de Thiès) — site officiel,
    // Instagram et Waze du cabinet.
    location: 'SOS Dermatologue, Saly, M\'bour',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1186',
  },
  {
    id: 40,
    name: 'Dr. Mariama Bammo',
    specialty: 'Dermatologie',
    location: 'CHR de Thiès',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '1945',
  },
  {
    id: 41,
    name: 'Dr. Marie Antoinette Daba Dione',
    specialty: 'Dermatologie',
    location: 'Hôpital de la Paix, Ziguinchor',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '3261',
  },
  {
    id: 42,
    name: 'Dr. Aissatou Mamadou Fall',
    specialty: 'Endocrinologie / Nutrition',
    location: 'Cabinet Médical Kermel, Boulevard Djily Mbaye, Dakar',
    themes: ['grossesse', 'menopause', 'fertilite', 'cycle'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '2946',
  },
  {
    id: 43,
    name: 'Dr. Awa Martha Mbow Kane',
    specialty: 'Endocrinologie / Nutrition',
    location: 'Clinique Médic-Kane, Sacré-Cœur 3 VDN, Dakar',
    themes: ['grossesse', 'menopause', 'fertilite', 'cycle'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '562',
  },
  {
    id: 44,
    name: 'Dr. Valérie Marie Hélène Quenum',
    specialty: 'Endocrinologie / Nutrition',
    location: 'Esteval Agro Alimentaire, Scat Urbam N°B63, Grand Yoff, Dakar',
    themes: ['grossesse', 'menopause', 'fertilite', 'cycle'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '758',
  },
  {
    id: 45,
    name: 'Dr. Amadou Lamine Cisse',
    specialty: 'Endocrinologie / Nutrition',
    location: 'CHR de Kolda',
    themes: ['grossesse', 'menopause', 'fertilite', 'cycle'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '5735',
  },
  {
    id: 46,
    name: 'Dr. Joseph Bassene',
    specialty: 'Endocrinologie / Nutrition',
    location: 'CHR de Louga',
    themes: ['grossesse', 'menopause', 'fertilite', 'cycle'],
    identityVerified: true,
    contactVerified: false,
    registryNumber: '2528',
  },

  // --- Médecine générale (source : Réseau des Prestataires IPM, juillet 2026) ---
  {
    id: 47,
    // Nom corrigé (août 2026) : "Madji Kaoul" était une déformation ;
    // les annuaires indépendants concordants (adresse+téléphone identiques)
    // donnent "Kaouk Madji" / "Majdi Kaouk".
    name: 'Dr Kaouk Madji',
    specialty: 'Médecine générale',
    location: '144, Rue Joseph Gomis, Dakar-Plateau',
    phone: '33 823 46 79',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 48,
    name: 'Dr Mohamed Thermos',
    specialty: 'Médecine générale',
    location: '5, Rue Parchappe, Dakar-Plateau',
    phone: '33 822 02 67',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 49,
    // ATTENTION (août 2026) : adresse et téléphone confirmés exacts par
    // plusieurs annuaires indépendants, mais ceux-ci le classent tous en
    // Médecine du Travail (médecine d'entreprise), pas Médecine générale —
    // spécialité absente de la liste de l'app. Laissé en l'état faute de
    // catégorie adaptée ; à trancher (ajouter la catégorie ou retirer
    // l'entrée, un médecin du travail n'étant pas un point d'entrée usuel
    // pour des soins de santé reproductive).
    name: 'Dr Ibrahima Mbengue',
    specialty: 'Médecine générale',
    location: '32, Rue Wagane Diouf, Dakar-Plateau',
    phone: '33 842 88 00',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 50,
    name: 'Dr Samba Wade',
    specialty: 'Médecine générale',
    location: 'Parcelles Assainies Unité 22 Villa 538',
    phone: '33 835 42 70',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 51,
    name: 'Dr Alissar Ajami',
    specialty: 'Médecine générale',
    location: '76 Rue Raffenel (face Hoballah Jouet), Dakar-Plateau',
    phone: '33 822 50 64',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 52,
    name: 'Dr Erick Gbodossou',
    specialty: 'Médecine générale',
    location: 'Thiaroye Gare, Tally Diallo',
    phone: '33 834 02 15',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 53,
    name: 'Dr Papa Arona Sene',
    specialty: 'Médecine générale',
    // Lieu et téléphone corrigés (août 2026) : la source IPM l'indiquait à
    // "Clinique de l'Amitié, Grand-Yoff" avec le même téléphone que
    // l'entrée id 99 (Dr Cheikhna Sylla) — doublon manifeste d'une erreur
    // de saisie. Les sources indépendantes concordantes (LinkedIn, med.tn,
    // Dikogo) le situent Rue 62, Gueule Tapée, Dakar. Aucun numéro de
    // téléphone fiable trouvé pour cette adresse : champ retiré plutôt
    // qu'inventé.
    location: 'Rue 62, Gueule Tapée, Dakar',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: false,
  },
  {
    id: 54,
    name: 'Dr El Hadji Amadou Diop',
    specialty: 'Médecine générale',
    location: 'Plateau Médical Kermel, Dakar-Plateau',
    phone: '33 821 74 29',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 55,
    name: 'Dr Serigne Bassirou Ndong',
    specialty: 'Médecine générale',
    location: 'Clinique de l\'Amitié, Grand-Yoff',
    phone: '33 827 00 97',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 56,
    name: 'Dr Ermelindo Pereira',
    specialty: 'Médecine générale',
    location: '5 Avenue Georges Pompidou, Dakar-Plateau',
    phone: '33 869 18 18',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 57,
    name: 'Dr Fatoumata Drame',
    specialty: 'Médecine générale',
    location: 'Plateau Médical Kermel, 22 Bld Djily Mbaye x Rue Henri Malan',
    phone: '33 821 74 29',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 58,
    name: 'Dr Robert Jaouiche',
    specialty: 'Médecine générale',
    location: 'Rue Kaolack x Canal 4, Fann-Point E-Mermoz',
    phone: '33 824 98 02',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 59,
    name: 'Dr Mouhamadou Doudou Seck',
    specialty: 'Médecine générale',
    // Croisement corrigé (août 2026) : téléphone confirmé exact, mais un
    // annuaire indépendant donne "Rue de Tambacounda x Rue de Kaolack",
    // pas "Rue de Ziguinchor".
    location: 'Point E, Rue de Tambacounda x Rue de Kaolack',
    phone: '33 824 66 60',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 60,
    name: 'Dr Kalidou Ly',
    specialty: 'Médecine générale',
    location: 'Clinique de l\'Amitié, HLM Grand Yoff',
    phone: '33 869 64 90',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 61,
    name: 'Dr Amadou Diallo',
    specialty: 'Médecine générale',
    location: 'Clinique de l\'Amitié, HLM Grand Yoff',
    phone: '33 869 64 90',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 62,
    name: 'Dr Ndieme Wade',
    specialty: 'Médecine générale',
    location: 'Clinique Yaye Marie, Keur Massar',
    phone: '33 837 93 64',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 63,
    // ATTENTION (août 2026) : téléphone retiré — il était identique à
    // celui de l'entrée id 84 (Dr Daniel Kouedou, autre médecin), signe
    // probable d'une erreur de saisie plutôt que d'un cabinet partagé.
    // Un annuaire mentionne ce médecin au Cabinet Soteria, Ngor-Almadies,
    // mais le site actuel du cabinet ne le liste plus dans son équipe :
    // localisation laissée en l'état faute de source fiable de remplacement.
    name: 'Dr Mamadou Korka Diallo',
    specialty: 'Médecine générale',
    location: 'Rue A x Allée Seydou Nourou Tall, Dakar-Plateau',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: false,
    contactVerified: false,
  },
  // --- Gynécologie (source : Réseau des Prestataires IPM, juillet 2026) ---
  {
    id: 64,
    name: 'Dr Raymond Alipio',
    specialty: 'Gynécologie',
    location: 'Fass Immeuble 6B, Rz Canal 4 (face Point E), Fann-Point E',
    phone: '77 411 08 71',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 65,
    name: 'Dr Gerard Fayemi',
    specialty: 'Gynécologie',
    location: '4, Boulevard Martin Luther King, Fann-Point E',
    phone: '33 822 99 24',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 66,
    name: 'Dr Yacine Ba Niang',
    specialty: 'Gynécologie',
    location: 'Cabinet Mame Diarra, Colobane',
    phone: '33 822 75 46',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 67,
    name: 'Dr Aly Hojeige',
    specialty: 'Gynécologie',
    location: 'Clinique du Plateau, Rue Félix Faure x Lamine Guèye, Dakar-Plateau',
    // Téléphone corrigé (août 2026) : la source IPM indiquait 33 823 86 70,
    // mais les annuaires indépendants (SenPages, med.tn, Afridoctor)
    // affichent de façon concordante 33 842 69 42 pour la Clinique du Plateau.
    phone: '33 842 69 42',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 68,
    name: 'Dr Mareme Diop Fall',
    specialty: 'Gynécologie',
    location: 'Clinique de l\'Amitié, Grand-Yoff',
    phone: '33 827 00 97',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 69,
    name: 'Dr Simon Birame Ndour',
    specialty: 'Gynécologie',
    location: 'Clinique Rassoul, Liberté 6 Extension villa n°72-73',
    phone: '76 605 65 68',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 70,
    name: 'Dr Soukeyna El Alaoui El Abdallaoui',
    specialty: 'Gynécologie',
    location: 'Clinique Cap, Dakar-Plateau',
    phone: '33 889 02 02',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 71,
    name: 'Dr René Beynis',
    specialty: 'Gynécologie',
    // Adresse corrigée (août 2026) : téléphone confirmé exact, mais les
    // annuaires indépendants concordants donnent "70 Boulevard de la
    // République, Dakar-Plateau", pas Dieuppeul/Castor.
    location: '70 Boulevard de la République, Dakar-Plateau',
    phone: '33 822 59 74',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 72,
    name: 'Dr Sanoussi Sango',
    specialty: 'Gynécologie',
    location: 'PMKG, Sacré-Cœur 3 N°27 Cité Keur Gorgui',
    phone: '33 825 20 20',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 73,
    name: 'Dr Bengaly Sissokho',
    specialty: 'Gynécologie',
    // Quartier corrigé (août 2026) : téléphone confirmé exact, mais les
    // annuaires indépendants situent le Cabinet Mouna à Liberté 5, pas
    // Sacré-Cœur Pyrotechnie.
    location: 'Cabinet Mouna, Liberté 5',
    phone: '33 864 62 62',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 74,
    name: 'Dr Alseyni Dansokho',
    specialty: 'Gynécologie',
    location: 'Cabinet Médical Parcelles Assainies Unité 14, villa 350',
    phone: '77 161 72 62',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 75,
    name: 'Dr Aminata Ndiaye Traore',
    specialty: 'Gynécologie',
    location: 'Clinique la Providence, Cité Keur Gorgui',
    phone: '33 864 34 35',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 76,
    name: 'Dr Brahim Raad',
    specialty: 'Gynécologie',
    location: '10, Rue de Thiong, Dakar-Plateau',
    phone: '33 821 97 77',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 77,
    name: 'Dr Manding Albert Manga',
    specialty: 'Gynécologie',
    location: '32, Rue Jules Ferry, Dakar-Plateau',
    phone: '33 823 67 60',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 78,
    name: 'Dr Moustapha Thiam',
    specialty: 'Gynécologie',
    // Lieu corrigé (août 2026) : "Clinique de l'Amitié" était erroné —
    // même schéma de doublon que les ids 53/99. Ce médecin, président de
    // la Société Sénégalaise de Fertilité, est situé de façon concordante
    // au Plateau Médical Nafooré, Sacré-Cœur III (LinkedIn, SenPages,
    // med.tn). Téléphone retiré faute de numéro fiable trouvé pour cette
    // adresse plutôt que d'en inventer un.
    location: 'Plateau Médical Nafooré, Sacré-Cœur III',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: false,
  },
  {
    id: 79,
    name: 'Professeur Alassane Diouf',
    specialty: 'Gynécologie',
    location: 'Allées Papa Guèye Fall, Triangle Sud, Dakar-Plateau',
    phone: '33 823 22 40',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 80,
    name: 'Docteur Ndeye Magatte Ndiaye Ba',
    specialty: 'Gynécologie',
    location: '76 Rue Carnot, 2e étage, Dakar-Plateau',
    // Téléphone corrigé (août 2026) : les annuaires indépendants
    // concordants (adresse identique) donnent 33 842 34 75.
    phone: '33 842 34 75',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 81,
    // Prénom corrigé (août 2026) : "Iklam" était une coquille du tableau
    // de l'Ordre 2025 — les sources indépendantes concordantes (med.tn,
    // SenPages, MAP Express) donnent "Ilham Farid" (Dr Ilham Farid Farssi).
    name: 'Dr Ilham Farid',
    specialty: 'Gynécologie',
    location: 'Allées Papa Guèye Fall, Triangle Sud, Dakar-Plateau',
    phone: '33 823 68 37',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 82,
    name: 'Dr Mahmoud Aidibe',
    specialty: 'Gynécologie',
    location: 'Clinique de la Madeleine, 18 Avenue des Jambars, Dakar-Plateau',
    phone: '33 889 94 38',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 83,
    name: 'Dr Manuel Pina',
    specialty: 'Gynécologie',
    location: '5-7 Avenue Carde (face ministère des finances), Dakar-Plateau',
    phone: '33 822 94 31',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 84,
    name: 'Dr Daniel Kouedou',
    specialty: 'Gynécologie',
    location: 'Rue A x Allées Seydou Nourou Tall, Fann-Point E',
    phone: '33 864 35 85',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 85,
    name: 'Dr Mame Racine Sy',
    specialty: 'Gynécologie',
    location: 'Cabinet Cléo, VDN Mermoz Pyrotechnie Lot N°17',
    phone: '33 860 96 90',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 86,
    name: 'Dr Lamine Diouf',
    specialty: 'Gynécologie',
    location: 'Cabinet Médical Yakaar, Sicap Foire (face HLM Grand Yoff)',
    phone: '33 867 65 19',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 87,
    name: 'Dr Ali Zayat',
    specialty: 'Gynécologie',
    location: 'Clinique la Madeleine, Dakar-Plateau',
    phone: '33 889 94 38',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 88,
    name: 'Dr Joel Adjakou',
    specialty: 'Gynécologie',
    location: 'Plateau Médical Patte d\'Oie, Patte d\'Oie Builders N°K10',
    phone: '33 855 52 30',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 89,
    name: 'Docteur Ghazy Yahya',
    specialty: 'Gynécologie',
    location: 'Rue Wagane Diouf, Dakar-Plateau',
    phone: '33 821 74 29',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 90,
    name: 'Pr Maguatte Mbaye',
    specialty: 'Gynécologie',
    // Lieu et téléphone corrigés (août 2026) : ce professeur, chef du
    // département de Gynécologie-Obstétrique et Médecine de la
    // Reproduction, est situé de façon concordante (ResearchGate,
    // Sénégal Online) à l'Hôpital Aristide Le Dantec, Avenue Pasteur —
    // même téléphone que l'hôpital (déjà vérifié pour data/healthcenters.ts).
    location: 'Hôpital Aristide Le Dantec, Avenue Pasteur, Dakar-Plateau',
    phone: '33 889 38 00',
    themes: ['cycle', 'grossesse', 'contraception', 'ist', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 91,
    name: 'Docteur Habib Saad',
    // Spécialité corrigée (août 2026) : le tableau de l'Ordre 2025 l'avait
    // classé en Gynécologie, mais les annuaires médicaux indépendants
    // (med.tn, Docteurbi) le listent de façon concordante comme généraliste
    // à la Clinique La Sagesse, Thiès — même adresse, même établissement.
    specialty: 'Médecine générale',
    location: 'Clinique La Sagesse, Thiès',
    phone: '33 951 45 45',
    themes: ['cycle', 'ist', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  // --- Dermatologie (source : Réseau des Prestataires IPM, juillet 2026) ---
  {
    id: 92,
    name: 'Dr Hadi Hakim',
    specialty: 'Dermatologie',
    location: '70, Rue Amadou Assane Ndoye, Dakar-Plateau',
    phone: '33 821 31 22',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 93,
    name: 'Dr Fatou Fall',
    specialty: 'Dermatologie',
    location: 'Clinique de l\'Amitié, Grand-Yoff',
    phone: '33 827 00 97',
    themes: ['cycle', 'menopause'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 94,
    name: 'Dr Souleymane Chehadi',
    specialty: 'Dermatologie',
    location: '31, Avenue Pasteur, Dakar-Plateau',
    phone: '33 821 94 95',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 95,
    name: 'Dr Iman Khachla Arab',
    specialty: 'Dermatologie',
    location: 'Ouakam x Tally Américaine (face Restaurant Le Régal)',
    phone: '33 860 60 60',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 96,
    name: 'Pr Mame Thierno Dieng',
    specialty: 'Dermatologie',
    location: 'Global Santé, Sotrac Mermoz',
    phone: '33 860 81 81',
    themes: ['cycle', 'menopause'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 97,
    name: 'Pr Moussa Diallo',
    specialty: 'Dermatologie',
    location: '14 Rue Abdou Karim Bourgi, Dakar-Plateau',
    phone: '33 822 44 90',
    themes: ['cycle', 'menopause'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 98,
    name: 'Dr Karim Ndiaye',
    specialty: 'Dermatologie',
    location: '178 Avenue Lamine Guèye, Dakar-Plateau',
    phone: '33 821 65 50',
    themes: ['cycle', 'menopause'],
    identityVerified: true,
    contactVerified: true,
  },
  // --- Urologie (source : Réseau des Prestataires IPM, juillet 2026) ---
  {
    id: 99,
    name: 'Dr Cheikhna Sylla',
    specialty: 'Urologie',
    // Lieu et téléphone corrigés (août 2026) : la source IPM l'indiquait à
    // "Clinique de l'Amitié, Grand-Yoff" avec le même téléphone que
    // l'entrée id 53 (Dr Papa Arona Sene) — doublon manifeste d'une erreur
    // de saisie. L'annuaire officiel de l'Association Sénégalaise
    // d'Urologie (asurologie.com/membres) le situe à l'Hôpital Abdoul
    // Aziz Sy, Tivaouane, avec un téléphone concordant ; il est également
    // rattaché à l'Hôpital Aristide Le Dantec à Dakar.
    location: 'Hôpital Abdoul Aziz Sy, Tivaouane',
    phone: '77 638 91 78',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 100,
    name: 'Dr Souleymane Diatta',
    specialty: 'Urologie',
    location: 'Clinique du Cap, Avenue Pasteur, Dakar-Plateau',
    phone: '77 330 29 56',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 101,
    name: 'Dr Trigui Fakher',
    specialty: 'Urologie',
    location: 'Clinique du Cap, Dakar-Plateau',
    phone: '77 639 28 28',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 102,
    name: 'Dr Doudou Diouf',
    specialty: 'Urologie',
    location: 'Clinique du Cap, Avenue Pasteur, Dakar-Plateau',
    phone: '77 493 41 41',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 103,
    name: 'Dr Gazal Hassan',
    specialty: 'Urologie',
    location: 'Clinique de la Madeleine, Dakar-Plateau',
    phone: '33 889 94 62',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 104,
    name: 'Docteur Amadou Moustapha Cissé',
    specialty: 'Urologie',
    location: '25 Bis Sacré-Cœur 3 VDN',
    phone: '33 667 37 77',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: false,
    contactVerified: true,
  },
  {
    id: 105,
    name: 'Pr Racine Kane',
    specialty: 'Urologie',
    location: 'Urolaser, 36 Rue Wagane Diouf, Dakar-Plateau',
    phone: '33 889 20 00',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 106,
    name: 'Dr Papa Ahmed Fall',
    specialty: 'Urologie',
    location: 'Clinique du Cap, Avenue Pasteur, Dakar-Plateau',
    phone: '77 550 92 67',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  {
    id: 107,
    name: 'Dr Hassan Hakim',
    specialty: 'Urologie',
    location: '68 Rue Amadou Assane Ndoye, Dakar-Plateau',
    phone: '33 822 99 69',
    themes: ['ist', 'fertilite', 'contraception'],
    identityVerified: true,
    contactVerified: true,
  },
  // --- Radiologie (source : Réseau des Prestataires IPM, juillet 2026) ---
  {
    id: 108,
    name: 'Dr Daouda Gueye',
    specialty: 'Radiologie',
    location: "Clinique de l'Amitié, Grand-Yoff",
    phone: '33 827 00 97',
    themes: ['grossesse', 'fertilite'],
    identityVerified: false,
    contactVerified: true,
  },
];

function ProvidersModuleContent() {
  const { language, selectedNeeds, discreteMode, isOffline } = useApp();
  const isWo = language === 'wo';

  const getDefaultTheme = (): string => {
    if (!selectedNeeds || selectedNeeds.length === 0) {
      return 'all';
    }

    const needToTheme: Record<string, string> = {
      'Cycle & Regles': 'cycle',
      'Règles & Cycle': 'cycle',
      'Grossesse & Maternite': 'grossesse',
      'Grossesse & Maternité': 'grossesse',
      'Suivi de grossesse': 'grossesse',
      Contraception: 'contraception',
      Menopause: 'menopause',
      'Ménopause': 'menopause',
      'Infos menopause 50+': 'menopause',
      'Infos ménopause 50+': 'menopause',
      'Bien-etre hormonal': 'menopause',
      'Bien-être hormonal': 'menopause',
      'Droit & Sante': 'all',
      'Droit & Santé': 'all',
    };

    for (const need of selectedNeeds) {
      if (needToTheme[need]) {
        return needToTheme[need];
      }
    }

    return 'all';
  };

  const getDefaultSpecialty = (): string => {
    if (!selectedNeeds || selectedNeeds.length === 0) {
      return 'Tous';
    }

    if (
      selectedNeeds.includes('Grossesse & Maternite') ||
      selectedNeeds.includes('Grossesse & Maternité') ||
      selectedNeeds.includes('Suivi de grossesse')
    ) {
      return 'Sage-femme';
    }

    if (
      selectedNeeds.includes('Menopause') ||
      selectedNeeds.includes('Ménopause') ||
      selectedNeeds.includes('Infos menopause 50+') ||
      selectedNeeds.includes('Infos ménopause 50+') ||
      selectedNeeds.includes('Bien-etre hormonal') ||
      selectedNeeds.includes('Bien-être hormonal')
    ) {
      return 'Endocrinologie / Nutrition';
    }

    return 'Tous';
  };

  const [selectedSpecialty, setSelectedSpecialty] = useState<string>(getDefaultSpecialty);
  const [selectedTheme, setSelectedTheme] = useState<string>(getDefaultTheme);
  const [selectedLang, setSelectedLang] = useState<string>('Tous');
  const [insuranceOnly, setInsuranceOnly] = useState(false);
  const [womanOnly, setWomanOnly] = useState(false);
  // Préremplit la recherche quand on arrive depuis la recherche de l'accueil
  // (ex. /medecins?q=gynecologue), sans quoi celle-ci ne trouvait rien pour
  // les noms/spécialités de ce répertoire.
  const { q: searchParamQuery } = useLocalSearchParams<{ q?: string }>();
  const [searchQuery, setSearchQuery] = useState(
    typeof searchParamQuery === 'string' ? searchParamQuery : ''
  );
  const [showInfoBubble, setShowInfoBubble] = useState(false);
  const [reminderDoctor, setReminderDoctor] = useState<Doctor | null>(null);
  const [showFilters, setShowFilters] = useState<boolean>(
    () => getDefaultTheme() !== 'all' || getDefaultSpecialty() !== 'Tous'
  );

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedSpecialty !== 'Tous') {
      count += 1;
    }
    if (selectedTheme !== 'all') {
      count += 1;
    }
    if (selectedLang !== 'Tous') {
      count += 1;
    }
    if (insuranceOnly) {
      count += 1;
    }
    if (womanOnly) {
      count += 1;
    }
    return count;
  }, [insuranceOnly, selectedLang, selectedSpecialty, selectedTheme, womanOnly]);

  const filteredDoctors = useMemo(() => {
    const query = normalizeSearchText(searchQuery.trim());

    return DOCTORS.filter((doctor) => {
      const matchesSpecialty =
        selectedSpecialty === 'Tous' || doctor.specialty === selectedSpecialty;
      const matchesTheme = selectedTheme === 'all' || doctor.themes.includes(selectedTheme);
      const matchesLanguage =
        selectedLang === 'Tous' || (doctor.languages?.includes(selectedLang) ?? false);
      const matchesInsurance = !insuranceOnly || !!doctor.acceptsInsurance;
      const matchesWoman = !womanOnly || !!doctor.womanProvider;
      const matchesSearch =
        query.length === 0 ||
        normalizeSearchText(doctor.name).includes(query) ||
        normalizeSearchText(doctor.location).includes(query) ||
        normalizeSearchText(doctor.specialty).includes(query);

      return (
        matchesSpecialty &&
        matchesTheme &&
        matchesLanguage &&
        matchesInsurance &&
        matchesWoman &&
        matchesSearch
      );
    });
  }, [insuranceOnly, searchQuery, selectedLang, selectedSpecialty, selectedTheme, womanOnly]);

  const resetFilters = () => {
    setSelectedSpecialty('Tous');
    setSelectedTheme('all');
    setSelectedLang('Tous');
    setInsuranceOnly(false);
    setWomanOnly(false);
    setSearchQuery('');
  };

  const toggleFilters = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowFilters((prev) => !prev);
  };

  const toggleInsurance = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setInsuranceOnly((prev) => !prev);
  };

  const toggleWoman = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setWomanOnly((prev) => !prev);
  };

  const handleCallPress = async (doctor: Doctor) => {
    if (!doctor.phone) {
      return;
    }

    // Tant que les coordonnées n'ont pas été confirmées directement par la
    // ou le professionnel (fiche de coordonnées signée), "Appeler" pourrait
    // composer un numéro qui ne le/la joindra pas réellement — même quand
    // l'identité, elle, est déjà vérifiée auprès de l'Ordre des Médecins.
    if (!doctor.contactVerified) {
      const confirmed = await confirmAction({
        title: isWo ? 'Coordonnées bu ñu wóorale' : 'Coordonnées non confirmées',
        message: isWo
          ? "Numero tel bii amagul confirmation direkt ci doktoor bi. Dangaa bëgg woo dof?"
          : "Ce numéro n'a pas encore été confirmé directement par ce professionnel. Veux-tu quand même appeler ce numéro ?",
        confirmLabel: isWo ? 'Woo dof' : 'Appeler quand même',
      });
      if (!confirmed) {
        return;
      }
    }

    const telUrl = 'tel:' + doctor.phone;
    if (await Linking.canOpenURL(telUrl)) {
      await Linking.openURL(telUrl);
      return;
    }

    notify(
      'SaxalWér',
      isWo ? 'Manul ubbi woote bi ci appareil bii.' : "Impossible de lancer l'appel sur cet appareil."
    );
  };

  const handleLocationPress = async (location: string) => {
    if (isOffline) {
      notify(
        'SaxalWér',
        isWo
          ? 'Connexion internet la soxla ngir ubbi itineraire bi.'
          : "Une connexion internet est nécessaire pour ouvrir l'itinéraire."
      );
      return;
    }

    const encodedLocation = encodeURIComponent(location);
    const mapUrl = 'https://maps.google.com/?q=' + encodedLocation;
    if (await Linking.canOpenURL(mapUrl)) {
      await Linking.openURL(mapUrl);
      return;
    }

    notify(
      'SaxalWér',
      isWo ? 'Manul ubbi Maps ci appareil bii.' : "Impossible d'ouvrir Maps sur cet appareil."
    );
  };

  // Rappel de rendez-vous : jusqu'ici, "Appeler" était la seule action
  // possible sur une fiche — rien pour se relancer soi-même après avoir pris
  // rendez-vous par téléphone. Une notification locale ponctuelle, sans
  // dépendre du système cyclique de scheduleAllNotifications (qui ne
  // concerne que le cycle/grossesse/orientation).
  const handleScheduleReminder = async (doctor: Doctor, days: number) => {
    setReminderDoctor(null);

    if (Platform.OS === 'web') {
      notify(
        'SaxalWér',
        isWo
          ? 'Rappel yi manuñu dox ci version web bi, jëfandikoo application mobile bi.'
          : "Les rappels ne sont pas disponibles sur la version web, utilise l'application mobile."
      );
      return;
    }

    const granted = await ensureNotificationPermission();
    if (!granted) {
      notify(
        'SaxalWér',
        isWo
          ? 'Nanguwuloo notifications, manunu la wax rappel bi.'
          : "Les notifications ne sont pas autorisées, impossible de te prévenir."
      );
      return;
    }

    const fireDate = new Date(Date.now() + days * 86400000);
    fireDate.setHours(9, 0, 0, 0);

    await Notifications.scheduleNotificationAsync({
      identifier: `saxalwer-appointment-${doctor.id}`,
      content: {
        title: 'SaxalWér',
        body: isWo
          ? `Xalaat : rendez-vous ak ${doctor.name} (${doctor.specialty}).`
          : `Rappel : rendez-vous avec ${doctor.name} (${doctor.specialty}).`,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fireDate },
    });

    notify(
      'SaxalWér',
      isWo
        ? `Rappel bind na ngir ${doctor.name}.`
        : `Rappel programmé pour ${doctor.name}.`
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>
        <View style={styles.backRow}>
          <BackButton />
        </View>

        <View style={styles.headerCard}>
          <View style={styles.headerTopRow}>
            <View style={styles.titleWrap}>
              <View style={styles.accentBar} />
              <Text style={styles.title}>
                {isWo ? 'Medecins bi yegg' : 'Professionnels de Santé'}
              </Text>
              <Text style={styles.subtitle}>
                {isWo ? 'Gis ni nga man a wool' : 'Trouvez le soutien adapté'}
              </Text>
            </View>

            <View style={styles.headerBtnRow}>
              <Pressable
                style={styles.infoToggle}
                onPress={() => setShowInfoBubble(true)}
                accessibilityRole="button"
                accessibilityLabel={isWo ? 'Leeral bu am solo' : 'À propos de ce répertoire'}
              >
                <MaterialCommunityIcons name="information-outline" size={18} color={colors.copper} />
              </Pressable>

              <Pressable
                style={[styles.filterToggle, showFilters && styles.filterToggleActive]}
                onPress={toggleFilters}
              >
                <MaterialCommunityIcons
                  name="filter-variant"
                  size={18}
                  color={showFilters ? colors.white : colors.deepGreen}
                />
                {activeFiltersCount > 0 ? (
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
          </View>

          <View style={styles.searchRow}>
            <MaterialCommunityIcons name="magnify" size={18} color="rgba(74, 47, 39, 0.6)" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={
                isWo ? 'Seet medecin, quartier...' : 'Rechercher par nom, quartier...'
              }
              placeholderTextColor="rgba(74, 47, 39, 0.45)"
              style={styles.searchInput}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                style={styles.clearBtn}
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel={isWo ? 'Fàggu seetlu bi' : 'Effacer la recherche'}
              >
                <MaterialCommunityIcons name="close" size={14} color={colors.cocoaDark} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Modal
          visible={showInfoBubble}
          transparent
          animationType="fade"
          onRequestClose={() => setShowInfoBubble(false)}
        >
          <Pressable style={styles.infoBubbleOverlay} onPress={() => setShowInfoBubble(false)}>
            <Pressable style={styles.infoBubbleCard} onPress={() => {}}>
              <View style={styles.infoBubbleHeader}>
                <Text style={styles.infoBubbleTitle}>
                  {isWo ? 'Leeral bu am solo' : 'Répertoire en cours de constitution'}
                </Text>
                <Pressable
                  onPress={() => setShowInfoBubble(false)}
                  accessibilityRole="button"
                  accessibilityLabel={isWo ? 'Bind' : 'Fermer'}
                >
                  <MaterialCommunityIcons name="close" size={18} color={colors.cocoaDark} />
                </Pressable>
              </View>
              <Text style={styles.infoBubbleText}>
                {isWo
                  ? "Sunu répertoire day sosu ci ñaari sourc : tableau public bu Ordre des Médecins bi (ngir wóorale identité bi), ak ay annuaire bu prestataires de santé bu wóor (2026, ngir telefon yi). Profils yu am badge 'Wóor na' ñoo aju ci nit ñu wóor ñu bind ci tableau bu Ordre. Telefon yu am 'Coordonnées wóor' ñu ngi jóge ci benn ci ñaari sourc yooyu — te du ay misaal. Yeneen profils yi (badge 'Ñu ngi ko seetlu') ak telefon yu amul 'wóor' ay misaal rekk lañu, di ñuy wóorale ci kanam. Ngir soxla bu wóor, jëfandikoo itam Kàrt bi, fu centre de santé yi ñu ngi ko wóorale."
                  : "Ce répertoire s'appuie sur deux sources : le tableau public de l'Ordre des Médecins du Sénégal (pour vérifier l'identité) et des annuaires de prestataires de santé fiables (2026, pour les numéros de téléphone). Les profils marqués « Vérifié » correspondent à de vraies personnes inscrites au tableau de l'Ordre. Les numéros marqués « Coordonnées confirmées » proviennent de l'une de ces sources — ce ne sont pas des exemples. Les autres profils (badge « Vérification en cours ») et les numéros non confirmés restent des informations à vérifier avant publication définitive. Pour un besoin urgent, utilise aussi l'onglet Carte, où les centres de santé ont été vérifiés."}
              </Text>
            </Pressable>
          </Pressable>
        </Modal>

        <Modal
          visible={reminderDoctor !== null}
          transparent
          animationType="fade"
          onRequestClose={() => setReminderDoctor(null)}
        >
          <Pressable style={styles.infoBubbleOverlay} onPress={() => setReminderDoctor(null)}>
            <Pressable style={styles.infoBubbleCard} onPress={() => {}}>
              <View style={styles.infoBubbleHeader}>
                <Text style={styles.infoBubbleTitle}>
                  {isWo ? 'Bindal rappel' : 'Me rappeler ce rendez-vous'}
                </Text>
                <Pressable
                  onPress={() => setReminderDoctor(null)}
                  accessibilityRole="button"
                  accessibilityLabel={isWo ? 'Bind' : 'Fermer'}
                >
                  <MaterialCommunityIcons name="close" size={18} color={colors.cocoaDark} />
                </Pressable>
              </View>
              <Text style={styles.infoBubbleText}>
                {isWo
                  ? `Nañu la fàttali rendez-vous bi ak ${reminderDoctor?.name ?? ''} ?`
                  : `Quand veux-tu qu'on te rappelle ton rendez-vous avec ${reminderDoctor?.name ?? ''} ?`}
              </Text>
              <View style={styles.reminderChoiceRow}>
                {[
                  { days: 1, fr: 'Dans 1 jour', wo: 'Benn fan' },
                  { days: 3, fr: 'Dans 3 jours', wo: 'Ñetti fan' },
                  { days: 7, fr: 'Dans 1 semaine', wo: 'Benn ayu-bis' },
                ].map((choice) => (
                  <Pressable
                    key={choice.days}
                    style={({ pressed }) => [styles.reminderChoiceBtn, pressed && styles.pressedBtn]}
                    onPress={() => {
                      if (reminderDoctor) {
                        void handleScheduleReminder(reminderDoctor, choice.days);
                      }
                    }}
                  >
                    <Text style={styles.reminderChoiceText}>{isWo ? choice.wo : choice.fr}</Text>
                  </Pressable>
                ))}
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        {isOffline ? (
          <NoticeCard
            title={isWo ? 'Mode hors ligne bi dox na' : 'Mode hors ligne'}
            description={
              isWo
                ? 'Répertoire bi nekk na disponible. Ngir ubbi itinéraire yi, connexion internet la soxla.'
                : "Le répertoire reste disponible hors ligne. Une connexion internet est nécessaire pour ouvrir les itinéraires."
            }
            iconName="cloud-offline-outline"
            accentColor={colors.copper}
            style={styles.offlineCard}
            liveRegion
          />
        ) : null}

        {showFilters ? (
          <View style={styles.filtersPanel}>
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionLabel}>
                {isWo ? 'Ci wallu' : 'Thématique santé'}
              </Text>
              <View style={styles.filterWrapRow}>
                {THEMES.map((theme) => {
                  const isSelected = selectedTheme === theme.id;
                  return (
                    <Pressable
                      key={theme.id}
                      style={[styles.pillChip, isSelected && styles.pillChipActive]}
                      onPress={() => setSelectedTheme(theme.id)}
                    >
                      <Text style={[styles.pillChipText, isSelected && styles.pillChipTextActive]}>
                        {isWo ? theme.wo : theme.fr}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionLabel}>
                <MaterialCommunityIcons name="earth" size={11} color={colors.deepGreen} />{' '}
                {isWo ? 'Lakk' : 'Langue parlee'}
              </Text>
              <View style={styles.filterWrapRow}>
                {LANGUAGES_FILTER.map((lang) => {
                  const isSelected = selectedLang === lang;
                  return (
                    <Pressable
                      key={lang}
                      style={[styles.pillChipCopper, isSelected && styles.pillChipCopperActive]}
                      onPress={() => setSelectedLang(lang)}
                    >
                      <Text
                        style={[
                          styles.pillChipCopperText,
                          isSelected && styles.pillChipCopperTextActive,
                        ]}
                      >
                        {lang}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={toggleInsurance}
              style={[styles.insuranceBtn, insuranceOnly && styles.insuranceBtnActive]}
            >
              <View style={[styles.checkbox, insuranceOnly && styles.checkboxActive]}>
                {insuranceOnly ? (
                  <MaterialCommunityIcons name="check" size={12} color={colors.white} />
                ) : null}
              </View>
              <Text style={[styles.insuranceText, insuranceOnly && styles.insuranceTextActive]}>
                {isWo ? 'Assurance acceptee rekk' : 'Accepte les assurances uniquement'}
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleWoman}
              style={[styles.insuranceBtn, womanOnly && styles.insuranceBtnActive]}
            >
              <View style={[styles.checkbox, womanOnly && styles.checkboxActive]}>
                {womanOnly ? (
                  <MaterialCommunityIcons name="check" size={12} color={colors.white} />
                ) : null}
              </View>
              <Text style={[styles.insuranceText, womanOnly && styles.insuranceTextActive]}>
                {isWo ? 'Doktoor bu jigeen rekk' : 'Praticiennes femmes uniquement'}
              </Text>
            </Pressable>

            {activeFiltersCount > 0 ? (
              <Pressable onPress={resetFilters} style={styles.resetBtn}>
                <Text style={styles.resetBtnText}>
                  {isWo ? 'Teral filtres yi' : 'Réinitialiser les filtres'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <ScrollView
          style={styles.mainScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.mainScrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.specialtyRow}
          >
            {SPECIALTIES.map((specialty) => {
              const isSelected = selectedSpecialty === specialty.fr;
              return (
                <Pressable
                  key={specialty.fr}
                  style={[styles.specialtyChip, isSelected && styles.specialtyChipActive]}
                  onPress={() => setSelectedSpecialty(specialty.fr)}
                >
                  <Text
                    style={[styles.specialtyChipText, isSelected && styles.specialtyChipTextActive]}
                  >
                    {isWo ? specialty.wo : specialty.fr}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.resultCountWrap}>
            <Text style={styles.resultCountText}>
              {filteredDoctors.length}{' '}
              {isWo ? 'professionnel(s) gis na' : 'professionnel(s) trouve(s)'}
              {activeFiltersCount > 0 ? (
                <Text style={styles.resultActiveFiltersText}>
                  {' '}
                  · {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} actif
                  {activeFiltersCount > 1 ? 's' : ''}
                </Text>
              ) : null}
            </Text>
          </View>

          <View style={[styles.cardsColumn, discreteMode && styles.discreteBlur]}>
            {filteredDoctors.length === 0 ? (
              <View style={styles.emptyCard}>
                <MaterialCommunityIcons
                  name="stethoscope"
                  size={38}
                  color="rgba(74, 47, 39, 0.25)"
                />
                <Text style={styles.emptyTitle}>
                  {isWo ? 'Amul medecin bu mel nii' : 'Aucun professionnel trouvé'}
                </Text>
                <Text style={styles.emptySubtitle}>
                  {isWo ? 'Essaye filtres yeneen' : "Essayez avec d'autres filtres"}
                </Text>
                <Pressable style={styles.emptyResetBtn} onPress={resetFilters}>
                  <Text style={styles.emptyResetText}>
                    {isWo ? 'Teral filtres yi' : 'Réinitialiser'}
                  </Text>
                </Pressable>
              </View>
            ) : (
              filteredDoctors.map((doctor) => (
                <View key={doctor.id} style={styles.doctorCard}>
                  <View style={styles.doctorHeader}>
                    <View style={styles.avatarBadge}>
                      <MaterialCommunityIcons name="stethoscope" size={27} color={colors.white} />
                    </View>

                    <View style={styles.doctorHeaderContent}>
                      <View style={styles.doctorNameRow}>
                        <Text style={styles.doctorName}>{doctor.name}</Text>
                        <VerifiedBadge
                          size="small"
                          status={doctor.identityVerified ? 'verified' : 'pending'}
                          label={
                            isWo
                              ? doctor.identityVerified
                                ? 'Wóor na'
                                : 'Ci saytu'
                              : undefined
                          }
                        />
                      </View>

                      <View style={styles.specialtyTag}>
                        <Text style={styles.specialtyTagText}>{doctor.specialty}</Text>
                      </View>

                      {doctor.rating !== undefined || doctor.distance !== undefined ? (
                        <View style={styles.ratingRow}>
                          {doctor.rating !== undefined ? (
                            <>
                              <MaterialCommunityIcons name="star" size={13} color={colors.gold} />
                              <Text style={styles.ratingText}>{doctor.rating.toFixed(1)}</Text>
                            </>
                          ) : null}
                          {doctor.distance !== undefined ? (
                            <Text style={styles.distanceText}>
                              {doctor.rating !== undefined ? '· ' : ''}
                              {doctor.distance}
                            </Text>
                          ) : null}
                        </View>
                      ) : null}

                      {doctor.registryNumber ? (
                        <Text style={styles.registryText}>
                          {isWo ? 'Tableau bu Ordre 2025' : "Tableau de l'Ordre 2025"} · N°
                          {doctor.registryNumber}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.themesRow}>
                    {doctor.themes.map((themeId) => {
                      const themeLabel = THEMES.find((item) => item.id === themeId);

                      if (!themeLabel) {
                        return null;
                      }

                      return (
                        <View key={themeId} style={styles.themeTag}>
                          <Text style={styles.themeTagText}>
                            {isWo ? themeLabel.wo : themeLabel.fr}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <View style={styles.infoPanel}>
                    <View style={styles.infoRow}>
                      <MaterialCommunityIcons
                        name="map-marker-outline"
                        size={17}
                        color={colors.copper}
                      />
                      <Text style={styles.infoText}>{doctor.location}</Text>
                    </View>

                    {doctor.schedule ? (
                      <View style={styles.infoRow}>
                        <MaterialCommunityIcons
                          name="clock-time-three-outline"
                          size={17}
                          color={colors.deepGreen}
                        />
                        <Text style={styles.infoText}>{doctor.schedule}</Text>
                      </View>
                    ) : null}

                    {doctor.languages && doctor.languages.length > 0 ? (
                      <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="earth" size={17} color={colors.terracotta} />
                        <Text style={styles.infoText}>{doctor.languages.join(', ')}</Text>
                      </View>
                    ) : null}

                    {!doctor.contactVerified && (
                      <View style={styles.infoRow}>
                        <MaterialCommunityIcons name="alert-circle-outline" size={17} color={colors.terracotta} />
                        <Text style={[styles.infoText, styles.contactPendingText]}>
                          {isWo
                            ? 'Coordonnées yi ñu ngi leen di seetlu ak doktoor bi'
                            : 'Coordonnées en cours de confirmation avec ce professionnel'}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.actionsRow}>
                    {doctor.phone ? (
                      <Pressable
                        style={({ pressed }) => [styles.callBtn, pressed && styles.pressedBtn]}
                        onPress={() => {
                          void handleCallPress(doctor);
                        }}
                      >
                        <MaterialCommunityIcons name="phone" size={16} color={colors.white} />
                        <Text style={styles.callBtnText}>{isWo ? 'Woote' : 'Appeler'}</Text>
                      </Pressable>
                    ) : null}

                    <Pressable
                      style={({ pressed }) => [styles.locateBtn, pressed && styles.pressedBtn]}
                      onPress={() => {
                        void handleLocationPress(doctor.location);
                      }}
                    >
                      <MaterialCommunityIcons
                        name="map-marker"
                        size={16}
                        color={colors.deepGreen}
                      />
                      <Text style={styles.locateBtnText}>{isWo ? 'Itineraire' : 'Localiser'}</Text>
                    </Pressable>

                    <Pressable
                      style={({ pressed }) => [styles.reminderBtn, pressed && styles.pressedBtn]}
                      onPress={() => setReminderDoctor(doctor)}
                      accessibilityRole="button"
                      accessibilityLabel={isWo ? 'Bindal rappel' : 'Me rappeler ce rendez-vous'}
                    >
                      <MaterialCommunityIcons
                        name="bell-plus-outline"
                        size={16}
                        color={colors.copper}
                      />
                    </Pressable>
                  </View>

                  {doctor.acceptsInsurance ? (
                    <View style={styles.insuranceChip}>
                      <Text style={styles.insuranceChipText}>
                        {isWo ? '✓ Assurance acceptee' : '✓ Accepte les assurances'}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function ProvidersModuleScreen() {
  return <ProvidersModuleContent />;
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.beige,
  },
  root: {
    flex: 1,
    backgroundColor: colors.beige,
  },
  backRow: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerCard: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 10,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.14)',
    shadowColor: colors.deepGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  infoBubbleOverlay: {
    flex: 1,
    backgroundColor: 'rgba(74, 47, 39, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  infoBubbleCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    backgroundColor: '#FFF7EF',
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.18)',
    padding: 18,
    gap: 8,
  },
  infoBubbleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoBubbleTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.copper,
  },
  infoBubbleText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.cocoaDark,
  },
  offlineCard: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  titleWrap: {
    flex: 1,
  },
  accentBar: {
    width: 40,
    height: 4,
    borderRadius: 4,
    backgroundColor: colors.cocoaDark,
    marginBottom: 8,
  },
  title: {
    color: colors.cocoa,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  subtitle: {
    marginTop: 2,
    color: colors.terracotta,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontWeight: '600',
  },
  headerBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoToggle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(181, 98, 42, 0.1)',
  },
  filterToggle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(26, 60, 52, 0.08)',
  },
  filterToggleActive: {
    backgroundColor: colors.deepGreen,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.terracotta,
    borderColor: colors.white,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.beige,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.16)',
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.cocoaDark,
    fontSize: 14,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74, 47, 39, 0.1)',
  },
  filtersPanel: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.14)',
    padding: 14,
    gap: 14,
  },
  filterSection: {
    gap: 8,
  },
  filterSectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.cocoa,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  filterWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(74, 47, 39, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(74, 47, 39, 0.1)',
  },
  pillChipActive: {
    backgroundColor: colors.deepGreen,
    borderColor: colors.deepGreen,
  },
  pillChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.cocoaDark,
  },
  pillChipTextActive: {
    color: colors.white,
  },
  pillChipCopper: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(74, 47, 39, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(74, 47, 39, 0.1)',
  },
  pillChipCopperActive: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  pillChipCopperText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.cocoaDark,
  },
  pillChipCopperTextActive: {
    color: colors.white,
  },
  insuranceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(74, 47, 39, 0.1)',
    backgroundColor: 'rgba(74, 47, 39, 0.04)',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  insuranceBtnActive: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(74, 47, 39, 0.25)',
    backgroundColor: 'transparent',
  },
  checkboxActive: {
    borderColor: colors.gold,
    backgroundColor: colors.gold,
  },
  insuranceText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(74,47,39,0.72)',
  },
  insuranceTextActive: {
    color: '#9B7A15',
  },
  resetBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  resetBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.terracotta,
  },
  mainScroll: {
    flex: 1,
  },
  mainScrollContent: {
    paddingBottom: 100,
  },
  specialtyRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 6,
  },
  specialtyChip: {
    flexShrink: 0,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 99,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.2)',
  },
  specialtyChipActive: {
    backgroundColor: colors.deepGreen,
    borderColor: colors.deepGreen,
  },
  specialtyChipText: {
    color: colors.cocoaDark,
    fontSize: 12,
    fontWeight: '600',
  },
  specialtyChipTextActive: {
    color: colors.white,
  },
  resultCountWrap: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  resultCountText: {
    color: 'rgba(74,47,39,0.72)',
    fontSize: 12,
  },
  resultActiveFiltersText: {
    color: colors.terracotta,
    fontWeight: '600',
  },
  cardsColumn: {
    paddingHorizontal: 16,
    gap: 14,
  },
  discreteBlur: {
    opacity: 0.06,
  },
  emptyCard: {
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 38,
    backgroundColor: colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.14)',
    gap: 6,
  },
  emptyTitle: {
    marginTop: 6,
    fontSize: 14,
    color: 'rgba(74, 47, 39, 0.75)',
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 12,
    color: 'rgba(74,47,39,0.72)',
  },
  emptyResetBtn: {
    marginTop: 12,
    borderRadius: 99,
    backgroundColor: colors.deepGreen,
    paddingHorizontal: 20,
    paddingVertical: 9,
  },
  emptyResetText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 12,
  },
  doctorCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.14)',
    shadowColor: colors.deepGreen,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  doctorHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  avatarBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.deepGreen,
  },
  doctorHeaderContent: {
    flex: 1,
  },
  doctorName: {
    color: colors.cocoa,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  doctorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  specialtyTag: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(166, 93, 64, 0.22)',
    backgroundColor: 'rgba(166, 93, 64, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 6,
  },
  specialtyTagText: {
    color: colors.terracotta,
    fontSize: 11,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '600',
  },
  distanceText: {
    marginLeft: 4,
    color: 'rgba(74,47,39,0.72)',
    fontSize: 12,
  },
  registryText: {
    marginTop: 4,
    color: 'rgba(74,47,39,0.55)',
    fontSize: 10,
    fontStyle: 'italic',
  },
  themesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 12,
  },
  themeTag: {
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(122, 140, 90, 0.28)',
    backgroundColor: 'rgba(122, 140, 90, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  themeTagText: {
    color: '#7A8C5A',
    fontSize: 9,
    fontWeight: '600',
  },
  infoPanel: {
    borderRadius: 16,
    backgroundColor: colors.beige,
    padding: 12,
    gap: 10,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    flex: 1,
    color: colors.cocoaDark,
    fontSize: 13,
  },
  contactPendingText: {
    color: colors.terracotta,
    fontStyle: 'italic',
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  callBtn: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  callBtnText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  locateBtn: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.32)',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  locateBtnText: {
    color: colors.cocoa,
    fontSize: 14,
    fontWeight: '600',
  },
  reminderBtn: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(181, 98, 42, 0.32)',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderChoiceRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  reminderChoiceBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(181,98,42,0.1)',
    alignItems: 'center',
  },
  reminderChoiceText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.copper,
  },
  pressedBtn: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  insuranceChip: {
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.22)',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  insuranceChipText: {
    color: '#9B7A15',
    fontSize: 10,
    fontWeight: '600',
  },
});
