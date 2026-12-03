import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { PersonaCardData, SavedCardVaultEntry } from '../types/card';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function generateCardId(displayName: string): string {
  const base = sanitizeSlug(displayName) || 'lore';
  const rand = crypto.getRandomValues(new Uint8Array(3));
  const suffix = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${base.slice(0, 28)}-${suffix}`;
}

const CODE_WORDS = [
  'SHADOW',
  'RAVEN',
  'EMBER',
  'CIPHER',
  'ASTRAL',
  'LANTERN',
  'COBALT',
  'VELVET',
  'PRISM',
  'KESTREL',
  'ORCHID',
  'NOCTURNE',
];

export function generateEditCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const word1 = CODE_WORDS[bytes[0] % CODE_WORDS.length];
  const word2 = CODE_WORDS[bytes[1] % CODE_WORDS.length];
  const num = (((bytes[2] << 8) | bytes[3]) % 9000) + 1000;
  return `${word1}-${num}-${word2}`;
}

export async function hashEditCode(cardId: string, editCode: string): Promise<string> {
  const normalized = `${cardId.trim()}:${editCode.trim().toUpperCase()}`;
  const encoded = new TextEncoder().encode(normalized);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildSanitizedCardPayload(data: PersonaCardData, cardId: string) {
  return {
    cardId,
    themeId: data.themeId.slice(0, 40),
    customPalette: data.customPalette.length === 5 ? data.customPalette.slice(0, 5) : [],
    headerFont: (data.headerFont?.trim() || 'Archivo').slice(0, 64),
    bodyFont: (data.bodyFont?.trim() || 'Plus Jakarta Sans').slice(0, 64),
    hasPlusFrame: Boolean(data.hasPlusFrame),
    isListed: Boolean(data.isListed),
    displayName: (data.displayName.trim() || 'UNNAMED').slice(0, 48),
    epithet: data.epithet.trim().slice(0, 64),
    handleLabel: data.handleLabel.trim().slice(0, 32),
    handleValue: data.handleValue.trim().slice(0, 48),
    archetype: data.archetype.trim().slice(0, 48),
    alignment: data.alignment.trim().slice(0, 40),
    symbols: data.symbols.slice(0, 5).map((s) => ({
      iconId: (s.iconId || 'sparkles').slice(0, 40),
      label: s.label.trim().slice(0, 32),
    })),
    quote: data.quote.trim().slice(0, 220),
    portraitDataUrl: data.portraitDataUrl.slice(0, 280000),
    portraitFilter: (data.portraitFilter || 'none').slice(0, 32),
    personalityIntro: data.personalityIntro.trim().slice(0, 320),
    personalityTraits: data.personalityTraits
      .map((t) => t.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 8),
    powers: data.powers.slice(0, 5).map((p) => ({
      iconId: (p.iconId || 'zap').slice(0, 40),
      title: p.title.trim().slice(0, 60),
      description: p.description.trim().slice(0, 200),
    })),
    animalForm: {
      name: data.animalForm.name.trim().slice(0, 48),
      vibeWords: data.animalForm.vibeWords.trim().slice(0, 80),
      description: data.animalForm.description.trim().slice(0, 240),
      imageDataUrl: data.animalForm.imageDataUrl.slice(0, 280000),
      filter: (data.animalForm.filter || 'none').slice(0, 32),
    },
    strengths: data.strengths
      .map((s) => s.trim().slice(0, 100))
      .filter(Boolean)
      .slice(0, 8),
    weaknesses: data.weaknesses
      .map((w) => w.trim().slice(0, 100))
      .filter(Boolean)
      .slice(0, 8),
    reputationQuote: data.reputationQuote.trim().slice(0, 140),
    reputationNote: data.reputationNote.trim().slice(0, 240),
    lateNightTitle: (data.lateNightTitle.trim() || '4 AM Activity').slice(0, 40),
    lateNightItems: data.lateNightItems.slice(0, 4).map((i) => ({
      iconId: (i.iconId || 'moon').slice(0, 40),
      text: i.text.trim().slice(0, 140),
    })),
    playlistGenres: data.playlistGenres
      .map((g) => g.trim().slice(0, 48))
      .filter(Boolean)
      .slice(0, 6),
    playlistBlurb: data.playlistBlurb.trim().slice(0, 220),
    scents: data.scents.slice(0, 5).map((s) => ({
      iconId: (s.iconId || 'rain').slice(0, 40),
      text: s.text.trim().slice(0, 140),
    })),
    inventoryItems: data.inventoryItems.slice(0, 6).map((i) => ({
      iconId: (i.iconId || 'key').slice(0, 40),
      text: i.text.trim().slice(0, 140),
    })),
    inventoryNoteTitle: data.inventoryNoteTitle.trim().slice(0, 48),
    inventoryNoteBody: data.inventoryNoteBody.trim().slice(0, 180),
    summaryParagraphs: data.summaryParagraphs
      .map((p) => p.trim().slice(0, 420))
      .filter(Boolean)
      .slice(0, 3),
    dossierStats: {
      classification: data.dossierStats.classification.trim().slice(0, 64),
      threatLevel: data.dossierStats.threatLevel.trim().slice(0, 48),
      friendshipLevel: data.dossierStats.friendshipLevel.trim().slice(0, 64),
      customStatLabel: data.dossierStats.customStatLabel.trim().slice(0, 80),
      customStatValue: data.dossierStats.customStatValue.trim().slice(0, 24),
    },
    footerQuote: data.footerQuote.trim().slice(0, 240),
  };
}

export async function isCardIdAvailable(cardId: string): Promise<boolean> {
  const path = `cards/${cardId}`;
  try {
    const snap = await getDoc(doc(db, 'cards', cardId));
    return !snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createCardInCloud(
  data: PersonaCardData,
  requestedCardId: string,
  editCode: string,
): Promise<PersonaCardData> {
  const cardId = sanitizeSlug(requestedCardId) || generateCardId(data.displayName);
  const path = `cards/${cardId}`;

  try {
    const existingSnap = await getDoc(doc(db, 'cards', cardId));
    if (existingSnap.exists()) {
      throw new Error('That custom card link is already taken. Try another name or let us generate a unique link.');
    }

    const editCodeHash = await hashEditCode(cardId, editCode);
    const payload = buildSanitizedCardPayload(data, cardId);
    const batch = writeBatch(db);

    batch.set(doc(db, 'cards', cardId), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'cardSecrets', cardId), {
      cardId,
      editCodeHash,
      lastProofHash: editCodeHash,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    const saved = { ...payload } as PersonaCardData;
    saveToLocalVault({
      cardId,
      displayName: saved.displayName,
      epithet: saved.epithet,
      themeId: saved.themeId,
      editCode: editCode.trim().toUpperCase(),
      updatedAtMs: Date.now(),
    });
    return saved;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already taken')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getCardFromCloud(cardId: string): Promise<PersonaCardData | null> {
  const cleanId = sanitizeSlug(cardId);
  if (!cleanId || cleanId.length < 2) return null;
  const path = `cards/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'cards', cleanId));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<PersonaCardData>;
    return {
      ...raw,
      headerFont: raw.headerFont || 'Archivo',
      bodyFont: raw.bodyFont || 'Plus Jakarta Sans',
    } as PersonaCardData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function verifyEditCodeWithFirestore(
  cardId: string,
  editCode: string,
): Promise<boolean> {
  const cleanId = sanitizeSlug(cardId);
  if (!cleanId || !editCode.trim()) return false;
  try {
    const proofHash = await hashEditCode(cleanId, editCode);
    await updateDoc(doc(db, 'cardSecrets', cleanId), {
      lastProofHash: proofHash,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('insufficient')) {
      return false;
    }
    handleFirestoreError(error, OperationType.UPDATE, `cardSecrets/${cleanId}`);
  }
}

export async function updateCardInCloud(
  cardId: string,
  editCode: string,
  data: PersonaCardData,
): Promise<PersonaCardData> {
  const cleanId = sanitizeSlug(cardId);
  const path = `cards/${cleanId}`;
  try {
    const proofHash = await hashEditCode(cleanId, editCode);
    const payload = buildSanitizedCardPayload(data, cleanId);
    const batch = writeBatch(db);

    batch.update(doc(db, 'cardSecrets', cleanId), {
      lastProofHash: proofHash,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'cards', cleanId), {
      themeId: payload.themeId,
      customPalette: payload.customPalette,
      headerFont: payload.headerFont,
      bodyFont: payload.bodyFont,
      hasPlusFrame: payload.hasPlusFrame,
      isListed: payload.isListed,
      displayName: payload.displayName,
      epithet: payload.epithet,
      handleLabel: payload.handleLabel,
      handleValue: payload.handleValue,
      archetype: payload.archetype,
      alignment: payload.alignment,
      symbols: payload.symbols,
      quote: payload.quote,
      portraitDataUrl: payload.portraitDataUrl,
      portraitFilter: payload.portraitFilter,
      personalityIntro: payload.personalityIntro,
      personalityTraits: payload.personalityTraits,
      powers: payload.powers,
      animalForm: payload.animalForm,
      strengths: payload.strengths,
      weaknesses: payload.weaknesses,
      reputationQuote: payload.reputationQuote,
      reputationNote: payload.reputationNote,
      lateNightTitle: payload.lateNightTitle,
      lateNightItems: payload.lateNightItems,
      playlistGenres: payload.playlistGenres,
      playlistBlurb: payload.playlistBlurb,
      scents: payload.scents,
      inventoryItems: payload.inventoryItems,
      inventoryNoteTitle: payload.inventoryNoteTitle,
      inventoryNoteBody: payload.inventoryNoteBody,
      summaryParagraphs: payload.summaryParagraphs,
      dossierStats: payload.dossierStats,
      footerQuote: payload.footerQuote,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    saveToLocalVault({
      cardId: cleanId,
      displayName: payload.displayName,
      epithet: payload.epithet,
      themeId: payload.themeId,
      editCode: editCode.trim().toUpperCase(),
      updatedAtMs: Date.now(),
    });

    return payload as PersonaCardData;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listCommunityCards(maxResults = 24): Promise<PersonaCardData[]> {
  const path = 'cards';
  try {
    const q = query(collection(db, 'cards'), where('isListed', '==', true), limit(maxResults));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const raw = d.data() as Partial<PersonaCardData>;
      return {
        ...raw,
        headerFont: raw.headerFont || 'Archivo',
        bodyFont: raw.bodyFont || 'Plus Jakarta Sans',
      } as PersonaCardData;
    });
    items.sort((a, b) => {
      const aSec = (a.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bSec = (b.updatedAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bSec - aSec;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const VAULT_STORAGE_KEY = 'larptag_saved_vault_v1';
const LEGACY_VAULT_STORAGE_KEY = 'lorecard_saved_vault_v1';

export function getLocalVault(): SavedCardVaultEntry[] {
  try {
    const raw =
      window.localStorage.getItem(VAULT_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedCardVaultEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveToLocalVault(entry: SavedCardVaultEntry): void {
  try {
    const existing = getLocalVault().filter((item) => item.cardId !== entry.cardId);
    const next = [entry, ...existing].slice(0, 20);
    window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}
