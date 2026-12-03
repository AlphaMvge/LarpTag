export type PortraitFilter = 'none' | 'nocturne' | 'duotone' | 'noir' | 'gold-foil';

export interface SymbolItem {
  iconId: string;
  label: string;
}

export interface PowerItem {
  iconId: string;
  title: string;
  description: string;
}

export interface IconTextItem {
  iconId: string;
  text: string;
}

export interface AnimalFormData {
  name: string;
  vibeWords: string;
  description: string;
  imageDataUrl: string;
  filter: PortraitFilter;
}

export interface DossierStats {
  classification: string;
  threatLevel: string;
  friendshipLevel: string;
  customStatLabel: string;
  customStatValue: string;
}

export interface PersonaCardData {
  cardId: string;
  themeId: string;
  customPalette: string[];
  headerFont: string;
  bodyFont: string;
  hasPlusFrame: boolean;
  isListed: boolean;
  displayName: string;
  epithet: string;
  handleLabel: string;
  handleValue: string;
  archetype: string;
  alignment: string;
  symbols: SymbolItem[];
  quote: string;
  portraitDataUrl: string;
  portraitFilter: PortraitFilter;
  personalityIntro: string;
  personalityTraits: string[];
  powers: PowerItem[];
  animalForm: AnimalFormData;
  strengths: string[];
  weaknesses: string[];
  reputationQuote: string;
  reputationNote: string;
  lateNightTitle: string;
  lateNightItems: IconTextItem[];
  playlistGenres: string[];
  playlistBlurb: string;
  scents: IconTextItem[];
  inventoryItems: IconTextItem[];
  inventoryNoteTitle: string;
  inventoryNoteBody: string;
  summaryParagraphs: string[];
  dossierStats: DossierStats;
  footerQuote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  tagline: string;
  swatches: [string, string, string, string, string];
  isLight: boolean;
  canvasBg: string;
  surfaceBg: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  displayAccent: string;
  secondaryAccent: string;
  accentContrastText: string;
}

export interface PlusStatus {
  active: boolean;
  passCode: string;
  plan: 'supporter_once' | 'creator_monthly' | null;
  expiresAt: number | null;
}

export interface SavedCardVaultEntry {
  cardId: string;
  displayName: string;
  epithet: string;
  themeId: string;
  editCode: string;
  updatedAtMs: number;
}
