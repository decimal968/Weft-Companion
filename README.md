# Weft Companion v4.5.0

Native **Lumiverse Spindle** co-GM extension for **Weft Slow Burn v1.4.1** (and backward-compatible with `v1.3.x`). Focused on what the chat bubble does **not** show: memory recall, next-turn steering, offscreen world motion, relationship deltas, and prose guardrails.

## New in 4.5.0

- **Floating chat button & tab:** draggable icon floating over the chat that snaps to the left/right edge, remembers its spot, shows active guardrail badge counts, and opens the full live extension in a floating card (mobile) or draggable floating window (desktop). Toggle in **Settings → Look**.

## New in 4.4.0

- **Auto-correct:** flags on the last reply are sent as up to two one-shot fixes with your next turn (toggle: Settings → AI).
- **Slow-burn gate:** judges the character you're engaging with, and ignores untracked meters instead of counting them as 0.
- **Cues:** pacing and gate lines name that character and use their tracked want, mood and forms of address.

## Highlights

- **Decision Intelligence v2** — Strictly **1 batched pre-turn call + 1 batched post-turn call** per turn (zero extra latency):
  - Connection & model catalog pickers with operator-scoped `userId` support and live connection test.
  - Handles providers that omit separate `confidence` fields on `noul`, `choice`, and `score` responses.
  - **Pre-turn:** OOC bypass, scene/module routing, slow-burn intimacy gate, `recall_focus`, `fire_timer_or_seed` (handles ripening seeds too), `pacing_nudge`, `interrupt_now` (offscreen NPC texts/arrivals), and `surprise_worthy` grounded surprises.
  - **Post-turn:** Multi-NPC meter shifts (up to 2 present NPCs), `is_milestone`, secret-aware `audit_omniscience` (passes real unrevealed NPC secrets), `audit_godmode`, `audit_address_slip`, `audit_backbone_fold`, `audit_semantic_loop` (paraphrased repetition), and `timer_paid_off` detection (logged without auto-deleting trackers).
- **Contextual Memory Recall** — Pulls relevant cast, world timers/seeds/threads, lore, sanitized artifacts, RPG gear/quests, and phone/social history into a single budgeted post-history block (`5` items / `620` chars max). Automatically deduplicates against recent chat history and active World Info entries. Supports **`Full (Codex off)`** (default) and **`State only (Codex on)`** for **LumiBooks** compatibility.
- **Director's Queue** — Secret, one-shot next-turn nudges and quick pacing/complication/atmosphere/text/timer chips right on the **Director** screen. Queued notes survive stopped/aborted generations and are consumed only on a successful reply.
- **Active Guardrails & One-Tap "Fix on Next Regen"** — Detects length overshoot, stock AI clichés, contrastive negation (`not X, just/but Y`), repeated sentence openers, verbatim cross-turn echoes, paraphrased semantic loops, backward clock jumps (with the previous clock anchor), dice arithmetic errors, and RPG formula mismatches. Every alert shows an escaped excerpt and a one-tap **Fix on Next Regen** button that arms a corrective directive in the Director's Queue.
- **Living Offscreen Cast & World Tick** — Tracks overdue/approaching timers, ripening seeds, and stale offscreen NPCs with deferred per-item cooldowns and a **World Pulse** card with one-tap Ping / Escalate / Foreshadow actions. Adapts automatically to Weft v1.4.1's `npc_lives` as a continuity anchor.
- **Story Chronicle & "Previously On…"** — Records Bond/Spark/Heat delta history (`weft`, `decision`, `manual`) with stage changes and milestones, plus a spoiler-safe **Previously On…** recap card (never leaks private NPC thoughts or secrets) with one-tap clipboard copy.
- **Studio Nocturne UI** — Original mobile-first co-GM deck featuring **Nocturne**, **Aurora**, **Dusk**, and **Paper** themes (plus 9 legacy palettes). Bottom navigation: **Director · Cast · World · Codex · Settings (`AI · Preset · Look · System`)**. Duplicate inline CYOA **Choice Mirror** is **off by default** (opt-in under **Settings → Look**).

## Architecture

- **`src/v4/foundation/`** — Host-aligned Spindle adapters: `active.preset_id`, nested `metadata.promptVariables[blockId][varName]`, `expected_cache_revision` concurrency protection, `evaluate(req, { signal })`, resilient `noul`/`choice`/`score` readers, flagged history helpers, `Diagnostics`, and `StorageEnvelope`.
- **`src/v4/parsers/`** — Deterministic extraction for scene/clock, cast/relations/chatter, world state, CYOA choices, RPG status/inventory/quests/dice/notices/timeskips, lore/documents/inert artifacts, Phone/Discord/Twitter, and unified turn parsing.
- **`src/v4/engine/`** — Immutable story memory: character identity & presence, Bond/Spark/Heat caps & locks, world/clock/timeline/threads/seeds/timers, RPG state, lore alternatives, inert prop archives, scoped comms replies, idempotent `reconcileStoryTurn`, and spoiler-safe `buildPublicStoryView`.
- **`src/v4/storage/`** — Serialized per-chat write queues, rollback checkpoints, backups/restore, v3.2.0 migration, chat recovery (`quick` / `recent` / `full` / `selective`), and `GenerationLifecycleTracker`.
- **`src/v4/bridge/`** — Two-way live preset bridge with automatic backups, `v1.4.1` (`npc_lives`) detection, and previewable **Merge & Fix Conflicts**.
- **`src/v4/director/`** — Cache-safe pre-turn interceptor, post-turn pipeline, verified tap-only DC12 choice dice, plus **`focus.ts`**, **`recall.ts`**, **`guardrails.ts`**, **`worldTick.ts`**, and **`chronicle.ts`**.
- **`src/v4/ui/`** — Incremental mobile-first shell preserving focus, scroll, and composer drafts, with strict HTML escaping across all views.

## Mechanic Ownership

Under **Settings → System → Mechanic Ownership**, the 3 live controls decide whether Weft's preset or Companion handles a mechanic:
- **Relations (Bond/Spark/Heat)** — `Assisted`/`Managed` lets post-turn Decision AI nudge unspoken meters (respecting locks & `fall_speed`).
- **Choice Dice** — `Managed` rolls on verified choice taps instead of Weft `dice_mode`.
- **Surprise Beats** — `Managed` injects grounded `[Surprise Beat]` cues.

## Development & Verification

```bash
bun install
bun run check
bun run build
```

Built bundles: `dist/backend.js` and `dist/frontend.js`. Package `spindle.json`, `dist/`, and `defaults/` for Lumiverse installation (or download the CI artifact from GitHub Actions).
