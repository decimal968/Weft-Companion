import type { PromptVariableDefDTO, UserPresetDTO } from '../../shared/spindle';
import type { PresetVariableInfo } from '../../shared/types';

/**
 * Coerces a value strictly according to Weft Slow Burn v1.3.0 / Lumiverse Spindle variable rules:
 * - `switch`: numeric `0` or `1` (NEVER boolean)
 * - `slider`: clamped number honoring `min`, `max`, `step`
 * - `select`: validated against `options[].id`
 * - `text` / `textarea`: string
 */
export function coercePresetVariableValue(
  def: PromptVariableDefDTO,
  rawValue: unknown,
): unknown {
  switch (def.type) {
    case 'switch': {
      if (typeof rawValue === 'boolean') return rawValue ? 1 : 0;
      if (typeof rawValue === 'number') return rawValue > 0 ? 1 : 0;
      if (typeof rawValue === 'string') {
        const lower = rawValue.trim().toLowerCase();
        return lower === '1' || lower === 'true' || lower === 'on' ? 1 : 0;
      }
      return 0;
    }
    case 'slider': {
      let num = typeof rawValue === 'number' ? rawValue : Number(rawValue);
      if (!Number.isFinite(num)) {
        num = typeof def.default === 'number' ? def.default : def.min ?? 0;
      }
      if (typeof def.min === 'number') num = Math.max(def.min, num);
      if (typeof def.max === 'number') num = Math.min(def.max, num);
      if (typeof def.step === 'number' && def.step > 0) {
        const base = typeof def.min === 'number' ? def.min : 0;
        num = base + Math.round((num - base) / def.step) * def.step;
      }
      return num;
    }
    case 'select': {
      const str = String(rawValue ?? '');
      if (Array.isArray(def.options) && def.options.length > 0) {
        const exact = def.options.find((o) => o.id === str);
        if (exact) return exact.id;
        return def.options[0].id;
      }
      return str;
    }
    case 'text':
    case 'textarea':
    default:
      return rawValue === null || rawValue === undefined ? '' : String(rawValue);
  }
}

/**
 * Extracts all schema-defined variables from a live `UserPresetDTO`,
 * resolving current values from `preset.metadata.promptVariables[blockId][varName]`.
 */
export function extractPresetVariables(preset: UserPresetDTO): PresetVariableInfo[] {
  const out: PresetVariableInfo[] = [];
  const pv = preset.metadata?.promptVariables ?? {};
  const blocks = Array.isArray(preset.prompt_order) ? preset.prompt_order : [];

  for (const block of blocks) {
    if (!Array.isArray(block.variables) || block.variables.length === 0) continue;
    const blockVals = pv[block.id] ?? {};

    for (const def of block.variables) {
      const rawVal =
        def.name in blockVals
          ? blockVals[def.name]
          : def.default ?? (def.type === 'switch' ? 0 : def.type === 'slider' ? def.min ?? 0 : '');
      out.push({
        blockId: block.id,
        blockName: block.name,
        name: def.name,
        label: def.label || def.name.replace(/_/g, ' '),
        type: def.type,
        value: coercePresetVariableValue(def, rawVal),
        options: def.options,
        min: def.min,
        max: def.max,
        step: def.step,
      });
    }
  }

  return out;
}
