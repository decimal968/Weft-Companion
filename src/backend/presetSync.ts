import type { SpindleBackendAPI, UserPresetDTO } from '../shared/spindle';
import type { ChatState, ExtensionConfig, PresetSyncInfo, WeftVars } from '../shared/types';

export const SYNCABLE_WEFT_KEYS: Array<keyof WeftVars> = [
  'content_mode',
  'card_theme',
  'bubble_style',
  'pace',
  'reply_length',
  'paragraph_cap',
  'fall_speed',
  'intimacy_gate',
  'sex_pace',
  'surprise_chance',
  'dice_mode',
  'interrupt_rate',
  'backbone',
  'address_culture',
  'language',
  'system_mode',
  'anti_slop'
];

export function isWeftVarKey(key: string): key is keyof WeftVars {
  return (SYNCABLE_WEFT_KEYS as string[]).includes(key);
}

function looksLikeWeft(preset: UserPresetDTO): boolean {
  const vars = (preset.metadata?.promptVariables ?? {}) as Record<string, unknown>;
  return /weft/i.test(preset.name ?? '') || 'fall_speed' in vars || 'intimacy_gate' in vars || 'card_theme' in vars;
}

export async function resolveActivePreset(
  spindle: SpindleBackendAPI,
  chatId?: string,
  explicitPresetId?: string | null
): Promise<UserPresetDTO | null> {
  if (!spindle.presets) return null;
  try {
    if (explicitPresetId && spindle.presets.get) {
      const p = await spindle.presets.get(explicitPresetId);
      if (p) return p;
    }
    if (spindle.presets.getActive) {
      let active: any = null;
      try {
        active = await spindle.presets.getActive(chatId && chatId !== 'default' ? chatId : undefined);
      } catch {
        active = await spindle.presets.getActive();
      }
      if (!active) return null;
      const presetId = active.preset?.id ?? active.presetId ?? active.id;
      if (presetId && spindle.presets.get) {
        const full = await spindle.presets.get(presetId);
        if (full) return full;
      }
      if (active.preset) return active.preset as UserPresetDTO;
      if (active.id && active.name) return active as UserPresetDTO;
    }
  } catch (err) {
    spindle.log.warn('[Weft Companion] Could not resolve active preset:', err);
  }
  return null;
}

/**
 * How the companion cooperates with features the preset already runs. Purely informational: the companion
 * defers on its own (see preTurn.ts) and never edits the preset's tracker/relations/surprise/dice switches,
 * because it *reads* the <World_State> / <Relations> output those switches produce to build the cast.
 */
export function describePresetOverlaps(presetVars: Record<string, unknown>, config: ExtensionConfig): string[] {
  const notes: string[] = [];
  const v = (k: string) => String(presetVars[k] ?? 'off').toLowerCase();

  if (v('tracker_mode') !== 'off' && v('tracker_mode') !== '') {
    notes.push('tracker_mode is on: cast and clock are read from the reply, and the companion skips its own state snapshot.');
  } else if (config.features.postTurnStateEngine) {
    notes.push('tracker_mode is off: the cast only fills from <Relations> or manual entry, so add characters in the Cast tab.');
  }
  if (v('surprise') === 'on' || v('surprise') === 'true') {
    notes.push('Preset surprise is on: the companion does not roll its own Surprise Elements.');
  }
  if (v('dice_mode') === 'player' || v('dice_mode') === 'everyone') {
    notes.push(`Preset dice_mode=${v('dice_mode')}: the preset owns dice; the companion rolls nothing.`);
  } else if (v('dice_mode') === 'choices' && config.features.diceArbiter) {
    notes.push('dice_mode=choices: the companion rolls 1d20 when you tap a CYOA choice. If the preset already rolls for choices, turn off "Dice on tapped choices" in Director.');
  }
  return notes;
}

/** Pull live values from the active Weft preset into ChatState and return full sync status. */
export async function syncFromActivePreset(
  spindle: SpindleBackendAPI,
  state: ChatState,
  config: ExtensionConfig,
  explicitPresetId?: string | null
): Promise<PresetSyncInfo> {
  const preset = await resolveActivePreset(spindle, state.chatId, explicitPresetId);
  if (!preset) {
    const info: PresetSyncInfo = {
      connected: false,
      presetId: null,
      presetName: 'No active preset detected',
      isWeftPreset: false,
      presetVars: {},
      notes: []
    };
    state.presetSync = info;
    return info;
  }

  const rawVars = (preset.metadata?.promptVariables ?? {}) as Record<string, unknown>;
  const isWeftPreset = looksLikeWeft(preset);

  // Only a Weft preset is allowed to drive the chat's Weft vars (another preset's `language` etc. means something else).
  if (isWeftPreset) {
    const target = state.weftVars as unknown as Record<string, unknown>;
    for (const key of SYNCABLE_WEFT_KEYS) {
      const val = rawVars[key];
      if (val === undefined || val === null || val === '') continue;
      if (key === 'paragraph_cap') {
        const n = Number(val);
        if (Number.isFinite(n) && n > 0) target[key] = n;
      } else if (key === 'surprise_chance') {
        const n = Number(val);
        if (Number.isFinite(n)) target[key] = n > 1 ? n / 100 : n;
      } else {
        target[key] = String(val);
      }
    }
  }

  const info: PresetSyncInfo = {
    connected: true,
    presetId: preset.id,
    presetName: preset.name,
    isWeftPreset,
    presetVars: rawVars,
    notes: isWeftPreset ? describePresetOverlaps(rawVars, config) : []
  };
  state.presetSync = info;
  return info;
}

/** Write updated Weft variables to the active Lumiverse preset (two-way sync). Refuses non-Weft presets. */
export async function pushVarsToActivePreset(
  spindle: SpindleBackendAPI,
  state: ChatState,
  patch: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  if (!spindle.presets?.update) return { ok: false, error: 'Presets update API unavailable' };

  const safePatch: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) if (isWeftVarKey(k)) safePatch[k] = v;
  if (Object.keys(safePatch).length === 0) return { ok: true };

  let lastErr = 'unknown error';
  // Two attempts: the second re-reads the preset in case its cache_revision moved underneath us.
  for (let attempt = 0; attempt < 2; attempt++) {
    const preset = await resolveActivePreset(spindle, state.chatId, state.presetSync?.presetId);
    if (!preset) return { ok: false, error: 'Active preset not found' };
    if (!looksLikeWeft(preset)) return { ok: false, error: 'Active preset is not a Weft preset' };

    const currentMeta = preset.metadata ?? {};
    const currentVars = { ...(currentMeta.promptVariables ?? {}) } as Record<string, unknown>;
    const nextVars: Record<string, unknown> = { ...currentVars };
    for (const [k, v] of Object.entries(safePatch)) {
      // Keep the preset's own convention for surprise_chance (0-1 vs 0-100).
      if (k === 'surprise_chance' && typeof v === 'number' && Number(currentVars[k]) > 1) {
        nextVars[k] = Math.round(v * 100);
      } else {
        nextVars[k] = v;
      }
    }

    try {
      await spindle.presets.update(preset.id, {
        expected_cache_revision: preset.cache_revision,
        metadata: { ...currentMeta, promptVariables: nextVars }
      });
      return { ok: true };
    } catch (err: any) {
      lastErr = String(err?.message ?? err);
      spindle.log.warn('[Weft Companion] Failed to update preset variables:', err);
    }
  }
  return { ok: false, error: lastErr };
}
