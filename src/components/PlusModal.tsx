import {
  Check,
  Crown,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Loader2,
  Palette,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PlusStatus } from '../types/card';

interface PlusModalProps {
  isOpen: boolean;
  onClose: () => void;
  plusStatus: PlusStatus;
  onActivatePass: (status: PlusStatus) => void;
  onDeactivatePass: () => void;
  activeCardId?: string;
}

interface BillingPlan {
  id: 'supporter_once' | 'creator_monthly';
  name: string;
  priceLabel: string;
  cadence: string;
  description: string;
}

const DEFAULT_PLANS: BillingPlan[] = [
  {
    id: 'supporter_once',
    name: 'Supporter Pass',
    priceLabel: '$4.99',
    cadence: 'one-time',
    description:
      'Pay once, keep every collector finish, 4K watermark-free export, custom color override, and vanity link forever.',
  },
  {
    id: 'creator_monthly',
    name: 'Creator Pass',
    priceLabel: '$2.99',
    cadence: 'per month',
    description:
      'Full LarpTag Plus studio access for hosts, DMs, and regular remixers on a flexible monthly pass.',
  },
];

const PLUS_HIGHLIGHTS = [
  {
    icon: ImageIcon,
    title: '4K Watermark-Free Print Exports',
    detail: 'Export crisp 3x high-resolution PNG posters with the footer watermark removed.',
  },
  {
    icon: Palette,
    title: 'Custom 5-Color Studio Swatches',
    detail: 'Fine-tune every single hex swatch in any theme to match your exact aesthetic.',
  },
  {
    icon: Sparkles,
    title: 'Poster Art Lab & Collector Foil',
    detail: 'Apply Nocturne, Duotone, Noir, or Gold Foil grades plus animated metallic card borders.',
  },
  {
    icon: Link2,
    title: 'Vanity /card/ Links & Unlimited AI',
    detail: 'Claim memorable custom slugs like /card/yourname and draft unlimited AI copy remixes.',
  },
];

export function PlusModal({
  isOpen,
  onClose,
  plusStatus,
  onActivatePass,
  onDeactivatePass,
  activeCardId,
}: PlusModalProps) {
  const [stripeConfigured, setStripeConfigured] = useState<boolean>(false);
  const [plans, setPlans] = useState<BillingPlan[]>(DEFAULT_PLANS);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [passInput, setPassInput] = useState('');
  const [verifyingPass, setVerifyingPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setLoadingStatus(true);
    fetch('/api/billing/status')
      .then(async (res) => {
        const isJson = res.headers.get('content-type')?.includes('application/json');
        if (!isJson) {
          return { stripeConfigured: false, staticMode: true } as {
            stripeConfigured: boolean;
            staticMode?: boolean;
            plans?: BillingPlan[];
          };
        }
        return (await res.json()) as {
          stripeConfigured?: boolean;
          plans?: BillingPlan[];
        };
      })
      .then((data) => {
        setStripeConfigured(Boolean(data.stripeConfigured));
        if (Array.isArray(data.plans) && data.plans.length > 0) {
          setPlans(data.plans);
        }
      })
      .catch(() => {
        setErrorMsg('Unable to check payment availability right now.');
      })
      .finally(() => setLoadingStatus(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const startCheckout = async (planId: 'supporter_once' | 'creator_monthly') => {
    setErrorMsg(null);
    setCheckoutLoading(planId);
    try {
      const res = await fetch('/api/billing/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, returnCardId: activeCardId || '' }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || 'Could not start Stripe checkout.');
        return;
      }
      window.location.assign(data.url);
    } catch {
      setErrorMsg('Network error starting checkout.');
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handleVerifyPass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passInput.trim()) return;
    setErrorMsg(null);
    setVerifyingPass(true);
    try {
      const res = await fetch('/api/billing/verify-pass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passCode: passInput.trim() }),
      });
      if (!res.headers.get('content-type')?.includes('application/json')) {
        setErrorMsg('Pass verification requires the LarpTag server runtime.');
        return;
      }
      const data = (await res.json()) as {
        valid?: boolean;
        plan?: 'supporter_once' | 'creator_monthly';
        expiresAt?: number | null;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.plan) {
        setErrorMsg(data.error || 'Invalid Plus Pass code.');
        return;
      }
      onActivatePass({
        active: true,
        passCode: passInput.trim(),
        plan: data.plan,
        expiresAt: data.expiresAt ?? null,
      });
      setPassInput('');
    } catch {
      setErrorMsg('Could not verify Plus Pass code.');
    } finally {
      setVerifyingPass(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plus-modal-title"
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-amber-400">
              <Crown className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                LarpTag Plus Studio
              </span>
            </div>
            <h2 id="plus-modal-title" className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Make Every Tag Collector-Grade
            </h2>
            <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">
              Core card creation, all 10 curated themes, geometry avatars, offline mode, and cloud
              links are free forever. Upgrade for print-ready 4K exports and studio finishes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {plusStatus.active && (
          <div className="border border-amber-500/40 bg-amber-500/10 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-amber-300">
                LarpTag Plus is active ({plusStatus.plan === 'creator_monthly' ? 'Creator Pass' : 'Supporter Pass'})
              </span>
              <button
                type="button"
                onClick={onDeactivatePass}
                className="text-xs text-zinc-400 hover:text-white underline"
              >
                Remove from device
              </button>
            </div>
            <div className="text-xs text-zinc-300 break-all font-mono-code bg-zinc-900/90 p-2.5 rounded border border-zinc-800">
              {plusStatus.passCode}
            </div>
            <p className="text-xs text-zinc-400">
              Save this Plus Pass code to restore your upgrades on any other browser or device.
            </p>
          </div>
        )}

        {/* Tangible Studio Perks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PLUS_HIGHLIGHTS.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.title}
                className="border border-zinc-800/90 bg-zinc-900/40 rounded-lg p-4 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-white">{perk.title}</div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{perk.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Free vs Plus Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="border border-zinc-800 rounded-lg p-4 space-y-2.5 bg-zinc-900/30">
            <div className="font-semibold text-zinc-200 flex items-center justify-between">
              <span>Free Forever</span>
              <span className="font-mono-code text-xs text-zinc-400">$0</span>
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-400">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span>All 10 named palettes &amp; 120+ fonts</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span>Photos, uploads, shapes &amp; sacred geometry</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span>Offline app install + cloud edit-code saves</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span>Standard 1.5x web PNG export</span>
              </li>
            </ul>
          </div>

          <div className="border border-amber-500/40 rounded-lg p-4 space-y-2.5 bg-zinc-900/70">
            <div className="font-semibold text-amber-300 flex items-center justify-between">
              <span>LarpTag Plus</span>
              <span className="font-mono-code text-xs text-amber-200">Studio Edition</span>
            </div>
            <ul className="space-y-1.5 text-xs text-zinc-200">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>4K (3x) print-grade PNGs with zero watermark</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Poster Art Lab grades &amp; metallic foil frame</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Full custom 5-color palette color picker</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Custom /card/yourname URLs &amp; unlimited AI</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Plans */}
        {loadingStatus ? (
          <div className="flex items-center gap-2 text-sm text-zinc-400 py-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Checking payment availability...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {plans.map((plan) => {
              const isLifetime = plan.id === 'supporter_once';
              return (
                <div
                  key={plan.id}
                  className={`rounded-lg p-5 flex flex-col justify-between gap-4 border ${
                    isLifetime
                      ? 'border-amber-400/60 bg-amber-950/15'
                      : 'border-zinc-800 bg-zinc-900/50'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-amber-300">
                      {isLifetime ? 'Most Popular · Pay Once, Own Forever' : 'Flexible Monthly Support'}
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-bold text-white">{plan.name}</span>
                      <span className="font-mono-code text-xl font-bold text-amber-300">
                        {plan.priceLabel}
                        <span className="text-xs text-zinc-400 font-normal"> / {plan.cadence}</span>
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{plan.description}</p>
                  </div>

                  <button
                    type="button"
                    disabled={!stripeConfigured || checkoutLoading !== null}
                    onClick={() => startCheckout(plan.id)}
                    className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 ${
                      isLifetime
                        ? 'bg-amber-400 text-zinc-950 hover:bg-amber-300'
                        : 'bg-zinc-100 text-zinc-950 hover:bg-white'
                    }`}
                  >
                    {checkoutLoading === plan.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {stripeConfigured
                        ? `Unlock ${plan.name} (${plan.priceLabel})`
                        : 'Stripe Checkout Not Connected Yet'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {!loadingStatus && !stripeConfigured && (
          <p className="text-xs text-zinc-400 border border-zinc-800 bg-zinc-900/60 rounded-lg p-3 leading-relaxed">
            Site owner note: Add your <span className="font-mono-code text-zinc-200">STRIPE_SECRET_KEY</span> in{' '}
            <strong className="text-zinc-200">Settings &rarr; Secrets</strong> to activate live Stripe Checkout for
            these passes.
          </p>
        )}

        {/* Redeem Pass Code */}
        <form onSubmit={handleVerifyPass} className="pt-4 border-t border-zinc-800 space-y-2.5">
          <label htmlFor="plus-pass-input" className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-zinc-400" />
            <span>Already have a Plus Pass code?</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="plus-pass-input"
              type="text"
              value={passInput}
              onChange={(e) => setPassInput(e.target.value)}
              placeholder="Paste LTPLUS... code"
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono-code text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={verifyingPass || !passInput.trim()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-zinc-800 text-white hover:bg-zinc-700 disabled:opacity-45 transition-colors whitespace-nowrap"
            >
              {verifyingPass ? 'Checking...' : 'Activate Pass'}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-lg p-3">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
