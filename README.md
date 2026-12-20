# Weft Companion v4.0.0

Mobile-first **Crimson Journal** companion extension for Lumiverse Spindle, built specifically for **Weft Slow Burn v1.3.0**.

## What's New in v4.0.0
- **Verified Spindle Runtime Layer (`src/backend/runtime/`)**: Uses `active.preset_id`, nested `metadata.promptVariables[blockId][varName]`, `expected_cache_revision` optimistic concurrency, 2nd-arg `{ signal }` and numeric `answer.noul` for `spindle.decisions.evaluate`, `__isChatHistory` player message detection, and TTL + AbortSignal generation correlation.
- **Pure Deterministic Parsers (`src/backend/parsers/`)**: Parses `<scene>`, `<World_State>`, `<Relations>`, `<Status>`, `<choices>`, `<item>`, `<Notice>`, `<lore>` (with non-overwriting stub protection), `<note>`, `<sign>`, `<screen>`, `[RECORD]`, `<Dice>`, `<Timeskip>`, `<NPC_Inner_Chatter>`, Phone/iMessage, Discord, and Twitter blocks, plus unclosed XML healing and midnight clock rollover checks.
- **Idempotent State Reconciler & Rebuild from Chat (`src/backend/engine/`)**: Tracks `(messageId, swipeId, contentHash)` to prevent double-counting on swipes or re-runs, enforces seed count-up and timer count-down rules, and supports one-tap **Rebuild State from Chat**.
- **Two-Way Schema Preset Bridge (`src/backend/preset/`)**: Supports all 5 Weft variable types (`select`, `slider`, numeric `0`/`1` `switch`, `text`, `textarea`) without touching display regexes or auto-disabling `tracker_mode` / `relations`.
- **Adaptive Decision Model Director (`src/backend/director/`)**: Single batched pre-turn decision call with graceful deterministic fallback when `decisions-v1` is unavailable or times out.
- **Crimson Journal Mobile-First UI (`src/frontend/`)**: Persistent 5-tab bottom bar (`Home`, `Cast`, `World`, `Codex`, `More`) with incremental DOM updates, safe `ctx.components.mount*` lifecycle cleanup, Composer Extras `Weft Quick Actions` modal, and native Preset Editor `Weft Companion` tab.

## Build & Test
```bash
npm install
npm run check
```

## Installing in Lumiverse
Import the packaged `Weft-Companion-v4.0.0.zip` (which contains `spindle.json`, `dist/backend.js`, `dist/frontend.js`, and `defaults/`) directly in Lumiverse Extensions.
