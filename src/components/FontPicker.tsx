import { Check, Search, Type as TypeIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BODY_FONTS, HEADER_FONTS, type BodyFontCategory } from '../data/fonts';
import { ensureGoogleFontLoaded, getFontCssValue } from '../lib/fontLoader';

interface FontPickerProps {
  headerFont: string;
  bodyFont: string;
  onChangeHeaderFont: (family: string) => void;
  onChangeBodyFont: (family: string) => void;
}

const BODY_CATEGORIES: { id: BodyFontCategory; label: string }[] = [
  { id: 'all', label: 'All (104)' },
  { id: 'programming', label: 'Coding & Mono (41)' },
  { id: 'legible', label: 'Easy-Read UI (43)' },
  { id: 'technical', label: 'Tech & HUD (20)' },
];

export function FontPicker({
  headerFont,
  bodyFont,
  onChangeHeaderFont,
  onChangeBodyFont,
}: FontPickerProps) {
  const [bodyCategory, setBodyCategory] = useState<BodyFontCategory>('all');
  const [query, setQuery] = useState('');

  const filteredBodyFonts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BODY_FONTS.filter((f) => {
      if (bodyCategory !== 'all' && f.category !== bodyCategory) return false;
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.note.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [bodyCategory, query]);

  return (
    <div className="space-y-4 pt-3 border-t border-zinc-800">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
          <TypeIcon className="w-3.5 h-3.5 text-zinc-400" />
          <span>Poster Typography</span>
        </span>
        <span className="text-[11px] text-zinc-400">
          {headerFont} + {bodyFont}
        </span>
      </div>

      {/* Decorative Header Fonts */}
      <div className="space-y-2">
        <label className="text-[11px] font-medium text-zinc-400 block">
          Decorative Header Font ({HEADER_FONTS.length} styles)
        </label>
        <div className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
          {HEADER_FONTS.map((font) => {
            const active = headerFont === font.family;
            return (
              <button
                key={font.family}
                type="button"
                onMouseEnter={() => ensureGoogleFontLoaded(font.family)}
                onClick={() => {
                  ensureGoogleFontLoaded(font.family);
                  onChangeHeaderFont(font.family);
                }}
                className={`p-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-white bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    style={{ fontFamily: getFontCssValue(font.family) }}
                    className="text-sm font-bold text-white truncate"
                  >
                    {font.label}
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                </div>
                <div className="text-[10px] text-zinc-400 truncate mt-0.5">{font.note}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Programming & High-Readability Small-Text Fonts */}
      <div className="space-y-2.5 pt-2 border-t border-zinc-900">
        <label className="text-[11px] font-medium text-zinc-400 block">
          Body &amp; Small-Text Font (104 Programming &amp; Easy-Read Fonts)
        </label>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search JetBrains Mono, Atkinson, Fira Code, Lexend..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {BODY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setBodyCategory(cat.id)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                bodyCategory === cat.id
                  ? 'bg-white text-zinc-950'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          {filteredBodyFonts.length === 0 ? (
            <div className="text-xs text-zinc-500 py-4 text-center">
              No fonts match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredBodyFonts.map((font) => {
              const active = bodyFont === font.family;
              return (
                <button
                  key={font.family}
                  type="button"
                  onMouseEnter={() => ensureGoogleFontLoaded(font.family)}
                  onClick={() => {
                    ensureGoogleFontLoaded(font.family);
                    onChangeBodyFont(font.family);
                  }}
                  className={`w-full px-3 py-2 rounded-lg border text-left transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'border-white bg-zinc-900'
                      : 'border-zinc-800/80 bg-zinc-950 hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      style={{
                        fontFamily: getFontCssValue(
                          font.family,
                          font.category === 'programming' ? 'mono' : 'sans',
                        ),
                      }}
                      className="text-xs font-medium text-white truncate"
                    >
                      {font.label}
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate">{font.note}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-zinc-500 capitalize">{font.category}</span>
                    {active && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
