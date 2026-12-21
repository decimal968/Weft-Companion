# Weft Companion v4.0.0

Native **Lumiverse Spindle** companion extension for **Weft Slow Burn v1.4.1** (and backward-compatible with `v1.3.x`).

## Architecture

- **`src/v4/foundation/`** — Strict host-aligned adapters: snake_case `active.preset_id`, nested `metadata.promptVariables[blockId][varName]`, required `expected_cache_revision`, `evaluate(req, { signal })`, `.noul` readings, flagged history helpers, `Diagnostics`, and `StorageEnvelope`.
- **`src/v4/parsers/`** — Pure deterministic extraction for scene/clock, cast/relations/chatter, world state, CYOA choices, RPG status/inventory/quests/dice/notices/timeskips, lore/documents/inert artifacts, Phone/Discord/Twitter, and unified turn extraction.
- **`src/v4/engine/`** — Immutable persistent-ready story memory: character identity & presence (no fuzzy merging, no social-handle pollution), Bond/Spark/Heat caps & locks, world/clock/timeline/threads/seeds/timers (disappeared timers never auto-resolve), RPG `null`-vs-`[]` & explicit effect expiration, lore alternatives, inert prop archives, scoped comms quick replies, idempotent `reconcileStoryTurn`, and spoiler-safe `buildPublicStoryView`.
- **`src/v4/storage/`** — Serialized per-chat write queues, checkpoints, backups/restore, v3.2.0 migration, deterministic existing-chat recovery (`quick`/`recent`/`full`/`selective`), and `GenerationLifecycleTracker`.
- **`src/v4/bridge/`** — Two-way live preset bridge with automatic backup, `expected_cache_revision` safety, `v1.4.1` (`npc_lives`) detection, and previewable **Merge & Fix Conflicts**.
- **`src/v4/director/`** — Cache-safe pre-turn interceptor (one batched Decision call max, one `post_history` director block, static prefix untouched), verified tap-only DC12 choice dice, and deterministic-first post-turn pipeline with adaptive Decision meter/audit pass.
- **`src/v4/ui/`** — Mobile-first **Crimson Journal** UI (`320px+` & responsive desktop, 9 themes: `crimson`, `obsidian`, `amber`, `emerald`, `cobalt`, `violet`, `rose`, `slate`, `ivory`, persistent bottom nav: **Home, Cast, World, Codex, More**), incremental shell preserving focus/scroll/drafts, strict HTML escaping (props stored as inert data only), Extras input-bar shortcut, and Preset Editor Bridge tab.

## Development & Verification

```bash
bun install
bun run check
bun tests/v4-foundation.mjs
bun tests/v4-world.mjs
bun tests/v4-rpg.mjs
bun tests/v4-codex.mjs
bun tests/v4-cast-memory.mjs
bun tests/v4-world-memory.mjs
bun tests/v4-codex-rpg-memory.mjs
bun tests/v4-story-engine.mjs
bun tests/v4-lifecycle-bridge.mjs
bun run build
```

Built extension files: `dist/backend.js` and `dist/frontend.js`. Package `spindle.json`, `dist/`, and `defaults/` for Lumiverse installation (or download the artifact from GitHub Actions).
