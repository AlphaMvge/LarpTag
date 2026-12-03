import { ALL_FONT_OPTIONS } from '../data/fonts';

const loadedFamilies = new Set<string>(['Archivo', 'Plus Jakarta Sans', 'JetBrains Mono']);

export function ensureGoogleFontLoaded(family: string): void {
  const clean = family.trim();
  if (!clean || loadedFamilies.has(clean)) return;

  const meta = ALL_FONT_OPTIONS.find((f) => f.family === clean);
  const encoded = encodeURIComponent(clean).replace(/%20/g, '+');
  const weightSuffix = meta?.weights ? `:wght@${meta.weights}` : '';
  const href = `https://fonts.googleapis.com/css2?family=${encoded}${weightSuffix}&display=swap`;

  const existing = document.querySelector(`link[data-lorefont="${clean}"]`);
  if (existing) {
    loadedFamilies.add(clean);
    return;
  }

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  link.setAttribute('data-lorefont', clean);
  document.head.appendChild(link);
  loadedFamilies.add(clean);
}

export function getFontCssValue(family: string, fallback: 'sans' | 'mono' | 'serif' = 'sans'): string {
  const clean = family.trim();
  if (!clean) {
    return fallback === 'mono' ? 'monospace' : fallback === 'serif' ? 'serif' : 'sans-serif';
  }
  const fb = fallback === 'mono' ? 'monospace' : fallback === 'serif' ? 'serif' : 'sans-serif';
  return `"${clean}", ${fb}`;
}
