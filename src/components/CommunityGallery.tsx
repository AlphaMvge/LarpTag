import { ArrowUpRight, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CARD_THEMES, getThemeById } from '../data/themes';
import { listCommunityCards } from '../lib/firebase';
import { ensureGoogleFontLoaded, getFontCssValue } from '../lib/fontLoader';
import type { PersonaCardData } from '../types/card';

interface CommunityGalleryProps {
  onOpenCard: (cardId: string) => void;
  onStartCreate: (themeId?: string) => void;
}

export function CommunityGallery({ onOpenCard, onStartCreate }: CommunityGalleryProps) {
  const [cards, setCards] = useState<PersonaCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>('all');

  useEffect(() => {
    setLoading(true);
    setError(null);
    listCommunityCards(30)
      .then((items) => {
        setCards(items);
        items.forEach((item) => {
          ensureGoogleFontLoaded(item.headerFont || 'Archivo');
          ensureGoogleFontLoaded(item.bodyFont || 'Plus Jakarta Sans');
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load community cards right now.');
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    selectedTheme === 'all' ? cards : cards.filter((c) => c.themeId === selectedTheme);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-white tracking-tight">
            Community Showcase
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl">
            Browse public intro dossiers shared by creators and friend groups, or open any card to
            remix its theme.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartCreate(selectedTheme === 'all' ? undefined : selectedTheme)}
          className="px-4 py-2.5 text-sm font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 transition-colors whitespace-nowrap self-start md:self-auto"
        >
          Create Your Own Card
        </button>
      </div>

      {/* Theme filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setSelectedTheme('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            selectedTheme === 'all'
              ? 'bg-white text-zinc-950'
              : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
          }`}
        >
          All Themes
        </button>
        {CARD_THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => setSelectedTheme(theme.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
              selectedTheme === theme.id
                ? 'bg-white text-zinc-950'
                : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
            }`}
          >
            <span
              style={{ backgroundColor: theme.displayAccent }}
              className="w-2.5 h-2.5 rounded-sm shrink-0"
            />
            <span>{theme.name}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 flex items-center justify-center gap-3 text-sm text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Loading community dossiers...</span>
        </div>
      ) : error ? (
        <div className="border border-rose-800/50 bg-rose-950/30 rounded-xl p-6 text-sm text-rose-200">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-medium text-zinc-200">
            No public dossiers listed for this filter yet.
          </p>
          <p className="text-sm text-zinc-400">
            Be the first to publish a card with the{' '}
            <strong className="text-zinc-200">Community Showcase</strong> toggle enabled on Step 7.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartCreate(selectedTheme === 'all' ? undefined : selectedTheme)}
              className="px-4 py-2 text-xs font-semibold bg-white text-zinc-950 rounded-lg hover:bg-zinc-200"
            >
              Build the First One
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((card) => {
            const theme = getThemeById(card.themeId, card.customPalette);
            return (
              <button
                key={card.cardId}
                type="button"
                onClick={() => onOpenCard(card.cardId)}
                style={{
                  backgroundColor: theme.canvasBg,
                  borderColor: theme.borderColor,
                  color: theme.textPrimary,
                  fontFamily: getFontCssValue(card.bodyFont || 'Plus Jakarta Sans'),
                }}
                className="text-left border rounded-xl overflow-hidden hover:scale-[1.01] transition-transform flex flex-col justify-between group"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      style={{ borderColor: theme.borderColor, backgroundColor: theme.surfaceBg }}
                      className="w-16 h-20 rounded-lg border overflow-hidden shrink-0"
                    >
                      {card.portraitDataUrl ? (
                        <img
                          src={card.portraitDataUrl}
                          alt={card.displayName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          style={{
                            color: theme.displayAccent,
                            fontFamily: getFontCssValue(card.headerFont || 'Archivo'),
                          }}
                          className="font-display text-xl font-extrabold tracking-tight truncate"
                        >
                          {card.displayName}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 opacity-50 group-hover:opacity-100 shrink-0 mt-1" />
                      </div>
                      <div
                        style={{ color: theme.secondaryAccent }}
                        className="text-xs font-semibold uppercase tracking-wider truncate"
                      >
                        {card.epithet}
                      </div>
                      <div style={{ color: theme.textMuted }} className="text-xs truncate">
                        {card.archetype} &middot; {card.alignment}
                      </div>
                    </div>
                  </div>

                  <p
                    style={{ color: theme.textPrimary }}
                    className="text-xs italic line-clamp-2 leading-relaxed"
                  >
                    {card.reputationQuote || card.quote}
                  </p>
                </div>

                <div
                  style={{ borderColor: theme.borderColor, backgroundColor: theme.surfaceBg }}
                  className="px-5 py-3 border-t flex items-center justify-between gap-3 text-xs"
                >
                  <span style={{ color: theme.textMuted }} className="truncate">
                    {theme.name} &middot; {card.handleValue}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {theme.swatches.map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        style={{ backgroundColor: hex }}
                        className="w-3 h-3 rounded-sm"
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
