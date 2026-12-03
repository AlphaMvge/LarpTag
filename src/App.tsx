import { ArrowRight, Check, Copy, Crown, KeyRound, Palette, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CardViewerPage } from './components/CardViewerPage';
import { CommunityGallery } from './components/CommunityGallery';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuidedBuilder } from './components/GuidedBuilder';
import { LorePoster } from './components/LorePoster';
import { LoadByCodeModal } from './components/Modals';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PlusModal } from './components/PlusModal';
import {
  CARD_THEMES,
  createBlankCardDraft,
  getThemeById,
  SAMPLE_TEMPLATES,
} from './data/themes';
import { sanitizeSlug } from './lib/firebase';
import type { PersonaCardData, PlusStatus } from './types/card';

type RouteState =
  | { view: 'home' }
  | { view: 'create'; themeId?: string }
  | { view: 'explore' }
  | { view: 'card'; cardId: string }
  | { view: 'edit'; card: PersonaCardData; editCode: string };

const PLUS_STORAGE_KEY = 'larptag_plus_status_v1';
const LEGACY_PLUS_STORAGE_KEY = 'lorecard_plus_status_v1';

function loadSavedPlusStatus(): PlusStatus {
  try {
    const raw =
      window.localStorage.getItem(PLUS_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_PLUS_STORAGE_KEY);
    if (!raw) return { active: false, passCode: '', plan: null, expiresAt: null };
    const parsed = JSON.parse(raw) as PlusStatus;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      return { active: false, passCode: '', plan: null, expiresAt: null };
    }
    return parsed.active ? parsed : { active: false, passCode: '', plan: null, expiresAt: null };
  } catch {
    return { active: false, passCode: '', plan: null, expiresAt: null };
  }
}

function parseRouteFromLocation(): RouteState {
  const path = window.location.pathname;
  if (path === '/create') {
    const params = new URLSearchParams(window.location.search);
    return { view: 'create', themeId: params.get('theme') || undefined };
  }
  if (path === '/explore') {
    return { view: 'explore' };
  }
  if (path.startsWith('/card/')) {
    const id = sanitizeSlug(path.slice('/card/'.length));
    if (id) return { view: 'card', cardId: id };
  }
  return { view: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [plusStatus, setPlusStatus] = useState<PlusStatus>(() => loadSavedPlusStatus());
  const [plusModalOpen, setPlusModalOpen] = useState(false);
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [checkoutBannerPass, setCheckoutBannerPass] = useState<string | null>(null);

  // Home Hero Interactive State
  const [heroTemplateIdx, setHeroTemplateIdx] = useState(0);
  const [heroThemeId, setHeroThemeId] = useState(SAMPLE_TEMPLATES[0].data.themeId);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const navigate = (next: RouteState, urlPath: string) => {
    window.history.pushState({}, '', urlPath);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Re-verify existing stored Plus Pass on load & handle Stripe Checkout redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('checkout_session_id');
    const cancelled = params.get('checkout_cancelled');

    if (sessionId) {
      fetch('/api/billing/verify-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data: { valid?: boolean; passCode?: string; plan?: 'supporter_once' | 'creator_monthly'; expiresAt?: number | null; error?: string }) => {
          if (data.valid && data.passCode && data.plan) {
            const nextPlus: PlusStatus = {
              active: true,
              passCode: data.passCode,
              plan: data.plan,
              expiresAt: data.expiresAt ?? null,
            };
            setPlusStatus(nextPlus);
            window.localStorage.setItem(PLUS_STORAGE_KEY, JSON.stringify(nextPlus));
            setCheckoutBannerPass(data.passCode);
            showToast('LarpTag Plus activated');
          } else {
            showToast(data.error || 'Could not confirm checkout session.');
          }
        })
        .catch(() => {
          showToast('Unable to verify payment right now.');
        })
        .finally(() => {
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, '', cleanUrl);
        });
      return;
    }

    if (cancelled) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    if (plusStatus.active && plusStatus.passCode) {
      fetch('/api/billing/verify-pass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passCode: plusStatus.passCode }),
      })
        .then((res) => {
          const isJson = res.headers.get('content-type')?.includes('application/json');
          if (isJson && (res.status === 401 || res.status === 403)) {
            setPlusStatus({ active: false, passCode: '', plan: null, expiresAt: null });
            window.localStorage.removeItem(PLUS_STORAGE_KEY);
            window.localStorage.removeItem(LEGACY_PLUS_STORAGE_KEY);
          }
        })
        .catch(() => {
          // Keep optimistic offline state if server unreachable
        });
    }
  }, []);

  const activatePass = (status: PlusStatus) => {
    setPlusStatus(status);
    window.localStorage.setItem(PLUS_STORAGE_KEY, JSON.stringify(status));
    showToast('LarpTag Plus activated');
  };

  const deactivatePass = () => {
    setPlusStatus({ active: false, passCode: '', plan: null, expiresAt: null });
    window.localStorage.removeItem(PLUS_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_PLUS_STORAGE_KEY);
    showToast('Removed Plus Pass from this device');
  };

  const activeHeroTemplate = SAMPLE_TEMPLATES[heroTemplateIdx] ?? SAMPLE_TEMPLATES[0];
  const heroPosterData: PersonaCardData = {
    ...activeHeroTemplate.data,
    themeId: heroThemeId,
  };
  const activeHeroTheme = getThemeById(heroThemeId);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#0b0d10] text-zinc-100 flex flex-col">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="border-b border-zinc-800/90 bg-[#0b0d10]/95 backdrop-blur sticky top-0 z-40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-element Brand Wordmark */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate({ view: 'home' }, '/');
              }}
              className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
            >
              LarpTag
            </a>

            {/* Zone 2: 4 Clean Single-Line Nav Links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
              <a
                href="/#themes"
                onClick={(e) => {
                  e.preventDefault();
                  if (route.view !== 'home') {
                    navigate({ view: 'home' }, '/');
                    setTimeout(() => {
                      document.getElementById('themes')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  } else {
                    document.getElementById('themes')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Themes
              </a>
              <a
                href="/explore"
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ view: 'explore' }, '/explore');
                }}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Community
              </a>
              <button
                type="button"
                onClick={() => setLoadModalOpen(true)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Open Card
              </button>
              <button
                type="button"
                onClick={() => setPlusModalOpen(true)}
                className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
              >
                {plusStatus.active ? 'Plus Active' : 'Plus'}
              </button>
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => navigate({ view: 'create', themeId: heroThemeId }, '/create')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                Build Card
              </button>
            </div>
          </div>
        </header>

        {/* Checkout Success Banner */}
        {checkoutBannerPass && (
          <div className="bg-amber-500/15 border-b border-amber-500/40 px-4 py-3">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="text-amber-200">
                <strong>LarpTag Plus unlocked!</strong> Save your portable Pass Code to restore your
                upgrades anywhere:{' '}
                <span className="font-mono-code text-white ml-1">{checkoutBannerPass}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(checkoutBannerPass);
                    showToast('Pass Code copied');
                  }}
                  className="px-3 py-1 rounded bg-amber-400 text-zinc-950 font-semibold flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy Pass</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCheckoutBannerPass(null)}
                  className="text-zinc-400 hover:text-white px-2 py-1"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MAIN ROUTE VIEWS */}
        <main className="flex-1">
          {route.view === 'home' && (
            <div className="space-y-20 pb-20">
              {/* HERO SPLIT */}
              <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 lg:pt-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
                  {/* Left Editorial Intro + Live Theme Switcher */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-8">
                    <div className="space-y-5">
                      <div className="text-xs font-medium text-zinc-400">
                        Collectible Intro Tags &middot; 10 Custom Palettes &middot; Online &amp; Offline Studio
                      </div>
                      <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.06] text-balance">
                        Turn your personality into a collectible intro poster.
                      </h1>
                      <p className="text-base text-zinc-400 leading-relaxed max-w-xl">
                        Fill out guided prompts—from your 4 AM rituals and playlist energy to your
                        avatar, sacred geometry emblem, or spirit totem—pick from 10 custom palettes
                        and 120+ fonts, and share a live LarpTag link you can update anytime.
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'create', themeId: heroThemeId }, '/create')}
                          className="px-5 py-3 text-sm font-semibold rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 transition-colors flex items-center gap-2 whitespace-nowrap"
                        >
                          <span>Create Your Card</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate({ view: 'explore' }, '/explore')}
                          className="px-4 py-3 text-sm font-medium rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200 hover:bg-zinc-900 transition-colors whitespace-nowrap"
                        >
                          Browse Community
                        </button>

                        <PWAInstallButton />
                      </div>
                    </div>

                    {/* Interactive Live Preview Switcher */}
                    <div className="border border-zinc-800 bg-zinc-950 rounded-xl p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-200">
                          Try All 10 Themes Live
                        </span>
                        <span className="text-xs text-zinc-400">{activeHeroTheme.name}</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {CARD_THEMES.map((t) => {
                          const active = t.id === heroThemeId;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setHeroThemeId(t.id)}
                              title={t.name}
                              className={`p-1.5 rounded-lg border text-left transition-all ${
                                active
                                  ? 'border-white bg-zinc-900'
                                  : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                              }`}
                            >
                              <div className="grid grid-cols-5 h-3.5 rounded-sm overflow-hidden mb-1">
                                {t.swatches.map((hex, idx) => (
                                  <span key={idx} style={{ backgroundColor: hex }} />
                                ))}
                              </div>
                              <div className="text-[10px] font-medium text-zinc-200 truncate">
                                {t.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800">
                        <span className="text-xs text-zinc-400">Sample Persona:</span>
                        <div className="flex items-center gap-1 p-0.5 bg-zinc-900 rounded-lg border border-zinc-800">
                          {SAMPLE_TEMPLATES.map((tpl, idx) => (
                            <button
                              key={tpl.id}
                              type="button"
                              onClick={() => {
                                setHeroTemplateIdx(idx);
                                setHeroThemeId(tpl.data.themeId);
                              }}
                              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                                heroTemplateIdx === idx
                                  ? 'bg-white text-zinc-950'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              {tpl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Live Interactive Sample Poster */}
                  <div className="lg:col-span-7">
                    <LorePoster data={heroPosterData} showAttributionFooter={!plusStatus.active} compact />
                  </div>
                </div>
              </section>

              {/* 10 NAMED THEME PALETTES GALLERY */}
              <section id="themes" className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      10 Named Color Themes
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      Every palette from your collection tuned for crisp readability across dark and
                      light editions.
                    </p>
                  </div>
                  <span className="text-xs text-zinc-400">Click any palette to start building</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {CARD_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => navigate({ view: 'create', themeId: theme.id }, `/create?theme=${theme.id}`)}
                      className="group text-left border border-zinc-800 bg-zinc-950 hover:border-zinc-600 rounded-xl p-4 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="grid grid-cols-5 h-12 rounded-lg overflow-hidden border border-zinc-800">
                          {theme.swatches.map((hex, i) => (
                            <span key={i} style={{ backgroundColor: hex }} title={hex} />
                          ))}
                        </div>
                        <div className="space-y-1">
                          <div className="font-display text-base font-bold text-white group-hover:underline">
                            {theme.name}
                          </div>
                          <p className="text-xs text-zinc-400 leading-snug">{theme.tagline}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono-code text-zinc-500 pt-2 border-t border-zinc-900">
                        <span>{theme.isLight ? 'Light Paper' : 'Dark Canvas'}</span>
                        <span className="text-zinc-300 group-hover:text-white">Use &rarr;</span>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* HOW IT WORKS + LARPTAG PLUS SPOTLIGHT */}
              <section className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-zinc-800 pt-10">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-white font-display font-bold text-base">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Any Avatar Style</span>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Upload a photo, choose fine-art photography or character portraits, or switch
                      into Shapes &amp; Sacred Geometry to mint a clean emblem synced to your theme.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-white font-display font-bold text-base">
                      <KeyRound className="w-4 h-4 text-emerald-400" />
                      <span>Private Edit Codes</span>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Save directly to the cloud without creating an account. Share your LarpTag URL
                      with friends and update your card anytime from any device using your edit code.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-white font-display font-bold text-base">
                      <Palette className="w-4 h-4 text-sky-400" />
                      <span>120+ Curated Fonts</span>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Pair 16 expressive decorative display headers with over 100 crisp coding,
                      technical, and accessibility-tuned small-text fonts—saved right to your card.
                    </p>
                  </div>
                </div>

                {/* Enticing LarpTag Plus Collector Section */}
                <div className="border border-amber-500/35 bg-zinc-950 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-[0.16em]">
                      <Crown className="w-4 h-4" />
                      <span>LarpTag Plus</span>
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
                      Print-grade 4K posters, metallic foil frames, and full color control.
                    </h2>
                    <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl">
                      LarpTag is free to create, share, and update forever. Grab a LarpTag Plus pass
                      to unlock crisp watermark-free 4K exports, analog Poster Art Lab grades, custom
                      5-color swatch overrides, vanity <span className="font-mono-code text-zinc-200">/card/yourname</span> URLs,
                      and unlimited AI lore remixes.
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
                        <span>Custom vanity slug &amp; unlimited AI remixes</span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <div className="border border-amber-400/50 bg-amber-950/15 rounded-lg p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-amber-300">Supporter Pass · Pay Once</div>
                        <div className="text-sm font-bold text-white mt-0.5">Lifetime LarpTag Plus</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-code text-xl font-extrabold text-amber-300">$4.99</div>
                        <div className="text-[11px] text-zinc-400">one-time</div>
                      </div>
                    </div>

                    <div className="border border-zinc-800 bg-zinc-900/50 rounded-lg p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-medium text-zinc-400">Creator Pass · Flexible</div>
                        <div className="text-sm font-bold text-white mt-0.5">Monthly Studio Pass</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono-code text-xl font-extrabold text-white">$2.99</div>
                        <div className="text-[11px] text-zinc-400">per month</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPlusModalOpen(true)}
                      className="sm:col-span-2 lg:col-span-1 w-full py-3 px-4 rounded-lg text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2"
                    >
                      <Crown className="w-4 h-4" />
                      <span>{plusStatus.active ? 'Manage LarpTag Plus Pass' : 'Explore LarpTag Plus'}</span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {route.view === 'create' && (
            <GuidedBuilder
              key={`create-${route.themeId || 'default'}`}
              initialData={createBlankCardDraft(route.themeId || heroThemeId)}
              mode="create"
              plusStatus={plusStatus}
              onOpenPlus={() => setPlusModalOpen(true)}
              onSavedAndView={(id) => navigate({ view: 'card', cardId: id }, `/card/${id}`)}
              onToast={showToast}
            />
          )}

          {route.view === 'edit' && (
            <GuidedBuilder
              key={`edit-${route.card.cardId}`}
              initialData={route.card}
              mode="edit"
              verifiedEditCode={route.editCode}
              plusStatus={plusStatus}
              onOpenPlus={() => setPlusModalOpen(true)}
              onSavedAndView={(id) => navigate({ view: 'card', cardId: id }, `/card/${id}`)}
              onToast={showToast}
            />
          )}

          {route.view === 'explore' && (
            <CommunityGallery
              onOpenCard={(id) => navigate({ view: 'card', cardId: id }, `/card/${id}`)}
              onStartCreate={(themeId) =>
                navigate(
                  { view: 'create', themeId },
                  themeId ? `/create?theme=${themeId}` : '/create',
                )
              }
            />
          )}

          {route.view === 'card' && (
            <CardViewerPage
              cardId={route.cardId}
              plusStatus={plusStatus}
              onBackHome={() => navigate({ view: 'home' }, '/')}
              onStartEdit={(card, editCode) =>
                navigate({ view: 'edit', card, editCode }, `/card/${card.cardId}`)
              }
              onRemixTheme={(themeId) =>
                navigate({ view: 'create', themeId }, `/create?theme=${themeId}`)
              }
              onStartCreate={() => navigate({ view: 'create' }, '/create')}
              onToast={showToast}
            />
          )}
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-zinc-900 py-6 px-4 sm:px-6 text-xs text-zinc-500">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <span>LarpTag &middot; Collectible Personal Dossier Studio</span>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => navigate({ view: 'explore' }, '/explore')}
                className="hover:text-zinc-300 transition-colors"
              >
                Community Showcase
              </button>
              <button
                type="button"
                onClick={() => setLoadModalOpen(true)}
                className="hover:text-zinc-300 transition-colors"
              >
                Open by Code
              </button>
              <button
                type="button"
                onClick={() => setPlusModalOpen(true)}
                className="hover:text-amber-300 transition-colors flex items-center gap-1"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>LarpTag Plus</span>
              </button>
              <PWAInstallButton compact />
            </div>
          </div>
        </footer>

        <PlusModal
          isOpen={plusModalOpen}
          onClose={() => setPlusModalOpen(false)}
          plusStatus={plusStatus}
          onActivatePass={activatePass}
          onDeactivatePass={deactivatePass}
          activeCardId={route.view === 'card' ? route.cardId : undefined}
        />

        <LoadByCodeModal
          isOpen={loadModalOpen}
          onClose={() => setLoadModalOpen(false)}
          onOpenCard={(cardId) => navigate({ view: 'card', cardId }, `/card/${cardId}`)}
        />

        <OfflineIndicator />

        {/* Non-blocking Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 bg-zinc-900 border border-zinc-700 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs font-medium flex items-center gap-2">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
