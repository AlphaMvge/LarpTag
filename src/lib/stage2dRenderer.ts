import type { ThemeDefinition } from '../types/card';

export type StageBackdropId =
  | 'rooftop-wall'
  | 'festival-dusk'
  | 'edit-suite'
  | 'canyon-drift'
  | 'neon-backstage'
  | 'skate-alley'
  | 'bonfire-woods'
  | 'studio-clean';

export type CharacterStanceId = 'chill' | 'action' | 'stage' | 'focused';

export type HeadStyleId =
  | 'beanie'
  | 'cap'
  | 'bucket'
  | 'hood'
  | 'waves'
  | 'buns'
  | 'fade'
  | 'mohawk';

export type EyewearId = 'none' | 'shades' | 'visor' | 'wire' | 'respirator';

export type OutfitId = 'hoodie' | 'bomber' | 'moto' | 'mesh' | 'vest' | 'stagewear';

export type PropId =
  | 'spray-can'
  | 'led-poi'
  | 'camera'
  | 'smoke'
  | 'controller'
  | 'drift-wheel'
  | 'mic'
  | 'vinyl'
  | 'none';

export type AtmosphereId =
  | 'clean'
  | 'smoke-haze'
  | 'paint-mist'
  | 'stage-beams'
  | 'embers'
  | 'scan-grid';

export type FramingId = 'full' | 'mid' | 'close';

export interface Stage2DConfig {
  backdrop: StageBackdropId;
  stance: CharacterStanceId;
  skinTone: string;
  headStyle: HeadStyleId;
  hairColor: string;
  eyewear: EyewearId;
  outfit: OutfitId;
  outfitPrimary: string;
  outfitAccent: string;
  prop: PropId;
  atmosphere: AtmosphereId;
  framing: FramingId;
}

export const STAGE_BACKDROPS: { id: StageBackdropId; label: string; vibe: string }[] = [
  { id: 'rooftop-wall', label: 'Rooftop Brick', vibe: 'Graffiti & skyline' },
  { id: 'festival-dusk', label: 'Festival Dusk', vibe: 'Stage & lasers' },
  { id: 'edit-suite', label: 'Edit Suite', vibe: 'Dual monitors & LED' },
  { id: 'canyon-drift', label: 'Canyon Switchback', vibe: 'Asphalt & guardrails' },
  { id: 'neon-backstage', label: 'Velvet Backstage', vibe: 'Club rail & spots' },
  { id: 'skate-alley', label: 'Concrete Alley', vibe: 'Ramp & streetlamp' },
  { id: 'bonfire-woods', label: 'Burn Clearing', vibe: 'Treeline & embers' },
  { id: 'studio-clean', label: 'Clean Studio', vibe: 'Synced theme gradient' },
];

export const CHARACTER_STANCES: { id: CharacterStanceId; label: string }[] = [
  { id: 'chill', label: 'Relaxed Lean' },
  { id: 'action', label: 'Wide Flow Stance' },
  { id: 'stage', label: 'Stage Presence' },
  { id: 'focused', label: 'Creator Tilt' },
];

export const HEAD_STYLES: { id: HeadStyleId; label: string }[] = [
  { id: 'beanie', label: 'Slouch Beanie' },
  { id: 'cap', label: 'Backwards Cap' },
  { id: 'bucket', label: 'Bucket Hat' },
  { id: 'hood', label: 'Hood Up' },
  { id: 'waves', label: 'Long Waves' },
  { id: 'buns', label: 'Space Buns' },
  { id: 'fade', label: 'Sharp Fade' },
  { id: 'mohawk', label: 'Textured Spikes' },
];

export const EYEWEAR_OPTIONS: { id: EyewearId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'shades', label: 'Dark Shades' },
  { id: 'visor', label: 'LED Visor' },
  { id: 'wire', label: 'Wire Frames' },
  { id: 'respirator', label: 'Paint Mask' },
];

export const OUTFIT_OPTIONS: { id: OutfitId; label: string }[] = [
  { id: 'hoodie', label: 'Oversized Hoodie' },
  { id: 'bomber', label: 'Flight Bomber' },
  { id: 'moto', label: 'Leather Moto' },
  { id: 'mesh', label: 'Rave Mesh & Tank' },
  { id: 'vest', label: 'Utility Vest' },
  { id: 'stagewear', label: 'Club Cut & Collar' },
];

export const PROP_OPTIONS: { id: PropId; label: string; tag: string }[] = [
  { id: 'spray-can', label: 'Spray Can', tag: 'Graffiti' },
  { id: 'led-poi', label: 'LED Flow Poi', tag: 'Flow Arts' },
  { id: 'camera', label: 'Cinema Rig', tag: 'Video / Photo' },
  { id: 'smoke', label: 'Ember & Smoke', tag: 'Session' },
  { id: 'controller', label: 'Pro Controller', tag: 'Gaming' },
  { id: 'drift-wheel', label: 'Drift Wheel', tag: 'Cars / Drift' },
  { id: 'mic', label: 'Stage Mic', tag: 'Host / Nightlife' },
  { id: 'vinyl', label: 'Deck & Crate', tag: 'DJ / Music' },
  { id: 'none', label: 'Hands Free', tag: 'Clean' },
];

export const ATMOSPHERE_OPTIONS: { id: AtmosphereId; label: string }[] = [
  { id: 'clean', label: 'Clean Air' },
  { id: 'smoke-haze', label: 'Smoke Haze' },
  { id: 'paint-mist', label: 'Paint Mist' },
  { id: 'stage-beams', label: 'Stage Beams' },
  { id: 'embers', label: 'Floating Sparks' },
  { id: 'scan-grid', label: 'Timecode Grid' },
];

export const SKIN_TONES = [
  '#F5D2B8',
  '#E4B48C',
  '#C98E63',
  '#A56B46',
  '#78482D',
  '#4E2E1D',
];

export const HAIR_COLORS = [
  '#151519',
  '#3A261B',
  '#9A5B2C',
  '#E0B866',
  '#B8254A',
  '#35A7C4',
];

export function createDefaultStageConfig(theme: ThemeDefinition): Stage2DConfig {
  return {
    backdrop: 'rooftop-wall',
    stance: 'chill',
    skinTone: SKIN_TONES[2],
    headStyle: 'beanie',
    hairColor: '#151519',
    eyewear: 'shades',
    outfit: 'hoodie',
    outfitPrimary: theme.surfaceBg,
    outfitAccent: theme.displayAccent,
    prop: 'spray-can',
    atmosphere: 'paint-mist',
    framing: 'full',
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  config: Stage2DConfig,
  theme: ThemeDefinition,
) {
  const accent = theme.displayAccent;
  const sec = theme.secondaryAccent;

  // Base sky/wall gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (config.backdrop === 'festival-dusk') {
    grad.addColorStop(0, '#160B28');
    grad.addColorStop(0.55, '#591D48');
    grad.addColorStop(1, '#140F1C');
  } else if (config.backdrop === 'canyon-drift') {
    grad.addColorStop(0, '#0D1322');
    grad.addColorStop(0.6, '#1E2A3F');
    grad.addColorStop(1, '#0A0D12');
  } else if (config.backdrop === 'edit-suite') {
    grad.addColorStop(0, '#090C12');
    grad.addColorStop(1, '#121824');
  } else if (config.backdrop === 'neon-backstage') {
    grad.addColorStop(0, '#180714');
    grad.addColorStop(0.6, '#280A20');
    grad.addColorStop(1, '#09080D');
  } else if (config.backdrop === 'bonfire-woods') {
    grad.addColorStop(0, '#071115');
    grad.addColorStop(0.65, '#0E2422');
    grad.addColorStop(1, '#0A100D');
  } else if (config.backdrop === 'skate-alley') {
    grad.addColorStop(0, '#16141A');
    grad.addColorStop(0.6, '#272022');
    grad.addColorStop(1, '#100F12');
  } else if (config.backdrop === 'studio-clean') {
    grad.addColorStop(0, theme.canvasBg);
    grad.addColorStop(1, theme.surfaceBg);
  } else {
    // rooftop-wall
    grad.addColorStop(0, '#0E131B');
    grad.addColorStop(0.55, '#192230');
    grad.addColorStop(1, '#0E1014');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (config.backdrop === 'rooftop-wall') {
    // City skyline silhouettes
    ctx.fillStyle = 'rgba(8, 10, 14, 0.72)';
    const buildings = [
      [12, 160, 56, 220],
      [76, 120, 48, 260],
      [134, 190, 62, 190],
      [336, 140, 58, 240],
      [404, 108, 66, 272],
      [478, 172, 52, 208],
    ];
    for (const [bx, by, bw, bh] of buildings) {
      ctx.fillRect(bx, by, bw, bh);
      // Tiny window dots
      ctx.fillStyle = 'rgba(255, 220, 140, 0.28)';
      for (let wy = by + 16; wy < 340; wy += 22) {
        for (let wx = bx + 10; wx < bx + bw - 12; wx += 16) {
          if ((wx + wy) % 3 === 0) ctx.fillRect(wx, wy, 5, 7);
        }
      }
      ctx.fillStyle = 'rgba(8, 10, 14, 0.72)';
    }
    // Brick parapet wall behind character
    ctx.fillStyle = '#20181A';
    ctx.fillRect(0, 355, w, 120);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1.5;
    for (let ry = 370; ry < 470; ry += 22) {
      ctx.beginPath();
      ctx.moveTo(0, ry);
      ctx.lineTo(w, ry);
      ctx.stroke();
    }
    // Subtle spray-paint throw-up shapes on brick
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(105, 412, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sec;
    ctx.beginPath();
    ctx.arc(430, 405, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Asphalt roof floor
    ctx.fillStyle = '#0D0E11';
    ctx.fillRect(0, 470, w, h - 470);
  } else if (config.backdrop === 'festival-dusk') {
    // Setting sun
    const sunGrad = ctx.createRadialGradient(w * 0.5, 310, 12, w * 0.5, 310, 160);
    sunGrad.addColorStop(0, 'rgba(255, 196, 86, 0.75)');
    sunGrad.addColorStop(0.5, 'rgba(244, 92, 124, 0.25)');
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 120, w, 340);

    // Stage truss & laser lines
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 3;
    ctx.strokeRect(86, 170, w - 172, 210);
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(110 + i * 64, 170);
      ctx.lineTo(w * 0.5 + (i - 2.5) * 95, 40);
      ctx.stroke();
    }
    // Horizon hill & crowd
    ctx.fillStyle = '#0D0A12';
    ctx.fillRect(0, 445, w, h - 445);
  } else if (config.backdrop === 'edit-suite') {
    // Acoustic wall grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 450);
      ctx.stroke();
    }
    // Dual edit monitor glow behind shoulder
    ctx.fillStyle = '#05070B';
    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 42, 225, 160, 105, 8);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, w - 202, 225, 160, 105, 8);
    ctx.fill();
    ctx.stroke();
    // Timeline bars on screens
    ctx.fillStyle = accent;
    ctx.fillRect(58, 285, 118, 8);
    ctx.fillStyle = sec;
    ctx.fillRect(58, 299, 86, 8);
    ctx.fillStyle = accent;
    ctx.fillRect(w - 186, 275, 105, 10);
    ctx.fillStyle = '#141822';
    ctx.fillRect(0, 468, w, h - 468);
  } else if (config.backdrop === 'canyon-drift') {
    // Distant ridge
    ctx.fillStyle = '#111622';
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.lineTo(130, 230);
    ctx.lineTo(280, 295);
    ctx.lineTo(420, 210);
    ctx.lineTo(w, 320);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    // Guardrail + road deck
    ctx.fillStyle = '#0D0F14';
    ctx.fillRect(0, 455, w, h - 455);
    ctx.strokeStyle = 'rgba(220,225,235,0.22)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.lineTo(w, 430);
    ctx.stroke();
    // Tail-light streak
    ctx.strokeStyle = '#FF334B88';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, 490);
    ctx.quadraticCurveTo(w * 0.5, 470, w - 20, 505);
    ctx.stroke();
  } else if (config.backdrop === 'neon-backstage') {
    // Vertical spotlight cones
    for (const sx of [130, 270, 410]) {
      const cone = ctx.createLinearGradient(sx, 0, sx, 520);
      cone.addColorStop(0, `${accent}44`);
      cone.addColorStop(1, 'transparent');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(sx - 12, 0);
      ctx.lineTo(sx + 12, 0);
      ctx.lineTo(sx + 95, 520);
      ctx.lineTo(sx - 95, 520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#0A080E';
    ctx.fillRect(0, 468, w, h - 468);
  } else if (config.backdrop === 'skate-alley') {
    // Curved quarter-pipe silhouette
    ctx.fillStyle = '#1E1D22';
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.quadraticCurveTo(90, 465, 210, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w, 330);
    ctx.quadraticCurveTo(w - 90, 465, w - 210, 470);
    ctx.lineTo(w, 470);
    ctx.closePath();
    ctx.fill();
    // Sodium streetlamp glow
    const lamp = ctx.createRadialGradient(84, 92, 6, 84, 92, 165);
    lamp.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    lamp.addColorStop(1, 'transparent');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, 260, 280);
    ctx.fillStyle = '#101014';
    ctx.fillRect(0, 468, w, h - 468);
  } else if (config.backdrop === 'bonfire-woods') {
    // Moon + pine silhouettes
    ctx.fillStyle = 'rgba(245, 242, 210, 0.85)';
    ctx.beginPath();
    ctx.arc(430, 88, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#071411';
    for (let tx = 10; tx < w; tx += 52) {
      const th = 140 + ((tx * 17) % 85);
      ctx.beginPath();
      ctx.moveTo(tx, 470);
      ctx.lineTo(tx + 28, 470 - th);
      ctx.lineTo(tx + 56, 470);
      ctx.closePath();
      ctx.fill();
    }
    const fireGlow = ctx.createRadialGradient(w * 0.5, 520, 12, w * 0.5, 500, 210);
    fireGlow.addColorStop(0, 'rgba(255, 130, 45, 0.35)');
    fireGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, 280, w, 340);
    ctx.fillStyle = '#080C0A';
    ctx.fillRect(0, 470, w, h - 470);
  } else {
    // studio-clean halo
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.42, 250);
    halo.addColorStop(0, `${accent}33`);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  config: Stage2DConfig,
  theme: ThemeDefinition,
) {
  ctx.save();
  ctx.translate(cx, baseY);

  // Subtle drop shadow on ground
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 186, 86, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyTilt = config.stance === 'focused' ? -0.05 : config.stance === 'chill' ? 0.03 : 0;
  const shoulderSpread = config.stance === 'action' ? 66 : config.stance === 'stage' ? 58 : 54;
  ctx.rotate(bodyTilt);

  // Legs / Pants
  const legSpread = config.stance === 'action' ? 28 : config.stance === 'stage' ? 18 : 14;
  ctx.fillStyle = '#171920';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;

  // Left leg
  drawRoundedRect(ctx, -38 - legSpread * 0.35, 62, 30, 114, 10);
  ctx.fill();
  ctx.stroke();
  // Right leg
  drawRoundedRect(ctx, 8 + legSpread * 0.35, 62, 30, 114, 10);
  ctx.fill();
  ctx.stroke();

  // Sneakers / Boots
  ctx.fillStyle = config.outfitAccent;
  drawRoundedRect(ctx, -44 - legSpread * 0.35, 166, 38, 18, 7);
  ctx.fill();
  drawRoundedRect(ctx, 6 + legSpread * 0.35, 166, 38, 18, 7);
  ctx.fill();

  // Torso / Outfit Layer
  ctx.fillStyle = config.outfitPrimary;
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2.2;

  if (config.outfit === 'mesh') {
    // Sleeveless top / strapped harness look
    drawRoundedRect(ctx, -42, -52, 84, 122, 16);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = config.outfitAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -52);
    ctx.lineTo(24, 50);
    ctx.moveTo(24, -52);
    ctx.lineTo(-24, 50);
    ctx.stroke();
  } else if (config.outfit === 'moto' || config.outfit === 'bomber') {
    drawRoundedRect(ctx, -shoulderSpread, -54, shoulderSpread * 2, 126, 20);
    ctx.fill();
    ctx.stroke();
    // Inner shirt V
    ctx.fillStyle = '#111216';
    ctx.beginPath();
    ctx.moveTo(-18, -54);
    ctx.lineTo(18, -54);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    // Accent stripes on sleeves/lapel
    ctx.fillStyle = config.outfitAccent;
    ctx.fillRect(-shoulderSpread + 6, -12, 8, 66);
    ctx.fillRect(shoulderSpread - 14, -12, 8, 66);
  } else if (config.outfit === 'vest') {
    drawRoundedRect(ctx, -50, -54, 100, 126, 18);
    ctx.fill();
    ctx.stroke();
    // Utility pockets
    ctx.fillStyle = config.outfitAccent;
    drawRoundedRect(ctx, -38, 8, 28, 30, 5);
    ctx.fill();
    drawRoundedRect(ctx, 10, 8, 28, 30, 5);
    ctx.fill();
  } else if (config.outfit === 'stagewear') {
    drawRoundedRect(ctx, -46, -54, 92, 126, 18);
    ctx.fill();
    ctx.stroke();
    // High collar & metallic trim
    ctx.fillStyle = config.outfitAccent;
    ctx.fillRect(-20, -60, 40, 12);
    ctx.fillRect(-4, -44, 8, 96);
  } else {
    // Oversized Hoodie
    drawRoundedRect(ctx, -shoulderSpread, -54, shoulderSpread * 2, 130, 24);
    ctx.fill();
    ctx.stroke();
    // Kangaroo pocket & drawstrings
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    drawRoundedRect(ctx, -32, 22, 64, 38, 10);
    ctx.fill();
    ctx.strokeStyle = config.outfitAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -46);
    ctx.lineTo(-14, -6);
    ctx.moveTo(12, -46);
    ctx.lineTo(14, -6);
    ctx.stroke();
  }

  // Arms
  ctx.fillStyle = config.outfit === 'mesh' ? config.skinTone : config.outfitPrimary;
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;

  // Left arm (relaxed or raised slightly)
  ctx.save();
  ctx.translate(-shoulderSpread + 6, -42);
  ctx.rotate(config.stance === 'action' ? 0.34 : 0.14);
  drawRoundedRect(ctx, -14, 0, 26, 92, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = config.skinTone;
  ctx.beginPath();
  ctx.arc(-1, 94, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Right arm (holding prop)
  ctx.save();
  ctx.translate(shoulderSpread - 6, -42);
  ctx.rotate(config.prop !== 'none' ? -0.52 : -0.14);
  drawRoundedRect(ctx, -12, 0, 26, 92, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = config.skinTone;
  ctx.beginPath();
  ctx.arc(1, 94, 11, 0, Math.PI * 2);
  ctx.fill();

  // Held Prop anchored to right hand
  drawProp(ctx, 2, 94, config, theme);
  ctx.restore();

  // Neck & Head
  ctx.fillStyle = config.skinTone;
  drawRoundedRect(ctx, -12, -80, 24, 30, 8);
  ctx.fill();

  // Hood back if hood/hoodie
  if (config.headStyle === 'hood') {
    ctx.fillStyle = config.outfitPrimary;
    ctx.beginPath();
    ctx.arc(0, -110, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = config.outfitAccent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Hair back layer for long waves
  if (config.headStyle === 'waves') {
    ctx.fillStyle = config.hairColor;
    drawRoundedRect(ctx, -44, -144, 88, 108, 28);
    ctx.fill();
  }

  // Face
  ctx.fillStyle = config.skinTone;
  drawRoundedRect(ctx, -33, -146, 66, 76, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle expressive eyes & brow
  ctx.fillStyle = '#141519';
  ctx.beginPath();
  ctx.arc(-13, -108, 3.6, 0, Math.PI * 2);
  ctx.arc(13, -108, 3.6, 0, Math.PI * 2);
  ctx.fill();
  // Confident smirk
  ctx.strokeStyle = 'rgba(20,21,25,0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-7, -86);
  ctx.quadraticCurveTo(2, -82, 10, -87);
  ctx.stroke();

  // Eyewear / Mask
  if (config.eyewear === 'shades') {
    ctx.fillStyle = '#0B0C10';
    ctx.strokeStyle = config.outfitAccent;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -31, -118, 28, 18, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, 3, -118, 28, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-3, -112, 6, 3);
  } else if (config.eyewear === 'visor') {
    ctx.fillStyle = `${config.outfitAccent}DD`;
    drawRoundedRect(ctx, -34, -120, 68, 20, 6);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFFAA';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (config.eyewear === 'wire') {
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-14, -108, 11, 0, Math.PI * 2);
    ctx.arc(14, -108, 11, 0, Math.PI * 2);
    ctx.moveTo(-3, -108);
    ctx.lineTo(3, -108);
    ctx.stroke();
  } else if (config.eyewear === 'respirator') {
    ctx.fillStyle = '#161920';
    ctx.strokeStyle = config.outfitAccent;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -26, -98, 52, 28, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B303D';
    ctx.beginPath();
    ctx.arc(-16, -84, 8, 0, Math.PI * 2);
    ctx.arc(16, -84, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Headwear / Hair Front
  ctx.fillStyle = config.hairColor;
  if (config.headStyle === 'beanie') {
    ctx.beginPath();
    ctx.arc(0, -134, 38, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = config.outfitAccent;
    drawRoundedRect(ctx, -38, -138, 76, 16, 6);
    ctx.fill();
  } else if (config.headStyle === 'cap') {
    ctx.beginPath();
    ctx.arc(0, -134, 37, Math.PI, 0);
    ctx.fill();
    // Backwards brim
    ctx.fillStyle = config.outfitAccent;
    drawRoundedRect(ctx, -48, -134, 34, 10, 4);
    ctx.fill();
  } else if (config.headStyle === 'bucket') {
    ctx.fillStyle = config.outfitAccent;
    ctx.beginPath();
    ctx.arc(0, -134, 36, Math.PI, 0);
    ctx.fill();
    drawRoundedRect(ctx, -48, -135, 96, 13, 6);
    ctx.fill();
  } else if (config.headStyle === 'buns') {
    ctx.beginPath();
    ctx.arc(-32, -150, 16, 0, Math.PI * 2);
    ctx.arc(32, -150, 16, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, -34, -150, 68, 20, 10);
    ctx.fill();
  } else if (config.headStyle === 'mohawk') {
    ctx.beginPath();
    ctx.moveTo(-14, -142);
    ctx.lineTo(-8, -178);
    ctx.lineTo(0, -158);
    ctx.lineTo(8, -182);
    ctx.lineTo(16, -142);
    ctx.closePath();
    ctx.fill();
  } else if (config.headStyle === 'waves') {
    drawRoundedRect(ctx, -36, -152, 72, 24, 12);
    ctx.fill();
  } else if (config.headStyle === 'fade') {
    drawRoundedRect(ctx, -33, -152, 66, 18, 9);
    ctx.fill();
  }

  ctx.restore();
}

function drawProp(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  config: Stage2DConfig,
  theme: ThemeDefinition,
) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(0.5); // counter-rotate arm angle slightly

  const acc = config.outfitAccent || theme.displayAccent;
  if (config.prop === 'spray-can') {
    // Can body
    ctx.fillStyle = '#D4D4D8';
    drawRoundedRect(ctx, -10, -28, 22, 42, 4);
    ctx.fill();
    ctx.fillStyle = acc;
    ctx.fillRect(-10, -12, 22, 16);
    // Nozzle + spray cone
    ctx.fillStyle = '#18181B';
    ctx.fillRect(-3, -34, 8, 6);
    const mist = ctx.createRadialGradient(2, -46, 2, 2, -54, 34);
    mist.addColorStop(0, `${acc}AA`);
    mist.addColorStop(1, 'transparent');
    ctx.fillStyle = mist;
    ctx.beginPath();
    ctx.arc(2, -52, 34, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.prop === 'led-poi') {
    // Glowing poi tether & orb trail
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(36, 48);
    ctx.stroke();

    ctx.strokeStyle = `${acc}99`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(6, 8, 52, -0.4, 1.8);
    ctx.stroke();

    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(36, 48, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.prop === 'camera') {
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = '#71717A';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -18, -14, 42, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(6, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(6, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.prop === 'smoke') {
    // Hand-rolled + ember + smoke curl
    ctx.strokeStyle = '#F4F4F5';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26, -12);
    ctx.stroke();
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(27, -12, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(228,228,231,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, -18);
    ctx.bezierCurveTo(18, -38, 42, -52, 26, -78);
    ctx.stroke();
  } else if (config.prop === 'controller') {
    ctx.fillStyle = '#18181B';
    ctx.strokeStyle = acc;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -20, -10, 42, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(10, 2, 3.5, 0, Math.PI * 2);
    ctx.arc(-8, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.prop === 'drift-wheel') {
    ctx.strokeStyle = '#27272A';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(14, 6, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = acc;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -14);
    ctx.lineTo(14, -8);
    ctx.stroke();
  } else if (config.prop === 'mic') {
    ctx.fillStyle = '#27272A';
    ctx.fillRect(-3, -6, 6, 28);
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(0, -14, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (config.prop === 'vinyl') {
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(16, 4, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3F3F46';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(16, 4, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphere(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  config: Stage2DConfig,
  theme: ThemeDefinition,
) {
  const acc = config.outfitAccent || theme.displayAccent;
  ctx.save();
  if (config.atmosphere === 'smoke-haze') {
    const haze = ctx.createLinearGradient(0, h * 0.55, 0, h);
    haze.addColorStop(0, 'transparent');
    haze.addColorStop(0.5, 'rgba(226, 232, 240, 0.14)');
    haze.addColorStop(1, 'rgba(15, 23, 42, 0.35)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
  } else if (config.atmosphere === 'paint-mist') {
    for (let i = 0; i < 24; i++) {
      const px = ((i * 89) % (w - 40)) + 20;
      const py = ((i * 137) % (h - 60)) + 30;
      const pr = (i % 4) + 1.5;
      ctx.fillStyle = i % 2 === 0 ? `${acc}55` : `${theme.secondaryAccent}44`;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (config.atmosphere === 'stage-beams') {
    ctx.strokeStyle = `${acc}40`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(w, 290);
    ctx.moveTo(w, 60);
    ctx.lineTo(0, 320);
    ctx.stroke();
  } else if (config.atmosphere === 'embers') {
    for (let i = 0; i < 22; i++) {
      const px = ((i * 113) % (w - 30)) + 15;
      const py = ((i * 71) % (h - 50)) + 25;
      ctx.fillStyle = i % 3 === 0 ? '#FBBF24AA' : '#FB718588';
      ctx.beginPath();
      ctx.arc(px, py, (i % 3) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (config.atmosphere === 'scan-grid') {
    ctx.strokeStyle = `${acc}22`;
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function renderStage2DToCanvas(
  canvas: HTMLCanvasElement,
  config: Stage2DConfig,
  theme: ThemeDefinition,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  drawBackdrop(ctx, w, h, config, theme);

  ctx.save();
  if (config.framing === 'close') {
    ctx.translate(w * 0.5, h * 0.58);
    ctx.scale(1.52, 1.52);
    ctx.translate(-w * 0.5, -h * 0.38);
  } else if (config.framing === 'mid') {
    ctx.translate(w * 0.5, h * 0.55);
    ctx.scale(1.22, 1.22);
    ctx.translate(-w * 0.5, -h * 0.45);
  }
  drawCharacter(ctx, w * 0.5, h * 0.58, config, theme);
  ctx.restore();

  drawAtmosphere(ctx, w, h, config, theme);
}

export function renderStage2DDataUrl(
  config: Stage2DConfig,
  theme: ThemeDefinition,
  width = 540,
  height = 640,
): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  renderStage2DToCanvas(canvas, config, theme);
  return canvas.toDataURL('image/jpeg', 0.88);
}
