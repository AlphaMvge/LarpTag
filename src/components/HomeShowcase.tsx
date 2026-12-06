import {
  ArrowRight,
  Check,
  Crown,
  Layers,
  Shapes,
  Type as TypeIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BODY_FONTS, HEADER_FONTS } from '../data/fonts';
import {
  CARD_THEMES,
  SAMPLE_TEMPLATES,
  getThemeById,
} from '../data/themes';
import { ensureGoogleFontLoaded, getFontCssValue } from '../lib/fontLoader';
import type { PersonaCardData, PlusStatus } from '../types/card';
import { LorePoster } from './LorePoster';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeShowcaseProps {
  plusStatus: PlusStatus;
  selectedThemeId: string;
  onSelectThemeId: (themeId: string) => void;
  onOpenCreator: (themeId?: string) => void;
  onOpenExplore: () => void;
  onOpenPlus: () => void;
}

interface ResilientPhotoProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

function ResilientPhoto({ src, alt, fallbackLabel, className = '' }: ResilientPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Layers className="w-7 h-7 text-zinc-500 mb-2" />
        <span className="text-xs font-medium text-zinc-400">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

const USE_CASES = [
  {
    id: 'street-creators',
    index: '01',
    title: 'Writers, Video Editors & Gamers',
    audience: 'Graffiti Crews, Cutrooms & Discord Lobbies',
    description:
      'Build a 2D rooftop or edit-suite character, list your real skills, blackbook habits, and pocket kit, and pin a clean one-page resume your online crew can actually read.',
    image: '/src/assets/images/usecase_street_creators_1796566718129.jpg',
    imageAlt: 'Video editing monitor, mechanical gaming keyboard, and spray paint cans on a concrete studio shelf',
    themeId: 'abyssal-cobalt',
    cta: 'Build a Creator Tag',
    spanClass: 'lg:col-span-7',
  },
  {
    id: 'festival-drift',
    index: '02',
    title: 'Flow Artists, Drifters & Festival Crews',
    audience: 'Fire & LED Flow, Touge Runs & Burn Fields',
    description:
      'Drop your camp mascot, wristband count, 3 AM playlist rotation, and what you keep in the trunk—all styled into a shareable card with zero fantasy fluff.',
    image: '/src/assets/images/usecase_festival_drift_1796566719139.jpg',
    imageAlt: 'Festival wristbands, LED flow poi handles, sunglasses, and drift car key on a hood at sunset',
    themeId: 'volt-nightshade',
    cta: 'Build a Crew Card',
    spanClass: 'lg:col-span-5',
  },
  {
    id: 'nightlife-events',
    index: '03',
    title: 'Nightlife Hosts, Performers & Meetups',
    audience: 'Afterhours, Backstage & Real-World Friends',
    description:
      'Step into the HeroForge-style 2D stage builder or upload a real photo, pair crisp coding or display typography, and carry one live link for everyone you meet.',
    image: '/src/assets/images/usecase_event_badge_1796275396705.jpg',
    imageAlt: 'Matte black backstage and meetup pass cards with geometric foil crests on brushed aluminum',
    themeId: 'crimson-dossier',
    cta: 'Design a Stage Tag',
    spanClass: 'lg:col-span-5',
  },
];

export function HomeShowcase({
  plusStatus,
  selectedThemeId,
  onSelectThemeId,
  onOpenCreator,
  onOpenExplore,
  onOpenPlus,
}: HomeShowcaseProps) {
  const [previewTemplateIdx, setPreviewTemplateIdx] = useState(0);
  const [specimenHeaderIdx, setSpecimenHeaderIdx] = useState(1); // Cinzel
  const [specimenBodyIdx, setSpecimenBodyIdx] = useState(1); // JetBrains Mono

  const activeTheme = getThemeById(selectedThemeId);
  const previewBase = SAMPLE_TEMPLATES[previewTemplateIdx] ?? SAMPLE_TEMPLATES[0];
  const specimenHeader = HEADER_FONTS[specimenHeaderIdx] ?? HEADER_FONTS[0];
  const specimenBody = BODY_FONTS[specimenBodyIdx] ?? BODY_FONTS[0];

  useEffect(() => {
    ensureGoogleFontLoaded(specimenHeader.family);
    ensureGoogleFontLoaded(specimenBody.family);
  }, [specimenHeader.family, specimenBody.family]);

  const livePreviewCard: PersonaCardData = {
    ...previewBase.data,
    themeId: selectedThemeId,
    headerFont: specimenHeader.family,
    bodyFont: specimenBody.family,
  };

  return (
    <div className="space-y-24 pb-24">
      {/* SECTION 1: HERO SHOWCASE */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 lg:pt-14 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Editorial Proposition */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="text-xs font-medium text-zinc-400">
                Unprofessional Online Resumes &middot; 2D Stage Builder &middot; One-Page Share Cards
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.06] text-balance">
                A digital resume and 2D stage for your real-world crew.
              </h1>

              <p className="text-base text-zinc-400 leading-relaxed max-w-xl">
                Skip stiff corporate bios and fake magic spells. Build a 2D character scene in a
                HeroForge-style stage picker, document what you actually love—from graffiti, video
                edits, and gaming to flow arts, drifting, smoke breaks, and late-night shifts—and
                share it on one living page.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenCreator(selectedThemeId)}
                  className="px-5 py-3 text-sm font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Open Creator Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onOpenExplore}
                  className="px-4 py-3 text-sm font-medium rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Browse Community
                </button>

                <PWAInstallButton />
              </div>
            </div>

            {/* Orientation Callout */}
            <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-zinc-200">
                  Zero Fantasy Fluff. 100% Real Community.
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  See how crews use LarpTag below, or jump into the 2D Stage &amp; Resume Studio.
                </p>
              </div>
              <a
                href="#use-cases"
                className="text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0"
              >
                See scenes &darr;
              </a>
            </div>
          </div>

          {/* Right Dominant Editorial Visual Anchor */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 min-h-[340px] lg:min-h-[460px] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
              <ResilientPhoto
                src="/src/assets/images/hero_subculture_tags_1796566717989.jpg"
                alt="Printed creator profile cards, paint markers, 35mm Leica camera, studio headphones, brass lighter, and tablet displaying a 2D character tag"
                fallbackLabel="LarpTag Subculture Dossier Studio"
                className="lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 sm:p-6">
                <div className="text-xs font-medium text-zinc-300">
                  2D Character World &middot; Real Trademarks &middot; Pocket Kit &middot; 120+ Fonts
                </div>
                <div className="text-sm sm:text-base font-semibold text-white mt-1">
                  Customize your 2D backdrop, stance, headwear, fit, and held gear—saved right onto one shareable card.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Capability Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-zinc-800/90 py-6">
          <div className="space-y-1">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">01 / 2D Stage</div>
            <div className="text-sm font-semibold text-white">HeroForge-Style 2D Builder</div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Mix rooftops, canyon switchbacks, edit suites, outfits, masks, spray cans, LED poi, or real photos.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">02 / Real Resume</div>
            <div className="text-sm font-semibold text-white">Built for Your Actual Life</div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Highlight genuine skills, 2 AM routines, playlists, pocket carry, and street rep—no fake spells.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">03 / Typography</div>
            <div className="text-sm font-semibold text-white">120+ Coding &amp; Display Fonts</div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pair 16 expressive display headers with over 100 ultra-legible programming and mono body fonts.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">04 / One Page</div>
            <div className="text-sm font-semibold text-white">Instant Link + Offline App</div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Save directly to the cloud with a private edit code, export a PNG poster, or install offline.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW LARPTAG IS USED (ASYMMETRIC BENTO GRID) */}
      <section id="use-cases" className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
              Made for the people who keep online and late-night communities alive.
            </h2>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Whether your crew hangs out in Discord voice, paint yards, festival fields, club
              booths, or canyon turnouts—pick a starting scene to open the Creator Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCreator(selectedThemeId)}
            className="text-xs font-semibold text-white hover:text-zinc-300 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <span>Open Creator Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {USE_CASES.map((item) => (
            <div
              key={item.id}
              className={`${item.spanClass} border border-zinc-800 bg-zinc-950 rounded-xl overflow-hidden flex flex-col justify-between`}
            >
              <div className="h-56 sm:h-64 overflow-hidden border-b border-zinc-800 bg-zinc-900">
                <ResilientPhoto
                  src={item.image}
                  alt={item.imageAlt}
                  fallbackLabel={item.title}
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <div className="text-xs text-zinc-400">
                    <span className="font-mono-code text-zinc-300 tabular-nums">{item.index}.</span>{' '}
                    <span>{item.audience}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="pt-2 border-t border-zinc-900 flex items-center justify-between">
                  <span className="text-xs text-zinc-500">
                    Paired palette: {getThemeById(item.themeId).name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCreator(item.themeId)}
                    className="text-xs font-semibold text-white hover:text-amber-300 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* 04: Interactive Typography & 2D Stage Control Specimen */}
          <div className="lg:col-span-7 border border-zinc-800 bg-zinc-950 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <div className="text-xs text-zinc-400">
                <span className="font-mono-code text-zinc-300 tabular-nums">04.</span>{' '}
                <span>120+ Fonts &middot; 2D Character Stage &middot; Geometry Option</span>
              </div>
              <h3 className="font-display text-xl font-bold text-white tracking-tight">
                Dial In Your Look Before Posting
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                Pair bold poster headers with sharp coding or terminal fonts for small text, test
                color palettes below, and swap between 2D character scenes, real photos, or minimal
                sacred geometry emblems.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-zinc-800/80 py-5">
              <div className="space-y-2">
                <div className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <TypeIcon className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Test Header Font</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 2, 14, 15].map((idx) => {
                    const font = HEADER_FONTS[idx];
                    if (!font) return null;
                    const active = specimenHeaderIdx === idx;
                    return (
                      <button
                        key={font.family}
                        type="button"
                        onClick={() => setSpecimenHeaderIdx(idx)}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                        }`}
                      >
                        {font.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <Shapes className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Test Body Readability Font</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 1, 2, 5, 6].map((idx) => {
                    const font = BODY_FONTS[idx];
                    if (!font) return null;
                    const active = specimenBodyIdx === idx;
                    return (
                      <button
                        key={font.family}
                        type="button"
                        onClick={() => setSpecimenBodyIdx(idx)}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-zinc-950 border-white'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                        }`}
                      >
                        {font.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Instant Live Type Specimen Preview */}
            <div
              className="rounded-lg border p-4 space-y-1.5 transition-colors"
              style={{
                backgroundColor: activeTheme.surfaceBg,
                borderColor: activeTheme.borderColor,
                color: activeTheme.textPrimary,
              }}
            >
              <div
                className="text-xl font-bold tracking-tight"
                style={{
                  fontFamily: getFontCssValue(specimenHeader.family),
                  color: activeTheme.displayAccent,
                }}
              >
                DANTE &middot; CUTROOM EDITOR &amp; WALL WRITER
              </div>
              <p
                className="text-xs leading-relaxed"
                style={{
                  fontFamily: getFontCssValue(
                    specimenBody.family,
                    specimenBody.category === 'programming' ? 'mono' : 'sans',
                  ),
                  color: activeTheme.textMuted,
                }}
              >
                Cuts drift reels straight to snare hits at 3 AM, keeps NY fat caps in a backpack,
                and renders clean with zero missed deadlines.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-zinc-400">
                Active preview pairing:{' '}
                <span className="text-zinc-200 font-medium">{specimenHeader.label}</span> +{' '}
                <span className="text-zinc-200 font-medium">{specimenBody.label}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenCreator(selectedThemeId)}
                className="px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Open 2D Stage &amp; Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE LIVE SANDBOX & 10 THEMES */}
      <section id="themes" className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Interactive Resume Card Preview &amp; 10 Color Editions
            </h2>
            <p className="text-sm text-zinc-400">
              Switch sample community profiles and color palettes below before opening the Creator
              Studio.
            </p>
          </div>
          <span className="text-xs text-zinc-400">Active palette: {activeTheme.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Controls */}
          <div className="lg:col-span-5 space-y-5">
            <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-200">Sample Community Tag</span>
                <span className="text-xs text-zinc-400">{previewBase.label}</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-1 bg-zinc-900 rounded-lg border border-zinc-800">
                {SAMPLE_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setPreviewTemplateIdx(idx);
                      onSelectThemeId(tpl.data.themeId);
                    }}
                    className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors truncate ${
                      previewTemplateIdx === idx
                        ? 'bg-white text-zinc-950'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-200">Switch Color Palette</span>
                  <span className="text-zinc-400">
                    {activeTheme.isLight ? 'Light Paper' : 'Dark Canvas'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CARD_THEMES.map((t) => {
                    const active = t.id === selectedThemeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelectThemeId(t.id)}
                        className={`p-2 rounded-lg border text-left transition-colors ${
                          active
                            ? 'border-white bg-zinc-900'
                            : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                        }`}
                      >
                        <div className="grid grid-cols-5 h-3.5 rounded-sm overflow-hidden mb-1.5">
                          {t.swatches.map((hex, idx) => (
                            <span key={idx} style={{ backgroundColor: hex }} />
                          ))}
                        </div>
                        <div className="text-xs font-medium text-zinc-200 truncate">{t.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenCreator(selectedThemeId)}
                className="w-full py-3 px-4 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Create With {activeTheme.name}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Compact Live Poster Preview */}
          <div className="lg:col-span-7">
            <LorePoster
              data={livePreviewCard}
              showAttributionFooter={!plusStatus.active}
              compact
            />
          </div>
        </div>
      </section>

      {/* SECTION 4: WORKFLOW STEPS & LARPTAG PLUS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-zinc-800 pt-10">
          <div className="space-y-2">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">Step 01</div>
            <h3 className="font-display text-lg font-bold text-white">
              Build your 2D character &amp; stage
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Use the HeroForge-style 2D stage picker to select a world backdrop, hair/hat, fit,
              and held gear—or upload a real photo or minimal geometric crest.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">Step 02</div>
            <h3 className="font-display text-lg font-bold text-white">
              Add real skills, tastes &amp; pocket kit
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Fill out guided sections—your craft, crew energy, 2 AM routines, playlists, scents,
              and everyday carry—or generate a grounded draft with AI.
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-mono-code text-zinc-400 tabular-nums">Step 03</div>
            <h3 className="font-display text-lg font-bold text-white">
              Keep everything on one shareable page
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Publish to one clean URL you can edit anytime with a private passphrase, export a
              crisp PNG poster, or install LarpTag offline on your phone or laptop.
            </p>
          </div>
        </div>

        {/* LarpTag Plus Collector Spotlight */}
        <div className="border border-amber-500/35 bg-zinc-950 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold">
              <Crown className="w-4 h-4" />
              <span>LarpTag Plus Collector Edition</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              Print-grade 4K posters, metallic foil frames, and full color control.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
              LarpTag is free to create, share, and update forever. Grab LarpTag Plus for
              watermark-free 4K exports, analog Poster Art Lab grades, custom 5-color swatch
              overrides, vanity <span className="font-mono-code text-zinc-200">/card/yourname</span>{' '}
              links, and unlimited AI remixes.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-zinc-200 pt-1">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>4K (3x) watermark-free PNG exports</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Metallic collector foil border finish</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Custom 5-color palette overrides</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Vanity slug &amp; unlimited AI remixes</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <div className="border border-amber-400/50 bg-amber-950/15 rounded-lg p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-amber-300">
                  Supporter Pass &middot; Pay Once
                </div>
                <div className="text-sm font-bold text-white mt-0.5">Lifetime LarpTag Plus</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono-code text-xl font-extrabold text-amber-300">$4.99</div>
                <div className="text-[11px] text-zinc-400">one-time</div>
              </div>
            </div>

            <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-zinc-400">
                  Creator Pass &middot; Flexible
                </div>
                <div className="text-sm font-bold text-white mt-0.5">Monthly Studio Pass</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono-code text-xl font-extrabold text-white">$2.99</div>
                <div className="text-[11px] text-zinc-400">per month</div>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-1 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onOpenPlus}
                className="flex-1 py-3 px-4 rounded-lg text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Crown className="w-4 h-4" />
                <span>{plusStatus.active ? 'Manage Plus Pass' : 'Explore LarpTag Plus'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCreator(selectedThemeId)}
                className="flex-1 py-3 px-4 rounded-lg text-sm font-semibold bg-white text-zinc-950 hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>Open Creator Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
