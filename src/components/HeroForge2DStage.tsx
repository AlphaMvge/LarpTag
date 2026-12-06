import {
  Camera,
  Dices,
  MapPin,
  Shirt,
  Sparkles,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ATMOSPHERE_OPTIONS,
  CHARACTER_STANCES,
  createDefaultStageConfig,
  EYEWEAR_OPTIONS,
  HAIR_COLORS,
  HEAD_STYLES,
  OUTFIT_OPTIONS,
  PROP_OPTIONS,
  renderStage2DDataUrl,
  renderStage2DToCanvas,
  SKIN_TONES,
  STAGE_BACKDROPS,
  type FramingId,
  type Stage2DConfig,
} from '../lib/stage2dRenderer';
import type { ThemeDefinition } from '../types/card';

interface HeroForge2DStageProps {
  theme: ThemeDefinition;
  onApplyImageDataUrl: (dataUrl: string) => void;
}

type StageCategory = 'world' | 'character' | 'fit' | 'gear' | 'fx';

const CATEGORY_TABS: { id: StageCategory; label: string; Icon: typeof MapPin }[] = [
  { id: 'world', label: 'World', Icon: MapPin },
  { id: 'character', label: 'Head', Icon: UserRound },
  { id: 'fit', label: 'Fit', Icon: Shirt },
  { id: 'gear', label: 'Gear', Icon: Wrench },
  { id: 'fx', label: 'Stage', Icon: Camera },
];

const QUICK_PRESETS: {
  id: string;
  label: string;
  config: Partial<Stage2DConfig>;
}[] = [
  {
    id: 'writer',
    label: 'Wall Writer',
    config: {
      backdrop: 'rooftop-wall',
      stance: 'chill',
      headStyle: 'beanie',
      eyewear: 'respirator',
      outfit: 'hoodie',
      prop: 'spray-can',
      atmosphere: 'paint-mist',
      framing: 'full',
    },
  },
  {
    id: 'flow',
    label: 'Flow Artist',
    config: {
      backdrop: 'festival-dusk',
      stance: 'action',
      headStyle: 'buns',
      eyewear: 'visor',
      outfit: 'mesh',
      prop: 'led-poi',
      atmosphere: 'stage-beams',
      framing: 'full',
    },
  },
  {
    id: 'editor',
    label: 'Video Editor',
    config: {
      backdrop: 'edit-suite',
      stance: 'focused',
      headStyle: 'cap',
      eyewear: 'wire',
      outfit: 'vest',
      prop: 'camera',
      atmosphere: 'scan-grid',
      framing: 'mid',
    },
  },
  {
    id: 'drifter',
    label: 'Canyon Drifter',
    config: {
      backdrop: 'canyon-drift',
      stance: 'chill',
      headStyle: 'fade',
      eyewear: 'shades',
      outfit: 'moto',
      prop: 'drift-wheel',
      atmosphere: 'smoke-haze',
      framing: 'full',
    },
  },
  {
    id: 'nightlife',
    label: 'Club / Stage',
    config: {
      backdrop: 'neon-backstage',
      stance: 'stage',
      headStyle: 'waves',
      eyewear: 'shades',
      outfit: 'stagewear',
      prop: 'mic',
      atmosphere: 'stage-beams',
      framing: 'full',
    },
  },
];

export function HeroForge2DStage({ theme, onApplyImageDataUrl }: HeroForge2DStageProps) {
  const [config, setConfig] = useState<Stage2DConfig>(() => createDefaultStageConfig(theme));
  const [activeTab, setActiveTab] = useState<StageCategory>('world');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const didMountRef = useRef(false);

  // Sync live preview canvas and push rendered scene into the shareable 1-page card
  useEffect(() => {
    if (canvasRef.current) {
      renderStage2DToCanvas(canvasRef.current, config, theme);
    }
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const timer = window.setTimeout(() => {
      const dataUrl = renderStage2DDataUrl(config, theme);
      if (dataUrl) onApplyImageDataUrl(dataUrl);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [config, theme]);

  const updateConfig = (patch: Partial<Stage2DConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const next: Stage2DConfig = {
      backdrop: pick(STAGE_BACKDROPS).id,
      stance: pick(CHARACTER_STANCES).id,
      skinTone: pick(SKIN_TONES),
      headStyle: pick(HEAD_STYLES).id,
      hairColor: pick(HAIR_COLORS),
      eyewear: pick(EYEWEAR_OPTIONS).id,
      outfit: pick(OUTFIT_OPTIONS).id,
      outfitPrimary: pick([theme.surfaceBg, '#18181B', '#27272A', '#1E293B', theme.canvasBg]),
      outfitAccent: pick([theme.displayAccent, theme.secondaryAccent, '#F59E0B', '#38BDF8', '#F43F5E']),
      prop: pick(PROP_OPTIONS).id,
      atmosphere: pick(ATMOSPHERE_OPTIONS).id,
      framing: 'full',
    };
    setConfig(next);
    const dataUrl = renderStage2DDataUrl(next, theme);
    if (dataUrl) onApplyImageDataUrl(dataUrl);
  };

  return (
    <div className="border border-zinc-800 bg-zinc-900/40 rounded-lg p-3 space-y-3">
      {/* Top Quick Starter Presets + Randomize */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                const next = { ...config, ...preset.config };
                setConfig(next);
                const dataUrl = renderStage2DDataUrl(next, theme);
                if (dataUrl) onApplyImageDataUrl(dataUrl);
              }}
              className="px-2 py-1 text-[10px] font-medium rounded border border-zinc-800 bg-zinc-950 text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleRandomize}
          className="px-2.5 py-1 text-[10px] font-semibold rounded bg-zinc-800 text-zinc-100 hover:bg-zinc-700 flex items-center gap-1 whitespace-nowrap"
        >
          <Dices className="w-3 h-3" />
          <span>Randomize</span>
        </button>
      </div>

      {/* Interactive 2D Stage Viewport + HeroForge-style Layer Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
        {/* Left Live 2D Stage Canvas */}
        <div className="sm:col-span-5 space-y-2.5">
          <div
            style={{
              borderColor: `${theme.displayAccent}66`,
              boxShadow: `0 0 28px -8px ${theme.displayAccent}44`,
            }}
            className="rounded-xl overflow-hidden border bg-zinc-950 transition-all"
          >
            <canvas
              ref={canvasRef}
              width={270}
              height={320}
              className="w-full h-auto block"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const dataUrl = renderStage2DDataUrl(config, theme);
              if (dataUrl) onApplyImageDataUrl(dataUrl);
            }}
            style={{
              background: `linear-gradient(135deg, ${theme.displayAccent}, ${theme.secondaryAccent})`,
              color: theme.accentContrastText,
            }}
            className="w-full py-2.5 px-3 rounded-xl hover:brightness-110 text-xs font-bold flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shadow"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sync 2D Scene to Pass</span>
          </button>
        </div>

        {/* Right Layer Tabs + Swatch/Part Picker */}
        <div className="sm:col-span-7 space-y-3">
          {/* Category Tabs */}
          <div className="grid grid-cols-5 gap-1 p-1 bg-zinc-950 border border-white/10 rounded-xl">
            {CATEGORY_TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  style={
                    active
                      ? {
                          backgroundColor: theme.displayAccent,
                          color: theme.accentContrastText,
                        }
                      : undefined
                  }
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-medium flex flex-col items-center gap-0.5 transition-all ${
                    active
                      ? 'font-bold shadow'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* WORLD / ENVIRONMENT TAB */}
          {activeTab === 'world' && (
            <div className="space-y-2.5">
              <div className="text-[11px] font-medium text-zinc-300">2D Environment Backdrop</div>
              <div className="grid grid-cols-2 gap-1.5">
                {STAGE_BACKDROPS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => updateConfig({ backdrop: b.id })}
                    className={`p-2 rounded border text-left transition-colors ${
                      config.backdrop === b.id
                        ? 'border-white bg-zinc-800 text-white'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-[11px] font-semibold truncate">{b.label}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{b.vibe}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* HEAD & BODY TAB */}
          {activeTab === 'character' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Stance &amp; Posture</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHARACTER_STANCES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => updateConfig({ stance: s.id })}
                      className={`py-1.5 px-2 rounded border text-[11px] font-medium transition-colors ${
                        config.stance === s.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Hair / Headwear</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {HEAD_STYLES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => updateConfig({ headStyle: h.id })}
                      className={`py-1.5 px-2 rounded border text-[11px] font-medium truncate transition-colors ${
                        config.headStyle === h.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="space-y-1">
                  <div className="text-[10px] text-zinc-400">Skin Tone</div>
                  <div className="flex items-center gap-1">
                    {SKIN_TONES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateConfig({ skinTone: hex })}
                        style={{ backgroundColor: hex }}
                        className={`w-5 h-5 rounded-full border ${
                          config.skinTone === hex ? 'border-white scale-110' : 'border-zinc-700'
                        }`}
                        aria-label={`Skin tone ${hex}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[10px] text-zinc-400">Hair / Hat Shade</div>
                  <div className="flex items-center gap-1">
                    {HAIR_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateConfig({ hairColor: hex })}
                        style={{ backgroundColor: hex }}
                        className={`w-5 h-5 rounded-full border ${
                          config.hairColor === hex ? 'border-white scale-110' : 'border-zinc-700'
                        }`}
                        aria-label={`Hair color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FIT / APPAREL TAB */}
          {activeTab === 'fit' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Apparel Layer</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {OUTFIT_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => updateConfig({ outfit: o.id })}
                      className={`py-1.5 px-2 rounded border text-[11px] font-medium truncate transition-colors ${
                        config.outfit === o.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Eyewear / Face Mask</div>
                <div className="flex flex-wrap gap-1.5">
                  {EYEWEAR_OPTIONS.map((ew) => (
                    <button
                      key={ew.id}
                      type="button"
                      onClick={() => updateConfig({ eyewear: ew.id })}
                      className={`px-2 py-1 rounded border text-[11px] font-medium transition-colors ${
                        config.eyewear === ew.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {ew.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-300 bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5">
                  <span>Garment Base</span>
                  <input
                    type="color"
                    value={config.outfitPrimary}
                    onChange={(e) => updateConfig({ outfitPrimary: e.target.value })}
                    className="w-6 h-5 bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-300 bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5">
                  <span>Trim / Kicks</span>
                  <input
                    type="color"
                    value={config.outfitAccent}
                    onChange={(e) => updateConfig({ outfitAccent: e.target.value })}
                    className="w-6 h-5 bg-transparent border-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* GEAR / PROPS TAB */}
          {activeTab === 'gear' && (
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-zinc-300">
                Held Gear &amp; Community Craft
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                {PROP_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => updateConfig({ prop: p.id })}
                    className={`p-2 rounded border text-left transition-colors ${
                      config.prop === p.id
                        ? 'border-white bg-zinc-800 text-white'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="text-[11px] font-semibold truncate">{p.label}</div>
                    <div className="text-[10px] text-zinc-400 truncate">{p.tag}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE CAMERA & ATMOSPHERE TAB */}
          {activeTab === 'fx' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Camera Framing</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'full', label: 'Full Scene' },
                      { id: 'mid', label: 'Waist Up' },
                      { id: 'close', label: 'Close Crop' },
                    ] as { id: FramingId; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => updateConfig({ framing: f.id })}
                      className={`py-1.5 px-2 rounded border text-[11px] font-medium transition-colors ${
                        config.framing === f.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] text-zinc-400">Atmosphere Overlay</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {ATMOSPHERE_OPTIONS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => updateConfig({ atmosphere: a.id })}
                      className={`py-1.5 px-2 rounded border text-[11px] font-medium transition-colors ${
                        config.atmosphere === a.id
                          ? 'border-white bg-white text-zinc-950'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
