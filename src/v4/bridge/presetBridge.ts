/**
 * Weft Companion v4
 * Native two-way preset bridge for Lumiverse Spindle.
 *
 * Uses documented snake_case active.preset_id, nested
 * metadata.promptVariables[blockId][varName], and required
 * expected_cache_revision on every update.
 */

import {
  appearsToBeWeft,
  discoverPresetSchema,
  findVariable,
  preparePresetUpdate,
  readPresetVariables,
  resolveActivePresetReference,
  type PresetSchema,
  type VariableChange,
  type VariableReading,
} from "../foundation/preset";

import type {
  SpindleBackendHost,
  SpindlePresetDTO,
} from "../runtime/hostTypes";

import type { WeftV4Store } from "../storage/store";

export interface ActivePresetSnapshot {
  presetId: string | null;
  source: string;
  presetName: string | null;
  cacheRevision: number | null;
  isWeft: boolean;
  versionHint: string | null;
  hasNpcLives: boolean;
  schema: PresetSchema | null;
  readings: VariableReading[];
  /** Flat convenience lookup by variable name for internal checks. */
  byName: Record<string, string | number>;
  error: string | null;
}

export function extractWeftVersionHint(name: string | null | undefined): string | null {
  if (!name) return null;
  const match = /\bv?(\d+\.\d+\.\d+)\b/.exec(name);
  return match ? match[1] : null;
}

export function snapshotFromPresetDTO(
  preset: SpindlePresetDTO,
  source: string,
): ActivePresetSnapshot {
  const schema = discoverPresetSchema(preset);
  const readings = readPresetVariables(preset);
  const byName: Record<string, string | number> = {};
  for (const r of readings) {
    byName[r.definition.name] = r.value;
  }

  return {
    presetId: preset.id,
    source,
    presetName: preset.name,
    cacheRevision: preset.cache_revision,
    isWeft: appearsToBeWeft(schema),
    versionHint: extractWeftVersionHint(preset.name),
    hasNpcLives: Boolean(findVariable(schema, "npc_lives")),
    schema,
    readings,
    byName,
    error: null,
  };
}

export function emptyPresetSnapshot(error: string | null = null): ActivePresetSnapshot {
  return {
    presetId: null,
    source: "none",
    presetName: null,
    cacheRevision: null,
    isWeft: false,
    versionHint: null,
    hasNpcLives: false,
    schema: null,
    readings: [],
    byName: {},
    error,
  };
}

export async function readActivePresetSnapshot(
  host: SpindleBackendHost,
  chatId?: string,
  explicitPresetId?: string | null,
): Promise<ActivePresetSnapshot> {
  if (!host.presets) {
    return emptyPresetSnapshot("PRESETS_API_UNAVAILABLE");
  }

  try {
    let presetId = explicitPresetId ?? null;
    let source = explicitPresetId ? "event" : "none";

    let active: unknown = null;
    if (!presetId) {
      const scopedId = chatId && chatId !== "default" && chatId !== "__preview__" ? chatId : undefined;
      try {
        active = await host.presets.getActive(scopedId);
      } catch {
        if (scopedId) {
          active = await host.presets.getActive();
        }
      }
      if (!active && scopedId) {
        try {
          active = await host.presets.getActive();
        } catch {
          // keep null
        }
      }

      const ref = resolveActivePresetReference(active);
      presetId = ref.presetId;
      source = ref.source;

      // Defensive fallback if host returns nested preset or camelCase ID
      if (!presetId && active && typeof active === "object") {
        const rec = active as Record<string, unknown>;
        const nested = rec.preset && typeof rec.preset === "object" ? (rec.preset as Record<string, unknown>) : null;
        const alt =
          (typeof nested?.id === "string" && nested.id.trim()) ||
          (typeof rec.presetId === "string" && rec.presetId.trim()) ||
          (typeof rec.id === "string" && rec.id.trim()) ||
          "";
        if (alt) {
          presetId = alt;
          source = ref.source !== "none" ? ref.source : "fallback";
        }
        if (!presetId && nested && (Array.isArray(nested.prompt_order) || Array.isArray(nested.blocks))) {
          const normalized = normalizePresetShape(nested as unknown as SpindlePresetDTO);
          return snapshotFromPresetDTO(normalized, source);
        }
      }
    }

    if (!presetId) {
      const shapeHint =
        active && typeof active === "object"
          ? `keys:${Object.keys(active as Record<string, unknown>).slice(0, 8).join(",")}`
          : `type:${typeof active}`;
      return emptyPresetSnapshot(`NO_ACTIVE_PRESET (${shapeHint})`);
    }

    const preset = await host.presets.get(presetId);
    if (!preset) {
      return emptyPresetSnapshot("PRESET_NOT_FOUND");
    }

    return snapshotFromPresetDTO(normalizePresetShape(preset), source);
  } catch (err) {
    return emptyPresetSnapshot(err instanceof Error ? err.message : "PRESET_READ_FAILED");
  }
}

function normalizePresetShape(preset: SpindlePresetDTO): SpindlePresetDTO {
  const raw = preset as unknown as Record<string, unknown>;
  const hasOrder = Array.isArray(preset.prompt_order);
  const blocks = !hasOrder && Array.isArray(raw.blocks) ? (raw.blocks as unknown[]) : undefined;
  const rawRev =
    typeof preset.cache_revision === "number"
      ? preset.cache_revision
      : typeof raw.cacheRevision === "number"
        ? (raw.cacheRevision as number)
        : 0;
  if (!hasOrder && blocks) {
    return {
      ...preset,
      cache_revision: rawRev,
      prompt_order: blocks,
    };
  }
  if (typeof preset.cache_revision !== "number") {
    return {
      ...preset,
      cache_revision: rawRev,
    };
  }
  return preset;
}

export interface PresetWriteResult {
  ok: boolean;
  backupId: string | null;
  snapshot: ActivePresetSnapshot | null;
  appliedCount: number;
  error: string | null;
}

export async function applyPresetVariableChanges(
  host: SpindleBackendHost,
  store: WeftV4Store,
  presetId: string,
  changes: readonly VariableChange[],
  reason = "Manual variable update",
): Promise<PresetWriteResult> {
  if (!host.presets) {
    return {
      ok: false,
      backupId: null,
      snapshot: null,
      appliedCount: 0,
      error: "PRESETS_API_UNAVAILABLE",
    };
  }

  if (changes.length === 0) {
    const snap = await readActivePresetSnapshot(host, undefined, presetId);
    return { ok: true, backupId: null, snapshot: snap, appliedCount: 0, error: null };
  }

  const rawCurrent = await host.presets.get(presetId);
  if (!rawCurrent) {
    return {
      ok: false,
      backupId: null,
      snapshot: null,
      appliedCount: 0,
      error: "PRESET_NOT_FOUND",
    };
  }
  const current = normalizePresetShape(rawCurrent);

  // Backup existing promptVariables before mutating
  const backup = await store.createBackup("preset", reason, {
    presetId: current.id,
    presetName: current.name,
    cacheRevision: current.cache_revision,
    promptVariables:
      current.metadata && typeof current.metadata === "object"
        ? (current.metadata as Record<string, unknown>).promptVariables ?? {}
        : {},
  });

  try {
    const prepared = preparePresetUpdate(
      current,
      current.id,
      current.cache_revision,
      changes,
    );

    const updated = await host.presets.update(current.id, prepared);
    const snapshot = snapshotFromPresetDTO(normalizePresetShape(updated), "sync");

    return {
      ok: true,
      backupId: backup.id,
      snapshot,
      appliedCount: changes.length,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      backupId: backup.id,
      snapshot: null,
      appliedCount: 0,
      error: err instanceof Error ? err.message : "PRESET_UPDATE_FAILED",
    };
  }
}

export async function restorePresetFromBackup(
  host: SpindleBackendHost,
  store: WeftV4Store,
  backupId: string,
): Promise<PresetWriteResult> {
  if (!host.presets) {
    return { ok: false, backupId, snapshot: null, appliedCount: 0, error: "PRESETS_API_UNAVAILABLE" };
  }
  const backup = store.getBackupById(backupId);
  if (!backup || backup.kind !== "preset" || !backup.payload || typeof backup.payload !== "object") {
    return { ok: false, backupId, snapshot: null, appliedCount: 0, error: "BACKUP_NOT_FOUND" };
  }

  const data = backup.payload as {
    presetId?: string;
    promptVariables?: Record<string, Record<string, unknown>>;
  };
  if (!data.presetId || !data.promptVariables) {
    return { ok: false, backupId, snapshot: null, appliedCount: 0, error: "INVALID_BACKUP_PAYLOAD" };
  }

  const current = await host.presets.get(data.presetId);
  if (!current) {
    return { ok: false, backupId, snapshot: null, appliedCount: 0, error: "PRESET_NOT_FOUND" };
  }

  try {
    const metadata: Record<string, unknown> = {
      ...(current.metadata && typeof current.metadata === "object" ? current.metadata : {}),
      promptVariables: JSON.parse(JSON.stringify(data.promptVariables)),
    };
    const updated = await host.presets.update(current.id, {
      expected_cache_revision: current.cache_revision,
      metadata,
    });
    return {
      ok: true,
      backupId,
      snapshot: snapshotFromPresetDTO(updated, "restore"),
      appliedCount: 1,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      backupId,
      snapshot: null,
      appliedCount: 0,
      error: err instanceof Error ? err.message : "RESTORE_FAILED",
    };
  }
}
