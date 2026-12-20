import type { SpindleBackendAPI, UserPresetDTO } from '../../shared/spindle';
import type { PresetBridgeSnapshot } from '../../shared/types';
import { coercePresetVariableValue, extractPresetVariables } from './schema';

/**
 * Reads the active preset for a chat using verified `active.preset_id`
 * and extracts its live schema-driven variables.
 */
export async function getActivePresetSnapshot(
  spindle: SpindleBackendAPI,
  chatId?: string,
): Promise<PresetBridgeSnapshot> {
  if (!spindle.presets?.getActive || !spindle.presets?.get) {
    return {
      presetId: null,
      presetName: '',
      source: 'none',
      cacheRevision: null,
      variables: [],
      error: 'presets permission or API unavailable',
    };
  }

  try {
    const active = await spindle.presets.getActive(chatId);
    const presetId = active?.preset_id ?? null;
    if (!presetId) {
      return {
        presetId: null,
        presetName: '',
        source: active?.source ?? 'none',
        cacheRevision: null,
        variables: [],
      };
    }

    const preset = await spindle.presets.get(presetId);
    if (!preset) {
      return {
        presetId,
        presetName: '',
        source: active?.source ?? 'none',
        cacheRevision: null,
        variables: [],
        error: `Preset ${presetId} not found`,
      };
    }

    return {
      presetId: preset.id,
      presetName: preset.name,
      source: active?.source ?? 'chat',
      cacheRevision: preset.cache_revision,
      variables: extractPresetVariables(preset),
    };
  } catch (err) {
    return {
      presetId: null,
      presetName: '',
      source: 'none',
      cacheRevision: null,
      variables: [],
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Two-way preset variable update using `expected_cache_revision` optimistic concurrency
 * (with one automatic retry on revision conflict). Never touches display regexes or
 * auto-disables `tracker_mode` / `relations`.
 */
export async function updatePresetVariable(
  spindle: SpindleBackendAPI,
  presetId: string,
  blockId: string,
  varName: string,
  rawValue: unknown,
): Promise<{ ok: boolean; preset?: UserPresetDTO; error?: string }> {
  if (!spindle.presets?.get || !spindle.presets?.update) {
    return { ok: false, error: 'presets API unavailable' };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const preset = await spindle.presets.get(presetId);
    if (!preset) return { ok: false, error: `Preset ${presetId} not found` };

    const block = preset.prompt_order?.find((b) => b.id === blockId);
    const varDef = block?.variables?.find((v) => v.name === varName);
    if (!block || !varDef) {
      return { ok: false, error: `Variable ${varName} not found on block ${blockId}` };
    }

    const coerced = coercePresetVariableValue(varDef, rawValue);
    const prevPv = preset.metadata?.promptVariables ?? {};
    const nextPv: Record<string, Record<string, unknown>> = {
      ...prevPv,
      [blockId]: {
        ...(prevPv[blockId] ?? {}),
        [varName]: coerced,
      },
    };

    try {
      const updated = await spindle.presets.update(presetId, {
        expected_cache_revision: preset.cache_revision,
        metadata: {
          ...(preset.metadata ?? {}),
          promptVariables: nextPv,
        },
      });
      return { ok: true, preset: updated };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isRevisionConflict = /revision|conflict|409/i.test(msg);
      if (isRevisionConflict && attempt === 0) {
        continue;
      }
      return { ok: false, error: msg };
    }
  }

  return { ok: false, error: 'Failed to update preset after retry' };
}
