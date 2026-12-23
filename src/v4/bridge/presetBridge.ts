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
  /** True when the preset marks its heavy modules as movable (v1.4.3+). */
  hasRouteMarkers: boolean;
  schema: PresetSchema | null;
  readings: VariableReading[];
  /** Flat convenience lookup by variable name for internal checks. */
  byName: Record<string, string | number>;
  /** Optional min_depth detected on Weft's Tracker strip regex (for token-saving tip). */
  trackerStripMinDepth?: number | null;
  /** Backend-only raw DTO reference used to assemble Sample Paragraph Previews. */
  rawPreset?: SpindlePresetDTO | null;
  error: string | null;
}

function readTrackerStripMinDepth(preset: SpindlePresetDTO): number | null {
  const ext = (preset as { extensions?: { regex_scripts?: unknown } }).extensions;
  const scripts = Array.isArray(ext?.regex_scripts) ? ext.regex_scripts : [];
  for (const s of scripts) {
    if (!s || typeof s !== "object") continue;
    const rec = s as { name?: unknown; min_depth?: unknown; disabled?: unknown };
    if (rec.disabled) continue;
    const name = typeof rec.name === "string" ? rec.name.toLowerCase() : "";
    if (name.includes("tracker") && name.includes("strip")) {
      const depth = Number(rec.min_depth);
      if (Number.isFinite(depth)) return depth;
    }
  }
  return null;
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
    hasRouteMarkers: JSON.stringify(preset.prompt_order ?? []).includes("<!--wc:move:"),
    schema,
    readings,
    byName,
    trackerStripMinDepth: readTrackerStripMinDepth(preset),
    rawPreset: preset,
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
    hasRouteMarkers: false,
    schema: null,
    readings: [],
    byName: {},
    error,
  };
}

function isUserIdError(err: unknown): boolean {
  return err instanceof Error && /userid/i.test(err.message);
}

async function callGetActive(
  presets: NonNullable<SpindleBackendHost["presets"]>,
  scopedId: string | undefined,
  userId?: string,
): Promise<unknown> {
  if (userId) {
    try {
      return await presets.getActive(scopedId, userId);
    } catch (err) {
      if (isUserIdError(err)) {
        const fn = presets.getActive as unknown as (...args: unknown[]) => Promise<unknown>;
        try {
          return await fn.call(presets, scopedId, { userId });
        } catch {
          return await fn.call(presets, { chatId: scopedId, userId });
        }
      }
      if (scopedId) {
        return await presets.getActive(undefined, userId);
      }
      throw err;
    }
  }

  try {
    return await presets.getActive(scopedId);
  } catch (err) {
    if (isUserIdError(err)) throw err;
    if (scopedId) {
      return await presets.getActive();
    }
    throw err;
  }
}

async function callGetPreset(
  presets: NonNullable<SpindleBackendHost["presets"]>,
  presetId: string,
  userId?: string,
): Promise<SpindlePresetDTO | null> {
  if (userId) {
    try {
      return await presets.get(presetId, userId);
    } catch (err) {
      if (isUserIdError(err)) {
        const fn = presets.get as unknown as (...args: unknown[]) => Promise<SpindlePresetDTO | null>;
        return await fn.call(presets, presetId, { userId });
      }
      throw err;
    }
  }
  return await presets.get(presetId);
}

async function callUpdatePreset(
  presets: NonNullable<SpindleBackendHost["presets"]>,
  presetId: string,
  patch: Parameters<NonNullable<SpindleBackendHost["presets"]>["update"]>[1],
  userId?: string,
): Promise<SpindlePresetDTO> {
  if (userId) {
    try {
      return await presets.update(presetId, patch, userId);
    } catch (err) {
      if (isUserIdError(err)) {
        return await presets.update(presetId, { ...patch, userId } as typeof patch);
      }
      throw err;
    }
  }
  return await presets.update(presetId, patch);
}

export async function readActivePresetSnapshot(
  host: SpindleBackendHost,
  chatId?: string,
  explicitPresetId?: string | null,
  userId?: string,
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
      active = await callGetActive(host.presets, scopedId, userId);
      if (!active && scopedId) {
        try {
          active = await callGetActive(host.presets, undefined, userId);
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

    const preset = await callGetPreset(host.presets, presetId, userId);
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
  userId?: string,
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
    const snap = await readActivePresetSnapshot(host, undefined, presetId, userId);
    return { ok: true, backupId: null, snapshot: snap, appliedCount: 0, error: null };
  }

  let rawCurrent: SpindlePresetDTO | null;
  try {
    rawCurrent = await callGetPreset(host.presets, presetId, userId);
  } catch (err) {
    return {
      ok: false,
      backupId: null,
      snapshot: null,
      appliedCount: 0,
      error: err instanceof Error ? err.message : "PRESET_READ_FAILED",
    };
  }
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

    const updated = await callUpdatePreset(host.presets, current.id, prepared, userId);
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
  userId?: string,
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

  let rawCurrent: SpindlePresetDTO | null;
  try {
    rawCurrent = await callGetPreset(host.presets, data.presetId, userId);
  } catch (err) {
    return {
      ok: false,
      backupId,
      snapshot: null,
      appliedCount: 0,
      error: err instanceof Error ? err.message : "PRESET_READ_FAILED",
    };
  }
  if (!rawCurrent) {
    return { ok: false, backupId, snapshot: null, appliedCount: 0, error: "PRESET_NOT_FOUND" };
  }
  const current = normalizePresetShape(rawCurrent);

  try {
    const metadata: Record<string, unknown> = {
      ...(current.metadata && typeof current.metadata === "object" ? current.metadata : {}),
      promptVariables: JSON.parse(JSON.stringify(data.promptVariables)),
    };
    const updated = await callUpdatePreset(
      host.presets,
      current.id,
      {
        expected_cache_revision: current.cache_revision,
        metadata,
      },
      userId,
    );
    return {
      ok: true,
      backupId,
      snapshot: snapshotFromPresetDTO(normalizePresetShape(updated), "restore"),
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
