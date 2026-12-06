import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import Stripe from 'stripe';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback signing key when neither PLUS_SIGNING_SECRET nor STRIPE_SECRET_KEY is configured
const FALLBACK_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningKey(): string {
  if (process.env.PLUS_SIGNING_SECRET && process.env.PLUS_SIGNING_SECRET.trim().length > 0) {
    return process.env.PLUS_SIGNING_SECRET.trim();
  }
  if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.trim().length > 0) {
    return crypto
      .createHash('sha256')
      .update(`${process.env.STRIPE_SECRET_KEY.trim()}:lorecard-plus-v1`)
      .digest('hex');
  }
  return FALLBACK_SIGNING_SECRET;
}

interface PlusPayload {
  id: string;
  plan: 'supporter_once' | 'creator_monthly';
  issuedAt: number;
  expiresAt: number | null;
}

function signPlusPass(payload: PlusPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningKey()).update(encoded).digest('base64url');
  return `LTPLUS.${encoded}.${sig}`;
}

function verifyPlusPass(token: unknown): PlusPayload | null {
  if (typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3 || (parts[0] !== 'LTPLUS' && parts[0] !== 'LCPLUS')) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PlusPayload;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.issuedAt !== 'number') {
      return null;
    }
    if (parsed.plan !== 'supporter_once' && parsed.plan !== 'creator_monthly') {
      return null;
    }
    if (parsed.expiresAt !== null && Date.now() > parsed.expiresAt) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function getAppOrigin(req: Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl.startsWith('http') && !envUrl.includes('MY_APP_URL')) {
    return envUrl.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Lightweight in-memory rate limit for free-tier AI copy suggestions
const freeAiBuckets = new Map<string, { count: number; resetAt: number }>();
const FREE_AI_HOURLY_LIMIT = 15;

function checkAiRateLimit(ip: string, isPlus: boolean): boolean {
  if (isPlus) return true;
  const now = Date.now();
  const entry = freeAiBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    freeAiBuckets.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  if (entry.count >= FREE_AI_HOURLY_LIMIT) {
    return false;
  }
  entry.count += 1;
  return true;
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.get('/api/billing/status', (_req: Request, res: Response) => {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const stripeConfigured = Boolean(stripeKey && stripeKey.trim().length > 0 && !stripeKey.includes('YOUR_'));
  res.json({
    stripeConfigured,
    plans: [
      {
        id: 'supporter_once',
        name: 'Supporter Pass',
        priceLabel: '$4.99',
        cadence: 'one-time',
        description: 'Unlock 4K watermark-free 300-DPI exports, Poster Art Lab studio grades, custom 5-color palette overrides, foil borders, custom /card/slug URLs, and unlimited AI lore remixes forever.',
      },
      {
        id: 'creator_monthly',
        name: 'Creator Pass',
        priceLabel: '$2.99',
        cadence: 'per month',
        description: 'Every LarpTag Plus studio finish, 4K export, and unlimited AI lore remix on an easy monthly pass.',
      },
    ],
  });
});

app.post('/api/billing/create-checkout', async (req: Request, res: Response) => {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeKey) {
    res.status(503).json({
      error: 'Live payments are not enabled yet. Add STRIPE_SECRET_KEY in Settings -> Secrets to start accepting LarpTag Plus upgrades.',
    });
    return;
  }

  const body = req.body as { planId?: unknown; returnCardId?: unknown };
  const planId = body?.planId === 'creator_monthly' ? 'creator_monthly' : 'supporter_once';
  const rawCardId = typeof body?.returnCardId === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(body.returnCardId)
    ? body.returnCardId
    : '';

  try {
    const stripe = new Stripe(stripeKey);
    const origin = getAppOrigin(req);
    const cardParam = rawCardId ? `&card=${encodeURIComponent(rawCardId)}` : '';

    const session = await stripe.checkout.sessions.create({
      mode: planId === 'creator_monthly' ? 'subscription' : 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: planId === 'creator_monthly' ? 299 : 499,
            ...(planId === 'creator_monthly' ? { recurring: { interval: 'month' } } : {}),
            product_data: {
              name: planId === 'creator_monthly' ? 'LarpTag Plus — Creator Pass' : 'LarpTag Plus — Lifetime Supporter Pass',
              description: '4K watermark-free poster exports, Poster Art Lab filters, custom palette overrides, vanity URLs, and unlimited AI lore remixes.',
            },
          },
        },
      ],
      metadata: { planId },
      success_url: `${origin}/?checkout_session_id={CHECKOUT_SESSION_ID}${cardParam}`,
      cancel_url: `${origin}/?checkout_cancelled=1${cardParam}`,
    });

    res.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to start checkout session.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/billing/verify-session', async (req: Request, res: Response) => {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!stripeKey) {
    res.status(503).json({ error: 'Stripe is not configured on this server.' });
    return;
  }

  const body = req.body as { sessionId?: unknown };
  if (typeof body?.sessionId !== 'string' || body.sessionId.trim().length < 10 || body.sessionId.length > 200) {
    res.status(400).json({ error: 'Invalid checkout session ID.' });
    return;
  }

  try {
    const stripe = new Stripe(stripeKey);
    const session = await stripe.checkout.sessions.retrieve(body.sessionId.trim());
    const isPaid = session.payment_status === 'paid' || session.status === 'complete';
    if (!isPaid) {
      res.status(402).json({ error: 'Checkout session has not completed payment yet.' });
      return;
    }

    const plan = session.metadata?.planId === 'creator_monthly' ? 'creator_monthly' : 'supporter_once';
    const now = Date.now();
    const expiresAt = plan === 'creator_monthly' ? now + 35 * 24 * 60 * 60 * 1000 : null;
    const passCode = signPlusPass({
      id: session.id.slice(-12),
      plan,
      issuedAt: now,
      expiresAt,
    });

    res.json({
      valid: true,
      passCode,
      plan,
      expiresAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to verify checkout session.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/billing/verify-pass', (req: Request, res: Response) => {
  const body = req.body as { passCode?: unknown };
  const payload = verifyPlusPass(body?.passCode);
  if (!payload) {
    res.status(401).json({ valid: false, error: 'That Plus Pass code is invalid or expired.' });
    return;
  }
  res.json({
    valid: true,
    plan: payload.plan,
    expiresAt: payload.expiresAt,
  });
});

app.post('/api/ai/suggest-copy', async (req: Request, res: Response) => {
  const ai = createAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Check Settings -> Secrets to enable AI lore suggestions.',
    });
    return;
  }

  const body = req.body as {
    vibesText?: unknown;
    displayName?: unknown;
    themeName?: unknown;
    plusPassCode?: unknown;
  };

  const vibesText = typeof body?.vibesText === 'string' ? body.vibesText.trim().slice(0, 600) : '';
  const displayName = typeof body?.displayName === 'string' ? body.displayName.trim().slice(0, 40) : 'Traveler';
  const themeName = typeof body?.themeName === 'string' ? body.themeName.trim().slice(0, 40) : 'Gilded Nocturne';

  if (vibesText.length < 4) {
    res.status(400).json({ error: 'Write a quick sentence about your vibe or interests first.' });
    return;
  }

  const plusPayload = verifyPlusPass(body?.plusPassCode);
  const clientIp = req.ip || 'unknown';
  if (!checkAiRateLimit(clientIp, Boolean(plusPayload))) {
    res.status(429).json({
      error: 'Hourly free AI lore suggestion limit reached. Upgrade to LarpTag Plus for unlimited remixes, or customize the fields directly.',
    });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Write gritty, funny, grounded "unprofessional online resume" card copy for real-world creative & subculture friends (people into graffiti, smoking, video editing, nightlife/stage performance, gaming, adrenaline/drifting, flow arts, festivals, and tight-knit online communities).
Person name: ${displayName}
Selected visual theme: ${themeName}
User's rough vibe/interests: ${vibesText}

CRITICAL: Do NOT invent fantasy magic spells, medieval RPG powers, wizards, or mana. Keep "powers" strictly real-world trademarks, street/creative skills, or funny crew habits (e.g. "Frame-Accurate Premiere Cuts at 3 AM", "Rolling Clean in a Moving Car", "Reading Festival Crowd Flow"). Match this structure cleanly: epithet (short real-world lane/role), archetype (craft/scene), alignment (crew role like Late-Night Regular / Host / Silent Builder / Chaos Catalyst), quote, personality intro + 5 traits, 4 trademarks/real-world skills (short title + 1-sentence description), crew mascot/vibe (name, 3 dot-separated vibe words, 1-sentence blurb), 5 strengths, 4 relatable quirks/weaknesses, reputation quote + note, 3 late-night 2 AM/3 AM activities, 4 music genres + soundtrack blurb, 4 sensory scents, 4 pocket carry items + short note, 2 short summary paragraphs, community/chaos/loyalty stats, and a closing footer quote.`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            epithet: { type: Type.STRING },
            archetype: { type: Type.STRING },
            alignment: { type: Type.STRING },
            quote: { type: Type.STRING },
            personalityIntro: { type: Type.STRING },
            personalityTraits: { type: Type.ARRAY, items: { type: Type.STRING } },
            powers: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
              },
            },
            animalName: { type: Type.STRING },
            animalVibeWords: { type: Type.STRING },
            animalDescription: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            reputationQuote: { type: Type.STRING },
            reputationNote: { type: Type.STRING },
            lateNightItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            playlistGenres: { type: Type.ARRAY, items: { type: Type.STRING } },
            playlistBlurb: { type: Type.STRING },
            scents: { type: Type.ARRAY, items: { type: Type.STRING } },
            inventoryItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            inventoryNoteTitle: { type: Type.STRING },
            inventoryNoteBody: { type: Type.STRING },
            summaryParagraphs: { type: Type.ARRAY, items: { type: Type.STRING } },
            classification: { type: Type.STRING },
            threatLevel: { type: Type.STRING },
            friendshipLevel: { type: Type.STRING },
            customStatLabel: { type: Type.STRING },
            customStatValue: { type: Type.STRING },
            footerQuote: { type: Type.STRING },
          },
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    res.json({ suggestion: parsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate lore suggestions.';
    const status = message.includes('PERMISSION_DENIED') || message.includes('API_KEY') ? 403 : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`LarpTag server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
