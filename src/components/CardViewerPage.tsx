import { toPng } from 'html-to-image';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  KeyRound,
  Loader2,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getThemeById, SAMPLE_TEMPLATES } from '../data/themes';
import { getCardFromCloud, sanitizeSlug } from '../lib/firebase';
import type { PersonaCardData, PlusStatus } from '../types/card';
import { LorePoster } from './LorePoster';
import { EditUnlockModal } from './Modals';

interface CardViewerPageProps {
  cardId: string;
  plusStatus: PlusStatus;
  onBackHome: () => void;
  onStartEdit: (card: PersonaCardData, editCode: string) => void;
  onRemixTheme: (themeId: string, remixCard?: PersonaCardData) => void;
  onStartCreate: () => void;
  onToast: (message: string) => void;
}

export function CardViewerPage({
  cardId,
  plusStatus,
  onBackHome,
  onStartEdit,
  onRemixTheme,
  onStartCreate,
  onToast,
}: CardViewerPageProps) {
  const [card, setCard] = useState<PersonaCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [qrPassOpen, setQrPassOpen] = useState(false);

  const posterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const sampleMatch = SAMPLE_TEMPLATES.find((t) => t.data.cardId === cardId);
    if (sampleMatch) {
      setCard(sampleMatch.data);
      setLoading(false);
      return;
    }

    getCardFromCloud(cardId)
      .then((loaded) => {
        if (!active) return;
        setCard(loaded);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load this card.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cardId]);

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/card/${cardId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onToast('Share link copied');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast('Copy the URL from your browser bar');
    }
  };

  const handleDownloadPng = async () => {
    if (!posterRef.current || !card) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(posterRef.current, {
        pixelRatio: plusStatus.active ? 3 : 1.5,
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `${sanitizeSlug(card.displayName) || 'larptag'}.png`;
      link.href = dataUrl;
      link.click();
      onToast(plusStatus.active ? 'Downloaded 4K PNG poster' : 'Downloaded PNG poster');
    } catch {
      onToast('Could not export PNG from this browser.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 flex items-center justify-center gap-3 text-sm text-zinc-400">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Loading dossier...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="border border-rose-800/50 bg-rose-950/30 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Unable to open card</h2>
          <p className="text-sm text-rose-200">{error}</p>
          <button
            type="button"
            onClick={onBackHome}
            className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-lg"
          >
            Back Home
          </button>
        </div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-8 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-white">Card Not Found</h2>
          <p className="text-sm text-zinc-400">
            No saved dossier exists at <span className="font-mono-code text-zinc-200">/card/{cardId}</span>.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2 text-xs font-medium border border-zinc-800 text-zinc-200 rounded-lg hover:bg-zinc-900"
            >
              Return Home
            </button>
            <button
              type="button"
              onClick={onStartCreate}
              className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-lg hover:bg-zinc-200"
            >
              Create Your Own
            </button>
          </div>
        </div>
      </div>
    );
  }

  const theme = getThemeById(card.themeId, card.customPalette);
  const isSample = card.cardId.startsWith('sample-');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-xs text-zinc-400">
              {theme.name} &middot; /card/{card.cardId}
            </div>
            <h1 className="font-display text-xl font-bold text-white">{card.displayName}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Link Copied' : 'Copy Share Link'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exporting}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 disabled:opacity-50 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>{plusStatus.active ? 'Download 4K PNG' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            onClick={() => setQrPassOpen((v) => !v)}
            style={{
              borderColor: qrPassOpen ? theme.displayAccent : undefined,
              color: qrPassOpen ? theme.displayAccent : undefined,
            }}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>{qrPassOpen ? 'Hide IRL QR Pass' : 'IRL QR Pass'}</span>
          </button>

          <button
            type="button"
            onClick={() => onRemixTheme(card.themeId, card)}
            style={{
              background: `linear-gradient(135deg, ${theme.displayAccent}, ${theme.secondaryAccent})`,
              color: theme.accentContrastText,
            }}
            className="px-3.5 py-2 text-xs font-bold rounded-lg hover:brightness-110 transition-all flex items-center gap-1.5 whitespace-nowrap shadow"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Remix This Tag</span>
          </button>

          {!isSample && (
            <button
              type="button"
              onClick={() => setUnlockOpen(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Update Card</span>
            </button>
          )}
        </div>
      </div>

      {/* IRL QR Swap Pass Drawer */}
      {qrPassOpen && (
        <div
          style={{
            borderColor: theme.displayAccent,
            background: `linear-gradient(135deg, ${theme.canvasBg}, ${theme.surfaceBg})`,
          }}
          className="border rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl"
        >
          <div className="space-y-2 text-center sm:text-left">
            <div
              style={{ color: theme.displayAccent }}
              className="text-xs font-mono-code uppercase tracking-wider font-bold flex items-center justify-center sm:justify-start gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              <span>IRL Crew Swap Pass</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">{card.displayName}</h2>
            <p className="text-sm text-zinc-300 max-w-md">
              Flash this pass at a festival, meet, or show so anyone can scan straight to{' '}
              <span className="font-mono-code text-white">/card/{card.cardId}</span>.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
              {card.archetype && (
                <span
                  style={{
                    backgroundColor: `${theme.displayAccent}22`,
                    color: theme.displayAccent,
                    borderColor: `${theme.displayAccent}55`,
                  }}
                  className="px-2.5 py-1 rounded-md border text-xs font-semibold"
                >
                  {card.archetype}
                </span>
              )}
              {card.alignment && (
                <span className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-xs text-zinc-200">
                  {card.alignment}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 shrink-0">
            <div className="p-3 bg-white rounded-xl shadow-lg">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=4&data=${encodeURIComponent(`${window.location.origin}/card/${card.cardId}`)}`}
                alt={`QR code for ${card.displayName}`}
                className="w-40 h-40 object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setQrPassOpen(false)}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              <span>Close Pass</span>
            </button>
          </div>
        </div>
      )}

      {/* Poster Canvas */}
      <LorePoster
        data={card}
        posterRef={posterRef}
        showAttributionFooter={!plusStatus.active}
      />

      <EditUnlockModal
        isOpen={unlockOpen}
        cardId={card.cardId}
        displayName={card.displayName}
        onClose={() => setUnlockOpen(false)}
        onUnlocked={(code) => {
          setUnlockOpen(false);
          onStartEdit(card, code);
        }}
      />
    </div>
  );
}
