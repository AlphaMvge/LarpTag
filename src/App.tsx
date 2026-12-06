import { Check, Copy, Palette } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CardViewerPage } from './components/CardViewerPage';
import { CommunityGallery } from './components/CommunityGallery';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GuidedBuilder } from './components/GuidedBuilder';
import { HomeShowcase } from './components/HomeShowcase';
import { LoadByCodeModal } from './components/Modals';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PlusModal } from './components/PlusModal';
import {
  CARD_THEMES,
  createBlankCardDraft,
  getThemeById,
} from './data/themes';
import { sanitizeSlug } from './lib/firebase';
import type { PersonaCardData, PlusStatus } from './types/card';

type RouteState =
  | { view: 'home' }
  | { view: 'create'; themeId?: string; remixCard?: PersonaCardData }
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

  // Showcase Selected Palette State
  const [heroThemeId, setHeroThemeId] = useState(CARD_THEMES[2]?.id || CARD_THEMES[0].id);
  const activeShellTheme = getThemeById(heroThemeId);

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

  const scrollToHomeSection = (sectionId: string) => {
    if (route.view !== 'home') {
      navigate({ view: 'home' }, '/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#08090d] text-zinc-100 flex flex-col relative overflow-x-hidden bg-studio-grid">
        {/* Theme-Reactive Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div
            style={{
              background: `radial-gradient(60% 50% at 15% 0%, ${activeShellTheme.displayAccent}22, transparent 70%)`,
            }}
            className="absolute -top-24 -left-24 w-[720px] h-[520px] transition-all duration-700"
          />
          <div
            style={{
              background: `radial-gradient(55% 50% at 85% 10%, ${activeShellTheme.secondaryAccent}20, transparent 70%)`,
            }}
            className="absolute top-0 -right-24 w-[680px] h-[520px] transition-all duration-700"
          />
        </div>

        {/* Strict 3-Zone Top Bar Contract */}
        <header className="border-b border-white/10 bg-[#08090d]/80 backdrop-blur-xl sticky top-0 z-40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Wordmark with Live Theme Accent */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate({ view: 'home' }, '/');
              }}
              className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
            >
              <span
                style={{
                  background: `linear-gradient(135deg, ${activeShellTheme.displayAccent}, ${activeShellTheme.secondaryAccent})`,
                }}
                className="w-3 h-3 rounded-sm shadow-sm transition-all duration-500"
              />
              <span>LarpTag</span>
              <span
                style={{
                  color: activeShellTheme.displayAccent,
                  borderColor: `${activeShellTheme.displayAccent}44`,
                  backgroundColor: `${activeShellTheme.displayAccent}14`,
                }}
                className="hidden sm:inline-block text-[10px] font-mono-code uppercase tracking-wider px-1.5 py-0.5 rounded border"
              >
                Crew Pass
              </span>
            </a>

            {/* Zone 2: 5 Clean Single-Line Nav Links */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
              <a
                href="/#use-cases"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHomeSection('use-cases');
                }}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Use Cases
              </a>
              <a
                href="/#themes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToHomeSection('themes');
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
                style={{
                  background: `linear-gradient(135deg, ${activeShellTheme.displayAccent}, ${activeShellTheme.secondaryAccent})`,
                  color: activeShellTheme.accentContrastText,
                }}
                className="px-4 py-2 text-xs font-bold rounded-lg shadow-lg hover:brightness-110 transition-all whitespace-nowrap shrink-0"
              >
                Creator Studio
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
            <HomeShowcase
              plusStatus={plusStatus}
              selectedThemeId={heroThemeId}
              onSelectThemeId={setHeroThemeId}
              onOpenCreator={(themeId, remixCard) => {
                const targetTheme = themeId || heroThemeId;
                navigate(
                  { view: 'create', themeId: targetTheme, remixCard },
                  targetTheme ? `/create?theme=${targetTheme}` : '/create',
                );
              }}
              onOpenExplore={() => navigate({ view: 'explore' }, '/explore')}
              onOpenPlus={() => setPlusModalOpen(true)}
            />
          )}

          {route.view === 'create' && (
            <GuidedBuilder
              key={`create-${route.themeId || 'default'}-${route.remixCard?.cardId || 'blank'}`}
              initialData={
                route.remixCard
                  ? {
                      ...route.remixCard,
                      cardId: '',
                      themeId: route.themeId || route.remixCard.themeId,
                      isListed: false,
                    }
                  : createBlankCardDraft(route.themeId || heroThemeId)
              }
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
              onRemixCard={(card) =>
                navigate(
                  { view: 'create', themeId: card.themeId, remixCard: card },
                  `/create?theme=${card.themeId}`,
                )
              }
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
              onRemixTheme={(themeId, remixCard) =>
                navigate({ view: 'create', themeId, remixCard }, `/create?theme=${themeId}`)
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
