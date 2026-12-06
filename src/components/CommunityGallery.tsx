import { ArrowUpRight, Flame, Loader2, Search, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CARD_THEMES, SAMPLE_TEMPLATES, getThemeById } from '../data/themes';
import { listCommunityCards } from '../lib/firebase';
import { ensureGoogleFontLoaded, getFontCssValue } from '../lib/fontLoader';
import type { PersonaCardData } from '../types/card';

interface CommunityGalleryProps {
  onOpenCard: (cardId: string) => void;
  onRemixCard: (card: PersonaCardData) => void;
  onStartCreate: (themeId?: string) => void;
}

export function CommunityGallery({ onOpenCard, onRemixCard, onStartCreate }: CommunityGalleryProps) {
  const [cards, setCards] = useState<PersonaCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  const query = searchQuery.trim().toLowerCase();
  const activeFilterTheme = selectedTheme === 'all' ? CARD_THEMES[2] : getThemeById(selectedTheme);

  const filterCard = (c: PersonaCardData) => {
    if (selectedTheme !== 'all' && c.themeId !== selectedTheme) return false;
    if (!query) return true;
    return [c.displayName, c.epithet, c.archetype, c.alignment, c.handleValue, c.quote]
      .filter(Boolean)
      .some((val) => val.toLowerCase().includes(query));
  };

  const filtered = cards.filter(filterCard);
  const featuredTemplates = SAMPLE_TEMPLATES.map((t) => t.data).filter(filterCard);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div
            style={{
              color: activeFilterTheme.displayAccent,
              borderColor: `${activeFilterTheme.displayAccent}44`,
              backgroundColor: `${activeFilterTheme.displayAccent}14`,
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono-code uppercase tracking-wider font-bold"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Crew Pass Exchange &middot; Fork &amp; Trade</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Community Showcase
          </h1>
          <p className="text-sm text-zinc-300 max-w-xl">
            Collect, trade, and fork public LarpTags. Open any pass to scan its IRL QR code or
            clone its entire aesthetic into your own Creator Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search handle, crew, vibe..."
              className="pl-8 pr-3 py-2 text-xs rounded-xl bg-zinc-900/90 border border-white/10 text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30 w-52"
            />
          </div>

          <button
            type="button"
            onClick={() => onStartCreate(selectedTheme === 'all' ? undefined : selectedTheme)}
            style={{
              background: `linear-gradient(135deg, ${activeFilterTheme.displayAccent}, ${activeFilterTheme.secondaryAccent})`,
              color: activeFilterTheme.accentContrastText,
            }}
            className="px-4 py-2.5 text-xs font-bold rounded-xl hover:brightness-110 transition-all whitespace-nowrap shadow-lg"
          >
            Drop Your Own Pass
          </button>
        </div>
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
        <div className="space-y-10">
          {filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((card) => {
                const theme = getThemeById(card.themeId, card.customPalette);
                return (
                  <div
                    key={card.cardId}
                    style={{
                      backgroundColor: theme.canvasBg,
                      borderColor: `${theme.displayAccent}55`,
                      color: theme.textPrimary,
                      fontFamily: getFontCssValue(card.bodyFont || 'Plus Jakarta Sans'),
                      boxShadow: `0 12px 32px -16px ${theme.displayAccent}45`,
                    }}
                    className="text-left border rounded-2xl overflow-hidden hover:scale-[1.015] transition-all flex flex-col justify-between group"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenCard(card.cardId)}
                      className="p-5 space-y-4 text-left w-full flex-1"
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          style={{ borderColor: theme.displayAccent, backgroundColor: theme.surfaceBg }}
                          className="w-16 h-20 rounded-xl border overflow-hidden shrink-0"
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
                            <ArrowUpRight className="w-4 h-4 opacity-60 group-hover:opacity-100 shrink-0 mt-1" />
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

                      {card.powers?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {card.powers.slice(0, 3).map((p, idx) => (
                            <span
                              key={idx}
                              style={{
                                backgroundColor: `${theme.displayAccent}18`,
                                borderColor: `${theme.displayAccent}40`,
                                color: theme.textPrimary,
                              }}
                              className="px-2 py-0.5 rounded-md border text-[10px] font-medium truncate max-w-[140px]"
                            >
                              {p.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>

                    <div
                      style={{ borderColor: theme.borderColor, backgroundColor: theme.surfaceBg }}
                      className="px-4 py-3 border-t flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="flex items-center gap-0.5 shrink-0">
                          {theme.swatches.slice(0, 3).map((hex, i) => (
                            <span
                              key={`${hex}-${i}`}
                              style={{ backgroundColor: hex }}
                              className="w-2.5 h-2.5 rounded-sm"
                            />
                          ))}
                        </div>
                        <span style={{ color: theme.textMuted }} className="truncate text-[11px]">
                          {card.handleValue || theme.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemixCard(card)}
                        style={{
                          backgroundColor: theme.displayAccent,
                          color: theme.accentContrastText,
                        }}
                        className="px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 hover:brightness-110 transition-all shrink-0"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Fork Pass</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Featured Archetype Passes (Always Ready to Fork) */}
          {featuredTemplates.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Featured Crew Archetypes (Ready to Fork)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Start from a curated pass, swap the 2D character, and make it yours in seconds.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {featuredTemplates.map((card) => {
                  const theme = getThemeById(card.themeId, card.customPalette);
                  return (
                    <div
                      key={card.cardId}
                      style={{
                        backgroundColor: theme.canvasBg,
                        borderColor: `${theme.secondaryAccent}55`,
                        color: theme.textPrimary,
                      }}
                      className="border rounded-2xl p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div
                            style={{ color: theme.displayAccent }}
                            className="font-display text-lg font-extrabold truncate"
                          >
                            {card.displayName}
                          </div>
                          <div style={{ color: theme.textMuted }} className="text-xs truncate">
                            {card.archetype} &middot; {theme.name}
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {theme.swatches.slice(0, 3).map((hex, i) => (
                            <span
                              key={i}
                              style={{ backgroundColor: hex }}
                              className="w-2.5 h-2.5 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCard(card.cardId)}
                          className="flex-1 py-1.5 px-3 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                        >
                          Inspect
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemixCard(card)}
                          style={{
                            backgroundColor: theme.displayAccent,
                            color: theme.accentContrastText,
                          }}
                          className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold hover:brightness-110 transition-all flex items-center justify-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Fork Pass</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
