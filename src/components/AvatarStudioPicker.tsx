import { Compass, ImagePlus, Layers, Shapes, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import {
  GEOMETRIC_PRESETS,
  renderGeometricAvatarPng,
  type GeometricPaletteMode,
} from '../lib/avatarGenerator';
import type { ThemeDefinition } from '../types/card';
import { HeroForge2DStage } from './HeroForge2DStage';

export interface CuratedVisualOption {
  id: string;
  label: string;
  src: string;
  styleTag?: string;
}

interface AvatarStudioPickerProps {
  title: string;
  selectedSrc: string;
  curatedOptions: CuratedVisualOption[];
  theme: ThemeDefinition;
  seedName: string;
  onSelectSrc: (src: string) => void;
  onUploadFile: (file: File | undefined) => void;
  allowNoImageOption?: boolean;
  enable2DStage?: boolean;
  defaultTab?: 'stage2d' | 'gallery' | 'geometry';
}

const PALETTE_MODES: { id: GeometricPaletteMode; label: string }[] = [
  { id: 'theme', label: 'Match Theme' },
  { id: 'duotone', label: 'Inverted Accent' },
  { id: 'obsidian', label: 'Obsidian' },
  { id: 'paper', label: 'Warm Paper' },
];

export function AvatarStudioPicker({
  title,
  selectedSrc,
  curatedOptions,
  theme,
  seedName,
  onSelectSrc,
  onUploadFile,
  allowNoImageOption = true,
  enable2DStage = true,
  defaultTab = 'stage2d',
}: AvatarStudioPickerProps) {
  const [modeTab, setModeTab] = useState<'stage2d' | 'gallery' | 'geometry'>(
    enable2DStage ? defaultTab : 'gallery',
  );
  const [paletteMode, setPaletteMode] = useState<GeometricPaletteMode>('theme');
  const [activePresetId, setActivePresetId] = useState<string>('flower-of-life');
  const [customSeed, setCustomSeed] = useState<string>('');

  const effectiveSeed = customSeed.trim() || seedName || 'LT';

  const handleApplyGeometry = (presetId: string, nextPalette: GeometricPaletteMode) => {
    setActivePresetId(presetId);
    setPaletteMode(nextPalette);
    const pngDataUrl = renderGeometricAvatarPng(presetId, theme, nextPalette, effectiveSeed);
    if (pngDataUrl) {
      onSelectSrc(pngDataUrl);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-zinc-200">{title}</label>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 hover:bg-zinc-800 flex items-center gap-1.5 whitespace-nowrap">
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onUploadFile(e.target.files?.[0])}
            />
          </label>
        </div>
      </div>

      {/* Mode Tabs: 2D Stage Builder | Photos & Studio Art | Shapes & Geometry */}
      <div
        className={`grid ${enable2DStage ? 'grid-cols-3' : 'grid-cols-2'} gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-lg`}
      >
        {enable2DStage && (
          <button
            type="button"
            onClick={() => setModeTab('stage2d')}
            className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
              modeTab === 'stage2d'
                ? 'bg-white text-zinc-950 font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2D Stage</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setModeTab('gallery')}
          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            modeTab === 'gallery'
              ? 'bg-white text-zinc-950 font-semibold'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Photos &amp; Art</span>
        </button>
        <button
          type="button"
          onClick={() => setModeTab('geometry')}
          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap ${
            modeTab === 'geometry'
              ? 'bg-white text-zinc-950 font-semibold'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Shapes className="w-3.5 h-3.5" />
          <span>Geometry</span>
        </button>
      </div>

      {modeTab === 'stage2d' && enable2DStage ? (
        <HeroForge2DStage theme={theme} onApplyImageDataUrl={onSelectSrc} />
      ) : modeTab === 'gallery' ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            {curatedOptions.map((opt) => {
              const selected = selectedSrc === opt.src;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectSrc(opt.src)}
                  className={`rounded-lg border overflow-hidden text-left transition-colors ${
                    selected
                      ? 'border-white ring-1 ring-white/40'
                      : 'border-zinc-800 opacity-85 hover:opacity-100 hover:border-zinc-700'
                  }`}
                >
                  <img
                    src={opt.src}
                    alt={opt.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-24 object-cover"
                  />
                  <div className="px-2 py-1.5 bg-zinc-900 space-y-0.5">
                    <div className="text-[11px] font-medium text-zinc-100 truncate">{opt.label}</div>
                    {opt.styleTag && (
                      <div className="text-[10px] text-zinc-400 truncate">{opt.styleTag}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {allowNoImageOption && (
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400 pt-0.5">
              <span>Prefer typography-only with initials instead?</span>
              <button
                type="button"
                onClick={() => onSelectSrc('')}
                className={`px-2.5 py-1 rounded border transition-colors ${
                  selectedSrc === ''
                    ? 'border-white bg-zinc-900 text-white font-semibold'
                    : 'border-zinc-800 text-zinc-300 hover:text-white'
                }`}
              >
                Use Monogram Only
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 border border-zinc-800 bg-zinc-900/40 rounded-lg p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-zinc-400" />
              <span>Optional minimal shapes, sacred geometry &amp; crests</span>
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {PALETTE_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleApplyGeometry(activePresetId, m.id)}
                  className={`px-2 py-1 text-[10px] rounded border transition-colors whitespace-nowrap ${
                    paletteMode === m.id
                      ? 'bg-white text-zinc-950 border-white font-semibold'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
            {GEOMETRIC_PRESETS.map((preset) => {
              const active = activePresetId === preset.id && selectedSrc.startsWith('data:image/png');
              const previewUrl = renderGeometricAvatarPng(
                preset.id,
                theme,
                paletteMode,
                effectiveSeed,
                144,
              );
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyGeometry(preset.id, paletteMode)}
                  className={`rounded-lg border overflow-hidden text-left transition-colors ${
                    active
                      ? 'border-white bg-zinc-900'
                      : 'border-zinc-800 bg-zinc-950 hover:border-zinc-600'
                  }`}
                >
                  <img
                    src={previewUrl}
                    alt={preset.label}
                    className="w-full h-16 object-cover bg-zinc-950"
                  />
                  <div className="px-2 py-1">
                    <div className="text-[10px] font-medium text-zinc-100 truncate">{preset.label}</div>
                    <div className="text-[9px] text-zinc-500 capitalize truncate">{preset.category}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-zinc-800/80">
            <Sparkles className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
            <input
              type="text"
              maxLength={20}
              value={customSeed}
              onChange={(e) => setCustomSeed(e.target.value)}
              placeholder={`Seed / Initials (defaults to ${seedName || 'LT'})`}
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-[11px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-500"
            />
            <button
              type="button"
              onClick={() => handleApplyGeometry(activePresetId, paletteMode)}
              className="px-2.5 py-1 text-[11px] font-medium rounded bg-zinc-800 text-zinc-100 hover:bg-zinc-700 whitespace-nowrap"
            >
              Regenerate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
