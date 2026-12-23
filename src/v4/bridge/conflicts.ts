/**
 * Weft Companion v4
 * Preset compatibility diagnostics & previewable "Merge & Fix Conflicts".
 *
 * Never silently disables Relations or Tracker.
 * Every suggested fix lists the exact variable change for user preview.
 */

import { findVariable, type VariableChange } from "../foundation/preset";
import type { CompanionConfig } from "../runtime/config";
import type { ActivePresetSnapshot } from "./presetBridge";

export type ConflictSeverity = "info" | "warning" | "conflict";

export interface PresetConflict {
  id: string;
  severity: ConflictSeverity;
  title: string;
  detail: string;
  variableName: string | null;
  currentValue: string | number | null;
  recommendedValue: string | number | null;
  /** Proposed explicit change applied only when user approves merge. */
  fix: VariableChange | null;
}

export interface ConflictReport {
  compatible: boolean;
  isWeft: boolean;
  versionHint: string | null;
  hasNpcLives: boolean;
  conflicts: PresetConflict[];
  proposedFixes: VariableChange[];
}

export function detectPresetConflicts(
  snapshot: ActivePresetSnapshot,
  config: CompanionConfig,
): ConflictReport {
  const conflicts: PresetConflict[] = [];

  if (!snapshot.presetId || !snapshot.schema) {
    return {
      compatible: false,
      isWeft: false,
      versionHint: null,
      hasNpcLives: false,
      conflicts: [
        {
          id: "no_preset",
          severity: "info",
          title: "No active preset detected",
          detail: "Select your Weft Slow Burn preset in Lumiverse to enable live two-way sync.",
          variableName: null,
          currentValue: null,
          recommendedValue: null,
          fix: null,
        },
      ],
      proposedFixes: [],
    };
  }

  if (!snapshot.isWeft) {
    return {
      compatible: false,
      isWeft: false,
      versionHint: snapshot.versionHint,
      hasNpcLives: false,
      conflicts: [
        {
          id: "not_weft",
          severity: "warning",
          title: "Active preset is not Weft Slow Burn",
          detail: "Weft Companion is running in read-only mode so it never alters unrelated presets.",
          variableName: null,
          currentValue: null,
          recommendedValue: null,
          fix: null,
        },
      ],
      proposedFixes: [],
    };
  }

  const schema = snapshot.schema;
  const val = (name: string) => snapshot.byName[name];

  const makeFix = (name: string, value: string | number): VariableChange | null => {
    const def = findVariable(schema, name);
    if (!def) return null;
    return { blockId: def.blockId, name: def.name, value };
  };

  // 1. Dice ownership conflict
  if (config.ownership.dice === "managed" && val("dice_mode") && val("dice_mode") !== "off") {
    conflicts.push({
      id: "dice_overlap",
      severity: "conflict",
      title: "Double dice resolution risk",
      detail:
        "Companion dice ownership is Managed while Weft dice_mode is active. Switch Weft dice_mode to off or set Companion dice ownership to Native.",
      variableName: "dice_mode",
      currentValue: val("dice_mode") ?? null,
      recommendedValue: "off",
      fix: makeFix("dice_mode", "off"),
    });
  }

  // 2. Surprise ownership conflict
  if (config.ownership.surprise === "managed" && Number(val("surprise")) === 1) {
    conflicts.push({
      id: "surprise_overlap",
      severity: "conflict",
      title: "Duplicate surprise rolls",
      detail:
        "Companion surprise ownership is Managed while Weft's built-in surprise switch is on.",
      variableName: "surprise",
      currentValue: 1,
      recommendedValue: 0,
      fix: makeFix("surprise", 0),
    });
  }

  // 3. Relations/Tracker disabled warning (suggests enabling — never disables!)
  if (val("relations") === "off") {
    conflicts.push({
      id: "relations_off",
      severity: "info",
      title: "Relations block is off",
      detail:
        "Turning Relations to 'hidden' lets Companion read roles & address terms deterministically without extra visible card clutter.",
      variableName: "relations",
      currentValue: "off",
      recommendedValue: "hidden",
      fix: makeFix("relations", "hidden"),
    });
  }

  if (val("tracker_mode") === "off") {
    conflicts.push({
      id: "tracker_off",
      severity: "info",
      title: "World State tracker is off",
      detail:
        "Enabling tracker_mode='compact' gives exact clocks, presence, threads, seeds and timers on every turn.",
      variableName: "tracker_mode",
      currentValue: "off",
      recommendedValue: "compact",
      fix: makeFix("tracker_mode", "compact"),
    });
  }

  // 4. Closing Guard recommended for reliable markup
  if (val("closing_guard") !== undefined && Number(val("closing_guard")) === 0) {
    conflicts.push({
      id: "closing_guard_off",
      severity: "warning",
      title: "Closing Guard is disabled",
      detail:
        "Weft's closing_guard keeps <World_State>, <Status>, and <choices> ordered reliably for deterministic parsing.",
      variableName: "closing_guard",
      currentValue: 0,
      recommendedValue: 1,
      fix: makeFix("closing_guard", 1),
    });
  }

  // 5. Weft v1.4.1 NPC lives & world limits note (non-conflict informational status)
  if (snapshot.hasNpcLives && Number(val("npc_lives")) === 1) {
    conflicts.push({
      id: "v141_npc_lives_active",
      severity: "info",
      title: "Weft v1.4.1 NPC Lives & World Limits active",
      detail:
        "Characters pursue orthogonal side threads and player inputs are treated as attempts resolved by the world.",
      variableName: "npc_lives",
      currentValue: 1,
      recommendedValue: 1,
      fix: null,
    });
  }

  // 6. Token-saving tip when Tracker strip regex keeps 5+ old <World_State> blocks in context
  if (
    typeof snapshot.trackerStripMinDepth === "number" &&
    snapshot.trackerStripMinDepth >= 5
  ) {
    conflicts.push({
      id: "tracker_min_depth_tip",
      severity: "info",
      title: `Tracker regex keeps ${snapshot.trackerStripMinDepth} old blocks in context`,
      detail:
        "Weft's \"Tracker (strip older from AI context)\" regex has min_depth >= 5. Lowering it to 2–3 in the preset editor can save tokens each turn while keeping the latest worked example.",
      variableName: null,
      currentValue: snapshot.trackerStripMinDepth,
      recommendedValue: 2,
      fix: null,
    });
  }

  // 7. Companion routing status. Only presets with movable-module markers can use it safely.
  if (val("companion_route") !== undefined) {
    const routingOn = Number(val("companion_route")) === 1;
    if (routingOn && !snapshot.hasRouteMarkers) {
      conflicts.push({
        id: "companion_route_unsupported",
        severity: "conflict",
        title: "Companion Routing drops rules on this preset",
        detail:
          "This preset omits Intimate Scenes and Social Media when companion_route is on, and Companion can only send a short note in their place. Turn it off, or import Weft Slow Burn v1.4.3.",
        variableName: "companion_route",
        currentValue: 1,
        recommendedValue: 0,
        fix: makeFix("companion_route", 0),
      });
    } else if (routingOn) {
      conflicts.push({
        id: "companion_route_active",
        severity: "info",
        title: "Companion Dynamic Routing active",
        detail:
          "Intimate Scenes and Social Media are sent in full after chat history, only when the scene calls for them.",
        variableName: "companion_route",
        currentValue: 1,
        recommendedValue: 1,
        fix: null,
      });
    } else if (snapshot.hasRouteMarkers && config.features.dynamicModuleRouter) {
      conflicts.push({
        id: "companion_route_available",
        severity: "info",
        title: "Optional: Companion Routing",
        detail:
          "Saves about 2k tokens (depends on your settings) on turns that need neither module. On turns that do, they are sent after history, so they are not prompt-cached.",
        variableName: "companion_route",
        currentValue: 0,
        recommendedValue: 1,
        fix: null,
      });
    }
  }

  const proposedFixes = conflicts
    .map(c => c.fix)
    .filter((f): f is VariableChange => f !== null && f.name !== "relations" && f.name !== "tracker_mode");

  return {
    compatible: !conflicts.some(c => c.severity === "conflict"),
    isWeft: true,
    versionHint: snapshot.versionHint,
    hasNpcLives: snapshot.hasNpcLives,
    conflicts,
    proposedFixes,
  };
}
