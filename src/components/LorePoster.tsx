import { useEffect, type CSSProperties } from 'react';
import { BODY_FONTS } from '../data/fonts';
import { getThemeById } from '../data/themes';
import { ensureGoogleFontLoaded, getFontCssValue } from '../lib/fontLoader';
import { getFilterCss } from '../lib/imageUtils';
import type { PersonaCardData } from '../types/card';
import { DossierIcon } from './IconLibrary';

interface LorePosterProps {
  data: PersonaCardData;
  posterRef?: React.RefObject<HTMLDivElement | null>;
  showAttributionFooter?: boolean;
  highlightedSection?: string | null;
  compact?: boolean;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'LT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function LorePoster({
  data,
  posterRef,
  showAttributionFooter = true,
  highlightedSection = null,
  compact = false,
}: LorePosterProps) {
  const theme = getThemeById(data.themeId, data.customPalette);
  const headerFont = data.headerFont || 'Archivo';
  const bodyFont = data.bodyFont || 'Plus Jakarta Sans';
  const isMonoBody = BODY_FONTS.find((f) => f.family === bodyFont)?.category === 'programming';

  useEffect(() => {
    ensureGoogleFontLoaded(headerFont);
    ensureGoogleFontLoaded(bodyFont);
  }, [headerFont, bodyFont]);

  const headerFontStyle: CSSProperties = {
    fontFamily: getFontCssValue(headerFont),
  };
  const bodyFontCss = getFontCssValue(bodyFont, isMonoBody ? 'mono' : 'sans');

  const sectionHighlightStyle = (key: string): CSSProperties =>
    highlightedSection === key
      ? {
          outline: `1px solid ${theme.displayAccent}`,
          backgroundColor: theme.isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.03)',
        }
      : {};

  const outerFrameStyle: CSSProperties = data.hasPlusFrame
    ? {
        backgroundImage: `linear-gradient(135deg, ${theme.displayAccent}, ${theme.secondaryAccent}, ${theme.borderColor}, ${theme.displayAccent})`,
        padding: '3px',
      }
    : {
        border: `1px solid ${theme.borderColor}`,
      };

  return (
    <div
      ref={posterRef}
      style={outerFrameStyle}
      className={`w-full rounded-xl overflow-hidden shadow-2xl transition-colors duration-200 ${
        data.hasPlusFrame ? 'plus-foil-frame' : ''
      }`}
    >
      <div
        style={{
          backgroundColor: theme.canvasBg,
          color: theme.textPrimary,
          fontFamily: bodyFontCss,
        }}
        className={`w-full rounded-[10px] overflow-hidden ${compact ? 'p-4' : 'p-5 sm:p-7'}`}
      >
        {/* TOP HERO GRID: Portrait + Identity Header + Symbols */}
        <div
          style={{ borderColor: theme.borderColor }}
          className="grid grid-cols-1 md:grid-cols-12 gap-5 pb-5 border-b"
        >
          {/* Left: Portrait Frame */}
          <div
            style={sectionHighlightStyle('portrait')}
            className="md:col-span-5 flex flex-col justify-between rounded-lg overflow-hidden relative min-h-[280px] sm:min-h-[340px]"
          >
            {data.portraitDataUrl ? (
              <div
                style={{ borderColor: theme.borderColor, backgroundColor: theme.surfaceBg }}
                className="relative w-full h-full min-h-[280px] sm:min-h-[340px] border rounded-lg overflow-hidden"
              >
                <img
                  src={data.portraitDataUrl}
                  alt={`${data.displayName} character portrait`}
                  referrerPolicy="no-referrer"
                  style={{ filter: getFilterCss(data.portraitFilter) }}
                  className="w-full h-full object-cover object-center"
                />
                <div
                  style={{
                    background: `linear-gradient(to top, ${theme.canvasBg} 6%, rgba(0,0,0,0.45) 45%, transparent 100%)`,
                  }}
                  className="absolute inset-0 pointer-events-none"
                />
                {data.quote && (
                  <div className="absolute bottom-0 inset-x-0 p-4">
                    <p
                      style={{ color: theme.displayAccent }}
                      className="text-xs sm:text-sm italic font-medium leading-snug tracking-wide drop-shadow"
                    >
                      {data.quote}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  borderColor: theme.borderColor,
                  backgroundColor: theme.surfaceBg,
                }}
                className="w-full h-full min-h-[280px] border rounded-lg flex flex-col items-center justify-center p-6 text-center gap-2"
              >
                <span
                  style={{ color: theme.displayAccent, ...headerFontStyle }}
                  className="font-display text-5xl font-extrabold tracking-tight"
                >
                  {getInitials(data.displayName)}
                </span>
                <p style={{ color: theme.textMuted }} className="text-xs uppercase tracking-[0.18em]">
                  {data.archetype || 'LarpTag Dossier'}
                </p>
              </div>
            )}
          </div>

          {/* Right: Name, Epithet, Metadata Grid & Symbols */}
          <div className="md:col-span-7 flex flex-col justify-between gap-4">
            {/* Name & Epithet */}
            <div style={sectionHighlightStyle('identity')} className="text-center md:text-left pt-1">
              <h1
                style={{ color: theme.displayAccent, ...headerFontStyle }}
                className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-none text-balance break-words"
              >
                {data.displayName || 'YOUR NAME'}
              </h1>
              <div className="flex items-center justify-center md:justify-start gap-3 mt-2.5">
                <span
                  style={{ backgroundColor: theme.borderColor }}
                  className="h-px flex-1 max-w-[60px]"
                />
                <span
                  style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                  className="font-display text-sm sm:text-base font-bold tracking-[0.18em] uppercase"
                >
                  {data.epithet || 'EPITHET'}
                </span>
                <span
                  style={{ backgroundColor: theme.borderColor }}
                  className="h-px flex-1 max-w-[60px]"
                />
              </div>
            </div>

            {/* Identity 2x2 Grid */}
            <div
              style={{
                borderColor: theme.borderColor,
                backgroundColor: theme.surfaceBg,
              }}
              className="grid grid-cols-1 sm:grid-cols-2 border rounded-lg overflow-hidden text-xs sm:text-sm"
            >
              <div
                style={{ borderColor: theme.borderColor }}
                className="p-3 border-b sm:border-r flex items-center justify-between gap-2"
              >
                <span style={{ color: theme.textMuted }} className="font-medium shrink-0">
                  {data.handleLabel || 'Handle'}
                </span>
                <span
                  style={{ color: theme.displayAccent }}
                  className="font-mono-code font-medium truncate"
                >
                  {data.handleValue || '@handle'}
                </span>
              </div>

              <div
                style={{ borderColor: theme.borderColor }}
                className="p-3 border-b flex items-center justify-between gap-2"
              >
                <span style={{ color: theme.textMuted }} className="font-medium shrink-0">
                  Scene / Craft
                </span>
                <span className="font-semibold truncate">{data.archetype || 'Creative'}</span>
              </div>

              <div
                style={{ borderColor: theme.borderColor }}
                className="p-3 border-b sm:border-b-0 sm:border-r flex items-center justify-between gap-2"
              >
                <span style={{ color: theme.textMuted }} className="font-medium shrink-0">
                  Crew Energy
                </span>
                <span className="font-semibold truncate">{data.alignment || 'Late-Night Regular'}</span>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <span style={{ color: theme.textMuted }} className="font-medium shrink-0">
                  Colors
                </span>
                <div className="flex items-center gap-1.5">
                  {theme.swatches.map((hex, idx) => (
                    <span
                      key={`${hex}-${idx}`}
                      title={hex}
                      style={{
                        backgroundColor: hex,
                        borderColor: theme.borderColor,
                      }}
                      className="w-4 h-4 rounded-sm border shrink-0"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Symbols Strip */}
            <div
              style={{
                borderColor: theme.borderColor,
                ...sectionHighlightStyle('symbols'),
              }}
              className="pt-1"
            >
              <div className="flex items-center gap-3 mb-3">
                <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
                <span
                  style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                  className="font-display text-xs font-bold tracking-[0.2em] uppercase"
                >
                  5 Passions
                </span>
                <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
              </div>

              <div className="grid grid-cols-5 gap-2">
                {data.symbols.slice(0, 5).map((sym, idx) => (
                  <div key={`${sym.iconId}-${idx}`} className="flex flex-col items-center text-center gap-1.5">
                    <div
                      style={{
                        borderColor: theme.borderColor,
                        backgroundColor: theme.surfaceBg,
                        color: theme.displayAccent,
                      }}
                      className="w-11 h-11 rounded-full border flex items-center justify-center"
                    >
                      <DossierIcon iconId={sym.iconId} className="w-5 h-5" />
                    </div>
                    <span
                      style={{ color: theme.textMuted }}
                      className="text-[11px] leading-tight font-medium line-clamp-2"
                    >
                      {sym.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE SECTION: Personality | Powers | Animal Form */}
        <div
          style={{ borderColor: theme.borderColor }}
          className="grid grid-cols-1 md:grid-cols-12 border-b"
        >
          {/* Personality */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('personality'),
            }}
            className="md:col-span-4 py-5 md:pr-5 border-b md:border-b-0 md:border-r space-y-3"
          >
            <div className="flex items-center gap-2">
              <span
                style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                className="font-display text-sm font-bold tracking-[0.14em] uppercase"
              >
                Personality
              </span>
              <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
            </div>

            <p style={{ color: theme.textPrimary }} className="text-xs sm:text-sm leading-relaxed">
              {data.personalityIntro}
            </p>

            <ul className="space-y-1.5 text-xs sm:text-[13px]">
              {data.personalityTraits.map((trait, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span style={{ color: theme.displayAccent }} className="mt-0.5 font-bold">
                    •
                  </span>
                  <span style={{ color: theme.textMuted }}>{trait}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trademarks & Skills */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('powers'),
            }}
            className="md:col-span-5 py-5 md:px-5 border-b md:border-b-0 md:border-r space-y-3"
          >
            <div className="flex items-center gap-2">
              <span style={{ backgroundColor: theme.borderColor }} className="h-px w-6" />
              <span
                style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                className="font-display text-sm font-bold tracking-[0.14em] uppercase"
              >
                Trademarks &amp; Skills
              </span>
              <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
            </div>

            <div className="space-y-3">
              {data.powers.map((power, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div
                    style={{
                      borderColor: theme.borderColor,
                      backgroundColor: theme.surfaceBg,
                      color: theme.displayAccent,
                    }}
                    className="w-8 h-8 rounded-md border flex items-center justify-center shrink-0 mt-0.5"
                  >
                    <DossierIcon iconId={power.iconId} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ color: theme.displayAccent, ...headerFontStyle }}
                      className="font-display text-xs sm:text-[13px] font-bold tracking-wide uppercase"
                    >
                      {power.title}
                    </div>
                    <p style={{ color: theme.textMuted }} className="text-xs leading-snug mt-0.5">
                      {power.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Crew Mascot / Vibe */}
          <div
            style={sectionHighlightStyle('animal')}
            className="md:col-span-3 py-5 md:pl-5 flex flex-col items-center text-center space-y-2.5"
          >
            <div className="w-full flex items-center gap-2">
              <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
              <span
                style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                className="font-display text-sm font-bold tracking-[0.14em] uppercase whitespace-nowrap"
              >
                Crew Vibe
              </span>
              <span style={{ backgroundColor: theme.borderColor }} className="h-px flex-1" />
            </div>

            <div
              style={{
                borderColor: theme.borderColor,
                backgroundColor: theme.surfaceBg,
              }}
              className="w-32 h-32 rounded-lg border overflow-hidden shrink-0"
            >
              {data.animalForm.imageDataUrl ? (
                <img
                  src={data.animalForm.imageDataUrl}
                  alt={data.animalForm.name}
                  referrerPolicy="no-referrer"
                  style={{ filter: getFilterCss(data.animalForm.filter) }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <DossierIcon iconId="feather" className="w-8 h-8 opacity-60" />
                </div>
              )}
            </div>

            <div
              style={{ color: theme.displayAccent, ...headerFontStyle }}
              className="font-display text-base font-extrabold tracking-wide uppercase"
            >
              {data.animalForm.name}
            </div>
            <div style={{ color: theme.textPrimary }} className="text-xs font-medium">
              {data.animalForm.vibeWords}
            </div>
            <p style={{ color: theme.textMuted }} className="text-xs leading-relaxed">
              {data.animalForm.description}
            </p>
          </div>
        </div>

        {/* LOWER-MIDDLE ROW: Strengths | Weaknesses | Reputation | 4 AM Activity */}
        <div
          style={{ borderColor: theme.borderColor }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 border-b"
        >
          {/* Strengths */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('strengths'),
            }}
            className="lg:col-span-3 py-5 lg:pr-4 border-b lg:border-b-0 sm:border-r space-y-2.5"
          >
            <h3
              style={{ color: theme.displayAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              Strengths
            </h3>
            <ul className="space-y-1.5 text-xs">
              {data.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span style={{ color: theme.displayAccent }} className="font-bold">
                    +
                  </span>
                  <span style={{ color: theme.textPrimary }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('weaknesses'),
            }}
            className="lg:col-span-3 py-5 lg:px-4 border-b lg:border-b-0 lg:border-r space-y-2.5"
          >
            <h3
              style={{ color: theme.secondaryAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              Quirks
            </h3>
            <ul className="space-y-1.5 text-xs">
              {data.weaknesses.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span style={{ color: theme.secondaryAccent }} className="font-bold">
                    ×
                  </span>
                  <span style={{ color: theme.textMuted }}>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reputation */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('reputation'),
            }}
            className="lg:col-span-3 py-5 lg:px-4 border-b sm:border-b-0 sm:border-r space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <h3
                style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                className="font-display text-sm font-bold tracking-[0.14em] uppercase"
              >
                Reputation
              </h3>
              <p
                style={{ color: theme.displayAccent, ...headerFontStyle }}
                className="font-display text-base sm:text-lg font-bold italic leading-snug"
              >
                {data.reputationQuote}
              </p>
            </div>
            <p style={{ color: theme.textMuted }} className="text-xs leading-relaxed">
              {data.reputationNote}
            </p>
          </div>

          {/* 4 AM Activity */}
          <div
            style={sectionHighlightStyle('latenight')}
            className="lg:col-span-3 py-5 lg:pl-4 space-y-3"
          >
            <h3
              style={{ color: theme.secondaryAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              {data.lateNightTitle || '4 AM Activity'}
            </h3>
            <div className="space-y-2.5">
              {data.lateNightItems.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs">
                  <span style={{ color: theme.displayAccent }} className="mt-0.5 shrink-0">
                    <DossierIcon iconId={item.iconId} className="w-4 h-4" />
                  </span>
                  <span style={{ color: theme.textPrimary }} className="leading-snug">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SENSORY ROW: Playlist Energy | Smells Like | Inventory */}
        <div
          style={{ borderColor: theme.borderColor }}
          className="grid grid-cols-1 md:grid-cols-12 border-b"
        >
          {/* Playlist Energy */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('playlist'),
            }}
            className="md:col-span-4 py-5 md:pr-5 border-b md:border-b-0 md:border-r space-y-3"
          >
            <h3
              style={{ color: theme.displayAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              On Rotation
            </h3>
            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {data.playlistGenres.map((genre, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span style={{ color: theme.secondaryAccent }}>♪</span>
                  <span style={{ color: theme.textPrimary }} className="font-medium">
                    {genre}
                  </span>
                </div>
              ))}
            </div>
            <p
              style={{ color: theme.textMuted, borderColor: theme.borderColor }}
              className="text-xs italic leading-relaxed pt-2 border-t"
            >
              {data.playlistBlurb}
            </p>
          </div>

          {/* Smells Like */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('scents'),
            }}
            className="md:col-span-4 py-5 md:px-5 border-b md:border-b-0 md:border-r space-y-3"
          >
            <h3
              style={{ color: theme.displayAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              Smells Like
            </h3>
            <div className="space-y-2.5 text-xs">
              {data.scents.map((scent, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span style={{ color: theme.secondaryAccent }} className="mt-0.5 shrink-0">
                    <DossierIcon iconId={scent.iconId} className="w-4 h-4" />
                  </span>
                  <span style={{ color: theme.textPrimary }}>{scent.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Inventory */}
          <div
            style={sectionHighlightStyle('inventory')}
            className="md:col-span-4 py-5 md:pl-5 space-y-3"
          >
            <h3
              style={{ color: theme.displayAccent, ...headerFontStyle }}
              className="font-display text-sm font-bold tracking-[0.14em] uppercase"
            >
              Pocket Kit
            </h3>
            <div className="space-y-2 text-xs">
              {data.inventoryItems.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span style={{ color: theme.secondaryAccent }} className="shrink-0">
                    <DossierIcon iconId={item.iconId} className="w-4 h-4" />
                  </span>
                  <span style={{ color: theme.textPrimary }}>{item.text}</span>
                </div>
              ))}
            </div>
            {(data.inventoryNoteTitle || data.inventoryNoteBody) && (
              <div
                style={{
                  borderColor: theme.borderColor,
                  backgroundColor: theme.surfaceBg,
                }}
                className="p-3 rounded-md border space-y-1 mt-2"
              >
                <div
                  style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                  className="font-display text-[11px] font-bold tracking-wider uppercase"
                >
                  {data.inventoryNoteTitle}
                </div>
                <p style={{ color: theme.textMuted }} className="text-xs italic leading-snug">
                  {data.inventoryNoteBody}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SUMMARY & GROUP STATS */}
        <div
          style={{ borderColor: theme.borderColor }}
          className="grid grid-cols-1 md:grid-cols-12 border-b"
        >
          {/* Character Summary */}
          <div
            style={{
              borderColor: theme.borderColor,
              ...sectionHighlightStyle('summary'),
            }}
            className="md:col-span-7 py-5 md:pr-5 border-b md:border-b-0 md:border-r flex items-start justify-between gap-4"
          >
            <div className="space-y-2.5">
              <h3
                style={{ color: theme.secondaryAccent, ...headerFontStyle }}
                className="font-display text-sm font-bold tracking-[0.14em] uppercase"
              >
                The Short Version
              </h3>
              {data.summaryParagraphs.map((para, idx) => (
                <p key={idx} style={{ color: theme.textPrimary }} className="text-xs leading-relaxed">
                  {para}
                </p>
              ))}
            </div>

            <div
              style={{
                borderColor: theme.borderColor,
                backgroundColor: theme.surfaceBg,
                color: theme.displayAccent,
                ...headerFontStyle,
              }}
              className="w-14 h-14 rounded-lg border flex items-center justify-center shrink-0 font-display text-xl font-extrabold tracking-tight"
            >
              {getInitials(data.displayName)}
            </div>
          </div>

          {/* Community & Crew Stats */}
          <div
            style={sectionHighlightStyle('stats')}
            className="md:col-span-5 py-5 md:pl-5 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: theme.textMuted }} className="uppercase tracking-wider">
                Community
              </span>
              <span style={{ color: theme.displayAccent }} className="font-semibold text-right">
                {data.dossierStats.classification}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: theme.textMuted }} className="uppercase tracking-wider">
                Chaos Level
              </span>
              <span style={{ color: theme.secondaryAccent }} className="font-semibold text-right">
                {data.dossierStats.threatLevel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: theme.textMuted }} className="uppercase tracking-wider">
                Crew Loyalty
              </span>
              <span style={{ color: theme.displayAccent }} className="font-semibold text-right">
                {data.dossierStats.friendshipLevel}
              </span>
            </div>
            <div
              style={{ borderColor: theme.borderColor }}
              className="pt-2 border-t flex items-baseline justify-between gap-3"
            >
              <span style={{ color: theme.textMuted }} className="leading-snug">
                {data.dossierStats.customStatLabel}
              </span>
              <span
                style={{ color: theme.displayAccent, ...headerFontStyle }}
                className="font-display font-mono-code text-xl font-extrabold shrink-0"
              >
                {data.dossierStats.customStatValue}
              </span>
            </div>
          </div>
        </div>

        {/* FOOTER QUOTE & OPTIONAL ATTRIBUTION */}
        <div className="pt-4 text-center space-y-2">
          <p style={{ color: theme.textMuted }} className="text-xs italic leading-relaxed max-w-2xl mx-auto">
            {data.footerQuote}
          </p>
          {showAttributionFooter && (
            <div
              style={{ color: theme.textMuted }}
              className="text-[11px] opacity-75 font-mono-code tracking-wide"
            >
              Made with LarpTag
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
