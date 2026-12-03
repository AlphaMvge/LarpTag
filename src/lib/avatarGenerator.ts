import type { ThemeDefinition } from '../types/card';

export type GeometricAvatarCategory = 'sacred' | 'shapes' | 'crest';

export type GeometricPaletteMode = 'theme' | 'duotone' | 'obsidian' | 'paper';

export interface GeometricPreset {
  id: string;
  label: string;
  category: GeometricAvatarCategory;
  note: string;
}

export const GEOMETRIC_PRESETS: GeometricPreset[] = [
  { id: 'flower-of-life', label: 'Flower of Life', category: 'sacred', note: '19-circle sacred lattice' },
  { id: 'metatron-cube', label: "Metatron's Cube", category: 'sacred', note: '13-node geometric web' },
  { id: 'sri-mandala', label: 'Lotus Mandala', category: 'sacred', note: 'Interlocking harmonic star' },
  { id: 'celestial-astrolabe', label: 'Astrolabe', category: 'sacred', note: 'Orbital rings & phases' },
  { id: 'vesica-ouroboros', label: 'Vesica Ring', category: 'sacred', note: 'Dual lens & eclipse' },
  { id: 'bauhaus-arch', label: 'Arch & Sun', category: 'shapes', note: 'Minimalist architectural' },
  { id: 'isometric-prism', label: 'Isometric Prism', category: 'shapes', note: 'Faceted monolith cube' },
  { id: 'concentric-orbit', label: 'Planetary Orbit', category: 'shapes', note: 'Asymmetric ring balance' },
  { id: 'split-horizon', label: 'Split Horizon', category: 'shapes', note: 'Horizon disc & stripes' },
  { id: 'symmetry-sigil', label: 'Grid Sigil', category: 'shapes', note: 'Symmetric pixel glyph' },
  { id: 'diamond-crest', label: 'Diamond Crest', category: 'crest', note: 'Initials in framed lozenge' },
  { id: 'seal-ring', label: 'Wax Seal Ring', category: 'crest', note: 'Circular monogram stamp' },
];

interface ResolvedPalette {
  bg: string;
  surface: string;
  primary: string;
  secondary: string;
  subtle: string;
}

function resolvePalette(theme: ThemeDefinition, mode: GeometricPaletteMode): ResolvedPalette {
  if (mode === 'obsidian') {
    return {
      bg: '#090B0E',
      surface: '#141820',
      primary: '#F4F4F5',
      secondary: '#A1A1AA',
      subtle: '#27272A',
    };
  }
  if (mode === 'paper') {
    return {
      bg: '#F4F1EA',
      surface: '#E6E1D6',
      primary: '#18181B',
      secondary: theme.displayAccent,
      subtle: '#C8C1B4',
    };
  }
  if (mode === 'duotone') {
    return {
      bg: theme.surfaceBg,
      surface: theme.canvasBg,
      primary: theme.secondaryAccent,
      secondary: theme.displayAccent,
      subtle: theme.borderColor,
    };
  }
  return {
    bg: theme.canvasBg,
    surface: theme.surfaceBg,
    primary: theme.displayAccent,
    secondary: theme.secondaryAccent,
    subtle: theme.borderColor,
  };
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

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function renderGeometricAvatarPng(
  presetId: string,
  theme: ThemeDefinition,
  mode: GeometricPaletteMode = 'theme',
  seedText = 'LT',
  size = 512,
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = resolvePalette(theme, mode);
  const cx = size / 2;
  const cy = size / 2;
  const u = size / 512;

  // Base background with subtle radial vignette
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(cx, cy, 20 * u, cx, cy, 340 * u);
  grad.addColorStop(0, p.surface);
  grad.addColorStop(1, p.bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine border hairlines
  ctx.strokeStyle = p.subtle;
  ctx.lineWidth = 2 * u;
  ctx.strokeRect(20 * u, 20 * u, size - 40 * u, size - 40 * u);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (presetId) {
    case 'flower-of-life': {
      const r = 58 * u;
      ctx.strokeStyle = p.subtle;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 3.05, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r * 3.22, 0, Math.PI * 2);
      ctx.stroke();

      const centers: [number, number][] = [[cx, cy]];
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        centers.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        centers.push([cx + Math.cos(a) * r * 2, cy + Math.sin(a) * r * 2]);
        const nextA = ((i + 1) * Math.PI) / 3;
        centers.push([
          cx + (Math.cos(a) + Math.cos(nextA)) * r,
          cy + (Math.sin(a) + Math.sin(nextA)) * r,
        ]);
      }

      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 2.4 * u;
      ctx.globalAlpha = 0.85;
      for (const [x, y] of centers) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      ctx.arc(cx, cy, 5 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'metatron-cube': {
      const r = 56 * u;
      const nodes: [number, number][] = [[cx, cy]];
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        nodes.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        nodes.push([cx + Math.cos(a) * r * 2.25, cy + Math.sin(a) * r * 2.25]);
      }

      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 1.6 * u;
      ctx.globalAlpha = 0.65;
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 2.5 * u;
      for (const [nx, ny] of nodes) {
        ctx.beginPath();
        ctx.arc(nx, ny, 24 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'sri-mandala': {
      const outer = 185 * u;
      ctx.strokeStyle = p.subtle;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, outer, 0, Math.PI * 2);
      ctx.stroke();

      // 12 petal rays
      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 2 * u;
      for (let i = 0; i < 12; i += 1) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(a) * 145 * u,
          cy + Math.sin(a) * 145 * u,
          36 * u,
          a - 0.9,
          a + 0.9,
        );
        ctx.stroke();
      }

      // Concentric opposing triangles
      const radii = [150 * u, 112 * u, 74 * u];
      radii.forEach((rad, idx) => {
        ctx.strokeStyle = idx % 2 === 0 ? p.primary : p.secondary;
        ctx.lineWidth = 3 * u;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          for (let k = 0; k < 3; k += 1) {
            const ang = (k * 2 * Math.PI) / 3 + (dir * Math.PI) / 2;
            const px = cx + Math.cos(ang) * rad;
            const py = cy + Math.sin(ang) * rad;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      });

      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx, cy, 8 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'celestial-astrolabe': {
      [182, 146, 102, 54].forEach((rad, i) => {
        ctx.strokeStyle = i % 2 === 0 ? p.primary : p.subtle;
        ctx.lineWidth = (i === 0 ? 3 : 2) * u;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * u, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Off-center ecliptic ring
      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 2.5 * u;
      ctx.beginPath();
      ctx.arc(cx + 18 * u, cy - 22 * u, 118 * u, 0, Math.PI * 2);
      ctx.stroke();

      // Cardinal crosshairs & 45° ticks
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        const inner = i % 2 === 0 ? 34 * u : 132 * u;
        const outer = i % 2 === 0 ? 196 * u : 190 * u;
        ctx.strokeStyle = i % 2 === 0 ? p.primary : p.secondary;
        ctx.lineWidth = (i % 2 === 0 ? 2.4 : 1.5) * u;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.stroke();
      }

      // Crescent moon & stars
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx - 102 * u, cy - 102 * u, 18 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.bg;
      ctx.beginPath();
      ctx.arc(cx - 93 * u, cy - 108 * u, 16 * u, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      ctx.arc(cx + 124 * u, cy + 78 * u, 10 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'vesica-ouroboros': {
      ctx.strokeStyle = p.subtle;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, 188 * u, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 4 * u;
      ctx.beginPath();
      ctx.arc(cx - 56 * u, cy, 118 * u, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = p.secondary;
      ctx.beginPath();
      ctx.arc(cx + 56 * u, cy, 118 * u, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 160 * u);
      ctx.lineTo(cx, cy + 160 * u);
      ctx.stroke();

      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx, cy, 14 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bauhaus-arch': {
      // Sun disc
      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      ctx.arc(cx + 76 * u, cy - 86 * u, 54 * u, 0, Math.PI * 2);
      ctx.fill();

      // Tall arch silhouette
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx - 24 * u, cy - 24 * u, 104 * u, Math.PI, 0);
      ctx.lineTo(cx + 80 * u, cy + 160 * u);
      ctx.lineTo(cx - 128 * u, cy + 160 * u);
      ctx.closePath();
      ctx.fill();

      // Cutout arch window
      ctx.fillStyle = p.bg;
      ctx.beginPath();
      ctx.arc(cx - 24 * u, cy + 10 * u, 52 * u, Math.PI, 0);
      ctx.lineTo(cx + 28 * u, cy + 160 * u);
      ctx.lineTo(cx - 76 * u, cy + 160 * u);
      ctx.closePath();
      ctx.fill();

      // Horizon bar
      ctx.fillStyle = p.secondary;
      ctx.fillRect(72 * u, 396 * u, 368 * u, 14 * u);
      break;
    }

    case 'isometric-prism': {
      const r = 152 * u;
      const pts: [number, number][] = [];
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }

      // Top facet
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pts[5][0], pts[5][1]);
      ctx.lineTo(pts[0][0], pts[0][1]);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.closePath();
      ctx.fill();

      // Left facet
      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.lineTo(pts[4][0], pts[4][1]);
      ctx.lineTo(pts[5][0], pts[5][1]);
      ctx.closePath();
      ctx.fill();

      // Right facet
      ctx.fillStyle = p.subtle;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(pts[1][0], pts[1][1]);
      ctx.lineTo(pts[2][0], pts[2][1]);
      ctx.lineTo(pts[3][0], pts[3][1]);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p.bg;
      ctx.lineWidth = 4 * u;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      for (const idx of [1, 3, 5]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(pts[idx][0], pts[idx][1]);
        ctx.stroke();
      }
      break;
    }

    case 'concentric-orbit': {
      [182, 138, 94].forEach((rad, i) => {
        ctx.strokeStyle = i === 1 ? p.secondary : p.primary;
        ctx.lineWidth = (i === 0 ? 3 : 2) * u;
        ctx.beginPath();
        ctx.arc(cx, cy, rad * u, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Center core
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx, cy, 42 * u, 0, Math.PI * 2);
      ctx.fill();

      // Tilted ellipse ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.45);
      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.ellipse(0, 0, 198 * u, 66 * u, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Satellites
      ctx.fillStyle = p.secondary;
      ctx.beginPath();
      ctx.arc(cx + 128 * u, cy - 128 * u, 16 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.primary;
      ctx.beginPath();
      ctx.arc(cx - 94 * u, cy + 4 * u, 10 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'split-horizon': {
      const r = 160 * u;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Top half accent
      ctx.fillStyle = p.primary;
      ctx.fillRect(cx - r, cy - r, r * 2, r);

      // Bottom half striped bands
      ctx.fillStyle = p.secondary;
      for (let i = 0; i < 6; i += 1) {
        const y = cy + 14 * u + i * 26 * u;
        const h = Math.max(4, 16 - i * 2) * u;
        ctx.fillRect(cx - r, y, r * 2, h);
      }
      ctx.restore();

      ctx.strokeStyle = p.subtle;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 16 * u, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'symmetry-sigil': {
      const seed = hashSeed(seedText || 'LarpTag');
      const cells = 5;
      const cellSize = 56 * u;
      const gridSpan = cells * cellSize;
      const startX = cx - gridSpan / 2;
      const startY = cy - gridSpan / 2;

      ctx.strokeStyle = p.subtle;
      ctx.lineWidth = 2 * u;
      ctx.strokeRect(startX - 24 * u, startY - 24 * u, gridSpan + 48 * u, gridSpan + 48 * u);

      for (let row = 0; row < cells; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          const bit = (seed >> ((row * 3 + col) % 24)) & 1;
          const active = bit === 1 || (row === 2 && col === 2);
          if (!active) continue;
          ctx.fillStyle = (row + col) % 2 === 0 ? p.primary : p.secondary;
          const mirrorCol = cells - 1 - col;
          ctx.fillRect(
            startX + col * cellSize + 4 * u,
            startY + row * cellSize + 4 * u,
            cellSize - 8 * u,
            cellSize - 8 * u,
          );
          if (mirrorCol !== col) {
            ctx.fillRect(
              startX + mirrorCol * cellSize + 4 * u,
              startY + row * cellSize + 4 * u,
              cellSize - 8 * u,
              cellSize - 8 * u,
            );
          }
        }
      }
      break;
    }

    case 'diamond-crest': {
      const r = 176 * u;
      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 5 * u;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 2 * u;
      const r2 = 152 * u;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r2);
      ctx.lineTo(cx + r2, cy);
      ctx.lineTo(cx, cy + r2);
      ctx.lineTo(cx - r2, cy);
      ctx.closePath();
      ctx.stroke();

      const initials = getInitials(seedText);
      ctx.fillStyle = p.primary;
      ctx.font = `800 ${Math.round(118 * u)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, cx, cy + 6 * u);
      break;
    }

    case 'seal-ring':
    default: {
      ctx.strokeStyle = p.primary;
      ctx.lineWidth = 6 * u;
      ctx.beginPath();
      ctx.arc(cx, cy, 174 * u, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = p.secondary;
      ctx.lineWidth = 2 * u;
      ctx.setLineDash([8 * u, 8 * u]);
      ctx.beginPath();
      ctx.arc(cx, cy, 154 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const initials = getInitials(seedText);
      ctx.fillStyle = p.primary;
      ctx.font = `800 ${Math.round(136 * u)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, cx, cy + 6 * u);
      break;
    }
  }

  return canvas.toDataURL('image/png');
}
