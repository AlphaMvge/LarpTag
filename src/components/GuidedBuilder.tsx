import {
  Check,
  Copy,
  Crown,
  Download,
  ExternalLink,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { useEffect, useRef, useState } from 'react';
import {
  CARD_THEMES,
  CURATED_ANIMALS,
  CURATED_PORTRAITS,
  getThemeById,
} from '../data/themes';
import {
  createCardInCloud,
  generateCardId,
  generateEditCode,
  sanitizeSlug,
  updateCardInCloud,
} from '../lib/firebase';
import { compressImageFileToDataUrl, PORTRAIT_FILTERS } from '../lib/imageUtils';
import type { PersonaCardData, PlusStatus, PortraitFilter } from '../types/card';
import { AvatarStudioPicker } from './AvatarStudioPicker';
import { FontPicker } from './FontPicker';
import { DossierIcon, ICON_LIBRARY } from './IconLibrary';
import { LorePoster } from './LorePoster';

interface GuidedBuilderProps {
  initialData: PersonaCardData;
  mode: 'create' | 'edit';
  verifiedEditCode?: string;
  plusStatus: PlusStatus;
  onOpenPlus: () => void;
  onSavedAndView: (cardId: string) => void;
  onToast: (message: string) => void;
}

const STEPS = [
  { id: 1, label: 'Look & Bio', title: 'Theme & Identity', sectionKey: 'identity' },
  { id: 2, label: '2D Stage', title: '2D Stage & Portrait', sectionKey: 'portrait' },
  { id: 3, label: 'Vibe', title: 'Vibe & Quirks', sectionKey: 'personality' },
  { id: 4, label: 'Skills', title: 'Skills & Street Rep', sectionKey: 'powers' },
  { id: 5, label: 'Taste', title: 'Off-Clock & Taste', sectionKey: 'latenight' },
  { id: 6, label: 'Kit & Stats', title: 'Pocket Kit & Stats', sectionKey: 'inventory' },
  { id: 7, label: 'Publish', title: 'Save & Share Pass', sectionKey: null },
] as const;

const CREW_ENERGY_OPTIONS = [
  'Late-Night Regular',
  'Host / Connector',
  'Silent Builder',
  'Chaos Catalyst',
  'Chill Anchor',
  'Solo Drifter',
];

const VIBE_STARTERS = [
  'Graffiti writer and Premiere video editor who renders drift edits at 3 AM, keeps fat caps in a backpack, and queues ranked games till dawn.',
  'LED flow artist and festival camp regular who always shares the good lighter, hunts UK garage sets, and knows every backstage doorway.',
  'Canyon drifter and late-shift club host who fixes bumpers with zip-ties, runs on cold brew, and turns quiet Tuesdays into road trips.',
];

export function GuidedBuilder({
  initialData,
  mode,
  verifiedEditCode = '',
  plusStatus,
  onOpenPlus,
  onSavedAndView,
  onToast,
}: GuidedBuilderProps) {
  const [draft, setDraft] = useState<PersonaCardData>(initialData);
  const [step, setStep] = useState<number>(1);
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');

  // AI Spark Ideas state
  const [sparkOpen, setSparkOpen] = useState(false);
  const [vibesInput, setVibesInput] = useState('');
  const [sparkLoading, setSparkLoading] = useState(false);
  const [sparkError, setSparkError] = useState<string | null>(null);

  // Cloud save & sharing state
  const [customSlug, setCustomSlug] = useState(initialData.cardId || '');
  const [editCode, setEditCode] = useState(() => verifiedEditCode || generateEditCode());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedCardId, setSavedCardId] = useState<string | null>(
    mode === 'edit' ? initialData.cardId : null,
  );
  const [exportingPng, setExportingPng] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hasRestorableOfflineDraft, setHasRestorableOfflineDraft] = useState(false);
  const hasEditedRef = useRef(false);

  const posterRef = useRef<HTMLDivElement | null>(null);
  const activeTheme = getThemeById(draft.themeId, draft.customPalette);
  const currentStepMeta = STEPS.find((s) => s.id === step) ?? STEPS[0];

  const OFFLINE_DRAFT_KEY = 'larptag_offline_draft_v1';
  const LEGACY_DRAFT_KEY = 'lorecard_offline_draft_v1';

  useEffect(() => {
    if (mode !== 'create') return;
    try {
      const raw =
        window.localStorage.getItem(OFFLINE_DRAFT_KEY) ||
        window.localStorage.getItem(LEGACY_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersonaCardData;
        if (parsed && parsed.displayName && parsed.displayName !== 'YOUR NAME') {
          setHasRestorableOfflineDraft(true);
        }
      }
    } catch {
      // ignore local storage errors
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== 'create' || savedCardId) return;
    if (!hasEditedRef.current) {
      hasEditedRef.current = true;
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(OFFLINE_DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // ignore quota errors
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [draft, mode, savedCardId]);

  const handleRestoreOfflineDraft = () => {
    try {
      const raw =
        window.localStorage.getItem(OFFLINE_DRAFT_KEY) ||
        window.localStorage.getItem(LEGACY_DRAFT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PersonaCardData;
      setDraft({
        ...initialData,
        ...parsed,
        headerFont: parsed.headerFont || 'Archivo',
        bodyFont: parsed.bodyFont || 'Plus Jakarta Sans',
      });
      setHasRestorableOfflineDraft(false);
      onToast('Restored saved offline draft');
    } catch {
      setHasRestorableOfflineDraft(false);
    }
  };

  const handleDiscardOfflineDraft = () => {
    try {
      window.localStorage.removeItem(OFFLINE_DRAFT_KEY);
      window.localStorage.removeItem(LEGACY_DRAFT_KEY);
    } catch {
      // ignore
    }
    setHasRestorableOfflineDraft(false);
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onToast('Copied to clipboard');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onToast('Unable to copy automatically');
    }
  };

  const handleSparkCopy = async () => {
    if (vibesInput.trim().length < 4) {
      setSparkError('Write a sentence or pick a starter vibe first.');
      return;
    }
    setSparkLoading(true);
    setSparkError(null);
    try {
      const res = await fetch('/api/ai/suggest-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vibesText: vibesInput.trim(),
          displayName: draft.displayName,
          themeName: activeTheme.name,
          plusPassCode: plusStatus.active ? plusStatus.passCode : '',
        }),
      });
      if (!res.headers.get('content-type')?.includes('application/json')) {
        setSparkError(
          'AI draft helper requires the Node backend runtime. Fill out the guided prompts directly—everything else works offline and on static hosting!',
        );
        return;
      }
      const data = (await res.json()) as {
        suggestion?: Record<string, unknown>;
        error?: string;
      };
      if (!res.ok || !data.suggestion) {
        setSparkError(data.error || 'Could not generate lore ideas right now.');
        return;
      }

      const s = data.suggestion;
      const str = (key: string, fallback: string) =>
        typeof s[key] === 'string' && s[key] ? (s[key] as string) : fallback;
      const strArr = (key: string, fallback: string[], max = 6) =>
        Array.isArray(s[key])
          ? (s[key] as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, max)
          : fallback;

      const rawPowers = Array.isArray(s.powers) ? s.powers : [];
      const iconPool = ['eye', 'clock', 'zap', 'drama', 'ghost', 'compass'];
      const mappedPowers = rawPowers
        .slice(0, 5)
        .map((p, idx) => {
          const obj = p as { title?: unknown; description?: unknown };
          return {
            iconId: draft.powers[idx]?.iconId || iconPool[idx % iconPool.length],
            title: typeof obj?.title === 'string' ? obj.title : `Trademark ${idx + 1}`,
            description: typeof obj?.description === 'string' ? obj.description : '',
          };
        })
        .filter((p) => p.title);

      const lateNightArr = strArr('lateNightItems', [], 3).map((text, idx) => ({
        iconId: draft.lateNightItems[idx]?.iconId || ['headphones', 'music', 'sparkles'][idx] || 'moon',
        text,
      }));
      const scentsArr = strArr('scents', [], 4).map((text, idx) => ({
        iconId: draft.scents[idx]?.iconId || ['rain', 'leaf', 'coffee', 'shirt'][idx] || 'flame',
        text,
      }));
      const invArr = strArr('inventoryItems', [], 5).map((text, idx) => ({
        iconId: draft.inventoryItems[idx]?.iconId || ['disc', 'shirt', 'headphones', 'book', 'key'][idx] || 'key',
        text,
      }));

      setDraft((prev) => ({
        ...prev,
        epithet: str('epithet', prev.epithet).toUpperCase(),
        archetype: str('archetype', prev.archetype),
        alignment: str('alignment', prev.alignment),
        quote: str('quote', prev.quote),
        personalityIntro: str('personalityIntro', prev.personalityIntro),
        personalityTraits: strArr('personalityTraits', prev.personalityTraits, 6),
        powers: mappedPowers.length > 0 ? mappedPowers : prev.powers,
        animalForm: {
          ...prev.animalForm,
          name: str('animalName', prev.animalForm.name),
          vibeWords: str('animalVibeWords', prev.animalForm.vibeWords),
          description: str('animalDescription', prev.animalForm.description),
        },
        strengths: strArr('strengths', prev.strengths, 6),
        weaknesses: strArr('weaknesses', prev.weaknesses, 6),
        reputationQuote: str('reputationQuote', prev.reputationQuote),
        reputationNote: str('reputationNote', prev.reputationNote),
        lateNightItems: lateNightArr.length > 0 ? lateNightArr : prev.lateNightItems,
        playlistGenres: strArr('playlistGenres', prev.playlistGenres, 5),
        playlistBlurb: str('playlistBlurb', prev.playlistBlurb),
        scents: scentsArr.length > 0 ? scentsArr : prev.scents,
        inventoryItems: invArr.length > 0 ? invArr : prev.inventoryItems,
        inventoryNoteTitle: str('inventoryNoteTitle', prev.inventoryNoteTitle),
        inventoryNoteBody: str('inventoryNoteBody', prev.inventoryNoteBody),
        summaryParagraphs: strArr('summaryParagraphs', prev.summaryParagraphs, 2),
        dossierStats: {
          classification: str('classification', prev.dossierStats.classification),
          threatLevel: str('threatLevel', prev.dossierStats.threatLevel),
          friendshipLevel: str('friendshipLevel', prev.dossierStats.friendshipLevel),
          customStatLabel: str('customStatLabel', prev.dossierStats.customStatLabel),
          customStatValue: str('customStatValue', prev.dossierStats.customStatValue),
        },
        footerQuote: str('footerQuote', prev.footerQuote),
      }));

      setSparkOpen(false);
      onToast('Dossier copy drafted! Feel free to customize any line.');
    } catch {
      setSparkError('Network error while contacting AI lore helper.');
    } finally {
      setSparkLoading(false);
    }
  };

  const handleUploadImage = async (
    file: File | undefined,
    target: 'portrait' | 'animal',
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFileToDataUrl(file, 640, 220000);
      if (target === 'portrait') {
        setDraft((prev) => ({ ...prev, portraitDataUrl: compressed }));
      } else {
        setDraft((prev) => ({
          ...prev,
          animalForm: { ...prev.animalForm, imageDataUrl: compressed },
        }));
      }
      onToast('Image uploaded and optimized');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleFilterSelect = (
    filterId: PortraitFilter,
    isPlusFeature: boolean,
    target: 'portrait' | 'animal',
  ) => {
    if (isPlusFeature && !plusStatus.active) {
      onOpenPlus();
      return;
    }
    if (target === 'portrait') {
      setDraft((prev) => ({ ...prev, portraitFilter: filterId }));
    } else {
      setDraft((prev) => ({
        ...prev,
        animalForm: { ...prev.animalForm, filter: filterId },
      }));
    }
  };

  const handleSaveCloud = async () => {
    if (!draft.displayName.trim()) {
      setSaveError('Please enter a Display Name in Step 1 before saving.');
      return;
    }
    if (!editCode.trim() || editCode.trim().length < 4) {
      setSaveError('Please enter an edit code of at least 4 characters.');
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        window.localStorage.setItem(OFFLINE_DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // ignore quota errors
      }
      setSaveError(
        'You are currently offline. Your card draft is saved locally on this device—export a PNG now or reconnect to publish your cloud share link.',
      );
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const cleanPayload: PersonaCardData = {
        ...draft,
        headerFont: draft.headerFont || 'Archivo',
        bodyFont: draft.bodyFont || 'Plus Jakarta Sans',
        customPalette: plusStatus.active ? draft.customPalette : [],
        hasPlusFrame: plusStatus.active ? draft.hasPlusFrame : false,
        portraitFilter: plusStatus.active ? draft.portraitFilter : 'none',
        animalForm: {
          ...draft.animalForm,
          filter: plusStatus.active ? draft.animalForm.filter : 'none',
        },
      };

      if (mode === 'edit' && draft.cardId) {
        const updated = await updateCardInCloud(draft.cardId, editCode, cleanPayload);
        setSavedCardId(updated.cardId);
        onToast('Card updated in cloud');
      } else {
        const targetId =
          plusStatus.active && sanitizeSlug(customSlug).length >= 2
            ? sanitizeSlug(customSlug)
            : generateCardId(cleanPayload.displayName);
        const created = await createCardInCloud(cleanPayload, targetId, editCode);
        try {
          window.localStorage.removeItem(OFFLINE_DRAFT_KEY);
        } catch {
          // ignore
        }
        setDraft(created);
        setSavedCardId(created.cardId);
        onToast('Card saved to cloud');
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save card right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPng = async () => {
    if (!posterRef.current) return;
    setExportingPng(true);
    try {
      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: plusStatus.active ? 3 : 1.5,
        cacheBust: true,
      });
      const link = document.createElement('a');
      const slug = sanitizeSlug(draft.displayName) || 'larptag';
      link.download = `${slug}-larptag.png`;
      link.href = dataUrl;
      link.click();
      onToast(plusStatus.active ? 'Exported 4K watermark-free PNG' : 'Exported PNG poster');
    } catch {
      onToast('Could not export PNG. Try saving and opening the live card page.');
    } finally {
      setExportingPng(false);
    }
  };

  const shareUrl = savedCardId ? `${window.location.origin}/card/${savedCardId}` : '';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Builder Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs text-zinc-400">
            {mode === 'edit' ? `Editing /card/${draft.cardId}` : 'New Dossier Draft'} &middot;{' '}
            {activeTheme.name}
          </div>
          <h1 className="font-display text-2xl font-bold text-white tracking-tight">
            {mode === 'edit' ? `Update ${draft.displayName}` : 'Build Your Intro Card'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSparkOpen((v) => !v)}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Spark Ideas with AI</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exportingPng}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 disabled:opacity-50 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            {exportingPng ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>{plusStatus.active ? 'Export 4K PNG' : 'Export PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => setStep(7)}
            style={{
              background: `linear-gradient(135deg, ${activeTheme.displayAccent}, ${activeTheme.secondaryAccent})`,
              color: activeTheme.accentContrastText,
            }}
            className="px-4 py-2 text-xs font-bold rounded-lg hover:brightness-110 transition-all whitespace-nowrap shadow"
          >
            {mode === 'edit' ? 'Review & Save' : 'Publish Pass'}
          </button>
        </div>
      </div>

      {/* Collapsible AI Spark Ideas Bar */}
      {sparkOpen && (
        <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Auto-Draft Real Community Resume Copy</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Describe what you actually do—editing, spraying, gaming, drifting, flow arts,
                nightlife, or festival life—and let Gemini draft grounded copy you can edit freely.
              </p>
            </div>
          </div>

          <textarea
            rows={2}
            value={vibesInput}
            onChange={(e) => setVibesInput(e.target.value)}
            placeholder="Example: Video editor and graffiti writer who cuts drift reels at 3 AM, drinks black iced coffee, and runs comms in Discord lobbies."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {VIBE_STARTERS.map((starter, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setVibesInput(starter)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700"
                >
                  Starter {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSparkCopy}
              disabled={sparkLoading}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 text-zinc-950 hover:bg-amber-300 disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap"
            >
              {sparkLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{sparkLoading ? 'Drafting Lore...' : 'Generate Draft Copy'}</span>
            </button>
          </div>

          {sparkError && (
            <div className="text-xs text-rose-300 bg-rose-950/40 border border-rose-800/50 rounded-lg p-2.5">
              {sparkError}
            </div>
          )}
        </div>
      )}

      {/* Mobile Pane Toggle */}
      <div className="flex lg:hidden items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg">
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
            mobilePane === 'editor' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Studio Editor ({currentStepMeta.label})
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
            mobilePane === 'preview' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Live Poster Preview
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Freeform Tabbed Studio */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Freeform Studio Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-zinc-900/90 p-1.5 rounded-xl border border-white/10">
            {STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${activeTheme.displayAccent}, ${activeTheme.secondaryAccent})`,
                          color: activeTheme.accentContrastText,
                        }
                      : undefined
                  }
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap flex-1 min-w-[88px] text-center ${
                    active
                      ? 'shadow-md font-bold'
                      : 'text-zinc-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {hasRestorableOfflineDraft && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-950/20 px-4 py-3 text-xs">
              <span className="text-amber-200">
                Found a saved offline draft on this device.
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleRestoreOfflineDraft}
                  className="px-2.5 py-1 rounded bg-amber-400 text-zinc-950 font-semibold hover:bg-amber-300"
                >
                  Restore
                </button>
                <button
                  type="button"
                  onClick={handleDiscardOfflineDraft}
                  className="px-2 py-1 text-zinc-400 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Studio Panel Container */}
          <div
            style={{ borderColor: `${activeTheme.displayAccent}33` }}
            className="border bg-zinc-950/95 rounded-2xl p-5 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div
                  style={{ color: activeTheme.displayAccent }}
                  className="text-[11px] font-mono-code uppercase tracking-wider font-bold"
                >
                  Freeform Studio &middot; {activeTheme.name}
                </div>
                <h2 className="font-display text-lg font-bold text-white">{currentStepMeta.title}</h2>
              </div>
              {step !== 7 && (
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  style={{
                    borderColor: `${activeTheme.displayAccent}55`,
                    color: activeTheme.displayAccent,
                  }}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-white/5 hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  Jump to Publish &rarr;
                </button>
              )}
            </div>

            {/* STEP 1: THEME & IDENTITY */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-200 block">
                    Color Theme (10 Curated Palettes)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                    {CARD_THEMES.map((t) => {
                      const selected = draft.themeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, themeId: t.id, customPalette: [] }))
                          }
                          className={`p-3 rounded-lg border text-left transition-colors space-y-2 ${
                            selected
                              ? 'border-white bg-zinc-900'
                              : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white truncate">{t.name}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                          </div>
                          <div className="grid grid-cols-5 h-4 rounded overflow-hidden border border-zinc-800">
                            {t.swatches.map((hex, idx) => (
                              <span key={idx} style={{ backgroundColor: hex }} />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Palette Override (Plus) */}
                <div className="border border-zinc-800 rounded-lg p-3.5 bg-zinc-900/40 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-200 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>Custom 5-Color Override</span>
                    </span>
                    {!plusStatus.active && (
                      <button
                        type="button"
                        onClick={onOpenPlus}
                        className="text-[11px] font-semibold text-amber-300 hover:underline"
                      >
                        Unlock with Plus
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {activeTheme.swatches.map((hex, idx) => (
                      <label key={idx} className="flex flex-col items-center gap-1 cursor-pointer">
                        <input
                          type="color"
                          value={hex}
                          onChange={(e) => {
                            if (!plusStatus.active) {
                              onOpenPlus();
                              return;
                            }
                            const next = [...activeTheme.swatches];
                            next[idx] = e.target.value;
                            setDraft((prev) => ({ ...prev, customPalette: next }));
                          }}
                          className="w-full h-7 rounded cursor-pointer bg-transparent border border-zinc-700"
                        />
                        <span className="text-[10px] font-mono-code text-zinc-400">{hex}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Font Picker: Decorative Header + 104 Coding & Legible Body Fonts */}
                <FontPicker
                  headerFont={draft.headerFont || 'Archivo'}
                  bodyFont={draft.bodyFont || 'Plus Jakarta Sans'}
                  onChangeHeaderFont={(headerFont) => setDraft((prev) => ({ ...prev, headerFont }))}
                  onChangeBodyFont={(bodyFont) => setDraft((prev) => ({ ...prev, bodyFont }))}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Display Name</label>
                    <input
                      type="text"
                      maxLength={48}
                      value={draft.displayName}
                      onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Epithet / Subtitle</label>
                    <input
                      type="text"
                      maxLength={64}
                      value={draft.epithet}
                      onChange={(e) => setDraft({ ...draft, epithet: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Handle Label</label>
                    <input
                      type="text"
                      maxLength={32}
                      value={draft.handleLabel}
                      onChange={(e) => setDraft({ ...draft, handleLabel: e.target.value })}
                      placeholder="Discord ID / Instagram"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Handle Value</label>
                    <input
                      type="text"
                      maxLength={48}
                      value={draft.handleValue}
                      onChange={(e) => setDraft({ ...draft, handleValue: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono-code text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Scene / Craft</label>
                    <input
                      type="text"
                      maxLength={48}
                      value={draft.archetype}
                      onChange={(e) => setDraft({ ...draft, archetype: e.target.value })}
                      placeholder="Video Editor · Graffiti · Flow"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Crew Energy</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={draft.alignment}
                      onChange={(e) => setDraft({ ...draft, alignment: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {CREW_ENERGY_OPTIONS.map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => setDraft({ ...draft, alignment: al })}
                      className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                        draft.alignment === al
                          ? 'bg-white text-zinc-950 border-white font-semibold'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      {al}
                    </button>
                  ))}
                </div>

                {/* 5 Passions / Community Pins */}
                <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                  <label className="text-xs font-semibold text-zinc-200 block">
                    5 Community Pins &amp; Passions
                  </label>
                  <div className="space-y-2">
                    {draft.symbols.map((sym, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-zinc-200">
                          <DossierIcon iconId={sym.iconId} className="w-4 h-4" />
                        </div>
                        <select
                          value={sym.iconId}
                          onChange={(e) => {
                            const next = [...draft.symbols];
                            next[idx] = { ...next[idx], iconId: e.target.value };
                            setDraft({ ...draft, symbols: next });
                          }}
                          className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white"
                        >
                          {ICON_LIBRARY.map((ic) => (
                            <option key={ic.id} value={ic.id}>
                              {ic.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          maxLength={32}
                          value={sym.label}
                          onChange={(e) => {
                            const next = [...draft.symbols];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setDraft({ ...draft, symbols: next });
                          }}
                          placeholder="Symbol name"
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: 2D SCENE CHARACTER BUILDER, PHOTOS & QUOTE */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <AvatarStudioPicker
                    title="2D Character Stage, Photo, or Emblem"
                    selectedSrc={draft.portraitDataUrl}
                    curatedOptions={CURATED_PORTRAITS}
                    theme={activeTheme}
                    seedName={draft.displayName}
                    onSelectSrc={(src) => setDraft({ ...draft, portraitDataUrl: src })}
                    onUploadFile={(file) => void handleUploadImage(file, 'portrait')}
                    enable2DStage
                    defaultTab="stage2d"
                  />

                  {/* Poster Art Lab Filters */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-zinc-400 flex items-center justify-between">
                      <span>Poster Art Lab Grade</span>
                      {!plusStatus.active && <span className="text-amber-300">Filters require Plus</span>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PORTRAIT_FILTERS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleFilterSelect(f.id, f.isPlus, 'portrait')}
                          className={`px-2.5 py-1 text-[11px] rounded border transition-colors ${
                            draft.portraitFilter === f.id
                              ? 'bg-white text-zinc-950 border-white font-semibold'
                              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {f.label}
                          {f.isPlus && !plusStatus.active ? ' (Plus)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">Signature Quote</label>
                  <textarea
                    rows={2}
                    maxLength={220}
                    value={draft.quote}
                    onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-zinc-500"
                  />
                </div>

                {/* Crew Mascot / Secondary Visual */}
                <div className="space-y-3 pt-4 border-t border-zinc-800">
                  <AvatarStudioPicker
                    title="Crew Mascot, Ride, or Secondary Visual"
                    selectedSrc={draft.animalForm.imageDataUrl}
                    curatedOptions={[...CURATED_ANIMALS, ...CURATED_PORTRAITS.slice(0, 3)]}
                    theme={activeTheme}
                    seedName={draft.animalForm.name || draft.displayName}
                    onSelectSrc={(src) =>
                      setDraft({
                        ...draft,
                        animalForm: { ...draft.animalForm, imageDataUrl: src },
                      })
                    }
                    onUploadFile={(file) => void handleUploadImage(file, 'animal')}
                    allowNoImageOption={false}
                    enable2DStage={false}
                    defaultTab="gallery"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Mascot / Sidekick / Ride Name</label>
                      <input
                        type="text"
                        maxLength={48}
                        value={draft.animalForm.name}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            animalForm: { ...draft.animalForm, name: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">3-Word Vibe</label>
                      <input
                        type="text"
                        maxLength={80}
                        value={draft.animalForm.vibeWords}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            animalForm: { ...draft.animalForm, vibeWords: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Short Note</label>
                    <textarea
                      rows={2}
                      maxLength={240}
                      value={draft.animalForm.description}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          animalForm: { ...draft.animalForm, description: e.target.value },
                        })
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: PERSONALITY, STRENGTHS & WEAKNESSES */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-400">Personality Intro</label>
                  <textarea
                    rows={3}
                    maxLength={320}
                    value={draft.personalityIntro}
                    onChange={(e) => setDraft({ ...draft, personalityIntro: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                </div>

                <StringListEditor
                  label="Personality Traits"
                  items={draft.personalityTraits}
                  maxItems={8}
                  maxLen={120}
                  placeholder="Add a trait..."
                  onChange={(items) => setDraft({ ...draft, personalityTraits: items })}
                />

                <div className="space-y-3 pt-3 border-t border-zinc-800">
                  <StringListEditor
                    label="Green Flags (Strengths)"
                    items={draft.strengths}
                    maxItems={8}
                    maxLen={100}
                    placeholder="Add real strength..."
                    onChange={(items) => setDraft({ ...draft, strengths: items })}
                  />
                  <StringListEditor
                    label="Quirks & Weaknesses"
                    items={draft.weaknesses}
                    maxItems={8}
                    maxLen={100}
                    placeholder="Add funny quirk..."
                    onChange={(items) => setDraft({ ...draft, weaknesses: items })}
                  />
                </div>
              </div>
            )}

            {/* STEP 4: REAL-WORLD SKILLS & STREET REP */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-200">
                      Trademarks &amp; Real Skills ({draft.powers.length}/5)
                    </label>
                    {draft.powers.length < 5 && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            powers: [
                              ...draft.powers,
                              {
                                iconId: 'spray-can',
                                title: 'New Trademark Skill',
                                description: 'What are you genuinely known for in the crew?',
                              },
                            ],
                          })
                        }
                        className="text-xs text-zinc-300 hover:text-white flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Skill</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {draft.powers.map((power, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-zinc-800 bg-zinc-900/50 space-y-2">
                        <div className="flex items-center gap-2">
                          <select
                            value={power.iconId}
                            onChange={(e) => {
                              const next = [...draft.powers];
                              next[idx] = { ...next[idx], iconId: e.target.value };
                              setDraft({ ...draft, powers: next });
                            }}
                            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-white"
                          >
                            {ICON_LIBRARY.map((ic) => (
                              <option key={ic.id} value={ic.id}>
                                {ic.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            maxLength={60}
                            value={power.title}
                            onChange={(e) => {
                              const next = [...draft.powers];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setDraft({ ...draft, powers: next });
                            }}
                            placeholder="Skill or habit title"
                            className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-xs font-semibold text-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                powers: draft.powers.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1 text-zinc-500 hover:text-rose-400"
                            aria-label="Remove skill"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={200}
                          value={power.description}
                          onChange={(e) => {
                            const next = [...draft.powers];
                            next[idx] = { ...next[idx], description: e.target.value };
                            setDraft({ ...draft, powers: next });
                          }}
                          placeholder="Short description..."
                          className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-zinc-200"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-800">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Reputation Quote</label>
                    <input
                      type="text"
                      maxLength={140}
                      value={draft.reputationQuote}
                      onChange={(e) => setDraft({ ...draft, reputationQuote: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Reputation Context</label>
                    <textarea
                      rows={2}
                      maxLength={240}
                      value={draft.reputationNote}
                      onChange={(e) => setDraft({ ...draft, reputationNote: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: 4 AM ACTIVITY, PLAYLIST & SCENTS */}
            {step === 5 && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-zinc-200 block">
                    Late-Night Ritual Section Title
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={draft.lateNightTitle}
                    onChange={(e) => setDraft({ ...draft, lateNightTitle: e.target.value })}
                    placeholder="4 AM Activity"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                  />
                  <IconTextListEditor
                    label="Activities"
                    items={draft.lateNightItems}
                    maxItems={4}
                    onChange={(items) => setDraft({ ...draft, lateNightItems: items })}
                  />
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-800">
                  <StringListEditor
                    label="Playlist Energy Genres"
                    items={draft.playlistGenres}
                    maxItems={6}
                    maxLen={48}
                    placeholder="Add music genre..."
                    onChange={(items) => setDraft({ ...draft, playlistGenres: items })}
                  />
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Soundtrack Blurb</label>
                    <textarea
                      rows={2}
                      maxLength={220}
                      value={draft.playlistBlurb}
                      onChange={(e) => setDraft({ ...draft, playlistBlurb: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800">
                  <IconTextListEditor
                    label="Smells Like (Signature Scents)"
                    items={draft.scents}
                    maxItems={5}
                    onChange={(items) => setDraft({ ...draft, scents: items })}
                  />
                </div>
              </div>
            )}

            {/* STEP 6: INVENTORY, SUMMARY & GROUP STATS */}
            {step === 6 && (
              <div className="space-y-5">
                <IconTextListEditor
                  label="Pocket Kit (Everyday Carry)"
                  items={draft.inventoryItems}
                  maxItems={6}
                  onChange={(items) => setDraft({ ...draft, inventoryItems: items })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Pocket Note Title</label>
                    <input
                      type="text"
                      maxLength={48}
                      value={draft.inventoryNoteTitle}
                      onChange={(e) => setDraft({ ...draft, inventoryNoteTitle: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Pocket Note Text</label>
                    <input
                      type="text"
                      maxLength={180}
                      value={draft.inventoryNoteBody}
                      onChange={(e) => setDraft({ ...draft, inventoryNoteBody: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-800 space-y-2.5">
                  <StringListEditor
                    label="The Short Version (Bio Paragraphs)"
                    items={draft.summaryParagraphs}
                    maxItems={3}
                    maxLen={420}
                    placeholder="Add bio paragraph..."
                    onChange={(items) => setDraft({ ...draft, summaryParagraphs: items })}
                  />
                </div>

                <div className="pt-3 border-t border-zinc-800 space-y-3">
                  <label className="text-xs font-semibold text-zinc-200 block">
                    Community &amp; Crew Stats
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Community / Scene</label>
                      <input
                        type="text"
                        maxLength={64}
                        value={draft.dossierStats.classification}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            dossierStats: { ...draft.dossierStats, classification: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Chaos Level</label>
                      <input
                        type="text"
                        maxLength={48}
                        value={draft.dossierStats.threatLevel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            dossierStats: { ...draft.dossierStats, threatLevel: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Crew Loyalty</label>
                      <input
                        type="text"
                        maxLength={64}
                        value={draft.dossierStats.friendshipLevel}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            dossierStats: { ...draft.dossierStats, friendshipLevel: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Signature Stat %</label>
                      <input
                        type="text"
                        maxLength={24}
                        value={draft.dossierStats.customStatValue}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            dossierStats: { ...draft.dossierStats, customStatValue: e.target.value },
                          })
                        }
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs font-mono-code text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Signature Stat Label</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={draft.dossierStats.customStatLabel}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          dossierStats: { ...draft.dossierStats, customStatLabel: e.target.value },
                        })
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Closing Footer Quote</label>
                    <input
                      type="text"
                      maxLength={240}
                      value={draft.footerQuote}
                      onChange={(e) => setDraft({ ...draft, footerQuote: e.target.value })}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 7: SAVE, PRIVATE EDIT CODE & SHARE */}
            {step === 7 && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <label className="flex items-start gap-3 p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.isListed}
                      onChange={(e) => setDraft({ ...draft, isListed: e.target.checked })}
                      className="mt-1 rounded"
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">
                        Include in Community Showcase
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Leave checked so friends browsing the gallery can discover your card, or
                        uncheck for a private link-only dossier.
                      </p>
                    </div>
                  </label>

                  <label
                    onClick={(e) => {
                      if (!plusStatus.active) {
                        e.preventDefault();
                        onOpenPlus();
                      }
                    }}
                    className="flex items-start gap-3 p-3 rounded-lg border border-zinc-800 bg-zinc-900/40 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={draft.hasPlusFrame}
                      onChange={(e) => setDraft({ ...draft, hasPlusFrame: e.target.checked })}
                      className="mt-1 rounded"
                    />
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-white flex items-center justify-between">
                        <span>Collector Metallic Foil Frame</span>
                        <span className="text-[11px] text-amber-300 font-medium">
                          {plusStatus.active ? 'Plus Active' : 'LarpTag Plus'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        Adds a shimmering gradient border around your saved poster.
                      </p>
                    </div>
                  </label>
                </div>

                {mode === 'create' && (
                  <>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-zinc-300">
                          Custom Vanity URL Slug
                        </label>
                        {!plusStatus.active && (
                          <button
                            type="button"
                            onClick={onOpenPlus}
                            className="text-[11px] text-amber-300 hover:underline"
                          >
                            Unlock with Plus
                          </button>
                        )}
                      </div>
                      <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
                        <span className="px-3 py-2 text-xs font-mono-code text-zinc-500 border-r border-zinc-800">
                          /card/
                        </span>
                        <input
                          type="text"
                          disabled={!plusStatus.active}
                          value={plusStatus.active ? customSlug : sanitizeSlug(draft.displayName) + '-auto'}
                          onChange={(e) => setCustomSlug(sanitizeSlug(e.target.value))}
                          placeholder="your-name"
                          className="flex-1 bg-transparent px-3 py-2 text-xs font-mono-code text-white disabled:text-zinc-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Private Edit Code</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setEditCode(generateEditCode())}
                          className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>New Code</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        maxLength={40}
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm font-mono-code text-amber-300 focus:outline-none focus:border-zinc-500"
                      />
                      <p className="text-[11px] text-zinc-400">
                        Keep this code safe! Anyone with this code can update this card later from
                        any device—no login needed.
                      </p>
                    </div>
                  </>
                )}

                {saveError && (
                  <div className="text-xs text-rose-300 bg-rose-950/40 border border-rose-800/50 rounded-lg p-3">
                    {saveError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSaveCloud}
                  disabled={saving}
                  className="w-full py-3 px-4 rounded-lg text-sm font-semibold bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {saving
                      ? 'Saving to Cloud...'
                      : mode === 'edit'
                        ? 'Save Updates to Cloud'
                        : 'Save & Generate Share Link'}
                  </span>
                </button>

                {savedCardId && (
                  <div className="border border-emerald-500/40 bg-emerald-950/20 rounded-xl p-4 space-y-3">
                    <div className="text-xs font-semibold text-emerald-300">
                      Saved in cloud and ready to share
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] text-zinc-400">Shareable Link</div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={shareUrl}
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs font-mono-code text-zinc-200"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy(shareUrl, 'url')}
                          className="px-3 py-1.5 text-xs font-medium bg-zinc-800 text-white rounded hover:bg-zinc-700 flex items-center gap-1"
                        >
                          {copiedKey === 'url' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[11px] text-zinc-400">Private Edit Code (Save this!)</div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={editCode}
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs font-mono-code text-amber-300"
                        />
                        <button
                          type="button"
                          onClick={() => handleCopy(editCode, 'code')}
                          className="px-3 py-1.5 text-xs font-medium bg-zinc-800 text-white rounded hover:bg-zinc-700 flex items-center gap-1"
                        >
                          {copiedKey === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>Copy</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSavedAndView(savedCardId)}
                        className="flex-1 py-2 px-3 text-xs font-semibold bg-white text-zinc-950 rounded-lg hover:bg-zinc-200 flex items-center justify-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Live Card</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadPng}
                        className="py-2 px-3 text-xs font-semibold bg-zinc-900 border border-zinc-700 text-white rounded-lg hover:bg-zinc-800 flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PNG</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Sticky Live Poster Preview */}
        <div
          className={`lg:col-span-7 lg:sticky lg:top-6 ${
            mobilePane === 'editor' ? 'hidden lg:block' : 'block'
          }`}
        >
          <LorePoster
            data={draft}
            posterRef={posterRef}
            showAttributionFooter={!plusStatus.active}
            highlightedSection={currentStepMeta.sectionKey}
          />
        </div>
      </div>
    </div>
  );
}

function StringListEditor({
  label,
  items,
  maxItems,
  maxLen,
  placeholder,
  onChange,
}: {
  label: string;
  items: string[];
  maxItems: number;
  maxLen: number;
  placeholder: string;
  onChange: (items: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-200">
          {label} ({items.length}/{maxItems})
        </label>
        {items.length < maxItems && (
          <button
            type="button"
            onClick={() => onChange([...items, ''])}
            className="text-xs text-zinc-300 hover:text-white flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={maxLen}
              value={item}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="p-1.5 text-zinc-500 hover:text-rose-400"
              aria-label="Remove item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconTextListEditor({
  label,
  items,
  maxItems,
  onChange,
}: {
  label: string;
  items: { iconId: string; text: string }[];
  maxItems: number;
  onChange: (items: { iconId: string; text: string }[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-200">
          {label} ({items.length}/{maxItems})
        </label>
        {items.length < maxItems && (
          <button
            type="button"
            onClick={() => onChange([...items, { iconId: 'sparkles', text: '' }])}
            className="text-xs text-zinc-300 hover:text-white flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        )}
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <select
              value={item.iconId}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...next[idx], iconId: e.target.value };
                onChange(next);
              }}
              className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white"
            >
              {ICON_LIBRARY.map((ic) => (
                <option key={ic.id} value={ic.id}>
                  {ic.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={140}
              value={item.text}
              onChange={(e) => {
                const next = [...items];
                next[idx] = { ...next[idx], text: e.target.value };
                onChange(next);
              }}
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="p-1.5 text-zinc-500 hover:text-rose-400"
              aria-label="Remove item"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
