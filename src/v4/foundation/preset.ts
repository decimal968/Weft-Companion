/**
 * Weft Companion v4
 *
 * Schema-driven preset variable adapter.
 *
 * Runtime variables:
 * metadata.promptVariables[blockId][variableName]
 *
 * This adapter ONLY prepares validated changes.
 * It never writes to a preset automatically.
 */

import {
  finiteNumber,
  isRecord,
  nonEmptyString,
  owns,
  safeIdentifier,
  type UnknownRecord,
} from "./common";

export type VariableKind =
  | "select"
  | "slider"
  | "switch"
  | "text"
  | "textarea";

export type PresetValue = string | number;

export interface VariableOption {
  id: string;
  label: string;
}

export interface VariableDefinition {
  id: string;
  blockId: string;
  blockName: string;
  name: string;
  type: VariableKind;
  label: string;
  description: string;
  defaultValue: PresetValue;
  options: VariableOption[];
  min?: number;
  max?: number;
  step?: number;
}

export interface VariableReading {
  definition: VariableDefinition;
  value: PresetValue;
  source: "saved" | "default" | "invalid";
  rawValue?: unknown;
}

export interface VariableChange {
  blockId: string;
  name: string;
  value: unknown;
}

export interface PresetMetadataUpdate {
  expected_cache_revision: number;
  metadata: UnknownRecord;
}

export interface ActivePresetReference {
  presetId: string | null;
  source: string;
  sourceId: string | null;
}

export interface PresetSchema {
  id: string;
  name: string;
  revision: number;
  variables: VariableDefinition[];
  warnings: string[];
}

const VARIABLE_KINDS = new Set<string>([
  "select",
  "slider",
  "switch",
  "text",
  "textarea",
]);

export function resolveActivePresetReference(
  active: unknown,
): ActivePresetReference {
  if (!isRecord(active)) {
    return {
      presetId: null,
      source: "none",
      sourceId: null,
    };
  }

  return {
    presetId: nonEmptyString(active.preset_id),
    source: nonEmptyString(active.source) ?? "none",
    sourceId: nonEmptyString(active.source_id),
  };
}

function readOptions(
  value: unknown,
): VariableOption[] {
  if (!Array.isArray(value)) return [];

  const options: VariableOption[] = [];
  const seen = new Set<string>();

  for (const raw of value) {
    if (!isRecord(raw)) continue;

    const id = nonEmptyString(raw.id);

    if (!id || seen.has(id)) continue;

    seen.add(id);

    options.push({
      id,
      label: nonEmptyString(raw.label) ?? id,
    });
  }

  return options;
}

/**
 * Convert a UI value to the exact preset storage type.
 *
 * Select: option.id
 * Switch: numeric 0 or 1
 * Slider: finite, bounded, step-aligned number
 * Text: unchanged string
 */
export function normalizeVariableValue(
  definition: VariableDefinition,
  input: unknown,
): PresetValue {
  switch (definition.type) {
    case "select": {
      if (typeof input !== "string") {
        throw new Error(
          `Expected an option ID for ${definition.name}`,
        );
      }

      const valid = definition.options.some(
        option => option.id === input,
      );

      if (!valid) {
        throw new Error(
          `Unsupported option ID for ${definition.name}`,
        );
      }

      return input;
    }

    case "switch": {
      if (input === true || input === 1) return 1;
      if (input === false || input === 0) return 0;

      throw new Error(
        `Expected a switch value for ${definition.name}`,
      );
    }

    case "slider": {
      const value = finiteNumber(input);

      if (value === null) {
        throw new Error(
          `Expected a finite number for ${definition.name}`,
        );
      }

      const min = definition.min;
      const max = definition.max;
      const step = definition.step;

      if (
        min === undefined ||
        max === undefined ||
        step === undefined ||
        step <= 0
      ) {
        throw new Error(
          `Invalid slider definition: ${definition.name}`,
        );
      }

      if (value < min || value > max) {
        throw new Error(
          `${definition.name} must be between ${min} and ${max}`,
        );
      }

      const units = (value - min) / step;

      if (
        !Number.isFinite(units) ||
        Math.abs(units - Math.round(units)) > 1e-7
      ) {
        throw new Error(
          `${definition.name} must follow step ${step}`,
        );
      }

      return value;
    }

    case "text":
    case "textarea": {
      if (typeof input !== "string") {
        throw new Error(
          `Expected text for ${definition.name}`,
        );
      }

      return input;
    }
  }
}

function parseDefinition(
  blockId: string,
  blockName: string,
  raw: unknown,
): VariableDefinition | null {
  if (!isRecord(raw)) return null;

  const id = nonEmptyString(raw.id);
  const name = safeIdentifier(raw.name);
  const type = nonEmptyString(raw.type);

  if (
    !id ||
    !name ||
    !type ||
    !VARIABLE_KINDS.has(type)
  ) {
    return null;
  }

  const definition: VariableDefinition = {
    id,
    blockId,
    blockName,
    name,
    type: type as VariableKind,
    label: nonEmptyString(raw.label) ?? name,
    description:
      typeof raw.description === "string"
        ? raw.description
        : "",
    defaultValue: "",
    options: [],
  };

  if (type === "select") {
    definition.options = readOptions(raw.options);

    if (!definition.options.length) return null;
  }

  if (type === "slider") {
    const min = finiteNumber(raw.min);
    const max = finiteNumber(raw.max);
    const step = finiteNumber(raw.step);

    if (
      min === null ||
      max === null ||
      step === null ||
      max < min ||
      step <= 0
    ) {
      return null;
    }

    definition.min = min;
    definition.max = max;
    definition.step = step;
  }

  try {
    definition.defaultValue = normalizeVariableValue(
      definition,
      raw.defaultValue,
    );
  } catch {
    return null;
  }

  return definition;
}

export function discoverPresetSchema(
  preset: unknown,
): PresetSchema {
  if (!isRecord(preset)) {
    throw new Error("Preset object is unavailable");
  }

  const id = nonEmptyString(preset.id);
  const revision = finiteNumber(preset.cache_revision);

  if (!id) {
    throw new Error("Preset is missing an ID");
  }

  if (
    revision === null ||
    !Number.isSafeInteger(revision) ||
    revision < 0
  ) {
    throw new Error("Preset revision is unavailable");
  }

  if (!Array.isArray(preset.prompt_order)) {
    throw new Error("Preset prompt_order is unavailable");
  }

  const variables: VariableDefinition[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const block of preset.prompt_order) {
    if (!isRecord(block)) continue;

    const blockId = safeIdentifier(block.id);

    if (!blockId) {
      warnings.push("Ignored block without a valid ID");
      continue;
    }

    const blockName =
      nonEmptyString(block.name) ?? blockId;

    if (!Array.isArray(block.variables)) continue;

    for (const raw of block.variables) {
      const definition = parseDefinition(
        blockId,
        blockName,
        raw,
      );

      if (!definition) {
        warnings.push(
          `Unsupported or invalid variable in ${blockName}`,
        );

        continue;
      }

      const key = JSON.stringify([
        blockId,
        definition.name,
      ]);

      if (seen.has(key)) {
        duplicates.add(key);

        warnings.push(
          `Ambiguous variable: ${definition.name}`,
        );

        continue;
      }

      seen.add(key);
      variables.push(definition);
    }
  }

  return {
    id,
    name: nonEmptyString(preset.name) ?? id,
    revision,
    variables: variables.filter(
      definition => !duplicates.has(
        JSON.stringify([
          definition.blockId,
          definition.name,
        ]),
      ),
    ),
    warnings,
  };
}

export function findVariable(
  schema: PresetSchema,
  name: string,
  blockId?: string,
): VariableDefinition | null {
  const matches = schema.variables.filter(
    definition =>
      definition.name === name &&
      (
        blockId === undefined ||
        definition.blockId === blockId
      ),
  );

  return matches.length === 1
    ? matches[0] ?? null
    : null;
}

export function appearsToBeWeft(
  schema: PresetSchema,
): boolean {
  const markers = [
    "content_mode",
    "card_theme",
    "fall_speed",
    "tracker_mode",
    "intimacy_gate",
    "bubble_style",
    "cyoa",
    "system_mode",
  ];

  const count = markers.filter(
    name => findVariable(schema, name) !== null,
  ).length;

  return count >= 4 ||
    (/\bweft\b/i.test(schema.name) && count >= 2);
}

export function readVariable(
  preset: unknown,
  definition: VariableDefinition,
): VariableReading {
  const fallback: VariableReading = {
    definition,
    value: definition.defaultValue,
    source: "default",
  };

  if (!isRecord(preset)) return fallback;

  const metadata = preset.metadata;

  if (!isRecord(metadata)) return fallback;

  const variables = metadata.promptVariables;

  if (!isRecord(variables)) return fallback;

  const block = variables[definition.blockId];

  if (
    !isRecord(block) ||
    !owns(block, definition.name)
  ) {
    return fallback;
  }

  const rawValue = block[definition.name];

  try {
    if (
      definition.type === "switch" &&
      rawValue !== 0 &&
      rawValue !== 1
    ) {
      throw new Error("Non-numeric switch storage");
    }

    return {
      definition,
      value: normalizeVariableValue(
        definition,
        rawValue,
      ),
      source: "saved",
      rawValue,
    };
  } catch {
    return {
      ...fallback,
      source: "invalid",
      rawValue,
    };
  }
}

export function readPresetVariables(
  preset: unknown,
): VariableReading[] {
  const schema = discoverPresetSchema(preset);

  return schema.variables.map(
    definition => readVariable(preset, definition),
  );
}

/**
 * Prepare a revision-checked metadata patch.
 *
 * Does not call spindle.presets.update.
 * The live bridge must re-resolve the active preset,
 * check editor state and verify the saved result.
 */
export function preparePresetUpdate(
  preset: unknown,
  expectedPresetId: string,
  expectedRevision: number,
  changes: readonly VariableChange[],
): PresetMetadataUpdate {
  if (!isRecord(preset)) {
    throw new Error("Missing preset");
  }

  const schema = discoverPresetSchema(preset);

  if (schema.id !== expectedPresetId) {
    throw new Error("Active preset changed");
  }

  if (schema.revision !== expectedRevision) {
    throw new Error("Preset revision conflict");
  }

  if (!changes.length) {
    throw new Error("No variable changes supplied");
  }

  if (
    preset.metadata !== undefined &&
    !isRecord(preset.metadata)
  ) {
    throw new Error("Invalid preset metadata");
  }

  const metadata: UnknownRecord = isRecord(preset.metadata)
    ? { ...preset.metadata }
    : {};

  if (
    metadata.promptVariables !== undefined &&
    !isRecord(metadata.promptVariables)
  ) {
    throw new Error("Invalid prompt variable storage");
  }

  const variables: UnknownRecord =
    isRecord(metadata.promptVariables)
      ? { ...metadata.promptVariables }
      : {};

  const changed = new Set<string>();

  for (const change of changes) {
    const definition = findVariable(
      schema,
      change.name,
      change.blockId,
    );

    if (!definition) {
      throw new Error(
        `Unknown or ambiguous variable: ${change.name}`,
      );
    }

    const key = JSON.stringify([
      definition.blockId,
      definition.name,
    ]);

    if (changed.has(key)) {
      throw new Error(
        `Duplicate variable change: ${definition.name}`,
      );
    }

    changed.add(key);

    const existing = variables[definition.blockId];

    if (
      existing !== undefined &&
      !isRecord(existing)
    ) {
      throw new Error(
        `Invalid storage for ${definition.blockName}`,
      );
    }

    const block: UnknownRecord = isRecord(existing)
      ? { ...existing }
      : {};

    block[definition.name] = normalizeVariableValue(
      definition,
      change.value,
    );

    variables[definition.blockId] = block;
  }

  metadata.promptVariables = variables;

  return {
    expected_cache_revision: schema.revision,
    metadata,
  };
}

/**
 * Weft stores surprise_chance as a percentage.
 * There is no automatic fraction/percent heuristic.
 */
export function percentageToProbability(
  percentage: number,
): number {
  if (
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    throw new Error("Invalid percentage");
  }

  return percentage / 100;
}
