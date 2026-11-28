import { API_BASE } from './config';
import { demoGuide } from './demoai';
import type { Category, RepairGuide } from './types';

/**
 * Client for the FixMate backend (Python serverless): POST /api/fix.
 * Every call is labelled honestly: 'live' when the endpoint answers,
 * 'demo' when the on-device guide generator does the work instead.
 */

async function postJson(path: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Backend answered ${res.status}`);
  return res.json() as Promise<unknown>;
}

export interface GuideResult {
  guide: RepairGuide;
  /** 'live' when the endpoint answered, 'demo' for the on-device generator. */
  source: 'live' | 'demo';
}

interface LiveGuidePayload {
  title?: string;
  description?: string;
  category?: Category;
  cause?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  time?: string;
  tools?: string[];
  parts?: string[];
  steps?: string[];
  safety?: string[];
  callAPro?: boolean;
  proReason?: string | null;
}

function isComplete(payload: LiveGuidePayload): boolean {
  return (
    typeof payload.title === 'string' &&
    payload.title.length > 0 &&
    Array.isArray(payload.steps) &&
    payload.steps.length > 0 &&
    Array.isArray(payload.safety) &&
    payload.safety.length > 0 &&
    Array.isArray(payload.tools) &&
    Array.isArray(payload.parts)
  );
}

/** Get a repair guide — live service when configured, demo generator otherwise. */
export async function getRepairGuide(
  description: string,
  category: Category | null,
  photoUri: string | null,
): Promise<GuideResult> {
  try {
    const data = (await postJson('/api/fix', { description, category })) as LiveGuidePayload;
    if (isComplete(data)) {
      return {
        guide: {
          id: `live-${Date.now().toString(36)}`,
          title: data.title ?? 'Repair guide',
          description,
          category: data.category ?? category ?? 'home',
          cause: data.cause ?? '',
          difficulty: data.difficulty ?? 'Medium',
          time: data.time ?? '30 min',
          tools: data.tools ?? [],
          parts: data.parts ?? [],
          steps: data.steps ?? [],
          safety: data.safety ?? [],
          callAPro: data.callAPro ?? false,
          proReason: data.proReason ?? null,
          photoKey: null,
          photoUri,
          isDemo: false,
          demoGenerated: false,
          createdAt: Date.now(),
        },
        source: 'live',
      };
    }
    throw new Error('Incomplete guide');
  } catch {
    return { guide: demoGuide({ description, category, photoUri }), source: 'demo' };
  }
}
