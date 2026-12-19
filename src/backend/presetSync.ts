import type { SpindleBackendAPI, UserPresetDTO } from '../shared/spindle';
import type { ChatState, ExtensionConfig, PresetConflict, PresetSyncInfo, WeftVars } from '../shared/types';

const SYNCABLE_WEFT_KEYS: Array<keyof WeftVars> = [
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

/** Detect overlaps between Weft Slow Burn's static presetVariables and Weft Companion's active modules. */
export function detectPresetConflicts(
  presetVars: Record<string, unknown>,
  config: ExtensionConfig
): PresetConflict[] {
  const conflicts: PresetConflict[] = [];

  if (config.features.postTurnStateEngine) {
    const tm = String(presetVars.tracker_mode ?? 'off').toLowerCase();
    if (tm !== 'off' && tm !== '') {
      conflicts.push({
        key: 'tracker_mode',
        presetValue: tm,
        recommendedValue: 'off',
        reason: 'Companion tracks World State externally; leaving tracker_mode on duplicates state output and costs tokens.'
      });
    }
    const rel = String(presetVars.relations ?? 'off').toLowerCase();
    if (rel === 'show' || rel === 'on') {
      conflicts.push({
        key: 'relations',
        presetValue: rel,
        recommendedValue: 'off',
        reason: 'Companion already maintains Relations & exact <ra> address forms in the sidebar and post-history snapshot.'
      });
    }
  }

  if (config.features.surpriseRoller) {
    const surp = String(presetVars.surprise ?? 'off').toLowerCase();
    if (surp === 'on' || surp === 'true') {
      conflicts.push({
        key: 'surprise',
        presetValue: surp,
        recommendedValue: 'off',
        reason: 'Companion rolls Surprise Elements on demand during intimate scenes; keeping static surprise on causes double cues.'
      });
    }
  }

  if (config.features.diceArbiter) {
    const dm = String(presetVars.dice_mode ?? 'off').toLowerCase();
    if (dm === 'player' || dm === 'everyone') {
      conflicts.push({
        key: 'dice_mode',
        presetValue: dm,
        recommendedValue: 'off',
        reason: 'Companion rolls 1d20 + Weft modifiers via Decision Model; static dice_mode in the preset can trigger duplicate rolls.'
      });
    }
  }

  return conflicts;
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
      hasBackup: false,
      presetVars: {},
      conflicts: []
    };
    state.presetSync = info;
    return info;
  }

  const rawVars = (preset.metadata?.promptVariables ?? {}) as Record<string, unknown>;
  const isWeftPreset =
    /weft/i.test(preset.name ?? '') ||
    'fall_speed' in rawVars ||
    'intimacy_gate' in rawVars ||
    'card_theme' in rawVars;

  // Pull synced Weft variables directly from the preset so the preset is the single source of truth
  for (const key of SYNCABLE_WEFT_KEYS) {
    if (rawVars[key] !== undefined && rawVars[key] !== null && rawVars[key] !== '') {
      const val = rawVars[key];
      if (key === 'paragraph_cap') {
        const n = Number(val);
        if (!Number.isNaN(n) && n > 0) state.weftVars.paragraph_cap = n;
      } else if (key === 'surprise_chance') {
        const n = Number(val);
        if (!Number.isNaN(n)) state.weftVars.surprise_chance = n > 1 ? n / 100 : n;
      } else {
        (state.weftVars as Record<string, unknown>)[key] = String(val);
      }
    }
  }

  let hasBackup = false;
  try {
    await spindle.storage.read(`preset_backups/${preset.id}.json`);
    hasBackup = true;
  } catch {
    hasBackup = false;
  }

  const info: PresetSyncInfo = {
    connected: true,
    presetId: preset.id,
    presetName: preset.name,
    isWeftPreset,
    hasBackup,
    presetVars: rawVars,
    conflicts: isWeftPreset ? detectPresetConflicts(rawVars, config) : []
  };
  state.presetSync = info;
  return info;
}

/** Write updated Weft variables directly back to the active Lumiverse preset (two-way sync). */
export async function pushVarsToActivePreset(
  spindle: SpindleBackendAPI,
  state: ChatState,
  patch: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  if (!spindle.presets?.update) return { ok: false, error: 'Presets update API unavailable' };
  const preset = await resolveActivePreset(spindle, state.chatId, state.presetSync?.presetId);
  if (!preset) return { ok: false, error: 'Active preset not found' };

  const currentMeta = preset.metadata ?? {};
  const currentVars = { ...(currentMeta.promptVariables ?? {}) };

  // Only write keys that exist on the preset (Lumiverse prunes unknown keys anyway) or safe patch keys
  const nextVars: Record<string, unknown> = { ...currentVars };
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'surprise_chance' && typeof v === 'number' && typeof currentVars[k] === 'number' && Number(currentVars[k]) > 1) {
      nextVars[k] = Math.round(v * 100);
    } else {
      nextVars[k] = v;
    }
  }

  try {
    await spindle.presets.update(preset.id, {
      expected_cache_revision: preset.cache_revision,
      metadata: {
        ...currentMeta,
        promptVariables: nextVars
      }
    });
    return { ok: true };
  } catch (err: any) {
    spindle.log.warn('[Weft Companion] Failed to update preset variables:', err);
    return { ok: false, error: String(err?.message ?? err) };
  }
}

/** 1-Click Zero-Conflict Merge: backs up original preset variables and disables conflicting static flags. */
export async function optimizePresetForCompanion(
  spindle: SpindleBackendAPI,
  state: ChatState,
  config: ExtensionConfig
): Promise<{ ok: boolean; applied: string[]; error?: string }> {
  const preset = await resolveActivePreset(spindle, state.chatId, state.presetSync?.presetId);
  if (!preset) return { ok: false, applied: [], error: 'No active preset found' };

  const rawVars = (preset.metadata?.promptVariables ?? {}) as Record<string, unknown>;
  const conflicts = detectPresetConflicts(rawVars, config);
  if (conflicts.length === 0) return { ok: true, applied: [] };

  // Save backup once before modifying
  try {
    await spindle.storage.read(`preset_backups/${preset.id}.json`);
  } catch {
    await spindle.storage.write(`preset_backups/${preset.id}.json`, JSON.stringify(rawVars, null, 2));
  }

  const patch: Record<string, unknown> = {};
  const applied: string[] = [];
  for (const c of conflicts) {
    patch[c.key] = c.recommendedValue;
    applied.push(`${c.key} -> ${c.recommendedValue}`);
  }

  const res = await pushVarsToActivePreset(spindle, state, patch);
  if (!res.ok) return { ok: false, applied: [], error: res.error };
  await syncFromActivePreset(spindle, state, config, preset.id);
  return { ok: true, applied };
}

/** Restore the backed-up original Weft preset variables. */
export async function restorePresetBackup(
  spindle: SpindleBackendAPI,
  state: ChatState,
  config: ExtensionConfig
): Promise<{ ok: boolean; error?: string }> {
  const preset = await resolveActivePreset(spindle, state.chatId, state.presetSync?.presetId);
  if (!preset) return { ok: false, error: 'No active preset found' };
  try {
    const raw = await spindle.storage.read(`preset_backups/${preset.id}.json`);
    const backupVars = JSON.parse(raw) as Record<string, unknown>;
    const res = await pushVarsToActivePreset(spindle, state, backupVars);
    if (!res.ok) return res;
    await syncFromActivePreset(spindle, state, config, preset.id);
    return { ok: true };
  } catch {
    return { ok: false, error: 'No preset backup found' };
  }
}
